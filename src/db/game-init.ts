// 游戏初始化引擎 - 生成世界、分配球员、开局

import { db } from './database';
import { generatePlayers } from './player-generator';
import { generateClubs } from './club-generator';
import type { Club } from '../types/club';
import type { Player } from '../types/player';

/** 清空数据库并生成新世界 */
export async function initGameWorld(options: {
  playerCount?: number;
} = {}): Promise<{ clubs: Club[]; players: Player[] }> {
  const playerCount = options.playerCount ?? 1000;

  // 清空所有表
  await db.players.clear();
  await db.clubs.clear();
  await db.fixtures.clear();
  await db.leagueTables.clear();
  await db.transferListings.clear();
  await db.scoutReports.clear();

  // 生成俱乐部
  const clubs = generateClubs();
  await db.clubs.bulkPut(clubs);

  // 生成球员
  const players = generatePlayers(playerCount);
  await db.players.bulkPut(players);

  // 分配球员到俱乐部
  const clubsWithPlayers = assignPlayersToClubs(clubs, players);
  await db.clubs.bulkPut(clubsWithPlayers);

  // 更新球员的 clubId
  for (const update of clubsWithPlayers) {
    for (const pid of update.players) {
      await db.players.update(pid, { clubId: update.id, contractUntil: 2027 });
    }
  }

  // 重新加载
  const finalPlayers = await db.players.toArray();
  const finalClubs = await db.clubs.toArray();

  return { clubs: finalClubs, players: finalPlayers };
}

/**
 * 按俱乐部等级和位置需求分配球员
 * Tier 1 俱乐部：~25 球员，OVR 偏高
 * Tier 2 俱乐部：~23 球员，OVR 中等
 * Tier 3 俱乐部：~20 球员，OVR 偏低
 */
function assignPlayersToClubs(clubs: Club[], players: Player[]): Club[] {
  // 按 OVR 降序排列
  const pool = [...players].sort((a, b) => b.ovr - a.ovr);

  // 按声望排序俱乐部
  const sortedClubs = [...clubs].sort((a, b) => b.reputation - a.reputation);

  const clubAssignments: Map<string, Player[]> = new Map();
  sortedClubs.forEach(c => clubAssignments.set(c.id, []));

  /**
   * 贪心分配策略：
   * 高 OVR 球员优先分配给高声望俱乐部
   * 同时确保每个俱乐部位置均衡 (GK:1, DEF:3-5, MID:3-5, FWD:2-3)
   */
  const clubQuotas: Map<string, { total: number; gk: number; def: number; mid: number; fwd: number }> = new Map();

  sortedClubs.forEach(c => {
    const total = c.tier === 1 ? 22 : c.tier === 2 ? 21 : 19;
    clubQuotas.set(c.id, {
      total,
      gk: 2,
      def: c.tier === 1 ? 7 : c.tier === 2 ? 7 : 6,
      mid: c.tier === 1 ? 7 : c.tier === 2 ? 7 : 6,
      fwd: c.tier === 1 ? 6 : c.tier === 2 ? 5 : 5,
    });
  });

  // 按位置分类球员
  const gkPlayers = pool.filter(p => p.position === 'GK');
  const defPlayers = pool.filter(p => ['CB', 'LB', 'RB'].includes(p.position));
  const midPlayers = pool.filter(p => ['CDM', 'CM', 'CAM', 'LM', 'RM'].includes(p.position));
  const fwdPlayers = pool.filter(p => ['LW', 'RW', 'ST'].includes(p.position));

  // 分配 GK
  assignByPriority(gkPlayers, sortedClubs, clubAssignments, clubQuotas, 'gk');
  assignByPriority(defPlayers, sortedClubs, clubAssignments, clubQuotas, 'def');
  assignByPriority(midPlayers, sortedClubs, clubAssignments, clubQuotas, 'mid');
  assignByPriority(fwdPlayers, sortedClubs, clubAssignments, clubQuotas, 'fwd');

  // 处理未分配球员（放入自由市场）
  const assignedIds = new Set<string>();
  for (const players of clubAssignments.values()) {
    for (const p of players) assignedIds.add(p.id);
  }
  const unassigned = pool.filter(p => !assignedIds.has(p.id));
  console.log(`未分配自由球员: ${unassigned.length}`);

  // 更新俱乐部
  return sortedClubs.map(c => {
    const clubPlayers = clubAssignments.get(c.id) ?? [];
    const avgOvr = clubPlayers.length > 0
      ? Math.round(clubPlayers.reduce((s, p) => s + p.ovr, 0) / clubPlayers.length)
      : 0;
    const wage = clubPlayers.reduce((s, p) => s + p.wage, 0);
    return {
      ...c,
      players: clubPlayers.map(p => p.id),
      avgOvr,
      wage,
    };
  });
}

function assignByPriority(
  positionPool: Player[],
  sortedClubs: Club[],
  assignments: Map<string, Player[]>,
  quotas: Map<string, { total: number; gk: number; def: number; mid: number; fwd: number }>,
  positionKey: 'gk' | 'def' | 'mid' | 'fwd',
) {
  const pool = [...positionPool]; // OVR 降序

  let assigned = true;
  let round = 0;
  while (assigned && pool.length > 0 && round < 50) {
    assigned = false;
    for (const club of sortedClubs) {
      const q = quotas.get(club.id)!;
      const current = assignments.get(club.id) ?? [];
      if (current.length >= q.total) continue;

      const posCount = countByPosition(current, positionKey);
      if (posCount >= q[positionKey]) continue;

      // 从池中取出 OVR 最高的球员
      const player = pool.shift();
      if (player) {
        if (!assignments.has(club.id)) assignments.set(club.id, []);
        assignments.get(club.id)!.push(player);
        assigned = true;
      } else {
        break;
      }
    }
    round++;
  }
}

function countByPosition(players: Player[], positionKey: string): number {
  return players.filter(p => getPlayerPosKey(p.position) === positionKey).length;
}

function getPlayerPosKey(position: string): string {
  if (position === 'GK') return 'gk';
  if (['CB', 'LB', 'RB'].includes(position)) return 'def';
  if (['CDM', 'CM', 'CAM', 'LM', 'RM'].includes(position)) return 'mid';
  return 'fwd';
}

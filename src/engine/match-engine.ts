// 比赛引擎 - 分钟级模拟 + SVG 战术板数据 + 球员 XP

import type { Player } from '../types/player';
import type { Club } from '../types/club';
import type { MatchResult, MatchStats, MatchEvent, MatchEventType, PlayerMatchXP } from '../types/season';
import { generateMatchXP } from './player-growth';

/** 双方阵容 */
interface MatchSquad {
  clubId: string;
  gk: Player;
  def: Player[];
  mid: Player[];
  fwd: Player[];
}

/** SVG 战术板坐标数据 */
export interface TacticalBoardData {
  homeName: string;
  awayName: string;
  homeFormation: number[];   // [defCount, midCount, fwdCount]
  awayFormation: number[];
  homePlayers: TacticalPlayer[];
  awayPlayers: TacticalPlayer[];
  events: TacticalEvent[];
}

export interface TacticalPlayer {
  id: string;
  name: string;
  number: number;
  x: number;          // SVG 坐标 (0-100)
  y: number;
  ovr: number;
  hasBall: boolean;
}

export interface TacticalEvent {
  minute: number;
  type: MatchEventType;
  homePlayerId?: string;
  awayPlayerId?: string;
  positionX?: number;
  positionY?: number;
}

// 阵型定义（def-mid-fwd，不含 GK）
const FORMATIONS: Record<string, number[]> = {
  '4-4-2': [4, 4, 2],
  '4-3-3': [4, 3, 3],
  '3-5-2': [3, 5, 2],
  '4-2-3-1': [4, 2, 4],
  '5-3-2': [5, 3, 2],
  '3-4-3': [3, 4, 3],
  '4-1-4-1': [4, 5, 1],
  '4-4-1-1': [4, 4, 2],
};

// 根据球员位置分配
function assignPosition(player: Player): 'GK' | 'DEF' | 'MID' | 'FWD' {
  const { position } = player;
  if (position === 'GK') return 'GK';
  if (['CB', 'LB', 'RB'].includes(position)) return 'DEF';
  if (['CDM', 'CM', 'CAM', 'LM', 'RM'].includes(position)) return 'MID';
  return 'FWD';
}

// 挑选最佳阵容
function pickBestXI(players: Player[], formation: number[]): MatchSquad | null {
  if (players.length < 11) return null;

  const gks = players.filter(p => assignPosition(p) === 'GK').sort((a, b) => b.ovr - a.ovr);
  const defs = players.filter(p => assignPosition(p) === 'DEF').sort((a, b) => b.ovr - a.ovr);
  const mids = players.filter(p => assignPosition(p) === 'MID').sort((a, b) => b.ovr - a.ovr);
  const fwds = players.filter(p => assignPosition(p) === 'FWD').sort((a, b) => b.ovr - a.ovr);

  const gk = gks[0];
  const def = defs.slice(0, formation[0]);
  const mid = mids.slice(0, formation[1]);
  const fwd = fwds.slice(0, formation[2]);

  // 补充不足的位置
  while (def.length < formation[0]) def.push(mids.shift() ?? defs[def.length % defs.length]);
  while (mid.length < formation[1]) {
    const extra = fwds.length > formation[2] ? fwds.shift() : (defs[def.length % defs.length] ?? players[Math.floor(Math.random() * players.length)]);
    if (extra) mid.push(extra);
    else break;
  }
  while (fwd.length < formation[2]) {
    const extra = mids.length > formation[1] ? mids.shift() : (players[Math.floor(Math.random() * players.length)]);
    if (extra) fwd.push(extra);
    else break;
  }

  return {
    clubId: players[0]?.clubId ?? '',
    gk,
    def: def.slice(0, formation[0]),
    mid: mid.slice(0, formation[1]),
    fwd: fwd.slice(0, formation[2]),
  };
}

function avgOVR(players: Player[]): number {
  if (players.length === 0) return 10;
  return players.reduce((s, p) => s + p.ovr, 0) / players.length;
}

function squadStrength(squad: MatchSquad): number {
  const gk = squad.gk.ovr * 1.0;
  const def = avgOVR(squad.def) * 1.1;
  const mid = avgOVR(squad.mid) * 1.2;
  const fwd = avgOVR(squad.fwd) * 1.0;
  return (gk + def + mid + fwd) / 4;
}

// 主比赛模拟
export function simulateMatch(
  homeClub: Club,
  awayClub: Club,
  homePlayers: Player[],
  awayPlayers: Player[],
  homeFormation: string = '4-4-2',
  awayFormation: string = '4-4-2',
): MatchResult {
  const homeXI = pickBestXI(homePlayers, FORMATIONS[homeFormation] ?? [4, 4, 2]);
  const awayXI = pickBestXI(awayPlayers, FORMATIONS[awayFormation] ?? [4, 4, 2]);

  const homeStr = homeXI ? squadStrength(homeXI) : 10;
  const awayStr = awayXI ? squadStrength(awayXI) : 10;

  const events: MatchEvent[] = [];
  let homeScore = 0;
  let awayScore = 0;
  let homeShots = 0;
  let awayShots = 0;
  let homeOnTarget = 0;
  let awayOnTarget = 0;
  let homeFouls = 0;
  let awayFouls = 0;
  let homeCorners = 0;
  let awayCorners = 0;
  let homePossession = 0;
  let awayPossession = 0;

  // 基础控球率
  const baseHomePossession = 50 + (homeStr - awayStr) * 2;
  homePossession = Math.round(Math.min(70, Math.max(30, baseHomePossession + (Math.random() - 0.5) * 10)));
  awayPossession = 100 - homePossession;

  // 逐分钟模拟
  const TOTAL_MINUTES = 90;
  const EXTRA_MINUTES = Math.floor(Math.random() * 6) + 1;

  for (let minute = 1; minute <= TOTAL_MINUTES + EXTRA_MINUTES; minute++) {
    const actualMinute = Math.min(minute, 90);
    const isExtra = minute > 90;

    // 每分钟进攻几率：与控球率正相关
    const homeAttackChance = homePossession / 100 * 0.55;  // ~55% 控球率对应每分钟约 0.3 进攻事件率
    const awayAttackChance = awayPossession / 100 * 0.55;

    if (Math.random() < homeAttackChance) {
      homeShots++;
      const shotQuality = (homeStr + Math.random() * 20) / 100;
      const saveQuality = (awayStr + Math.random() * 20) / 100;
      const onTarget = Math.random() < shotQuality * 0.6;
      if (onTarget) {
        homeOnTarget++;
        if (Math.random() < shotQuality * 0.4 / (saveQuality * 0.3 + 0.01)) {
          homeScore++;
          const scorer = homeXI ? [...homeXI.mid, ...homeXI.fwd][Math.floor(Math.random() * ([...homeXI.mid, ...homeXI.fwd].length))] : null;
          events.push({
            minute: actualMinute,
            type: 'goal',
            playerId: scorer?.id ?? homePlayers[0]?.id ?? '',
            clubId: homeClub.id,
            description: `${scorer?.name ?? '不知名球员'} 进球！ (${actualMinute}${isExtra ? '+' : ''}')`,
          });
        }
      }
      if (Math.random() < 0.08) {
        homeFouls++;
        if (Math.random() < 0.15) {
          events.push({
            minute: actualMinute,
            type: Math.random() < 0.2 ? 'red' : 'yellow',
            playerId: homePlayers[Math.floor(Math.random() * homePlayers.length)]?.id ?? '',
            clubId: homeClub.id,
            description: Math.random() < 0.2 ? '红牌！' : '黄牌警告',
          });
        }
      }
      if (Math.random() < 0.06) {
        homeCorners++;
      }
      // 伤病
      if (Math.random() < 0.003) {
        const injured = homePlayers[Math.floor(Math.random() * homePlayers.length)];
        if (injured) {
          events.push({
            minute: actualMinute,
            type: 'injury',
            playerId: injured.id,
            clubId: homeClub.id,
            description: `${injured.name} 受伤`,
          });
        }
      }
    }

    if (Math.random() < awayAttackChance) {
      awayShots++;
      const shotQuality = (awayStr + Math.random() * 20) / 100;
      const saveQuality = (homeStr + Math.random() * 20) / 100;
      const onTarget = Math.random() < shotQuality * 0.6;
      if (onTarget) {
        awayOnTarget++;
        if (Math.random() < shotQuality * 0.4 / (saveQuality * 0.3 + 0.01)) {
          awayScore++;
          const scorer = awayXI ? [...awayXI.mid, ...awayXI.fwd][Math.floor(Math.random() * ([...awayXI.mid, ...awayXI.fwd].length))] : null;
          events.push({
            minute: actualMinute,
            type: 'goal',
            playerId: scorer?.id ?? awayPlayers[0]?.id ?? '',
            clubId: awayClub.id,
            description: `${scorer?.name ?? '不知名球员'} 进球！ (${actualMinute}${isExtra ? '+' : ''}')`,
          });
        }
      }
      if (Math.random() < 0.08) {
        awayFouls++;
        if (Math.random() < 0.15) {
          events.push({
            minute: actualMinute,
            type: Math.random() < 0.2 ? 'red' : 'yellow',
            playerId: awayPlayers[Math.floor(Math.random() * awayPlayers.length)]?.id ?? '',
            clubId: awayClub.id,
            description: Math.random() < 0.2 ? '红牌！' : '黄牌警告',
          });
        }
      }
      if (Math.random() < 0.06) {
        awayCorners++;
      }
      if (Math.random() < 0.003) {
        const injured = awayPlayers[Math.floor(Math.random() * awayPlayers.length)];
        if (injured) {
          events.push({
            minute: actualMinute,
            type: 'injury',
            playerId: injured.id,
            clubId: awayClub.id,
            description: `${injured.name} 受伤`,
          });
        }
      }
    }

    // 点球（极小概率）
    if (Math.random() < 0.002) {
      const isHome = Math.random() < 0.5;
      events.push({
        minute: actualMinute,
        type: 'penalty',
        playerId: (isHome ? homePlayers : awayPlayers)[Math.floor(Math.random() * 11)]?.id ?? '',
        clubId: isHome ? homeClub.id : awayClub.id,
        description: '点球！',
      });
      if (Math.random() < 0.75) {
        if (isHome) homeScore++;
        else awayScore++;
      }
    }

    // 乌龙球
    if (Math.random() < 0.0008) {
      const isHomeOG = Math.random() < 0.5;
      if (isHomeOG) { awayScore++; }
      else { homeScore++; }
      events.push({
        minute: actualMinute,
        type: 'own_goal',
        playerId: (isHomeOG ? homePlayers : awayPlayers)[Math.floor(Math.random() * 11)]?.id ?? '',
        clubId: isHomeOG ? homeClub.id : awayClub.id,
        description: '乌龙球！',
      });
    }
  }

  const stats: MatchStats = {
    homePossession,
    awayPossession,
    homeShots,
    awayShots,
    homeShotsOnTarget: homeOnTarget,
    awayShotsOnTarget: awayOnTarget,
    homeFouls,
    awayFouls,
    homeCorners,
    awayCorners,
  };

  const playerXP = generateMatchXP(homePlayers, awayPlayers, events, homeClub.id, awayClub.id);

  return { homeScore, awayScore, stats, events, playerXP };
}

// 生成 SVG 战术板数据
export function generateTacticalBoard(
  homeClub: Club,
  awayClub: Club,
  homePlayers: Player[],
  awayPlayers: Player[],
  homeFormation: string,
  awayFormation: string,
  events: MatchEvent[],
): TacticalBoardData {
  const hForm = FORMATIONS[homeFormation] ?? [4, 4, 2];
  const aForm = FORMATIONS[awayFormation] ?? [4, 4, 2];

  const hXI = pickBestXI(homePlayers, hForm);
  const aXI = pickBestXI(awayPlayers, aForm);

  function playerPositions(form: number[], isHome: boolean): TacticalPlayer[] {
    const positions: TacticalPlayer[] = [];
    const allPlayers = isHome ? hXI : aXI;
    if (!allPlayers) return [];

    const yBase = isHome ? 10 : 90;
    const yDir = isHome ? 1 : -1;

    // GK
    const gkY = isHome ? 5 : 95;
    positions.push({ id: allPlayers.gk.id, name: allPlayers.gk.name, number: 1, x: 50, y: gkY, ovr: allPlayers.gk.ovr, hasBall: false });

    // DEF
    const defCount = form[0];
    for (let i = 0; i < defCount; i++) {
      const player = allPlayers.def[i];
      const x = 10 + (80 / (defCount + 1)) * (i + 1);
      positions.push({ id: player.id, name: player.name, number: i + 2, x, y: yBase + 25 * yDir, ovr: player.ovr, hasBall: false });
    }

    // MID
    const midCount = form[1];
    for (let i = 0; i < midCount; i++) {
      const player = allPlayers.mid[i];
      const x = 10 + (80 / (midCount + 1)) * (i + 1);
      positions.push({ id: player.id, name: player.name, number: i + 2 + defCount, x, y: yBase + 45 * yDir, ovr: player.ovr, hasBall: false });
    }

    // FWD
    const fwdCount = form[2];
    for (let i = 0; i < fwdCount; i++) {
      const player = allPlayers.fwd[i];
      const x = 10 + (80 / (fwdCount + 1)) * (i + 1);
      positions.push({ id: player.id, name: player.name, number: i + 2 + defCount + midCount, x, y: yBase + 65 * yDir, ovr: player.ovr, hasBall: false });
    }

    return positions;
  }

  const tacticalEvents: TacticalEvent[] = events.map(e => {
    const player = [...homePlayers, ...awayPlayers].find(p => p.id === e.playerId);
    return {
      minute: typeof e.minute === 'number' ? e.minute : parseInt(String(e.minute)) || 0,
      type: e.type,
      homePlayerId: e.clubId === homeClub.id ? e.playerId : undefined,
      awayPlayerId: e.clubId === awayClub.id ? e.playerId : undefined,
      positionX: player ? 30 + Math.random() * 40 : undefined,
      positionY: player ? (e.clubId === homeClub.id ? 10 + Math.random() * 40 : 50 + Math.random() * 40) : undefined,
    };
  });

  return {
    homeName: homeClub.name,
    awayName: awayClub.name,
    homeFormation: hForm,
    awayFormation: aForm,
    homePlayers: playerPositions(hForm, true),
    awayPlayers: playerPositions(aForm, false),
    events: tacticalEvents,
  };
}

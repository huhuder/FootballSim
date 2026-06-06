// 多联赛引擎 - 联赛创建、赛程生成、积分榜、升降级

import type { Club } from '../types/club';
import type { LeagueDivision, Fixture, LeagueTable, LeagueEntry, SeasonResult } from '../types/season';

/** 三级联赛定义 */
export const DIVISION_DEFS = [
  { id: 'div_1', name: '超级联赛', level: 1, promoteCount: 0, relegateCount: 2, teamCount: 12 },
  { id: 'div_2', name: '冠军联赛', level: 2, promoteCount: 2, relegateCount: 3, teamCount: 16 },
  { id: 'div_3', name: '发展联赛', level: 3, promoteCount: 3, relegateCount: 0, teamCount: 20 },
];

/** 将俱乐部按 tier 分配到各级联赛 */
export function createDivisions(clubs: Club[]): LeagueDivision[] {
  const byTier: Record<number, Club[]> = { 1: [], 2: [], 3: [] };
  for (const c of clubs) {
    byTier[c.tier]?.push(c);
  }

  return DIVISION_DEFS.map(def => {
    const divisionClubs = (byTier[def.level] ?? []).slice(0, def.teamCount);
    return {
      id: def.id,
      name: def.name,
      level: def.level,
      clubIds: divisionClubs.map(c => c.id),
      promoteCount: def.promoteCount,
      relegateCount: def.relegateCount,
      fixtureCount: (divisionClubs.length - 1) * 2, // 主客场双循环
    };
  });
}

/** 为单个联赛生成 Round-Robin 赛程 */
export function generateDivisionFixtures(
  division: LeagueDivision,
  clubs: Club[],
  seasonId: string,
): Fixture[] {
  const fixtures: Fixture[] = [];
  const teamIds = division.clubIds;
  if (teamIds.length < 2) return fixtures;

  const teams = teamIds.length % 2 === 0 ? [...teamIds] : [...teamIds, 'BYE'];
  const n = teams.length;
  const rounds = n - 1;
  const halfSize = n / 2;
  const totalRounds = rounds * 2;

  const rotation: string[] = [...teams.slice(1)];

  for (let round = 0; round < totalRounds; round++) {
    const week = round + 1;
    const pivot = teams[0];
    const rotated = round < rounds
      ? [...rotation]
      : [...rotation.slice(rounds - 1).reverse(), ...rotation.slice(0, rounds - 1).reverse()];

    const homeTeams: string[] = [];
    const awayTeams: string[] = [];

    if (round < rounds) {
      homeTeams.push(pivot);
      awayTeams.push(rotated[0]);
      for (let i = 1; i < halfSize; i++) {
        homeTeams.push(rotated[i]);
        awayTeams.push(rotated[n - 2 - i]);
      }
    } else {
      awayTeams.push(pivot);
      homeTeams.push(rotated[0]);
      for (let i = 1; i < halfSize; i++) {
        awayTeams.push(rotated[i]);
        homeTeams.push(rotated[n - 2 - i]);
      }
    }

    for (let i = 0; i < homeTeams.length; i++) {
      if (homeTeams[i] === 'BYE' || awayTeams[i] === 'BYE') continue;
      fixtures.push({
        id: `fix_${seasonId}_${division.id}_w${week}_${clubs.find(c => c.id === homeTeams[i])?.id}_${clubs.find(c => c.id === awayTeams[i])?.id}`,
        seasonId,
        divisionId: division.id,
        week,
        homeClubId: homeTeams[i],
        awayClubId: awayTeams[i],
        isCup: false,
      });
    }
  }

  return fixtures;
}

/** 计算某个联赛的积分榜 */
export function computeDivisionTable(
  divisionId: string,
  seasonId: string,
  fixtures: Fixture[],
  clubs: Club[],
): LeagueTable {
  const entries: Record<string, LeagueEntry> = {};

  for (const club of clubs) {
    entries[club.id] = {
      clubId: club.id,
      played: 0, won: 0, drawn: 0, lost: 0,
      goalsFor: 0, goalsAgainst: 0, points: 0,
    };
  }

  const divFixtures = fixtures.filter(f => f.divisionId === divisionId);
  for (const f of divFixtures) {
    if (!f.result) continue;
    const home = entries[f.homeClubId];
    const away = entries[f.awayClubId];
    if (!home || !away) continue;

    home.played++; away.played++;
    home.goalsFor += f.result.homeScore;
    home.goalsAgainst += f.result.awayScore;
    away.goalsFor += f.result.awayScore;
    away.goalsAgainst += f.result.homeScore;

    if (f.result.homeScore > f.result.awayScore) {
      home.won++; home.points += 3; away.lost++;
    } else if (f.result.homeScore < f.result.awayScore) {
      away.won++; away.points += 3; home.lost++;
    } else {
      home.drawn++; away.drawn++; home.points++; away.points++;
    }
  }

  const sorted = Object.values(entries).sort((a, b) => {
    if (b.points !== a.points) return b.points - a.points;
    const gdA = a.goalsFor - a.goalsAgainst;
    const gdB = b.goalsFor - b.goalsAgainst;
    if (gdB !== gdA) return gdB - gdA;
    return b.goalsFor - a.goalsFor;
  });

  return { seasonId, divisionId, entries: sorted };
}

/** 计算升降级 */
export function computePromotionRelegation(
  divisions: LeagueDivision[],
  tables: LeagueTable[],
  fixtureList: Fixture[],
): SeasonResult[] {
  const results: SeasonResult[] = [];

  for (const div of divisions) {
    const table = tables.find(t => t.divisionId === div.id);
    if (!table || table.entries.length === 0) continue;

    const sorted = table.entries;
    const champion = sorted[0]?.clubId ?? '';

    // 降级：从底部取 relegateCount 个
    const relegated = div.relegateCount > 0
      ? sorted.slice(-div.relegateCount).map(e => e.clubId)
      : [];

    // 升级：从下一级联赛顶部取
    const promoted: string[] = [];
    if (div.promoteCount > 0) {
      const lowerDiv = divisions.find(d => d.level === div.level + 1);
      if (lowerDiv) {
        const lowerTable = tables.find(t => t.divisionId === lowerDiv.id);
        if (lowerTable && lowerTable.entries.length >= div.promoteCount) {
          promoted.push(...lowerTable.entries.slice(0, div.promoteCount).map(e => e.clubId));
        }
      }
    }

    // 最佳射手：找到该联赛进球最多的球员
    let topScorerId = '';
    let maxGoals = 0;
    const scorerMap: Record<string, number> = {};
    for (const f of fixtureList.filter(f => f.divisionId === div.id && f.result)) {
      for (const e of f.result!.events) {
        if (e.type === 'goal') {
          scorerMap[e.playerId] = (scorerMap[e.playerId] ?? 0) + 1;
          if (scorerMap[e.playerId] > maxGoals) {
            maxGoals = scorerMap[e.playerId];
            topScorerId = e.playerId;
          }
        }
      }
    }

    results.push({
      seasonId: table.seasonId,
      divisionId: div.id,
      promotedClubs: promoted,
      relegatedClubs: relegated,
      champion,
      topScorerId,
    });
  }

  return results;
}

/** 应用升降级：更新俱乐部 tier 和 league 字段 */
export function applyPromotionRelegation(
  clubs: Club[],
  results: SeasonResult[],
  divisions: LeagueDivision[],
): Club[] {
  const updated = new Map(clubs.map(c => [c.id, { ...c }]));

  for (const result of results) {
    const div = divisions.find(d => d.id === result.divisionId);
    if (!div) continue;

    // 降级俱乐部
    for (const clubId of result.relegatedClubs) {
      const c = updated.get(clubId);
      if (c) {
        c.tier = Math.min(3, c.tier + 1);
        const lowerDiv = DIVISION_DEFS.find(d => d.level === c.tier);
        if (lowerDiv) c.league = lowerDiv.name;
      }
    }

    // 升级俱乐部
    for (const clubId of result.promotedClubs) {
      const c = updated.get(clubId);
      if (c) {
        c.tier = Math.max(1, c.tier - 1);
        const higherDiv = DIVISION_DEFS.find(d => d.level === c.tier);
        if (higherDiv) c.league = higherDiv.name;
      }
    }
  }

  return [...updated.values()];
}

/** 重建联赛分配（升降级后） */
export function rebuildDivisions(clubs: Club[]): LeagueDivision[] {
  const byTier: Record<number, Club[]> = { 1: [], 2: [], 3: [] };
  for (const c of clubs) {
    (byTier[c.tier] ??= []).push(c);
  }

  return DIVISION_DEFS.map(def => ({
    id: def.id,
    name: def.name,
    level: def.level,
    clubIds: (byTier[def.level] ?? []).slice(0, def.teamCount).map(c => c.id),
    promoteCount: def.promoteCount,
    relegateCount: def.relegateCount,
    fixtureCount: def.teamCount > 1 ? (def.teamCount - 1) * 2 : 0,
  }));
}

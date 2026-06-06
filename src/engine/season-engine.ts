// 赛季引擎 - 多联赛集成层（委托给 league-engine）

import type { Club } from '../types/club';
import type { Season, Fixture, LeagueTable, LeagueEntry, SeasonPhase, MatchResult, LeagueDivision } from '../types/season';
import { PHASE_ORDER } from '../types/season';
import { generateDivisionFixtures, computeDivisionTable, createDivisions, DIVISION_DEFS } from './league-engine';

// 创建新赛季
export function createSeason(year: number, clubs: Club[]): { season: Season; divisions: LeagueDivision[]; fixtures: Fixture[] } {
  const season: Season = {
    id: `season_${year}`,
    year,
    phase: 'pre-season',
    week: 1,
    totalWeeks: 52,
    startDate: Date.now(),
  };

  const divisions = createDivisions(clubs);

  // 为每级联赛生成赛程
  const allFixtures: Fixture[] = [];
  for (const div of divisions) {
    const divClubs = clubs.filter(c => div.clubIds.includes(c.id));
    const divFixtures = generateDivisionFixtures(div, divClubs, season.id);
    allFixtures.push(...divFixtures);
  }

  return { season, divisions, fixtures: allFixtures };
}

// 计算所有联赛积分榜
export function computeAllTables(
  divisions: LeagueDivision[],
  fixtures: Fixture[],
  clubs: Club[],
  seasonId: string,
): LeagueTable[] {
  return divisions.map(div => {
    const divClubs = clubs.filter(c => div.clubIds.includes(c.id));
    return computeDivisionTable(div.id, seasonId, fixtures, divClubs);
  });
}

// 获取下一阶段
export function getNextPhase(current: SeasonPhase): SeasonPhase {
  const idx = PHASE_ORDER.indexOf(current);
  if (idx < 0 || idx >= PHASE_ORDER.length - 1) return 'break';
  return PHASE_ORDER[idx + 1];
}

// 获取阶段周数
export function getPhaseWeeks(phase: SeasonPhase): number {
  switch (phase) {
    case 'pre-season': return 3;
    case 'league': return 38;
    case 'transfer-summer': return 12;
    case 'cup': return 4;
    case 'transfer-winter': return 6;
    case 'break': return 4;
    default: return 1;
  }
}

// 获取阶段标签
export function getPhaseLabel(phase: SeasonPhase): string {
  const labels: Record<SeasonPhase, string> = {
    'pre-season': '季前准备',
    'league': '联赛期',
    'transfer-summer': '夏季转会窗',
    'cup': '杯赛期',
    'transfer-winter': '冬季转会窗',
    'break': '休赛期',
  };
  return labels[phase];
}

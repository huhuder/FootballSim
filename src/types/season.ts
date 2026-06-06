// 赛季相关类型 - 多联赛扩展

export type SeasonPhase = 'pre-season' | 'league' | 'transfer-summer' | 'cup' | 'transfer-winter' | 'break';

export const PHASE_ORDER: SeasonPhase[] = [
  'pre-season', 'league', 'transfer-summer', 'cup', 'transfer-winter', 'break',
];

/** 联赛级别定义 */
export interface LeagueDivision {
  id: string;              // "div_1"
  name: string;            // "超级联赛"
  level: number;           // 1=顶级 2=次级 3=低级
  clubIds: string[];       // 本级别俱乐部 ID
  promoteCount: number;    // 升级名额
  relegateCount: number;   // 降级名额
  fixtureCount: number;    // 每队比赛场数
}

/** 多联赛赛季结构 */
export interface MultiLeagueSeason extends Season {
  divisions: LeagueDivision[];
}

export interface Season {
  id: string;
  year: number;           // 2024 表示 2024/25 赛季
  phase: SeasonPhase;
  week: number;           // 当前周
  totalWeeks: number;
  startDate: number;
}

export interface Fixture {
  id: string;
  seasonId: string;
  divisionId?: string;    // 所属联赛
  week: number;
  homeClubId: string;
  awayClubId: string;
  result?: MatchResult;
  isCup: boolean;
  cupRound?: string;
}

export interface MatchResult {
  homeScore: number;
  awayScore: number;
  stats: MatchStats;
  events: MatchEvent[];
  /** 球员比赛经验 */
  playerXP?: PlayerMatchXP[];
}

/** 球员单场经验 */
export interface PlayerMatchXP {
  playerId: string;
  xpGained: number;
  minutesPlayed: number;
  goals: number;
  assists: number;
  rating: number;  // 比赛评分 1-10
}

export interface MatchStats {
  homePossession: number;
  awayPossession: number;
  homeShots: number;
  awayShots: number;
  homeShotsOnTarget: number;
  awayShotsOnTarget: number;
  homeFouls: number;
  awayFouls: number;
  homeCorners: number;
  awayCorners: number;
}

export type MatchEventType = 'goal' | 'assist' | 'yellow' | 'red' | 'sub' | 'injury' | 'penalty' | 'penalty_saved' | 'own_goal';

export interface MatchEvent {
  minute: number;
  type: MatchEventType;
  playerId: string;
  clubId: string;
  description: string;
}

export interface LeagueTable {
  seasonId: string;
  divisionId: string;
  entries: LeagueEntry[];
}

export interface LeagueEntry {
  clubId: string;
  played: number;
  won: number;
  drawn: number;
  lost: number;
  goalsFor: number;
  goalsAgainst: number;
  points: number;
}

/** 赛季结算 - 升降级 */
export interface SeasonResult {
  seasonId: string;
  divisionId: string;
  promotedClubs: string[];    // 升级俱乐部 ID
  relegatedClubs: string[];   // 降级俱乐部 ID
  champion: string;            // 冠军俱乐部 ID
  topScorerId: string;         // 最佳射手
}

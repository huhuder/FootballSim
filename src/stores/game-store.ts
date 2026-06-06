// 游戏主状态管理 - 赛季阶段、双线身份、时间推进

import { create } from 'zustand';
import type { SeasonPhase } from '../types/season';
import type { Player } from '../types/player';
import type { Club } from '../types/club';

export type Identity = 'agent' | 'club';

type TabId = 'squad' | 'transfer' | 'match' | 'manage' | 'more';

type GamePhase = 'loading' | 'init' | 'playing';

interface GameState {
  identity: Identity;
  seasonYear: number;
  phase: SeasonPhase;
  week: number;
  userClubId: string | null;
  userAgencyId: string | null;
  isGameStarted: boolean;
  gamePhase: GamePhase;
  userClub: Club | null;
  allClubs: Club[];

  // UI state
  activeTab: TabId;
  seasonInfo: string;
  clubId: string | null;
  budget: number;
  wage: number;
  reputation: number;

  // Actions
  setIdentity: (id: Identity) => void;
  toggleIdentity: () => void;
  setSeason: (year: number, phase: SeasonPhase, week: number) => void;
  advanceWeek: () => void;
  advancePhase: (phase: SeasonPhase) => void;
  setUserClubId: (id: string) => void;
  setGamePhase: (p: GamePhase) => void;
  startGame: (club: Club, playerCount: number) => void;
  setActiveTab: (tab: TabId) => void;
  initFromDB: (club: Club, allClubs: Club[], playerCount: number) => void;
}

export const useGameStore = create<GameState>((set) => ({
  identity: 'club',
  seasonYear: 2024,
  phase: 'pre-season',
  week: 1,
  userClubId: null,
  userAgencyId: null,
  isGameStarted: false,
  gamePhase: 'loading',
  userClub: null,
  allClubs: [],

  activeTab: 'squad',
  seasonInfo: '2024/25 赛季 季前准备',
  clubId: null,
  budget: 500,
  wage: 120,
  reputation: 12,

  setIdentity: (identity) => set({ identity }),
  toggleIdentity: () => set((s) => ({ identity: s.identity === 'agent' ? 'club' : 'agent' })),
  setSeason: (seasonYear, phase, week) => set({ seasonYear, phase, week }),
  advanceWeek: () => set((s) => ({ week: s.week + 1 })),
  advancePhase: (phase) => set({ phase, week: 1 }),
  setUserClubId: (userClubId) => set({ userClubId }),
  setGamePhase: (gamePhase) => set({ gamePhase }),
  startGame: (club, playerCount) => set({
    userClubId: club.id,
    userClub: club,
    userAgencyId: `agency_${club.id}`,
    isGameStarted: true,
    gamePhase: 'playing',
    clubId: club.id,
    budget: club.budget,
    wage: club.wage,
    reputation: club.reputation,
    seasonInfo: `2024/25 赛季 季前准备 · ${playerCount}球员`,
  }),
  initFromDB: (club, allClubs, playerCount) => set({
    userClubId: club.id,
    userClub: club,
    allClubs,
    userAgencyId: `agency_${club.id}`,
    isGameStarted: true,
    gamePhase: 'playing',
    clubId: club.id,
    budget: club.budget,
    wage: club.wage,
    reputation: club.reputation,
    seasonInfo: `2024/25 赛季 季前准备 · ${playerCount}球员`,
  }),
  setActiveTab: (activeTab) => set({ activeTab }),
}));

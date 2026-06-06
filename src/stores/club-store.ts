// 俱乐部状态管理

import { create } from 'zustand';
import type { Club } from '../types/club';
import { db } from '../db/database';

interface ClubState {
  clubs: Club[];
  loading: boolean;

  loadFromDB: () => Promise<void>;
  addClubs: (clubs: Club[]) => Promise<void>;
  getClub: (id: string) => Club | undefined;
  updateClub: (id: string, updates: Partial<Club>) => Promise<void>;
  getUserClub: () => Club | undefined;
}

export const useClubStore = create<ClubState>((set, get) => ({
  clubs: [],
  loading: false,

  loadFromDB: async () => {
    set({ loading: true });
    const clubs = await db.clubs.toArray();
    set({ clubs, loading: false });
  },

  addClubs: async (clubs) => {
    await db.clubs.bulkPut(clubs);
    const all = await db.clubs.toArray();
    set({ clubs: all });
  },

  getClub: (id) => get().clubs.find((c) => c.id === id),

  updateClub: async (id, updates) => {
    await db.clubs.update(id, updates);
    set((s) => ({
      clubs: s.clubs.map((c) => (c.id === id ? { ...c, ...updates } : c)),
    }));
  },

  getUserClub: () => {
    // getUserClub 需要从外部传入 userClubId，参见 game-store
    // 此处保留接口兼容性，由调用方自行传入
    return undefined;
  },
}));

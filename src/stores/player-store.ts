// 球员状态管理

import { create } from 'zustand';
import type { Player } from '../types/player';
import { db } from '../db/database';
import { generatePlayer, generatePlayers } from '../db/player-generator';

interface PlayerState {
  players: Player[];
  loading: boolean;

  loadFromDB: () => Promise<void>;
  generateAndSave: (count: number) => Promise<void>;
  addPlayer: (player: Player) => Promise<void>;
  updatePlayer: (id: string, updates: Partial<Player>) => Promise<void>;
  getPlayersByClub: (clubId: string) => Player[];
  searchPlayers: (query: string) => Player[];
}

export const usePlayerStore = create<PlayerState>((set, get) => ({
  players: [],
  loading: false,

  loadFromDB: async () => {
    set({ loading: true });
    const players = await db.players.toArray();
    set({ players, loading: false });
  },

  generateAndSave: async (count) => {
    set({ loading: true });
    const newPlayers = generatePlayers(count);
    await db.players.bulkPut(newPlayers);
    const all = await db.players.toArray();
    set({ players: all, loading: false });
  },

  addPlayer: async (player) => {
    await db.players.put(player);
    set((s) => ({ players: [...s.players, player] }));
  },

  updatePlayer: async (id, updates) => {
    await db.players.update(id, updates);
    set((s) => ({
      players: s.players.map((p) => (p.id === id ? { ...p, ...updates } : p)),
    }));
  },

  getPlayersByClub: (clubId) => {
    return get().players.filter((p) => p.clubId === clubId);
  },

  searchPlayers: (query) => {
    const q = query.toLowerCase();
    return get().players.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.nationality.toLowerCase().includes(q) ||
        p.position.toLowerCase().includes(q)
    );
  },
}));

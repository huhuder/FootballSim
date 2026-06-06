import Dexie, { Table } from 'dexie';
import type { Player } from '../types/player';
import type { Club } from '../types/club';
import type { Season, Fixture, LeagueTable } from '../types/season';
import type { TransferListing, ScoutReport } from '../types/transfer';

export class FootballSimDB extends Dexie {
  players!: Table<Player, string>;
  clubs!: Table<Club, string>;
  seasons!: Table<Season, string>;
  fixtures!: Table<Fixture, string>;
  leagueTables!: Table<LeagueTable, string>;
  transferListings!: Table<TransferListing, string>;
  scoutReports!: Table<ScoutReport, string>;

  constructor() {
    super('FootballSimDB');
    this.version(1).stores({
      players: 'id, name, age, position, clubId, ovr, potential, nationality',
      clubs: 'id, name, nation, league, tier, reputation',
      seasons: 'id, year',
      fixtures: 'id, seasonId, week, homeClubId, awayClubId',
      leagueTables: 'seasonId',
      transferListings: 'id, playerId, fromClubId, status',
      scoutReports: 'id, playerId, timestamp',
    });
  }
}

export const db = new FootballSimDB();

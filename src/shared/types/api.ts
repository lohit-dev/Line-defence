import type { LeaderboardEntry } from './game';

export type SubmitScoreRequest = {
  score: number;
  wave: number;
};

export type SubmitScoreResponse = {
  success: boolean;
  newRank: number;
  leaderboard: LeaderboardEntry[];
};

export type GetLeaderboardResponse = {
  leaderboard: LeaderboardEntry[];
  userRank?: number;
};

// Simple Init (no more daily puzzle needed as it's client-generated waves)
export type GameInitResponse = {
  userBestScore: number;
  username: string;
};

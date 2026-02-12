// Core Entity Types
export type Position = {
  x: number;
  y: number;
};

export type Player = {
  position: Position;
  health: number;
  energy: number;
  maxEnergy: number;
};

export type EnemyType = 'goblin' | 'tank' | 'sprinter';

export type Enemy = {
  id: string;
  type: EnemyType;
  position: Position;
  speed: number;
  health: number;
  damage: number;
  target?: Position;
  frozen?: boolean;
};

export type Line = {
  id: string;
  start: Position;
  end: Position;
  createdAt: number;
  duration: number;
  health: number;
};

export type PowerUpType = 'freeze' | 'nuke' | 'heal';

export interface PowerUp {
  id: string;
  type: PowerUpType;
  position: Position;
  createdAt: number;
  duration: number;
}

// Game State
export type GameStatus = 'idle' | 'playing' | 'game_over' | 'victory';

export type GameState = {
  status: GameStatus;
  player: Player;
  enemies: Enemy[];
  lines: Line[];
  powerUps: PowerUp[];
  wave: number;
  waveEnemiesSpawned: number;
  score: number;
  highScore: number;
  gameTime: number;
  freezeEndTime: number;
};

// API Types
export type LeaderboardEntry = {
  rank: number;
  username: string;
  score: number;
  wave: number;
};

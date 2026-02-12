import { Position, EnemyType, Enemy } from '../types/game';
import { rng } from './random';

// Wave Configuration
type WaveConfig = {
  count: number;
  interval: number; // Spawn delay
  types: EnemyType[];
  speedMultiplier: number;
};

const WAVES: Record<number, WaveConfig> = {
  1: { count: 5, interval: 2000, types: ['goblin'], speedMultiplier: 1 },
  2: { count: 8, interval: 1800, types: ['goblin', 'goblin', 'tank'], speedMultiplier: 1.1 },
  3: { count: 12, interval: 1500, types: ['goblin', 'sprinter'], speedMultiplier: 1.2 },
  4: { count: 15, interval: 1200, types: ['tank', 'sprinter', 'goblin'], speedMultiplier: 1.3 },
  5: { count: 20, interval: 1000, types: ['sprinter'], speedMultiplier: 1.5 },
};

export const getWaveConfig = (waveNum: number): WaveConfig => {
  return (
    WAVES[waveNum] || {
      count: 10 + waveNum * 2,
      interval: Math.max(500, 2000 - waveNum * 100),
      types: ['goblin', 'tank', 'sprinter'],
      speedMultiplier: 1 + waveNum * 0.1,
    }
  );
};

export const createEnemy = (id: string, type: EnemyType, spawnPos: Position): Enemy => {
  const baseStats = {
    goblin: { speed: 1.5, health: 30, damage: 10 },
    tank: { speed: 0.8, health: 100, damage: 20 },
    sprinter: { speed: 2.5, health: 15, damage: 5 },
  };

  const stats = baseStats[type];

  return {
    id,
    type,
    position: { ...spawnPos },
    speed: stats.speed,
    health: stats.health,
    damage: stats.damage,
  };
};

// Spawn points around the 10x10 grid (assumed 0-100 coordinates)
export const getRandomSpawnPoint = (): Position => {
  const side = Math.floor(rng.next() * 4); // 0: Top, 1: Right, 2: Bottom, 3: Left
  const randomMain = rng.next() * 100; // Random position along the side

  switch (side) {
    case 0:
      return { x: randomMain, y: -10 }; // Top
    case 1:
      return { x: 110, y: randomMain }; // Right
    case 2:
      return { x: randomMain, y: 110 }; // Bottom
    case 3:
      return { x: -10, y: randomMain }; // Left
    default:
      return { x: 0, y: 0 };
  }
};

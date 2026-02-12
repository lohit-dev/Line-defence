import { useState, useEffect, useRef, useCallback } from 'react';
import { GameState, Line, Position, GameStatus, PowerUpType } from '../../shared/types/game';
import {
  createEnemy,
  getRandomSpawnPoint,
  getWaveConfig,
} from '../../shared/utils/puzzleGenerator';
import { checkLineCollision, getDistance } from '../../shared/utils/validationUtils';
import { soundManager } from '../game/utils/soundManager';
import { rng } from '../../shared/utils/random';

const FPS = 60;
const TICK_RATE = 1000 / FPS;

const PLAYER_SIZE = 5;
const ENERGY_REGEN = 0.1; // per tick
const LINE_COST_PER_UNIT = 1;

export const useGame = () => {
  // Game State
  const [gameState, setGameState] = useState<GameState>({
    status: 'idle',
    player: {
      position: { x: 50, y: 50 }, // Center
      health: 60,
      energy: 100,
      maxEnergy: 100,
    },
    enemies: [],
    lines: [],
    powerUps: [],
    wave: 1,
    waveEnemiesSpawned: 0,
    score: 0,
    highScore: 0,
    gameTime: 0,
    freezeEndTime: 0,
  });

  // Refs for performance
  const stateRef = useRef<GameState>(gameState);
  const loopRef = useRef<number | null>(null);
  const drawingRef = useRef<{ start: Position; current: Position } | null>(null);
  const lastTickRef = useRef<number>(0);

  // Sync ref with state
  useEffect(() => {
    stateRef.current = gameState;
  }, [gameState]);

  // Init Daily Seed
  useEffect(() => {
    // Init Daily Seed based on YYYYMMDD
    const seed = parseInt(new Date().toISOString().slice(0, 10).replace(/-/g, ''), 10);
    rng.setSeed(seed);
  }, []);

  // Start Game
  const startGame = useCallback(() => {
    const initialState: GameState = {
      status: 'playing',
      player: {
        position: { x: 50, y: 50 },
        health: 60, // Reduced from 100
        energy: 100,
        maxEnergy: 100,
      },
      enemies: [],
      lines: [],
      powerUps: [],
      wave: 1,
      waveEnemiesSpawned: 0,
      score: 0,
      highScore: gameState.highScore, // Preserve high score
      gameTime: 0,
      freezeEndTime: 0,
    };

    soundManager.playStart();

    setGameState(initialState);
    stateRef.current = initialState;
    lastTickRef.current = Date.now();

    if (loopRef.current) cancelAnimationFrame(loopRef.current);
    loopRef.current = requestAnimationFrame(gameLoop);
  }, []);

  // Main Game Loop
  const gameLoop = useCallback(() => {
    const now = Date.now();
    const dt = now - lastTickRef.current;

    if (stateRef.current.status !== 'playing') return;

    if (dt >= TICK_RATE) {
      updateGameLogic(dt);
      lastTickRef.current = now;
    }

    loopRef.current = requestAnimationFrame(gameLoop);
  }, []);

  // Update Logic
  const updateGameLogic = (dt: number) => {
    const state = stateRef.current;
    if (state.status !== 'playing') return;

    // 1. Regen Energy
    let newEnergy = Math.min(state.player.maxEnergy, state.player.energy + ENERGY_REGEN);

    // 2. Wave Management
    const waveConfig = getWaveConfig(state.wave);
    let waveEnemiesSpawned = state.waveEnemiesSpawned;
    let currentWave = state.wave;

    // Increment Wave if done
    if (waveEnemiesSpawned >= waveConfig.count && state.enemies.length === 0) {
      currentWave++;
      waveEnemiesSpawned = 0;
      soundManager.playPowerUp(); // Wave Clear Sound
    }

    // Spawn Enemies
    if (waveEnemiesSpawned < waveConfig.count) {
      // Approx spawn rate matching interval
      const chance = 1000 / waveConfig.interval / 60;

      if (rng.next() < chance) {
        const typeIndex = Math.floor(rng.next() * waveConfig.types.length);
        const type = waveConfig.types[typeIndex] || 'goblin';
        const spawnPos = getRandomSpawnPoint();
        const newEnemy = createEnemy(`e-${Date.now()}-${rng.next()}`, type, spawnPos);
        state.enemies.push(newEnemy);
        waveEnemiesSpawned++;
      }
    }

    // 3. PowerUp Spawning (Score > 70)
    const now = Date.now();
    const nextPowerUps = state.powerUps.filter((p) => now - p.createdAt < p.duration);

    if (state.score > 70 && rng.next() < 0.001) {
      // 0.1% chance per tick (~every 16s)
      const types: PowerUpType[] = ['freeze', 'nuke', 'heal'];
      const typeIndex = Math.floor(rng.next() * types.length);
      const type = types[typeIndex] || 'heal';

      // Spawn in the inner 80% of the grid to be accessible
      const pos = { x: rng.next() * 80 + 10, y: rng.next() * 80 + 10 };

      nextPowerUps.push({
        id: `p-${Date.now()}`,
        type,
        position: pos,
        createdAt: now,
        duration: 10000,
      });
    }

    // 4. Update Lines (Duration)
    const nextLines = state.lines.filter((line) => now - line.createdAt < line.duration);

    // 5. Physics & Interactions
    let playerHealth = state.player.health;
    let freezeExpiry = state.freezeEndTime;
    const isFrozen = now < freezeExpiry;
    let nukeTriggered = false;

    // A. PowerUp Collection (Line Intersect)
    for (let i = nextPowerUps.length - 1; i >= 0; i--) {
      const p = nextPowerUps[i];
      if (!p) continue;

      let collected = false;

      for (const line of nextLines) {
        if (checkLineCollision(p.position, 3, line.start, line.end)) {
          collected = true;
          break;
        }
      }

      if (collected && p) {
        nextPowerUps.splice(i, 1);
        soundManager.playPowerUp();

        if (p.type === 'heal') playerHealth = Math.min(state.player.maxEnergy, playerHealth + 30);
        if (p.type === 'nuke') nukeTriggered = true;
        if (p.type === 'freeze') freezeExpiry = now + 5000;
      }
    }

    if (nukeTriggered) {
      soundManager.playExplosion();
    }

    // B. Enemy Movement & Collision
    const survivingEnemies: typeof state.enemies = [];
    let enemiesDestroyed = 0;

    state.enemies.forEach((enemy) => {
      // If nuked, die immediately
      if (nukeTriggered) {
        enemiesDestroyed++;
        return;
      }

      if (enemy.health <= 0) return;

      // Move
      const speedMod = isFrozen ? 0.5 : 1.0;
      const dx = state.player.position.x - enemy.position.x;
      const dy = state.player.position.y - enemy.position.y;
      const dist = Math.sqrt(dx * dx + dy * dy);

      if (dist > 0) {
        const moveDist = ((enemy.speed * speedMod * dt) / 1000) * 10;
        enemy.position.x += (dx / dist) * moveDist;
        enemy.position.y += (dy / dist) * moveDist;
      }

      // Line Collision (Damage)
      let hitLine = false;
      for (const line of nextLines) {
        if (checkLineCollision(enemy.position, 2, line.start, line.end)) {
          hitLine = true;
          break;
        }
      }

      // Check if hit line OR destroyed
      if (hitLine) {
        enemy.health = 0;
        soundManager.playShoot();
        enemiesDestroyed++;
      } else {
        // Player Collision check
        if (getDistance(enemy.position, state.player.position) < PLAYER_SIZE) {
          playerHealth -= enemy.damage;
          enemy.health = 0;
          soundManager.playHit();
          enemiesDestroyed++; // Still counts as destroyed? Or no score?
          // Usually taking damage shouldn't give score.
          // But simplified: yes.
        } else {
          // Survived this tick
          survivingEnemies.push(enemy);
        }
      }
    });

    // Check Game Over or Victory
    let status: GameStatus = 'playing';

    if (playerHealth <= 0) {
      status = 'game_over';
      soundManager.playExplosion();
      cancelAnimationFrame(loopRef.current!);
    } else if (currentWave > 10) {
      // WIN CONDITION (Beat Wave 10)
      status = 'victory';
      soundManager.playVictory();
      cancelAnimationFrame(loopRef.current!);
    }

    // Update State
    const nextState: GameState = {
      ...state,
      status,
      player: {
        ...state.player,
        health: playerHealth,
        energy: newEnergy,
      },
      enemies: survivingEnemies,
      lines: nextLines,
      powerUps: nextPowerUps,
      wave: currentWave,
      waveEnemiesSpawned,
      score: state.score + enemiesDestroyed * 10,
      freezeEndTime: freezeExpiry,
    };

    stateRef.current = nextState;
    setGameState(nextState);
  };

  // Drawing Actions
  const startDrawing = (pos: Position) => {
    if (gameState.status !== 'playing') return;
    drawingRef.current = { start: pos, current: pos };
  };

  const updateDrawing = (pos: Position) => {
    if (!drawingRef.current) return;
    drawingRef.current.current = pos;
  };

  const endDrawing = () => {
    if (!drawingRef.current || gameState.status !== 'playing') return;

    const { start, current } = drawingRef.current;
    const dist = getDistance(start, current);
    const cost = dist * LINE_COST_PER_UNIT;

    if (stateRef.current.player.energy >= cost && dist > 2) {
      // Create Line
      const newLine: Line = {
        id: `l-${Date.now()}`,
        start,
        end: current,
        createdAt: Date.now(),
        duration: 5000, // 5 seconds
        health: 10,
      };

      const nextState = {
        ...stateRef.current,
        lines: [...stateRef.current.lines, newLine],
        player: {
          ...stateRef.current.player,
          energy: stateRef.current.player.energy - cost,
        },
      };

      stateRef.current = nextState;
      setGameState(nextState);

      soundManager.playPowerUp();
    }

    drawingRef.current = null;
  };

  // Cleanup
  useEffect(() => {
    return () => {
      if (loopRef.current) cancelAnimationFrame(loopRef.current);
    };
  }, []);

  return {
    gameState,
    startGame,
    startDrawing,
    updateDrawing,
    endDrawing,
    currentDrag: drawingRef.current,
  };
};

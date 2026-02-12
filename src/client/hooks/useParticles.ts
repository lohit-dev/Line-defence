import { useState, useRef, useCallback, useEffect } from 'react';
import type { Position } from '../../shared/types/game';
import { Particle, createExplosion } from '../game/utils/particleSystem';

export const useParticles = () => {
  const [particles, setParticles] = useState<Particle[]>([]);
  const lastTickRef = useRef<number>(0);
  const loopRef = useRef<number | null>(null);

  const spawnExplosion = useCallback((pos: Position, color: string) => {
    const newParticles = createExplosion(pos, color);
    setParticles((prev) => [...prev, ...newParticles]);
  }, []);

  const updateParticles = useCallback(() => {
    const now = Date.now();
    const dt = (now - lastTickRef.current) / 1000;
    lastTickRef.current = now;

    setParticles((prev) =>
      prev
        .map((p) => ({
          ...p,
          position: {
            x: p.position.x + p.velocity.x * dt * 50, // simple physics
            y: p.position.y + p.velocity.y * dt * 50,
          },
          lifetime: p.lifetime - dt * 2.0, // Face twice as fast
        }))
        .filter((p) => p.lifetime > 0)
    );

    loopRef.current = requestAnimationFrame(updateParticles);
  }, []);

  useEffect(() => {
    lastTickRef.current = Date.now();
    loopRef.current = requestAnimationFrame(updateParticles);
    return () => {
      if (loopRef.current) cancelAnimationFrame(loopRef.current);
    };
  }, [updateParticles]);

  return { particles, spawnExplosion };
};

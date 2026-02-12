import { Position } from '../../../shared/types/game';

export type Particle = {
  id: string;
  position: Position;
  velocity: Position;
  color: string;
  lifetime: number;
  size: number;
};

export const createExplosion = (pos: Position, color: string, count = 8): Particle[] => {
  const particles: Particle[] = [];
  for (let i = 0; i < count; i++) {
    const angle = (Math.PI * 2 * i) / count;
    const speed = Math.random() * 0.5 + 0.5;
    particles.push({
      id: `p-${Date.now()}-${i}`,
      position: { ...pos },
      velocity: {
        x: Math.cos(angle) * speed,
        y: Math.sin(angle) * speed,
      },
      color,
      lifetime: 1.0, // 1 second
      size: Math.random() * 2 + 1,
    });
  }
  return particles;
};

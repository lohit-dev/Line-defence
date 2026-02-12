import type { Position } from '../types/game';

// Utility to calculate distance between two points
export const getDistance = (p1: Position, p2: Position): number => {
  return Math.sqrt(Math.pow(p2.x - p1.x, 2) + Math.pow(p2.y - p1.y, 2));
};

// Line Point Collision (Circle to Line Segment)
// Returns true if a circle (enemy) at `circlePos` with `radius` intersects line segment `p1`-`p2`
export const checkLineCollision = (
  circlePos: Position,
  radius: number,
  lineStart: Position,
  lineEnd: Position
): boolean => {
  // A = dist(circlePos, lineStart)
  // B = dist(circlePos, lineEnd)
  // C = dist(lineStart, lineEnd)

  // Convert standard line algorithm
  const x0 = circlePos.x;
  const y0 = circlePos.y;
  const x1 = lineStart.x;
  const y1 = lineStart.y;
  const x2 = lineEnd.x;
  const y2 = lineEnd.y;

  const A = x0 - x1;
  const B = y0 - y1;
  const C = x2 - x1;
  const D = y2 - y1;

  const dot = A * C + B * D;
  const len_sq = C * C + D * D;

  // Parameter to find closest point on line segment
  let param = -1;
  if (len_sq !== 0) {
    param = dot / len_sq;
  }

  let xx, yy;

  if (param < 0) {
    xx = x1;
    yy = y1;
  } else if (param > 1) {
    xx = x2;
    yy = y2;
  } else {
    xx = x1 + param * C;
    yy = y1 + param * D;
  }

  const dx = x0 - xx;
  const dy = y0 - yy;

  return dx * dx + dy * dy < radius * radius;
};

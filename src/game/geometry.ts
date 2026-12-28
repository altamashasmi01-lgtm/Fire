import type { Vec2 } from './types';

export interface RayHit {
  t: number; // 0..1 along segment
  point: Vec2;
  normal: Vec2;
}

export function normalize(v: Vec2): Vec2 {
  const len = Math.hypot(v.x, v.y);
  if (len < 1e-8) return { x: 1, y: 0 };
  return { x: v.x / len, y: v.y / len };
}

export function reflect(dir: Vec2, normal: Vec2): Vec2 {
  const d = dir.x * normal.x + dir.y * normal.y;
  return {
    x: dir.x - 2 * d * normal.x,
    y: dir.y - 2 * d * normal.y,
  };
}

/**
 * Swept segment [p0 -> p1] vs Axis-Aligned Bounding Box expanded by radius `r`.
 * Returns exact first impact parameter t in [0, 1] and outward normal.
 */
export function segmentVsAABB(
  p0: Vec2,
  p1: Vec2,
  rx: number,
  ry: number,
  rw: number,
  rh: number,
  pad = 0
): RayHit | null {
  const minX = rx - pad;
  const minY = ry - pad;
  const maxX = rx + rw + pad;
  const maxY = ry + rh + pad;

  const dx = p1.x - p0.x;
  const dy = p1.y - p0.y;

  let tMin = 0;
  let tMax = 1;
  let hitNx = 0;
  let hitNy = 0;

  if (Math.abs(dx) < 1e-8) {
    if (p0.x < minX || p0.x > maxX) return null;
  } else {
    const invDx = 1 / dx;
    let t1 = (minX - p0.x) * invDx;
    let t2 = (maxX - p0.x) * invDx;
    let n = -1;
    if (t1 > t2) {
      const tmp = t1;
      t1 = t2;
      t2 = tmp;
      n = 1;
    }
    if (t1 > tMin) {
      tMin = t1;
      hitNx = n;
      hitNy = 0;
    }
    tMax = Math.min(tMax, t2);
    if (tMin > tMax) return null;
  }

  if (Math.abs(dy) < 1e-8) {
    if (p0.y < minY || p0.y > maxY) return null;
  } else {
    const invDy = 1 / dy;
    let t1 = (minY - p0.y) * invDy;
    let t2 = (maxY - p0.y) * invDy;
    let n = -1;
    if (t1 > t2) {
      const tmp = t1;
      t1 = t2;
      t2 = tmp;
      n = 1;
    }
    if (t1 > tMin) {
      tMin = t1;
      hitNx = 0;
      hitNy = n;
    }
    tMax = Math.min(tMax, t2);
    if (tMin > tMax) return null;
  }

  // Handle starting right inside box edge: push outward along nearest face.
  if (tMin === 0 && hitNx === 0 && hitNy === 0) {
    const distLeft = Math.abs(p0.x - minX);
    const distRight = Math.abs(maxX - p0.x);
    const distTop = Math.abs(p0.y - minY);
    const distBottom = Math.abs(maxY - p0.y);
    const m = Math.min(distLeft, distRight, distTop, distBottom);
    if (m === distLeft) hitNx = -1;
    else if (m === distRight) hitNx = 1;
    else if (m === distTop) hitNy = -1;
    else hitNy = 1;
    return null; // Ignore if already embedded to prevent instant sticky loop
  }

  if (tMin < 0 || tMin > 1) return null;

  return {
    t: tMin,
    point: { x: p0.x + dx * tMin, y: p0.y + dy * tMin },
    normal: { x: hitNx, y: hitNy },
  };
}

/**
 * Swept segment [p0 -> p1] vs Circle (cx, cy, cr + bulletRadius).
 */
export function segmentVsCircle(
  p0: Vec2,
  p1: Vec2,
  cx: number,
  cy: number,
  radius: number
): RayHit | null {
  const dx = p1.x - p0.x;
  const dy = p1.y - p0.y;
  const fx = p0.x - cx;
  const fy = p0.y - cy;

  const a = dx * dx + dy * dy;
  if (a < 1e-8) return null;

  const b = 2 * (fx * dx + fy * dy);
  const c = fx * fx + fy * fy - radius * radius;

  // Already overlapping at start
  if (c <= 0) {
    const n = normalize({ x: fx, y: fy });
    return { t: 0, point: { x: p0.x, y: p0.y }, normal: n };
  }

  const disc = b * b - 4 * a * c;
  if (disc < 0) return null;

  const sqrtDisc = Math.sqrt(disc);
  const t = (-b - sqrtDisc) / (2 * a);
  if (t < 0 || t > 1) return null;

  const hx = p0.x + dx * t;
  const hy = p0.y + dy * t;
  return {
    t,
    point: { x: hx, y: hy },
    normal: normalize({ x: hx - cx, y: hy - cy }),
  };
}

/**
 * Swept segment [p0 -> p1] vs thick capsule segment [(ax,ay) -> (bx,by)] with radius `halfThickness`.
 * Used for angled steel ramps so bullets bounce cleanly off faces AND rounded end-caps without tunneling.
 */
export function segmentVsCapsule(
  p0: Vec2,
  p1: Vec2,
  ax: number,
  ay: number,
  bx: number,
  by: number,
  halfThickness: number
): RayHit | null {
  const sx = bx - ax;
  const sy = by - ay;
  const sLen = Math.hypot(sx, sy);
  if (sLen < 1e-5) {
    return segmentVsCircle(p0, p1, ax, ay, halfThickness);
  }
  const tx = sx / sLen;
  const ty = sy / sLen;
  const nx = -ty;
  const ny = tx;

  let best: RayHit | null = null;

  // Check both rounded end caps
  const capA = segmentVsCircle(p0, p1, ax, ay, halfThickness);
  if (capA && capA.t > 0) best = capA;
  const capB = segmentVsCircle(p0, p1, bx, by, halfThickness);
  if (capB && capB.t > 0 && (!best || capB.t < best.t)) best = capB;

  // Check both offset side lines
  for (const side of [1, -1]) {
    const ox = nx * halfThickness * side;
    const oy = ny * halfThickness * side;
    const lx1 = ax + ox;
    const ly1 = ay + oy;
    const lx2 = bx + ox;
    const ly2 = by + oy;

    const hit = segmentVsSegment(p0.x, p0.y, p1.x, p1.y, lx1, ly1, lx2, ly2);
    if (hit !== null && hit.t >= 0) {
      const nVec = { x: nx * side, y: ny * side };
      // Only collide if approaching the face
      const approach = (p1.x - p0.x) * nVec.x + (p1.y - p0.y) * nVec.y;
      if (approach < 0) {
        if (best === null || hit.t < (best as RayHit).t) {
          best = { t: hit.t, point: hit.point, normal: nVec };
        }
      }
    }
  }

  return best;
}

export function segmentVsSegment(
  p0x: number,
  p0y: number,
  p1x: number,
  p1y: number,
  q0x: number,
  q0y: number,
  q1x: number,
  q1y: number
): { t: number; u: number; point: Vec2 } | null {
  const rx = p1x - p0x;
  const ry = p1y - p0y;
  const sx = q1x - q0x;
  const sy = q1y - q0y;
  const denom = rx * sy - ry * sx;
  if (Math.abs(denom) < 1e-8) return null;

  const qpx = q0x - p0x;
  const qpy = q0y - p0y;
  const t = (qpx * sy - qpy * sx) / denom;
  const u = (qpx * ry - qpy * rx) / denom;

  if (t >= 0 && t <= 1 && u >= 0 && u <= 1) {
    return {
      t,
      u,
      point: { x: p0x + rx * t, y: p0y + ry * t },
    };
  }
  return null;
}

export function circleIntersectsAABB(
  cx: number,
  cy: number,
  cr: number,
  rx: number,
  ry: number,
  rw: number,
  rh: number
): boolean {
  const closestX = Math.max(rx, Math.min(cx, rx + rw));
  const closestY = Math.max(ry, Math.min(cy, ry + rh));
  const dx = cx - closestX;
  const dy = cy - closestY;
  return dx * dx + dy * dy <= cr * cr;
}

export function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

export function degToRad(deg: number): number {
  return (deg * Math.PI) / 180;
}

export function radToDeg(rad: number): number {
  return (rad * 180) / Math.PI;
}

/**
 * Deterministic PRNG (Mulberry32) for generating Levels 11-300 identically on every device.
 */
export function createRng(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

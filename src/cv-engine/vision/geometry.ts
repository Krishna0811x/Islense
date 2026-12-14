import type { Landmark, Vec2, Vec3 } from "../types/vision";

export const clamp01 = (value: number): number => Math.min(1, Math.max(0, value));
export const distance2 = (a: { x: number; y: number }, b: { x: number; y: number }): number => Math.hypot(a.x - b.x, a.y - b.y);
export const distance3 = (a: Landmark, b: Landmark): number => Math.hypot(a.x - b.x, a.y - b.y, (a.z ?? 0) - (b.z ?? 0));
export const midpoint = <T extends { x: number; y: number; z?: number }>(points: readonly T[]): Vec3 => {
  const sum = points.reduce((acc, p) => ({ x: acc.x + p.x, y: acc.y + p.y, z: acc.z + (p.z ?? 0) }), { x: 0, y: 0, z: 0 });
  return { x: sum.x / points.length, y: sum.y / points.length, z: sum.z / points.length };
};
export const subtract = (a: Landmark, b: Landmark): Vec3 => ({ x: a.x - b.x, y: a.y - b.y, z: (a.z ?? 0) - (b.z ?? 0) });
export const cross = (a: Vec3, b: Vec3): Vec3 => ({ x: a.y * b.z - a.z * b.y, y: a.z * b.x - a.x * b.z, z: a.x * b.y - a.y * b.x });
export const normalize = (v: Vec3): Vec3 => { const len = Math.hypot(v.x, v.y, v.z) || 1; return { x: v.x / len, y: v.y / len, z: v.z / len }; };
export const direction2 = (from: Vec2, to: Vec2): Vec2 => { const d = distance2(from, to) || 1; return { x: (to.x - from.x) / d, y: (to.y - from.y) / d }; };

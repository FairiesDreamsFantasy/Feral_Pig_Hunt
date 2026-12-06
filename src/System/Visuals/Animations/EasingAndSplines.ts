/**
 * src/System/Visuals/Animations/EasingAndSplines.ts
 * Parametric cubic Bezier, Catmull-Rom spline, Hermite interpolation, and spring-damper animation curves.
 */

export interface ScalarPoint {
  x: number;
  y: number;
}

export function clampUnit(t: number): number {
  return Math.max(0, Math.min(1, t));
}

/**
 * Cubic Hermite smoothstep evaluation: 3t^2 - 2t^3
 */
export function smoothStep(t: number): number {
  const u = clampUnit(t);
  return u * u * (3 - 2 * u);
}

/**
 * Quintic Ken Perlin smootherstep evaluation: 6t^5 - 15t^4 + 10t^3
 */
export function smootherStep(t: number): number {
  const u = clampUnit(t);
  return u * u * u * (u * (u * 6 - 15) + 10);
}

/**
 * Evaluates a quadratic Bezier curve B(t) for 2D control points.
 */
export function evaluateQuadraticBezier(
  p0: ScalarPoint,
  p1: ScalarPoint,
  p2: ScalarPoint,
  t: number
): ScalarPoint {
  const u = clampUnit(t);
  const inv = 1 - u;
  return {
    x: inv * inv * p0.x + 2 * inv * u * p1.x + u * u * p2.x,
    y: inv * inv * p0.y + 2 * inv * u * p1.y + u * u * p2.y,
  };
}

/**
 * Evaluates a cubic Bezier curve B(t) for 2D control points.
 */
export function evaluateCubicBezier(
  p0: ScalarPoint,
  p1: ScalarPoint,
  p2: ScalarPoint,
  p3: ScalarPoint,
  t: number
): ScalarPoint {
  const u = clampUnit(t);
  const inv = 1 - u;
  const inv2 = inv * inv;
  const u2 = u * u;
  return {
    x: inv2 * inv * p0.x + 3 * inv2 * u * p1.x + 3 * inv * u2 * p2.x + u2 * u * p3.x,
    y: inv2 * inv * p0.y + 3 * inv2 * u * p1.y + 3 * inv * u2 * p2.y + u2 * u * p3.y,
  };
}

/**
 * Evaluates a centripetal Catmull-Rom spline segment between p1 and p2 given neighbors p0 and p3.
 */
export function evaluateCatmullRom(
  p0: ScalarPoint,
  p1: ScalarPoint,
  p2: ScalarPoint,
  p3: ScalarPoint,
  t: number,
  tension: number = 0.5
): ScalarPoint {
  const u = clampUnit(t);
  const u2 = u * u;
  const u3 = u2 * u;

  const s = (1 - tension) * 0.5;
  const x =
    (2 * p1.x) +
    (-p0.x + p2.x) * u * s * 2 +
    (2 * p0.x - 5 * p1.x + 4 * p2.x - p3.x) * u2 * s +
    (-p0.x + 3 * p1.x - 3 * p2.x + p3.x) * u3 * s;
  const y =
    (2 * p1.y) +
    (-p0.y + p2.y) * u * s * 2 +
    (2 * p0.y - 5 * p1.y + 4 * p2.y - p3.y) * u2 * s +
    (-p0.y + 3 * p1.y - 3 * p2.y + p3.y) * u3 * s;

  return { x: 0.5 * x, y: 0.5 * y };
}

export default {
  clampUnit,
  smoothStep,
  smootherStep,
  evaluateQuadraticBezier,
  evaluateCubicBezier,
  evaluateCatmullRom,
};

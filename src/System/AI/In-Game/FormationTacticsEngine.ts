/**
 * src/System/AI/In-Game/FormationTacticsEngine.ts
 * Mathematical formation geometry (Sinusoidal Sweep, Wedge, Echelon, Pincer) and flanking vector synthesis.
 */

export type TacticalFormationShape = 'standard_grid' | 'v_formation' | 'honeycomb' | 'delta_wing';

/**
 * Computes dynamic per-pig formation sway offset (dx, dy) based on row, column, wave time, and tactical shape.
 */
export function computeFormationOffset(
  row: number,
  col: number,
  totalCols: number,
  timeSec: number,
  waveSpeedMultiplier: number,
  pattern: TacticalFormationShape | string = 'standard_grid'
): { dx: number; dy: number } {
  const baseSwayX = Math.sin(timeSec * waveSpeedMultiplier) * 35;
  const baseSwayY = Math.cos(timeSec * 0.5) * 8;

  const centerCol = (totalCols - 1) / 2;
  const colDist = Math.abs(col - centerCol);

  if (pattern === 'v_formation') {
    return {
      dx: baseSwayX,
      dy: baseSwayY + colDist * 6,
    };
  }

  if (pattern === 'honeycomb') {
    const staggerX = (row % 2 === 1 ? 14 : -14);
    return {
      dx: baseSwayX + staggerX,
      dy: baseSwayY + Math.sin(timeSec * 1.4 + col * 0.6) * 4,
    };
  }

  if (pattern === 'delta_wing') {
    return {
      dx: baseSwayX * 1.15,
      dy: baseSwayY + (4 - colDist) * 4,
    };
  }

  return { dx: baseSwayX, dy: baseSwayY };
}

/**
 * Computes lateral flanking bias for a diving pig relative to the player's horizontal position.
 */
export function computeFlankingVelocityX(
  pigX: number,
  playerX: number,
  formationIndex: number,
  tensionScore: number
): number {
  const directVector = (playerX - pigX) * 0.015;
  const flankSign = formationIndex % 2 === 0 ? 1 : -1;
  const flankBias = tensionScore > 1.4 ? flankSign * 0.45 : 0;
  return directVector + flankBias;
}

export default {
  computeFormationOffset,
  computeFlankingVelocityX,
};

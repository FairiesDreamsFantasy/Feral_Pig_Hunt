/**
 * src/System/AI/In-Game/SpatialThreatMatrix.ts
 * Computes multi-factor spatial threat scores for active feral hogs based on HP, tusk length, closure velocity, and distance.
 */

import { FeralPigAttributes } from '../../General/index.tsx';

export interface ThreatAssessment {
  pigId: string;
  threatScore: number;
  timeToImpactSec: number;
  recommendedPriority: 'CRITICAL' | 'HIGH' | 'MODERATE' | 'LOW';
}

/**
 * Evaluates tactical threat score T_i for an individual feral pig relative to the Hunter's position.
 */
export function evaluatePigThreat(
  pig: FeralPigAttributes,
  playerPos: { x: number; y: number }
): ThreatAssessment {
  const dx = playerPos.x - pig.position.x;
  const dy = playerPos.y - pig.position.y;
  const distance = Math.max(16, Math.hypot(dx, dy));

  const tuskInches = pig.tuskInches ?? Math.max(2, (pig.tuskHeight - 4) / 1.1);
  const tuskFactor = 1.0 + tuskInches / 16.0;
  const durabilityFactor = 1.0 + Math.max(0, pig.hp - 1) * 0.35;
  const diveUrgency = pig.isDiving ? 2.1 : 0.8;

  const closingSpeed = Math.max(0.5, (pig.velocity.x * dx + pig.velocity.y * dy) / distance);
  const timeToImpactSec = pig.isDiving ? Number((distance / (closingSpeed * 60)).toFixed(2)) : 99.0;

  const threatScore = Number(
    (((450 / distance) * tuskFactor * durabilityFactor * diveUrgency) * 10).toFixed(2)
  );

  let recommendedPriority: ThreatAssessment['recommendedPriority'] = 'LOW';
  if (threatScore >= 35 || timeToImpactSec < 1.2) recommendedPriority = 'CRITICAL';
  else if (threatScore >= 20) recommendedPriority = 'HIGH';
  else if (threatScore >= 10) recommendedPriority = 'MODERATE';

  return {
    pigId: pig.id,
    threatScore,
    timeToImpactSec,
    recommendedPriority,
  };
}

/**
 * Selects the optimal pig to launch a dive charge using weighted spatial threat & flank alignment.
 */
export function selectOptimalDiver(
  candidates: FeralPigAttributes[],
  playerPos: { x: number; y: number },
  tensionScore: number
): FeralPigAttributes | null {
  if (candidates.length === 0) return null;

  let bestPig = candidates[0];
  let bestScore = -Infinity;

  for (const pig of candidates) {
    const dx = Math.abs(pig.position.x - playerPos.x);
    const alignmentScore = Math.max(0.1, 1.0 - dx / 800);
    const tuskBonus = ((pig.tuskInches ?? 6) / 16) * 0.5;
    const hpBonus = (pig.hp / Math.max(1, pig.maxHp)) * 0.4;
    const jitter = Math.random() * (tensionScore > 1.5 ? 0.35 : 0.75);

    const composite = alignmentScore + tuskBonus + hpBonus + jitter;
    if (composite > bestScore) {
      bestScore = composite;
      bestPig = pig;
    }
  }

  return bestPig;
}

export default {
  evaluatePigThreat,
  selectOptimalDiver,
};

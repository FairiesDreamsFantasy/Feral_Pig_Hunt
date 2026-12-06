/**
 * src/System/Visuals/Animations/HarmonicKinematics.ts
 * Mathematical harmonic oscillation and biomechanical phase solvers for procedural creature animation.
 */

export interface PigBiomechanicalFrame {
  snoutOffsetY: number;
  snoutFlareScale: number;
  nostrilPulseRadius: number;
  eyeSaccadeX: number;
  eyeSaccadeY: number;
  eyelidOpenRatio: number;
  tailAngleRad: number;
  tailCurlAmplitude: number;
  bristleFlareAngle: number;
}

/**
 * Evaluates a coupled biological motion frame at phase t (radians) for a feral pig.
 * Combines snout rooting harmonics, periodic ocular saccades/blinks, tail whip, and bristle erection.
 */
export function evaluatePigBiomechanics(
  t: number,
  isDiving: boolean,
  gazeOffset: number = 0,
  hpRatio: number = 1.0
): PigBiomechanicalFrame {
  const aggroFreq = isDiving ? 2.4 : 1.0;

  // Snout rooting & snuffling harmonic (fundamental + 2nd harmonic)
  const snoutOffsetY =
    Math.sin(t * 3.2 * aggroFreq) * (isDiving ? 1.6 : 0.9) +
    Math.cos(t * 6.4 * aggroFreq) * 0.35;
  const snoutFlareScale = 1.0 + Math.sin(t * 3.2 * aggroFreq) * (isDiving ? 0.14 : 0.06);
  const nostrilPulseRadius = 1.45 + (Math.sin(t * 6.4 * aggroFreq) * 0.5 + 0.5) * (isDiving ? 0.75 : 0.35);

  // Realistic eye saccade & periodic blink wave (period ~ 2*PI*3, sharp blink dip)
  const blinkCycle = ((t * 0.45) % (Math.PI * 2)) / (Math.PI * 2);
  const eyelidOpenRatio = isDiving
    ? 1.0
    : blinkCycle > 0.94
    ? Math.max(0.12, Math.abs(Math.cos(((blinkCycle - 0.94) / 0.06) * Math.PI)))
    : 1.0;

  const clampedGaze = Math.max(-1, Math.min(1, gazeOffset));
  const eyeSaccadeX = clampedGaze * 1.4 + Math.sin(t * 1.35) * 0.55;
  const eyeSaccadeY = (isDiving ? 0.65 : Math.cos(t * 0.95) * 0.35);

  // Tail whip phase & curl amplitude
  const tailAngleRad = Math.sin(t * (isDiving ? 9.5 : 4.2)) * (isDiving ? 0.55 : 0.3);
  const tailCurlAmplitude = 1.0 + Math.cos(t * 4.2) * 0.2;

  // Dorsal bristle erection (flares upright when diving or injured)
  const injuryStress = 1.0 - Math.max(0, Math.min(1, hpRatio));
  const bristleFlareAngle =
    (isDiving ? 0.45 : 0.12) + injuryStress * 0.35 + Math.sin(t * 5.0) * 0.08;

  return {
    snoutOffsetY,
    snoutFlareScale,
    nostrilPulseRadius,
    eyeSaccadeX,
    eyeSaccadeY,
    eyelidOpenRatio,
    tailAngleRad,
    tailCurlAmplitude,
    bristleFlareAngle,
  };
}

/**
 * Computes damped harmonic oscillator displacement:
 * x(t) = A * exp(-zeta * omega0 * t) * cos(omegaD * t + phi)
 */
export function dampedHarmonicDisplacement(
  amplitude: number,
  dampingRatio: number,
  naturalFrequency: number,
  timeSec: number,
  phaseRad: number = 0
): number {
  const zeta = Math.max(0, Math.min(0.999, dampingRatio));
  const omegaD = naturalFrequency * Math.sqrt(1 - zeta * zeta);
  return amplitude * Math.exp(-zeta * naturalFrequency * timeSec) * Math.cos(omegaD * timeSec + phaseRad);
}

export default {
  evaluatePigBiomechanics,
  dampedHarmonicDisplacement,
};

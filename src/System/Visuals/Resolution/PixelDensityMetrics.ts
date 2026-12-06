/**
 * src/System/Visuals/Resolution/PixelDensityMetrics.ts
 * Spatial pixel density, Nyquist sampling limits, sub-pixel snapping, and PPI/PPD mathematical metrics.
 */

export interface DisplayDensityReport {
  totalPixels: number;
  megapixels: number;
  aspectRatioFloat: number;
  diagonalPixels: number;
  nyquistCutoffCyclesPerPixel: number;
}

/**
 * Computes spatial resolution metrics for any pixel matrix (W x H).
 */
export function analyzeResolutionMatrix(width: number, height: number): DisplayDensityReport {
  const safeW = Math.max(1, width);
  const safeH = Math.max(1, height);
  const totalPixels = safeW * safeH;
  return {
    totalPixels,
    megapixels: Number((totalPixels / 1_000_000).toFixed(4)),
    aspectRatioFloat: Number((safeW / safeH).toFixed(4)),
    diagonalPixels: Number(Math.hypot(safeW, safeH).toFixed(2)),
    nyquistCutoffCyclesPerPixel: 0.5,
  };
}

/**
 * Snaps a floating-point coordinate to crisp half-pixel or integer grid boundaries for sharp 1px stroke rendering.
 */
export function snapToPixelGrid(value: number, strokeWidth: number = 1, dpr: number = 1): number {
  const safeDpr = Math.max(1, dpr);
  const scaled = value * safeDpr;
  const offset = Math.round(strokeWidth * safeDpr) % 2 === 1 ? 0.5 : 0.0;
  return (Math.round(scaled - offset) + offset) / safeDpr;
}

/**
 * Evaluates angular Pixels-Per-Degree (PPD) at a viewing distance and horizontal FOV.
 */
export function computePixelsPerDegree(horizontalPixels: number, horizontalFovDegrees: number): number {
  const safeFov = Math.max(1, horizontalFovDegrees);
  return Number((horizontalPixels / safeFov).toFixed(3));
}

export default {
  analyzeResolutionMatrix,
  snapToPixelGrid,
  computePixelsPerDegree,
};

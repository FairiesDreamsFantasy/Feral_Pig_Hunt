/**
 * src/System/Visuals/Resolution/DPIScalingAndViewport.ts
 * HiDPI backing-store calculation, physical devicePixelRatio clamping, and letterbox viewport transforms.
 */

export interface ViewportProjection {
  logicalWidth: number;
  logicalHeight: number;
  backingWidth: number;
  backingHeight: number;
  dpr: number;
  scale: number;
  offsetX: number;
  offsetY: number;
}

/**
 * Computes safe clamped DPR (1.0 to 3.0) to prevent excessive GPU fillrate on ultra-dense mobile screens.
 */
export function clampDevicePixelRatio(rawDpr: number, maxDpr: number = 3.0): number {
  if (!Number.isFinite(rawDpr) || rawDpr <= 0) return 1.0;
  return Math.max(1.0, Math.min(maxDpr, rawDpr));
}

/**
 * Computes letterboxed / aspect-preserving viewport transform metrics for any logical canvas and physical box.
 */
export function computeViewportProjection(
  logicalWidth: number,
  logicalHeight: number,
  containerWidth: number,
  containerHeight: number,
  rawDpr: number = typeof window !== 'undefined' ? window.devicePixelRatio : 1
): ViewportProjection {
  const dpr = clampDevicePixelRatio(rawDpr);
  const safeContainerW = Math.max(1, containerWidth);
  const safeContainerH = Math.max(1, containerHeight);

  const scale = Math.min(safeContainerW / logicalWidth, safeContainerH / logicalHeight);
  const drawnW = logicalWidth * scale;
  const drawnH = logicalHeight * scale;

  return {
    logicalWidth,
    logicalHeight,
    backingWidth: Math.round(logicalWidth * dpr),
    backingHeight: Math.round(logicalHeight * dpr),
    dpr,
    scale,
    offsetX: (safeContainerW - drawnW) * 0.5,
    offsetY: (safeContainerH - drawnH) * 0.5,
  };
}

/**
 * Applies HiDPI backing dimensions and transform scale cleanly to an HTMLCanvasElement.
 */
export function configureHiDPICanvas(
  canvas: HTMLCanvasElement,
  logicalWidth: number,
  logicalHeight: number,
  rawDpr: number = typeof window !== 'undefined' ? window.devicePixelRatio : 1
): CanvasRenderingContext2D | null {
  const dpr = clampDevicePixelRatio(rawDpr);
  const targetW = Math.round(logicalWidth * dpr);
  const targetH = Math.round(logicalHeight * dpr);

  if (canvas.width !== targetW || canvas.height !== targetH) {
    canvas.width = targetW;
    canvas.height = targetH;
  }

  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return ctx;
}

export default {
  clampDevicePixelRatio,
  computeViewportProjection,
  configureHiDPICanvas,
};

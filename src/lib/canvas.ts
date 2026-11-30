// RONIT — Concept D · canvas helpers shared by the hero sculpture and future canvas islands.

export interface Pointer {
  x: number;
  y: number;
}

export interface PreparedCanvas {
  ctx: CanvasRenderingContext2D;
  w: number;
  h: number;
  rect: DOMRect;
}

/**
 * Size a canvas to its CSS box × devicePixelRatio (capped at 2) and clear it.
 * Returns null when the canvas is off-screen so the loop can skip it.
 */
export function prepCanvas(cv: HTMLCanvasElement | null): PreparedCanvas | null {
  if (!cv) return null;
  const rect = cv.getBoundingClientRect();
  if (rect.width < 2 || rect.height < 2 || rect.bottom < 0 || rect.top > window.innerHeight) {
    return null;
  }
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const W = Math.round(rect.width * dpr);
  const H = Math.round(rect.height * dpr);
  if (cv.width !== W || cv.height !== H) {
    cv.width = W;
    cv.height = H;
  }
  const ctx = cv.getContext('2d');
  if (!ctx) return null;
  ctx.setTransform(W / rect.width, 0, 0, H / rect.height, 0, 0);
  ctx.clearRect(0, 0, rect.width, rect.height);
  return { ctx, w: rect.width, h: rect.height, rect };
}

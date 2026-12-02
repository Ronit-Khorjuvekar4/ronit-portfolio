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

interface CachedCanvasRect {
  gen: number;
  rect: DOMRect;
}

const rectCache = new WeakMap<HTMLCanvasElement, CachedCanvasRect>();
let layoutGeneration = 1;
let listenersAttached = false;
let sharedResizeObserver: ResizeObserver | null = null;
const observedCanvases = new WeakSet<HTMLCanvasElement>();

function bumpLayoutGeneration() {
  layoutGeneration += 1;
}

function ensureLayoutInvalidation(cv: HTMLCanvasElement) {
  if (typeof window === 'undefined') return;
  if (!listenersAttached) {
    listenersAttached = true;
    window.addEventListener('scroll', bumpLayoutGeneration, { passive: true });
    window.addEventListener('resize', bumpLayoutGeneration, { passive: true });
  }
  if (!observedCanvases.has(cv) && typeof ResizeObserver !== 'undefined') {
    observedCanvases.add(cv);
    if (!sharedResizeObserver) {
      sharedResizeObserver = new ResizeObserver(bumpLayoutGeneration);
    }
    sharedResizeObserver.observe(cv);
  }
}

function getCachedRect(cv: HTMLCanvasElement): DOMRect {
  ensureLayoutInvalidation(cv);
  const cached = rectCache.get(cv);
  if (cached && cached.gen === layoutGeneration) {
    return cached.rect;
  }
  const rect = cv.getBoundingClientRect();
  rectCache.set(cv, { gen: layoutGeneration, rect });
  return rect;
}

/**
 * Size a canvas to its CSS box × devicePixelRatio (capped at 2 desktop / 1.5 mobile) and clear it.
 * Uses cached DOMRect measurements between scroll/resize events to avoid per-frame forced reflows.
 * Returns null when the canvas is off-screen so the loop can skip it.
 */
export function prepCanvas(cv: HTMLCanvasElement | null): PreparedCanvas | null {
  if (!cv) return null;
  const rect = getCachedRect(cv);
  if (rect.width < 2 || rect.height < 2 || rect.bottom < 0 || rect.top > window.innerHeight) {
    return null;
  }
  // Cap mobile (<700px) DPR at 1 to keep background 2D vector clear/raster within frame budgets while holding 2x crispness on desktop.
  const maxDpr = window.innerWidth < 700 ? 1 : 2;
  const dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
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

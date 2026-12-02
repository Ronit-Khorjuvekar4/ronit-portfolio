// RONIT — Concept D · ribbon sculpture renderer (typed port of prototype/js/ribbon.js — maths identical).
import { prepCanvas, type Pointer } from './canvas';

export const FORMS = { Trefoil: [2, 3], Cinquefoil: [2, 5], Lattice: [3, 5] } as const;
export type RibbonForm = keyof typeof FORMS;

/** Approved hero form (design tweak point: 'Trefoil' | 'Cinquefoil' | 'Lattice'). */
export const HERO_FORM: RibbonForm = 'Trefoil';

export interface RibbonParams {
  p: number;
  q: number;          // torus-knot winding numbers
  twist: number;      // half-turns of the ribbon per loop (odd = Möbius join)
  width: number;      // ribbon half-width in knot units (0.10–0.90)
  strands: number;    // longitudinal strands across the ribbon
  N: number;          // samples along the knot
  rung: number;       // draw a rung every n samples
  nodeEvery: number;  // node marker every n samples
  scale: number;      // knot scale as a fraction of min(w, h)
  force: number;      // pointer push strength (px)
  scan: boolean;      // sweeping lime scan line
}

export const PRESETS = {
  hero: { twist: 3, width: 0.42, strands: 4, N: 240, rung: 3, nodeEvery: 20, scale: 0.115, force: 34, scan: true },
  heroSmall: { strands: 3, N: 96, rung: 4, nodeEvery: 24 },
  lab: { twist: 4, width: 0.45, strands: 4, N: 260, rung: 3, nodeEvery: 22, scale: 0.118, force: 44, scan: true },
  labSmall: { N: 180 },
} as const;

export interface Rotation {
  ax: number;
  ay: number;
  spin: number;
}

export const createRotation = (ax: number, ay: number): Rotation => ({ ax, ay, spin: ay });

export interface RibbonBuffers {
  X?: Float32Array;
  Y?: Float32Array;
  Z?: Float32Array;
  H?: Float32Array;
}

export type KnockRect = [number, number, number, number];

/** Rectangles (canvas CSS px, padded 12×8) for every [data-knock] element inside `scope`. */
export function knockRectsFor(scope: Element, canvasRect: DOMRect): KnockRect[] {
  const out: KnockRect[] = [];
  scope.querySelectorAll('[data-knock]').forEach((el) => {
    const b = el.getBoundingClientRect();
    if (b.width < 1) return;
    out.push([
      b.left - canvasRect.left - 12,
      b.top - canvasRect.top - 8,
      b.right - canvasRect.left + 12,
      b.bottom - canvasRect.top + 8,
    ]);
  });
  return out;
}

const TAU = Math.PI * 2;
const SPINE_STRIDE = 9;
const spineCache = new Map<string, Float32Array>();

/** Precompute time-invariant torus-knot centerline + Bishop/Frenet normal and binormal frames. */
function getSpineTable(p: number, q: number, N: number): Float32Array {
  const key = `${p}:${q}:${N}`;
  const cached = spineCache.get(key);
  if (cached) return cached;

  const table = new Float32Array(N * SPINE_STRIDE);
  const e = 0.004;
  const c = [0, 0, 0];
  const a = [0, 0, 0];
  const b = [0, 0, 0];

  const cur = (ph: number, o: number[]) => {
    const rr = 2 + Math.cos(q * ph);
    o[0] = rr * Math.cos(p * ph);
    o[1] = rr * Math.sin(p * ph);
    o[2] = -Math.sin(q * ph);
  };

  for (let i = 0; i < N; i++) {
    const ph = (i / N) * TAU;
    cur(ph, c);
    cur(ph + e, a);
    cur(ph - e, b);
    let Tx = a[0] - b[0];
    let Ty = a[1] - b[1];
    let Tz = a[2] - b[2];
    let l = Math.hypot(Tx, Ty, Tz) || 1;
    Tx /= l;
    Ty /= l;
    Tz /= l;
    let Nx = a[0] + b[0] - 2 * c[0];
    let Ny = a[1] + b[1] - 2 * c[1];
    let Nz = a[2] + b[2] - 2 * c[2];
    const dd = Nx * Tx + Ny * Ty + Nz * Tz;
    Nx -= dd * Tx;
    Ny -= dd * Ty;
    Nz -= dd * Tz;
    l = Math.hypot(Nx, Ny, Nz) || 1;
    Nx /= l;
    Ny /= l;
    Nz /= l;
    const base = i * SPINE_STRIDE;
    table[base] = c[0];
    table[base + 1] = c[1];
    table[base + 2] = c[2];
    table[base + 3] = Nx;
    table[base + 4] = Ny;
    table[base + 5] = Nz;
    table[base + 6] = Ty * Nz - Tz * Ny;
    table[base + 7] = Tz * Nx - Tx * Nz;
    table[base + 8] = Tx * Ny - Ty * Nx;
  }

  spineCache.set(key, table);
  return table;
}

/** Draw one frame of the torus-knot ribbon sculpture. */
export function drawRibbon(
  cv: HTMLCanvasElement | null,
  P: RibbonParams,
  rot: Rotation,
  pointer: Pointer | null,
  auto: boolean,
  t: number,
  B: RibbonBuffers,
  knock?: (rect: DOMRect) => KnockRect[],
): void {
  const G = prepCanvas(cv);
  if (!G) return;
  const { ctx, w, h, rect } = G;
  let mx = -1e5;
  let my = -1e5;
  let has = false;
  if (pointer) {
    mx = pointer.x - rect.left;
    my = pointer.y - rect.top;
    has = mx > -60 && my > -60 && mx < w + 60 && my < h + 60;
  }
  if (auto) rot.spin += 0.0024;
  const tx = 0.42 + (has ? (my / h - 0.5) * 0.8 : 0);
  const ty = rot.spin + (has ? (mx / w - 0.5) * 1.0 : 0);
  rot.ax += (tx - rot.ax) * 0.05;
  rot.ay += (ty - rot.ay) * 0.05;

  const { N, strands: S, p, q } = P;
  const n = N * S;
  if (!B.X || B.X.length !== n) {
    B.X = new Float32Array(n);
    B.Y = new Float32Array(n);
    B.Z = new Float32Array(n);
    B.H = new Float32Array(n);
  }
  const X = B.X;
  const Y = B.Y!;
  const Z = B.Z!;
  const HH = B.H!;
  const sc = Math.min(w, h) * P.scale;
  const cx = w / 2;
  const cy = h / 2;
  const R = Math.min(w, h) * 0.2;
  const ca = Math.cos(rot.ax);
  const sa = Math.sin(rot.ax);
  const cb = Math.cos(rot.ay);
  const sb = Math.sin(rot.ay);
  const spine = getSpineTable(p, q, N);

  for (let i = 0; i < N; i++) {
    const ph = (i / N) * TAU;
    const base = i * SPINE_STRIDE;
    const c0 = spine[base];
    const c1 = spine[base + 1];
    const c2 = spine[base + 2];
    const Nx = spine[base + 3];
    const Ny = spine[base + 4];
    const Nz = spine[base + 5];
    const Bx = spine[base + 6];
    const By = spine[base + 7];
    const Bz = spine[base + 8];
    const al = P.twist * ph * 0.5 + t * 0.3;
    const co = Math.cos(al);
    const si = Math.sin(al);
    const dx0 = co * Nx + si * Bx;
    const dy0 = co * Ny + si * By;
    const dz0 = co * Nz + si * Bz;
    const wd = P.width * (1 + 0.12 * Math.sin(3 * ph + t * 1.2));

    for (let k = 0; k < S; k++) {
      const u = (S === 1 ? 0 : (k / (S - 1)) * 2 - 1) * wd;
      const px = c0 + dx0 * u;
      const py = c1 + dy0 * u;
      const pz = c2 + dz0 * u;
      const y1 = py * ca - pz * sa;
      const z1 = py * sa + pz * ca;
      const x2 = px * cb + z1 * sb;
      const z2 = -px * sb + z1 * cb;
      const kk = 12 / (12 - z2);
      let sx = cx + x2 * sc * kk;
      let sy = cy + y1 * sc * kk;
      let heat = 0;
      if (has) {
        const ddx = sx - mx;
        const ddy = sy - my;
        const dist = Math.hypot(ddx, ddy);
        if (dist < R) {
          heat = 1 - dist / R;
          const push = heat * heat * P.force;
          sx += (ddx / (dist + 0.01)) * push;
          sy += (ddy / (dist + 0.01)) * push;
        }
      }
      const j = i * S + k;
      X[j] = sx;
      Y[j] = sy;
      Z[j] = z2;
      HH[j] = heat;
    }
  }

  const KR = knock ? knock(rect) : [];
  const inK = (x: number, y: number) => KR.some((r) => x > r[0] && x < r[2] && y > r[1] && y < r[3]);
  const back = new Path2D();
  const inner = new Path2D();
  const edge = new Path2D();
  const hot = new Path2D();
  const dim = new Path2D();
  const flip = P.twist % 2 === 1;
  const scanOn = P.scan && auto;
  const scanY = cy + Math.sin(t * 0.5) * h * 0.32;
  let sMin = 1e9;
  let sMax = -1e9;

  const seg = (i0: number, i1: number, isEdge: boolean, isRung: boolean) => {
    const x0 = X[i0];
    const y0 = Y[i0];
    const x1 = X[i1];
    const y1 = Y[i1];
    const mxp = (x0 + x1) / 2;
    const myp = (y0 + y1) / 2;
    let path: Path2D;
    if (KR.length && inK(mxp, myp)) path = dim;
    else if (HH[i0] + HH[i1] > 0.5) path = hot;
    else if (isRung && scanOn && Math.abs(myp - scanY) < 5) {
      path = hot;
      sMin = Math.min(sMin, mxp);
      sMax = Math.max(sMax, mxp);
    } else if (Z[i0] + Z[i1] < 0) path = back;
    else path = isEdge ? edge : inner;
    path.moveTo(x0, y0);
    path.lineTo(x1, y1);
  };

  for (let i = 0; i < N; i++) {
    const nx = i + 1 < N ? i + 1 : 0;
    const wrap = nx === 0;
    for (let k = 0; k < S; k++) {
      seg(i * S + k, nx * S + (wrap && flip ? S - 1 - k : k), k === 0 || k === S - 1, false);
    }
    if (i % P.rung === 0) seg(i * S, i * S + S - 1, false, true);
  }

  ctx.lineWidth = 1;
  ctx.strokeStyle = 'rgba(243,243,236,0.09)';
  ctx.stroke(back);
  ctx.strokeStyle = 'rgba(243,243,236,0.05)';
  ctx.stroke(dim);
  ctx.strokeStyle = 'rgba(243,243,236,0.26)';
  ctx.stroke(inner);
  ctx.strokeStyle = 'rgba(243,243,236,0.62)';
  ctx.stroke(edge);
  ctx.lineWidth = 1.25;
  ctx.strokeStyle = '#D2FA75';
  ctx.stroke(hot);

  if (scanOn && sMax > sMin) {
    ctx.lineWidth = 1;
    ctx.strokeStyle = 'rgba(210,250,117,0.3)';
    ctx.beginPath();
    ctx.moveTo(sMin - 24, scanY);
    ctx.lineTo(sMax + 24, scanY);
    ctx.stroke();
  }

  ctx.lineWidth = 1;
  ctx.strokeStyle = 'rgba(243,243,236,0.55)';
  for (let i = 0; i < N; i += P.nodeEvery) {
    const j = i * S;
    if (Z[j] < 0 || (KR.length && inK(X[j], Y[j]))) continue;
    ctx.strokeRect(X[j] - 2.5, Y[j] - 2.5, 5, 5);
  }

  ctx.fillStyle = '#D2FA75';
  for (let j = 0; j < n; j += 2) {
    if (HH[j] > 0.5 && !(KR.length && inK(X[j], Y[j]))) {
      ctx.fillRect(X[j] - 1.5, Y[j] - 1.5, 3, 3);
    }
  }
}

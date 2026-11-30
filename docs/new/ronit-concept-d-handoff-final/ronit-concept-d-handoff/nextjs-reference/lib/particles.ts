// RONIT — Concept D · Kinetic Typography particle field (typed port of prototype/js/particles.js).
import { prepCanvas, type Pointer } from './canvas';

export type Force = 'Repel' | 'Attract' | 'Swirl';

/** Fallback stack. In Next.js pass the real next/font family (see KineticType: it reads --font-display). */
export const DEFAULT_FAMILY = '"Space Grotesk", "Helvetica Neue", Arial, sans-serif';
interface Particle { hx: number; hy: number; x: number; y: number; vx: number; vy: number }

export class ParticleText {
  private parts: Particle[] | null = null;
  private key = '';
  count = 0;

  /** Rebuild home positions from text rendered on an offscreen canvas (see README §5.3). */
  build(text: string, w: number, h: number, reduce: boolean, family: string = DEFAULT_FAMILY) {
    const W = Math.max(1, Math.round(w)), H = Math.max(1, Math.round(h));
    const off = document.createElement('canvas');
    off.width = W; off.height = H;
    const o = off.getContext('2d');
    if (!o) return;
    const font = (f: number) => `700 ${f}px ${family}`;
    const widest = (ls: string[], f: number) => { o.font = font(f); return Math.max(...ls.map((x) => o.measureText(x).width)); };
    const words = text.split(/\s+/).filter(Boolean);
    let lines = [text], fs = H * 0.42, mw = widest(lines, fs);
    if (mw > W * 0.86 && words.length > 1) {
      let best: { ls: string[]; m: number } | null = null;
      for (let i = 1; i < words.length; i++) {
        const ls = [words.slice(0, i).join(' '), words.slice(i).join(' ')];
        const m = widest(ls, fs);
        if (!best || m < best.m) best = { ls, m };
      }
      lines = best!.ls; fs = Math.min(fs, H * 0.34); mw = widest(lines, fs);
    }
    if (mw > W * 0.86) fs = (fs * (W * 0.86)) / mw;
    o.font = font(fs); o.textAlign = 'center'; o.textBaseline = 'middle'; o.fillStyle = '#fff';
    const lh = fs * 0.92, y0 = H / 2 - ((lines.length - 1) * lh) / 2;
    lines.forEach((ln, i) => o.fillText(ln, W / 2, y0 + i * lh));
    const data = o.getImageData(0, 0, W, H).data;
    const step = Math.max(3, Math.round(fs / 30));
    const old = this.parts, ps: Particle[] = [];
    for (let y = 0; y < H; y += step) {
      for (let x = 0; x < W; x += step) {
        if (data[(y * W + x) * 4 + 3] > 128) {
          const q = old?.[ps.length];
          ps.push({ hx: x, hy: y, x: q ? q.x : reduce ? x : Math.random() * W, y: q ? q.y : reduce ? y : Math.random() * H, vx: 0, vy: 0 });
        }
      }
    }
    this.parts = ps;
    this.count = ps.length;
  }

  /** Simulate + draw one frame. Returns the particle count. */
  draw(cv: HTMLCanvasElement | null, text: string, pointer: Pointer | null, mode: Force, fontsReady: boolean, reduce: boolean,
    family: string = DEFAULT_FAMILY): number {
    const G = prepCanvas(cv);
    if (!G) return this.count;
    const { ctx, w, h, rect } = G;
    const T = (text || ' ').toUpperCase();
    const key = `${T}|${Math.round(w)}x${Math.round(h)}|${fontsReady ? 1 : 0}`;
    if (key !== this.key) { this.key = key; this.build(T, w, h, reduce, family); }
    const ps = this.parts;
    if (!ps) return 0;
    const mx = pointer ? pointer.x - rect.left : -1e5, my = pointer ? pointer.y - rect.top : -1e5;
    const R = Math.max(70, Math.min(w, h) * 0.22), R2 = R * R, hot: Particle[] = [];
    ctx.fillStyle = 'rgba(243,243,236,0.9)';
    for (const pt of ps) {
      const dx = pt.x - mx, dy = pt.y - my, d2 = dx * dx + dy * dy;
      if (d2 < R2) {
        const d = Math.sqrt(d2) || 1, f = 1 - d / R;
        if (mode === 'Repel') { pt.vx += (dx / d) * f * 3.4; pt.vy += (dy / d) * f * 3.4; }
        else if (mode === 'Attract') { pt.vx -= (dx / d) * f * 1.6; pt.vy -= (dy / d) * f * 1.6; }
        else { pt.vx += (-dy / d) * f * 3; pt.vy += (dx / d) * f * 3; }
      }
      pt.vx += (pt.hx - pt.x) * 0.05; pt.vy += (pt.hy - pt.y) * 0.05;
      pt.vx *= 0.84; pt.vy *= 0.84;
      pt.x += pt.vx; pt.y += pt.vy;
      if (Math.abs(pt.vx) + Math.abs(pt.vy) > 1.4) hot.push(pt); else ctx.fillRect(pt.x - 1, pt.y - 1, 2, 2);
    }
    ctx.fillStyle = '#D2FA75';
    for (const pt of hot) ctx.fillRect(pt.x - 1, pt.y - 1, 2, 2);
    return this.count;
  }

  scatter() {
    this.parts?.forEach((pt) => { pt.vx += (Math.random() - 0.5) * 60; pt.vy += (Math.random() - 0.5) * 60; });
  }
}

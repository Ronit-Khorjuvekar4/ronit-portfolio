// RONIT — Concept D · Kinetic Typography particle field (typed port of prototype/js/particles.js).
import { prepCanvas, type Pointer } from './canvas';

export type Force = 'Repel' | 'Attract' | 'Swirl';

export const DEFAULT_FAMILY = '"Space Grotesk", "Helvetica Neue", Arial, sans-serif';

interface Particle {
  hx: number;
  hy: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
}

export class ParticleText {
  private parts: Particle[] | null = null;
  private key = '';
  count = 0;

  /** Rebuild home positions from text rendered on an offscreen canvas. */
  build(text: string, w: number, h: number, settle: boolean, family: string = DEFAULT_FAMILY) {
    const W = Math.max(1, Math.round(w));
    const H = Math.max(1, Math.round(h));
    const off = document.createElement('canvas');
    off.width = W;
    off.height = H;
    const o = off.getContext('2d');
    if (!o) return;

    const font = (f: number) => `700 ${f}px ${family}`;
    const widest = (ls: string[], f: number) => {
      o.font = font(f);
      return Math.max(...ls.map((x) => o.measureText(x).width));
    };

    const words = text.split(/\s+/).filter(Boolean);
    let lines = [text];
    let fs = H * 0.42;
    let mw = widest(lines, fs);

    if (mw > W * 0.86 && words.length > 1) {
      let best: { ls: string[]; m: number } | null = null;
      for (let i = 1; i < words.length; i++) {
        const ls = [words.slice(0, i).join(' '), words.slice(i).join(' ')];
        const m = widest(ls, fs);
        if (!best || m < best.m) best = { ls, m };
      }
      if (best) {
        lines = best.ls;
        fs = Math.min(fs, H * 0.34);
        mw = widest(lines, fs);
      }
    }

    if (mw > W * 0.86 && mw > 0) {
      fs = (fs * (W * 0.86)) / mw;
    }

    o.font = font(fs);
    o.textAlign = 'center';
    o.textBaseline = 'middle';
    o.fillStyle = '#fff';

    const lh = fs * 0.92;
    const y0 = H / 2 - ((lines.length - 1) * lh) / 2;
    lines.forEach((ln, i) => o.fillText(ln, W / 2, y0 + i * lh));

    const data = o.getImageData(0, 0, W, H).data;
    const step = Math.max(3, Math.round(fs / 30));
    const old = this.parts;
    const ps: Particle[] = [];

    for (let y = 0; y < H; y += step) {
      for (let x = 0; x < W; x += step) {
        if (data[(y * W + x) * 4 + 3] > 128) {
          const q = settle ? undefined : old?.[ps.length];
          ps.push({
            hx: x,
            hy: y,
            x: q ? q.x : settle ? x : Math.random() * W,
            y: q ? q.y : settle ? y : Math.random() * H,
            vx: 0,
            vy: 0,
          });
        }
      }
    }

    this.parts = ps;
    this.count = ps.length;
  }

  /**
   * Simulate (when `simulate` is true) and draw one frame. Returns the particle count.
   * When `simulate` is false and text/size changes, particles rebuild settled at home.
   */
  draw(
    cv: HTMLCanvasElement | null,
    text: string,
    pointer: Pointer | null,
    mode: Force,
    fontsReady: boolean,
    settle: boolean,
    family: string = DEFAULT_FAMILY,
    simulate: boolean = true,
  ): number {
    const G = prepCanvas(cv);
    if (!G) return this.count;

    const { ctx, w, h, rect } = G;
    const T = (text || ' ').toUpperCase();
    const key = `${T}|${Math.round(w)}x${Math.round(h)}|${fontsReady ? 1 : 0}`;
    if (key !== this.key) {
      this.key = key;
      this.build(T, w, h, settle, family);
    }

    const ps = this.parts;
    if (!ps) return 0;

    if (!simulate) {
      ctx.fillStyle = 'rgba(243,243,236,0.9)';
      for (const pt of ps) {
        ctx.fillRect(pt.x - 1, pt.y - 1, 2, 2);
      }
      return this.count;
    }

    const mx = pointer ? pointer.x - rect.left : -1e5;
    const my = pointer ? pointer.y - rect.top : -1e5;
    const R = Math.max(70, Math.min(w, h) * 0.22);
    const R2 = R * R;
    const hot: Particle[] = [];

    ctx.fillStyle = 'rgba(243,243,236,0.9)';
    for (const pt of ps) {
      const dx = pt.x - mx;
      const dy = pt.y - my;
      const d2 = dx * dx + dy * dy;
      if (d2 < R2) {
        const d = Math.sqrt(d2) || 1;
        const f = 1 - d / R;
        if (mode === 'Repel') {
          pt.vx += (dx / d) * f * 3.4;
          pt.vy += (dy / d) * f * 3.4;
        } else if (mode === 'Attract') {
          pt.vx -= (dx / d) * f * 1.6;
          pt.vy -= (dy / d) * f * 1.6;
        } else {
          pt.vx += (-dy / d) * f * 3;
          pt.vy += (dx / d) * f * 3;
        }
      }
      pt.vx += (pt.hx - pt.x) * 0.05;
      pt.vy += (pt.hy - pt.y) * 0.05;
      pt.vx *= 0.84;
      pt.vy *= 0.84;
      pt.x += pt.vx;
      pt.y += pt.vy;

      if (Math.abs(pt.vx) + Math.abs(pt.vy) > 1.4) {
        hot.push(pt);
      } else {
        ctx.fillRect(pt.x - 1, pt.y - 1, 2, 2);
      }
    }

    ctx.fillStyle = '#D2FA75';
    for (const pt of hot) {
      ctx.fillRect(pt.x - 1, pt.y - 1, 2, 2);
    }

    return this.count;
  }

  /** Kick every particle with random velocity for the Scatter button. */
  scatter() {
    this.parts?.forEach((pt) => {
      pt.vx += (Math.random() - 0.5) * 60;
      pt.vy += (Math.random() - 0.5) * 60;
    });
  }

  /** Settle all particles back to their home coordinates cleanly. */
  settleHome() {
    this.parts?.forEach((pt) => {
      pt.x = pt.hx;
      pt.y = pt.hy;
      pt.vx = 0;
      pt.vy = 0;
    });
  }
}

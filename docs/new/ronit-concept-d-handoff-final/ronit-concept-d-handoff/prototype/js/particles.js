/* RONIT — Concept D · Kinetic Typography (particle text)
   Canvas 2D, no dependencies.

   Build
   - Upper-case the text, draw it in Space Grotesk 700 on an offscreen canvas the size of the stage.
   - Start at 42% of the stage height; if wider than 86% of the stage and the text has spaces, split it into the
     two lines with the narrowest widest line (font capped at 34% of height); then shrink to fit 86% width.
   - Sample the alpha channel on a grid (step = max(3, fontSize/30)); every opaque sample becomes a particle with a
     "home" position. New particles fly in from random positions (skipped for reduced motion).
   - Rebuild whenever the text, the stage size or the font-loaded state changes. Existing particles are reused so
     edits morph instead of resetting.
   Simulate (every frame)
   - Force inside R = max(70, 22% of min(w,h)) around the pointer, f = 1 − d/R:
       Repel  v += dir · f · 3.4      Attract  v −= dir · f · 1.6      Swirl  v += perpendicular · f · 3
   - Spring home: v += (home − pos) · 0.05; damping v *= 0.84.
   - Particles faster than 1.4 px/frame (|vx|+|vy|) are drawn lime, others ivory 90%. 2×2 px squares.
   - Scatter: add a random kick of ±30 px/frame to every particle.
*/
(function (D) {
  'use strict';

  function ParticleText() { this.parts = null; this.key = ''; this.count = 0; }

  ParticleText.prototype.build = function (text, w, h, reduce) {
    var W = Math.max(1, Math.round(w)), H = Math.max(1, Math.round(h));
    var off = document.createElement('canvas');
    off.width = W; off.height = H;
    var o = off.getContext('2d');
    function font(f) { return '700 ' + f + 'px "Space Grotesk", Arial, sans-serif'; }
    function widest(ls, f) { o.font = font(f); var m = 0; ls.forEach(function (x) { m = Math.max(m, o.measureText(x).width); }); return m; }
    var words = text.split(/\s+/).filter(Boolean);
    var lines = [text], fs = H * 0.42, mw = widest(lines, fs);
    if (mw > W * 0.86 && words.length > 1) {
      var best = null;
      for (var i = 1; i < words.length; i++) {
        var ls = [words.slice(0, i).join(' '), words.slice(i).join(' ')];
        var m = widest(ls, fs);
        if (!best || m < best.m) best = { ls: ls, m: m };
      }
      lines = best.ls; fs = Math.min(fs, H * 0.34); mw = widest(lines, fs);
    }
    if (mw > W * 0.86) fs = fs * (W * 0.86) / mw;
    o.font = font(fs); o.textAlign = 'center'; o.textBaseline = 'middle'; o.fillStyle = '#fff';
    var lh = fs * 0.92, y0 = H / 2 - (lines.length - 1) * lh / 2;
    lines.forEach(function (ln, idx) { o.fillText(ln, W / 2, y0 + idx * lh); });
    var data = o.getImageData(0, 0, W, H).data;
    var step = Math.max(3, Math.round(fs / 30));
    var old = this.parts, ps = [];
    for (var y = 0; y < H; y += step) {
      for (var x = 0; x < W; x += step) {
        if (data[(y * W + x) * 4 + 3] > 128) {
          var q = old && old[ps.length];
          ps.push({ hx: x, hy: y, x: q ? q.x : (reduce ? x : Math.random() * W), y: q ? q.y : (reduce ? y : Math.random() * H), vx: 0, vy: 0 });
        }
      }
    }
    this.parts = ps;
    this.count = ps.length;
  };

  /**
   * Draw one frame. Returns the particle count (so the UI can show it).
   * @param {HTMLCanvasElement} cv
   * @param {string} text  raw user text (upper-cased here)
   * @param {{x:number,y:number}|null} pointer  client coordinates
   * @param {'Repel'|'Attract'|'Swirl'} mode
   * @param {boolean} fontsReady
   * @param {boolean} reduce
   */
  ParticleText.prototype.draw = function (cv, text, pointer, mode, fontsReady, reduce) {
    var G = D.prepCanvas(cv);
    if (!G) return this.count;
    var ctx = G.ctx, w = G.w, h = G.h, r = G.r;
    var T = (text || ' ').toUpperCase();
    var key = T + '|' + Math.round(w) + 'x' + Math.round(h) + '|' + (fontsReady ? 1 : 0);
    if (key !== this.key) { this.key = key; this.build(T, w, h, reduce); }
    var ps = this.parts;
    if (!ps) return 0;
    var mx = -1e5, my = -1e5;
    if (pointer) { mx = pointer.x - r.left; my = pointer.y - r.top; }
    var R = Math.max(70, Math.min(w, h) * 0.22), R2 = R * R, hot = [];
    ctx.fillStyle = 'rgba(243,243,236,0.9)';
    for (var i = 0; i < ps.length; i++) {
      var pt = ps[i], dx = pt.x - mx, dy = pt.y - my, d2 = dx * dx + dy * dy;
      if (d2 < R2) {
        var d = Math.sqrt(d2) || 1, f = 1 - d / R;
        if (mode === 'Repel') { pt.vx += dx / d * f * 3.4; pt.vy += dy / d * f * 3.4; }
        else if (mode === 'Attract') { pt.vx -= dx / d * f * 1.6; pt.vy -= dy / d * f * 1.6; }
        else { pt.vx += -dy / d * f * 3; pt.vy += dx / d * f * 3; }
      }
      pt.vx += (pt.hx - pt.x) * 0.05; pt.vy += (pt.hy - pt.y) * 0.05;
      pt.vx *= 0.84; pt.vy *= 0.84;
      pt.x += pt.vx; pt.y += pt.vy;
      if (Math.abs(pt.vx) + Math.abs(pt.vy) > 1.4) hot.push(pt); else ctx.fillRect(pt.x - 1, pt.y - 1, 2, 2);
    }
    ctx.fillStyle = '#D2FA75';
    for (var k = 0; k < hot.length; k++) ctx.fillRect(hot[k].x - 1, hot[k].y - 1, 2, 2);
    return this.count;
  };

  ParticleText.prototype.scatter = function () {
    if (!this.parts) return;
    for (var i = 0; i < this.parts.length; i++) { var pt = this.parts[i]; pt.vx += (Math.random() - 0.5) * 60; pt.vy += (Math.random() - 0.5) * 60; }
  };

  D.ParticleText = ParticleText;
})(window.RonitD = window.RonitD || {});

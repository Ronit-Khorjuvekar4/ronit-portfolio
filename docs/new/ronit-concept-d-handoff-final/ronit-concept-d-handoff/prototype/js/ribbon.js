/* RONIT — Concept D · Ribbon sculpture renderer (hero + Geometry Lab)
   Canvas 2D, no dependencies.

   Geometry
   - Centre line: a (p,q) torus knot  c(φ) = [(2+cos qφ)·cos pφ, (2+cos qφ)·sin pφ, −sin qφ],  φ ∈ [0, 2π).
   - Frame per sample: tangent T from a central difference, normal N from the second difference
     (made orthogonal to T), binormal B = T × N.
   - Ribbon direction d = cos α·N + sin α·B with α = twist·φ/2 + 0.3·t  (twist = number of half-turns).
     Odd twist → Möbius join: on the closing segment strand k connects to strand S−1−k.
   - S strands spread evenly across ±width; width breathes ±12% (sin(3φ + 1.2t)).
   Projection & interaction
   - Rotate X by ax, Y by ay; perspective k = 12 / (12 − z).
   - Tilt eases toward the pointer at 5% per frame; auto spin 0.0024 rad per frame.
   - Points within R = 20% of min(w,h) of the pointer are pushed away by heat²·force (heat = 1 − d/R) and drawn lime.
   - Scan line: y = cy + sin(0.5t)·0.32h; rungs within ±5px light up lime, plus a faint lime line across them.
   - Knock-out: segments whose midpoint is inside any rectangle in `knockRects` (the hero text) are drawn at 5% opacity,
     so the sculpture never reduces headline readability.
   Draw order: back (9%) → knocked-out (5%) → inner strands (26%) → edge strands (62%) → lime hot → scan line → node markers → lime dots.
*/
(function (D) {
  'use strict';

  var FORMS = { Trefoil: [2, 3], Cinquefoil: [2, 5], Lattice: [3, 5] };

  /** Presets used by the approved design. */
  var PRESETS = {
    hero: { twist: 3, width: 0.42, strands: 4, N: 240, rung: 3, nodeEvery: 20, scale: 0.115, force: 34, scan: true },
    heroSmall: { strands: 3, N: 150 },                 // < 700px wide
    lab: { twist: 4, width: 0.45, strands: 4, N: 260, rung: 3, nodeEvery: 22, scale: 0.118, force: 44, scan: true },
    labSmall: { N: 180 }
  };

  /** Rotation state, one per canvas. */
  function createRotation(ax, ay) { return { ax: ax, ay: ay, spin: ay }; }

  /**
   * Draw one frame.
   * @param {HTMLCanvasElement} cv
   * @param {object} P  {p,q,twist,width,strands,N,rung,nodeEvery,scale,force,scan}
   * @param {object} rot  rotation state (mutated)
   * @param {{x:number,y:number}|null} pointer  client coordinates or null
   * @param {boolean} auto  auto-rotate + scan running (false when paused / reduced motion)
   * @param {number} t  animation time in seconds (frozen while paused)
   * @param {object} B  per-canvas buffer object (mutated, reused between frames)
   * @param {Array<[number,number,number,number]>} knockRects  [x0,y0,x1,y1] in canvas CSS px
   */
  function drawRibbon(cv, P, rot, pointer, auto, t, B, knockRects) {
    var G = D.prepCanvas(cv);
    if (!G) return;
    var ctx = G.ctx, w = G.w, h = G.h, r = G.r;
    var mx = -1e5, my = -1e5, has = false;
    if (pointer) { mx = pointer.x - r.left; my = pointer.y - r.top; has = mx > -60 && my > -60 && mx < w + 60 && my < h + 60; }
    if (auto) rot.spin += 0.0024;
    var tx = 0.42 + (has ? (my / h - 0.5) * 0.8 : 0), ty = rot.spin + (has ? (mx / w - 0.5) * 1.0 : 0);
    rot.ax += (tx - rot.ax) * 0.05;
    rot.ay += (ty - rot.ay) * 0.05;

    var N = P.N, S = P.strands, TAU = Math.PI * 2, p = P.p, q = P.q, n = N * S;
    if (!B.X || B.X.length !== n) { B.X = new Float32Array(n); B.Y = new Float32Array(n); B.Z = new Float32Array(n); B.H = new Float32Array(n); }
    var X = B.X, Y = B.Y, Z = B.Z, HH = B.H;
    var sc = Math.min(w, h) * P.scale, cx = w / 2, cy = h / 2, R = Math.min(w, h) * 0.2;
    var ca = Math.cos(rot.ax), sa = Math.sin(rot.ax), cb = Math.cos(rot.ay), sb = Math.sin(rot.ay);
    var e = 0.004, c = [0, 0, 0], a = [0, 0, 0], b = [0, 0, 0];
    function cur(ph, o) { var rr = 2 + Math.cos(q * ph); o[0] = rr * Math.cos(p * ph); o[1] = rr * Math.sin(p * ph); o[2] = -Math.sin(q * ph); }

    for (var i = 0; i < N; i++) {
      var ph = i / N * TAU;
      cur(ph, c); cur(ph + e, a); cur(ph - e, b);
      var Tx = a[0] - b[0], Ty = a[1] - b[1], Tz = a[2] - b[2];
      var l = Math.hypot(Tx, Ty, Tz) || 1; Tx /= l; Ty /= l; Tz /= l;
      var Nx = a[0] + b[0] - 2 * c[0], Ny = a[1] + b[1] - 2 * c[1], Nz = a[2] + b[2] - 2 * c[2];
      var dd = Nx * Tx + Ny * Ty + Nz * Tz; Nx -= dd * Tx; Ny -= dd * Ty; Nz -= dd * Tz;
      l = Math.hypot(Nx, Ny, Nz) || 1; Nx /= l; Ny /= l; Nz /= l;
      var Bx = Ty * Nz - Tz * Ny, By = Tz * Nx - Tx * Nz, Bz = Tx * Ny - Ty * Nx;
      var al = P.twist * ph * 0.5 + t * 0.3, co = Math.cos(al), si = Math.sin(al);
      var dx0 = co * Nx + si * Bx, dy0 = co * Ny + si * By, dz0 = co * Nz + si * Bz;
      var wd = P.width * (1 + 0.12 * Math.sin(3 * ph + t * 1.2));
      for (var k = 0; k < S; k++) {
        var u = (S === 1 ? 0 : k / (S - 1) * 2 - 1) * wd;
        var px = c[0] + dx0 * u, py = c[1] + dy0 * u, pz = c[2] + dz0 * u;
        var y1 = py * ca - pz * sa, z1 = py * sa + pz * ca;
        var x2 = px * cb + z1 * sb, z2 = -px * sb + z1 * cb;
        var kk = 12 / (12 - z2);
        var sx = cx + x2 * sc * kk, sy = cy + y1 * sc * kk, heat = 0;
        if (has) {
          var ddx = sx - mx, ddy = sy - my, dist = Math.hypot(ddx, ddy);
          if (dist < R) { heat = 1 - dist / R; var push = heat * heat * P.force; sx += ddx / (dist + 0.01) * push; sy += ddy / (dist + 0.01) * push; }
        }
        var j = i * S + k;
        X[j] = sx; Y[j] = sy; Z[j] = z2; HH[j] = heat;
      }
    }

    var KR = knockRects || [];
    function inK(x, y) { for (var m = 0; m < KR.length; m++) { var kr = KR[m]; if (x > kr[0] && x < kr[2] && y > kr[1] && y < kr[3]) return true; } return false; }
    var back = new Path2D(), inner = new Path2D(), edge = new Path2D(), hot = new Path2D(), dim = new Path2D();
    var flip = (P.twist % 2) === 1;
    var scanOn = P.scan && auto;
    var scanY = cy + Math.sin(t * 0.5) * h * 0.32;
    var sMin = 1e9, sMax = -1e9;
    function seg(i0, i1, isEdge, isRung) {
      var x0 = X[i0], y0 = Y[i0], x1 = X[i1], yy1 = Y[i1], mxp = (x0 + x1) / 2, myp = (y0 + yy1) / 2, path;
      if (KR.length && inK(mxp, myp)) path = dim;
      else if (HH[i0] + HH[i1] > 0.5) path = hot;
      else if (isRung && scanOn && Math.abs(myp - scanY) < 5) { path = hot; if (mxp < sMin) sMin = mxp; if (mxp > sMax) sMax = mxp; }
      else if (Z[i0] + Z[i1] < 0) path = back;
      else path = isEdge ? edge : inner;
      path.moveTo(x0, y0); path.lineTo(x1, yy1);
    }
    for (var ii = 0; ii < N; ii++) {
      var nx = ii + 1 < N ? ii + 1 : 0, wrap = nx === 0;
      for (var kq = 0; kq < S; kq++) {
        var k2 = wrap && flip ? S - 1 - kq : kq;
        seg(ii * S + kq, nx * S + k2, kq === 0 || kq === S - 1, false);
      }
      if (ii % P.rung === 0) seg(ii * S, ii * S + S - 1, false, true);
    }
    ctx.lineWidth = 1;
    ctx.strokeStyle = 'rgba(243,243,236,0.09)'; ctx.stroke(back);
    ctx.strokeStyle = 'rgba(243,243,236,0.05)'; ctx.stroke(dim);
    ctx.strokeStyle = 'rgba(243,243,236,0.26)'; ctx.stroke(inner);
    ctx.strokeStyle = 'rgba(243,243,236,0.62)'; ctx.stroke(edge);
    ctx.lineWidth = 1.25; ctx.strokeStyle = '#D2FA75'; ctx.stroke(hot);
    if (scanOn && sMax > sMin) {
      ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(210,250,117,0.3)';
      ctx.beginPath(); ctx.moveTo(sMin - 24, scanY); ctx.lineTo(sMax + 24, scanY); ctx.stroke();
    }
    ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(243,243,236,0.55)';
    for (var ni = 0; ni < N; ni += P.nodeEvery) { var jj = ni * S; if (Z[jj] < 0 || (KR.length && inK(X[jj], Y[jj]))) continue; ctx.strokeRect(X[jj] - 2.5, Y[jj] - 2.5, 5, 5); }
    ctx.fillStyle = '#D2FA75';
    for (var q2 = 0; q2 < n; q2 += 2) if (HH[q2] > 0.5 && !(KR.length && inK(X[q2], Y[q2]))) ctx.fillRect(X[q2] - 1.5, Y[q2] - 1.5, 3, 3);
  }

  /** Rectangles (canvas CSS px, padded 12×8) of every [data-knock] element inside `scope`. */
  function knockRectsFor(scope, canvasRect) {
    var out = [], els = scope.querySelectorAll('[data-knock]');
    for (var i = 0; i < els.length; i++) {
      var b = els[i].getBoundingClientRect();
      if (b.width < 1) continue;
      out.push([b.left - canvasRect.left - 12, b.top - canvasRect.top - 8, b.right - canvasRect.left + 12, b.bottom - canvasRect.top + 8]);
    }
    return out;
  }

  D.ribbon = { FORMS: FORMS, PRESETS: PRESETS, createRotation: createRotation, drawRibbon: drawRibbon, knockRectsFor: knockRectsFor };
})(window.RonitD = window.RonitD || {});

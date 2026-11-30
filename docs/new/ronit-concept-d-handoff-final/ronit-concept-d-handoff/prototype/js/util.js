/* RONIT — Concept D · shared helpers
   Plain script (no modules) so the prototype opens straight from disk (file://).
   Everything hangs off one global namespace: window.RonitD */
(function (D) {
  'use strict';

  /** True when the visitor asked the OS for reduced motion. */
  D.prefersReducedMotion = function () {
    return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  };

  /** Current time in Mumbai, e.g. "14:05". */
  D.istTime = function () {
    try { return new Date().toLocaleTimeString('en-GB', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit' }); }
    catch (e) { return '--:--'; }
  };

  /**
   * Size a canvas to its CSS box × devicePixelRatio (capped at 2) and clear it.
   * Returns null when the canvas is off-screen, so loops skip drawing it.
   */
  D.prepCanvas = function (cv) {
    if (!cv || !cv.getContext) return null;
    var r = cv.getBoundingClientRect();
    if (r.width < 2 || r.height < 2 || r.bottom < 0 || r.top > (window.innerHeight || 0)) return null;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var W = Math.round(r.width * dpr), H = Math.round(r.height * dpr);
    if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
    var ctx = cv.getContext('2d');
    ctx.setTransform(W / r.width, 0, 0, H / r.height, 0, 0);
    ctx.clearRect(0, 0, r.width, r.height);
    return { ctx: ctx, w: r.width, h: r.height, r: r };
  };

  /**
   * Magnetic buttons: the element follows the pointer by 22% (x) / 32% (y) of its offset
   * from the centre and springs back on leave (CSS transition .55s ease-out on .mag/.btn).
   * Off for touch and reduced motion.
   */
  D.initMagnetic = function (root, reduce) {
    root.querySelectorAll('.mag').forEach(function (el) {
      el.addEventListener('pointermove', function (e) {
        if (reduce || e.pointerType === 'touch') return;
        var rc = el.getBoundingClientRect();
        var dx = e.clientX - (rc.left + rc.width / 2), dy = e.clientY - (rc.top + rc.height / 2);
        el.style.transform = 'translate(' + (dx * 0.22).toFixed(1) + 'px,' + (dy * 0.32).toFixed(1) + 'px)';
      });
      el.addEventListener('pointerleave', function () { el.style.transform = ''; });
    });
  };
})(window.RonitD = window.RonitD || {});

/* RONIT — Concept D · Services explorer (service rows → typical tools)
   No dependencies.

   - Hover, focus or click/tap on a row selects it (aria-pressed, .is-on). Selection only re-styles; layout never shifts.
   - The tool panel lights the tools mapped to the selected service and the heading names the service (aria-live).
   - A canvas overlay draws dashed lime bézier curves from the selected row's right edge to each tool's left rail:
     dash [6, 8], lineDashOffset = −40 px/s · t (flowing), 6px squares at both ends. Rects are re-read every frame,
     so the sticky panel and scrolling stay in sync. Hidden ≤699px (CSS) — rows show "Typical tools: …" instead.
   - The mapping is illustrative ("every project gets the tools that fit it").
*/
(function (D) {
  'use strict';

  var SERVICES = [
    { n: '01', title: 'Custom Website Development', tools: [0, 1, 5] },
    { n: '02', title: 'E-commerce Development', tools: [0, 1, 3, 5] },
    { n: '03', title: 'Landing Pages', tools: [0, 5] },
    { n: '04', title: 'Premium Portfolio Websites', tools: [0, 5] },
    { n: '05', title: 'Full-Stack Web Applications', tools: [0, 1, 2, 3] },
    { n: '06', title: 'AI Integration & Automation', tools: [2, 1, 4] }
  ];
  var TOOLS = ['Next.js', 'Node.js', 'Python', 'MySQL', 'AI Integration & Automation', 'Technical SEO'];

  function ServicesExplorer(box) {
    this.box = box;
    this.canvas = box.querySelector('[data-svc-canvas]');
    this.rows = box.querySelectorAll('[data-svc]');
    this.tools = box.querySelectorAll('[data-tool]');
    this.active = box.querySelector('[data-svc-active]');
    this.sel = 0;
    var self = this;
    this.rows.forEach(function (row, i) {
      function pick() { self.select(i); }
      row.addEventListener('click', pick);
      row.addEventListener('mouseenter', pick);
      row.addEventListener('focus', pick);
    });
  }

  ServicesExplorer.prototype.select = function (i) {
    if (i === this.sel) return;
    this.sel = i;
    var on = SERVICES[i].tools;
    this.rows.forEach(function (row, k) { row.classList.toggle('is-on', k === i); row.setAttribute('aria-pressed', k === i ? 'true' : 'false'); });
    this.tools.forEach(function (tl, j) { tl.classList.toggle('is-on', on.indexOf(j) >= 0); });
    if (this.active) this.active.textContent = SERVICES[i].title;
  };

  /** Draw the connection curves; call every frame with time in seconds. */
  ServicesExplorer.prototype.draw = function (t) {
    var G = D.prepCanvas(this.canvas);
    if (!G) return;
    var ctx = G.ctx, r = G.r;
    var row = this.rows[this.sel];
    if (!row || this.tools.length < 6) return;
    var ra = row.getBoundingClientRect();
    var x1 = ra.right - r.left + 12, y1 = ra.top + ra.height / 2 - r.top;
    var on = SERVICES[this.sel].tools, ends = [];
    ctx.lineWidth = 1.4; ctx.strokeStyle = '#D2FA75'; ctx.setLineDash([6, 8]); ctx.lineDashOffset = -t * 40;
    for (var k = 0; k < on.length; k++) {
      var tb = this.tools[on[k]].getBoundingClientRect();
      var x2 = tb.left - r.left - 4, y2 = tb.top + 26 - r.top, mxp = (x1 + x2) / 2;
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.bezierCurveTo(mxp, y1, mxp, y2, x2, y2); ctx.stroke();
      ends.push([x2, y2]);
    }
    ctx.setLineDash([]); ctx.fillStyle = '#D2FA75';
    ctx.fillRect(x1 - 3, y1 - 3, 6, 6);
    ends.forEach(function (pt) { ctx.fillRect(pt[0] - 3, pt[1] - 3, 6, 6); });
  };

  D.SERVICES = SERVICES;
  D.TOOLS = TOOLS;
  D.ServicesExplorer = ServicesExplorer;
})(window.RonitD = window.RonitD || {});

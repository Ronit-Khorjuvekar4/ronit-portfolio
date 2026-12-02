/* RONIT — Concept D · Boot + single animation loop
   One requestAnimationFrame loop drives every canvas and the project stack. Each canvas is skipped while
   off-screen (D.prepCanvas returns null), DPR is capped at 2.

   Time: t advances only while motion is running (not paused). Reduced motion starts paused (still frame);
   the visitor can opt in with "Resume motion" in the hero. Pointer reactions always work.
*/
(function (D) {
  'use strict';

  var root = document.getElementById('d-root');
  var reduce = D.prefersReducedMotion();
  var state = {
    paused: reduce,
    t: 0,
    heroPointer: null, labPointer: null, typePointer: null,
    geo: { form: 'Cinquefoil', twist: 4, width: 45 },
    type: { text: 'Built different', mode: 'Repel' },
    particles: new D.ParticleText(),
    fontsReady: false
  };
  var HERO_FORM = 'Trefoil';                 // design tweak: Trefoil | Cinquefoil | Lattice
  var rotHero = D.ribbon.createRotation(0.42, 0.5);
  var rotLab = D.ribbon.createRotation(0.4, 0.2);
  var bufHero = {}, bufLab = {};

  // ---- clock ----
  function tick() { root.querySelectorAll('[data-clock]').forEach(function (el) { el.textContent = D.istTime(); }); }
  tick(); setInterval(tick, 20000);

  // ---- pause / resume ----
  var pauseBtn = root.querySelector('[data-pause]');
  function syncPause() {
    pauseBtn.setAttribute('aria-pressed', state.paused ? 'true' : 'false');
    pauseBtn.textContent = state.paused ? 'Resume motion' : 'Pause motion';
    root.classList.toggle('is-paused', state.paused);
  }
  pauseBtn.addEventListener('click', function () { state.paused = !state.paused; syncPause(); });
  syncPause();
  root.querySelector('[data-hero-form]').textContent = HERO_FORM;

  // ---- hero pointer ----
  var hero = root.querySelector('[data-hero]');
  var heroCanvas = root.querySelector('[data-hero-canvas]');
  hero.addEventListener('pointermove', function (e) { state.heroPointer = { x: e.clientX, y: e.clientY }; });
  hero.addEventListener('pointerleave', function () { state.heroPointer = null; });

  // ---- modules ----
  D.initMagnetic(root, reduce);
  D.initNav(root);
  D.initForm(root);
  var lab = D.initLab(root, state);
  var services = new D.ServicesExplorer(root.querySelector('[data-svc-box]'));
  var stack = new D.ProjectStack(root.querySelector('[data-stack]'), { reduce: reduce });
  setTimeout(function () { stack.measure(); }, 80);
  var rsT;
  window.addEventListener('resize', function () { clearTimeout(rsT); rsT = setTimeout(function () { stack.measure(); }, 120); });
  window.addEventListener('load', function () { stack.measure(); });
  try {
    if (document.fonts && document.fonts.load) {
      document.fonts.load('700 100px "Space Grotesk"').then(function () { state.fontsReady = true; stack.measure(); }, function () { state.fontsReady = true; });
    } else state.fontsReady = true;
  } catch (e) { state.fontsReady = true; }

  // ---- loop ----
  var last = performance.now(), lastCount = -1;
  function loop(now) {
    var dt = Math.min(now - last, 50) / 1000;
    last = now;
    var auto = !state.paused;
    if (auto) state.t += dt;
    var small = (window.innerWidth || 1440) < 700;

    // hero sculpture
    var hf = D.ribbon.FORMS[HERO_FORM];
    var hp = Object.assign({}, D.ribbon.PRESETS.hero, small ? D.ribbon.PRESETS.heroSmall : {}, { p: hf[0], q: hf[1] });
    var heroRect = heroCanvas.getBoundingClientRect();
    D.ribbon.drawRibbon(heroCanvas, hp, rotHero, state.heroPointer, auto, state.t, bufHero, D.ribbon.knockRectsFor(hero, heroRect));

    // geometry lab
    var lf = D.ribbon.FORMS[state.geo.form];
    var lp = Object.assign({}, D.ribbon.PRESETS.lab, small ? D.ribbon.PRESETS.labSmall : {}, { p: lf[0], q: lf[1], twist: state.geo.twist, width: state.geo.width / 100 });
    D.ribbon.drawRibbon(lab.geoCanvas, lp, rotLab, state.labPointer, auto, state.t, bufLab, null);

    // kinetic type
    var count = state.particles.draw(lab.typeCanvas, state.type.text, state.typePointer, state.type.mode, state.fontsReady, reduce);
    if (count !== lastCount && count > 0) { lastCount = count; lab.countOut.textContent = count.toLocaleString('en-US'); }

    // services connections + project stack
    services.draw(state.t);
    stack.update();

    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
})(window.RonitD = window.RonitD || {});

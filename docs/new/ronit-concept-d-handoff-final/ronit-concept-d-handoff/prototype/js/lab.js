/* RONIT — Concept D · Playground controls
   Experiment 01 — Geometry Lab: Form (Trefoil 2,3 · Cinquefoil 2,5 · Lattice 3,5), Twist 0–8 (half-turns),
                   Width 10–90 (→ 0.10–0.90 ribbon width), Reset (Cinquefoil · 4 · 45). Drawn by ribbon.js.
   Experiment 02 — Kinetic Type: text (max 18 chars), Force (Repel · Attract · Swirl), Scatter. Drawn by particles.js.
   Both canvases react to pointer and touch (pointermove); stages use touch-action: pan-y so vertical page scroll
   still works on phones.
*/
(function (D) {
  'use strict';

  D.initLab = function (root, state) {
    // ---- Geometry Lab ----
    var geoCanvas = root.querySelector('[data-geo-canvas]');
    var geoStage = root.querySelector('[data-geo-stage]');
    var readout = root.querySelector('[data-geo-readout]');
    var twistIn = root.querySelector('[data-geo-twist]');
    var widthIn = root.querySelector('[data-geo-width]');
    var twistVal = root.querySelector('[data-geo-twist-val]');
    var widthVal = root.querySelector('[data-geo-width-val]');
    var formBtns = root.querySelectorAll('[data-geo-form]');

    function syncGeo() {
      var f = D.ribbon.FORMS[state.geo.form];
      formBtns.forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-geo-form') === state.geo.form ? 'true' : 'false'); });
      twistIn.value = state.geo.twist; widthIn.value = state.geo.width;
      twistVal.textContent = state.geo.twist; widthVal.textContent = state.geo.width;
      readout.textContent = state.geo.form + ' (' + f.join(',') + ') · twist ' + state.geo.twist;
      geoCanvas.setAttribute('aria-label', 'Interactive ribbon sculpture in ' + state.geo.form + ' form, twist ' + state.geo.twist + '. Use the controls below to change it.');
    }
    formBtns.forEach(function (b) { b.addEventListener('click', function () { state.geo.form = b.getAttribute('data-geo-form'); syncGeo(); }); });
    twistIn.addEventListener('input', function () { state.geo.twist = +twistIn.value; syncGeo(); });
    widthIn.addEventListener('input', function () { state.geo.width = +widthIn.value; syncGeo(); });
    root.querySelector('[data-geo-reset]').addEventListener('click', function () { state.geo = { form: 'Cinquefoil', twist: 4, width: 45 }; syncGeo(); });
    geoStage.addEventListener('pointermove', function (e) { state.labPointer = { x: e.clientX, y: e.clientY }; });
    geoStage.addEventListener('pointerleave', function () { state.labPointer = null; });

    // ---- Kinetic Type ----
    var typeCanvas = root.querySelector('[data-type-canvas]');
    var typeStage = root.querySelector('[data-type-stage]');
    var textIn = root.querySelector('[data-type-text]');
    var lenOut = root.querySelector('[data-type-len]');
    var modeBtns = root.querySelectorAll('[data-type-mode]');

    function syncType() {
      lenOut.textContent = state.type.text.length;
      modeBtns.forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-type-mode') === state.type.mode ? 'true' : 'false'); });
      typeCanvas.setAttribute('aria-label', 'Particle typography spelling ' + (state.type.text || 'nothing yet') + '. Move the pointer through it to disturb the particles.');
    }
    textIn.addEventListener('input', function () { state.type.text = textIn.value.slice(0, 18); syncType(); });
    modeBtns.forEach(function (b) { b.addEventListener('click', function () { state.type.mode = b.getAttribute('data-type-mode'); syncType(); }); });
    root.querySelector('[data-type-scatter]').addEventListener('click', function () { state.particles.scatter(); });
    typeStage.addEventListener('pointermove', function (e) { state.typePointer = { x: e.clientX, y: e.clientY }; });
    typeStage.addEventListener('pointerleave', function () { state.typePointer = null; });

    syncGeo(); syncType();
    return { geoCanvas: geoCanvas, typeCanvas: typeCanvas, countOut: root.querySelector('[data-type-count]') };
  };
})(window.RonitD = window.RonitD || {});

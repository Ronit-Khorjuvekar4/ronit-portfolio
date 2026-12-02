/* RONIT — Concept D · Selected Work: scroll-driven sticky stacking cards
   No dependencies. (Production: the same maths with GSAP ScrollTrigger — see nextjs-reference/components/work/ProjectStack.tsx)

   Layout is pure CSS (css/concept-d-work.css):
   - <ol class="stack__list"> of five <li class="stack__slot">, each position: sticky.
     top = clamp(84px, 9vh, 120px) + 14px × index   → each later card sticks 14px lower, leaving a layered edge.
   - Card height clamp(540px, 80vh, 800px); gap (margin-bottom) clamp(96px, 20vh, 220px) = scroll distance per card.
   - The next card simply scrolls up over the stuck one; when the list ends the whole stack releases. No pinning,
     no scroll hijacking, works without JavaScript.

   This script only adds depth, the counter and keyboard help:
   - progress p(i) of card i entering = clamp((vh − top_i) / (vh − stickyTop_i), 0, 1)
   - card i: scale = 1 − 0.05·p(i+1) − 0.016·Σ p(deeper)        (phones: 0.03)
             shade = min(0.6, 0.42·p(i+1) + 0.08·Σ p(deeper))     (phones: 0.32)   transform-origin: top centre
   - counter: current = last card with p > 0.5; lime fill scaleY = (1 + Σp) / 5
   - phones (<700px): sticky only if every card fits under its sticky top (72px + 8px × i) → adds .is-mstick
   - desktop/tablet: if a card doesn't fit (very short window) → adds .is-flat (plain list)
   - inactive when reduced motion is on, or the page can't scroll.
   - focusing (Tab) into a card that later cards cover scrolls it back to the top of the stack.
*/
(function (D) {
  'use strict';

  function ProjectStack(box, opts) {
    this.box = box;
    this.list = box.querySelector('[data-stack-list]');
    this.fill = box.querySelector('[data-stack-fill]');
    this.now = box.querySelector('[data-stack-now]');
    this.reduce = !!(opts && opts.reduce);
    this.cur = 1;
    var self = this;
    this.list.querySelectorAll('.scard').forEach(function (card, i) {
      card.addEventListener('focusin', function () { self.focusCard(i); });
    });
  }

  ProjectStack.prototype.measureTops = function () {
    this.stickTops = Array.prototype.map.call(this.slots, function (sl) {
      var v = parseFloat(getComputedStyle(sl).top);
      return isNaN(v) ? 100 : v;
    });
  };

  /** Call on load, after fonts load and on resize. */
  ProjectStack.prototype.measure = function () {
    this.slots = this.list.querySelectorAll('.stack__slot');
    this.cards = this.list.querySelectorAll('.scard');
    this.shades = this.list.querySelectorAll('.scard__shade');
    var vh = window.innerHeight || 800, small = (window.innerWidth || 1440) < 700;
    this.small = small;
    this.box.classList.remove('is-flat', 'is-mstick');
    this.measureTops();
    var fits = true;
    for (var i = 0; i < this.cards.length; i++) {
      var top = small ? 72 + 8 * i : (this.stickTops[i] || 100);
      if (this.cards[i].offsetHeight > vh - top - 12) fits = false;
    }
    this.box.classList.toggle('is-mstick', small && fits);
    this.box.classList.toggle('is-flat', !small && !fits);
    this.measureTops();
  };

  ProjectStack.prototype.isActive = function () {
    var vh = window.innerHeight || 800;
    var scrollable = (document.documentElement.scrollHeight || 0) > vh + 40;
    var on = this.small ? this.box.classList.contains('is-mstick') : !this.box.classList.contains('is-flat');
    return scrollable && !this.reduce && on;
  };

  /** Call every animation frame (or from a scroll listener). Cheap: 5 rect reads, writes only on change. */
  ProjectStack.prototype.update = function () {
    var cards = this.cards, shades = this.shades, slots = this.slots;
    if (!cards || !cards.length || !this.stickTops) return;
    var n = cards.length, vh = window.innerHeight || 800, on = this.isActive();
    var p = [0], i, j;
    for (i = 1; i < n; i++) {
      if (!on) { p.push(0); continue; }
      var top = slots[i].getBoundingClientRect().top, st = this.stickTops[i] || 100;
      p.push(Math.max(0, Math.min(1, (vh - top) / Math.max(1, vh - st))));
    }
    var k1 = this.small ? 0.03 : 0.05, d1 = this.small ? 0.32 : 0.42;
    for (i = 0; i < n; i++) {
      var sc = 1, dk = 0;
      for (j = i + 1; j < n; j++) { sc -= (j === i + 1 ? k1 : 0.016) * p[j]; dk += (j === i + 1 ? d1 : 0.08) * p[j]; }
      var tf = sc < 0.9995 ? 'scale(' + sc.toFixed(4) + ')' : '';
      if (cards[i].style.transform !== tf) cards[i].style.transform = tf;
      var op = String(Math.round(Math.min(dk, 0.6) * 1000) / 1000);
      if (shades[i].style.opacity !== op) shades[i].style.opacity = op;
    }
    var cur = 1, sum = 0;
    for (i = 1; i < n; i++) { sum += p[i]; if (p[i] > 0.5) cur = i + 1; }
    if (this.fill) { var ft = 'scaleY(' + ((1 + sum) / n).toFixed(4) + ')'; if (this.fill.style.transform !== ft) this.fill.style.transform = ft; }
    if (cur !== this.cur) { this.cur = cur; if (this.now) this.now.textContent = '0' + cur; }
  };

  ProjectStack.prototype.focusCard = function (i) {
    if (!this.isActive() || !this.slots) return;
    var slot = this.slots[i], next = this.slots[i + 1];
    if (!slot || !next) return;
    var covered = next.getBoundingClientRect().top < slot.getBoundingClientRect().bottom - 2;
    if (!covered) return;
    var natural = this.list.getBoundingClientRect().top + window.scrollY;
    for (var j = 0; j < i; j++) natural += this.slots[j].offsetHeight + (parseFloat(getComputedStyle(this.slots[j]).marginBottom) || 0);
    window.scrollTo({ top: natural - (this.stickTops[i] || 100), behavior: this.reduce ? 'auto' : 'smooth' });
  };

  D.ProjectStack = ProjectStack;
})(window.RonitD = window.RonitD || {});

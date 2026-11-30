/* RONIT — Concept D · Navigation (hide on scroll, active section, mobile menu)
   No dependencies.

   - Hide: passive scroll listener. Scrolling down past 520px by more than 6px adds .is-hidden
     (.nav__in translateY(−150%), .55s ease-out); any scroll up of more than 6px, or y < 520, removes it.
     Never hidden while the mobile menu is open.
   - Active link: IntersectionObserver with rootMargin "−40% 0px −55% 0px" over #top, #work, #about, #services,
     #lab, #contact. Only starts after the visitor's first scroll. Active link gets .is-active (6px lime square).
   - Mobile menu (≤699px shows the Menu button): .menu.is-open = clip-path wipe (.6s ease-in-out) + staggered links.
     Opening moves focus to Close (after 80ms); Close/Esc returns focus to Menu; a link click closes it.
     While open, page scroll is locked (production requirement; the canvas prototype didn't lock it).
*/
(function (D) {
  'use strict';

  D.initNav = function (root) {
    var nav = root.querySelector('[data-nav]');
    var menu = root.querySelector('#d-menu');
    var openBtn = root.querySelector('[data-menu-open]');
    var closeBtn = root.querySelector('[data-menu-close]');
    var links = root.querySelectorAll('[data-nav-link]');
    var lastY = window.scrollY || 0, scrolled = false, menuOpen = false;

    window.addEventListener('scroll', function () {
      var y = window.scrollY || 0;
      scrolled = true;
      var hidden = nav.classList.contains('is-hidden');
      if (y > 520 && y > lastY + 6 && !hidden && !menuOpen) nav.classList.add('is-hidden');
      else if ((y < lastY - 6 || y < 520) && hidden) nav.classList.remove('is-hidden');
      lastY = y;
    }, { passive: true });

    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        if (!scrolled) return;
        entries.forEach(function (en) {
          if (!en.isIntersecting) return;
          links.forEach(function (a) { a.classList.toggle('is-active', a.getAttribute('data-nav-link') === en.target.id); });
        });
      }, { rootMargin: '-40% 0px -55% 0px' });
      ['top', 'work', 'about', 'services', 'lab', 'contact'].forEach(function (id) { var el = root.querySelector('#' + id); if (el) io.observe(el); });
    }

    function setOpen(open, restoreFocus) {
      menuOpen = open;
      menu.classList.toggle('is-open', open);
      openBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      document.documentElement.style.overflow = open ? 'hidden' : '';
      if (open) nav.classList.remove('is-hidden');
      setTimeout(function () {
        if (open) closeBtn.focus();
        else if (restoreFocus) openBtn.focus();
      }, 80);
    }
    openBtn.addEventListener('click', function () { setOpen(true); });
    closeBtn.addEventListener('click', function () { setOpen(false, true); });
    menu.addEventListener('keydown', function (e) { if (e.key === 'Escape') setOpen(false, true); });
    menu.querySelectorAll('[data-menu-link]').forEach(function (a) { a.addEventListener('click', function () { setOpen(false, false); }); });
  };
})(window.RonitD = window.RonitD || {});

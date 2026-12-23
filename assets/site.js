// Shared behaviour: nav hairline, copy email, smooth scroll with nav offset, one hero moment, reveals.
(function () {
  var nav = document.getElementById('nav');
  if (nav) { var f = function () { nav.classList.toggle('scrolled', window.scrollY > 8); }; f(); addEventListener('scroll', f, { passive: true }); }

  var b = document.getElementById('copy-email');
  if (b) b.addEventListener('click', function () {
    var t = 'basim.durrani@gmail.com';
    var done = function () { b.textContent = 'Copied'; setTimeout(function () { b.textContent = 'Copy'; }, 1600); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(done, function () { b.textContent = 'Select and copy'; });
    else b.textContent = 'Select and copy';
  });

  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Reel previews: silent, only while on screen. Home: about 5 seconds each, then back to the cover (hover replays).
  // Case studies: they loop while in view, with one pause control.
  var vids = [].slice.call(document.querySelectorAll('video[data-src]'));
  var save = navigator.connection && navigator.connection.saveData;
  var once = document.body.classList.contains('home');
  if (vids.length && !reduce && !save && 'IntersectionObserver' in window) {
    var paused = false;
    var play = function (v) { if (paused) return; if (!v.src) v.src = v.dataset.src; v.muted = true; var p = v.play(); if (p) p.catch(function () {}); };
    var rest = function (v) { v._done = true; v.pause(); v.load(); };
    var start = function () {
      var io = new IntersectionObserver(function (es) { es.forEach(function (e) { var v = e.target; v._on = e.isIntersecting; if (!e.isIntersecting) v.pause(); else if (!(once && v._done)) play(v); }); }, { threshold: once ? .6 : .25 });
      vids.forEach(function (v) {
        if (once) {
          v.loop = false;
          v.addEventListener('timeupdate', function () { if (!v._done && v.currentTime >= 4.8) rest(v); });
          var card = v.closest('a');
          card.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse' && v._done) { v._done = false; play(v); } });
        }
        io.observe(v);
      });
    };
    // let the words and covers arrive first
    if (document.readyState === 'complete') setTimeout(start, 600); else addEventListener('load', function () { setTimeout(start, 600); });
    var spot = !once && document.querySelector('.band .wrap');
    if (spot) {
      var pb = document.createElement('button'); pb.type = 'button'; pb.className = 'pause'; pb.textContent = 'Pause videos';
      pb.addEventListener('click', function () { paused = !paused; pb.textContent = paused ? 'Play videos' : 'Pause videos'; vids.forEach(function (v) { if (paused) v.pause(); else if (v._on) play(v); }); });
      (spot.classList.contains('duo') ? spot.firstElementChild : spot).appendChild(pb);
    }
  }

  var rv = document.querySelectorAll('.rv');
  var show = function () { rv.forEach(function (e) { e.style.opacity = 1; e.style.transform = 'none'; }); };
  if (reduce || !window.gsap) { show(); return; }

  gsap.registerPlugin(ScrollTrigger);
  var lenis = null;
  if (window.Lenis) {
    lenis = new Lenis({ lerp: .12 });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
    gsap.ticker.lagSmoothing(0);
  }
  // in-page links land below the sticky nav, with or without smooth scrolling
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href^="#"]'); if (!a) return;
    var id = a.getAttribute('href'); if (id.length < 2) return;
    var el = document.querySelector(id); if (!el) return;
    if (a.classList.contains('skip')) { el.setAttribute('tabindex', '-1'); el.focus(); return; }
    e.preventDefault();
    var off = -(parseInt(getComputedStyle(document.documentElement).getPropertyValue('--nav-h')) || 64) - 20;
    if (lenis) lenis.scrollTo(id === '#top' ? 0 : el, { offset: id === '#top' ? 0 : off });
    else window.scrollTo({ top: id === '#top' ? 0 : el.getBoundingClientRect().top + scrollY + off, behavior: 'smooth' });
    history.replaceState(null, '', id);
    if (id !== '#top') { if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '-1'); el.focus({ preventScroll: true }); }
  });

  // signature moment (home only): the two brand cards deal in, then fan apart on scroll
  if (document.querySelector('.stack')) {
    var tl = gsap.timeline({ defaults: { ease: 'expo.out', duration: 1.2 } });
    tl.from('.card.el', { y: 70, opacity: 1 }, 0).from('.card.se', { y: 80, x: 90, rotate: 0 }, .12).from('.card.at', { y: 80, x: -90, rotate: 0 }, .12).from('.tag', { y: 16, opacity: 0, stagger: .1, duration: .8 }, .55);
    gsap.to('.card.se', { rotate: -13, xPercent: -7, scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
    gsap.to('.card.at', { rotate: 13, xPercent: 7, scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  }
  rv.forEach(function (e) {
    if (e.closest('.hero, .page-hero')) return;
    gsap.to(e, { opacity: 1, y: 0, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: e, start: 'top 90%', once: true } });
  });
  // safety: never leave content hidden if a trigger misses (e.g. very short pages, print, anchor jumps)
  setTimeout(function () { ScrollTrigger.refresh(); }, 600);
  addEventListener('load', function () { ScrollTrigger.refresh(); });
})();

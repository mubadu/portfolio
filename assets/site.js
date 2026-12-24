// Shared behaviour: nav hairline, copy email, smooth scroll with nav offset, one hero moment, reveals.
(function () {
  document.addEventListener('touchstart', function () {}, { passive: true }); // lets phones show the pressed state
  var nav = document.getElementById('nav');
  if (nav) { var f = function () { nav.classList.toggle('scrolled', window.scrollY > 8); }; f(); addEventListener('scroll', f, { passive: true }); }

  var b = document.getElementById('copy-email');
  if (b) b.addEventListener('click', function () {
    var t = 'basim.durrani@gmail.com';
    var done = function () { b.textContent = 'Copied'; b.setAttribute('aria-label', 'Email address copied'); b.classList.add('ok'); setTimeout(function () { b.textContent = 'Copy'; b.setAttribute('aria-label', 'Copy email address'); b.classList.remove('ok'); }, 1600); };
    // if the browser won't copy, select the address so it's one keypress away
    var pick = function () { var m = document.querySelector('.contact .mail'); if (m) { var r = document.createRange(); r.selectNodeContents(m); var s = getSelection(); s.removeAllRanges(); s.addRange(r); } b.textContent = 'Selected, now copy'; };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(done, pick);
    else pick();
  });

  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Reel previews: silent, only while on screen. Home: about 5 seconds each, then back to the cover (hover replays).
  // Case studies: they loop while in view, with one pause control.
  var held = false, resume = null;
  var vids = [].slice.call(document.querySelectorAll('video[data-src]'));
  var save = navigator.connection && navigator.connection.saveData;
  var once = document.body.classList.contains('home');
  if (vids.length && !reduce && !save && 'IntersectionObserver' in window) {
    var paused = false;
    var play = function (v) { if (paused || held) return; if (!v.src) v.src = v.dataset.src; v.muted = true; var p = v.play(); if (p) p.catch(function () {}); };
    var rest = function (v) { v._done = true; v.pause(); v.load(); };
    resume = function () { vids.forEach(function (v) { if (v._on) play(v); }); };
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

  // Reel strip: arrow buttons on computers
  var strip = document.getElementById('reels');
  if (strip) {
    var ar = [].slice.call(document.querySelectorAll('.arrows button'));
    var sync = function () { ar[0].disabled = strip.scrollLeft < 8; ar[1].disabled = strip.scrollLeft + strip.clientWidth > strip.scrollWidth - 8; };
    ar.forEach(function (a) { a.addEventListener('click', function () { strip.scrollBy({ left: a.dataset.go * strip.clientWidth * .6, behavior: reduce ? 'auto' : 'smooth' }); }); });
    strip.addEventListener('scroll', sync, { passive: true }); addEventListener('resize', sync); sync();
  }

  // Whole Reel in a pop-up player. Without JavaScript the link just opens the video file.
  var dlg = document.getElementById('player');
  if (dlg && dlg.showModal) {
    var pv = dlg.querySelector('video'), cap = dlg.querySelector('p');
    var open = function (a) {
      vids.forEach(function (v) { v.pause(); }); held = true;
      pv.poster = a.querySelector('video').poster; pv.src = a.href; cap.textContent = a.dataset.reel; dlg.showModal();
      var q = pv.play(); if (q) q.catch(function () {});
    };
    document.querySelectorAll('a[data-reel]').forEach(function (a) { a.addEventListener('click', function (e) { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); open(a); }); });
    dlg.querySelector('.x').addEventListener('click', function () { dlg.close(); });
    dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
    dlg.addEventListener('close', function () { pv.pause(); pv.removeAttribute('src'); pv.load(); held = false; if (resume) resume(); });
    var from = /^#r-\w+$/.test(location.hash) && document.querySelector('a' + location.hash);
    if (from) { from.scrollIntoView({ block: 'center', inline: 'center' }); open(from); history.replaceState(null, '', location.pathname); }
  }

  // sections ease in once as they arrive
  var rv = document.querySelectorAll('.rv');
  if (reduce || !('IntersectionObserver' in window)) { rv.forEach(function (e) { e.classList.add('in'); }); return; }
  var ro = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); ro.unobserve(e.target); } }); }, { rootMargin: '0px 0px -8% 0px' });
  rv.forEach(function (e) { ro.observe(e); });
})();

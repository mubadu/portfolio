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

  // Reel previews: calm on purpose. Only one clip on the whole page moves at a time. Each plays once (about 5 seconds)
  // when it comes into view, then goes back to its cover. Pointing at one with a mouse plays it again.
  var held = false, cur = null;
  var vids = [].slice.call(document.querySelectorAll('.reel video[data-src], .card video[data-src]'));
  var save = navigator.connection && navigator.connection.saveData;
  var mouse = matchMedia('(hover: hover) and (pointer: fine)').matches;
  var stop = function (v) { if (cur === v) cur = null; v.pause(); if (v.src) v.load(); };
  var play = function (v) { if (cur && cur !== v) stop(cur); cur = v; if (!v.src) v.src = v.dataset.src; v.muted = true; var p = v.play(); if (p) p.catch(function () { if (cur === v) cur = null; }); };
  var next = function () {
    if (held || cur) return;
    // the long strip shows many covers at once on a computer, so only its first clip starts by itself there
    var v = vids.filter(function (v) { return v._on && !v._done && !(mouse && v.closest('.strip') && v !== vids[0]); })[0];
    if (v) play(v);
  };
  if (vids.length && !reduce && !save && 'IntersectionObserver' in window) {
    var start = function () {
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (e) { var v = e.target; v._on = e.isIntersecting; if (!v._on && cur === v) stop(v); });
        next();
      }, { threshold: .6 });
      vids.forEach(function (v) {
        v.loop = false;
        v.addEventListener('ended', function () { v._done = true; stop(v); setTimeout(next, 500); });
        var card = v.closest('a');
        card.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse' && !held && cur !== v) play(v); });
        card.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse' && cur === v) { v._done = true; stop(v); } });
        io.observe(v);
      });
    };
    // let the words and covers arrive first
    if (document.readyState === 'complete') setTimeout(start, 600); else addEventListener('load', function () { setTimeout(start, 600); });
  }

  // Reel strip: arrow buttons on computers
  var strip = document.getElementById('reels');
  if (strip) {
    var ar = [].slice.call(document.querySelectorAll('.arrows button'));
    var sync = function () { ar[0].disabled = strip.scrollLeft < 8; ar[1].disabled = strip.scrollLeft + strip.clientWidth > strip.scrollWidth - 8; };
    ar.forEach(function (a) { a.addEventListener('click', function () { var r = strip.querySelectorAll('.reel'), step = r[2].offsetLeft - r[0].offsetLeft; /* two Reels a press */ strip.scrollBy({ left: a.dataset.go * step, behavior: reduce ? 'auto' : 'smooth' }); }); });
    strip.addEventListener('scroll', sync, { passive: true }); addEventListener('resize', sync); sync();
  }

  // Whole Reel in a pop-up player. Without JavaScript the link just opens the video file.
  var dlg = document.getElementById('player');
  if (dlg && dlg.showModal) {
    var pv = dlg.querySelector('video'), cap = dlg.querySelector('p');
    var open = function (a) {
      held = true; if (cur) stop(cur);
      pv.poster = a.querySelector('video').poster; pv.src = a.href; cap.textContent = a.dataset.reel; dlg.showModal();
      var q = pv.play(); if (q) q.catch(function () {});
    };
    document.querySelectorAll('a[data-reel]').forEach(function (a) { a.addEventListener('click', function (e) { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); open(a); }); });
    dlg.querySelector('.x').addEventListener('click', function () { dlg.close(); });
    dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
    dlg.addEventListener('close', function () { pv.pause(); pv.removeAttribute('src'); pv.load(); held = false; });
    var from = /^#r-\w+$/.test(location.hash) && document.querySelector('a' + location.hash);
    if (from) { from.scrollIntoView({ block: 'center', inline: 'center' }); open(from); history.replaceState(null, '', location.pathname); }
  }

  // sections ease in once as they arrive
  var rv = document.querySelectorAll('.rv');
  if (reduce || !('IntersectionObserver' in window)) { rv.forEach(function (e) { e.classList.add('in'); }); return; }
  var ro = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); ro.unobserve(e.target); } }); }, { rootMargin: '0px 0px -8% 0px' });
  rv.forEach(function (e) { ro.observe(e); });
})();

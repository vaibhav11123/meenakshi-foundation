/* Motion layer. Everything here is additive: with JS off or motion reduced, the page is still whole. */
(function () {
  var root = document.documentElement;
  root.classList.add('js');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* ---- scroll reveal ---- */
  var rv = [].slice.call(document.querySelectorAll('.rv'));
  function showAll() { rv.forEach(function (el) { el.classList.add('in'); }); }
  if (!('IntersectionObserver' in window) || reduce.matches) {
    showAll();
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -8% 0px' });
    rv.forEach(function (el) { io.observe(el); });
    setTimeout(showAll, 2500); /* safety: never leave content hidden */
  }

  /* ---- hero reel ---- */
  var reels = [].slice.call(document.querySelectorAll('[data-reel]'));
  reels.forEach(function (reel) {
    var frames = [].slice.call(reel.querySelectorAll('.reel__frame'));
    var bars = [].slice.call(reel.querySelectorAll('.reel__bar'));
    var caps = [].slice.call(reel.querySelectorAll('.reel__cap span'));
    if (frames.length < 2) return;
    var i = 0, timer = null, live = true, DUR = 5600;
    function paint() {
      frames.forEach(function (f, k) { f.classList.toggle('is-on', k === i); });
      bars.forEach(function (b, k) { b.classList.toggle('is-on', k === i); b.classList.toggle('is-done', k < i); });
      caps.forEach(function (c, k) { c.classList.toggle('is-on', k === i); });
    }
    function next() { i = (i + 1) % frames.length; paint(); }
    function start() {
      if (timer || reduce.matches) return;
      timer = setInterval(function () { if (live) next(); }, DUR);
    }
    function stop() { clearInterval(timer); timer = null; }
    paint();
    if (!reduce.matches) {
      start();
      reel.addEventListener('mouseenter', function () { live = false; });
      reel.addEventListener('mouseleave', function () { live = true; });
      if ('IntersectionObserver' in window) {
        new IntersectionObserver(function (es) {
          es.forEach(function (e) { if (e.isIntersecting) { start(); } else { stop(); } });
        }, { threshold: 0.15 }).observe(reel);
      }
      document.addEventListener('visibilitychange', function () {
        if (document.hidden) { stop(); } else { start(); }
      });
    }
    /* manual step */
    bars.forEach(function (b, k) {
      b.addEventListener('click', function () { i = k; paint(); stop(); start(); });
    });
  });

  /* ---- parallax on large pictures ---- */
  var pars = [].slice.call(document.querySelectorAll('[data-par]'));
  if (pars.length && !reduce.matches) {
    var ticking = false;
    function frame() {
      ticking = false;
      var vh = window.innerHeight;
      pars.forEach(function (el) {
        var r = el.getBoundingClientRect();
        if (r.bottom < -200 || r.top > vh + 200) return;
        var p = (r.top + r.height / 2 - vh / 2) / vh; /* -1 .. 1 */
        var img = el.querySelector('img') || el;
        img.style.transform = 'translate3d(0,' + (p * -7).toFixed(2) + '%,0) scale(1.14)';
      });
    }
    function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    frame();
  }

  /* ---- counters ---- */
  var nums = [].slice.call(document.querySelectorAll('[data-count]'));
  function runCount(el) {
    var to = parseFloat(el.getAttribute('data-count')) || 0;
    var dec = (el.getAttribute('data-dec') | 0);
    var t0 = null, D = 1500;
    function step(ts) {
      if (!t0) t0 = ts;
      var k = Math.min(1, (ts - t0) / D);
      var e = 1 - Math.pow(1 - k, 3);
      el.textContent = (to * e).toFixed(dec);
      if (k < 1) requestAnimationFrame(step);
      else el.textContent = to.toFixed(dec);
    }
    requestAnimationFrame(step);
  }
  if (nums.length) {
    if (!('IntersectionObserver' in window) || reduce.matches) {
      nums.forEach(function (el) { el.textContent = parseFloat(el.getAttribute('data-count')).toFixed(el.getAttribute('data-dec') | 0); });
    } else {
      var io2 = new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting) { runCount(e.target); io2.unobserve(e.target); } });
      }, { threshold: 0.5 });
      nums.forEach(function (el) { el.textContent = '0'; io2.observe(el); });
    }
  }

  /* ---- horizontal rail, driven by scroll where it fits ---- */
  var rails = [].slice.call(document.querySelectorAll('[data-rail]'));
  rails.forEach(function (wrap) {
    var track = wrap.querySelector('.rail__track');
    var pin = wrap.querySelector('.rail__pin');
    if (!track || !pin) return;
    function size() {
      var extra = track.scrollWidth - window.innerWidth + 40;
      wrap.style.height = (extra > 40 ? window.innerHeight + extra : 0) + 'px';
      wrap.classList.toggle('is-pinned', extra > 40);
    }
    function move() {
      if (!wrap.classList.contains('is-pinned')) return;
      var r = wrap.getBoundingClientRect();
      var span = wrap.offsetHeight - window.innerHeight;
      var p = Math.min(1, Math.max(0, -r.top / (span || 1)));
      var dist = track.scrollWidth - window.innerWidth + 40;
      track.style.transform = 'translate3d(' + (-p * dist).toFixed(1) + 'px,0,0)';
      var bar = wrap.querySelector('.rail__progress i');
      if (bar) bar.style.width = (p * 100).toFixed(1) + '%';
    }
    if (reduce.matches || window.innerWidth < 760) {
      pin.style.overflowX = 'auto';
      return;
    }
    size();
    window.addEventListener('resize', function () { size(); move(); });
    window.addEventListener('scroll', function () { requestAnimationFrame(move); }, { passive: true });
    move();
  });

  /* ---- clock (Asia/Kolkata) ---- */
  var clocks = [].slice.call(document.querySelectorAll('[data-clock]'));
  if (clocks.length) {
    var fmt;
    try { fmt = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', hour12: false }); }
    catch (e) { fmt = null; }
    function tick() {
      var d = new Date();
      var hh, mm;
      if (fmt) { var parts = fmt.formatToParts(d); hh = +parts.find(function (p) { return p.type === 'hour'; }).value; mm = +parts.find(function (p) { return p.type === 'minute'; }).value; }
      else { hh = d.getHours(); mm = d.getMinutes(); }
      var txt = ('0' + hh).slice(-2) + ':' + ('0' + mm).slice(-2);
      var open = (hh * 60 + mm) >= 11 * 60 && (hh * 60 + mm) < 13 * 60;
      clocks.forEach(function (c) {
        var t = c.querySelector('[data-clock-time]'); if (t) t.textContent = txt;
        var s = c.querySelector('[data-clock-state]');
        if (s) s.textContent = open ? c.getAttribute('data-open-text') : c.getAttribute('data-shut-text');
        c.classList.toggle('is-open', open);
      });
    }
    tick(); setInterval(tick, 20000);
  }

  /* ---- nav condense ---- */
  var nav = document.querySelector('.nav');
  if (nav) {
    var onS = function () { nav.classList.toggle('scrolled', window.scrollY > 24); };
    window.addEventListener('scroll', onS, { passive: true }); onS();
  }
})();

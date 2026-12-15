/* Meenakshi Foundation — small, dependency-free enhancements.
   The page works as a static document if this never runs; what it adds is the clock. */
(function () {
  'use strict';
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasIO = 'IntersectionObserver' in window;

  /* ---- reveals ---- */
  var rvs = document.querySelectorAll('.rv');
  if (!hasIO || reduced) {
    rvs.forEach(function (el) { el.classList.add('in'); });
  } else {
    var fired = false;
    var ro = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) { fired = true; e.target.classList.add('in'); ro.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -10% 0px', threshold: 0.06 });
    rvs.forEach(function (el) { ro.observe(el); });
    window.setTimeout(function () {
      if (!fired) rvs.forEach(function (el) { el.classList.add('in'); });
    }, 1800);
  }

  /* ---- figures ---- */
  function countUp(el) {
    var target = parseFloat(el.getAttribute('data-count'));
    if (isNaN(target)) return;
    if (reduced) { el.textContent = String(target); return; }
    var start = null, dur = 850;
    function tick(t) {
      if (start === null) start = t;
      var p = Math.min((t - start) / dur, 1);
      el.textContent = String(Math.round(target * (1 - Math.pow(1 - p, 3))));
      if (p < 1) requestAnimationFrame(tick); else el.textContent = String(target);
    }
    requestAnimationFrame(tick);
  }
  var figs = document.querySelectorAll('[data-count]');
  if (figs.length) {
    if (!hasIO || reduced) figs.forEach(countUp);
    else {
      var fo = new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting) { countUp(e.target); fo.unobserve(e.target); } });
      }, { threshold: 0.6 });
      figs.forEach(function (el) { fo.observe(el); });
    }
  }

  /* ---- the day bar draws when it is on screen ---- */
  var bar = document.querySelector('.daybar');
  if (bar) {
    if (!hasIO || reduced) bar.classList.add('in');
    else {
      var bo = new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting) { bar.classList.add('in'); bo.disconnect(); } });
      }, { threshold: 0.3 });
      bo.observe(bar);
      window.setTimeout(function () { bar.classList.add('in'); }, 2500);
    }
  }

  /* ---- charts draw themselves once ---- */
  var charts = document.querySelectorAll('.chart');
  if (charts.length) {
    if (!hasIO || reduced) charts.forEach(function (c) { c.classList.add('in'); });
    else {
      var co = new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); co.unobserve(e.target); } });
      }, { threshold: 0.25 });
      charts.forEach(function (c) { co.observe(c); });
      window.setTimeout(function () { charts.forEach(function (c) { c.classList.add('in'); }); }, 2500);
    }
  }

  /* ---- the tally of what is confirmed ---- */
  var status = document.querySelector('.status');
  var tally = document.querySelector('[data-tally]');
  if (status && tally) {
    var all = status.querySelectorAll('li').length;
    var open = status.querySelectorAll('li.is-open').length;
    tally.textContent = (all - open) + ' of ' + all;
  }

  /* ---- the clock: Noida time, and what is open at that hour ---- */
  var DAY_FROM = 6 * 60, DAY_TO = 20 * 60;   /* the day bar runs 06:00 to 20:00 */
  var KITCHEN = [11 * 60, 13 * 60];
  var OFFICE = [10 * 60, 17 * 60];
  var WEEK = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  function noidaNow() {
    try {
      var d = new Date();
      var t = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', hour12: false }).format(d);
      var w = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', weekday: 'short' }).format(d);
      var hm = t.split(':');
      return { h: parseInt(hm[0], 10), m: parseInt(hm[1], 10), w: w, min: parseInt(hm[0], 10) * 60 + parseInt(hm[1], 10), label: t };
    } catch (err) { return null; }
  }
  function hhmm(mins) {
    var h = Math.floor(mins / 60) % 24, m = mins % 60;
    return (h < 10 ? '0' : '') + h + ':' + (m < 10 ? '0' : '') + m;
  }
  function inRange(now, r) { return now >= r[0] && now < r[1]; }

  function tick() {
    var n = noidaNow();
    if (!n) return;

    /* every place the clock is printed */
    document.querySelectorAll('[data-clock]').forEach(function (el) { el.textContent = n.label; });

    /* the marker on the day bar */
    var marker = document.querySelector('.daybar__now');
    if (marker) {
      if (n.min >= DAY_FROM && n.min <= DAY_TO) {
        marker.style.setProperty('--now', (((n.min - DAY_FROM) / (DAY_TO - DAY_FROM)) * 100).toFixed(2) + '%');
      } else {
        marker.style.display = 'none';
      }
    }

    /* which row of the day is happening now */
    var rows = document.querySelectorAll('.day__row[data-from]');
    var live = null;
    rows.forEach(function (r) {
      var f = parseInt(r.getAttribute('data-from'), 10), t = parseInt(r.getAttribute('data-to'), 10);
      var on = n.min >= f && n.min < t;
      r.classList.toggle('is-now', on);
      if (on) live = r.getAttribute('data-what');
    });

    /* the sentence in the hero */
    var line = document.querySelector('[data-live-line]');
    var dot = document.querySelector('[data-live-dot]');
    if (line) {
      var kitchenOpen = inRange(n.min, KITCHEN);
      if (dot) {
        dot.classList.toggle('live__dot--open', kitchenOpen);
        dot.classList.toggle('live__dot--shut', !kitchenOpen);
      }
      line.innerHTML = 'It is <span class="live__t">' + n.label + '</span> in Noida. ' +
        (kitchenOpen
          ? 'The kitchen is serving, until one.'
          : (n.min < KITCHEN[0] ? 'The kitchen opens at eleven.' : 'The kitchen is closed for the day. It serves eleven to one.'));
    }

    /* the two cards: is it open, and if not, when next */
    var kState = document.querySelector('[data-state-kitchen]');
    if (kState) {
      var ko = inRange(n.min, KITCHEN);
      kState.classList.toggle('when__s--shut', !ko);
      kState.innerHTML = '<i></i>' + (ko ? 'Serving now, until ' + hhmm(KITCHEN[1]) : 'Not serving now · hours ' + hhmm(KITCHEN[0]) + ' to ' + hhmm(KITCHEN[1]));
    }
    var oState = document.querySelector('[data-state-office]');
    if (oState) {
      var isSunday = n.w === 'Sun';
      var oo = !isSunday && inRange(n.min, OFFICE);
      var when = '';
      if (!oo) {
        if (!isSunday && n.min < OFFICE[0]) { when = 'opens ' + hhmm(OFFICE[0]) + ' today'; }
        else {
          var d = WEEK.indexOf(n.w);
          var next = (d + 1) % 7;
          if (WEEK[next] === 'Sun') next = 1;
          when = 'opens ' + WEEK[next] + ' at ' + hhmm(OFFICE[0]);
        }
      }
      oState.classList.toggle('when__s--shut', !oo);
      oState.innerHTML = '<i></i>' + (oo ? 'Open now, until ' + hhmm(OFFICE[1]) : 'Closed now · ' + when);
    }

    /* the rail, on a wide screen */
    var railNow = document.querySelector('[data-rail-now]');
    if (railNow) {
      var ko2 = inRange(n.min, KITCHEN);
      railNow.textContent = n.label + ' in Noida · kitchen ' + (ko2 ? 'open' : 'shut');
    }
  }

  tick();
  window.setInterval(tick, 30000);
})();

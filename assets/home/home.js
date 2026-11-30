(function () {
  'use strict';

  var doc = document.documentElement;
  doc.classList.add('js');
  var body = document.body;
  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var data = { cards: [], trees: [] };
  try { data = JSON.parse(document.getElementById('home-data').textContent); } catch (_) {}
  window.__chaputHome = data;

  // Remember the language the visitor picked so the auto-redirect respects it.
  document.querySelectorAll('[data-lang-switch]').forEach(function (a) {
    a.addEventListener('click', function () {
      try { localStorage.setItem('chaput_site_language', a.getAttribute('data-lang-switch')); } catch (_) {}
    });
  });

  // Header background once the page scrolls.
  var top = document.querySelector('.top');
  function onScroll() { if (top) top.classList.toggle('is-scrolled', window.scrollY > 24); }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Tree picker: page colour follows the tree, like the profile screen in the app.
  var themeMeta = document.querySelector('meta[name="theme-color"]');
  function pickTree(id, fromUser) {
    var tree = null;
    for (var i = 0; i < data.trees.length; i += 1) if (data.trees[i].id === id) tree = data.trees[i];
    if (!tree) return;
    doc.style.setProperty('--bg', tree.bg);
    doc.style.setProperty('--accent', tree.accent);
    if (themeMeta) themeMeta.setAttribute('content', tree.bg);
    document.querySelectorAll('.swatch').forEach(function (s) {
      var on = Number(s.getAttribute('data-tree')) === id;
      s.classList.toggle('is-on', on);
      s.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    window.dispatchEvent(new CustomEvent('chaput:tree', { detail: { id: id, user: !!fromUser } }));
  }
  window.__chaputPickTree = pickTree;
  document.querySelectorAll('.swatch').forEach(function (s) {
    s.addEventListener('click', function () { pickTree(Number(s.getAttribute('data-tree')), true); });
  });

  // Reveal blocks as they scroll in.
  var revealTargets = document.querySelectorAll('.panel > *, .admission__copy > *, .games .wrap > *, .game, .safe, .faq__list, .guides, .download .wrap > *, .shots .wrap > *');
  revealTargets.forEach(function (el) { el.classList.add('rv'); });
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    revealTargets.forEach(function (el) { io.observe(el); });
  } else {
    revealTargets.forEach(function (el) { el.classList.add('is-in'); });
  }

  // Admission demo: three approvals arrive one by one, then the welcome line.
  var candidate = document.getElementById('candidate');
  if (candidate) {
    var voters = candidate.querySelectorAll('.voter');
    var meter = candidate.querySelector('.meter span');
    var count = candidate.querySelector('.candidate__count');
    var template = count ? count.getAttribute('data-template') : '';
    var timers = [];
    var running = false;
    function setCount(n) {
      voters.forEach(function (v, i) { v.classList.toggle('is-on', i < n); });
      if (meter) meter.style.width = (n / 3) * 100 + '%';
      if (count) count.textContent = template.replace('{count}', String(n));
      candidate.classList.toggle('is-done', n >= 3);
    }
    function play() {
      if (running) return;
      running = true;
      setCount(0);
      if (reduced) { setCount(3); return; }
      [1, 2, 3].forEach(function (n) {
        timers.push(setTimeout(function () { setCount(n); }, 700 + n * 900));
      });
      timers.push(setTimeout(function () { running = false; play(); }, 9000));
    }
    function stop() {
      timers.forEach(clearTimeout);
      timers = [];
      running = false;
    }
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        entries.forEach(function (e) { if (e.isIntersecting) play(); else stop(); });
      }, { threshold: 0.35 }).observe(candidate);
    } else {
      setCount(3);
    }
  }

  // Code Hunt tile: hidden digits flick on and off.
  var code = document.querySelector('.code');
  if (code && !reduced) {
    setInterval(function () { code.classList.toggle('is-reveal'); }, 2200);
  }
})();

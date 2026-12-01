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

  // Headline: words rise in one after another on load.
  var h1 = document.querySelector('.hero h1');
  if (h1 && !reduced) {
    var wi = 0;
    var wrapWords = function (node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (ch) {
        if (ch.nodeType === 1) { wrapWords(ch); return; }
        if (ch.nodeType !== 3) return;
        var frag = document.createDocumentFragment();
        ch.textContent.split(/(\s+)/).forEach(function (part) {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
          var outer = document.createElement('span');
          outer.className = 'w';
          var inner = document.createElement('span');
          inner.textContent = part;
          inner.style.animationDelay = (0.1 + wi * 0.08) + 's';
          wi += 1;
          outer.appendChild(inner);
          frag.appendChild(outer);
        });
        node.replaceChild(frag, ch);
      });
    };
    wrapWords(h1);
  }

  // Rotating word in the headline: a chaput can be a question, a wish, a joke...
  var em = h1 && h1.querySelector('em');
  if (em && data.words && data.words.length > 1 && !reduced) {
    // Keep the rotating word on one line with the word after it, so lines don't jump.
    var nw = document.createElement('span');
    nw.style.whiteSpace = 'nowrap';
    em.parentNode.insertBefore(nw, em);
    nw.appendChild(em);
    var sib = nw.nextSibling;
    if (sib && sib.nodeType === 3 && /^\s+$/.test(sib.textContent) && sib.nextSibling && sib.nextSibling.nodeType === 1) {
      var nextWord = sib.nextSibling;
      nw.appendChild(sib);
      nw.appendChild(nextWord);
    }
    var rot = document.createElement('span');
    rot.className = 'rot';
    var cur = document.createElement('span');
    cur.className = 'rot__w is-on';
    while (em.firstChild) cur.appendChild(em.firstChild);
    rot.appendChild(cur);
    em.appendChild(rot);
    var wIdx = 0;
    var swap = function () {
      wIdx = (wIdx + 1) % data.words.length;
      var nx = document.createElement('span');
      nx.className = 'rot__w';
      nx.textContent = data.words[wIdx];
      rot.appendChild(nx);
      rot.style.width = rot.offsetWidth + 'px';
      var target = nx.offsetWidth;
      requestAnimationFrame(function () {
        rot.style.width = 'calc(' + target + 'px + 0.08em)';
        cur.classList.remove('is-on');
        cur.classList.add('is-out');
        nx.classList.add('is-on');
        var old = cur;
        setTimeout(function () { if (old.parentNode) old.parentNode.removeChild(old); }, 800);
        cur = nx;
      });
      setTimeout(swap, wIdx === 0 ? 4200 : 1900);
    };
    setTimeout(swap, 3400);
  }

  // Download section: the app's splash tunnel plays in reverse while scrolling and
  // lands on the app icon (port of lib/core/ui/widgets/chaput_tunnel_splash.dart).
  var splash = document.getElementById('splash');
  if (splash) {
    var sc = splash.querySelector('canvas');
    var sx = sc.getContext && sc.getContext('2d');
    var PR = 545.38 / 852.246, AR = 380.114 / 852.246, CR = 181.794 / 852.246;
    var clamp = function (v) { return v < 0 ? 0 : v > 1 ? 1 : v; };
    var rr = function (cx, cy, e, r) {
      var x = cx - e / 2, y = cy - e / 2, k = Math.min(e * r, e / 2);
      sx.moveTo(x + k, y); sx.arcTo(x + e, y, x + e, y + e, k); sx.arcTo(x + e, y + e, x, y + e, k);
      sx.arcTo(x, y + e, x, y, k); sx.arcTo(x, y, x + e, y, k); sx.closePath();
    };
    var band = function (cx, cy, eo, ro, ei, ri, col) {
      sx.beginPath(); rr(cx, cy, eo, ro); rr(cx, cy, ei, ri); sx.fillStyle = col; sx.fill('evenodd');
    };
    var portal = function (cx, cy, e, op) {
      band(cx, cy, e * PR, 0.17, e * AR, 0.18, 'rgba(244,244,245,' + op + ')');
      band(cx, cy, e * AR, 0.18, e * CR, 0.19, 'rgba(247,220,16,' + op * 0.96 + ')');
    };
    var lastP = -1, W = 0, H = 0;
    var draw = function (p) {
      if (!sx) return;
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      var w = splash.clientWidth, h = splash.clientHeight;
      if (w !== W || h !== H) { W = w; H = h; sc.width = w * dpr; sc.height = h * dpr; }
      sx.setTransform(dpr, 0, 0, dpr, 0, 0);
      sx.clearRect(0, 0, w, h);
      var cx = w / 2, cy = h / 2, icon = 112;
      var e = 1 - Math.pow(1 - p, 3);
      var B = h + (icon - h) * e; // black tile shrinks to the icon
      sx.save();
      sx.shadowColor = 'rgba(0,0,0,' + 0.2 * e + ')'; sx.shadowBlur = 44; sx.shadowOffsetY = 18;
      sx.beginPath(); rr(cx, cy, B, 0.223); sx.fillStyle = '#000'; sx.fill();
      sx.restore();
      sx.save(); sx.beginPath(); rr(cx, cy, B, 0.223); sx.clip();
      var s = 1 - p; // splash progress runs backwards
      var travel = Math.pow(s, 4) * 8.9;
      var fadeTail = Math.pow(clamp((s - 0.9) / 0.1), 2);
      if (s <= 0.0001) { portal(cx, cy, icon, 1); }
      else {
        var reveal = 1 - Math.pow(1 - clamp(s / 0.08), 3);
        for (var i = 8; i >= 0; i -= 1) {
          var depth = i + 1 - travel;
          if (depth <= 0.09) continue;
          var ext = icon * Math.pow(1 / depth, 1.52);
          if (ext <= 0.5) continue;
          var op = clamp((1 / (depth + 0.32)) * 0.92 * (1 - fadeTail));
          if (i !== 0) op *= reveal;
          if (op > 0.002) portal(cx, cy, ext, op);
        }
        var late = Math.pow(clamp((s - 0.58) / 0.42), 3);
        if (late > 0) {
          var big = Math.max(w, h);
          var pe = icon * PR + (big * 2.4 - icon * PR) * late;
          var ae = icon * AR + (big * 2.05 - icon * AR) * late;
          var ce = icon * CR + (big * 2.1 - icon * CR) * late;
          var fo = Math.min(0.34, 0.34 * (1 - fadeTail));
          band(cx, cy, pe, 0.17, ae, 0.18, 'rgba(244,244,245,' + fo + ')');
          band(cx, cy, ae, 0.18, ce, 0.19, 'rgba(247,220,16,' + fo * 0.92 + ')');
        }
      }
      sx.restore();
    };
    var ticking = false;
    var update = function () {
      ticking = false;
      var r = splash.getBoundingClientRect();
      var vh = window.innerHeight;
      if (r.bottom < -200 || r.top > vh + 200) return;
      var p = reduced ? 1 : clamp((vh * 0.98 - r.top) / (vh * 0.6));
      if (Math.abs(p - lastP) < 0.002 && W === splash.clientWidth) return;
      lastP = p;
      splash.classList.toggle('is-done', p >= 0.995);
      draw(p);
    };
    var onSplashScroll = function () { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
    window.addEventListener('scroll', onSplashScroll, { passive: true });
    window.addEventListener('resize', function () { W = 0; onSplashScroll(); });
    update();
  }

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

// Friendship test (/arkadaslik-testi/ and /arkadaslik-testi/coz/).
// The whole test travels inside the link after "#", which browsers never send to a server. The API only
// collects the scores (name + picked options), so they reach the maker by themselves. When the API cannot
// be reached, the friend sends the score as a link instead; that link works without a server.
// The maker's tests, their keys and a copy of the scores live in this browser's localStorage.
(function () {
  'use strict';
  var root = document.getElementById('quiz');
  if (!root) return;
  var view = document.getElementById('qview');
  var html = document.documentElement;
  var PACKS = JSON.parse(document.getElementById('tool-data').textContent).packs;
  var MAKE = '/arkadaslik-testi/', SOLVE = '/arkadaslik-testi/coz/';
  var N = 10, MAX = { name: 20, q: 90, o: 40 };
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---------- small helpers ----------
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }
  function clean(s, max) { return String(s || '').replace(/[\u0000-\u001f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max); }
  function uid() { return Math.random().toString(36).slice(2, 8) + Date.now().toString(36).slice(-3); }
  function packOf(id) { return PACKS.filter(function (p) { return p.id === id; })[0]; }
  var memory = {};
  function load(key, fallback) { try { var v = JSON.parse(localStorage.getItem(key)); return v || fallback; } catch (_) { return memory[key] || fallback; } }
  function save(key, value) { memory[key] = value; try { localStorage.setItem(key, JSON.stringify(value)); } catch (_) {} }

  // Turkish case endings after a name: Ayşe'yi, Zeynep'e, Can'ın.
  function name(n, form) {
    var v = n.toLocaleLowerCase('tr').match(/[aeıioöuü]/g);
    if (!v || !/[a-zçğıöşüâîû]$/i.test(n)) return n;
    var last = v[v.length - 1], open = /[aeıioöuü]$/i.test(n.toLocaleLowerCase('tr'));
    var narrow = { a: 'ı', ı: 'ı', e: 'i', i: 'i', o: 'u', u: 'u', ö: 'ü', ü: 'ü' }[last];
    var wide = /[aıou]/.test(last) ? 'a' : 'e';
    return n + '’' + { acc: (open ? 'y' : '') + narrow, dat: (open ? 'y' : '') + wide, gen: (open ? 'n' : '') + narrow + 'n' }[form];
  }

  // ---------- the API ----------
  var host = location.hostname;
  var API = (/^(www\.)?chaput\.app$/.test(host) ? 'https://api.chaput.app' : /^(www\.)?test\.chaput\.app$/.test(host) ? 'https://test-api.chaput.app' : 'http://127.0.0.1:5555') + '/public/friend-quiz';
  function api(method, path, o) { // resolves to { status, data }; status 0 means the API could not be reached
    var stop = new AbortController(), timer = setTimeout(function () { stop.abort(); }, 6000), headers = {};
    if (o && o.body) headers['Content-Type'] = 'application/json';
    if (o && o.key) headers['X-Quiz-Key'] = o.key;
    return fetch(API + path, { method: method, headers: headers, body: o && o.body ? JSON.stringify(o.body) : undefined, credentials: 'omit', signal: stop.signal })
      .then(function (r) { return r.json().then(function (d) { return { status: r.status, data: d }; }); })
      .catch(function () { return { status: 0, data: {} }; })
      .then(function (out) { clearTimeout(timer); return out; });
  }

  // ---------- the link ----------
  function sum(s) { var h = 7; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return ('000' + h.toString(36)).slice(-4); }
  function pack(value) {
    var bytes = new TextEncoder().encode(JSON.stringify(value)), s = '';
    for (var i = 0; i < bytes.length; i++) s += String.fromCharCode(bytes[i] ^ 90); // keeps answers from being read at a glance
    s = btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    return sum(s) + s;
  }
  function unpack(text) {
    try {
      var body = text.slice(4);
      if (text.length > 12000 || sum(body) !== text.slice(0, 4)) return null;
      var s = atob(body.replace(/-/g, '+').replace(/_/g, '/')), bytes = new Uint8Array(s.length);
      for (var i = 0; i < s.length; i++) bytes[i] = s.charCodeAt(i) ^ 90;
      return JSON.parse(new TextDecoder().decode(bytes));
    } catch (_) { return null; }
  }
  // A test in the link: [1, id, name, packId, items, 1 when the API collects its scores]. An item is "k32" (pack k, question 3, answer 2) or [question, [4 answers], answer].
  function readItem(it) {
    if (typeof it === 'string') {
      var p = packOf(it[0]), q = p && p.q[Number(it.slice(1, -1))], a = Number(it.slice(-1));
      return q && a >= 0 && a < 4 ? { key: it.slice(0, -1), q: q[0], o: q[1], a: a } : null;
    }
    if (!Array.isArray(it) || !Array.isArray(it[1]) || it[1].length !== 4 || !(it[2] >= 0 && it[2] < 4)) return null;
    var own = { q: clean(it[0], MAX.q), o: it[1].map(function (o) { return clean(o, MAX.o); }), a: it[2] | 0 };
    return own.q && own.o.every(Boolean) ? own : null;
  }
  function readTest(raw) {
    if (!Array.isArray(raw) || raw[0] !== 1 || !/^[a-z0-9]{4,12}$/.test(raw[1]) || !Array.isArray(raw[4]) || raw[4].length !== N) return null;
    var items = raw[4].map(readItem), who = clean(raw[2], MAX.name);
    return who && items.every(Boolean) ? { raw: raw, id: raw[1], name: who, items: items, online: raw[5] === 1 && /^[0-9a-f]{12}$/.test(raw[1]) } : null;
  }
  function readScore(raw) {
    if (!Array.isArray(raw) || raw[0] !== 1) return null;
    var test = readTest(raw[1]), who = clean(raw[3], MAX.name);
    return test && who && /^[a-z0-9]{4,12}$/.test(raw[2]) && /^[0-3]{10}$/.test(raw[4]) ? { test: test, res: { r: raw[2], n: who, p: raw[4] } } : null;
  }
  function points(test, picks) { return test.items.filter(function (it, i) { return it.a === Number(picks[i]); }).length; }
  function testUrl(test) { return location.origin + SOLVE + '#t.' + pack(test.raw); }
  function scoreUrl(test, res) { return location.origin + MAKE + '#s.' + pack([1, test.raw, res.r, res.n, res.p]); }

  // ---------- tests made on this phone ----------
  function mine() { return load('chaput_quiz_mine', []); }
  function entry(id) { return mine().filter(function (e) { return e.t[1] === id; })[0]; }
  function keep(raw, key) { if (!entry(raw[1])) save('chaput_quiz_mine', [{ t: raw, k: key, s: [] }].concat(mine()).slice(0, 12)); }
  function addScore(id, res) {
    var all = mine(), e = all.filter(function (x) { return x.t[1] === id; })[0];
    if (!e || e.s.some(function (x) { return x.r === res.r; })) return;
    e.s.push(res); save('chaput_quiz_mine', all);
  }

  function forget(id) { save('chaput_quiz_mine', mine().filter(function (e) { return e.t[1] !== id; })); }
  /** Fetches new scores of a test made here. Calls back with the id of the newest one, or nothing. */
  function sync(test, done) {
    var e = entry(test.id);
    if (!e || !e.k) return done();
    api('GET', '/' + test.id + '/scores', { key: e.k }).then(function (out) {
      var known = ((entry(test.id) || {}).s || []).map(function (x) { return x.r; }), newest;
      (out.status === 200 && Array.isArray(out.data.scores) ? out.data.scores : []).forEach(function (x) {
        var who = clean(x.name, MAX.name);
        if (!who || !/^[0-3]{10}$/.test(x.picks) || known.indexOf(x.attempt) >= 0) return;
        addScore(test.id, { r: x.attempt, n: who, p: x.picks }); newest = x.attempt;
      });
      done(newest);
    });
  }

  // ---------- screen changes ----------
  var screen = 0; // changes with every screen, so late answers from the API know they are stale
  function show(markup, mode) {
    screen++;
    html.classList.add('quiz-on');
    html.classList.toggle('quiz-play', mode === 'play');
    view.innerHTML = markup;
    if (mode !== 'keep') scrollTo(0, 0);
    var h = view.querySelector('h2');
    if (h && mode !== 'keep') { h.tabIndex = -1; h.focus({ preventScroll: true }); }
  }
  function enter() { if (!history.state || !history.state.quiz) history.pushState({ quiz: 1 }, '', location.pathname); }
  function home(synced) {
    if (synced !== true) screen++;
    html.classList.remove('quiz-on', 'quiz-play');
    view.innerHTML = '';
    var last = mine()[0], t = last && readTest(last.t), box = document.getElementById('qmine');
    if (!box) return;
    box.hidden = !t && !draft;
    if (draft) { // left with the back button in the middle of a test
      box.innerHTML = '<p><b>Yarım kalan testin var</b><span>' + (draft.at + 1) + '. soruda kaldın</span></p><button type="button" class="qbtn qbtn--line">Devam et</button>';
      box.querySelector('button').onclick = function () { enter(); make(draft.at); };
    } else if (t) {
      box.innerHTML = '<p><b>' + esc(name(t.name, 'gen')) + ' testi hazır</b><span>' + (last.s.length ? last.s.length + ' kişi çözdü' : 'Henüz skor gelmedi') + '</span></p><button type="button" class="qbtn qbtn--line">Testi ve skorları aç</button>';
      box.querySelector('button').onclick = function () { enter(); board(t); };
      var at = screen;
      if (synced !== true) sync(t, function (fresh) { if (fresh && at === screen) home(true); });
    }
  }
  function on(sel, fn) { var el = view.querySelector(sel); if (el) el.addEventListener('click', function () { fn(el); }); }
  function said(btn, text) { var old = btn.textContent; btn.textContent = text; setTimeout(function () { btn.textContent = old; }, 1800); }
  function copy(btn, url) {
    var ask = function () { prompt('Linki kopyala', url); };
    if (navigator.clipboard) navigator.clipboard.writeText(url).then(function () { said(btn, 'Link kopyalandı'); }, ask); else ask();
  }
  function head(i, back) {
    return '<div class="qbar"><button type="button" class="qback"' + (back ? '' : ' hidden') + '>Önceki soru</button><p>Soru <b>' + (i + 1) + '</b> / ' + N + '</p></div>' +
      '<div class="qprog" role="progressbar" aria-label="Kaçıncı soru" aria-valuemin="1" aria-valuemax="' + N + '" aria-valuenow="' + (i + 1) + '"><i style="width:' + ((i + 1) / N * 100) + '%"></i></div>';
  }
  function wa(text, label) { return '<a class="qbtn qbtn--main" href="https://wa.me/?text=' + encodeURIComponent(text) + '" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15L2 22l5.200-1.400A10 10 0 1 0 12 2m0 18.200a8.200 8.200 0 0 1-4.200-1.200l-.3-.2-3.100.8.8-3-.2-.3A8.200 8.200 0 1 1 12 20.200m4.500-6.100c-.2-.1-1.500-.7-1.700-.8s-.4-.1-.6.1-.6.8-.8 1-.3.2-.5.1a6.700 6.700 0 0 1-3.300-2.900c-.3-.4.2-.4.7-1.300.1-.2 0-.3 0-.4l-.8-1.800c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 2.900 2.900 0 0 0-.9 2.200 5 5 0 0 0 1.100 2.700 11.500 11.500 0 0 0 4.400 3.900c1.600.7 2.300.8 3.100.6a2.600 2.600 0 0 0 1.700-1.200 2.100 2.100 0 0 0 .1-1.200c0-.1-.2-.2-.5-.3"/></svg>' + esc(label) + '</a>'; }
  function app(who) {
    return '<aside class="qapp"><img src="/assets/images/appicon.png" alt="" width="52" height="52"><div><h3>' + esc(who) + ' Chaput’tan da yaz</h3><p>Ücretsiz uygulama. Arkadaşının ağacına tek cümle yazıp bağlarsın, cevabı aynı dalda gelir.</p></div><a class="qbtn qbtn--dark" href="#chaput-cta" data-store-now>Uygulamayı indir</a></aside>';
  }

  // ---------- making a test ----------
  var draft = null;
  function start(who, packId) {
    var p = packOf(packId) || PACKS[0];
    draft = { name: who, pack: p.id, items: p.q.slice(0, N).map(function (q, i) { return { key: p.id + i, q: q[0], o: q[1], a: -1 }; }) };
    enter(); make(0);
  }
  function make(i) {
    var it = draft.items[i];
    draft.at = i;
    if (i === N - 1 && !draft.quiz) { // ask for an id early, so the last tap does not wait
      var d = draft;
      d.quiz = api('POST', '').then(function (out) { if (out.status !== 201) d.quiz = null; return out.status === 201 ? out.data : null; });
    }
    show(head(i, i > 0) + '<h2 class="qq">' + esc(it.q) + '</h2><p class="qhint">Senin için doğru olana dokun.</p>' + options(it, it.a) +
      '<div class="qtools"><button type="button" class="qlink" data-swap>Başka soru getir</button><button type="button" class="qlink" data-edit>Soruyu kendim yazayım</button></div>', 'play');
    on('.qback', function () { make(i - 1); });
    on('[data-swap]', function () { swap(i); });
    on('[data-edit]', function () { edit(i); });
    pickable(function (n, btn) {
      it.a = n;
      view.querySelectorAll('.qopt').forEach(function (b) { b.classList.toggle('is-picked', b === btn); });
      setTimeout(function () { if (!btn.isConnected) return; if (i + 1 < N) make(i + 1); else finish(); }, calm ? 120 : 300);
    });
  }
  function options(it, picked) {
    return '<div class="qopts">' + it.o.map(function (o, n) { return '<button type="button" class="qopt' + (n === picked ? ' is-picked' : '') + '" data-n="' + n + '"><span>' + 'ABCD'[n] + '</span><b>' + esc(o) + '</b></button>'; }).join('') + '</div>';
  }
  function pickable(fn) {
    var done = false;
    view.querySelectorAll('.qopt').forEach(function (b) { b.addEventListener('click', function () { if (done) return; done = true; if (navigator.vibrate) navigator.vibrate(10); fn(Number(b.dataset.n), b); }); });
  }
  function swap(i) {
    var used = draft.items.map(function (x) { return x.key; }).concat(draft.seen || []), pool = [];
    PACKS.forEach(function (p) {
      if (p.id === 's' && draft.pack !== 's' || p.id === 'g' && draft.pack !== 'g') return; // these only make sense for a partner or a sibling
      p.q.forEach(function (q, n) { if (used.indexOf(p.id + n) < 0) pool.push({ key: p.id + n, q: q[0], o: q[1], a: -1 }); });
    });
    if (!pool.length) { draft.seen = []; return edit(i); }
    draft.seen = (draft.seen || []).concat(draft.items[i].key || []);
    draft.items[i] = pool[Math.floor(Math.random() * pool.length)];
    make(i);
  }
  function edit(i) {
    var it = draft.items[i];
    show(head(i, false) + '<h2 class="qq">Kendi sorunu yaz</h2><form class="qedit"><label>Soru<input name="q" maxlength="' + MAX.q + '" value="' + esc(it.q) + '" required></label>' +
      it.o.map(function (o, n) { return '<label>' + 'ABCD'[n] + ' şıkkı<input name="o' + n + '" maxlength="' + MAX.o + '" value="' + esc(o) + '" required></label>'; }).join('') +
      '<p class="qerr" role="alert"></p><button class="qbtn qbtn--main">Kaydet</button><button type="button" class="qbtn qbtn--line" data-cancel>Vazgeç</button></form>', 'play');
    on('[data-cancel]', function () { make(i); });
    view.querySelector('form').addEventListener('submit', function (e) {
      e.preventDefault();
      var f = e.target, o = [0, 1, 2, 3].map(function (n) { return clean(f['o' + n].value, MAX.o); }), q = clean(f.q.value, MAX.q);
      if (!q || !o.every(Boolean)) { view.querySelector('.qerr').textContent = 'Soruyu ve dört şıkkı da doldur.'; return; }
      if (o.some(function (x, n) { return o.indexOf(x) !== n; })) { view.querySelector('.qerr').textContent = 'İki şık aynı olmasın.'; return; }
      if (q !== it.q || o.join('|') !== it.o.join('|')) draft.items[i] = { q: q, o: o, a: -1 };
      make(i);
    });
  }
  function finish() {
    var d = draft;
    Promise.race([d.quiz, new Promise(function (r) { setTimeout(r, 3000); })]).then(function (quiz) {
      if (draft !== d) return;
      var raw = [1, quiz ? quiz.id : uid(), d.name, d.pack, d.items.map(function (it) { return it.key ? it.key + it.a : [it.q, it.o, it.a]; })];
      if (quiz) raw.push(1);
      keep(raw, quiz && quiz.owner_key); draft = null;
      if (html.classList.contains('quiz-play')) board(readTest(raw), null, true); else home();
    });
  }

  // ---------- the maker's page: send the link, see the scores ----------
  function board(test, fresh, first, mode) {
    var e = entry(test.id) || { s: [] }, url = testUrl(test);
    var text = 'Beni ne kadar tanıyorsun? 10 soruluk testimi çöz: ' + url;
    var rows = e.s.map(function (r) { return { r: r, n: points(test, r.p) }; }).sort(function (a, b) { return b.n - a.n; });
    var latest = fresh && rows.filter(function (x) { return x.r.r === fresh; })[0];
    show((latest ? '<h2>' + esc(latest.r.n) + ' 10 sorudan ' + latest.n + ' bildi</h2><p class="qlead">Skoru tablona eklendi.</p>'
      : first ? '<h2>Testin hazır, ' + esc(test.name) + '!</h2><p class="qlead">Şimdi linki arkadaşlarına gönder. ' + (e.k ? 'Çözdükçe skorları burada görünür.' : 'Bakalım seni en iyi kim tanıyor?') + '</p>'
        : '<h2>' + esc(name(test.name, 'gen')) + ' testi</h2><p class="qlead">Linki gönder, skorları burada gör.</p>') +
      '<div class="qcols' + (rows.length ? ' qhas-new' : '') + '"><section class="qcard qscores"><h3>Puan tablosu</h3>' + (rows.length
        ? '<ol>' + rows.map(function (x) {
          return '<li' + (latest === x ? ' class="is-new"' : '') + '><details><summary><b>' + esc(x.r.n) + '</b><span class="qmeter"><i style="width:' + x.n * 10 + '%"></i></span><em>' + x.n + ' / 10</em></summary>' + answers(test, x.r) + '</details></li>';
        }).join('') + '</ol><p class="qnote">Hangi soruda yanıldığını görmek için isme dokun.</p>'
        : '<p class="qnote">Henüz kimse yok. ' + (e.k ? 'Arkadaşın testi bitirince skoru burada kendiliğinden görünür.</p>' : 'Arkadaşın testi bitirince skorunu sana WhatsApp’tan yollar. Mesajdaki linke dokununca burada görünür.</p>')) + '</section>' +
      '<section class="qcard qsend"><h3>Testi gönder</h3>' + wa(text, 'WhatsApp’tan gönder') +
      '<button type="button" class="qbtn qbtn--line" data-copy>Linki kopyala</button>' +
      '<button type="button" class="qbtn qbtn--line" data-story>Instagram hikayende paylaş</button>' +
      (navigator.share ? '<button type="button" class="qbtn qbtn--line" data-more>Başka uygulamayla gönder</button>' : '') +
      '<button type="button" class="qbtn qbtn--line" data-here>Bu telefonda çözdür</button></section></div>' +
      app('Arkadaşlarına') + '<p class="qnote qnote--page">Skorlarını sadece bu tarayıcıda açabilirsin.' + (e.k ? ' Teste 90 gün boyunca yeni skor gelmezse sunucudan silinir.' : '') + '</p><div class="qtools"><button type="button" class="qlink" data-new>Yeni test hazırla</button><button type="button" class="qlink qlink--no" data-del>Bu testi sil</button></div>', mode);
    if (e.k) watch(test);
    on('[data-copy]', function (b) { copy(b, url); });
    on('[data-more]', function () { navigator.share({ text: 'Beni ne kadar tanıyorsun? 10 soruluk testimi çöz:', url: url }).catch(function () {}); });
    on('[data-here]', function () { hello(test, true); });
    on('[data-del]', function (b) {
      if (!confirm('Test ve bütün skorlar silinsin mi? Bu geri alınamaz.')) return;
      var gone = function () { forget(test.id); location.replace(MAKE); };
      if (!e.k) return gone();
      b.disabled = true;
      api('DELETE', '/' + test.id, { key: e.k }).then(function (out) {
        if (out.status === 200 || out.status === 404) return gone();
        b.disabled = false; said(b, 'Silinemedi, tekrar dene');
      });
    });
    on('[data-new]', function () { history.replaceState({}, '', MAKE); home(); scrollTo(0, 0); var f = document.querySelector('#qstart input'); if (f) f.focus(); else location.href = MAKE; });
    on('[data-story]', function () { story({ big: ['Beni', 'ne kadar', 'tanıyorsun?'], sub: '10 soruluk testimi çöz', item: test.items[1] }, url, function () { board(test); }); });
  }
  /** Looks for new scores while the table is open: now, every 20 seconds, and when the tab is shown again. */
  function watch(test) {
    var at = screen, since = Date.now(), timer, waiting;
    function look() {
      clearTimeout(timer);
      if (at !== screen) return document.removeEventListener('visibilitychange', look);
      if (document.hidden) return;
      sync(test, function (fresh) {
        if (at !== screen) return;
        waiting = fresh || waiting;
        // Do not close someone's answers while they are being read.
        if (waiting && !view.querySelector('.qscores details[open]')) { document.removeEventListener('visibilitychange', look); return board(test, waiting, false, 'keep'); }
        if (Date.now() - since < 20 * 60 * 1000) timer = setTimeout(look, 20000);
      });
    }
    document.addEventListener('visibilitychange', look);
    look();
  }
  function answers(test, r) {
    return '<ul class="qans">' + test.items.map(function (it, i) {
      var p = Number(r.p[i]), ok = p === it.a;
      return '<li class="' + (ok ? 'ok' : 'no') + '"><p>' + esc(it.q) + '</p><p><b>' + (ok ? 'Doğru: ' : 'Yanlış: ') + '</b>' + esc(it.o[p]) + (ok ? '' : '<br><b>Doğrusu: </b>' + esc(it.o[it.a])) + '</p></li>';
    }).join('') + '</ul>';
  }

  // ---------- solving a friend's test ----------
  function hello(test, here) {
    var done = !here && load('chaput_quiz_done', {})[test.id];
    if (done) return result(test, done, false);
    if (!here && entry(test.id)) {
      show('<div class="qnarrow"><h2>Bu senin testin</h2><p class="qlead">Arkadaşların bu linke dokununca testi çözebilir.</p><button type="button" class="qbtn qbtn--main" data-b>Puan tablomu aç</button><button type="button" class="qbtn qbtn--line" data-h>Bu telefonda arkadaşıma çözdür</button></div>');
      on('[data-b]', function () { board(test); }); on('[data-h]', function () { hello(test, true); });
      return;
    }
    show('<div class="qnarrow"><h2>' + esc(name(test.name, 'acc')) + ' ne\u00a0kadar tanıyorsun?</h2><p class="qlead">10 soru var. Her soruda ' + esc(name(test.name, 'gen')) + ' hangi cevabı seçtiğini bul.' + (test.online && !here ? ' Bitince adın, cevapların ve skorun ' + esc(name(test.name, 'dat')) + ' gider.' : '') + '</p>' +
      '<form class="qcard qname"><label for="who">Senin adın</label><input id="who" name="who" maxlength="' + MAX.name + '" autocomplete="given-name" enterkeyhint="go" placeholder="Adını yaz"><p class="qerr" role="alert"></p><button class="qbtn qbtn--main">Teste başla</button></form></div>');
    view.querySelector('form').addEventListener('submit', function (e) {
      e.preventDefault();
      var who = clean(e.target.who.value, MAX.name);
      if (!who) { view.querySelector('.qerr').textContent = 'Önce adını yaz.'; e.target.who.focus(); return; }
      play(test, who, '', here);
    });
  }
  function play(test, who, picks, here) {
    var i = picks.length, it = test.items[i];
    show(head(i, false) + '<p class="qwho">' + esc(test.name) + ' soruyor</p><h2 class="qq">' + esc(it.q) + '</h2>' + options(it, -1) + '<div class="qfeed" role="status"></div>', 'play');
    pickable(function (n, btn) {
      var ok = n === it.a;
      view.querySelectorAll('.qopt').forEach(function (b) {
        var m = Number(b.dataset.n);
        b.disabled = true;
        b.classList.add(m === it.a ? 'is-right' : b === btn ? 'is-wrong' : 'is-off');
      });
      var all = picks + n, left = i + 1 < N;
      view.querySelector('.qfeed').innerHTML = '<p class="' + (ok ? 'ok' : 'no') + '"><b>' + (ok ? 'Doğru!' : 'Yanlış.') + '</b> ' + (ok ? 'Şu ana kadar ' + points(test, all) + ' doğru.' : 'Doğrusu: ' + esc(it.o[it.a])) + '</p><button type="button" class="qbtn qbtn--main">' + (left ? 'Sıradaki soru' : 'Sonucumu gör') + '</button>';
      var next = view.querySelector('.qfeed button');
      next.focus({ preventScroll: true });
      next.scrollIntoView({ block: 'nearest', behavior: calm ? 'auto' : 'smooth' });
      next.onclick = function () {
        if (left) return play(test, who, all, here);
        var res = { r: uid(), n: who, p: all };
        if (here) addScore(test.id, res); else { var d = load('chaput_quiz_done', {}); d[test.id] = res; save('chaput_quiz_done', d); }
        result(test, res, here);
      };
    });
  }
  function result(test, res, here, mode) {
    var online = test.online && !here, state = online ? res.sent ? 'sent' : mode === 'failed' ? 'failed' : 'sending' : '';
    var n = points(test, res.p), url = scoreUrl(test, res);
    var say = n === N ? 'Hepsini bildin! ' + name(test.name, 'acc') + ' kendisi kadar tanıyorsun.'
      : n >= 7 ? name(test.name, 'acc') + ' gerçekten iyi tanıyorsun.'
        : n >= 4 ? 'Fena değil. Ama bilmediğin birkaç şey varmış.' : 'Birlikte bir kahve içip biraz konuşmanız lazım.';
    show('<div class="qnarrow"><p class="qwho">' + esc(res.n) + ', sonucun:</p><h2 class="qscore"><b>' + n + '</b> / 10</h2><p class="qlead">' + esc(say) + '</p>' +
      (here ? '<button type="button" class="qbtn qbtn--main" data-b>Puan tablosunu gör</button>'
        : (state === 'sending' ? '<p class="qsent" role="status">Skorun ' + esc(name(test.name, 'dat')) + ' gönderiliyor…</p>'
          : state === 'sent' ? '<p class="qsent qsent--ok" role="status">Skorun ' + esc(name(test.name, 'dat')) + ' gitti.</p><a class="qbtn qbtn--main" href="' + MAKE + '">Şimdi kendi testimi hazırla</a>'
            : (state ? '<p class="qsent" role="status">Skorun kendiliğinden gönderilemedi. WhatsApp’tan yollayabilirsin.</p>' : '') +
              wa(name(test.name, 'gen') + ' testinde 10 sorudan ' + n + ' bildim! Skorumu tabloya eklemek için linke dokun: ' + url, 'Skorumu ' + name(test.name, 'dat') + ' gönder') +
              '<button type="button" class="qbtn qbtn--line" data-copy>Skor linkini kopyala</button>') +
        '<button type="button" class="qbtn qbtn--line" data-story>Instagram hikayende paylaş</button>') +
      '<details class="qcard qmyans"><summary>Cevaplarıma bak</summary>' + answers(test, res) + '</details>' +
      (here || state === 'sent' ? '' : '<section class="qcard qturn"><h3>Peki seni kim tanıyor?</h3><p>Kendi testini bir dakikada hazırla, ' + esc(name(test.name, 'dat')) + ' gönder.</p><a class="qbtn qbtn--dark" href="' + MAKE + '">Kendi testimi hazırla</a></section>') + app(name(test.name, 'dat')) + '</div>', mode && 'keep');
    if (state === 'sending') {
      var at = screen;
      api('POST', '/' + test.id + '/scores', { body: { attempt: res.r, name: res.n, picks: res.p } }).then(function (out) {
        if (out.status === 200) { res.sent = 1; var d = load('chaput_quiz_done', {}); d[test.id] = res; save('chaput_quiz_done', d); }
        if (at === screen) result(test, res, here, out.status === 200 ? 'done' : 'failed');
      });
    }
    on('[data-b]', function () { board(test, res.r); });
    on('[data-copy]', function (b) { copy(b, url); });
    on('[data-story]', function () { story({ big: [name(test.name, 'acc'), 'ne kadar', 'tanıyorum?'], score: n, sub: 'Sen kaç bilirsin?' }, testUrl(test), function () { result(test, res, here, mode); }); });
  }

  // ---------- a score link was opened ----------
  function received(s) {
    if (entry(s.test.id)) { addScore(s.test.id, s.res); return board(s.test, s.res.r); }
    var n = points(s.test, s.res.p);
    show('<div class="qnarrow"><h2>' + esc(s.res.n) + ', ' + esc(name(s.test.name, 'gen')) + ' testinde 10 sorudan ' + n + ' bildi</h2>' +
      '<button type="button" class="qbtn qbtn--main" data-go>Ben de çözeyim</button><button type="button" class="qbtn qbtn--line" data-own>Ben ' + esc(s.test.name) + ', skoru tabloma ekle</button></div>');
    on('[data-go]', function () { hello(s.test); });
    on('[data-own]', function () { keep(s.test.raw); addScore(s.test.id, s.res); board(s.test, s.res.r); });
  }
  function broken() {
    show('<div class="qnarrow"><h2>Bu link eksik görünüyor</h2><p class="qlead">Kopyalanırken bir kısmı silinmiş olabilir. Arkadaşından linki tekrar göndermesini iste.</p><a class="qbtn qbtn--main" href="' + MAKE + '">Kendi testimi hazırla</a></div>');
  }

  // ---------- story picture (1080 × 1920) ----------
  function story(o, url, back) {
    show('<div class="qnarrow"><h2>Hikayende paylaş</h2><div class="qstory"><canvas width="1080" height="1920" role="img" aria-label="Hikaye görseli"></canvas></div>' +
      '<ol class="qsteps"><li><button type="button" class="qbtn qbtn--main" data-copy>Linki kopyala</button></li><li><button type="button" class="qbtn qbtn--main" data-img disabled>Görseli paylaş</button></li></ol>' +
      '<p class="qnote">Instagram’da görseli hikayene ekle. Çıkartmalardan “Bağlantı”yı seçip linki yapıştır.</p><button type="button" class="qlink" data-back>Geri dön</button></div>');
    on('[data-back]', back);
    on('[data-copy]', function (b) { copy(b, url); });
    var canvas = view.querySelector('canvas'), btn = view.querySelector('[data-img]');
    var fonts = document.fonts ? Promise.all(['300 100px Qanelas', '500 50px Qanelas', '700 50px Qanelas'].map(function (f) { return document.fonts.load(f, 'ığşç'); })).catch(function () {}) : Promise.resolve();
    fonts.then(function () {
      draw(canvas, o);
      canvas.toBlob(function (blob) {
        if (!blob) return;
        var file = new File([blob], 'chaput-arkadaslik-testi.png', { type: 'image/png' });
        var can = navigator.canShare && navigator.canShare({ files: [file] });
        if (!can) btn.textContent = 'Görseli indir';
        btn.disabled = false;
        btn.addEventListener('click', function () {
          if (can) return navigator.share({ files: [file] }).catch(function () {});
          var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = file.name; a.click();
          setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000);
        });
      }, 'image/png');
    });
  }
  function draw(canvas, o) {
    var c = canvas.getContext('2d'), W = 1080;
    function font(w, s) { c.font = w + ' ' + s + 'px Qanelas, -apple-system, Roboto, sans-serif'; }
    function fit(text, w, size, max) { do { font(w, size); size -= 4; } while (c.measureText(text).width > max && size > 24); }
    function box(x, y, w, h, r, fill) { c.fillStyle = fill; c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.fill(); }
    c.fillStyle = '#2350b0'; c.fillRect(0, 0, W, 1920);
    c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.fillStyle = '#fff';
    o.big.forEach(function (line, i) { fit(line, 500, 148, 900); c.fillText(line, 90, 410 + i * 150); });
    if (o.item) {
      box(90, 800, 900, 610, 44, '#fff');
      c.fillStyle = '#161412'; fit(o.item.q, 500, 50, 800); c.fillText(o.item.q, 140, 895);
      o.item.o.forEach(function (t, i) { box(140, 940 + i * 108, 800, 90, 22, '#e6edf9'); c.fillStyle = '#161412'; fit(t, 400, 40, 740); c.fillText(t, 172, 998 + i * 108); });
    } else {
      box(90, 800, 900, 520, 44, '#fff');
      c.fillStyle = '#2350b0'; c.textAlign = 'center'; font(700, 270); c.fillText(o.score + ' / 10', 540, 1155); c.textAlign = 'left';
    }
    c.fillStyle = '#fff'; fit(o.sub, 700, 64, 900); c.fillText(o.sub, 90, 1505);
    c.fillStyle = 'rgba(255,255,255,.8)'; font(400, 38); c.fillText('chaput.app/arkadaslik-testi', 90, 1565);
  }

  // ---------- start ----------
  function route() {
    var h = location.hash, m = h.match(/^#([ts])\.([\w-]+)/);
    if (m) {
      var data = unpack(m[2]), got = data && (m[1] === 't' ? readTest(data) : readScore(data));
      return got ? (m[1] === 't' ? hello(got) : received(got)) : broken();
    }
    if (location.pathname.indexOf(SOLVE) === 0) { html.classList.remove('quiz-on', 'quiz-play'); view.innerHTML = ''; return; }
    var p = h.match(/^#test-([a-z])$/), radio = p && document.querySelector('#qstart input[value="' + p[1] + '"]');
    if (radio) radio.checked = true;
    home();
  }
  var form = document.getElementById('qstart');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var who = clean(form.who.value, MAX.name), err = form.querySelector('.qerr');
      err.textContent = who ? '' : 'Önce adını yaz.';
      if (!who) return form.who.focus();
      start(who, form.test.value);
    });
    form.querySelector('button').disabled = false;
  }
  addEventListener('popstate', route);
  addEventListener('hashchange', route);
  route();
})();

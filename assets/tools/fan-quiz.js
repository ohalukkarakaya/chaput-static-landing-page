// "Which member are you?" tests (/hangi-manifest-kizisin/ and the others).
// Everything happens in this page. A shared link carries only the friend's result after "#", which
// browsers never send to a server; ?utm_source=test-paylasim lets the visit count show shared links.
(function () {
  'use strict';
  var box = document.getElementById('fquiz');
  if (!box) return;
  var D = JSON.parse(document.getElementById('tool-data').textContent);
  var answers = [], locked = false;
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }
  function on(sel, fn) { var el = box.querySelector(sel); if (el) el.addEventListener('click', function () { fn(el); }); }
  function render(markup, still) {
    box.classList.remove('is-next');
    if (!still) { void box.offsetWidth; box.classList.add('is-next'); }
    box.innerHTML = markup;
  }
  function focusTitle() { var h = box.querySelector('h2'); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); } }
  function toTop() { if (box.getBoundingClientRect().top < 0) box.scrollIntoView({ block: 'start', behavior: calm ? 'auto' : 'smooth' }); }

  // First key 2 points, second key 1. A tie goes to the member picked most recently.
  function result(list) {
    var score = {}, last = {}, total = 0;
    D.members.forEach(function (m) { score[m.key] = 0; last[m.key] = -1; });
    list.forEach(function (pick, i) {
      D.q[i][1][pick][1].split('').forEach(function (k, place) { score[k] += 2 - place; total += 2 - place; last[k] = Math.max(last[k], i + (place ? 0 : .5)); });
    });
    var order = D.members.slice().sort(function (a, b) { return score[b.key] - score[a.key] || last[b.key] - last[a.key]; });
    return order.map(function (m) { return { m: m, pct: Math.round(score[m.key] / total * 100) }; });
  }

  function question(moved) {
    var i = answers.length, q = D.q[i];
    locked = false;
    render('<div class="qbar">' + (i ? '<button type="button" class="qback">Önceki soru</button>' : '') + '<p>Soru <b>' + (i + 1) + '</b> / ' + D.q.length + '</p></div>' +
      '<div class="qprog"><i style="width:' + (i / D.q.length * 100) + '%"></i></div>' +
      '<h2 class="qq">' + esc(q[0]) + '</h2><div class="qopts">' + q[1].map(function (o, n) {
        return '<button type="button" class="qopt" data-n="' + n + '"><span>' + 'ABCD'[n] + '</span><b>' + esc(o[0]) + '</b></button>';
      }).join('') + '</div>', !moved);
    on('.qback', function () { if (locked) return; answers.pop(); question(true); });
    box.querySelectorAll('.qopt').forEach(function (b) {
      b.addEventListener('click', function () {
        if (locked) return;
        locked = true;
        b.classList.add('is-picked');
        setTimeout(function () { answers.push(Number(b.dataset.n)); if (answers.length === D.q.length) finish(); else question(true); }, calm ? 0 : 180);
      });
    });
    if (moved) { focusTitle(); toTop(); }
  }

  function finish() {
    var r = result(answers), me = r[0].m, near = r[1].m;
    var url = 'https://chaput.app' + D.path + '?utm_source=test-paylasim#' + me.id;
    var text = D.short.replace('?', '') + ' testinde ' + me.name + ' çıktım. Sen kim çıkacaksın?';
    render('<div class="fres' + (me.dark ? ' is-dark' : '') + '" style="--m:' + me.color + '"><p>Senin sonucun</p><h2>' + esc(me.name) + '</h2><p class="ftitle">' + esc(me.title) + '</p><p>' + esc(me.text) + '</p></div>' +
      '<ul class="fbars" aria-label="Cevaplarının üyelere dağılımı">' + r.map(function (x) { return '<li style="--m:' + x.m.color + '"><b>' + esc(x.m.name) + '</b><span><i style="width:' + x.pct + '%"></i></span><em>%' + x.pct + '</em></li>'; }).join('') + '</ul>' +
      '<p class="fnear">Sana ikinci en yakın üye: <b>' + esc(near.name) + '</b>.</p>' +
      '<div class="facts"><a class="qbtn qbtn--main" href="https://wa.me/?text=' + encodeURIComponent(text + '\n' + url) + '" target="_blank" rel="noopener">WhatsApp’ta gönder</a>' +
      '<button type="button" class="qbtn qbtn--line" data-story>Hikayende paylaş</button>' +
      '<button type="button" class="qbtn qbtn--line" data-copied="Link kopyalandı" data-link><span>Linki paylaş</span></button>' +
      '<button type="button" class="qlink" data-again>Testi yeniden çöz</button></div>' +
      '<aside class="qapp"><img src="/assets/images/appicon.png" alt="" width="52" height="52"><div><h3>Konsere birlikte gidecek kız mı arıyorsun?</h3><p>Chaput’ta etkinlik ilanı aç, yalnızca kadın üyeler görsün. Uygulama ücretsiz.</p></div><a class="qbtn qbtn--dark" href="#chaput-cta" data-place="fan-result" data-store-now>Uygulamayı indir</a></aside>');
    on('[data-again]', function () { answers = []; question(true); });
    on('[data-link]', function (b) { window.chaputShare(b, text, url); });
    on('[data-story]', function () { story(me, url); });
    if (friend) note.textContent = 'Arkadaşın ' + friend.name + ' çıktı, sen ' + me.name + ' çıktın.';
    focusTitle(); toTop();
  }

  // ---------- story picture (1080 × 1920) ----------
  function story(me, url) {
    render('<h2 class="qq">Hikayende paylaş</h2><div class="fstory"><canvas width="1080" height="1920" role="img" aria-label="Sonucun: ' + esc(me.name) + '"></canvas></div>' +
      '<div class="facts"><button type="button" class="qbtn qbtn--main" data-img disabled>Görseli paylaş</button><button type="button" class="qbtn qbtn--line" data-copy>Linki kopyala</button>' +
      '<p class="qnote">Instagram’da görseli hikayene ekle. Çıkartmalardan “Bağlantı”yı seçip linki yapıştır.</p><button type="button" class="qlink" data-back>Sonucuma dön</button></div>');
    focusTitle(); toTop();
    on('[data-back]', finish);
    on('[data-copy]', function (b) {
      var ask = function () { window.prompt('Linki kopyala', url); };
      if (!navigator.clipboard) return ask();
      navigator.clipboard.writeText(url).then(function () { b.textContent = 'Link kopyalandı'; }, ask);
    });
    var canvas = box.querySelector('canvas'), btn = box.querySelector('[data-img]');
    var fonts = document.fonts ? Promise.all(['400 40px Qanelas', '500 50px Qanelas', '700 50px Qanelas'].map(function (f) { return document.fonts.load(f, 'ığşç'); })).catch(function () {}) : Promise.resolve();
    fonts.then(function () {
      draw(canvas, me);
      canvas.toBlob(function (blob) {
        if (!blob) return;
        var file = new File([blob], 'hangi-' + D.group.toLowerCase() + '-' + me.id + '.png', { type: 'image/png' });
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
  function draw(canvas, me) {
    var c = canvas.getContext('2d'), ink = me.dark ? '#161412' : '#fff';
    function font(w, s) { c.font = w + ' ' + s + 'px Qanelas, -apple-system, Roboto, sans-serif'; }
    function wrap(text, y, line) {
      var row = '';
      text.split(' ').forEach(function (w) {
        if (row && c.measureText(row + ' ' + w).width > 900) { c.fillText(row, 90, y); y += line; row = w; } else row = row ? row + ' ' + w : w;
      });
      c.fillText(row, 90, y);
      return y + line;
    }
    c.fillStyle = me.color; c.fillRect(0, 0, 1080, 1920);
    c.fillStyle = ink; c.textBaseline = 'alphabetic';
    font(500, 56); c.fillText(D.short, 90, 400);
    var size = 260, lines = me.name.split(' ');
    do { font(700, size); size -= 6; } while (Math.max.apply(null, lines.map(function (l) { return c.measureText(l).width; })) > 900);
    var y = 400 + size + 30;
    lines.forEach(function (l) { c.fillText(l, 84, y); y += size; });
    font(700, 62); y = wrap(me.title, y - size + 130, 74);
    font(400, 46); wrap(me.text, y + 20, 66);
    font(700, 60); c.fillText('Sen kim çıkacaksın?', 90, 1560);
    font(400, 40); c.fillText('chaput.app' + D.path, 90, 1625);
  }

  // ---------- start ----------
  var friend = D.members.filter(function (m) { return '#' + m.id === location.hash; })[0];
  var note = document.getElementById('ffriend');
  if (friend) {
    note.textContent = 'Arkadaşın ' + friend.name + ' çıktı. Bakalım sen kimsin?';
    note.hidden = false;
  }
  question(false);
})();

// Dream dictionary search and the offline dream interpreter. No AI, no network calls besides
// loading /assets/tools/dreams-<lang>.json. Nothing the user types leaves the browser.
(function () {
  var lang = document.documentElement.lang === 'tr' ? 'tr' : 'en';
  var TR = lang === 'tr';
  var indexVersion = new URL(document.currentScript.src).searchParams.get('v') || '4';
  var dataPromise = null;
  function load() {
    if (!dataPromise) dataPromise = fetch('/assets/tools/dreams-' + lang + '.json?v=' + encodeURIComponent(indexVersion)).then(function (r) { if (!r.ok) throw Error(r.status); return r.json(); }).then(prepare).catch(function () { dataPromise = null; throw Error('dictionary'); });
    return dataPromise;
  }

  let matcher;
  function prepare(entries) { matcher = createDreamMatcher(entries, lang); }
  function fold(s) {
    return s.toLocaleLowerCase(lang).normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ı/g,'i');
  }

  document.querySelectorAll('[data-dsearch]').forEach(function (box) {
    var input = box.querySelector('input');
    var list = box.querySelector('.dsearch__results');
    var active = -1;
    function render() {
      var q = input.value;
      if (fold(q).trim().length < 2) { list.hidden = true; list.replaceChildren(); return; }
      load().then(function () {
        if (q !== input.value || document.activeElement !== input) return;
        var res = matcher.search(q);
        active = -1;
        if (!res.length) {
          list.innerHTML = '<li><p>' + esc(input.getAttribute('data-none')) + ' <a data-dream="' + esc(q) + '" href="' + input.getAttribute('data-tool') + '">' + (TR ? 'Yorumlayıcıya git' : 'Open the interpreter') + '</a></p></li>';
        } else {
          list.innerHTML = res.map(function ({e,v,related}) { return '<li><a href="' + esc(e.u + (v ? '#' + v[2] : '')) + '"><b>' + esc((related ? (TR ? 'Yakın sahne · ' : 'Related scene · ') : '') + (v ? v[0] : e.t)) + '</b><span>' + esc(v ? v[1] : e.s) + '</span></a></li>'; }).join('');
        }
        list.hidden = false;
      }).catch(function () { list.textContent = loadError(); list.hidden = false; });
    }
    input.addEventListener('focus', () => load().catch(() => {}));
    input.addEventListener('input', render);
    input.addEventListener('keydown', function (ev) {
      if (list.hidden) return;
      var links = list.querySelectorAll('a');
      if (ev.key === 'ArrowDown' || ev.key === 'ArrowUp') {
        ev.preventDefault();
        if (!links.length) return;
        active = (active + (ev.key === 'ArrowDown' ? 1 : -1) + links.length) % links.length;
        links.forEach(function (a, i) { a.classList.toggle('is-active', i === active); });
      } else if (ev.key === 'Enter') {
        ev.preventDefault();
        var a = links[active >= 0 ? active : 0];
        if (a) a.click();
      } else if (ev.key === 'Escape') { list.hidden = true; }
    });
    document.addEventListener('click', function (ev) { if (!box.contains(ev.target)) list.hidden = true; });
    list.addEventListener('click', function (ev) {
      var a = ev.target.closest('[data-dream]');
      if (a) try { sessionStorage.setItem('chaput_dream', a.getAttribute('data-dream')); } catch (_) {}
    });
  });

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  // ---------- interpreter ----------
  function detectMood(text) {
    var f = fold(text);
    if (TR) {
      if (/kork|dehset|kabus|panik|kac(t|iyor)/.test(f)) return 'scared';
      if (/agla|uzgun|huzun|yas |ozledim|kirgin/.test(f)) return 'sad';
      if (/mutlu|huzur|guzel|sevin|gul(du|uyor|dum)|keyif/.test(f)) return 'good';
      if (/tuhaf|garip|sacma|anlamsiz|saskin/.test(f)) return 'odd';
    } else {
      if (/scar|afraid|terrif|nightmare|panic|running away/.test(f)) return 'scared';
      if (/cry|cried|sad|grief|miss(ed)? /.test(f)) return 'sad';
      if (/happy|calm|peace|lovely|beautiful|laugh|joy/.test(f)) return 'good';
      if (/weird|strange|odd|confus|bizarre/.test(f)) return 'odd';
    }
    return '';
  }

  var C = TR ? {
    title: 'Rüyanın *yorumu*',
    found: function (n) { return 'Rüyanda ' + n + ' sembol bulduk.'; },
    mood: {
      good: 'Bu sahneyi huzurlu hatırlıyorsun.',
      scared: 'Seni korkutan şeyin ne zaman ortaya çıktığını düşün. Ondan önce sahne nasıldı?',
      sad: 'Hüzünle uyanmış olabilirsin ama rüyandaki semboller daha çok toparlanmayı ve rahatlamayı anlatıyor.',
      odd: 'Tuhaf rüyalar, zihnin gün içinde biriktirdiklerini karıştırmasıdır. Yine de içinden anlamlı semboller çıktı.',
      '': '',
    },
    inYour: 'Senin rüyanda: ',
    cat: {
      people: 'Rüyanda insanlar öne çıkıyor. Bu dönemde aklında biri var ya da birini özlüyorsun gibi görünüyor.',
      events: 'Hareketli bir rüya bu. Genelde bir karar ya da değişim döneminde böyle rüyalar görülür.',
      body: 'Bedenle ilgili rüyalar çoğunlukla kendine dair duygularını ve yorgunluğunu anlatır. Kendine biraz zaman ayırmak iyi gelebilir.',
      nature: 'Doğa sembolleri duygularının iniş çıkışını anlatır. Sakin bir manzara, içinin de durulduğuna işaret sayılır.',
      places: 'Rüyandaki yerler hayatındaki alanları anlatır: ev kendini, yollar ve araçlar gidişatını.',
      objects: 'Rüyandaki eşyalar sahip olduğun ya da kaybetmekten korktuğun şeyleri temsil eder. Çoğu kazanç ve fırsat diye okunur.',
      food: 'Yiyecek ve bitkiler tabirlerde bolluk, emek ve paylaşma demektir. İyi bir dönemin habercisi sayılır.',
      animals: 'Hayvanlar rüyada içgüdülerini ve çevrendeki insanların tavrını anlatır.',
      creatures: 'Kuşlar ve küçük canlılar haberleri ve gündelik telaşları temsil eder.',
      strange: 'Rüyanın tuhaf tarafı yaratıcı bir dönemde olduğunu gösterebilir. Hayal gücün çalışıyor.',
    },
    tipTitle: 'Bugün için küçük bir öneri: ',
    tips: [
      'Rüyanı unutmadan birine anlat. Anlatınca hem hatırlarsın hem de kendi yorumunu bulursun.',
      'Rüyanda gördüğün kişiye bugün bir selam gönder.',
      'Rüyanın en net hatırladığın anını üç kelimeyle not al.',
      'Bugün seni yoran bir işi küçük bir parçasından başlayarak bitir.',
      'Uzun zamandır görmediğin bir arkadaşına haber ver.',
      'Akşam telefonu erken bırak, bu gece daha rahat uyursun.',
      'Rüyandaki iyi hissi gün içinde bir kez hatırla.',
    ],
    people: function (n) { return 'Rüyanda ' + n + ' vardı. Ona söylemek ister misin? Chaput’ta onun ağacına tek cümle bağlayabilirsin: “Dün gece rüyamda sen vardın.”'; },
    nudge: 'Rüyanı bir arkadaşına anlat. Chaput’ta ağacına bir chaput bağla.',
    nudgeCta: 'Chaput’u indir',
    share: 'Yorumu paylaş', again: 'Başka bir rüya yaz', copied: 'Kopyalandı',
    none: 'Rüyanda sözlükteki sembollerden birini bulamadık. Gördüğün şeyleri tek tek adıyla yazmayı dene: “kedi”, “deniz”, “eski sevgilim”, “uçuyordum”.',
    noneTitle: 'Biraz daha *anlatır mısın?*',
    more: 'Tabirin tamamı',
  } : {
    title: 'Your dream, *read*',
    found: function (n) { return 'We found ' + n + (n === 1 ? ' symbol' : ' symbols') + ' in your dream.'; },
    mood: {
      good: 'You remember feeling at ease in this scene.',
      scared: 'Think about when the fear first appeared. What was the scene like before that?',
      sad: 'You may have woken up sad, but the symbols in your dream mostly point to healing and relief.',
      odd: 'Strange dreams are the mind shuffling bits of your day. Still, some meaningful symbols came out of it.',
      '': '',
    },
    inYour: 'In your dream: ',
    cat: {
      people: 'People take the lead in your dream. It looks like someone is on your mind these days, or you miss someone.',
      events: 'This is a busy dream. Dreams like this often come during a decision or a change.',
      body: 'Body dreams mostly reflect how you feel about yourself and how tired you are. Some time for yourself might help.',
      nature: 'Nature symbols mirror your feelings. A calm scene is read as a sign that things inside you are settling.',
      places: 'Places in dreams stand for parts of your life: a house for yourself, roads and vehicles for where things are heading.',
      objects: 'Objects in dreams stand for what you have or fear losing. Most are read as gains and chances.',
      food: 'Food and plants stand for plenty, effort and sharing. They are read as signs of a good stretch ahead.',
      animals: 'Animals in dreams speak about your instincts and how people around you act.',
      creatures: 'Birds and small creatures stand for news and everyday busyness.',
      strange: 'The odd side of your dream may mean you are in a creative phase. Your imagination is busy.',
    },
    tipTitle: 'A small idea for today: ',
    tips: [
      'Tell someone your dream before you forget it. Telling it helps you remember and find your own reading.',
      'Say hi today to the person you saw in your dream.',
      'Write down the clearest moment of your dream in three words.',
      'Finish one tiring task today by starting with its smallest piece.',
      'Text a friend you haven’t seen in a while.',
      'Put your phone down early tonight and you’ll sleep better.',
      'Remember the good feeling from your dream once during the day.',
    ],
    people: function (n) { return 'There was ' + n + ' in your dream. Want to tell them? On Chaput you can tie one line to their tree: “You were in my dream last night.”'; },
    nudge: 'Tell a friend your dream. Tie a chaput to their tree on Chaput.',
    nudgeCta: 'Get Chaput',
    share: 'Share the reading', again: 'Write another dream', copied: 'Copied',
    none: 'We couldn’t find a symbol from the dictionary in your dream. Try naming things one by one: “cat”, “the sea”, “my ex”, “I was flying”.',
    noneTitle: 'Could you tell us *a bit more?*',
    more: 'Full meaning',
  };

  function hash(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function rich(s) { return esc(s).replace(/\*([^*]+)\*/g, '<em>$1</em>'); }

  // With an unfamiliar detail, let the reader describe its role. These prompts
  // are personal associations, kept distinct from authored dictionary readings.
  function openReading(out, text, mood) {
    const choices = TR ? [
      ['Bir kişi','O kişiyi görünce ilk ne yapmak istedin? Ona yaklaşmak, seslenmek ya da biraz uzakta durmak, aranızdaki bağı isimden daha iyi anlatabilir.'],
      ['Bir yer','Bu yerde yolunu biliyor muydun? Yabancı bir yerde kendini evinde hissetmekle, bildiğin bir yerde kaybolmak çok farklı duygular.'],
      ['Bir eşya veya canlı','Bu ayrıntı sana uyanıkken kimi ya da neyi hatırlatıyor? Onu elinde tutmak, uzaktan izlemek veya kaybetmek aynı rüyaya farklı anlamlar verebilir.'],
      ['Bir olay','Sahne değişmeden hemen önce ne yaptığını düşün. Bir şeyin olmasını beklemekle ilk adımı kendin atmak arasında nasıl bir fark vardı?'],
    ] : [
      ['A person','What did you feel like doing when you saw them? Moving closer, calling out or keeping your distance may say more about the connection than their name.'],
      ['A place','Did you know your way around? Feeling at home somewhere unfamiliar is quite different from getting lost in a place you know.'],
      ['An object or creature','Who or what does this detail bring to mind when you are awake? Holding it, watching it from a distance and losing it can each feel quite different.'],
      ['An event','Think back to the moment before the scene changed. Were you waiting for something to happen or did you take the first step?'],
    ];
    const prompts = TR ? {good:'Sahnenin hangi anında için rahatladı?',scared:'Korku hangi anda başladı, hangi anda hafifledi?',sad:'Hüzün en çok hangi ayrıntıyla birlikte geldi?',odd:'Tuhaf olmasına rağmen rüyada sana olağan gelen neydi?'}
      : {good:'At what point did you feel at ease?',scared:'When did the fear begin or let up?',sad:'Which detail brought the sadness with it?',odd:'What seemed perfectly normal until you woke up?'};
    out.replaceChildren();
    const heading=document.createElement('h2'), intro=document.createElement('p'), excerpt=document.createElement('blockquote');
    heading.textContent=TR?'Bu ayrıntı sana ne çağrıştırıyor?':'What does this detail bring to mind?';
    excerpt.textContent=text.trim().slice(0,240);
    intro.textContent=(TR?'Bu anlatım için sözlükte hazır bir tabir yok. ':'There isn’t a dictionary reading for this description yet. ')+(prompts[mood] || (TR?'En net hatırladığın ayrıntıyı düşün.':'Think about the detail you remember most clearly.'));
    const buttons=document.createElement('div'), answer=document.createElement('p');
    buttons.className='dresult__actions';answer.setAttribute('aria-live','polite');
    for (const [label,reading] of choices) {
      const button=document.createElement('button'); button.type='button';button.className='tshare';button.textContent=label;
      button.setAttribute('aria-pressed','false');
      button.onclick=()=>{ for(const other of buttons.children) other.setAttribute('aria-pressed',String(other===button)); answer.textContent=reading; };
      buttons.append(button);
    }
    out.append(heading,excerpt,intro,buttons,answer);
  }

  function interpret(text, mood) {
    var hits = matcher.interpret(text);
    var out = document.getElementById('dresult');
    if (!hits.length) {
      openReading(out, text, mood || detectMood(text));
      out.hidden = false;
      out.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }
    mood = mood || detectMood(text);
    var counts = {};
    hits.forEach(function (h) { counts[h.e.c] = (counts[h.e.c] || 0) + 1; });
    var topCat = Object.keys(counts).sort(function (a, b) { return counts[b] - counts[a]; })[0];

    var tip = C.tips[hash(text) % C.tips.length];

    var html = '<h2>' + rich(C.title) + '</h2>';
    html += '<p class="dresult__intro">' + esc((hits.every(h=>h.related) ? (TR ? 'Aklında kalan ayrıntıya yakın sözlük yorumları:' : 'Dictionary readings related to the detail you remember:') : C.found(hits.length) + ' ' + (C.mood[mood] || ''))) + '</p>';
    html += '<ol class="dresult__list">' + hits.map(function (h) {
      var v = h.v;
      return '<li><div><h3><a href="' + esc(h.e.u + (v ? '#' + v[2] : '')) + '">' + esc((h.related ? (TR ? 'Yakın sahne · ' : 'Related scene · ') : '') + (v ? v[0] : h.e.t)) + '</a></h3><p>' + esc(v ? v[1] : h.e.s) + '</p>' + '</div></li>';
    }).join('') + '</ol>';
    const newRole = hits.some(h => h.e.c === 'people' && h.v && / olmak$|^being (a|an) /i.test(h.v[0]));
    const chat = hits.some(h => h.e.i === 'conversation' && h.v && /arkada|friends/i.test(h.v[0]));
    if (newRole && chat) {
      const reading = mood === 'good'
        ? (TR ? 'Arkadaşlarınla sohbete dalınca üstlendiğin rol geri planda kalmış olabilir. Belki de huzur veren şey, orada bile lafını tartmadan konuşabilmekti.' : 'Once you got talking with friends, the role you were playing may have faded into the background. Perhaps it felt good to speak without weighing every word.')
        : (TR ? 'Yeni bir rol üstlenmişsin ve arkadaşların yanında. Sohbet başlayınca o ortam daha tanıdık geldi mi?' : 'You had a new role and friends beside you. Did the place feel different once you started talking?');
      html += '<p class="dresult__close">' + esc(reading) + '</p>';
    } else if (hits.some(h=>!h.related)) {
      html += '<p class="dresult__close">' + esc(C.cat[topCat] || '') + '</p>';
    }
    html += '<p class="dresult__tip"><b>' + esc(C.tipTitle) + '</b>' + esc(tip) + '</p>';
    html += '<div class="dresult__nudge"><p>' + esc(C.nudge) + '</p><a href="#chaput-cta">' + esc(C.nudgeCta) + '</a></div>';
    html += '<div class="dresult__actions"><button type="button" class="tshare" id="dshare" data-copied="' + esc(C.copied) + '"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12M7 8l5-5 5 5M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg><span>' + esc(C.share) + '</span></button>' +
      '<button type="button" class="tshare" id="dagain"><span>' + esc(C.again) + '</span></button></div>';
    out.innerHTML = html;
    out.hidden = false;
    out.scrollIntoView({ behavior: 'smooth', block: 'start' });

    var summary = (TR ? 'Rüyamın yorumu: ' : 'My dream reading: ') + hits.map(function (h) { return h.e.n; }).join(', ') + '. ' + hits[0].e.s;
    document.getElementById('dshare').addEventListener('click', function () { window.chaputShare(this, summary, location.origin + location.pathname); });
    document.getElementById('dagain').addEventListener('click', function () {
      var ta = document.getElementById('dtool-text');
      ta.value = ''; out.hidden = true; ta.focus();
      window.scrollTo({ top: ta.getBoundingClientRect().top + window.scrollY - 120, behavior: 'smooth' });
    });
  }
  function loadError() { return TR ? 'Sözlük yüklenemedi. Tekrar deneyebilirsin.' : 'The dictionary could not load. Please try again.'; }
  function showError() { var out=document.getElementById('dresult'); out.hidden=false; out.textContent=loadError(); }

  var form = document.getElementById('dtool');
  if (form) {
    form.querySelector('button[type=submit]').disabled = false;
    var ta = document.getElementById('dtool-text');
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var mood = (form.querySelector('input[name="mood"]:checked') || {}).value || '';
      load().then(function () { interpret(ta.value, mood); }).catch(showError);
    });
    var q;
    try { if (!q) { q = sessionStorage.getItem('chaput_dream'); sessionStorage.removeItem('chaput_dream'); } } catch (_) {}
    if (q) {
      ta.value = q;
      // the dream text stays in the browser; drop it from the address bar
      history.replaceState(null, '', location.pathname);
      load().then(function () { interpret(q, ''); }).catch(showError);
    }
  }
})();

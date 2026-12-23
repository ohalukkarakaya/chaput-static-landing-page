// Shared bits for the dream and zodiac pages: share buttons and remembering the site language.
(function () {
  try { localStorage.setItem('chaput_site_language', document.documentElement.lang === 'tr' ? 'tr' : 'en'); } catch (_) {}

  // Detail pages keep their illustration below the reading.
  const figures = document.querySelectorAll('[data-hairline]');
  function loadFigures() {
    const script = document.createElement('script');
    script.src = '/assets/home/hairline/hairline.js?v=15';
    document.head.append(script);
  }
  if (figures.length && !document.querySelector('script[src*="/home/hairline/hairline.js"]')) {
    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver(entries => {
        if (entries.some(entry => entry.isIntersecting)) {
          observer.disconnect();
          loadFigures();
        }
      }, { rootMargin: '350px' });
      figures.forEach(figure => observer.observe(figure));
    } else loadFigures();
  }

  window.chaputShare = function (btn, text, url) {
    url = url || location.href.split('#')[0];
    if (navigator.share) {
      navigator.share({ title: document.title, text: text, url: url }).catch(function () {});
      return;
    }
    var done = function () {
      var old = btn.lastChild.textContent;
      btn.lastChild.textContent = btn.getAttribute('data-copied') || 'OK';
      setTimeout(function () { btn.lastChild.textContent = old; }, 1800);
    };
    if (!navigator.clipboard) { window.prompt(document.documentElement.lang === 'tr' ? 'Bağlantıyı kopyala' : 'Copy the link', url); return; }
    navigator.clipboard.writeText(text + '\n' + url).then(done, () => window.prompt(document.documentElement.lang === 'tr' ? 'Bağlantıyı kopyala' : 'Copy the link', url));
  };

  document.querySelectorAll('.dask button').forEach(button => button.disabled = false);

  // Dream text typed on an entry page goes to the interpreter through sessionStorage, not the URL,
  // so it never reaches a server log.
  document.addEventListener('submit', function (e) {
    var f = e.target.closest('.dask');
    if (!f) return;
    var ta = f.querySelector('textarea');
    e.preventDefault();
    try {
      sessionStorage.setItem('chaput_dream', ta.value);
      location.href = f.getAttribute('action');
    } catch (_) {
      let link = f.querySelector('[data-fallback]');
      if (!link) {
        link = document.createElement('a');
        link.dataset.fallback = '';
        link.href = f.action;
        link.textContent = document.documentElement.lang === 'tr' ? 'Rüyanı kopyalayıp yorumlayıcıda aç' : 'Copy your dream and open the interpreter';
        f.append(link);
      }
      ta.select();
    }
  });

  document.addEventListener('click', function (e) {
    var btn = e.target.closest('[data-share]');
    if (!btn) return;
    window.chaputShare(btn, btn.getAttribute('data-share'), btn.getAttribute('data-url') || undefined);
  });

  // Phones: every "get the app" button opens that phone's own store. It clicks the page's real
  // store link, so the visit is counted the same way.
  var ua = navigator.userAgent || '';
  var platform = /iPad|iPhone|iPod/.test(ua) && !window.MSStream ? 'ios' : /Android/i.test(ua) ? 'android' : '';
  document.addEventListener('click', function (e) {
    var btn = e.target.closest('[data-store-now]');
    var link = btn && platform && document.querySelector('[data-store-target="' + platform + '"]');
    if (!link) return;
    e.preventDefault();
    link.click();
  });

  // Bottom bar. iOS Safari already shows Apple's own app banner, so it is skipped there.
  var bar = document.querySelector('.appbar');
  var safari = platform === 'ios' && /Version\/[\d.]+.*Safari/.test(ua) && !/CriOS|FxiOS|EdgiOS|GSA\//.test(ua);
  var closed = false;
  try { closed = sessionStorage.getItem('chaput_bar_closed') === '1'; } catch (_) {}
  if (bar && platform && !safari && !closed) {
    var card = document.getElementById('chaput-cta');
    var typing = function () { return /^(INPUT|TEXTAREA|SELECT)$/.test((document.activeElement || {}).tagName || ''); };
    var update = function () {
      var box = card && card.getBoundingClientRect();
      var cardVisible = box && box.top < innerHeight && box.bottom > 0;
      bar.hidden = closed || scrollY < 320 || cardVisible || typing();
      document.body.classList.toggle('has-appbar', !bar.hidden);
    };
    addEventListener('scroll', update, { passive: true });
    document.addEventListener('focusin', update);
    document.addEventListener('focusout', function () { setTimeout(update, 0); });
    bar.querySelector('.appbar__x').addEventListener('click', function () {
      closed = true;
      try { sessionStorage.setItem('chaput_bar_closed', '1'); } catch (_) {}
      update();
    });
    update();
  }
})();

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
})();

// Guides with `#. ` items: random-item box (#gplay) and copy buttons (.gbody[data-copy]). Nothing is sent anywhere.
(() => {
  const lists = [...document.querySelectorAll('.gbody .glist')];
  const heading = (el) => { while (el && el.tagName !== 'H2') el = el.previousElementSibling; return el ? el.textContent : ''; };

  const box = document.getElementById('gplay');
  if (box && lists.length) {
    const items = lists.flatMap((l) => [...l.children].map((li) => ({ text: li.textContent, group: heading(l) })));
    const q = document.getElementById('gplay-q');
    const pick = document.getElementById('gplay-c');
    const next = document.getElementById('gplay-b');
    const groups = [...new Set(items.map((x) => x.group))]; // same order as the menu's options
    let deck = [];
    const draw = () => {
      if (!deck.length) {
        deck = items.filter((x) => !pick.value || x.group === groups[pick.value]).map((x) => x.text);
        for (let i = deck.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [deck[i], deck[j]] = [deck[j], deck[i]]; }
        if (deck.length > 1 && deck.at(-1) === q.textContent) deck.reverse();
      }
      q.textContent = deck.pop();
    };
    next.addEventListener('click', draw);
    pick.addEventListener('change', () => { deck = []; draw(); });
    pick.disabled = next.disabled = false;
  }

  const body = document.querySelector('.gbody[data-copy]');
  if (!body) return;
  const copy = async (text) => {
    try { await navigator.clipboard.writeText(text); return true; } catch { /* older browsers and in-app browsers */ }
    const t = document.createElement('textarea');
    t.value = text; t.setAttribute('readonly', ''); t.style.cssText = 'position:fixed;top:0;opacity:0';
    document.body.append(t); t.select();
    let ok = false;
    try { ok = document.execCommand('copy'); } catch { ok = false; }
    t.remove();
    return ok;
  };
  for (const li of body.querySelectorAll('.glist li')) {
    const text = li.textContent;
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'gcopy'; b.textContent = 'Kopyala';
    b.setAttribute('aria-label', 'Kopyala: ' + text);
    let timer;
    b.addEventListener('click', async () => {
      b.textContent = (await copy(text)) ? 'Kopyalandı' : 'Kopyalanamadı';
      clearTimeout(timer);
      timer = setTimeout(() => { b.textContent = 'Kopyala'; }, 1600);
    });
    if (text.length > 90) li.classList.add('is-long'); // the button goes under long messages
    li.append(b);
  }
})();

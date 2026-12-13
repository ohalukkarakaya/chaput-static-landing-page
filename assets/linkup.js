(() => {
  const tr = document.documentElement.lang === 'tr';
  const address = document.querySelector('.address');
  const copy = address.querySelector('button');
  if (navigator.clipboard?.writeText) {
    copy.hidden = false;
    copy.onclick = async () => {
      const status = address.querySelector('[role=status]');
      try {
        await navigator.clipboard.writeText(address.querySelector('a').textContent.trim());
        status.textContent = tr ? 'Adres kopyalandı.' : 'Address copied.';
      } catch {
        status.textContent = tr ? 'Adresi seçip kopyalayabilirsin.' : 'Select the address to copy it.';
      }
    };
  }
  const questions = [...document.querySelectorAll('details')];
  const search = document.querySelector('.search');
  const input = search?.querySelector('input');
  const status = document.querySelector('.status');
  const empty = document.getElementById('empty');
  const fold = (value) => value.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replaceAll('ı', 'i');
  const text = questions.map((q) => fold(q.textContent));
  function filter() {
    const words = fold(input.value).trim().split(/\s+/);
    let count = 0;
    questions.forEach((question, i) => {
      question.hidden = !words.every((word) => text[i].includes(word));
      if (!question.hidden) count++;
    });
    status.textContent = input.value.trim()
      ? count + (tr ? ' sonuç' : count === 1 ? ' match' : ' matches')
      : '';
    empty.hidden = count > 0;
  }
  if (search) {
    search.hidden = false;
    input.addEventListener('input', filter);
    empty.querySelector('button').onclick = () => {
      input.value = '';
      filter();
      input.focus();
    };
  }
  function linkLanguages(hash) {
    for (const link of document.querySelectorAll('.languages a')) link.hash = hash;
  }
  for (const question of questions) {
    question.querySelector('summary').addEventListener('click', () => {
      // The native details toggle runs after the click handler.
      if (question.open && location.hash !== '#' + question.id) return;
      const hash = question.open ? '' : '#' + question.id;
      const url = new URL(location.href);
      url.hash = hash;
      history.replaceState(history.state, '', url);
      linkLanguages(hash);
    });
  }
  function section() {
    const target = document.getElementById(location.hash.slice(1));
    const valid = target && target.matches('details, .entries section, #contact');
    linkLanguages(valid ? location.hash : '');
    if (!target?.matches('details')) return;
    if (target.hidden) {
      input.value = '';
      filter();
    }
    target.open = true;
    target.scrollIntoView();
  }
  addEventListener('hashchange', section);
  section();
})();

// Static parallel pages. Run node scripts/build-linkup.mjs after changing linkup-copy.mjs.
import { mkdir, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { pages } from './linkup-copy.mjs';

const root = resolve(import.meta.dirname, '..');
const origin = 'https://chaput.app';
const email = 'hello@goktigin.com';
const esc = (s) =>
  s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const href = (key, lang) => (lang === 'tr' ? '/tr/' : '/') + pages[key].path + '/';
const icons = {
  email: '<rect x="2" y="4.5" width="20" height="15" rx="3"/><path d="m3 6 8 6q1 .8 2 0l8-6"/>',
  arrow: '<path d="M5 19 19 5M6 5h13v13"/>',
  play: '<path d="M7 4 20 12 7 20Z"/>',
  stop: '<rect x="5" y="5" width="14" height="14" rx="2"/>',
  copy: '<rect x="8" y="8" width="12" height="13" rx="3"/><path d="M5 16a2 2 0 0 1-2-2V6a3 3 0 0 1 3-3h8a2 2 0 0 1 2 2"/>',
  search: '<circle cx="10.5" cy="10.5" r="7.5"/><path d="m16 16 5 5"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4m8-4v4"/>',
};
const icon = (name) =>
  `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name]}</svg>`;
const paras = (text) => text.map((p) => `<p>${esc(p)}</p>`).join('\n');

function page(key, lang) {
  const support = key === 'support',
    privacy = key === 'privacy';
  const tr = lang === 'tr',
    t = (a, b) => (tr ? a : b);
  const { figure, [lang]: copy } = pages[key];
  const home = t('/', '/en/');
  const url = origin + href(key, lang);
  const title = copy.title + ' · Chaput';
  const menu = Object.keys(pages)
    .map(
      (k) => `<a href="${href(k, lang)}"${k === key ? ' aria-current="page"' : ''}>${pages[k][lang].nav}</a>`
    )
    .join('\n');
  const translations = ['en', 'tr', 'x-default']
    .map((l) => `<link rel="alternate" hreflang="${l}" href="${origin + href(key, l)}">`)
    .join('\n');
  const locales = ['tr', 'en']
    .map(
      (l) =>
        `<a lang="${l}" hreflang="${l}" aria-label="${l === 'tr' ? 'Türkçe' : 'English'}" href="${href(key, l)}"${l === lang ? ' aria-current="true"' : ''}>${l.toUpperCase()}</a>`
    )
    .join('');
  const schema = {
    '@context': 'https://schema.org',
    '@type': support ? 'FAQPage' : 'WebPage',
    name: copy.title,
    url,
    inLanguage: lang,
    dateModified: '2026-12-13',
    description: copy.description,
    publisher: {
      '@type': 'Organization',
      name: 'Göktigin Bilişim Teknoloji Limited Şirketi',
      url: 'https://goktigin.com',
      email,
    },
    ...(support
      ? {
          mainEntity: copy.sections.map(([, name, ...text]) => ({
            '@type': 'Question',
            name,
            acceptedAnswer: { '@type': 'Answer', text: text.join(' ') },
          })),
        }
      : {}),
  };
  const button = `<a class="action" href="mailto:${email}?subject=Chaput%20LinkUp%20%E2%80%94%20ChatGPT">${icon('email')}${t('Bize yaz', 'Email support')}</a>`;
  const outline = copy.sections
    .map(([id, label], i) => `<a href="#${id}"><span>0${i + 1}</span>${label}</a>`)
    .join('\n');
  const blocks = copy.sections
    .map(([id, name, ...text], i) =>
      support
        ? `<details id="${id}"${i === 0 ? ' open' : ''}><summary>${esc(name)}<span aria-hidden="true"></span></summary>${paras(text)}</details>`
        : `<section id="${id}"><h2><span>0${i + 1}</span>${esc(name)}</h2>${paras(text)}</section>`
    )
    .join('\n');
  const links = privacy
    ? [
        ['privacy', t('Chaput Gizlilik Politikası', 'Chaput Privacy Policy')],
        ['kvkk', t('KVKK Aydınlatma Metni', 'KVKK notice')],
        ['deletion', t('Hesap silme', 'Account deletion')],
        [
          'https://openai.com/policies/privacy-policy/',
          t('OpenAI Gizlilik Politikası', 'OpenAI Privacy Policy'),
        ],
      ]
    : [
        ['terms', t('Chaput Kullanıcı Sözleşmesi', 'Chaput Terms of Use')],
        ['community', t('Topluluk Kuralları', 'Community guidelines')],
        ['moderation', t('İçerik denetimi', 'Moderation')],
      ];
  return `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(copy.description)}">
<link rel="canonical" href="${url}">
${translations}
<meta property="og:type" content="website">
<meta property="og:site_name" content="Chaput">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(copy.description)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${origin}/assets/home/og-${lang}.png">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/favicon.ico">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="preload" href="/assets/fonts/QanelasBold.otf" as="font" type="font/otf" crossorigin>
<link rel="stylesheet" href="/assets/linkup.css?v=1">
<script type="application/ld+json">${JSON.stringify(schema).replaceAll('<', '\\u003c')}</script>
<script defer src="/assets/home/hairline/hairline.js?v=16"></script>
<script defer src="/assets/linkup.js?v=1"></script>
</head>
<body class="${key}">
<a class="skip" href="#main">${t('İçeriğe geç', 'Skip to content')}</a>
<header class="wrap">
  <a class="brand" href="${home}"><img width="35" height="35" src="/assets/images/appicon.png" alt="">Chaput<span>LinkUp</span></a>
  <nav aria-label="${t('LinkUp sayfaları', 'LinkUp pages')}">${menu}</nav>
  <div class="languages" role="group" aria-label="${t('Dil', 'Language')}">${locales}</div>
</header>
<main id="main" class="wrap">
  <div class="hero">
    <div class="intro">
      <div class="eyebrow">${support ? t('ChatGPT desteği', 'ChatGPT support') : t('ChatGPT için Chaput LinkUp', 'Chaput LinkUp for ChatGPT')}</div>
      <h1>${copy.heading[0]} <em>${copy.heading[1]}</em></h1>
      <p>${esc(copy.description)}</p>
      ${support ? button : `<div class="date">${icon('calendar')}${t('Son güncelleme', 'Last updated')} · <time datetime="2026-12-13">${t('13 Aralık 2026', '13 December 2026')}</time></div>`}
    </div>
    <div class="stage"><div class="hl" data-hairline="${figure}" role="img" aria-label="${copy.illustration}"></div>
      <button type="button" class="tour" hidden aria-pressed="false" aria-label="${t('Çizimi oynat', 'Play illustration')}">${icon('play')}${icon('stop')}</button>
    </div>
  </div>
  <div class="columns">
    ${
      support
        ? `<aside>
      <h2>${t('Sık sorulanlar', 'Common questions')}</h2>
      <label class="search" hidden>${icon('search')}<input type="search" aria-label="${t('Sorularda ara', 'Search questions')}" placeholder="${t('Sorularda ara', 'Search questions')}"></label>
      <span class="status" role="status"></span>
    </aside>`
        : `<aside class="outline">
      <h2>${t('Bu sayfada', 'On this page')}</h2>
      <nav aria-label="${t('Bölümler', 'Sections')}">${outline}</nav>
    </aside>`
    }
    <div class="entries">${blocks}
      ${
        support
          ? `<div id="empty" hidden><h3>${t('Eşleşen soru bulunamadı.', 'No matching questions.')}</h3>
        <button type="button">${t('Tüm soruları göster', 'Show all questions')}</button></div>`
          : `<div class="related"><h2>${t('İlgili belgeler', 'Related documents')}</h2>${links.map(([ref, name]) => `<a href="${ref.startsWith('https:') ? ref : '/legal/' + lang + '/' + ref + '/'}">${name}${icon('arrow')}</a>`).join('')}</div>`
      }
    </div>
  </div>
  <section class="contact" id="contact">
    <div><h2>${support ? t('Sorun devam mı ediyor?', 'Still need help?') : t('Bize ulaş', 'Contact us')}</h2>
      <p>${t('Konuya “Chaput LinkUp” yazıp sorununu kısaca anlat. Şifreni, doğrulama kodunu veya başkalarının kişisel bilgilerini gönderme.', 'Include “Chaput LinkUp” in the subject and briefly describe the issue. Leave out passwords, verification codes and other people’s personal information.')}</p>
    </div>
    <div class="address">
      <a href="mailto:${email}?subject=Chaput%20LinkUp">${email}${icon('arrow')}</a>
      <button hidden type="button" aria-label="${t('E-posta adresini kopyala', 'Copy email address')}">${icon('copy')}</button>
      <span role="status"></span>
    </div>
  </section>
</main>
<footer class="wrap">
  <p>© Chaput · <a href="https://goktigin.com">Göktigin Bilişim Teknoloji Ltd. Şti.</a></p>
  <nav aria-label="${t('Alt menü', 'Footer')}">${menu}</nav>
</footer>
</body>
</html>
`;
}

for (const key of Object.keys(pages)) {
  for (const lang of ['tr', 'en']) {
    const dir = join(root, href(key, lang));
    await mkdir(dir, { recursive: true });
    await writeFile(join(dir, 'index.html'), page(key, lang));
  }
}

// Builds the two homepages: / (Turkish) and /en/ (English).
// Edit the copy in scripts/home-copy.mjs, then run:
//   CHAPUT_SUPPORT_EMAIL=<support address> node scripts/build-home.mjs
// The support address goes into the Organization schema; without it the contactPoint is left out.
// The store, analytics and deep-link block lives in scripts/home-partials/protected.html
// and is copied in byte for byte. Do not edit it here.
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { copy } from './home-copy.mjs';
import { buildHairline } from './build-hairline.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const partials = join(root, 'scripts', 'home-partials');
const site = 'https://chaput.app';
const ios = 'https://apps.apple.com/us/app/chaput/id6777180189';
const android = 'https://play.google.com/store/apps/details?id=com.goktigin.chaput';
const supportEmail = (process.env.CHAPUT_SUPPORT_EMAIL || '').trim();
const version = '15';

const protectedBlock = await readFile(join(partials, 'protected.html'), 'utf8');
const headIcons = await readFile(join(partials, 'head-icons.html'), 'utf8');
const deepLink404 = await readFile(join(partials, '404-deeplink.html'), 'utf8');

const esc = (s) => String(s)
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;');
// Titles mark their stressed words with *stars*: the rest is set light, the stressed part regular, as in the admin panel.
const rich = (s) => esc(s).replace(/\*([^*]+)\*/g, '<em>$1</em>');
const plain = (s) => String(s).replace(/\*/g, '');

// Hairline line figures (assets/home/hairline). Each mounts into a [data-hairline] element.
const figure = (name, label, cls = '') => `<div class="hl ${cls}" data-hairline="${name}" role="img" aria-label="${esc(label)}"></div>`;

// Same order and background colours as TreeCatalog in the app.
const TREES = [
  { id: 1, bg: '#EADBC8', leaf: '#9fd16f', accent: '#4f8a2c' },
  { id: 2, bg: '#E6F0E6', leaf: '#e0552b', accent: '#c8441e' },
  { id: 3, bg: '#F3C6A6', leaf: '#5f8a2a', accent: '#3f6a14' },
  { id: 4, bg: '#E9EEF3', leaf: '#c9302a', accent: '#b3261e' },
  { id: 5, bg: '#E6D9F0', leaf: '#f0a640', accent: '#b56a0c' },
  { id: 6, bg: '#DCEFE6', leaf: '#f2a1b4', accent: '#c0506e' },
];
const DEFAULT_TREE = 2;

function storeButtons(c, place) {
  return `<div class="stores">
  <a class="store store--ios" href="${ios}" data-store-target="ios" data-place="${place}" target="_blank" rel="noopener noreferrer">
    <svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M16.37 12.6c.02 2.43 2.130 3.24 2.16 3.25-.02.06-.34 1.15-1.11 2.28-.67.98-1.36 1.95-2.45 1.97-1.07.02-1.42-.63-2.64-.63-1.23 0-1.61.61-2.62.65-1.05.04-1.85-1.060-2.52-2.03-1.38-1.99-2.43-5.62-1.02-8.07.7-1.22 1.95-1.99 3.31-2.01 1.03-.02 2 .7 2.63.7.63 0 1.81-.86 3.05-.73.52.02 1.98.21 2.92 1.58-.08.05-1.74 1.02-1.72 3.04M14.37 5.1c.56-.67.93-1.61.83-2.55-.8.03-1.77.53-2.35 1.2-.52.6-.97 1.55-.85 2.47.89.07 1.81-.45 2.37-1.12"/></svg>
    <span><small>${esc(c.store.iosSmall)}</small>App Store</span>
  </a>
  <a class="store store--play app__button-play" href="${android}" data-store-target="android" data-place="${place}" target="_blank" rel="noopener noreferrer">
    <svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M4.2 2.6c-.2.2-.3.6-.3 1v16.8c0 .4.1.8.3 1l9.4-9.4zm10.6 8.2 2.9-2.9L5.6 1c-.3-.2-.6-.2-.8-.1zm0 2.4-9.9 9.9c.2.1.5.1.8-.1l12.1-6.9zm4.1-4.6-3.2 3.4 3.2 3.4 3.3-1.9c.9-.5.9-1.4 0-1.9z"/></svg>
    <span><small>${esc(c.store.playSmall)}</small>Google Play</span>
  </a>
</div>`;
}

function schema(c) {
  const organization = {
    '@type': 'Organization',
    '@id': `${site}/#organization`,
    name: 'GOKTIGIN BILISIM TEKNOLOJI LIMITED SIRKETI',
    url: `${site}/`,
    logo: `${site}/assets/images/large-logo.png`,
    sameAs: [ios, android],
  };
  if (supportEmail) {
    organization.contactPoint = [{
      '@type': 'ContactPoint',
      contactType: 'customer support',
      email: supportEmail,
      availableLanguage: ['tr', 'en'],
    }];
  }
  return {
    '@context': 'https://schema.org',
    '@graph': [
      organization,
      {
        '@type': 'WebSite',
        '@id': `${site}/#website`,
        url: `${site}/`,
        name: 'Chaput',
        alternateName: ['Chaput app', 'Chaput sosyal ağ'],
        publisher: { '@id': `${site}/#organization` },
        inLanguage: ['tr', 'en'],
      },
      {
        '@type': 'WebPage',
        '@id': `${c.url}#webpage`,
        url: c.url,
        name: c.title,
        description: c.description,
        isPartOf: { '@id': `${site}/#website` },
        about: { '@id': `${site}/#app` },
        inLanguage: c.lang,
      },
      {
        '@type': 'MobileApplication',
        '@id': `${site}/#app`,
        name: 'Chaput',
        url: `${site}/`,
        applicationCategory: 'SocialNetworkingApplication',
        operatingSystem: 'Android, iOS',
        image: `${site}/assets/images/large-logo.png`,
        screenshot: [1, 2, 3, 4, 5].map((n) => `${site}/assets/images/screenshots/${c.shotLang}_${n}.png`),
        inLanguage: c.lang,
        sameAs: [ios, android],
        description: c.appDescription,
        publisher: { '@id': `${site}/#organization` },
        downloadUrl: [android, ios],
        featureList: c.featureList,
      },
      {
        '@type': 'FAQPage',
        '@id': `${c.url}#faq`,
        mainEntity: c.faq.items.map(([q, a]) => ({
          '@type': 'Question',
          name: q,
          acceptedAnswer: { '@type': 'Answer', text: a },
        })),
      },
    ],
  };
}

function page(c, other) {
  const swatches = TREES.map((t, i) => `<button type="button" class="swatch${t.id === DEFAULT_TREE ? ' is-on' : ''}" data-tree="${t.id}" style="--sw:${t.leaf};--swbg:${t.bg}" aria-label="${esc(c.hero.treeLabel)} ${t.id}" aria-pressed="${t.id === DEFAULT_TREE}"></button>`).join('');
  const steps = c.how.steps.map(([title, text], i) => `      <li class="step"><span class="step__n">${String(i + 1).padStart(2, '0')}</span><div><h3>${esc(title)}</h3><p>${esc(text)}</p></div></li>`).join('\n');
  const rules = c.admission.rules.map((r) => `        <li>${esc(r)}</li>`).join('\n');
  const faq = c.faq.items.map(([q, a], i) => `      <details class="faq-item"${i === 0 ? ' open' : ''}><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('\n');
  const safety = c.safety.items.map(([t, d]) => `      <div class="safe"><h3>${esc(t)}</h3><p>${esc(d)}</p></div>`).join('\n');
  const explore = c.lang === 'tr' ? {
    title: 'Test, rüya ve burçlar', cards: [
      ['letterbox','Seni en iyi kim tanıyor?', 'Kendinle ilgili 10 soruyu cevapla, linki arkadaşlarına gönder. Kaçını bildiklerini gör.', '/arkadaslik-testi/', 'Arkadaşlık testi hazırla', '/arkadaslik-testi/sorular/', 'Soruları gör'],
      ['moonpillow','Rüyanda ne gördün?', 'Aklında kalan bir ayrıntıyı ara. Belki bir yılan, belki de sana mesaj atan bir kedi.', '/ruya-tabirleri/', 'Sözlüğü aç', '/ruya-yorumla/', 'Rüyamı yorumla'],
      ['zodiacwheel','Sizin burçlar ne diyor?', 'Bugünün yorumunu oku ya da doğum haritanı çıkar, gezegenlerinin hangi burçta olduğunu gör.', '/burclar/', 'Burcumu seç', '/dogum-haritasi-hesaplama/', 'Doğum haritamı çıkar'],
    ],
  } : {
    title: 'Dreams and zodiac signs', cards: [
      ['moonpillow','What did you dream about?', 'Look up the detail you remember. Maybe it was a snake. Maybe it was a cat texting you.', '/en/dream-meaning/', 'Open the dictionary', '/en/dream-interpreter/', 'Read my dream'],
      ['zodiacwheel','What do your signs say?', 'Read today’s horoscope or look up your best friend’s sign and see what rings true.', '/en/zodiac/', 'Pick my sign', '/en/zodiac-compatibility/', 'Compare our signs'],
    ],
  };
  const guides = c.guides.links.map(([href, label]) => `        <li><a href="${href}">${esc(label)}</a></li>`).join('\n');
  const shots = [1, 2, 3, 4, 5].map((n, i) => `    <figure class="shot"><img src="/assets/images/screenshots/${c.shotLang}_${n}.png" alt="${esc(c.shots.alts[i])}" width="1242" height="2688" loading="lazy" decoding="async"></figure>`).join('\n');
  const legal = c.footer.legal.map(([href, label]) => `      <li><a href="${href}">${esc(label)}</a></li>`).join('\n');

  return `<!doctype html>
<html lang="${c.lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="business-profile-verification" content="Csjy0llHiw_49-HNpYDqcgcRc3h6UYKB5izjXlswPbQ">
<title>${esc(c.title)}</title>
<meta name="description" content="${esc(c.description)}">
<meta name="author" content="GÖKTİGİN BİLİŞİM TEKNOLOJİ LİMİTED ŞİRKETİ">
<meta name="publisher" content="GÖKTİGİN BİLİŞİM TEKNOLOJİ LİMİTED ŞİRKETİ">
<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1">
<meta name="theme-color" content="#E6F0E6">
<meta name="msapplication-TileColor" content="#E6F0E6">
<meta name="apple-mobile-web-app-status-bar-style" content="default">
<link rel="canonical" href="${c.url}">
<link rel="alternate" hreflang="tr" href="${site}/">
<link rel="alternate" hreflang="en" href="${site}/en/">
<link rel="alternate" hreflang="x-default" href="${site}/en/">
<link rel="alternate" type="application/rss+xml" title="Chaput" href="/feed.xml">
<link rel="alternate" type="text/plain" href="/llms.txt">
<meta property="og:type" content="website">
<meta property="og:locale" content="${c.ogLocale}">
<meta property="og:locale:alternate" content="${c.ogLocaleAlt}">
<meta property="og:title" content="${esc(c.ogTitle)}">
<meta property="og:description" content="${esc(c.ogDescription)}">
<meta property="og:url" content="${c.url}">
<meta property="og:site_name" content="Chaput">
<meta property="og:image" content="${site}/assets/home/og-${c.lang}.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(c.ogImageAlt)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(c.ogTitle)}">
<meta name="twitter:description" content="${esc(c.ogDescription)}">
<meta name="twitter:image" content="${site}/assets/home/og-${c.lang}.png">
<meta name="twitter:image:alt" content="${esc(c.ogImageAlt)}">
<script type="application/ld+json">
${JSON.stringify(schema(c), null, 2)}
</script>
<script>
(function () {
  // Language: a remembered choice wins, then the browser language. Crawlers and deep links stay put.
  try {
    var here = ${JSON.stringify(c.lang)};
    var q = location.search || '';
    if (/[?&]deeplink=/.test(q) || /^\\/(me|u|c|post|profile|approve)\\//.test(location.pathname)) return;
    if (/bot|crawler|spider|slurp|bingpreview|facebookexternalhit|lighthouse/i.test(navigator.userAgent || '')) return;
    var stored = '';
    try { stored = localStorage.getItem('chaput_site_language') || ''; } catch (_) {}
    var nav = (navigator.language || 'en').toLowerCase();
    var want = stored === 'tr' || stored === 'en' ? stored : (nav.indexOf('tr') === 0 ? 'tr' : 'en');
    if (want !== here) location.replace((want === 'tr' ? '/' : '/en/') + q + location.hash);
  } catch (_) {}
})();
</script>
<link rel="preload" href="/assets/fonts/QanelasLight.otf" as="font" type="font/otf" crossorigin>
<link rel="preload" href="/assets/fonts/QanelasRegular.otf" as="font" type="font/otf" crossorigin>
<link rel="stylesheet" href="/assets/home/home.css?v=${version}">
${headIcons}
<script type="importmap">{"imports":{"three":"/assets/home/vendor/three/three.module.min.js"}}</script>
</head>
<body data-lang="${c.lang}">
<a class="skip" href="#main">${esc(c.skip)}</a>
<header class="top">
  <a class="brand" href="${c.homeHref}" aria-label="Chaput">
    <img src="/assets/images/appicon.png" alt="" width="34" height="34">
    <span>Chaput</span>
  </a>
  <nav class="top__nav" aria-label="${esc(c.nav.label)}">
${c.nav.listings ? `    <a href="${c.listings.base}">${esc(c.nav.listings)}</a>\n` : ''}    <a href="#nasil">${esc(c.nav.how)}</a>
    <a href="#kabul">${esc(c.nav.admission)}</a>
    <a href="#oyunlar">${esc(c.nav.games)}</a>
    <a href="#kesfet">${esc(explore.title)}</a>
    <a href="#sss">${esc(c.nav.faq)}</a>
  </nav>
  <a class="lang" href="${other.href}" hreflang="${other.lang}" data-lang-switch="${other.lang}" aria-label="${esc(other.name)}">${esc(other.label)}</a>
  <a class="top__cta" href="#indir">${esc(c.nav.download)}</a>
</header>

<main id="main">
<div class="story">
  <section class="hero" aria-labelledby="h1">
    <p class="eyebrow">${esc(c.hero.eyebrow)}</p>
    <h1 id="h1">${c.hero.h1}</h1>
    <p class="lead">${esc(c.hero.lead)}</p>
    <ul class="chips">${c.hero.chips.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>
${storeButtons(c, 'hero')}
    <p class="hero__note">${esc(c.hero.note)}</p>
  </section>

  <div class="stage" id="stage">
    <div class="stage__sticky">
      <div class="stage__glow" aria-hidden="true"></div>
      <canvas id="tree" aria-hidden="true"></canvas>
      <div class="stage__card" id="stage-card" aria-hidden="true"><img src="/assets/home/avatars/w1.png" alt="" width="28" height="28"><span></span></div>
      <div class="stage__ui">
        <div class="pill" aria-hidden="true"><img src="/assets/home/avatars/w3.png" alt="" width="30" height="30"><span>${esc(c.hero.pill)}</span><b>+</b></div>
        <div class="swatches" role="group" aria-label="${esc(c.hero.treePicker)}">${swatches}</div>
      </div>
    </div>
  </div>

  <section class="panel" id="gelenek" data-scene="ribbons" aria-labelledby="h-tradition">
    <p class="eyebrow">${esc(c.tradition.eyebrow)}</p>
    <h2 id="h-tradition">${rich(c.tradition.title)}</h2>
    ${c.tradition.paras.map((p) => `<p>${esc(p)}</p>`).join('\n    ')}
  </section>

  <section class="panel" id="nasil" data-scene="tie" aria-labelledby="h-how">
    <p class="eyebrow">${esc(c.how.eyebrow)}</p>
    <h2 id="h-how">${rich(c.how.title)}</h2>
    <ol class="steps">
${steps}
    </ol>
  </section>

  <section class="panel" id="agac" data-scene="paint" aria-labelledby="h-tree">
    <p class="eyebrow">${esc(c.custom.eyebrow)}</p>
    <h2 id="h-tree">${rich(c.custom.title)}</h2>
    <p>${esc(c.custom.text)}</p>
    <p class="muted">${esc(c.custom.unlock)}</p>
  </section>
</div>

<section class="admission" id="kabul" aria-labelledby="h-adm">
  <div class="wrap admission__inner">
    <div class="admission__copy">
      ${figure('gate', plain(c.admission.title), 'hl--gate')}
      <p class="eyebrow">${esc(c.admission.eyebrow)}</p>
      <h2 id="h-adm">${rich(c.admission.title)}</h2>
      <p class="lead">${esc(c.admission.lead)}</p>
      <ul class="rules">
${rules}
      </ul>
      <p class="admission__why">${esc(c.admission.why)}</p>
    </div>
    <div class="candidate" id="candidate" aria-hidden="true">
      <div class="candidate__card">
        <img class="candidate__face" src="/assets/home/avatars/m1.png" alt="" width="104" height="104">
        <p class="candidate__q">${esc(c.admission.demoQuestion)}</p>
        <div class="voters">
          <span class="voter"><img src="/assets/home/avatars/w2.png" alt="" width="60" height="60"><i>✓</i></span>
          <span class="voter"><img src="/assets/home/avatars/w1.png" alt="" width="60" height="60"><i>✓</i></span>
          <span class="voter"><img src="/assets/home/avatars/w4.png" alt="" width="60" height="60"><i>✓</i></span>
        </div>
        <div class="meter"><span></span></div>
        <p class="candidate__count" data-template="${esc(c.admission.demoCount)}">${esc(c.admission.demoCount.replace('{count}', '0'))}</p>
        <p class="candidate__done">${esc(c.admission.demoDone)}</p>
      </div>
    </div>
  </div>
</section>

<section class="games" id="oyunlar" aria-labelledby="h-games">
  <div class="wrap">
    <p class="eyebrow">${esc(c.games.eyebrow)}</p>
    <h2 id="h-games">${rich(c.games.title)}</h2>
    <p class="lead">${esc(c.games.lead)}</p>
    <div class="games__grid">
      <article class="game game--rps">
        <div class="rps" aria-hidden="true"><span>✊</span><span>✋</span><span>✌️</span></div>
        <h3>${esc(c.games.rps.title)}</h3>
        <p>${esc(c.games.rps.text)}</p>
      </article>
      <article class="game game--hunt">
        <div class="code" aria-hidden="true"><span>7</span><span class="hid">4</span><span>3</span><span class="hid">9</span></div>
        <h3>${esc(c.games.hunt.title)}</h3>
        <p>${esc(c.games.hunt.text)}</p>
      </article>
    </div>
  </div>
</section>

${c.listings ? `<section class="listings" id="ilanlar" aria-labelledby="h-listings">
  <div class="wrap">
    <p class="eyebrow">${esc(c.listings.eyebrow)}</p>
    <h2 id="h-listings">${rich(c.listings.title)}</h2>
    <p class="lead">${esc(c.listings.lead)}</p>
    <div class="listings__grid">
${c.listings.items.map(([icon, title, text, href]) => `      <a class="listing-link" href="${href}"><span class="listing-link__icon" aria-hidden="true">${icon}</span><h3>${esc(title)}</h3><p>${esc(text)}</p></a>`).join('\n')}
    </div>
    <p class="listings__more"><a class="listings__all" href="${c.listings.base}">${esc(c.listings.all)} →</a><span>${esc(c.listings.note)}</span></p>
  </div>
</section>

` : ''}<section class="shots" aria-labelledby="h-shots">
  <div class="wrap">
    <p class="eyebrow">${esc(c.shots.eyebrow)}</p>
    <h2 id="h-shots">${rich(c.shots.title)}</h2>
  </div>
  <div class="shots__row" tabindex="0" role="region" aria-label="${esc(plain(c.shots.title))}">
    <div class="shots__strip">
${shots}
    </div>
  </div>
</section>

<section class="safety" id="guvenlik" aria-labelledby="h-safe">
  <div class="wrap">
    <p class="eyebrow">${esc(c.safety.eyebrow)}</p>
    <h2 id="h-safe">${rich(c.safety.title)}</h2>
    <p class="lead">${esc(c.safety.lead)}</p>
    <div class="safety__grid">
${safety}
    </div>
  </div>
</section>

<section class="discovery wrap" id="kesfet" aria-labelledby="h-explore">
  <h2 id="h-explore">${esc(explore.title)}</h2>
  <div class="discovery__grid"${explore.cards.length > 2 ? ' style="grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr))"' : ''}>${explore.cards.map(([fig,title,desc,href,label,tool,action]) => `<article class="discovery__card">
    <div data-hairline="${fig}" class="hl" aria-hidden="true"></div>
    <h3>${esc(title)}</h3><p>${esc(desc)}</p>
    <div class="discovery__links"><a href="${href}">${esc(label)} <span aria-hidden="true">↗</span></a><a href="${tool}">${esc(action)}</a></div>
  </article>`).join('')}</div>
</section>
<section class="faq" id="sss" aria-labelledby="h-faq">
  <div class="wrap faq__inner">
    <div class="faq__head">
      <p class="eyebrow">${esc(c.faq.eyebrow)}</p>
      <h2 id="h-faq">${rich(c.faq.title)}</h2>
      ${figure('recipebox', plain(c.faq.title), 'hl--faq')}
    </div>
    <div class="faq__list">
${faq}
    </div>
  </div>
</section>

<section class="download" id="indir" aria-labelledby="h-dl">
  <div class="wrap">
    <div class="appicon" id="appicon" aria-hidden="true">
      <div class="appicon__body"><img src="/assets/images/appicon.png" alt="" width="112" height="112" loading="lazy"></div>
      <span class="appicon__shadow"></span>
    </div>
    <h2 id="h-dl">${rich(c.download.title)}</h2>
    <p class="lead">${esc(c.download.lead)}</p>
${storeButtons(c, 'footer')}
  </div>
</section>
</main>

<footer class="foot">
  <div class="wrap">
    <div class="foot__card">
      <div class="foot__brand">
        <a class="brand" href="${c.homeHref}" aria-label="Chaput"><img src="/assets/images/appicon.png" alt="" width="34" height="34" loading="lazy"><span>Chaput</span></a>
        <p class="foot__tagline">${esc(c.footer.tagline)}</p>
        <div class="foot__stores">
          <a href="${ios}" data-store-target="ios" data-place="foot" target="_blank" rel="noopener noreferrer">App Store</a>
          <a href="${android}" class="app__button-play" data-store-target="android" data-place="foot" target="_blank" rel="noopener noreferrer">Google Play</a>
        </div>
      </div>
      <nav class="foot__col" aria-label="${esc(c.guides.title)}">
        <h3>${esc(c.guides.title)}</h3>
        <ul>
${guides}
        <li><a href="${c.lang === 'tr' ? '/tr' : ''}/chatgpt-support/">${c.lang === 'tr' ? 'Chaput LinkUp desteği' : 'Chaput LinkUp support'}</a></li>
        </ul>
      </nav>
      <nav class="foot__col" aria-label="${esc(c.footer.legalTitle)}">
        <h3>${esc(c.footer.legalTitle)}</h3>
        <ul>
${legal}
        </ul>
      </nav>
      ${figure('wishtree', c.lang === 'tr' ? 'Dallarına çaput bağlanmış bir ağaç' : 'A tree with cloth strips tied to its branches', 'hl--foot')}
    </div>
    <figure class="foot__quote" tabindex="0">
      <blockquote>“${esc(c.footer.quote)}”</blockquote>
      <figcaption class="foot__sign">
        <img src="/assets/home/ataturk-signature.svg" alt="${esc(c.footer.quoteBy)}" width="112" height="40" loading="lazy">
        <svg class="foot__heart" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7.5-4.6-9.6-9.3C.9 8.4 2.9 4.5 6.6 4.5c2.2 0 3.9 1.3 5.4 3.3 1.5-2 3.2-3.3 5.4-3.3 3.7 0 5.7 3.9 4.2 7.2C19.5 16.4 12 21 12 21z"/></svg>
      </figcaption>
    </figure>
    <p class="foot__made">${esc(c.footer.made).replace('Göktigin', '<a class="maker" href="https://goktigin.com" rel="noopener"><img src="/assets/home/goktigin.svg" alt="" width="14" height="15">Göktigin</a>')}<a class="foot__memorial" href="https://anitsayac.com" target="_blank" rel="noopener" aria-label="${esc(c.footer.memorialLabel)}" title="${esc(c.footer.memorialLabel)}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7.5-4.6-9.6-9.3C.9 8.4 2.9 4.5 6.6 4.5c2.2 0 3.9 1.3 5.4 3.3 1.5-2 3.2-3.3 5.4-3.3 3.7 0 5.7 3.9 4.2 7.2C19.5 16.4 12 21 12 21z"/></svg>${esc(c.footer.memorial)}</a></p>
  </div>
</footer>

<script type="application/json" id="home-data">${JSON.stringify({ cards: c.hero.cards, words: c.hero.words, trees: TREES, start: DEFAULT_TREE }).replace(/</g, '\\u003c')}</script>
<script src="/assets/home/home.js?v=${version}" defer></script>
<script src="/assets/home/hairline/hairline.js?v=${version}" defer></script>
<script type="module" src="/assets/home/tree.js?v=${version}"></script>
${protectedBlock}</body>
</html>
`;
}

// GitHub Pages serves this one file for every missing path, in both languages. It is written
// in Turkish; a small script switches it to English under /en/ (and the other listing bases)
// or for a reader whose browser is not Turkish.
function notFound() {
  const t = copy.tr.notFound, e = copy.en.notFound;
  const both = (k, tag = 'span') => `<${tag} data-tr="${esc(t[k])}" data-en="${esc(e[k])}">${esc(t[k])}</${tag}>`;
  return `<!doctype html>
<html lang="tr">
<head>
<meta charset="utf-8">
${deepLink404.trim()}
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(t.title)}</title>
<meta name="description" content="${esc(t.lead)}">
<meta name="robots" content="noindex, follow">
<meta name="theme-color" content="#E6F0E6">
${headIcons.trim()}
<link rel="stylesheet" href="/assets/home/home.css?v=${version}">
<style>
.nf { min-height: 100svh; display: grid; grid-template-rows: auto 1fr auto; }
.nf .top { position: static; background: none; box-shadow: none; }
.nf__main { display: grid; grid-template-columns: minmax(0, 1.1fr) minmax(0, 0.9fr); align-items: center; gap: clamp(16px, 4vw, 64px); width: min(1100px, 100%); margin: 0 auto; padding: 8px var(--pad) 40px; }
.nf .hl--404 { max-width: 660px; justify-self: center; margin: -40px 0; }
.nf__code { font-size: 12px; font-weight: 500; letter-spacing: 0.14em; color: var(--ink-2); margin-bottom: 16px; }
.nf h1 { font-size: clamp(34px, 4vw, 52px); margin-bottom: 16px; }
.nf h1 em { color: var(--accent); }
.nf__hint { margin-top: 10px; font-size: 13px; color: var(--ink-2); }
.nf__actions { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 26px; }
.nf__actions a { display: inline-flex; align-items: center; height: 46px; padding: 0 20px; border-radius: 14px; text-decoration: none; font-weight: 500; font-size: 15px; }
.nf__home { background: var(--ink); color: #fff; }
.nf__home:hover { background: var(--accent); }
.nf__app { border: 1px solid var(--line); color: var(--ink); }
.nf__app:hover { border-color: rgba(22, 20, 18, 0.3); }
.nf__foot { padding: 0 var(--pad) calc(22px + env(safe-area-inset-bottom, 0px)); text-align: center; font-size: 13px; color: var(--ink-2); }
@media (max-width: 860px) {
  .nf__main { grid-template-columns: 1fr; text-align: center; padding-top: 0; }
  .nf .hl--404 { max-width: 400px; margin: -34px 0 -44px; }
  .nf .lead { margin: 0 auto; }
  .nf__actions { justify-content: center; }
}
</style>
</head>
<body class="nf">
<header class="top">
  <a class="brand" href="/" data-home aria-label="Chaput"><img src="/assets/images/appicon.png" alt="" width="34" height="34"><span>Chaput</span></a>
</header>
<main class="nf__main">
  <div class="hl hl--404" data-hairline="lostchaput" role="img" aria-label="${esc(t.figure)}" data-tr-label="${esc(t.figure)}" data-en-label="${esc(e.figure)}"></div>
  <div>
    <p class="nf__code">404</p>
    <h1 data-tr="${esc(rich(t.heading))}" data-en="${esc(rich(e.heading))}">${rich(t.heading)}</h1>
    <p class="lead">${both('lead')}</p>
    <p class="nf__hint">${both('hint')}</p>
    <div class="nf__actions">
      <a class="nf__home" href="/" data-home>${both('home')}</a>
      <a class="nf__app" href="/#indir" data-app>${both('app')}</a>
    </div>
  </div>
</main>
<footer class="nf__foot">${both('made')}</footer>
<script>
(function () {
  var p = location.pathname;
  var enPath = /^\\/(en|de|es|fr|ru|sv|nb|da|fi|is)(\\/|$)/.test(p);
  var trPath = p === '/' || /^\\/(ilan|tr)(\\/|$)/.test(p);
  var lang = enPath ? 'en' : trPath ? 'tr' : (/^tr\b/i.test(navigator.language || '') ? 'tr' : 'en');
  if (lang === 'tr') return;
  document.documentElement.lang = 'en';
  document.title = ${JSON.stringify(e.title)};
  document.querySelectorAll('[data-en]').forEach(function (el) {
    if (el.tagName === 'H1') el.innerHTML = el.getAttribute('data-en'); else el.textContent = el.getAttribute('data-en');
  });
  var fig = document.querySelector('[data-en-label]');
  if (fig) fig.setAttribute('aria-label', fig.getAttribute('data-en-label'));
  document.querySelectorAll('[data-home]').forEach(function (a) { a.href = '/en/'; });
  document.querySelectorAll('[data-app]').forEach(function (a) { a.href = '/en/#indir'; });
})();
</script>
<script src="/assets/home/hairline/hairline.js?v=${version}" defer></script>
</body>
</html>
`;
}

const html = {
  tr: page(copy.tr, { href: '/en/', lang: 'en', label: 'EN', name: 'English' }),
  en: page(copy.en, { href: '/', lang: 'tr', label: 'TR', name: 'Türkçe' }),
};

await buildHairline();
await writeFile(join(root, 'index.html'), html.tr);
await mkdir(join(root, 'en'), { recursive: true });
await writeFile(join(root, 'en', 'index.html'), html.en);
await writeFile(join(root, '404.html'), notFound());
console.log(`Wrote index.html (tr), en/index.html (en) and 404.html${supportEmail ? '' : '. CHAPUT_SUPPORT_EMAIL not set, so the schema has no contactPoint'}.`);

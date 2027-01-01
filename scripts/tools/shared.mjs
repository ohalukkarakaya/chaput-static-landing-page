// Shared page shell for the dream dictionary, dream interpreter and zodiac pages.
// Same header, footer, fonts and store/analytics block as the homepage (home.css + protected.html),
// plus assets/tools/tools.css. Every page here is a plain static HTML file.
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { copy as homeCopy } from '../home-copy.mjs';

export const root = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
export const site = 'https://chaput.app';
export const ios = 'https://apps.apple.com/us/app/chaput/id6777180189';
export const android = 'https://play.google.com/store/apps/details?id=com.goktigin.chaput';
export const version = '5';
export const updated = '2026-12-07';
// Last substantive revision of dictionary navigation, sign profiles and compatibility readings.
export const catalogueUpdated = '2026-12-10';

const partials = join(root, 'scripts', 'home-partials');
const protectedBlock = await readFile(join(partials, 'protected.html'), 'utf8');
const headIcons = await readFile(join(partials, 'head-icons.html'), 'utf8');

export const esc = (s) => String(s ?? '')
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
export const rich = (s) => esc(s).replace(/\*([^*]+)\*/g, '<em>$1</em>');
export const plain = (s) => String(s).replace(/\*/g, '');
export const json = (o) => JSON.stringify(o).replace(/</g, '\\u003c');

const trMap = { ç: 'c', ğ: 'g', ı: 'i', i: 'i', ö: 'o', ş: 's', ü: 'u', â: 'a', î: 'i', û: 'u', é: 'e', è: 'e', ä: 'a', ë: 'e', ï: 'i' };
export function slugify(s, lang = 'tr') {
  return String(s).toLocaleLowerCase(lang === 'tr' ? 'tr' : 'en')
    .replace(/[çğıiöşüâîûéèäëï]/g, (c) => trMap[c] || c)
    .normalize('NFKD').replace(/[̀-ͯ]/g, '')
    .replace(/&/g, ' and ').replace(/['’]/g, '')
    .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
}

export async function write(path, html) {
  const file = join(root, path.replace(/^\//, ''), path.endsWith('/') ? 'index.html' : '');
  await mkdir(dirname(file), { recursive: true });
  await writeFile(file, html);
}

export const L = {
  tr: {
    lang: 'tr', locale: 'tr_TR', home: '/', skip: 'İçeriğe geç',
    nav: [['/ruya-tabirleri/', 'Rüya tabirleri'], ['/ruya-yorumla/', 'Rüya yorumla'], ['/burclar/', 'Burçlar'], ['/burc-uyumu/', 'Burç uyumu']],
    navLabel: 'Bölümler', download: 'Chaput’u indir', crumbHome: 'Chaput',
    iosSmall: 'İndir', playSmall: 'İndir',
    share: 'Arkadaşına gönder', copied: 'Bağlantı kopyalandı',
    footTools: 'Rüya ve burçlar',
    tools: [['/ruya-tabirleri/', 'Rüya tabirleri sözlüğü'], ['/ruya-yorumla/', 'Rüya yorumlama'], ['/burclar/', 'Burçlar ve günlük yorum'], ['/burc-uyumu/', 'Burç uyumu'], ['/yukselen-burc-hesaplama/', 'Yükselen burç hesaplama'], ['/hangi-burc/', 'Hangi burçtanım?']],
    disclaimer: 'Rüya tabirleri ve burç yorumları eğlence ve kendini dinlemek içindir. Geleceği bildirmez; önemli kararlarını bunlara göre verme.',
  },
  en: {
    lang: 'en', locale: 'en_US', home: '/en/', skip: 'Skip to content',
    nav: [['/en/dream-meaning/', 'Dream meanings'], ['/en/dream-interpreter/', 'Dream interpreter'], ['/en/zodiac/', 'Zodiac'], ['/en/zodiac-compatibility/', 'Compatibility']],
    navLabel: 'Sections', download: 'Get Chaput', crumbHome: 'Chaput',
    iosSmall: 'Download on the', playSmall: 'Get it on',
    share: 'Send to a friend', copied: 'Link copied',
    footTools: 'Dreams and zodiac',
    tools: [['/en/dream-meaning/', 'Dream dictionary'], ['/en/dream-interpreter/', 'Dream interpreter'], ['/en/zodiac/', 'Zodiac signs and daily horoscope'], ['/en/zodiac-compatibility/', 'Zodiac compatibility'], ['/en/rising-sign-calculator/', 'Rising sign calculator'], ['/en/what-is-my-zodiac-sign/', 'What is my zodiac sign?']],
    disclaimer: 'Dream meanings and horoscopes are for fun and for listening to yourself. They don’t predict the future, so don’t base big decisions on them.',
  },
};

const apple = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M16.37 12.6c.02 2.43 2.13 3.24 2.16 3.25-.02.06-.34 1.15-1.11 2.28-.67.98-1.36 1.95-2.45 1.97-1.07.02-1.42-.63-2.64-.63-1.23 0-1.61.61-2.62.65-1.05.04-1.85-1.06-2.52-2.03-1.38-1.99-2.43-5.62-1.02-8.07.7-1.22 1.95-1.99 3.31-2.01 1.03-.02 2 .7 2.63.7.63 0 1.81-.86 3.05-.73.52.02 1.98.21 2.92 1.58-.08.05-1.74 1.02-1.72 3.04M14.37 5.1c.56-.67.93-1.61.83-2.55-.8.03-1.77.53-2.35 1.2-.52.6-.97 1.55-.85 2.47.89.07 1.81-.45 2.37-1.12"/></svg>';
const play = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M4.2 2.6c-.2.2-.3.6-.3 1v16.8c0 .4.1.8.3 1l9.4-9.4zm10.6 8.2 2.9-2.9L5.6 1c-.3-.2-.6-.2-.8-.1zm0 2.4-9.9 9.9c.2.1.5.1.8-.1l12.1-6.9zm4.1-4.6-3.2 3.4 3.2 3.4 3.3-1.9c.9-.5.9-1.4 0-1.9z"/></svg>';

export function stores(lang, place) {
  const t = L[lang];
  return `<div class="stores">
  <a class="store store--ios" href="${ios}" data-store-target="ios" data-place="${place}" target="_blank" rel="noopener noreferrer">${apple}<span><small>${esc(t.iosSmall)}</small>App Store</span></a>
  <a class="store store--play app__button-play" href="${android}" data-store-target="android" data-place="${place}" target="_blank" rel="noopener noreferrer">${play}<span><small>${esc(t.playSmall)}</small>Google Play</span></a>
</div>`;
}

export const figure = (name, label, cls = '') => `<div class="hl ${cls}" data-hairline="${name}" role="img" aria-label="${esc(label)}"></div>`;

export function crumbs(lang, items) {
  const all = [[L[lang].home, L[lang].crumbHome], ...items];
  const html = `<nav class="crumbs" aria-label="${lang === 'tr' ? 'Sayfa yolu' : 'Breadcrumb'}"><ol>${all.map(([href, name], i) => i === all.length - 1
    ? `<li aria-current="page">${esc(name)}</li>`
    : `<li><a href="${href}">${esc(name)}</a></li>`).join('')}</ol></nav>`;
  const schema = {
    '@type': 'BreadcrumbList',
    itemListElement: all.map(([href, name], i) => ({ '@type': 'ListItem', position: i + 1, name, item: site + href })),
  };
  return { html, schema };
}

// The "theme" picks the page colours: dreams are lilac night, zodiac is warm sand.
const THEMES = {
  dream: { bg: '#E9E2F3', accent: '#6a44b0', theme: '#E9E2F3' },
  zodiac: { bg: '#F2E6D6', accent: '#b4561c', theme: '#F2E6D6' },
  guide: { bg: '#F5E6EA', accent: '#b23a68', theme: '#F5E6EA' },
  quiz: { bg: '#DFE9F7', accent: '#2350b0', theme: '#DFE9F7' },
};

/**
 * page({ lang, path, alt: {tr, en} paths, title, description, theme, schema: [nodes], body, scripts, ogImage })
 * colors: { bg, accent, theme } replaces the theme's own colours on that page.
 */
export function page(o) {
  const t = L[o.lang];
  const th = o.colors || THEMES[o.theme || 'dream'];
  const altTr = o.alt?.tr, altEn = o.alt?.en;
  const other = o.lang === 'tr' ? altEn : altTr;
  const otherLang = o.lang === 'tr' ? 'en' : 'tr';
  const foot = homeCopy[o.lang].footer;
  const legal = foot.legal.map(([href, label]) => `<li><a href="${href}">${esc(label)}</a></li>`).join('');
  const nav = o.nav || t.nav;
  const footTools = o.footTools || t.footTools;
  const disclaimer = o.disclaimer === undefined ? t.disclaimer : o.disclaimer;
  const tools = (o.tools || t.tools).map(([href, label]) => `<li><a href="${href}">${esc(label)}</a></li>`).join('');
  const graph = { '@context': 'https://schema.org', '@graph': o.schema || [] };
  const ogImage = o.ogImage || `${site}/assets/tools/og-${o.theme || 'dream'}-${o.lang}.png`;
  return `<!doctype html>
<html lang="${o.lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(o.title)}</title>
<meta name="description" content="${esc(o.description)}">
<meta name="robots" content="${o.noindex ? 'noindex, follow' : 'index, follow, max-image-preview:large, max-snippet:-1'}">
<meta name="theme-color" content="${th.theme}">
<meta name="apple-itunes-app" content="app-id=6777180189">
<link rel="canonical" href="${site}${o.path}">
${altTr ? `<link rel="alternate" hreflang="tr" href="${site}${altTr}">\n` : ''}${altEn ? `<link rel="alternate" hreflang="en" href="${site}${altEn}">\n<link rel="alternate" hreflang="x-default" href="${site}${altEn}">\n` : ''}<meta property="og:type" content="${o.ogType || 'article'}">
<meta property="og:locale" content="${t.locale}">
<meta property="og:site_name" content="Chaput">
<meta property="og:title" content="${esc(o.ogTitle || o.title)}">
<meta property="og:description" content="${esc(o.ogDescription || o.description)}">
<meta property="og:url" content="${site}${o.path}">
<meta property="og:image" content="${ogImage}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(o.ogTitle || o.title)}">
<meta name="twitter:description" content="${esc(o.ogDescription || o.description)}">
<meta name="twitter:image" content="${ogImage}">
<script type="application/ld+json">${json(graph)}</script>
<link rel="preload" href="/assets/fonts/QanelasLight.otf" as="font" type="font/otf" crossorigin>
<link rel="preload" href="/assets/fonts/QanelasRegular.otf" as="font" type="font/otf" crossorigin>
<link rel="stylesheet" href="/assets/home/home.css?v=15">
<link rel="stylesheet" href="/assets/tools/tools.css?v=${version}">
${(o.css || []).map((c) => `<link rel="stylesheet" href="${c}">\n`).join('')}<style>:root{--bg:${th.bg};--accent:${th.accent}}</style>
${headIcons}
</head>
<body class="tools tools--${o.theme || 'dream'}" data-lang="${o.lang}">
<a class="skip" href="#main">${esc(t.skip)}</a>
<header class="top is-scrolled">
  <a class="brand" href="${t.home}" aria-label="Chaput"><img src="/assets/images/appicon.png" alt="" width="34" height="34"><span>Chaput</span></a>
  <nav class="top__nav" aria-label="${esc(t.navLabel)}">
    ${nav.map(([href, label]) => `<a href="${href}"${o.path === href ? ' aria-current="page"' : o.path.startsWith(href) ? ' aria-current="location"' : ''}>${esc(label)}</a>`).join('\n    ')}
  </nav>
  ${other ? `<a class="lang" href="${other}" hreflang="${otherLang}" lang="${otherLang}">${otherLang.toUpperCase()}</a>` : ''}
  <a class="top__cta" href="#chaput-cta" data-place="header" data-store-now>${esc(t.download)}</a>
</header>
<main id="main" class="tmain">
${o.body}
</main>
<footer class="foot">
  <div class="wrap">
    ${disclaimer ? `<p class="tdisclaimer">${esc(disclaimer)}</p>` : ''}
    <div class="foot__card">
      <div class="foot__brand">
        <a class="brand" href="${t.home}" aria-label="Chaput"><img src="/assets/images/appicon.png" alt="" width="34" height="34" loading="lazy"><span>Chaput</span></a>
        <p class="foot__tagline">${esc(foot.tagline)}</p>
        <div class="foot__stores">
          <a href="${ios}" data-store-target="ios" data-place="foot" target="_blank" rel="noopener noreferrer">App Store</a>
          <a href="${android}" class="app__button-play" data-store-target="android" data-place="foot" target="_blank" rel="noopener noreferrer">Google Play</a>
        </div>
      </div>
      <nav class="foot__col" aria-label="${esc(footTools)}"><h3>${esc(footTools)}</h3><ul>${tools}</ul></nav>
      <nav class="foot__col" aria-label="${esc(foot.legalTitle)}"><h3>${esc(foot.legalTitle)}</h3><ul>${legal}</ul></nav>
    </div>
    <p class="foot__made">${esc(foot.made).replace('Göktigin', '<a class="maker" href="https://goktigin.com" rel="noopener"><img src="/assets/home/goktigin.svg" alt="" width="14" height="15">Göktigin</a>')}</p>
  </div>
</footer>
${o.bar === false ? '' : appBar(o.lang, o.theme || 'dream')}
${o.data ? `<script type="application/json" id="tool-data">${json(o.data)}</script>\n` : ''}<script src="/assets/tools/tools.js?v=${version}" defer></script>
${(o.scripts || []).map((s) => `<script src="${s.includes('?') ? s : `${s}?v=${version}`}" defer></script>`).join('\n')}
${protectedBlock}</body>
</html>
`;
}

const PROMPTS = {
  tr: {
    get: 'Uygulamayı indir', close: 'Kapat',
    dream: { title: 'Bu rüyayı *bir arkadaşına anlat*', text: 'Chaput’ta arkadaşının ağacına tek cümle yaz, cevabı aynı dalda gelsin.', bar: 'Rüyanı bir arkadaşına anlat' },
    zodiac: { bar: 'Arkadaşına yükselenini sor' },
    guide: { bar: 'Yeni arkadaşlarla tanış' },
  },
  en: {
    get: 'Get the app', close: 'Close',
    dream: { title: 'Tell *a friend* about this dream', text: 'Leave one line on a friend’s tree on Chaput. Their reply lands on the same branch.', bar: 'Tell a friend your dream' },
    zodiac: { bar: 'Ask a friend their rising sign' },
    guide: { bar: 'Meet new friends' },
  },
};

// [data-store-now]: on a phone tools.js sends the tap to that phone's store through the tracked
// store link; elsewhere (and without JavaScript) it jumps to the full card with both stores.

/** A short prompt inside the reading. The full hook card stays at the end of the page. */
export function inlineCta(lang, kind) {
  const p = PROMPTS[lang][kind];
  return `<aside class="tnudge" aria-label="Chaput">
  <img src="/assets/images/appicon.png" alt="" width="48" height="48" loading="lazy">
  <div><p class="tnudge__t">${rich(p.title)}</p><p class="tnudge__s">${esc(p.text)}</p></div>
  <a class="tbtn" href="#chaput-cta" data-place="inline" data-store-now>${esc(PROMPTS[lang].get)}</a>
</aside>`;
}

/** Full-width bottom bar for phones. Hidden until tools.js shows it. */
function appBar(lang, kind) {
  const p = PROMPTS[lang][kind] || PROMPTS[lang].dream;
  return `<aside class="appbar" aria-label="Chaput" hidden>
  <button type="button" class="appbar__x" aria-label="${esc(PROMPTS[lang].close)}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m7 7 10 10M17 7 7 17" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg></button>
  <img src="/assets/images/appicon.png" alt="" width="40" height="40" loading="lazy">
  <p><b>Chaput</b><span>${esc(p.bar)}</span></p>
  <a class="tbtn" href="#chaput-cta" data-place="bar" data-store-now>${esc(PROMPTS[lang].get)}</a>
</aside>`;
}

/** The Chaput hook card. `kind` picks the wording; every variant only promises what the app really does. */
export function hook(lang, kind = 'default', place = 'hook') {
  const H = HOOKS[lang][kind] || HOOKS[lang].default;
  return `<section class="hook" id="chaput-cta" aria-labelledby="hook-${place}">
  <div class="hook__text">
    <p class="eyebrow">${esc(HOOKS[lang].eyebrow)}</p>
    <h2 id="hook-${place}">${rich(H.title)}</h2>
    <p>${esc(H.text)}</p>
    <p class="hook__sub">${esc(HOOKS[lang].sub)}</p>
    ${stores(lang, place)}
    <a class="hook__more" href="${lang === 'tr' ? '/' : '/en/'}">${esc(HOOKS[lang].more)}</a>
  </div>
  ${figure('wishtree', HOOKS[lang].figure, 'hl--hook')}
</section>`;
}

const HOOKS = {
  tr: {
    eyebrow: 'Chaput',
    sub: 'Chaput, kadınların yön verdiği bir sosyal ağ. Herkesin profili üç boyutlu bir ağaç. Erkek kullanıcılar, üç kadın kullanıcı onaylayınca katılabiliyor.',
    more: 'Chaput nasıl çalışıyor?',
    figure: 'Dalında rengârenk çaputlar olan bir ağaç',
    default: { title: 'Rüyanı *birine anlat*', text: 'İyi bir rüyayı anlatmadan durmak zor. Chaput’ta en yakın arkadaşının ağacına tek cümlelik bir chaput bağla: “Dün gece rüyamda sen vardın.” Arkadaşın cevap verirse sohbeti başkaları da okuyabilir.' },
    conversation: { title: 'Bunu *kime anlatırdın?*', text: 'Bazı rüyaları sabah ilk iş bir arkadaşına anlatırsın. Chaput’ta onun ağacına “Bu gece rüyamda kim vardı, tahmin et” diye yazabilirsin. Cevabını aynı dalda görürsün.' },
    people: { title: 'Aklına gelen arkadaşına *bir satır yaz*', text: 'Sabah uyandığında aklına bir arkadaşın mı geldi? Chaput’ta onun ağacına bir cümle bırakabilirsin. “Bu sabah seni düşündüm” bile yeter.' },
    strange: { title: 'Bu rüya *anlatılmadan* kalmaz', text: 'Bu kadar tuhaf bir rüyayı tek başına taşıma. Chaput’ta arkadaşının ağacına bir chaput bağla, rüyanı ondan başka kim dinler?' },
    wish: { title: 'Dilek ağacından *doğan* uygulama', text: 'Chaput adını Anadolu’daki çaput bağlama geleneğinden alıyor. Uygulamada herkesin bir ağacı var ve arkadaşlarının ağacına dilek yerine tek cümle bağlıyorsun.' },
    zodiac: { title: 'Burcunu bilen *arkadaşlarla* tanış', text: 'Bazen sohbet küçük bir soruyla başlar. Chaput’ta arkadaşının ağacına bir chaput bağla: “Senin yükselen ne?” Cevap gelince o dal ikinizin hikâyesi olur.' },
    friends: { title: 'Arkadaşının ağacına *bir satır yaz*', text: 'Chaput’ta herkesin bir ağacı var. Arkadaşının ağacına tek cümle yazıp bağlıyorsun, cevabı da aynı dalda görüyorsun.' },
    fans: { title: 'Konsere birlikte gidecek *kız mı arıyorsun?*', text: 'Chaput’ta etkinlik ilanı aç, ilanı yalnızca kadın üyeler görsün. Aynı grubu seven bir kızın ağacına tek cümle yaz, cevabı aynı dalda gelsin.' },
    size: { title: 'Kombin için fikir soracak *kız kanka mı arıyorsun?*', text: 'Chaput’ta yeni kız arkadaşlarla tanış. Birinin ağacına tek cümle yaz: “Bu elbisenin altına ne giyerdin?” Cevabı aynı dalda gelsin.' },
    knit: { title: 'Birlikte örgü örecek *kız arkadaş mı arıyorsun?*', text: 'Chaput’ta etkinlik ilanı aç, ilanı yalnızca kadın üyeler görsün. Şişini ve ipini alan gelsin, buluşmayı birlikte planlayın.' },
    pair: { title: 'Arkadaşına *uyumunuzu* gönder', text: 'Bu sonucu en çok merak edecek kişi o arkadaşın. Chaput’ta onun ağacına bir chaput bağla, ne düşündüğünü sor.' },
  },
  en: {
    eyebrow: 'Chaput',
    sub: 'Chaput is a women-led social network where every profile is a 3D tree. Male users get in once three female users approve them.',
    more: 'How Chaput works',
    figure: 'A tree with colourful strips of cloth tied to its branches',
    default: { title: 'Tell *someone* your dream', text: 'A good dream is hard to keep to yourself. On Chaput you tie a one-line chaput to your best friend’s tree: “You were in my dream last night.” If they reply, others can read the conversation too.' },
    conversation: { title: 'Who would you *tell first?*', text: 'Some dreams are the first thing you tell a friend in the morning. On Chaput you can leave “Guess who was in my dream last night” on their tree. Their reply appears on the same branch.' },
    people: { title: 'Leave a line *for a friend*', text: 'Wake up thinking of a friend? Leave a line on their tree on Chaput. “Thought of you this morning” is plenty.' },
    strange: { title: 'A dream this odd *needs telling*', text: 'Don’t carry a dream this strange around alone. Tie a chaput to a friend’s tree on Chaput and tell them.' },
    wish: { title: 'An app born from *the wish tree*', text: 'Chaput is named after the Anatolian custom of tying a strip of cloth to a wish tree. In the app everyone has a tree, and you tie one line to a friend’s tree instead of a wish.' },
    zodiac: { title: 'Meet friends who *know their signs*', text: 'A small question can start a conversation. On Chaput, tie a chaput to a friend’s tree: “What’s your rising sign?” When they answer, that branch becomes your story.' },
    pair: { title: 'Send your *match* to your friend', text: 'The person most curious about this result is that friend. Tie a chaput to their tree on Chaput and ask what they think.' },
  },
};

export function shareButton(lang, text) {
  return `<button type="button" class="tshare" data-share="${esc(text)}" data-copied="${esc(L[lang].copied)}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12M7 8l5-5 5 5M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>${esc(L[lang].share)}</button>`;
}

export const organization = { '@type': 'Organization', '@id': `${site}/#organization`, name: 'Chaput', url: `${site}/`, logo: `${site}/assets/images/large-logo.png` };

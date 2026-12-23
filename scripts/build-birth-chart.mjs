// Builds the Turkish birth chart pages: /dogum-haritasi-hesaplama/, /ay-burcu-hesaplama/,
// /venus-burcu-hesaplama/ and /mars-burcu-hesaplama/. Copy: scripts/data/birth-chart-tr.mjs.
// The maths is assets/tools/birth-chart-core.js; check it with scripts/test-birth-chart.mjs.
import { createRequire } from 'node:module';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { root, site, esc, rich, plain, write, page, hook, crumbs, figure, organization } from './tools/shared.mjs';
import { FACTS, IDS, WORD, MONTHS, BASE, RISING, CHART, MOON as MOON_URL, VENUS as VENUS_URL, MARS as MARS_URL, ZODIAC_TOOLS, signUrl, cityOptions } from './tools/zodiac-data.mjs';
import { PLANET, HOUSES, ASPECT, MERCURY, VENUS, MARS, MOON, PAGES } from './data/birth-chart-tr.mjs';

const B = createRequire(import.meta.url)('../assets/tools/birth-chart-core.js');
const PUBLISHED = '2026-12-23';
const ASSET = '1'; // bump when birth-chart.js, birth-chart-core.js or birth-chart.css change
const FIRST_YEAR = 1930, THIS_YEAR = new Date().getFullYear();
const signs = Object.fromEntries(JSON.parse(await readFile(join(root, 'scripts', 'data', 'zodiac', 'signs.json'), 'utf8')).map((s) => [s.id, s.tr]));
const n = (id) => FACTS[id].tr;
const URLS = { chart: CHART, moon: MOON_URL, venus: VENUS_URL, mars: MARS_URL };
const CARDS = [
  ['chart', 'Doğum haritası', 'Gezegenlerinin, evlerinin ve açılarının tamamı.'],
  [null, 'Yükselen burç', 'İlk izlenimini anlatan burç.'],
  ['moon', 'Ay burcu', 'Duygularını anlatan burç.'],
  ['venus', 'Venüs burcu', 'Nasıl sevdiğini anlatan burç.'],
  ['mars', 'Mars burcu', 'Enerjini anlatan burç.'],
];

const opts = (list) => list.map(([v, t]) => `<option value="${v}">${esc(t)}</option>`).join('');
const pad = (x) => String(x).padStart(2, '0');
function form(kind) {
  const full = kind === 'chart' || kind === 'moon';
  return `<form class="zcalc bform" data-birth="${kind}">
  <noscript><p>Hesaplama için JavaScript’i aç.</p></noscript>
  <fieldset class="zinputs" disabled>
  <div class="bform__date" role="group" aria-label="Doğum tarihi">
    <label>Gün<select name="d" required><option value="">Gün</option>${opts(Array.from({ length: 31 }, (_, i) => [pad(i + 1), i + 1]))}</select></label>
    <label>Ay<select name="m" required><option value="">Ay</option>${opts(MONTHS.tr.map((m, i) => [pad(i + 1), m]))}</select></label>
    <label>Yıl<select name="y" required><option value="">Yıl</option>${opts(Array.from({ length: THIS_YEAR - FIRST_YEAR + 1 }, (_, i) => [THIS_YEAR - i, THIS_YEAR - i]))}</select></label>
  </div>${full ? `
  <div class="zcalc__row">
    <label>Doğum saati<input type="time" name="time" required></label>
    <label>Doğduğun şehir<select name="city">${cityOptions('tr')}</select></label>
  </div>
  <label class="bform__check"><input type="checkbox" name="unknown"> Doğum saatimi bilmiyorum</label>
  <label data-clock-choice hidden>Saatler o gün geri alındı, bu saat iki kez yaşandı. Hangisinde doğdun?<select name="occurrence"><option value="0">İlkinde (yaz saati)</option><option value="1">İkincisinde (kış saati)</option></select></label>` : ''}
  <p class="bform__error" role="alert" hidden></p>
  <button class="tbtn tbtn--big" type="submit">${esc(PAGES[kind].submit)}</button>
  <p class="zcalc__hint">Doğum bilgilerin sunucumuza gönderilmez, hesap bu cihazda yapılır.</p>
  </fieldset>
</form>
<div class="bout" data-birth-out aria-live="polite" tabindex="-1"></div>`;
}

const related = (kind) => `<section class="dsec"><h2>Diğer hesaplamalar</h2><ul class="dcards">${CARDS.filter(([k]) => k !== kind).map(([k, t, s]) => `<li><a class="dcard" href="${k ? URLS[k] : RISING.tr}"><span class="dcard__t">${esc(t)}</span><span class="dcard__s">${esc(s)}</span></a></li>`).join('')}</ul></section>`;
const faqHtml = (items) => `<section class="dsec"><h2>Sık sorulanlar</h2><div class="tfaq">${items.map(([q, a]) => `<details class="faq-item"><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}</div></section>`;
const defs = (rows) => `<dl class="bdefs">${rows.map(([t, d]) => `<div><dt>${esc(t)}</dt><dd>${esc(d)}</dd></div>`).join('')}</dl>`;
const signSections = (list) => `<div class="bsigns">${IDS.map((id) => `<section id="${signUrl('tr', id).split('/').at(-2)}"><h3><a href="${signUrl('tr', id)}">${esc(n(id))}</a></h3>${list(id)}</section>`).join('')}</div>`;

// When the planet entered each sign, by year, in Turkish time.
function yearTable(body, from, to) {
  const zone = 'Europe/Istanbul';
  const day = new Intl.DateTimeFormat('tr-TR', { timeZone: zone, day: 'numeric', month: 'long' });
  const rows = [];
  for (let y = from; y <= to; y++) {
    const start = B.dayBounds(`${y}-01-01`, zone)[0], end = B.dayBounds(`${y}-12-31`, zone)[1];
    const list = B.signsBetween(body, start, end);
    rows.push(`<tr><th scope="row">${y}</th><td>${list.map((v, i) => (i ? `${day.format(v.from)} <b>${n(v.sign)}</b>` : `Yıl başında <b>${n(v.sign)}</b>`)).join(', ')}</td></tr>`);
  }
  return `<div class="btable btable--years"><table><thead><tr><th scope="col">Yıl</th><th scope="col">Burca geçtiği gün</th></tr></thead><tbody>${rows.join('')}</tbody></table></div>`;
}

const GUIDE = {
  chart: () => `<section class="dsec"><h2>Haritanı nasıl okursun?</h2>
<p>Önce üç şeye bak: Güneş burcun genel karakterini, Ay burcun duygularını, yükselenin de insanların seni ilk gördüğünde ne düşündüğünü anlatır. Sonra Venüs ile Mars’a geç, aşkı ve enerjini orada bulursun.</p>
<p>Gezegen neyi, burç nasılını, ev de hayatının hangi alanını anlatır. Venüs’ün Başak burcunda ve 11. evdeyse sevgini küçük yardımlarla gösterdiğin ve bunu en çok arkadaşlarının yanında yaptığın söylenir.</p></section>
<section class="dsec"><h2>Gezegenlerin anlamı</h2>${defs(Object.values(PLANET))}</section>
<section class="dsec"><h2>12 ev ne anlatır?</h2>${defs(HOUSES.map(([t, d], i) => [`${i + 1}. ev: ${t}`, d[0].toLocaleUpperCase('tr') + d.slice(1) + '.']))}</section>
<section class="dsec"><h2>Açılar ne demek?</h2><p>Açı, iki gezegenin haritadaki uzaklığıdır. Aralarındaki derece belli sayılara yaklaşınca birbirlerini etkiledikleri düşünülür.</p>${defs(Object.values(ASPECT).map(([t, d]) => [t, `İki gezegen ${d}`]))}</section>`,
  moon: () => `<section class="dsec"><h2>12 Ay burcu: sana ne iyi gelir, ne kırar?</h2>${signSections((id) => `<p><b>İyi gelir:</b> ${esc(MOON[id][0])}</p><p><b>Kırar:</b> ${esc(MOON[id][1])}</p>`)}</section>`,
  venus: () => `<section class="dsec"><h2>12 Venüs burcunun anlamı</h2>${signSections((id) => `<p>${esc(VENUS[id][0])}</p><p><b>Kalbini kazanan:</b> ${esc(VENUS[id][1])}</p>`)}</section>
<section class="dsec"><h2>Yıllara göre Venüs burcu tablosu</h2><p>Doğduğun yılı bul. Doğum gününden önceki en son tarih, Venüs’ünün burcunu gösterir. Tarihler Türkiye saatine göredir.</p>${yearTable('venus', 1980, 2015)}</section>`,
  mars: () => `<section class="dsec"><h2>12 Mars burcunun anlamı</h2>${signSections((id) => `<p>${esc(MARS[id][0])}</p><p><b>Kızınca:</b> ${esc(MARS[id][1])}</p>`)}</section>
<section class="dsec"><h2>Yıllara göre Mars burcu tablosu</h2><p>Doğduğun yılı bul. Doğum gününden önceki en son tarih, Mars’ının burcunu gösterir. Tarihler Türkiye saatine göredir.</p>${yearTable('mars', 1980, 2015)}</section>`,
};

function data(kind) {
  const facts = Object.fromEntries(IDS.map((id) => [id, { n: n(id), u: signUrl('tr', id), el: FACTS[id].el }]));
  const text = {
    chart: { sun: Object.fromEntries(IDS.map((id) => [id, signs[id].short])), moon: Object.fromEntries(IDS.map((id) => [id, signs[id].moon])), rising: Object.fromEntries(IDS.map((id) => [id, signs[id].rising])), mercury: MERCURY, venus: VENUS, mars: MARS },
    moon: { moon: Object.fromEntries(IDS.map((id) => [id, signs[id].moon])) },
    venus: { venus: VENUS }, mars: { mars: MARS },
  }[kind];
  return { kind, facts, text, chartUrl: CHART, planet: PLANET, ...(kind === 'chart' && { houses: HOUSES, aspect: ASPECT, elements: Object.fromEntries(['fire', 'earth', 'air', 'water'].map((e) => [e, WORD.tr[e]])) }) };
}

for (const kind of Object.keys(PAGES)) {
  const p = PAGES[kind], path = URLS[kind];
  const c = crumbs('tr', [[BASE.tr, 'Burçlar'], [path, p.eyebrow]]);
  const body = `<section class="thero thero--zodiac wrap">
  <div class="thero__text">${c.html}<h1>${rich(p.h1)}</h1><p class="lead">${esc(p.lead)}</p></div>
  ${figure('zodiacwheel', p.eyebrow, 'hl--hero')}
</section>
<div class="wrap wrap--narrow">
${form(kind)}
${kind === 'moon' ? '<section class="dsec" data-moon-now hidden><h2>Ay bugün hangi burçta?</h2><p></p></section>' : ''}
${hook('tr', 'zodiac', kind)}
${GUIDE[kind]()}
${related(kind)}
${faqHtml(p.faq)}
</div>`;
  await write(path, page({
    lang: 'tr', path, alt: { tr: path }, theme: 'zodiac', ogType: 'website', title: p.title, description: p.desc,
    schema: [c.schema,
      { '@type': 'WebApplication', name: plain(p.eyebrow), url: site + path, description: p.desc, applicationCategory: 'LifestyleApplication', operatingSystem: 'Any', offers: { '@type': 'Offer', price: '0', priceCurrency: 'TRY' }, inLanguage: 'tr', datePublished: PUBLISHED, dateModified: PUBLISHED, publisher: organization },
      { '@type': 'FAQPage', mainEntity: p.faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }],
    body, data: data(kind), tools: ZODIAC_TOOLS, css: [`/assets/tools/birth-chart.css?v=${ASSET}`],
    scripts: ['/assets/tools/vendor/astronomy-2.1.19.min.js', `/assets/tools/birth-chart-core.js?v=${ASSET}`, `/assets/tools/birth-chart.js?v=${ASSET}`],
  }));
}
console.log('Birth chart, Moon, Venus and Mars pages written.');

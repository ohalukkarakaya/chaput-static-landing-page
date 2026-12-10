// Builds the zodiac pages from scripts/data/zodiac/{signs,daily,pairs}.json.
//   Turkish: /burclar/, /burclar/<koc-burcu>/, /burc-uyumu/, /burc-uyumu/<koc-ve-aslan>/,
//            /yukselen-burc-hesaplama/, /hangi-burc/
//   English: /en/zodiac/, /en/zodiac/<aries>/, /en/zodiac-compatibility/, /en/zodiac-compatibility/<aries-and-leo>/,
//            /en/rising-sign-calculator/, /en/what-is-my-zodiac-sign/
// The daily horoscope, the calculators and the compatibility picker run in assets/tools/zodiac.js.
import { readFile, rm } from 'node:fs/promises';
import { join } from 'node:path';
import { root, site, updated, catalogueUpdated, esc, rich, slugify, write, page, hook, crumbs, figure, shareButton, organization } from './tools/shared.mjs';

import dailyReading from '../assets/tools/zodiac.js';

// The snapshot carries its own date when a reader has JavaScript turned off.
const snapshot = new Date();
const snapshotDay = snapshot.toISOString().slice(0, 10);
const dir = join(root, 'scripts', 'data', 'zodiac');
const signs = JSON.parse(await readFile(join(dir, 'signs.json'), 'utf8'));
const daily = JSON.parse(await readFile(join(dir, 'daily.json'), 'utf8'));
const pairs = JSON.parse(await readFile(join(dir, 'pairs.json'), 'utf8'));

// Static facts: tropical dates (month, day of the first and last day), element, modality, ruler.
const FACTS = {
  aries: { g: '♈', from: [3, 21], to: [4, 19], el: 'fire', mo: 'cardinal', pl: 'mars', tr: 'Koç', en: 'Aries' },
  taurus: { g: '♉', from: [4, 20], to: [5, 20], el: 'earth', mo: 'fixed', pl: 'venus', tr: 'Boğa', en: 'Taurus' },
  gemini: { g: '♊', from: [5, 21], to: [6, 20], el: 'air', mo: 'mutable', pl: 'mercury', tr: 'İkizler', en: 'Gemini' },
  cancer: { g: '♋', from: [6, 21], to: [7, 22], el: 'water', mo: 'cardinal', pl: 'moon', tr: 'Yengeç', en: 'Cancer' },
  leo: { g: '♌', from: [7, 23], to: [8, 22], el: 'fire', mo: 'fixed', pl: 'sun', tr: 'Aslan', en: 'Leo' },
  virgo: { g: '♍', from: [8, 23], to: [9, 22], el: 'earth', mo: 'mutable', pl: 'mercury', tr: 'Başak', en: 'Virgo' },
  libra: { g: '♎', from: [9, 23], to: [10, 22], el: 'air', mo: 'cardinal', pl: 'venus', tr: 'Terazi', en: 'Libra' },
  scorpio: { g: '♏', from: [10, 23], to: [11, 21], el: 'water', mo: 'fixed', pl: 'pluto', tr: 'Akrep', en: 'Scorpio' },
  sagittarius: { g: '♐', from: [11, 22], to: [12, 21], el: 'fire', mo: 'mutable', pl: 'jupiter', tr: 'Yay', en: 'Sagittarius' },
  capricorn: { g: '♑', from: [12, 22], to: [1, 19], el: 'earth', mo: 'cardinal', pl: 'saturn', tr: 'Oğlak', en: 'Capricorn' },
  aquarius: { g: '♒', from: [1, 20], to: [2, 18], el: 'air', mo: 'fixed', pl: 'uranus', tr: 'Kova', en: 'Aquarius' },
  pisces: { g: '♓', from: [2, 19], to: [3, 20], el: 'water', mo: 'mutable', pl: 'neptune', tr: 'Balık', en: 'Pisces' },
};
const IDS = Object.keys(FACTS);
const WORD = {
  tr: { fire: 'Ateş', earth: 'Toprak', air: 'Hava', water: 'Su', cardinal: 'Öncü', fixed: 'Sabit', mutable: 'Değişken', mars: 'Mars', venus: 'Venüs', mercury: 'Merkür', moon: 'Ay', sun: 'Güneş', pluto: 'Plüton', jupiter: 'Jüpiter', saturn: 'Satürn', uranus: 'Uranüs', neptune: 'Neptün' },
  en: { fire: 'Fire', earth: 'Earth', air: 'Air', water: 'Water', cardinal: 'Cardinal', fixed: 'Fixed', mutable: 'Mutable', mars: 'Mars', venus: 'Venus', mercury: 'Mercury', moon: 'Moon', sun: 'Sun', pluto: 'Pluto', jupiter: 'Jupiter', saturn: 'Saturn', uranus: 'Uranus', neptune: 'Neptune' },
};
const MONTHS = {
  tr: ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'],
  en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
};
const dateText = (lang, [m, d]) => (lang === 'tr' ? `${d} ${MONTHS.tr[m - 1]}` : `${MONTHS.en[m - 1]} ${d}`);
const range = (lang, id) => `${dateText(lang, FACTS[id].from)} – ${dateText(lang, FACTS[id].to)}`;
const name = (lang, id) => FACTS[id][lang];

const BASE = { tr: '/burclar/', en: '/en/zodiac/' };
const PAIRS = { tr: '/burc-uyumu/', en: '/en/zodiac-compatibility/' };
const RISING = { tr: '/yukselen-burc-hesaplama/', en: '/en/rising-sign-calculator/' };
const FIND = { tr: '/hangi-burc/', en: '/en/what-is-my-zodiac-sign/' };
const signUrl = (lang, id) => `${BASE[lang]}${lang === 'tr' ? slugify(`${FACTS[id].tr} burcu`) : id}/`;
const pairUrl = (lang, a, b) => {
  const [x, y] = IDS.indexOf(a) <= IDS.indexOf(b) ? [a, b] : [b, a];
  return `${PAIRS[lang]}${lang === 'tr' ? slugify(`${FACTS[x].tr} ve ${FACTS[y].tr}`) : `${x}-and-${y}`}/`;
};
const pairOf = (a, b) => pairs.find((p) => (p.a === a && p.b === b) || (p.a === b && p.b === a));
const SIGN = Object.fromEntries(signs.map((s) => [s.id, s]));

const T = {
  tr: {
    crumb: 'Burçlar', pairsCrumb: 'Burç uyumu',
    hubTitle: 'Günlük burç yorumları ve burç özellikleri | Chaput',
    hubDesc: 'Burcunu seçip bugünün aşk, arkadaşlık veya iş yorumunu oku. Burcundan emin değilsen doğum gününe göre tarih aralığını bul.',
    hubEyebrow: 'Burçlar', hubH1: 'Günlük *burç yorumları*',
    hubLead: 'Burcunu seçip bugünün yorumunu oku. İstersen bir arkadaşının burcunu da seç, ikiniz için yazılanlar ne kadar tanıdık geliyor bir bak.',
    find: 'Doğum günün ne zaman?', day: 'Gün', month: 'Ay', findBtn: 'Burcumu göster',
    tools: [[RISING.tr, 'Yükselen burç hesaplama', 'Doğum saatin ve şehrinle yükselenini, güneş ve ay burcunu bul.'], [PAIRS.tr, 'Burç uyumu', 'İki burcun arkadaşlıkta ve aşkta nasıl anlaştığına bak.'], [FIND.tr, 'Hangi burçtanım?', 'Doğum tarihini seç, burcunu ve dekanını öğren.']],
    signsH: 'Burçlar ve tarihleri', toolsH: 'Burç araçları',
    signTitle: '{n} burcu günlük yorumu ve özellikleri | Chaput',
    facts: { dates: 'Tarihler', el: 'Element', mo: 'Nitelik', pl: 'Yönetici gezegen', opp: 'Karşıt burç' },
    dailyH: '{n} burcu günlük yorumu', dailyTabs: ['Genel', 'Arkadaşlık', 'Aşk', 'Okul ve iş'], lucky: 'Şanslı renk', luckyN: 'Şanslı sayı', tip: 'Günün önerisi', match: 'Günün burç eşleşmesi',
    dailyNote: 'Burcuna ve takvim gününe göre Chaput’un yorumlarından bir seçki görüyorsun.',
    aboutH: '{n} burcu nasıldır?', strengths: 'Güçlü yanları', challenges: 'Zorlandığı yerler',
    friendH: 'Arkadaş olarak {n}', loveH: 'Aşkta {n}', workH: 'Okulda ve işte {n}', decansH: '{n} burcunun dekanları',
    risingH: 'Yükselen {n} ne demek?', moonH: 'Ay burcu {n} ne demek?', giftH: '{n} arkadaşına hediye',
    compatH: '{n} burcu uyumu', faqH: 'Sık sorulanlar',
    colors: ['kırmızı', 'turuncu', 'sarı', 'yeşil', 'turkuaz', 'mavi', 'lacivert', 'mor', 'pembe', 'beyaz', 'krem', 'altın'],
    pairsTitle: 'Burç uyumu: Arkadaşlık ve aşk | Chaput',
    pairsDesc: 'Burcunu ve arkadaşının burcunu seç, arkadaşlıkta ve aşkta nasıl anlaştığınızı gör. 78 burç ikilisi, puanları ve ipuçları.',
    pairsEyebrow: 'Burç uyumu', pairsH1: '*Burç uyumu*',
    pairsLead: 'Kendi burcunu ve merak ettiğin burcu seç. Birlikte nelerden hoşlanabileceğinizi ve hangi konularda anlaşmakta zorlanabileceğinizi oku.',
    you: 'Senin burcun', friend: 'Arkadaşının burcu', pairBtn: 'Uyumumuzu göster', allPairs: 'Bütün burç ikilileri',
    pairTitle: '{a} ve {b} uyumu: Arkadaşlık ve aşk | Chaput',
    pairH1: '{a} ve {b} *uyumu*', score: 'Uyum puanı', friendshipH: 'Arkadaşlıkta', loveH2: 'Aşkta', sparkH: 'Birlikte en sevdikleri', watchH: 'Dikkat edecekleri', tipH: 'Küçük bir ipucu',
    otherPairs: '{n} burcunun diğer uyumları',
    risingTitle: 'Yükselen Burç Hesaplama: Doğum Saatine Göre Yükselenin | Chaput',
    risingDesc: 'Doğum tarihin, saatin ve şehrinle yükselen burcunu, güneş burcunu ve ay burcunu hemen hesapla. Ücretsiz, kayıt yok, her şey tarayıcında.',
    risingEyebrow: 'Yükselen burç hesaplama', risingH1: 'Yükselen burcun *hangisi?*',
    risingLead: 'Doğum tarihini, saatini ve doğduğun şehri gir. Güneş, ay ve yükselen burcunu tarayıcında hesaplayalım; hiçbir bilgi bir yere gönderilmez.',
    date: 'Doğum tarihi', time: 'Doğum saati', city: 'Doğduğun şehir', calc: 'Hesapla',
    risingHint: 'Doğum saatini bilmiyorsan yaklaşık bir saat gir. Yükselen burç yaklaşık iki saatte bir değiştiği için sonuç birkaç burç kayabilir.',
    sun: 'Güneş burcu', moon: 'Ay burcu', rising: 'Yükselen',
    risingGuide: [
      ['Yükselen burç nedir?', 'Yükselen burç, doğduğun anda doğu ufkunda yükselen burçtur. İnsanların seni ilk tanıdığında gördüğü tarzı, ilk izlenimi ve hayata yaklaşımını anlattığı söylenir. Güneş burcun kim olduğunu, yükselen burcun ise nasıl göründüğünü anlatır derler.'],
      ['Yükselen burç nasıl hesaplanır?', 'Doğduğun saat ve yerin enlem-boylamı kullanılarak o anki yerel yıldız zamanı bulunur, ardından doğu ufkunun hangi burç derecesine denk geldiği hesaplanır. Bu araç bu hesabı senin için tarayıcında yapar.'],
      ['Ay burcu ne anlatır?', 'Ay burcu, doğduğun anda Ay’ın bulunduğu burçtur. Duygularını, neye ihtiyaç duyduğunu ve kendini nerede güvende hissettiğini anlattığı kabul edilir.'],
    ],
    findTitle: 'Hangi Burçtanım? Doğum Tarihine Göre Burç Hesaplama | Chaput',
    findDesc: 'Doğum tarihini seç, burcunu ve dekanını hemen öğren. Ay ay burç tarihleri tablosu ve sınır günlerinde doğanlar için açıklama.',
    findEyebrow: 'Burç hesaplama', findH1: 'Hangi *burçtansın?*',
    findLead: 'Doğum gününü seç, burcunu ve dekanını söyleyelim. Aşağıda her ayın hangi burçlara düştüğünü de görebilirsin.',
    tableH: 'Burç tarihleri tablosu', tableCols: ['Burç', 'Tarihler', 'Element'],
    cuspH: 'Sınır günlerinde doğanlar', cusp: 'Güneş bir burçtan ötekine her yıl aynı saatte geçmez. Burç değişiminin olduğu günlerde doğduysan doğum saatine göre iki burçtan birinde olabilirsin. Kesin sonuç için yükselen burç hesaplamadaki güneş burcuna bak; o hesap doğum saatini de kullanır.',
    monthH: '{m} hangi burç?', monthT: '{m} ayında doğanlar {a1} ve {b1} burcudur: {r1} arası {a}, {r2} arası {b}.',
    dashboardFaq: [
      ['12 burç sırası nasıl?', 'Koç, Boğa, İkizler, Yengeç, Aslan, Başak, Terazi, Akrep, Yay, Oğlak, Kova ve Balık. Burç yılı ilkbahar ekinoksunda Koç ile başlar.'],
      ['Burç elementleri nelerdir?', 'Ateş (Koç, Aslan, Yay), Toprak (Boğa, Başak, Oğlak), Hava (İkizler, Terazi, Kova) ve Su (Yengeç, Akrep, Balık). Aynı elementteki burçların birbirini kolay anladığı söylenir.'],
      ['Burç yorumları gerçek mi?', 'Burç yorumları geleceği bildirmez. Ama kendini ve arkadaşlarını farklı bir açıdan düşünmek için eğlenceli bir bahane olabilir.'],
    ],
  },
  en: {
    crumb: 'Zodiac', pairsCrumb: 'Compatibility',
    hubTitle: 'Daily horoscopes for all 12 zodiac signs | Chaput',
    hubDesc: 'Choose your sign for today’s reading on love, friendship or work. If you’re unsure of your sign, look up your birthday in the zodiac calendar.',
    hubEyebrow: 'Zodiac', hubH1: 'Daily *horoscopes*',
    hubLead: 'Pick your sign for today’s reading, then look up a friend’s. Does the description sound like the two of you?',
    find: 'When is your birthday?', day: 'Day', month: 'Month', findBtn: 'Show my sign',
    tools: [[RISING.en, 'Rising sign calculator', 'Find your rising, sun and moon sign from your birth time and city.'], [PAIRS.en, 'Zodiac compatibility', 'See how two signs get on as friends and in love.'], [FIND.en, 'What is my zodiac sign?', 'Pick your birthday and see your sign and decan.']],
    signsH: 'The 12 signs', toolsH: 'Zodiac tools',
    signTitle: '{n} daily horoscope, dates and traits | Chaput',
    facts: { dates: 'Dates', el: 'Element', mo: 'Modality', pl: 'Ruling planet', opp: 'Opposite sign' },
    dailyH: '{n} daily horoscope', dailyTabs: ['General', 'Friends', 'Love', 'School and work'], lucky: 'Lucky colour', luckyN: 'Lucky number', tip: 'Idea for today', match: 'Sign pairing for today',
    dailyNote: 'Your sign and the calendar date determine which of Chaput’s readings appear here.',
    aboutH: 'What is {n} like?', strengths: 'Strengths', challenges: 'Where it struggles',
    friendH: '{n} as a friend', loveH: '{n} in love', workH: '{n} at school and work', decansH: 'The decans of {n}',
    risingH: 'What does {n} rising mean?', moonH: 'What does a {n} moon mean?', giftH: 'A gift for your {n} friend',
    compatH: '{n} compatibility', faqH: 'Common questions',
    colors: ['red', 'orange', 'yellow', 'green', 'turquoise', 'blue', 'navy', 'purple', 'pink', 'white', 'cream', 'gold'],
    pairsTitle: 'Zodiac compatibility in friendship and love | Chaput',
    pairsDesc: 'Pick your sign and your friend’s sign and see how you get on as friends and in love. All 78 sign pairs, with scores and tips.',
    pairsEyebrow: 'Zodiac compatibility', pairsH1: '*Zodiac compatibility*',
    pairsLead: 'Pick two signs to read about the plans you might enjoy together and the things you might see differently.',
    you: 'Your sign', friend: 'Your friend’s sign', pairBtn: 'Show our match', allPairs: 'Browse all sign pairs',
    pairTitle: '{a} and {b} compatibility | Chaput',
    pairH1: '{a} and {b} *compatibility*', score: 'Compatibility score', friendshipH: 'As friends', loveH2: 'In love', sparkH: 'What they love doing together', watchH: 'What to watch for', tipH: 'One small tip',
    otherPairs: 'Other {n} matches',
    risingTitle: 'Rising Sign Calculator: Find Your Ascendant by Birth Time | Chaput',
    risingDesc: 'Work out your rising sign, sun sign and moon sign from your birth date, time and city. Free, no sign-up, everything runs in your browser.',
    risingEyebrow: 'Rising sign calculator', risingH1: 'What is your *rising sign?*',
    risingLead: 'Enter your birth date, time and the city you were born in. We work out your sun, moon and rising signs in your browser; nothing is sent anywhere.',
    date: 'Birth date', time: 'Birth time', city: 'Birth city', calc: 'Calculate',
    risingHint: 'If you don’t know your birth time, enter a rough one. The rising sign changes about every two hours, so the result may shift by a sign or two.',
    sun: 'Sun sign', moon: 'Moon sign', rising: 'Rising',
    risingGuide: [
      ['What is a rising sign?', 'Your rising sign, or ascendant, is the sign rising on the eastern horizon at the moment you were born. It is said to describe your style, the first impression you make and how you approach life. Your sun sign is who you are; your rising is how you come across.'],
      ['How is the rising sign calculated?', 'Your birth time and the latitude and longitude of your birthplace give the local sidereal time, and from that the degree of the zodiac on the eastern horizon. This tool does that maths for you in your browser.'],
      ['What does the moon sign say?', 'Your moon sign is the sign the Moon was in when you were born. It is said to describe your feelings, what you need and where you feel safe.'],
    ],
    findTitle: 'What Is My Zodiac Sign? Find Your Sign by Birthday | Chaput',
    findDesc: 'Pick your birthday and see your zodiac sign and decan. A month-by-month table of zodiac dates and a note for people born on the cusp.',
    findEyebrow: 'Zodiac sign finder', findH1: 'What is *your sign?*',
    findLead: 'Pick your birthday and we’ll tell you your sign and decan. Below you can also see which signs each month falls into.',
    tableH: 'Zodiac dates table', tableCols: ['Sign', 'Dates', 'Element'],
    cuspH: 'Born on the cusp', cusp: 'The Sun doesn’t change signs at the same hour every year. If you were born on a day when the sign changes, you may belong to either sign depending on your birth time. For a precise answer, check the sun sign in the rising sign calculator, which also uses your birth time.',
    monthH: 'What sign is {m}?', monthT: 'People born in {m} are {a1} or {b1}: {a} from {r1}, {b} from {r2}.',
    dashboardFaq: [
      ['What is the order of the 12 zodiac signs?', 'Aries, Taurus, Gemini, Cancer, Leo, Virgo, Libra, Scorpio, Sagittarius, Capricorn, Aquarius and Pisces. The zodiac year starts with Aries at the spring equinox.'],
      ['What are the zodiac elements?', 'Fire (Aries, Leo, Sagittarius), Earth (Taurus, Virgo, Capricorn), Air (Gemini, Libra, Aquarius) and Water (Cancer, Scorpio, Pisces). Signs of the same element are said to understand each other easily.'],
      ['Are horoscopes real?', 'Horoscopes don’t predict the future. But they can be a fun excuse to think about yourself and your friends from a new angle.'],
    ],
  },
};
const fill = (s, o) => String(s).replace(/\{(\w+)\}/g, (_, k) => (o[k] ?? `{${k}}`));
const faqSchema = (items) => ({ '@type': 'FAQPage', mainEntity: items.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) });
const faqBlock = (items) => `<div class="tfaq">${items.map(([q, a]) => `<details class="faq-item"><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}</div>`;
const plainT = (s) => s.replace(/\*/g, '');
const opposite = (id) => IDS[(IDS.indexOf(id) + 6) % 12];

const dailyAnchor = lang => lang === 'tr' ? '#gunluk-yorum' : '#daily-horoscope';

function signGrid(lang, dailyLinks = false) {
  return `<ul class="zgrid">${IDS.map((id) => `<li><a href="${signUrl(lang, id)}${dailyLinks ? dailyAnchor(lang) : ''}"><span class="zg" aria-hidden="true">${FACTS[id].g}&#xFE0E;</span><b>${esc(name(lang, id))}</b><span>${esc(range(lang, id))}</span></a></li>`).join('')}</ul>`;
}
function toolCards(lang) {
  return `<ul class="dcards">${T[lang].tools.map(([href, t, s]) => `<li><a class="dcard" href="${href}"><span class="dcard__t">${esc(t)}</span><span class="dcard__s">${esc(s)}</span></a></li>`).join('')}</ul>`;
}
function finder(lang, place) {
  const t = T[lang];
  return `<form class="zcalc" data-zfind="${place}">
  <p class="zcalc__hint">${esc(t.find)}</p>
  <div class="zcalc__row">
    <label>${esc(t.day)}<select name="d">${Array.from({ length: 31 }, (_, i) => `<option${i === 0 ? ' selected' : ''}>${i + 1}</option>`).join('')}</select></label>
    <label>${esc(t.month)}<select name="m">${MONTHS[lang].map((m, i) => `<option value="${i + 1}">${esc(m)}</option>`).join('')}</select></label>
  </div>
  <button class="tbtn" type="submit">${esc(t.findBtn)}</button>
  <div data-zout aria-live="polite"></div>
</form>`;
}

// Calendar boundaries used in the sign profiles, expressed as month * 100 + day.
const DECANS = [[331,411],[430,511],[601,611],[702,713],[802,813],[903,913],
  [1003,1013],[1102,1112],[1202,1212],[101,111],[130,209],[301,311]];

function clientData(lang, feature, id) {
  const facts = Object.fromEntries(IDS.map((key, i) => [key, {
    n: name(lang, key), u: signUrl(lang, key), from: FACTS[key].from,
    ...(feature === 'daily' && { pair: pairUrl(lang, id, key) }),
    ...(feature === 'find' && { cuts: DECANS[i], decans: SIGN[key][lang].decans }),
  }]));
  if (feature === 'pair') return { pairs: pairs.map(p => ({ a: p.a, b: p.b, u: pairUrl(lang, p.a, p.b) })) };
  if (feature === 'daily') {
    const element = FACTS[id].el;
    const pool = Object.fromEntries([element, 'friends', 'love', 'work', 'self', 'tip'].map(key => [key, daily[lang][key]]));
    return { facts, pool, element, colors: T[lang].colors, tabs: T[lang].dailyTabs,
      labels: [T[lang].lucky, T[lang].luckyN, T[lang].tip, T[lang].match] };
  }
  return { facts };
}

async function hub(lang) {
  const t = T[lang];
  const c = crumbs(lang, [[BASE[lang], t.crumb]]);
  const body = `<section class="thero thero--zodiac wrap">
  <div class="thero__text">
    ${c.html}
    <p class="eyebrow">${esc(t.hubEyebrow)}</p>
    <h1>${rich(t.hubH1)}</h1>
    <p class="lead">${esc(t.hubLead)}</p>
  </div>
  ${figure('zodiacwheel', t.hubEyebrow, 'hl--hero')}
</section>
<div class="wrap">
<section class="dsec"><h2>${esc(t.signsH)}</h2>${signGrid(lang, true)}</section>
<section class="dsec">${finder(lang, 'hub')}</section>
<section class="dsec"><h2>${esc(t.toolsH)}</h2>${toolCards(lang)}</section>
${hook(lang, 'zodiac', 'zhub')}
<section class="dsec"><h2>${esc(t.faqH)}</h2>${faqBlock(t.dashboardFaq)}</section>
</div>`;
  await write(BASE[lang], page({
    lang, path: BASE[lang], alt: { tr: BASE.tr, en: BASE.en }, theme: 'zodiac', ogType: 'website',
    title: t.hubTitle, description: t.hubDesc,
    schema: [c.schema, { '@type': 'CollectionPage', dateModified: catalogueUpdated, name: plainT(t.hubH1), url: site + BASE[lang], inLanguage: lang, publisher: organization }, faqSchema(t.dashboardFaq)],
    body, data: clientData(lang, 'find'), scripts: ['/assets/tools/zodiac.js'],
  }));
}

async function signPage(id, lang) {
  const t = T[lang], s = SIGN[id][lang], n = name(lang, id), F = FACTS[id], W = WORD[lang];
  const c = crumbs(lang, [[BASE[lang], t.crumb], [signUrl(lang, id), lang === 'tr' ? `${n} burcu` : n]]);
  const f = (k) => fill(t[k], { n });
  const compat = IDS.map((o) => [o, pairOf(id, o)]).sort((a, b) => b[1].score - a[1].score);
  const data = clientData(lang, 'daily', id);
  const day = Date.parse(snapshotDay) / 86400000;
  const reading = dailyReading(data, id, day);
  const dateLabel = new Intl.DateTimeFormat(lang === 'tr' ? 'tr-TR' : 'en-GB', { dateStyle: 'long', timeZone: 'UTC' }).format(snapshot);
  const body = `<article class="dentry wrap wrap--narrow">
${c.html}
<header class="dhead">
  <p class="eyebrow">${esc(range(lang, id))}</p>
  <h1>${esc(lang === 'tr' ? `${n} burcu` : n)} <span class="zg" aria-hidden="true">${F.g}&#xFE0E;</span></h1>
  <div class="danswer"><span class="danswer__k">${lang === 'tr' ? 'Kısaca' : 'In short'}</span><p>${esc(s.short)}</p></div>
  <dl class="zfacts">
    <div><dt>${esc(t.facts.dates)}</dt><dd>${esc(range(lang, id))}</dd></div>
    <div><dt>${esc(t.facts.el)}</dt><dd>${esc(W[F.el])}</dd></div>
    <div><dt>${esc(t.facts.mo)}</dt><dd>${esc(W[F.mo])}</dd></div>
    <div><dt>${esc(t.facts.pl)}</dt><dd>${esc(W[F.pl])}</dd></div>
    <div><dt>${esc(t.facts.opp)}</dt><dd><a href="${signUrl(lang, opposite(id))}">${esc(name(lang, opposite(id)))}</a></dd></div>
  </dl>
</header>
<section class="zdaily" id="${dailyAnchor(lang).slice(1)}" data-zdaily="${id}">
  <div class="zdaily__head"><h2>${esc(f('dailyH'))}</h2><time class="zdaily__date" data-zdate datetime="${snapshotDay}">${esc(dateLabel)}</time></div>
  <div class="zdaily__tabs" role="tablist" aria-label="${esc(f('dailyH'))}" hidden></div>
  <div class="zdaily__body">${reading.topics[0].map(text => `<p>${esc(text)}</p>`).join('')}</div>
  <noscript><p class="zdaily__note">${lang === 'tr' ? 'Yukarıdaki yorum belirtilen güne aittir. Bugünün diğer yorumlarını görmek için JavaScript’i açabilirsin.' : 'This reading is for the date shown. Enable JavaScript for the current date and the other topics.'}</p></noscript>
  <dl class="zdaily__meta"></dl>
  <p class="zdaily__note">${esc(t.dailyNote)}</p>
  <div class="dmeta">${shareButton(lang, f('dailyH'))}</div>
</section>
<section class="dsec">
  <h2>${esc(f('aboutH'))}</h2>
  ${s.about.map((p) => `<p>${esc(p)}</p>`).join('\n  ')}
  <div class="ztwo" style="margin-top:22px">
    <div><h3>${esc(t.strengths)}</h3><ul class="zlist">${s.strengths.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div>
    <div><h3>${esc(t.challenges)}</h3><ul class="zlist">${s.challenges.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div>
  </div>
</section>
<section class="dsec"><h2>${esc(f('friendH'))}</h2>${s.friendship.map((p) => `<p>${esc(p)}</p>`).join('')}</section>
<section class="dsec"><h2>${esc(f('loveH'))}</h2><p>${esc(s.love)}</p><h2>${esc(f('workH'))}</h2><p>${esc(s.work)}</p></section>
<section class="dsec"><h2>${esc(f('compatH'))}</h2><ul class="zpairs">${compat.map(([o, p]) => `<li><a href="${pairUrl(lang, id, o)}"><span>${esc(n)} + ${esc(name(lang, o))}</span><small>${p.score}/10</small></a></li>`).join('')}</ul></section>
<section class="dsec"><h2>${esc(f('decansH'))}</h2>${s.decans.map((p) => `<p>${esc(p)}</p>`).join('')}</section>
<section class="dsec"><h2>${esc(f('risingH'))}</h2><p>${esc(s.rising)}</p><a class="tmore" href="${RISING[lang]}">${esc(T[lang].tools[0][1])}</a><h2>${esc(f('moonH'))}</h2><p>${esc(s.moon)}</p></section>
<section class="dsec"><h2>${esc(f('giftH'))}</h2><p>${esc(s.gift)}</p></section>
<section class="dsec"><h2>${esc(t.faqH)}</h2>${faqBlock(s.faq)}</section>
<section class="dsec"><h2>${esc(t.signsH)}</h2>${signGrid(lang)}</section>
${hook(lang, 'zodiac', 'sign')}
</article>`;
  await write(signUrl(lang, id), page({
    lang, path: signUrl(lang, id), alt: { tr: signUrl('tr', id), en: signUrl('en', id) }, theme: 'zodiac',
    title: fill(t.signTitle, { n }), ogTitle: lang === 'tr' ? `${n} burcu` : n,
    description: `${range(lang, id)}. ${s.short}`,
    schema: [c.schema, { '@type': 'Article', headline: lang === 'tr' ? `${n} burcu` : n, description: s.short, inLanguage: lang, datePublished: updated, dateModified: snapshotDay, author: organization, publisher: organization, mainEntityOfPage: site + signUrl(lang, id) }, faqSchema(s.faq)],
    body, data, scripts: ['/assets/tools/zodiac.js'],
  }));
}

function pairPicker(lang, a = 'aries', b = 'leo') {
  const t = T[lang];
  const opts = (sel) => IDS.map((id) => `<option value="${id}"${id === sel ? ' selected' : ''}>${esc(name(lang, id))}</option>`).join('');
  return `<form class="zcalc" data-zpair>
  <div class="zcalc__row">
    <label>${esc(t.you)}<select name="a">${opts(a)}</select></label>
    <label>${esc(t.friend)}<select name="b">${opts(b)}</select></label>
  </div>
  <button class="tbtn" type="submit">${esc(t.pairBtn)}</button>
</form>`;
}

async function pairsHub(lang) {
  const t = T[lang];
  const c = crumbs(lang, [[BASE[lang], t.crumb], [PAIRS[lang], t.pairsCrumb]]);
  const body = `<section class="thero thero--zodiac wrap">
  <div class="thero__text">${c.html}<h1>${rich(t.pairsH1)}</h1><p class="lead">${esc(t.pairsLead)}</p></div>
  ${figure('zodiacwheel', t.pairsEyebrow, 'hl--hero')}
</section>
<div class="wrap wrap--narrow">${pairPicker(lang)}</div>
<div class="wrap">
<section class="dsec"><h2>${esc(t.allPairs)}</h2><ul class="zpairs">${pairs.map((p) => `<li><a href="${pairUrl(lang, p.a, p.b)}"><span>${esc(name(lang, p.a))} + ${esc(name(lang, p.b))}</span><small>${p.score}/10</small></a></li>`).join('')}</ul></section>
${hook(lang, 'pair', 'pairs')}
</div>`;
  await write(PAIRS[lang], page({
    lang, path: PAIRS[lang], alt: { tr: PAIRS.tr, en: PAIRS.en }, theme: 'zodiac', ogType: 'website',
    title: t.pairsTitle, description: t.pairsDesc,
    schema: [c.schema, { '@type': 'WebApplication', dateModified: catalogueUpdated, name: plainT(t.pairsH1), url: site + PAIRS[lang], applicationCategory: 'LifestyleApplication', operatingSystem: 'Any', offers: { '@type': 'Offer', price: '0', priceCurrency: 'TRY' }, inLanguage: lang }],
    body, data: clientData(lang, 'pair'), scripts: ['/assets/tools/zodiac.js'],
  }));
}

async function pairPage(p, lang) {
  const t = T[lang], x = p[lang], a = name(lang, p.a), b = name(lang, p.b);
  const url = pairUrl(lang, p.a, p.b);
  const c = crumbs(lang, [[BASE[lang], t.crumb], [PAIRS[lang], t.pairsCrumb], [url, `${a} + ${b}`]]);
  const others = (id, partner) => IDS.filter(o => o !== partner && FACTS[o].el === FACTS[partner].el).map((o) => `<li><a href="${pairUrl(lang, id, o)}"><span>${esc(name(lang, id))} + ${esc(name(lang, o))}</span><small>${pairOf(id, o).score}/10</small></a></li>`).join('');
  const profileFacts = [...new Set([p.a, p.b])].map(id => {
    const sign = FACTS[id];
    const label = lang === 'tr' ? `${sign.tr} burcu` : sign.en;
    return `<div><dt><a href="${signUrl(lang, id)}">${esc(label)}</a></dt><dd>${esc(WORD[lang][sign.el])} · ${esc(WORD[lang][sign.mo])}</dd></div>`;
  }).join('');
  const h1 = fill(t.pairH1, { a, b });
  const body = `<article class="dentry wrap wrap--narrow">
${c.html}
<header class="dhead">
  <p class="eyebrow">${FACTS[p.a].g}&#xFE0E; ${esc(a)} · ${FACTS[p.b].g}&#xFE0E; ${esc(b)}</p>
  <h1>${rich(h1)}</h1>
  <div class="zscore"><span class="zscore__n">${p.score}<small style="font-size:.4em">/10</small></span><span class="zscore__bar" role="img" aria-label="${esc(t.score)} ${p.score}/10"><i style="width:${p.score * 10}%"></i></span></div>
  <div class="danswer"><span class="danswer__k">${lang === 'tr' ? 'Kısaca' : 'In short'}</span><p>${esc(x.short)}</p></div>
  <div class="dmeta"><span>${lang === 'tr' ? 'Puan, Chaput’un bu ikili için yazdığı yorumu özetler.' : 'The score sums up Chaput’s reading of this pair.'}</span>${shareButton(lang, plainT(h1))}</div>
</header>
<section class="dsec"><h2>${lang === 'tr' ? 'Element ve nitelik' : 'Element and modality'}</h2><dl class="zfacts">${profileFacts}</dl></section>
<section class="dsec"><h2>${esc(t.friendshipH)}</h2><p>${esc(x.friendship)}</p><h2>${esc(t.loveH2)}</h2><p>${esc(x.love)}</p></section>
<section class="dsec"><h2>${lang === 'tr' ? 'Gündelik hayatta' : 'Everyday life'}</h2><div class="ztwo"><div><h3>${esc(t.sparkH)}</h3><p>${esc(x.spark)}</p></div><div><h3>${esc(t.watchH)}</h3><p>${esc(x.watch)}</p></div></div></section>
<section class="dsec dgood"><h2>${esc(t.tipH)}</h2><p>${esc(x.tip)}</p></section>
<section class="dsec">${pairPicker(lang, p.a, p.b)}</section>
<section class="dsec"><h2>${esc(fill(t.otherPairs, { n: a }))}</h2><ul class="zpairs">${others(p.a, p.b)}</ul></section>
${p.a !== p.b ? `<section class="dsec"><h2>${esc(fill(t.otherPairs, { n: b }))}</h2><ul class="zpairs">${others(p.b, p.a)}</ul></section>` : ''}
${hook(lang, 'pair', 'pair')}
</article>`;
  await write(url, page({
    lang, path: url, alt: { tr: pairUrl('tr', p.a, p.b), en: pairUrl('en', p.a, p.b) }, theme: 'zodiac',
    title: fill(t.pairTitle, { a, b }), ogTitle: plainT(h1),
    description: x.short,
    schema: [c.schema, { '@type': 'Article', headline: plainT(h1), description: x.short, inLanguage: lang, datePublished: updated, dateModified: catalogueUpdated, author: organization, publisher: organization, mainEntityOfPage: site + url }],
    body, data: clientData(lang, 'pair'), scripts: ['/assets/tools/zodiac.js'],
  }));
}

// Cities for the rising sign: [name, lat, lon, IANA time zone]. Turkey's 81 provinces, then world cities.
const TR_CITIES = 'Adana 37.00 35.32|Adıyaman 37.76 38.28|Afyonkarahisar 38.76 30.54|Ağrı 39.72 43.05|Aksaray 38.37 34.03|Amasya 40.65 35.83|Ankara 39.93 32.86|Antalya 36.90 30.70|Ardahan 41.11 42.70|Artvin 41.18 41.82|Aydın 37.84 27.84|Balıkesir 39.65 27.88|Bartın 41.63 32.34|Batman 37.88 41.13|Bayburt 40.26 40.23|Bilecik 40.14 29.98|Bingöl 38.88 40.50|Bitlis 38.40 42.11|Bolu 40.74 31.61|Burdur 37.72 30.29|Bursa 40.19 29.06|Çanakkale 40.15 26.41|Çankırı 40.60 33.62|Çorum 40.55 34.95|Denizli 37.78 29.09|Diyarbakır 37.91 40.24|Düzce 40.84 31.16|Edirne 41.68 26.56|Elazığ 38.67 39.22|Erzincan 39.75 39.49|Erzurum 39.90 41.27|Eskişehir 39.78 30.52|Gaziantep 37.07 37.38|Giresun 40.91 38.39|Gümüşhane 40.46 39.48|Hakkari 37.58 43.74|Hatay 36.20 36.16|Iğdır 39.92 44.05|Isparta 37.76 30.55|İstanbul 41.01 28.98|İzmir 38.42 27.14|Kahramanmaraş 37.58 36.94|Karabük 41.20 32.62|Karaman 37.18 33.22|Kars 40.60 43.10|Kastamonu 41.38 33.78|Kayseri 38.73 35.49|Kırıkkale 39.85 33.51|Kırklareli 41.73 27.22|Kırşehir 39.15 34.16|Kilis 36.72 37.12|Kocaeli 40.77 29.94|Konya 37.87 32.48|Kütahya 39.42 29.98|Malatya 38.35 38.31|Manisa 38.61 27.43|Mardin 37.31 40.74|Mersin 36.81 34.64|Muğla 37.22 28.36|Muş 38.75 41.49|Nevşehir 38.62 34.71|Niğde 37.97 34.68|Ordu 40.98 37.88|Osmaniye 37.07 36.25|Rize 41.02 40.52|Sakarya 40.69 30.44|Samsun 41.29 36.33|Siirt 37.93 41.94|Sinop 42.03 35.15|Sivas 39.75 37.02|Şanlıurfa 37.16 38.79|Şırnak 37.52 42.46|Tekirdağ 40.98 27.51|Tokat 40.31 36.55|Trabzon 41.00 39.72|Tunceli 39.11 39.55|Uşak 38.68 29.41|Van 38.50 43.38|Yalova 40.65 29.27|Yozgat 39.82 34.81|Zonguldak 41.45 31.79'
  .split('|').map((s) => { const p = s.split(' '); return [p[0], +p[1], +p[2], 'Europe/Istanbul']; });
const WORLD = [
  ['Amsterdam', 52.37, 4.9, 'Europe/Amsterdam'], ['Athens', 37.98, 23.73, 'Europe/Athens'], ['Baku', 40.41, 49.87, 'Asia/Baku'], ['Berlin', 52.52, 13.4, 'Europe/Berlin'],
  ['Brussels', 50.85, 4.35, 'Europe/Brussels'], ['Chicago', 41.88, -87.63, 'America/Chicago'], ['Copenhagen', 55.68, 12.57, 'Europe/Copenhagen'], ['Dubai', 25.2, 55.27, 'Asia/Dubai'],
  ['Dublin', 53.35, -6.26, 'Europe/Dublin'], ['Frankfurt', 50.11, 8.68, 'Europe/Berlin'], ['Helsinki', 60.17, 24.94, 'Europe/Helsinki'], ['Hamburg', 53.55, 9.99, 'Europe/Berlin'],
  ['Köln', 50.94, 6.96, 'Europe/Berlin'], ['Lefkoşa', 35.19, 33.36, 'Asia/Nicosia'], ['London', 51.51, -0.13, 'Europe/London'], ['Los Angeles', 34.05, -118.24, 'America/Los_Angeles'],
  ['Madrid', 40.42, -3.7, 'Europe/Madrid'], ['Melbourne', -37.81, 144.96, 'Australia/Melbourne'], ['Mexico City', 19.43, -99.13, 'America/Mexico_City'], ['Moscow', 55.76, 37.62, 'Europe/Moscow'],
  ['München', 48.14, 11.58, 'Europe/Berlin'], ['New York', 40.71, -74.01, 'America/New_York'], ['Oslo', 59.91, 10.75, 'Europe/Oslo'], ['Paris', 48.86, 2.35, 'Europe/Paris'],
  ['Reykjavík', 64.15, -21.94, 'Atlantic/Reykjavik'], ['Rome', 41.9, 12.5, 'Europe/Rome'], ['San Francisco', 37.77, -122.42, 'America/Los_Angeles'], ['Stockholm', 59.33, 18.07, 'Europe/Stockholm'],
  ['Sydney', -33.87, 151.21, 'Australia/Sydney'], ['Tbilisi', 41.72, 44.79, 'Asia/Tbilisi'], ['Tokyo', 35.68, 139.69, 'Asia/Tokyo'], ['Toronto', 43.65, -79.38, 'America/Toronto'],
  ['Vienna', 48.21, 16.37, 'Europe/Vienna'], ['Zürich', 47.38, 8.54, 'Europe/Zurich'],
];

async function risingPage(lang) {
  const t = T[lang];
  const c = crumbs(lang, [[BASE[lang], t.crumb], [RISING[lang], t.risingEyebrow]]);
  const cities = lang === 'tr' ? [['Türkiye', TR_CITIES], ['Dünya', WORLD]] : [['World', WORLD], ['Turkey', TR_CITIES]];
  const def = lang === 'tr' ? 'İstanbul' : 'London';
  const body = `<section class="thero thero--zodiac wrap">
  <div class="thero__text">${c.html}<p class="eyebrow">${esc(t.risingEyebrow)}</p><h1>${rich(t.risingH1)}</h1><p class="lead">${esc(t.risingLead)}</p></div>
  ${figure('zodiacwheel', t.risingEyebrow, 'hl--hero')}
</section>
<div class="wrap wrap--narrow">
<form class="zcalc" data-zrising>
  <noscript><p>${lang === 'tr' ? 'Hesaplama için JavaScript’i aç.' : 'Enable JavaScript to calculate your signs.'}</p></noscript>
  <fieldset class="zinputs" disabled>
  <div class="zcalc__row">
    <label>${esc(t.date)}<input type="date" name="date" min="1920-01-01" required></label>
    <label>${esc(t.time)}<input type="time" name="time" required></label>
  </div>
  <label>${esc(t.city)}<select name="city">${cities.map(([g, list]) => `<optgroup label="${esc(g)}">${list.map(([n, la, lo, tz]) => `<option value="${la},${lo},${tz}"${n === def ? ' selected' : ''}>${esc(n)}</option>`).join('')}</optgroup>`).join('')}</select></label>
  <label data-clock-choice hidden>${lang === 'tr' ? 'Saat geri alındığında hangisiydi?' : 'Which occurrence of the repeated hour?'}<select name="occurrence"></select></label>
  <p class="zcalc__hint">${esc(t.risingHint)}</p>
  <button class="tbtn tbtn--big" type="submit">${esc(t.calc)}</button></fieldset>
</form>
<div data-zrising-out aria-live="polite"></div>
${hook(lang, 'zodiac', 'rising')}
<section class="dsec">${t.risingGuide.map(([h, p]) => `<h2>${esc(h)}</h2><p>${esc(p)}</p>`).join('')}</section>
<section class="dsec"><h2>${esc(t.signsH)}</h2>${signGrid(lang)}</section>
</div>`;
  await write(RISING[lang], page({
    lang, path: RISING[lang], alt: { tr: RISING.tr, en: RISING.en }, theme: 'zodiac', ogType: 'website',
    title: t.risingTitle, description: t.risingDesc,
    schema: [c.schema, { '@type': 'WebApplication', name: plainT(t.risingH1), url: site + RISING[lang], applicationCategory: 'LifestyleApplication', operatingSystem: 'Any', offers: { '@type': 'Offer', price: '0', priceCurrency: 'TRY' }, inLanguage: lang }, faqSchema(t.risingGuide)],
    body, data: { ...clientData(lang, 'rising'), risingText: Object.fromEntries(IDS.map((id) => [id, SIGN[id][lang].rising])), moonText: Object.fromEntries(IDS.map((id) => [id, SIGN[id][lang].moon])) },
    scripts: ['/assets/tools/vendor/astronomy-2.1.19.min.js', '/assets/tools/zodiac.js'],
  }));
}

async function findPage(lang) {
  const t = T[lang];
  const c = crumbs(lang, [[BASE[lang], t.crumb], [FIND[lang], t.findEyebrow]]);
  // which two signs each month holds
  const months = MONTHS[lang].map((m, i) => {
    const mo = i + 1;
    const b = IDS.find((id) => FACTS[id].from[0] === mo), a = IDS.find((id) => FACTS[id].to[0] === mo);
    const ra = `${dateText(lang, [mo, 1])} – ${dateText(lang, FACTS[a].to)}`, rb = `${dateText(lang, FACTS[b].from)} – ${dateText(lang, [mo, new Date(2024, mo, 0).getDate()])}`;
    return [fill(t.monthH, { m }), fill(t.monthT, { m, a1: name(lang, a), b1: name(lang, b), a: name(lang, a), b: name(lang, b), r1: ra, r2: rb })];
  });
  const body = `<section class="thero thero--zodiac wrap">
  <div class="thero__text">${c.html}<p class="eyebrow">${esc(t.findEyebrow)}</p><h1>${rich(t.findH1)}</h1><p class="lead">${esc(t.findLead)}</p></div>
  ${figure('zodiacwheel', t.findEyebrow, 'hl--hero')}
</section>
<div class="wrap wrap--narrow">
${finder(lang, 'find')}
<section class="dsec"><h2>${esc(t.tableH)}</h2><ul class="zpairs">${IDS.map((id) => `<li><a href="${signUrl(lang, id)}"><span>${FACTS[id].g}&#xFE0E; ${esc(name(lang, id))}</span><small>${esc(range(lang, id))}</small></a></li>`).join('')}</ul></section>
<section class="dsec"><h2>${esc(t.cuspH)}</h2><p>${esc(t.cusp)}</p></section>
${hook(lang, 'zodiac', 'find')}
<section class="dsec">${months.map(([h, p]) => `<h2>${esc(h)}</h2><p>${esc(p)}</p>`).join('')}</section>
</div>`;
  await write(FIND[lang], page({
    lang, path: FIND[lang], alt: { tr: FIND.tr, en: FIND.en }, theme: 'zodiac', ogType: 'website',
    title: t.findTitle, description: t.findDesc,
    schema: [c.schema, faqSchema(months)],
    body, data: clientData(lang, 'find'), scripts: ['/assets/tools/zodiac.js'],
  }));
}

for (const p of [BASE, PAIRS, RISING, FIND]) for (const lang of ['tr', 'en']) await rm(join(root, p[lang].replace(/^\//, '')), { recursive: true, force: true });
for (const lang of ['tr', 'en']) {
  await hub(lang);
  for (const id of IDS) await signPage(id, lang);
  await pairsHub(lang);
  for (const p of pairs) await pairPage(p, lang);
  await risingPage(lang);
  await findPage(lang);
}
console.log(`Zodiac: 12 signs, ${pairs.length} pairs, rising and sign finder, in tr and en.`);

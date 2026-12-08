// Builds the dream dictionary and the dream interpreter from scripts/data/dreams/*.json.
//   Turkish: /ruya-tabirleri/ (hub), /ruya-tabirleri/<slug>/, /ruya-tabirleri/kategori/<cat>/,
//            /ruya-tabirleri/harf/<letter>/, /ruya-yorumla/
//   English: /en/dream-meaning/ ..., /en/dream-meaning/<slug>/, /en/dream-meaning/category/<cat>/,
//            /en/dream-meaning/letter/<letter>/, /en/dream-interpreter/
// Plus the search/interpreter indexes in assets/tools/dreams-<lang>.json.
// Run: node scripts/build-dreams.mjs   (node 20+)
import { readdir, readFile, rm, writeFile, mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { searchNote, writeSearchNote } from './tools/dream-search-note.mjs';
import {
  root, site, updated, esc, rich, slugify, write, page, hook, crumbs, figure, shareButton, organization, L,
} from './tools/shared.mjs';

const dataDir = join(root, 'scripts', 'data', 'dreams');
const files = (await readdir(dataDir)).filter((f) => f.endsWith('.json')).sort();
const raw = (await Promise.all(files.map(async (f) => JSON.parse(await readFile(join(dataDir, f), 'utf8'))))).flat();

// De-duplicate by id and by URL (first one wins), so two writers can't produce the same page.
const entries = [];
const seen = new Set();
for (const e of raw) {
  e.tr.slug = slugify(e.tr.title, 'tr');
  e.en.slug = slugify(e.en.name, 'en');
  const keys = [`id:${e.id}`, `tr:${e.tr.slug}`, `en:${e.en.slug}`];
  if (keys.some((k) => seen.has(k))) { throw new Error(`Duplicate dream ID or URL: ${e.id}`); }
  keys.forEach((k) => seen.add(k));
  entries.push(e);
}
const byId = new Map(entries.map((e) => [e.id, e]));

// Keep short, specific readings on their parent article. Search links directly
// to the same section that readers and crawlers see in the static page.
const sceneRows = (await readFile(join(root, 'scripts/data/dream-scenes.tsv'), 'utf8')).trimEnd().split(/\r?\n/).slice(1);
for (const row of sceneRows) {
  const fields = row.split('\t');
  const [id, trTitle, enTitle, trAliases, enAliases, trReading, enReading] = fields;
  const entry = byId.get(id);
  if (!entry || fields.length !== 7 || fields.some(f => !f.trim())) throw Error('Invalid dream scene: ' + row);
  for (const [lang, title, reading, aliases] of [
    ['tr', 'Rüyada ' + trTitle, trReading, trAliases], ['en', enTitle, enReading, enAliases],
  ]) {
    const existing = entry[lang].variants.find(v => slugify(v[0],lang) === slugify(title,lang));
    if (existing) existing[2] = [...new Set([...(existing[2] || []), ...aliases.split(';')])];
    else entry[lang].variants.push([title, reading, aliases.split(';')]);
  }
}

const BASE = { tr: '/ruya-tabirleri/', en: '/en/dream-meaning/' };
const TOOL = { tr: '/ruya-yorumla/', en: '/en/dream-interpreter/' };
const url = (e, lang) => `${BASE[lang]}${e[lang].slug}/`;

const CATS = {
  animals: { tr: ['Hayvanlar', 'hayvanlar'], en: ['Animals', 'animals'] },
  creatures: { tr: ['Kuşlar, böcekler ve masal yaratıkları', 'kuslar-bocekler-ve-yaratiklar'], en: ['Birds, bugs and mythical creatures', 'creatures'] },
  people: { tr: ['İnsanlar ve ilişkiler', 'insanlar'], en: ['People and relationships', 'people'] },
  body: { tr: ['Beden ve duygular', 'beden-ve-duygular'], en: ['Body and feelings', 'body-and-feelings'] },
  events: { tr: ['Olaylar ve yaşananlar', 'olaylar'], en: ['Things that happen', 'events'] },
  nature: { tr: ['Doğa, hava ve gökyüzü', 'doga-ve-gokyuzu'], en: ['Nature, weather and sky', 'nature-and-sky'] },
  places: { tr: ['Yerler, evler ve araçlar', 'yerler-ve-araclar'], en: ['Places, homes and vehicles', 'places-and-vehicles'] },
  objects: { tr: ['Eşyalar, para ve takılar', 'esyalar'], en: ['Objects, money and jewellery', 'objects'] },
  food: { tr: ['Yiyecekler, çiçekler ve ağaçlar', 'yiyecekler-ve-bitkiler'], en: ['Food, flowers and trees', 'food-and-plants'] },
  strange: { tr: ['Tuhaf ve modern rüyalar', 'tuhaf-ruyalar'], en: ['Strange and modern dreams', 'strange-dreams'] },
};
const catUrl = (cat, lang) => `${BASE[lang]}${lang === 'tr' ? 'kategori' : 'category'}/${CATS[cat][lang][1]}/`;
const catName = (cat, lang) => CATS[cat]?.[lang][0] || cat;

const ALPHA = {
  tr: 'ABCÇDEFGHIİJKLMNOÖPRSŞTUÜVYZ'.split(''),
  en: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split(''),
};
const letterOf = (e, lang) => {
  const c = e[lang].name.trim().charAt(0).toLocaleUpperCase(lang === 'tr' ? 'tr' : 'en');
  return ALPHA[lang].includes(c) ? c : '#';
};
const letterSlug = (c) => (c === '#' ? '0-9' : slugify(c, 'tr') + ({ 'Ç': '-c', 'Ş': '-s', 'Ö': '-o', 'Ü': '-u', 'İ': '-i' }[c] ? '' : '')).replace(/^$/, 'x');
// Turkish letters with dots/cedillas need their own URLs: ç -> c-cedilla style names keep A-Z unique.
const LETTER_URL = { 'Ç': 'c-', 'Ş': 's-', 'Ö': 'o-', 'Ü': 'u-', 'İ': 'i-', 'I': 'i' };
const letterPath = (c, lang) => `${BASE[lang]}${lang === 'tr' ? 'harf' : 'letter'}/${c === '#' ? '0-9' : (lang === 'tr' && LETTER_URL[c]) || c.toLowerCase()}/`;

const collator = { tr: new Intl.Collator('tr'), en: new Intl.Collator('en') };
const sortBy = (lang) => (a, b) => collator[lang].compare(a[lang].name, b[lang].name);

const T = {
  tr: {
    hubTitle: 'Rüya Tabirleri Sözlüğü | Chaput',
    hubDesc: 'Rüyanda aklında kalan kişiyi, yeri ya da olayı sözlükte ara. Birkaç ayrıntı hatırlıyorsan rüyanı kendi cümlelerinle yazıp yorumunu okuyabilirsin.',
    hubEyebrow: 'Rüya tabirleri sözlüğü',
    hubH1: 'Rüyanda *ne gördün?*',
    hubLead: 'Aklında kalan bir ayrıntıyı yaz. “Eski evimizdeydim” ya da “kedim konuşuyordu” gibi.',
    search: 'Sözlükte ara', searchPh: 'Örneğin yılan, diş, eski sevgili', searchNone: 'Bu ifade için ayrı bir madde yok.',
    toolTeaserTitle: 'Rüyanı yaz, *yorumunu oku*',
    toolTeaserText: 'Rüyanı birkaç cümleyle yaz, içindeki sembolleri bulup sana tek bir yorum çıkaralım. Hiçbir şey kaydedilmez, her şey tarayıcında çalışır.',
    toolTeaserCta: 'Rüyamı ücretsiz yorumla',
    popular: 'Sözlükten seçilen rüyalar', cats: 'Kategoriler', letters: 'A’dan Z’ye rüya tabirleri', count: '{n} rüya',
    short: 'Kısaca', updated: 'Güncellendi: ',
    q1: '{t} ne anlama gelir?', q2: 'Senin hayatında neye işaret edebilir?', q3: '{t} iyi mi, kötü mü?',
    variants: '{n} rüyasının farklı halleri', related: 'Benzer rüyalar', more: '{c} kategorisinden diğer rüyalar', allIn: 'Tümünü gör',
    interpret: 'Rüyanın tamamını yaz, *birlikte yorumlayalım*', interpretPh: 'Rüyamda ...', interpretBtn: 'Yorumla',
    pageTitle: '{T} Ne Anlama Gelir? | Chaput',
    pageDesc: '{s} {v}',
    descTail: '{a}, {b} ve diğer yorumlar.',
    catTitle: '{c}: Rüya Tabirleri ve Anlamları | Chaput', catDesc: '{c} kategorisindeki {n} rüyanın anlamı. {ex} ve daha fazlası.',
    letterTitle: '{l} Harfiyle Başlayan Rüya Tabirleri | Chaput', letterDesc: '{l} harfiyle başlayan {n} rüyanın anlamı: {ex}.',
    letterH1: '*{l} harfi* ile başlayan rüyalar',
    hubFaq: [
      ['Rüya tabiri nedir?', 'Rüya tabiri, rüyada görülen sembollerin ne anlama geldiğini yorumlamaktır. Anadolu’da yüzyıllardır anlatılan geleneksel yorumlar var; bugün bunlara insanın kendi duygularına bakan daha psikolojik bir okuma da ekleniyor. Biz ikisini birlikte ve olumlu bir dille yazıyoruz.'],
      ['Rüyalar gerçekten bir şey anlatır mı?', 'Rüyalar geleceği bildirmez ama gün içinde yaşadıklarını, kaygılarını ve isteklerini sık sık yansıtır. Bu yüzden bir rüyayı yorumlamak, kendini dinlemenin keyifli bir yolu olabilir.'],
      ['Rüyamı nasıl yorumlarım?', 'Önce rüyadaki en belirgin sembolü bul ve onun anlamına bak. Sonra rüyada ne hissettiğini düşün; aynı sembol korkuyla ve sevinçle görüldüğünde farklı yorumlanır. Rüyanın tamamını rüya yorumlama aracına yazarsan sembolleri senin yerine bulur.'],
      ['Rüyalar neden çabuk unutulur?', 'Uyandıktan sonraki birkaç dakika içinde rüyaların çoğu silinir. Hatırlamak istiyorsan uyanır uyanmaz telefonuna ya da bir deftere üç beş kelime not al.'],
    ],
    toolTitle: 'Ücretsiz Rüya Yorumlama – Rüyanı Yaz | Chaput',
    toolDesc: 'Rüyanı kendi cümlelerinle yaz, aklında kalan ayrıntıların yorumunu oku. Ücretsiz kullanabilirsin. Üyelik gerekmez, yazdıkların tarayıcında kalır.',
    toolEyebrow: 'Rüya yorumlama',
    toolH1: 'Rüyanı yaz, *birlikte yorumlayalım*',
    toolLead: 'Uyandığında aklında ne kaldı? Birkaç cümle yazman yeter. Yorumunu okumak ücretsiz, yazdıkların sende kalır.',
    toolLabel: 'Rüyanı anlat', toolPh: 'Örneğin: Rüyamda denizde yüzüyordum, sonra kıyıda siyah bir kedi gördüm ve dişim kırıldı...',
    moodLabel: 'Rüyada nasıl hissettin?', moods: [['', 'Hatırlamıyorum'], ['good', 'İyi, huzurlu'], ['scared', 'Korkmuştum'], ['sad', 'Hüzünlüydüm'], ['odd', 'Tuhaf, şaşkın']],
    toolBtn: 'Rüyamı yorumla', toolPrivacy: 'Yazdıkların hiçbir yere gönderilmez. Yorum tamamen tarayıcında hazırlanır.',
    toolGuide: [
      ['Yorumlayıcı nasıl çalışıyor?', 'Yazdığın metinde sözlükteki sembolleri arıyoruz: hayvanlar, insanlar, yerler, renkler, olaylar. Eşleşen her sembolün anlamını, varsa rüyandaki duruma en yakın yorumu ve hissettiğin duyguyu bir araya getirip tek bir yorum yazıyoruz. Yapay zekâ kullanmıyoruz; yorumların hepsi sözlükteki yazılardan geliyor.'],
      ['Daha iyi bir yorum için ne yazmalıyım?', 'Gördüğün şeyleri adıyla yaz: “kedi”, “eski sevgilim”, “deniz”. Ne yaptığını da ekle: “uçuyordum”, “kaçıyordum”, “dişim kırıldı”. Rengi, yeri ve hissettiğini yazmak yorumu belirginleştirir.'],
      ['Rüya yorumları gerçek mi?', 'Rüya yorumları geleceği bildirmez. Ama rüyalar çoğu zaman o günlerde aklını meşgul eden şeylerden beslenir. Yorumları kendini dinlemek için küçük bir ipucu gibi düşün.'],
    ],
  },
  en: {
    hubTitle: 'Dream Dictionary | Chaput',
    hubDesc: 'Look up a person, place or moment from your dream. If you remember a few details, describe what happened and explore how they fit together.',
    hubEyebrow: 'Dream dictionary',
    hubH1: 'What did you *dream about?*',
    hubLead: 'Start with a detail you remember, like “I was back in my old house” or “my cat could talk.”',
    search: 'Search the dictionary', searchPh: 'For example snake, teeth, ex', searchNone: 'We couldn’t find that. Write your whole dream into the interpreter and it will look for other symbols.',
    toolTeaserTitle: 'Let’s *read your dream* together',
    toolTeaserText: 'Write your dream in a few sentences and we’ll find its symbols and put them into one reading. Nothing is saved; it all runs in your browser.',
    toolTeaserCta: 'Interpret my dream',
    popular: 'Explore dream meanings', cats: 'Categories', letters: 'Dream meanings from A to Z', count: '{n} dreams',
    short: 'In short', updated: 'Updated ',
    q1: 'What {does} {t} mean?', q2: 'What could it say about your life?', q3: 'Is {t} a good or bad sign?',
    variants: 'Different versions of this dream', related: 'Similar dreams', more: 'More from {c}', allIn: 'See all',
    interpret: 'Write your whole dream and *we’ll read it*', interpretPh: 'In my dream ...', interpretBtn: 'Interpret',
    pageTitle: '{T}: Meaning and Interpretation | Chaput',
    pageDesc: '{s} {v}',
    descTail: '{a}, {b} and more.',
    catTitle: '{c}: Dream Meanings | Chaput', catDesc: 'Meanings of {n} dreams about {cl}. {ex} and more.',
    letterTitle: 'Dream Meanings Starting with {l} | Chaput', letterDesc: '{n} dream meanings that start with {l}: {ex}.',
    letterH1: 'Dreams starting with *{l}*',
    hubFaq: [
      ['What is dream interpretation?', 'Dream interpretation means reading what the symbols in a dream might stand for. There are old traditional readings, and there is a more personal reading that looks at how you feel right now. We write both together, in a positive way.'],
      ['Do dreams really mean something?', 'Dreams don’t predict the future, but they often reflect what you lived through, worried about or wished for during the day. Reading them can be a fun way to listen to yourself.'],
      ['How do I interpret my dream?', 'Find the strongest symbol first and read its meaning. Then think about how you felt; the same symbol reads differently when you feel scared or happy. If you write your whole dream into the dream interpreter, it finds the symbols for you.'],
      ['Why do we forget dreams so quickly?', 'Most dreams fade within minutes of waking up. If you want to remember one, jot down a few words on your phone or in a notebook as soon as you wake.'],
    ],
    toolTitle: 'Free Dream Interpreter – Write Down Your Dream | Chaput',
    toolDesc: 'Write down what happened in your dream and read about the details you remember. It’s free, with no sign-up. Your words stay in your browser.',
    toolEyebrow: 'Dream interpreter',
    toolH1: 'Type your dream and *we’ll read it*',
    toolLead: 'What stayed with you when you woke up? A few lines are enough. Your reading is free and your words stay in your browser.',
    toolLabel: 'Describe your dream', toolPh: 'For example: I was swimming in the sea, then I saw a black cat on the shore and one of my teeth broke...',
    moodLabel: 'How did you feel in the dream?', moods: [['', 'I don’t remember'], ['good', 'Good, calm'], ['scared', 'Scared'], ['sad', 'Sad'], ['odd', 'Confused, strange']],
    toolBtn: 'Interpret my dream', toolPrivacy: 'What you write isn’t sent anywhere. The reading is put together in your browser.',
    toolGuide: [
      ['How does the interpreter work?', 'We look for the dictionary’s symbols in what you wrote: animals, people, places, colours, events. For each match we take its meaning, the version closest to your dream and the feeling you picked, and write them up as one reading. There is no AI involved; every line comes from the dictionary.'],
      ['What should I write for a better reading?', 'Name the things you saw: “cat”, “my ex”, “the sea”. Add what you were doing: “flying”, “running away”, “my tooth broke”. Colours, places and feelings make the reading sharper.'],
      ['Are dream readings real?', 'Dream readings don’t predict the future. But dreams often feed on whatever is on your mind those days, so treat a reading as a small hint for listening to yourself.'],
    ],
  },
};

const fill = (s, o) => String(s).replace(/\{(\w+)\}/g, (_, k) => (o[k] ?? `{${k}}`));
const trUpperFirst = (s, lang) => s.charAt(0).toLocaleUpperCase(lang) + s.slice(1);
const titleCase = (s, lang) => s.split(' ').map((w, i) => (i > 0 && /^(ve|ile|ya|da|de|mi|of|a|an|the|and|about|to|in|on|your|with|for)$/i.test(w) && lang === 'en' ? w : (lang === 'tr' && i > 0 && /^(ve|ile|ya|da|de)$/.test(w) ? w : trUpperFirst(w, lang)))).join(' ');
const lowerFirst = (s) => s.charAt(0).toLowerCase() + s.slice(1);
const stripRuyada = (s) => s.replace(/^Rüyada\s+/, '');
const clip = (s, n = 158) => (s.length <= n ? s : s.slice(0, s.lastIndexOf(' ', n - 1)).replace(/[,;:]$/, '') + '…');

function q(lang, key, e) {
  const t = e[lang].title;
  if (lang === 'tr') return fill(T.tr[key], { t });
  const lower = lowerFirst(t);
  return fill(T.en[key], { t: lower, does: /^dreams\b/i.test(t) ? 'do' : 'does' }).replace(/^Is dreams/, 'Are dreams');
}

const conversationDreams = new Set(['text-from-an-ex', 'message-seen-no-reply', 'cant-dial-phone']);

function hookKind(e) {
  if (conversationDreams.has(e.id)) return 'conversation';
  if (e.id === 'wish-tree') return 'wish';
  if (e.cat === 'people') return 'people';
  if (e.cat === 'strange') return 'strange';
  return 'default';
}

function card(e, lang) {
  return `<li><a class="dcard" href="${url(e, lang)}"><span class="dcard__t">${esc(e[lang].title)}</span><span class="dcard__s">${esc(e[lang].short)}</span></a></li>`;
}
function chipList(list, lang) {
  return `<ul class="dlinks">${list.map((e) => `<li><a href="${url(e, lang)}">${esc(e[lang].title)}</a></li>`).join('')}</ul>`;
}

function interpretForm(lang, place) {
  const t = T[lang];
  return `<form class="dask" action="${TOOL[lang]}" method="get" data-place="${place}">
  <h2>${rich(t.interpret)}</h2>
  <label class="sr" for="dask-${place}">${esc(t.interpret.replace(/\*/g, ''))}</label>
  <textarea maxlength="4000" id="dask-${place}" rows="3" placeholder="${esc(t.interpretPh)}" required></textarea>
  <noscript>${lang === 'tr' ? 'Rüyanı yorumlamak için JavaScript’i aç.' : 'Enable JavaScript to read your dream.'}</noscript>
  <button disabled type="submit" class="tbtn">${esc(t.interpretBtn)}</button>
</form>`;
}

// ---------- entry pages ----------
async function entryPage(e, lang) {
  const t = T[lang];
  const E = e[lang];
  const modified = e.modified || e.published || updated;
  const displayDate = new Intl.DateTimeFormat(lang === 'tr' ? 'tr-TR' : 'en-GB', {
    day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC',
  }).format(new Date(modified));
  const other = lang === 'tr' ? 'en' : 'tr';
  const vt = E.variants.map(([title]) => (lang === 'tr' ? trUpperFirst(stripRuyada(title), 'tr') : title));
  const desc = clip(fill(t.pageDesc, { s: E.short, v: vt.length > 1 ? fill(t.descTail, { a: vt[0], b: lowerFirst(vt[1]) }) : '' }));
  const parents = [...topics].filter(([, children]) => children.includes(e.id)).map(([id]) => id);
  const related = [...new Set([...parents, ...(e.related || [])])].map((id) => byId.get(id)).filter(Boolean).slice(0, 5);
  const sameCat = entries.filter((x) => x.cat === e.cat && x.id !== e.id && !related.includes(x));
  // a stable but different slice of the category for each page, so every page links somewhere new
  const start = sameCat.length ? (entries.indexOf(e) * 7) % sameCat.length : 0;
  const more = [...sameCat.slice(start), ...sameCat.slice(0, start)].slice(0, 10);
  const c = crumbs(lang, [[BASE[lang], lang === 'tr' ? 'Rüya tabirleri' : 'Dream meanings'], [catUrl(e.cat, lang), catName(e.cat, lang)], [url(e, lang), E.title]]);
  const appCard = hook(lang, hookKind(e), 'entry');
  const dreamForm = interpretForm(lang, 'entry');
  const variantsTitle = lang === 'tr' ? fill(t.variants, { n: E.name }) : t.variants;
  const faq = [[q(lang, 'q1', e), `${E.short} ${E.meaning[0]}`], [q(lang, 'q3', e), E.good]];
  if (E.variants[0]) faq.push([`${E.variants[0][0]}${lang === 'tr' ? ' ne anlama gelir?' : ': what does it mean?'}`, E.variants[0][1]]);

  const body = `<article class="dentry wrap wrap--narrow">
${c.html}
<header class="dhead">
  <p class="eyebrow">${esc(catName(e.cat, lang))}</p>
  <h1>${esc(E.title)}</h1>
  <div class="danswer"><span class="danswer__k">${esc(t.short)}</span><p>${esc(E.short)}</p></div>
  <div class="dmeta"><span>${esc(t.updated + displayDate)}</span>${shareButton(lang, E.title)}</div>
</header>
${topicLinks(e, lang)}<section class="dsec">
  <h2>${esc(q(lang, 'q1', e))}</h2>
  <p>${esc(E.meaning[0])}</p>
  <h2>${esc(t.q2)}</h2>
  <p>${esc(E.meaning[1])}</p>
</section>
<section class="dsec">
  <h2>${esc(variantsTitle)}</h2>
  <div class="dvars">
${E.variants.map(([vt2, vx], i) => `    <div class="dvar" id="${slugify(vt2, lang)}"><h3>${esc(vt2)}</h3><p>${esc(vx)}</p></div>`).join('\n')}
  </div>
</section>
<section class="dsec dgood">
  <h2>${esc(q(lang, 'q3', e))}</h2>
  <p>${esc(E.good)}</p>
</section>
${(conversationDreams.has(e.id) ? [appCard, dreamForm] : [dreamForm, appCard]).join('\n')}
${related.length ? `<section class="dsec"><h2>${esc(t.related)}</h2><ul class="dcards">${related.map((x) => card(x, lang)).join('')}</ul></section>` : ''}
${more.length ? `<section class="dsec"><h2>${esc(fill(t.more, { c: catName(e.cat, lang) }))}</h2>${chipList(more, lang)}<a class="tmore" href="${catUrl(e.cat, lang)}">${esc(t.allIn)}</a></section>` : ''}
</article>`;

  const html = page({
    lang, path: url(e, lang), alt: { tr: url(e, 'tr'), en: url(e, 'en') }, theme: 'dream',
    title: fill(t.pageTitle, { T: titleCase(E.title, lang) }), ogTitle: E.title, description: desc,
    schema: [
      c.schema,
      {
        '@type': 'Article', headline: E.title, description: E.short, inLanguage: lang,
        datePublished: e.published || updated, dateModified: modified, mainEntityOfPage: site + url(e, lang),
        author: organization, publisher: organization, about: E.name,
      },
      { '@type': 'FAQPage', mainEntity: faq.map(([qq, a]) => ({ '@type': 'Question', name: qq, acceptedAnswer: { '@type': 'Answer', text: a } })) },
    ],
    body,
  });
  await write(url(e, lang), html);
}

// ---------- hub ----------
const POPULAR = ['snake', 'teeth-falling-out', 'ex-partner', 'text-from-an-ex', 'cant-dial-phone', 'message-seen-no-reply', 'baby', 'being-pregnant', 'cat', 'gold', 'mouse', 'dog', 'snow', 'earthquake', 'sea', 'fish', 'crying', 'driving-a-car', 'eggs', 'olive', 'going-abroad', 'wedding-dress', 'own-wedding', 'money', 'flying', 'falling', 'deceased-mother', 'jinn', 'house', 'blood', 'hair-loss', 'black-cat', 'broken-tooth', 'own-death', 'funeral', 'rain', 'fire', 'spider', 'lice', 'bird', 'horse', 'kissing', 'crush'];

// A reader landing on the broad term can jump to a scene or follow a more specific article.
const topics = new Map(Object.entries({
  snake: ['snake-bite', 'black-snake', 'killing-a-snake', 'white-snake', 'green-snake', 'yellow-snake'],
  gold: ['gold-bracelet', 'gold-coins', 'gold-necklace', 'ring'],
  cat: ['kitten', 'black-cat', 'white-cat', 'many-cats', 'lost-pet', 'cat-bite'],
  dog: ['dog-bite', 'dog-chasing', 'puppy', 'stray-dog', 'black-dog', 'white-dog'],
  'teeth-falling-out': ['teeth', 'growing-new-teeth', 'broken-tooth', 'loose-tooth', 'front-teeth', 'tooth-extraction'],
  baby: ['newborn', 'crying-baby', 'baby-in-arms', 'breastfeeding', 'twins'],
  'being-pregnant': ['pregnant-woman', 'pregnant-friend', 'giving-birth'],
  'ex-partner': ['text-from-an-ex', 'ex-partner-meeting', 'ex-spouse'],
}));
for (const [main, children] of topics) {
  for (const id of [main, ...children]) {
    if (!byId.has(id)) throw Error('Unknown dream topic: ' + id);
  }
}
function topicLinks(e, lang) {
  const children = topics.get(e.id);
  if (!children) return '';
  const label = lang === 'tr' ? 'Rüyanda hangisi vardı?' : 'What do you remember?';
  const sections = e[lang].variants.map(([title]) =>
    `<li><a href="#${slugify(title, lang)}">${esc(lang === 'tr' ? trUpperFirst(stripRuyada(title), lang) : title)}</a></li>`);
  const pages = children.map(id => {
    const child = byId.get(id);
    return `<li><a href="${url(child, lang)}">${esc(lang === 'tr' ? trUpperFirst(stripRuyada(child.tr.title), lang) : child.en.name)}</a></li>`;
  });
  return `<nav class="dsec" aria-labelledby="dream-details"><h2 id="dream-details">${label}</h2><ul class="dlinks">${[...sections, ...pages].join('')}</ul></nav>`;
}

function searchBox(lang) {
  const t = T[lang];
  return `<div class="dsearch" data-dsearch="${lang}">
  <label for="dsearch-${lang}">${esc(t.search)}</label>
  <div class="dsearch__row">
    <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="m16 16 4.5 4.5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>
    <input id="dsearch-${lang}" type="search" maxlength="400" autocomplete="off" placeholder="${esc(t.searchPh)}" data-none="${esc(t.searchNone)}" data-tool="${TOOL[lang]}">
  </div>
  <ul class="dsearch__results" aria-live="polite" hidden></ul>
</div>`;
}

function lettersNav(lang, current) {
  const used = new Set(entries.map((e) => letterOf(e, lang)));
  return `<nav class="dletters" aria-label="${esc(T[lang].letters)}">${ALPHA[lang].filter((l) => used.has(l)).map((l) => (l === current ? `<span aria-current="page">${l}</span>` : `<a href="${letterPath(l, lang)}">${l}</a>`)).join('')}</nav>`;
}

function catsGrid(lang) {
  return `<ul class="dcats">${Object.keys(CATS).map((cat) => {
    const list = entries.filter((e) => e.cat === cat);
    if (!list.length) return '';
    return `<li><a href="${catUrl(cat, lang)}"><span class="dcats__n">${esc(fill(T[lang].count, { n: list.length }))}</span><span class="dcats__t">${esc(catName(cat, lang))}</span><span class="dcats__ex">${esc(list.slice(0, 4).map((e) => e[lang].name).join(', '))}</span></a></li>`;
  }).join('')}</ul>`;
}

function toolTeaser(lang) {
  const t = T[lang];
  return `<section class="tteaser">
  <div><h2>${rich(t.toolTeaserTitle)}</h2><p>${esc(t.toolTeaserText)}</p></div>
  <a class="tbtn" href="${TOOL[lang]}">${esc(t.toolTeaserCta)}</a>
</section>`;
}

function faqBlock(items) {
  return `<div class="tfaq">${items.map(([qq, a]) => `<details class="faq-item"><summary>${esc(qq)}</summary><p>${esc(a)}</p></details>`).join('')}</div>`;
}
const faqSchema = (items) => ({ '@type': 'FAQPage', mainEntity: items.map(([qq, a]) => ({ '@type': 'Question', name: qq, acceptedAnswer: { '@type': 'Answer', text: a } })) });

async function hub(lang) {
  const t = T[lang];
  const popular = POPULAR.filter(id => !topics.has(id)).map(id => byId.get(id)).filter(Boolean);
  const c = crumbs(lang, [[BASE[lang], lang === 'tr' ? 'Rüya tabirleri' : 'Dream meanings']]);
  const body = `<section class="thero wrap">
  <div class="thero__text">
    ${c.html}
    <p class="eyebrow">${esc(t.hubEyebrow)}</p>
    <h1>${rich(t.hubH1)}</h1>
    <p class="lead">${esc(t.hubLead)}</p>
    ${searchBox(lang)}
  </div>
  ${figure('moonpillow', t.hubEyebrow, 'hl--hero')}
</section>
<div class="wrap">
<section class="dsec"><h2>${lang === 'tr' ? 'Konusuna göre rüya tabirleri' : 'Dream meanings by subject'}</h2>${chipList([...topics.keys()].map(id => byId.get(id)), lang)}</section>
${toolTeaser(lang)}
<section class="dsec"><h2>${esc(t.popular)}</h2>${chipList(popular, lang)}</section>
<section class="dsec"><h2>${esc(t.cats)}</h2>${catsGrid(lang)}</section>
<section class="dsec"><h2>${esc(t.letters)}</h2>${lettersNav(lang)}</section>
<p><a class="tmore" href="${searchNote[lang]}">${lang === 'tr' ? 'Türkiye’de rüyalar nasıl aranıyor? 8 konudan 80 Google önerisi' : 'How people search for dreams in Turkish: 80 suggestions across 8 subjects'}</a></p>
${hook(lang, 'default', 'hub')}
<section class="dsec"><h2>${lang === 'tr' ? 'Sık sorulanlar' : 'Common questions'}</h2>${faqBlock(t.hubFaq)}</section>
</div>`;
  await write(BASE[lang], page({
    lang, path: BASE[lang], alt: { tr: BASE.tr, en: BASE.en }, theme: 'dream', ogType: 'website',
    title: t.hubTitle, description: t.hubDesc,
    schema: [c.schema, { '@type': 'CollectionPage', name: plainTitle(t.hubH1), url: site + BASE[lang], inLanguage: lang, publisher: organization }, faqSchema(t.hubFaq)],
    body, scripts: ['/assets/tools/dream-match.js', '/assets/tools/dreams.js'],
  }));
}
const plainTitle = (s) => s.replace(/\*/g, '');

async function category(cat, lang) {
  const t = T[lang];
  const list = entries.filter((e) => e.cat === cat).sort(sortBy(lang));
  if (!list.length) return;
  const name = catName(cat, lang);
  const c = crumbs(lang, [[BASE[lang], lang === 'tr' ? 'Rüya tabirleri' : 'Dream meanings'], [catUrl(cat, lang), name]]);
  const body = `<section class="dlist wrap">
${c.html}
<p class="eyebrow">${esc(fill(t.count, { n: list.length }))}</p>
<h1>${esc(name)}</h1>
${searchBox(lang)}
<ul class="dcards">${list.map((e) => card(e, lang)).join('')}</ul>
<section class="dsec"><h2>${esc(t.cats)}</h2>${catsGrid(lang)}</section>
${hook(lang, cat === 'people' ? 'people' : cat === 'strange' ? 'strange' : 'default', 'category')}
</section>`;
  await write(catUrl(cat, lang), page({
    lang, path: catUrl(cat, lang), alt: { tr: catUrl(cat, 'tr'), en: catUrl(cat, 'en') }, theme: 'dream', ogType: 'website',
    title: fill(t.catTitle, { c: name }),
    description: clip(fill(t.catDesc, { c: name, cl: name.toLowerCase(), n: list.length, ex: list.slice(0, 3).map((e) => e[lang].title).join(', ') })),
    schema: [c.schema, { '@type': 'CollectionPage', name, url: site + catUrl(cat, lang), inLanguage: lang }],
    body, scripts: ['/assets/tools/dream-match.js', '/assets/tools/dreams.js'],
  }));
}

async function letter(l, lang) {
  const t = T[lang];
  const list = entries.filter((e) => letterOf(e, lang) === l).sort(sortBy(lang));
  if (!list.length) return;
  const path = letterPath(l, lang);
  // the same letter exists in both languages only for A-Z; hreflang only where both exist
  const trHas = entries.some((e) => letterOf(e, 'tr') === l);
  const enHas = entries.some((e) => letterOf(e, 'en') === l);
  const c = crumbs(lang, [[BASE[lang], lang === 'tr' ? 'Rüya tabirleri' : 'Dream meanings'], [path, l]]);
  const body = `<section class="dlist wrap">
${c.html}
<p class="eyebrow">${esc(fill(t.count, { n: list.length }))}</p>
<h1>${rich(fill(t.letterH1, { l }))}</h1>
${lettersNav(lang, l)}
<ul class="dcards">${list.map((e) => card(e, lang)).join('')}</ul>
${hook(lang, 'default', 'letter')}
</section>`;
  await write(path, page({
    lang, path, alt: { tr: trHas ? letterPath(l, 'tr') : undefined, en: enHas ? letterPath(l, 'en') : undefined }, theme: 'dream', ogType: 'website',
    title: fill(t.letterTitle, { l }), description: clip(fill(t.letterDesc, { l, n: list.length, ex: list.slice(0, 4).map((e) => e[lang].title).join(', ') })),
    schema: [c.schema], body,
  }));
}

async function tool(lang) {
  const t = T[lang];
  const c = crumbs(lang, [[BASE[lang], lang === 'tr' ? 'Rüya tabirleri' : 'Dream meanings'], [TOOL[lang], t.toolEyebrow]]);
  const body = `<section class="thero thero--tool wrap">
  <div class="thero__text">
    ${c.html}
    <p class="eyebrow">${esc(t.toolEyebrow)}</p>
    <h1>${rich(t.toolH1)}</h1>
    <p class="lead">${esc(t.toolLead)}</p>
  </div>
  ${figure('moonpillow', t.toolEyebrow, 'hl--hero')}
</section>
<div class="wrap wrap--narrow">
<form class="dtool" id="dtool">
  <label for="dtool-text">${esc(t.toolLabel)}</label>
  <textarea maxlength="4000" id="dtool-text" rows="6" placeholder="${esc(t.toolPh)}" required></textarea>
  <noscript>${lang === 'tr' ? 'Rüyanı yorumlamak için JavaScript’i aç.' : 'Enable JavaScript to read your dream.'}</noscript>
  <fieldset class="dmood"><legend>${esc(t.moodLabel)}</legend>
    ${t.moods.map(([v, label], i) => `<label><input type="radio" name="mood" value="${v}"${i === 0 ? ' checked' : ''}><span>${esc(label)}</span></label>`).join('\n    ')}
  </fieldset>
  <button disabled type="submit" class="tbtn tbtn--big">${esc(t.toolBtn)}</button>
  <p class="dtool__privacy">${esc(t.toolPrivacy)}</p>
</form>
<div class="dresult" id="dresult" aria-live="polite" hidden></div>
${hook(lang, 'default', 'tool')}
<section class="dsec">${t.toolGuide.map(([h, p]) => `<h2>${esc(h)}</h2><p>${esc(p)}</p>`).join('\n')}</section>
<section class="dsec"><h2>${esc(t.popular)}</h2>${chipList(POPULAR.map((id) => byId.get(id)).filter(Boolean).slice(0, 24), lang)}</section>
</div>`;
  await write(TOOL[lang], page({
    lang, path: TOOL[lang], alt: { tr: TOOL.tr, en: TOOL.en }, theme: 'dream', ogType: 'website',
    title: t.toolTitle, description: t.toolDesc,
    schema: [c.schema, {
      '@type': 'WebApplication', name: plainTitle(t.toolH1), url: site + TOOL[lang], applicationCategory: 'LifestyleApplication',
      operatingSystem: 'Any', inLanguage: lang, offers: { '@type': 'Offer', price: '0', priceCurrency: 'TRY' }, publisher: organization,
    }, faqSchema(t.toolGuide)],
    body, scripts: ['/assets/tools/dream-match.js', '/assets/tools/dreams.js'],
  }));
}

// ---------- indexes for search + interpreter ----------
async function indexes() {
  await mkdir(join(root, 'assets', 'tools'), { recursive: true });
  for (const lang of ['tr', 'en']) {
    const data = entries.map((e) => ({
      i: e.id, c: e.cat, n: e[lang].name, t: e[lang].title, s: e[lang].short, u: url(e, lang),
      m: e[lang].match, v: e[lang].variants.map(([title, text, aliases]) => [title, text, slugify(title, lang), ...(aliases ? [aliases] : [])]),
    }));
    await writeFile(join(root, 'assets', 'tools', `dreams-${lang}.json`), JSON.stringify(data));
  }
}

// Clear old generated pages first so removed entries don't linger.
for (const lang of ['tr', 'en']) await rm(join(root, BASE[lang].replace(/^\//, '')), { recursive: true, force: true });

for (const lang of ['tr', 'en']) {
  for (const e of entries) await entryPage(e, lang);
  await hub(lang);
  await writeSearchNote(lang, BASE[lang], id => url(byId.get(id), lang));
  for (const cat of Object.keys(CATS)) await category(cat, lang);
  for (const l of [...ALPHA[lang], '#']) await letter(l, lang);
  await tool(lang);
}
for (const [lang, retired] of [['tr', 'ruyada-bagiramamak'], ['en', 'unable-to-scream']]) {
  const entry = byId.get('screaming-without-voice');
  const target = url(entry, lang);
  const title = esc(entry[lang].title);
  await write(BASE[lang] + retired + '/', `<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><title>${title}</title><link rel="canonical" href="${site}${target}"><meta http-equiv="refresh" content="0;url=${target}"></head><body><a href="${target}">${title}</a></body></html>`);
}
await indexes();
console.log(`Dreams: ${entries.length} entries from ${files.length} files -> ${entries.length * 2} entry pages, hubs, categories, letters, interpreter.`);

// Builds the dream dictionary and the dream interpreter from scripts/data/dreams/*.json.
//   Turkish: /ruya-tabirleri/ (hub), /ruya-tabirleri/<slug>/, /ruya-tabirleri/kategori/<cat>/,
//            /ruya-tabirleri/harf/<letter>/, /ruya-yorumla/
//   English: /en/dream-meaning/ ..., /en/dream-meaning/<slug>/, /en/dream-meaning/category/<cat>/,
//            /en/dream-meaning/letter/<letter>/, /en/dream-interpreter/
// Plus the search/interpreter indexes in assets/tools/dreams-<lang>.json.
// Run: node scripts/build-dreams.mjs   (node 20+)
import { createHash } from 'node:crypto';
import { readdir, readFile, rm, writeFile, mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { searchNote, writeSearchNote } from './tools/dream-search-note.mjs';
import {
  root, site, updated, catalogueUpdated, esc, rich, slugify, write, page, hook, inlineCta, crumbs, figure, shareButton, organization, L,
} from './tools/shared.mjs';

const dataDir = join(root, 'scripts', 'data', 'dreams');
const files = (await readdir(dataDir)).filter((f) => f.endsWith('.json')).sort();
const v2Entries = new Set();
const raw = (await Promise.all(files.map(async (file) => {
  const list = JSON.parse(await readFile(join(dataDir, file), 'utf8'));
  if (file.startsWith('v2-')) {
    for (const entry of list) if (entry.published) v2Entries.add(entry);
  }
  return list;
}))).flat();

// Reject duplicate IDs and URLs before writing pages.
const entries = [];
const seen = new Set();
for (const e of raw) {
  e.tr.slug = e.tr.slug || slugify(e.tr.title, 'tr');
  e.en.slug = e.en.slug || slugify(e.en.name, 'en');
  for (const lang of ['tr', 'en']) {
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(e[lang].slug)) throw Error('Invalid dream slug: ' + e.id);
  }
  const keys = [`id:${e.id}`, `tr:${e.tr.slug}`, `en:${e.en.slug}`];
  if (keys.some((k) => seen.has(k))) { throw new Error(`Duplicate dream ID or URL: ${e.id}`); }
  keys.forEach((k) => seen.add(k));
  entries.push(e);
}
const byId = new Map(entries.map((e) => [e.id, e]));
const incoming = new Map();
for (const e of entries) {
  for (const id of e.related) {
    if (!byId.has(id) || id === e.id) throw Error(`Invalid related dream: ${e.id} → ${id}`);
    if (v2Entries.has(e) && !v2Entries.has(byId.get(id))) continue;
    if (!incoming.has(id)) incoming.set(id, []);
    incoming.get(id).push(e.id);
  }
}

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
  animals: {
    tr: ['Hayvanlar', 'hayvanlar', "Rüyanda kendi kedini mi gördün, yoksa peşine bir köpek mi takıldı? Hatırladığın hayvanı seçip yaklaşma, kaçma ve bakım verme gibi sahnelerin yorumunu okuyabilirsin."],
    en: ['Animals', 'animals', "Start with the animal you remember. A dog following you home feels different from one chasing you down the street. Each entry covers several encounters."],
  },
  creatures: {
    tr: ['Kuşlar, böcekler ve masal yaratıkları', 'kuslar-bocekler-ve-yaratiklar', "Eve giren bir kuş, kolunda yürüyen bir böcek ya da yolda gördüğün bir yılan. Bu bölümde hayvanın türüne ve onunla nasıl karşılaştığına göre tabir bulabilirsin."],
    en: ['Birds, bugs and mythical creatures', 'creatures', "Look up a bird that flew indoors, an insect on your arm or a snake on the path. The entries distinguish the creature from what it did in the dream."],
  },
  people: {
    tr: ['İnsanlar ve ilişkiler', 'insanlar', "Eski sevgilinle konuşmak, bir arkadaşına sarılmak, yıllar önce kaybettiğin birini görmek. Aklında kalan kişiyi ya da aranızda geçen olayı seç."],
    en: ['People and relationships', 'people', "Did you run into an ex, hug a friend or see someone you miss? Look up the person you remember or the conversation that stayed with you."],
  },
  body: {
    tr: ['Beden ve duygular', 'beden-ve-duygular', "Dişinin kırılmasıyla sallanması için ayrı yorumlar var. Burada bedeninle ilgili rüyaları ve korkmak, gülmek ya da ağlamak gibi hatırladığın duyguları bulabilirsin."],
    en: ['Body and feelings', 'body-and-feelings', "A loose tooth and a broken tooth have separate entries. Browse changes you noticed in your body and moments you remember laughing, crying or feeling afraid."],
  },
  events: {
    tr: ['Olaylar ve yaşananlar', 'olaylar', "Sınava yetişememek, bir düğüne katılmak veya taşınmak gibi rüyalarda olayın nerede kesildiği akılda kalabilir. Aşağıdan yaşadığın sahneyi bul."],
    en: ['Things that happen', 'events', "Perhaps you missed an exam, went to a wedding or packed to move. Look up the part you remember, even if you woke before you found out how it ended."],
  },
  nature: {
    tr: ['Doğa, hava ve gökyüzü', 'doga-ve-gokyuzu', "Dalgaların büyümesi, karın yağmaya başlaması veya gökyüzünün kararması aynı manzaraya başka bir hava verir. Gördüğün doğa olayından başlayabilirsin."],
    en: ['Nature, weather and sky', 'nature-and-sky', "A rough sea has its own entry, as do calm water, heavy rain and snow. Start with the detail that best describes the landscape you remember."],
  },
  places: {
    tr: ['Yerler, evler ve araçlar', 'yerler-ve-araclar', "Çocukluk evine dönmekle tanımadığın bir evde yolunu aramak farklı hisler uyandırabilir. Evleri, sokakları ve yolculukta gördüğün araçları burada bulabilirsin."],
    en: ['Places, homes and vehicles', 'places-and-vehicles', "Returning to a childhood home can feel quite different from finding your way around a strange house. Browse homes, public places and the vehicles you travelled in."],
  },
  objects: {
    tr: ['Eşyalar, para ve takılar', 'esyalar', "Kaybettiğin anahtar, sana verilen bir yüzük ya da içinde para bulduğun cüzdan. Eşyayı seçtikten sonra onu kimin kullandığına veya sana nasıl ulaştığına bak."],
    en: ['Objects, money and jewellery', 'objects', "Start with the object you remember, such as a key, a ring or a wallet. Finding it, giving it away and searching for it are different scenes."],
  },
  food: {
    tr: ['Yiyecekler, çiçekler ve ağaçlar', 'yiyecekler-ve-bitkiler', "Ekmek pişirmek, sofraya oturmak ve dalından meyve toplamak için ayrı maddeler var. Yemeği, ağacı ya da çiçeği adıyla bulabilirsin."],
    en: ['Food, flowers and trees', 'food-and-plants', "Look up baking bread, sharing a meal or picking fruit from a tree. You can also browse by the name of the food, flower or plant you saw."],
  },
  strange: {
    tr: ['Tuhaf ve modern rüyalar', 'tuhaf-ruyalar', "Telefonun bir türlü aramaması, yazıların okunmaması, bir hayvana dönüşmek. Gündelik hayatın hangi kuralı rüyanda değiştiyse oradan başlayabilirsin."],
    en: ['Strange and modern dreams', 'strange-dreams', "Perhaps your phone refused to dial, the writing kept changing or you turned into an animal. Look for the moment the ordinary rules stopped working."],
  },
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
// Turkish letters with dots/cedillas need their own URLs: ç -> c-cedilla style names keep A-Z unique.
const LETTER_URL = { 'Ç': 'c-', 'Ş': 's-', 'Ö': 'o-', 'Ü': 'u-', 'İ': 'i-', 'I': 'i' };
const letterPath = (c, lang) => `${BASE[lang]}${lang === 'tr' ? 'harf' : 'letter'}/${c === '#' ? '0-9' : (lang === 'tr' && LETTER_URL[c]) || c.toLowerCase()}/`;

const collator = { tr: new Intl.Collator('tr'), en: new Intl.Collator('en') };
const sortBy = (lang) => (a, b) => collator[lang].compare(a[lang].name, b[lang].name);

const T = {
  tr: {
    hubTitle: 'Rüya Tabirleri Sözlüğü | Chaput',
    hubDesc: 'Rüyanda aklında kalan kişiyi, yeri ya da olayı sözlükte ara. Birkaç ayrıntı hatırlıyorsan rüyanı kendi cümlelerinle yazıp yorumunu okuyabilirsin.',
    hubH1: '*Rüya tabirleri* sözlüğü',
    hubLead: 'Aklında kalan bir ayrıntıyı yaz. “Eski evimizdeydim” ya da “kedim konuşuyordu” gibi.',
    search: 'Sözlükte ara', searchPh: 'Örneğin yılan, diş, eski sevgili', searchNone: 'Bu ifade için ayrı bir madde yok.',
    toolTeaserTitle: 'Rüyanı yaz, *yorumunu oku*',
    toolTeaserText: 'Rüyanı birkaç cümleyle yaz, içindeki sembolleri bulup sana tek bir yorum çıkaralım. Hiçbir şey kaydedilmez, her şey tarayıcında çalışır.',
    toolTeaserCta: 'Rüyamı ücretsiz yorumla',
    popular: 'Sözlükten seçilen rüyalar', cats: 'Kategoriler', letters: 'A’dan Z’ye rüya tabirleri', count: '{n} rüya',
    short: 'Kısaca', updated: 'Güncellendi: ',
    reading: 'Bu rüya nasıl yorumlanır?', variants: 'Rüyada hatırladığın ayrıntılar', related: 'Benzer rüyalar',
    interpret: 'Rüyanın tamamını yaz, *birlikte yorumlayalım*', interpretPh: 'Rüyamda ...', interpretBtn: 'Yorumla',
    catTitle: 'Rüya tabirleri: {c} | Chaput',
    letterTitle: '{l} Harfiyle Başlayan Rüya Tabirleri | Chaput', letterDesc: '{l} harfiyle başlayan {n} rüyanın anlamı: {ex}.',
    letterH1: '*{l} harfi* ile başlayan rüyalar',
    hubFaq: [
      ['Rüya tabiri nedir?', 'Rüya tabiri, rüyada görülen sembollerin ne anlama geldiğini yorumlamaktır. Sözlükte bir simgenin geleneksel tabirini ve rüyada nasıl karşına çıktığını birlikte ele alıyoruz. Bir anahtarı bulmakla onu kaybetmek farklı duygular uyandırabilir.'],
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
    hubH1: '*Dream* dictionary',
    hubLead: 'Start with a detail you remember, like “I was back in my old house” or “my cat could talk.”',
    search: 'Search the dictionary', searchPh: 'For example snake, teeth, ex', searchNone: 'We couldn’t find that. Write your whole dream into the interpreter and it will look for other symbols.',
    toolTeaserTitle: 'Let’s *read your dream* together',
    toolTeaserText: 'Write your dream in a few sentences and we’ll find its symbols and put them into one reading. Nothing is saved; it all runs in your browser.',
    toolTeaserCta: 'Interpret my dream',
    popular: 'Explore dream meanings', cats: 'Categories', letters: 'Dream meanings from A to Z', count: '{n} dreams',
    short: 'In short', updated: 'Updated ',
    reading: 'Reading the dream', variants: 'Details you might remember', related: 'Related dreams',
    interpret: 'Write your whole dream and *we’ll read it*', interpretPh: 'In my dream ...', interpretBtn: 'Interpret',
    catTitle: 'Dream dictionary: {c} | Chaput',
    letterTitle: 'Dream Meanings Starting with {l} | Chaput', letterDesc: '{n} dream meanings that start with {l}: {ex}.',
    letterH1: 'Dreams starting with *{l}*',
    hubFaq: [
      ['What is dream interpretation?', 'Dream interpretation means reading what the symbols in a dream might stand for. Each entry explores a familiar reading and the part the symbol played in your dream. Finding a key might feel quite different from losing one.'],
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
const stripRuyada = (s) => s.replace(/^Rüyada\s+/, '');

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

// Dreams where an app prompt in the middle of the reading would be out of place.
const quietDreams = new Set(['suicide', 'witnessing-suicide', 'miscarriage', 'cancer-diagnosis', 'mother-with-cancer']);
const isQuiet = (e) => quietDreams.has(e.id) || quietDreams.has(e.en.slug);

function relatedIds(e) {
  const children = topics.get(e.id) || [];
  return [...new Set([...(topicParents.get(e.id) || []), ...e.related, ...(incoming.get(e.id) || [])])]
    .filter(id => !children.includes(id)).slice(0, 5);
}

// "More dreams like this": without it, over half of the entries had no link from any other
// entry and Google left them undiscovered. Every entry gets at least MIN_LINKS incoming links,
// from the entries it names as related first, then from entries that share a related dream,
// then from its category. No page lists more than MAX_MORE.
const MIN_LINKS = 4;
const MAX_MORE = 10;
const more = new Map();
function planMoreLinks() {
  const shown = new Map(entries.map(e => [e.id, new Set([...relatedIds(e), ...(topics.get(e.id) || [])])]));
  const count = new Map(entries.map(e => [e.id, 0]));
  for (const ids of shown.values()) for (const id of ids) count.set(id, count.get(id) + 1);
  for (const e of entries) more.set(e.id, []);
  const sharing = new Map();
  for (const e of entries) for (const id of e.related) sharing.set(id, [...(sharing.get(id) || []), e.id]);
  const byCat = new Map();
  for (const e of entries) byCat.set(e.cat, [...(byCat.get(e.cat) || []), e.id]);
  const lightest = (ids) => [...ids].sort((a, b) => more.get(a).length - more.get(b).length);
  for (const e of [...entries].sort((a, b) => count.get(a.id) - count.get(b.id))) {
    const hosts = new Set([...e.related, ...lightest(e.related.flatMap(id => sharing.get(id) || [])), ...lightest(byCat.get(e.cat))]);
    for (const host of hosts) {
      if (count.get(e.id) >= MIN_LINKS) break;
      if (host === e.id || shown.get(host).has(e.id) || more.get(host).length >= MAX_MORE) continue;
      shown.get(host).add(e.id);
      more.get(host).push(e.id);
      count.set(e.id, count.get(e.id) + 1);
    }
    if (count.get(e.id) < MIN_LINKS) throw Error('Too few internal links: ' + e.id);
  }
}

// Search snippet test, started 2026-12-23: half of the entries (by id hash) list the details
// covered on the page instead of giving the whole answer away in the result.
const listsDetails = (e) => createHash('sha1').update(e.id).digest()[0] % 2 === 0;
function metaDescription(e, lang) {
  if (!listsDetails(e) || isQuiet(e)) return e[lang].short;
  const tail = lang === 'tr'
    ? (n) => `. Rüyanda hangisi vardı? ${n} ayrıntının yorumunu oku.`
    : (n) => `. Which one was in your dream? Read what ${n} details can mean.`;
  const n = e[lang].variants.length;
  const end = tail(n);
  let list = '';
  let used = 0;
  for (const [title] of e[lang].variants) {
    const name = lang === 'tr' ? stripRuyada(title) : title.replace(/^Dreaming (?:of|about|that) /i, '');
    const next = list ? `${list}, ${name.charAt(0).toLocaleLowerCase(lang)}${name.slice(1)}` : trUpperFirst(name, lang);
    if ((next + end).length > 158) break;
    list = next;
    used++;
  }
  return used >= 2 ? list + end : e[lang].short;
}

// ---------- entry pages ----------
async function entryPage(e, lang) {
  const t = T[lang];
  const E = e[lang];
  const faq = v2Entries.has(e) ? E.faq : null;
  // Matches the search ("rüyada X görmek ne anlama gelir", "X dream meaning") on every entry.
  // Long English pairs fall back to the shorter "X Dream Meaning" so Google doesn't cut them.
  const enLong = `${E.name} Dream Meaning: ${E.title}`;
  const pageTitle = lang === 'tr' ? `${E.title} ne anlama gelir?` : enLong.length <= 62 ? enLong : `${E.name} Dream Meaning`;
  const modified = [e.modified || e.published || updated, catalogueUpdated].sort().at(-1);
  const displayDate = new Intl.DateTimeFormat(lang === 'tr' ? 'tr-TR' : 'en-GB', {
    day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC',
  }).format(new Date(modified));
  const related = relatedIds(e).map(id => byId.get(id));
  const moreDreams = more.get(e.id).map(id => byId.get(id));
  const letter = letterOf(e, lang);
  const c = crumbs(lang, [[BASE[lang], lang === 'tr' ? 'Rüya tabirleri' : 'Dream meanings'], [catUrl(e.cat, lang), catName(e.cat, lang)], [url(e, lang), E.title]]);
  const appCard = hook(lang, hookKind(e), 'entry');
  const dreamForm = interpretForm(lang, 'entry');
  const body = `<article class="dentry wrap wrap--narrow">
${c.html}
<header class="dhead">
  <p class="eyebrow">${esc(catName(e.cat, lang))}</p>
  <h1>${esc(E.title)}</h1>
  <div class="danswer"><span class="danswer__k">${esc(t.short)}</span><p>${esc(E.short)}</p></div>
  <div class="dmeta"><span>${esc(t.updated + displayDate)}</span>${shareButton(lang, E.title)}</div>
</header>
${topicLinks(e, lang)}<section class="dsec">
  <h2>${esc(t.reading)}</h2>
  ${E.meaning.map(p => `<p>${esc(p)}</p>`).join('\n  ')}
${E.note ? `  <p>${esc(E.note)}</p>` : ''}
</section>
${isQuiet(e) ? '' : inlineCta(lang, 'dream')}
<section class="dsec">
  <h2>${esc(t.variants)}</h2>
  <div class="dvars">
${E.variants.map(([vt2, vx], i) => `    <div class="dvar" id="${slugify(vt2, lang)}"><h3>${esc(vt2)}</h3><p>${esc(vx)}</p></div>`).join('\n')}
  </div>
</section>
${faq?.length ? `<section class="dsec"><h2>${lang === 'tr' ? 'Sık sorulanlar' : 'Common questions'}</h2>${faqBlock(faq)}</section>\n` : ''}${related.length ? `<section class="dsec"><h2>${esc(t.related)}</h2><ul class="dcards">${related.map(x => card(x, lang)).join('')}</ul></section>` : ''}
${moreDreams.length ? `<nav class="dsec" aria-labelledby="more-dreams"><h2 id="more-dreams">${lang === 'tr' ? 'Bunlar da ilgini çekebilir' : 'More dreams to explore'}</h2>${chipList(moreDreams, lang)}</nav>` : ''}
<nav class="dsec" aria-label="${esc(t.letters)}"><a class="tmore" href="${catUrl(e.cat, lang)}">${esc(catName(e.cat, lang))}</a> · <a class="tmore" href="${letterPath(letter, lang)}">${esc(plainTitle(fill(t.letterH1, { l: letter })))}</a></nav>
${(conversationDreams.has(e.id) ? [appCard, dreamForm] : [dreamForm, appCard]).join('\n')}
</article>`;

  const html = page({
    lang, path: url(e, lang), alt: { tr: url(e, 'tr'), en: url(e, 'en') }, theme: 'dream',
    title: `${pageTitle} | Chaput`, ogTitle: E.title, description: metaDescription(e, lang), ogDescription: E.short, bar: !isQuiet(e),
    schema: [
      c.schema,
      {
        '@type': 'Article', headline: E.title, description: E.short, inLanguage: lang,
        datePublished: e.published || updated, dateModified: modified, mainEntityOfPage: site + url(e, lang),
        author: organization, publisher: organization, about: E.name,
        image: { '@type': 'ImageObject', url: `${site}/assets/tools/og-dream-${lang}.png`, width: 1200, height: 630 },
      },
      ...(faq?.length ? [faqSchema(faq)] : []),
    ],
    body,
  });
  await write(url(e, lang), html);
}

// ---------- hub ----------
const POPULAR = ['snake', 'teeth-falling-out', 'ex-partner', 'text-from-an-ex', 'cant-dial-phone', 'message-seen-no-reply', 'baby', 'being-pregnant', 'cat', 'gold', 'mouse', 'dog', 'snow', 'earthquake', 'sea', 'fish', 'crying', 'driving-a-car', 'eggs', 'olive', 'going-abroad', 'wedding-dress', 'own-wedding', 'money', 'flying', 'falling', 'deceased-mother', 'house', 'blood', 'hair-loss', 'black-cat', 'broken-tooth', 'own-death', 'attending-funeral', 'rain', 'fire-breaking-out', 'spider', 'lice', 'bird', 'horse', 'kissing', 'crush'];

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
// Each v2 article hangs under its parent (related[0]): the parent's "what do you remember?"
// list links down to it, so new pages get a crawl path from the established ones.
// Preserve existing legacy article HTML and its exact topic-link order. New entries remain reachable through hubs, categories, letters, search and related links.
const initialLegacyTopicLinks = ["boy-child", "girl-child", "drinking-blood", "water-general", "handing-out-water", "spilling-water", "getting-a-haircut", "fire", "horse-carriage", "cooking-meat", "giving-out-money", "riding-a-motorbike", "budgies", "cooking-potatoes", "going-to-prison", "cooking-raw-meat", "delivery-courier", "woman-in-wedding-dress"];
for (const id of initialLegacyTopicLinks) {
  const e = byId.get(id);
  if (!e) continue;
  const parent = e.related[0];
  if (!parent || v2Entries.has(byId.get(parent))) continue;
  const list = topics.get(parent) || [];
  if (!list.includes(e.id)) topics.set(parent, [...list, e.id]);
}
for (const id of POPULAR) if (!byId.has(id)) throw Error('Unknown featured dream: ' + id);
const topicParents = new Map();
for (const [main, children] of topics) {
  for (const id of [main, ...children]) {
    if (!byId.has(id)) throw Error('Unknown dream topic: ' + id);
  }
  for (const id of children) {
    if (!topicParents.has(id)) topicParents.set(id, []);
    topicParents.get(id).push(main);
  }
}
planMoreLinks();
function topicLinks(e, lang) {
  const children = topics.get(e.id) || [];
  if (!children.length && e[lang].variants.length < 6) return '';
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
  return `<nav class="dletters" aria-label="${esc(T[lang].letters)}">${[...ALPHA[lang], '#'].filter((l) => used.has(l)).map((l) => (l === current ? `<span aria-current="page">${l}</span>` : `<a href="${letterPath(l, lang)}">${l}</a>`)).join('')}</nav>`;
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
  const popular = POPULAR.filter(id => !topics.has(id)).map(id => byId.get(id));
  const c = crumbs(lang, [[BASE[lang], lang === 'tr' ? 'Rüya tabirleri' : 'Dream meanings']]);
  const body = `<section class="thero wrap">
  <div class="thero__text">
    ${c.html}
    <h1>${rich(t.hubH1)}</h1>
    <p class="lead">${esc(t.hubLead)}</p>
    ${searchBox(lang)}
  </div>
  ${figure('moonpillow', plainTitle(t.hubH1), 'hl--hero')}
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
    schema: [c.schema, { '@type': 'CollectionPage', dateModified: catalogueUpdated, name: plainTitle(t.hubH1), url: site + BASE[lang], inLanguage: lang, publisher: organization }, faqSchema(t.hubFaq)],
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
  const groups = new Map();
  for (const e of list) {
    const letter = letterOf(e, lang);
    if (!groups.has(letter)) groups.set(letter, []);
    groups.get(letter).push(e);
  }
  const letterLabel = l => plainTitle(fill(t.letterH1, { l }));
  const description = CATS[cat][lang][2];
  const heading = lang === 'tr' ? 'Rüya sözlüğünde ' + name.toLocaleLowerCase(lang) : 'Dream dictionary: ' + name;
  const body = `<section class="dlist wrap">
${c.html}
<p class="eyebrow">${esc(fill(t.count, { n: list.length }))}</p>
<h1>${esc(heading)}</h1>
<p class="lead">${esc(description)}</p>
${searchBox(lang)}
<nav class="dletters" aria-label="${esc(t.letters)}">${[...groups.keys()].map(l => `<a href="#group-${l}">${l}</a>`).join('')}</nav>
${[...groups].map(([l, group]) => `<section class="dsec" id="group-${l}"><h2>${l}</h2><ul class="dcards">${group.map(e => card(e, lang)).join('')}</ul><a class="tmore" href="${letterPath(l, lang)}">${esc(letterLabel(l))}</a></section>`).join('\n')}
<section class="dsec"><h2>${esc(t.cats)}</h2>${catsGrid(lang)}</section>
${hook(lang, cat === 'people' ? 'people' : cat === 'strange' ? 'strange' : 'default', 'category')}
</section>`;
  await write(catUrl(cat, lang), page({
    lang, path: catUrl(cat, lang), alt: { tr: catUrl(cat, 'tr'), en: catUrl(cat, 'en') }, theme: 'dream', ogType: 'website',
    title: fill(t.catTitle, { c: name }),
    description,
    schema: [c.schema, { '@type': 'CollectionPage', dateModified: catalogueUpdated, name: heading, description, url: site + catUrl(cat, lang), inLanguage: lang }],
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
    title: fill(t.letterTitle, { l }), description: fill(t.letterDesc, { l, n: list.length, ex: list.slice(0, 3).map(e => e[lang].name).join(', ') }),
    schema: [c.schema, { '@type': 'CollectionPage', dateModified: catalogueUpdated, name: plainTitle(fill(t.letterH1, { l })), url: site + path, inLanguage: lang }], body,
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
  const queryAliases = JSON.parse(await readFile(join(root, 'scripts/data/dream-query-aliases.json'), 'utf8'));
  for (const lang of ['tr', 'en']) {
    const data = entries.map((e) => ({
      i: e.id, c: e.cat, n: e[lang].name, t: e[lang].title, s: e[lang].short, u: url(e, lang),
      m: [...new Set([...e[lang].match, ...(lang === 'tr' ? (queryAliases[e.id] || []) : [])])], v: e[lang].variants.map(([title, text, aliases]) => [title, text, slugify(title, lang), ...(aliases ? [aliases] : [])]),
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

// Checks every dream data file in scripts/data/dreams/*.json against the schema in README.md.
// Usage: node scripts/data/validate-dreams.mjs [file ...]   (no args = all files)
import { readdir, readFile } from 'node:fs/promises';
import { join, resolve, basename } from 'node:path';

const dir = resolve(import.meta.dirname, 'dreams');
const args = process.argv.slice(2);
const files = args.length ? args.map((f) => resolve(f)) : (await readdir(dir)).filter((f) => f.endsWith('.json')).sort().map((f) => join(dir, f));

const banned = [
  /bilinçaltının derinlik/i, /ruhunun/i, /\bkucakla/i, /unutma ki/i, /sadece .{1,40} değil,? aynı zamanda/i,
  /\bjourney\b/i, /\bembrace/i, /\bdelve/i, /tapestry/i, /testament/i, /\bnavigat/i, /\bunlock/i, /a reminder that/i,
  /—/, /!/, /günah|sevap|\bharam|helal|abdest|namaz kıl|tövbe|ahiret|cehennem|\ballah|inşallah|maşallah|hayırlı|peygamber|\bayet\b|tesettür|muska|büyü yapıl/i, /İbn-i Şirin|Ibn Sirin|hadis|hadith|Kuran|Quran/i,
];

const ids = new Map();
const trTitles = new Map();
const enNames = new Map();
let errors = 0;
let count = 0;
const err = (file, id, msg) => { errors++; console.log(`${basename(file)} ${id || '?'}: ${msg}`); };

const words = (s) => String(s).trim().split(/\s+/).filter(Boolean).length;

const tiers = {
  A: { tr: 1300, en: 1000, meaning: [5, 8], variants: [15, 30], faq: [6, 8], related: [4, 5], match: [4, 10] },
  B: { tr: 850, en: 700, meaning: [3, 5], variants: [8, 15], faq: [4, 6], related: [3, 5], match: [3, 8] },
  C: { tr: 550, en: 450, meaning: [2, 3], variants: [4, 8], faq: [3, 4], related: [2, 4], match: [2, 6] },
};
const v2Banned = /hayra yorulur|dua etmek|\bdua\b|ibadet|diyanet|nablus[iî]|ibn[ -]i? ?s[iî]r[iî]n|cennet|aslında|biblical|spiritual meaning|\bgod\b|\bultimately\b/iu;

function checkV2(e, lang, report) {
  const limits = tiers[e.tier];
  if (!limits) return;
  const L = e[lang];
  function checkCount(field, list) {
    const [min, max] = limits[field];
    if (!Array.isArray(list) || list.length < min || list.length > max) report(`${field} requires ${min}-${max} items`);
  }
  for (const field of ['meaning', 'variants', 'faq', 'match']) checkCount(field, L[field]);
  if (lang === 'tr') {
    checkCount('related', e.related);
    if (!L.short?.startsWith(L.title)) report('short must start with tr.title');
  } else if (!/\b(?:dream about|dreaming of)\b/i.test(String(L.short).split(/\s+/).slice(0, 15).join(' '))) {
    report('short needs dream about or dreaming of in the first 15 words');
  }
  if (words(L.short) < 18 || words(L.short) > 30) report('short requires 18-30 words');
  const paragraphs = Array.isArray(L.meaning) ? L.meaning : [];
  if (paragraphs.some(p => words(p) < 40)) report('meaning paragraphs require at least 40 words');
  const content = [L.short, L.note, ...paragraphs];
  for (const field of ['variants', 'faq']) {
    const [min, max] = field === 'faq' ? [35, 80] : [25, 60];
    for (const [i, pair] of (Array.isArray(L[field]) ? L[field] : []).entries()) {
      if (!Array.isArray(pair) || pair.length !== 2 || !pair.every(v => typeof v === 'string' && v.trim())) {
        report(`${field}[${i}] requires two nonempty strings`);
        continue;
      }
      const [heading, body] = pair;
      if (field === 'faq' && !heading.endsWith('?')) report(`faq[${i}] needs a question`);
      if (field === 'variants' && lang === 'tr' && !heading.startsWith('Rüyada ')) report(`variants[${i}] needs Rüyada`);
      if (words(body) < min || words(body) > max) report(`${field}[${i}] has ${words(body)} words (${min}-${max})`);
      content.push(heading, body);
    }
  }
  const main = content.filter(Boolean).join(' ');
  if (words(main) < limits[lang]) report(`main text has ${words(main)} words (minimum ${limits[lang]})`);
  for (const re of [...banned, v2Banned]) if (re.test([L.title, L.name, main].join(' '))) report(`banned phrase ${re}`);
}

for (const file of files) {
  let list;
  try { list = JSON.parse(await readFile(file, 'utf8')); } catch (e) { err(file, '', `invalid JSON: ${e.message}`); continue; }
  if (!Array.isArray(list)) { err(file, '', 'top level must be an array'); continue; }
  const v2 = basename(file).startsWith('v2-');
  if (v2 && list.length > 25) err(file, '', 'v2 files hold at most 25 entries');
  for (const e of list) {
    count++;
    const id = e?.id;
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(id || '')) err(file, id, 'id must be kebab-case');
    if (ids.has(id)) err(file, id, `duplicate id (also in ${ids.get(id)})`); else ids.set(id, basename(file));
    if (v2) {
      if (!Object.hasOwn(tiers, e.tier)) err(file, id, 'tier must be A, B or C');
      if (!/^\d{4}-\d{2}-\d{2}$/.test(e.published || '') || !Number.isFinite(Date.parse(e.published)) ||
          new Date(e.published).toISOString().slice(0, 10) !== e.published) err(file, id, 'invalid published date');
    }
    if (!e.cat) err(file, id, 'missing cat');
    if (!Array.isArray(e.related)) err(file, id, 'related must be an array');
    for (const lang of ['tr', 'en']) {
      const L = e[lang];
      if (!L) { err(file, id, `missing ${lang}`); continue; }
      for (const k of ['name', 'title', 'short']) if (typeof L[k] !== 'string' || !L[k].trim()) err(file, id, `${lang}.${k} missing`);
      if (L.note !== undefined && !(v2 && L.note === null) && (typeof L.note !== 'string' || !L.note.trim())) err(file, id, `${lang}.note must be text`);
      if (lang === 'tr' && !/^Rüyada /.test(L.title || '')) err(file, id, 'tr.title must start with "Rüyada "');
      if (words(L.short) > 34) err(file, id, `${lang}.short too long (${words(L.short)} words)`);
      if (!Array.isArray(L.meaning) || !L.meaning.length) err(file, id, `${lang}.meaning needs a reading`);
      else L.meaning.forEach((p, i) => { const w = words(p); if (typeof p !== 'string' || !w || w > 110) err(file, id, `${lang}.meaning[${i}] has ${w} words (1-110)`); });
      if (!Array.isArray(L.variants) || !L.variants.length) err(file, id, `${lang}.variants needs a distinct scene`);
      else L.variants.forEach((v, i) => { if (!Array.isArray(v) || v.length !== 2 || !v[0] || !v[1]) err(file, id, `${lang}.variants[${i}] must be [title, text]`); });
      if (!Array.isArray(L.match) || !L.match.length) err(file, id, `${lang}.match missing`);
      else if (L.match.some((m) => m !== m.toLocaleLowerCase(lang))) err(file, id, `${lang}.match must be lowercase`);
      if (v2) checkV2(e, lang, msg => err(file, id, lang + '.' + msg));
      const text = [L.short, L.note, ...(L.meaning || []), ...(L.variants || []).flat()].join(' ');
      for (const re of banned) if (re.test(text)) err(file, id, `${lang} uses banned phrase ${re}`);
    }
    const t = e.tr?.title?.toLocaleLowerCase('tr');
    if (t) { if (trTitles.has(t)) err(file, id, `same tr.title as ${trTitles.get(t)}`); else trTitles.set(t, id); }
    const n = e.en?.name?.toLowerCase();
    if (n) { if (enNames.has(n)) err(file, id, `same en.name as ${enNames.get(n)}`); else enNames.set(n, id); }
  }
}
console.log(`${count} entries in ${files.length} files, ${errors} problem(s).`);
process.exit(errors ? 1 : 0);

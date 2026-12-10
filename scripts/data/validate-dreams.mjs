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

for (const file of files) {
  let list;
  try { list = JSON.parse(await readFile(file, 'utf8')); } catch (e) { err(file, '', `invalid JSON: ${e.message}`); continue; }
  if (!Array.isArray(list)) { err(file, '', 'top level must be an array'); continue; }
  for (const e of list) {
    count++;
    const id = e?.id;
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(id || '')) err(file, id, 'id must be kebab-case');
    if (ids.has(id)) err(file, id, `duplicate id (also in ${ids.get(id)})`); else ids.set(id, basename(file));
    if (!e.cat) err(file, id, 'missing cat');
    if (!Array.isArray(e.related)) err(file, id, 'related must be an array');
    for (const lang of ['tr', 'en']) {
      const L = e[lang];
      if (!L) { err(file, id, `missing ${lang}`); continue; }
      for (const k of ['name', 'title', 'short']) if (typeof L[k] !== 'string' || !L[k].trim()) err(file, id, `${lang}.${k} missing`);
      if (L.note !== undefined && (typeof L.note !== 'string' || !L.note.trim())) err(file, id, `${lang}.note must be text`);
      if (lang === 'tr' && !/^Rüyada /.test(L.title || '')) err(file, id, 'tr.title must start with "Rüyada "');
      if (words(L.short) > 34) err(file, id, `${lang}.short too long (${words(L.short)} words)`);
      if (!Array.isArray(L.meaning) || !L.meaning.length) err(file, id, `${lang}.meaning needs a reading`);
      else L.meaning.forEach((p, i) => { const w = words(p); if (typeof p !== 'string' || !w || w > 110) err(file, id, `${lang}.meaning[${i}] has ${w} words (1-110)`); });
      if (!Array.isArray(L.variants) || !L.variants.length) err(file, id, `${lang}.variants needs a distinct scene`);
      else L.variants.forEach((v, i) => { if (!Array.isArray(v) || v.length !== 2 || !v[0] || !v[1]) err(file, id, `${lang}.variants[${i}] must be [title, text]`); });
      if (!Array.isArray(L.match) || !L.match.length) err(file, id, `${lang}.match missing`);
      else if (L.match.some((m) => m !== m.toLocaleLowerCase(lang))) err(file, id, `${lang}.match must be lowercase`);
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

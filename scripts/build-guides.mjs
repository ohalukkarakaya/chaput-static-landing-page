// Builds the editorial guides from scripts/data/seo-guides/{tr,en}/*.md.
//   Turkish: /rehber/ (hub) and /rehber/<slug>/
//   English: /en/guides/ (hub) and /en/guides/<slug>/
// Each article is Markdown with a small YAML frontmatter (see scripts/data/seo-guides/README.md).
// <!-- CTA:inline --> and <!-- CTA:end --> become download boxes built from cta_hook / cta_sub.
// An optional `updated: YYYY-MM-DD` line sets the shown date and dateModified after a real content change.
// Lines starting with `#. ` are the page's own items: numbered through the whole article, and {N} becomes their total.
// `play: <title>` adds a random-item box above the text (`play_sections` = short menu name for each section with items), `copy: "yes"` adds a copy button to each item.
// Image placeholders are skipped until real images exist. Links to /ilan/ and /en/listings/
// pages are checked live; a city page that returns 404 falls back to the listings hub.
// Run: node scripts/build-guides.mjs   (node 20+)
import { readdir, readFile, rm, stat } from 'node:fs/promises';
import { join } from 'node:path';
import { root, site, esc, slugify, write, page, crumbs, figure, stores, organization } from './tools/shared.mjs';
import { SIZE_TOOLS, KNIT_TOOLS } from './tools/measure-kit.mjs';

const PUBLISHED = '2026-12-17';
const srcDir = join(root, 'scripts', 'data', 'seo-guides');
const BASE = { tr: '/rehber/', en: '/en/guides/' };
const CSS = ['/assets/tools/guides.css?v=4'];
const LISTS_JS = '/assets/tools/guide-lists.js?v=1'; // random question box and copy buttons

const UI = {
  tr: {
    hub: 'Rehberler', hubTitle: 'Kızlar İçin Rehberler: K-pop, Tırnak, Pilates, Kitap ve Daha Fazlası',
    hubH1: 'Kızlar için *rehberler*',
    hubLead: 'K-pop gruplarından tırnak modellerine, evde pilatesten küçük köpek ırklarına, soru oyunlarından Instagram sözlerine, şehir şehir kız kıza planlara kadar merak ettiklerini sade ve dürüst rehberlerde topladık.',
    hubDesc: 'K-pop, Kore dizileri, tırnak modelleri, pilates ve yoga, kitap önerileri, meslekler, küçük köpek ırkları ve kız kıza yapılacak şeyler üzerine rehberler.',
    updated: 'Güncellendi: ', related: 'Bunlar da ilgini çekebilir', readMore: 'Rehberi oku',
    eyebrowCta: 'Chaput', more: 'Chaput nasıl çalışıyor?', home: '/', faqNames: /^(sık sorulan sorular|sss)$/i,
    nav: [['/rehber/', 'Rehberler'], ['/ilan/', 'İlanlar'], ['/ruya-tabirleri/', 'Rüya tabirleri'], ['/burclar/', 'Burçlar']],
    footTools: 'Rehberler', disclaimer: 'Bu rehberler genel bilgi içindir. Sağlığın, eğitimin ya da paran hakkında önemli bir karar vermeden önce bir uzmana danış.',
    figure: 'Dalında rengârenk çaputlar olan bir ağaç',
  },
  en: {
    hub: 'Guides', hubTitle: 'Guides for Girls: K-pop, Nails, Pilates, Books and More',
    hubH1: 'Guides *for girls*',
    hubLead: 'From K-pop groups and nail ideas to wall pilates, small dog breeds and plans for a night in with your friends: honest, easy guides in one place.',
    hubDesc: 'Guides on K-pop and K-dramas, nail designs, pilates and yoga, books and writing, careers, small dog breeds and fun things to do with friends.',
    updated: 'Updated: ', related: 'You might also like', readMore: 'Read the guide',
    eyebrowCta: 'Chaput', more: 'How Chaput works', home: '/en/', faqNames: /^(faq|frequently asked questions)$/i,
    nav: [['/en/guides/', 'Guides'], ['/en/listings/', 'Listings'], ['/en/dream-meaning/', 'Dream meanings'], ['/en/zodiac/', 'Zodiac']],
    footTools: 'Guides', disclaimer: 'These guides are general information. Talk to a professional before big decisions about your health, studies or money.',
    figure: 'A tree with colourful strips of cloth tied to its branches',
  },
};

// Topic groups for the hubs, by article id (see chaput/docs/seo/kadin-icerik/PLAN.md).
const CLUSTERS = {
  tr: [
    ['K-pop ve Kore dizileri', 1, 6], ['Tırnak ve oje', 7, 14], ['Okuma ve yazma', 15, 19], ['Meslek ve gelecek', 20, 25],
    ['Pilates ve yoga', 26, 31], ['Küçük köpek ırkları', 32, 39], ['Kız kıza planlar ve şehirler', 40, 49], ['Kendini keşfet', 50, 51],
    ['Soru oyunları', 52, 56], ['Sözler, isimler ve mesajlar', 57, 63],
    ['Beden ve bakım', 64, 65], ['Örgü', 66, 66],
  ],
  en: [
    ['Friends and things to do', 1, 6], ['K-pop and K-dramas', 7, 11], ['Nails', 12, 15], ['Pilates and yoga', 16, 18],
    ['Careers', 19, 21], ['Small dogs', 22, 24], ['Books and writing', 25, 27],
  ],
};
const clusterOf = (a) => CLUSTERS[a.lang].findIndex(([, from, to]) => a.num >= from && a.num <= to);

// ---------- frontmatter (the subset the writer tool emits) ----------
function unquote(v) {
  v = v.trim();
  if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) {
    return v.startsWith('"') ? JSON.parse(v) : v.slice(1, -1).replace(/''/g, "'");
  }
  return v;
}
// YAML flow values: [a, "b"], [{k: v, k2: "v2"}].
function parseFlow(src) {
  let i = 0;
  const ws = () => { while (/\s/.test(src[i])) i++; };
  function scalar(stops) {
    ws();
    if (src[i] === '"' || src[i] === "'") {
      const q = src[i]; let j = i + 1, out = '';
      while (j < src.length) {
        if (q === '"' && src[j] === '\\') { out += JSON.parse(`"${src.slice(j, j + 2)}"`); j += 2; continue; }
        if (src[j] === q) { if (q === "'" && src[j + 1] === "'") { out += "'"; j += 2; continue; } break; }
        out += src[j++];
      }
      i = j + 1; return out;
    }
    let j = i; while (j < src.length && !stops.includes(src[j])) j++;
    const v = src.slice(i, j).trim(); i = j; return v;
  }
  function value(stops) {
    ws();
    if (src[i] === '[') {
      i++; const arr = []; ws();
      while (src[i] !== ']') { arr.push(value(',]')); ws(); if (src[i] === ',') i++; ws(); }
      i++; return arr;
    }
    if (src[i] === '{') {
      i++; const obj = {}; ws();
      while (src[i] !== '}') { const k = scalar(':'); i++; obj[k] = value(',}'); ws(); if (src[i] === ',') i++; ws(); }
      i++; return obj;
    }
    return scalar(stops);
  }
  const v = value(''); ws();
  if (i < src.length) throw Error('Trailing flow text: ' + src.slice(i, i + 40));
  return v;
}

function parseFrontmatter(text, file) {
  const m = text.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!m) throw Error('No frontmatter: ' + file);
  const data = {};
  let key = null, item = null;
  for (const line of m[1].split('\n')) {
    if (!line.trim()) continue;
    let r;
    if ((r = line.match(/^([a-z0-9_]+):\s*(.*)$/))) {
      key = r[1]; item = null;
      const v = r[2].trim();
      data[key] = v === '' ? [] : /^[[{]/.test(v) ? parseFlow(v) : unquote(v);
    } else if ((r = line.match(/^ {2}- ([a-z0-9_]+):\s*(.*)$/))) {
      item = { [r[1]]: unquote(r[2]) }; data[key].push(item);
    } else if ((r = line.match(/^ {4}([a-z0-9_]+):\s*(.*)$/)) && item) {
      item[r[1]] = unquote(r[2]);
    } else if ((r = line.match(/^ {2}- (.*)$/))) {
      data[key].push(unquote(r[1])); item = null;
    } else throw Error(`Unreadable frontmatter line in ${file}: ${line}`);
  }
  return { data, body: m[2] };
}

// ---------- Markdown (headings, paragraphs, lists, tables, quotes) ----------
const inline = (s) => esc(s)
  .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, t, u) => `<a href="${u}"${/^https?:/.test(u) ? ' rel="noopener" target="_blank"' : ''}>${t}</a>`)
  .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
  .replace(/(^|[\s(])\*([^*\s][^*]*?)\*(?=[\s.,;:!?)]|$)/g, '$1<em>$2</em>');

function markdown(body, lang, cta, figures = []) {
  let listed = 0; // `#. ` items so far
  let h2s = 0; // figures go before the 1st, 3rd and 5th H2 (never before the FAQ)
  const lines = body.split('\n');
  const out = [];
  const toc = [];
  let faq = null; // { items: [[q, a]] } while inside the FAQ section
  const faqItems = [];
  let i = 0;
  const flushFaqAnswer = (text) => { if (faq && faq.q) { faq.a.push(text); } };
  while (i < lines.length) {
    const line = lines[i];
    let m;
    if (!line.trim()) { i++; continue; }
    if ((m = line.match(/^<!--\s*CTA:(inline|end)\s*-->$/))) { out.push(cta(m[1])); i++; continue; }
    if (/^!\[[^\]]*\]\(image-placeholder\)$/.test(line.trim())) { i++; continue; }
    if ((m = line.match(/^(#{1,4})\s+(.*)$/))) {
      const level = m[1].length, text = m[2].trim();
      i++;
      if (level === 1) continue; // the page header renders the H1
      if (faq && faq.q) faqItems.push([faq.q, faq.a.join(' ')]);
      if (level === 2) {
        faq = UI[lang].faqNames.test(text) ? { q: null, a: [] } : null;
        if (!faq && [0, 2, 4].includes(h2s) && figures.length) out.push(figures.shift());
        h2s++;
        const id = slugify(text, lang);
        toc.push([id, text]);
        out.push(`<h2 id="${id}">${inline(text)}</h2>`);
      } else {
        if (faq && level === 3) { faq.q = text; faq.a = []; }
        out.push(`<h${level} id="${slugify(text, lang)}">${inline(text)}</h${level}>`);
      }
      continue;
    }
    if (/^\|/.test(line)) {
      const rows = [];
      while (i < lines.length && /^\|/.test(lines[i])) rows.push(lines[i++]);
      const cells = (r) => r.replace(/^\||\|$/g, '').split('|').map((c) => c.trim());
      const [head, , ...rest] = rows;
      out.push(`<div class="gtable"><table><thead><tr>${cells(head).map((c) => `<th>${inline(c)}</th>`).join('')}</tr></thead><tbody>${rest.map((r) => `<tr>${cells(r).map((c) => `<td>${inline(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`);
      continue;
    }
    if (/^> /.test(line)) {
      const q = [];
      while (i < lines.length && /^> /.test(lines[i])) q.push(lines[i++].slice(2));
      out.push(`<blockquote>${inline(q.join(' '))}</blockquote>`);
      continue;
    }
    if (/^#\. /.test(line)) {
      const items = [];
      while (i < lines.length && /^#\. /.test(lines[i])) items.push(lines[i++].slice(3).trim());
      out.push(`<ol class="glist" start="${listed + 1}">${items.map((x) => `<li>${inline(x)}</li>`).join('')}</ol>`);
      listed += items.length;
      continue;
    }
    const ul = /^[-*] /, ol = /^(\d+)\. /;
    if (ul.test(line) || ol.test(line)) {
      const ordered = ol.test(line);
      const start = ordered ? Number(line.match(ol)[1]) : 1;
      const items = [];
      while (i < lines.length) {
        const l = lines[i];
        if (ordered ? ol.test(l) : ul.test(l)) { items.push(l.replace(ordered ? ol : ul, '')); i++; continue; }
        if (/^\s{2,}\S/.test(l) && items.length) { items[items.length - 1] += ' ' + l.trim(); i++; continue; }
        if (!l.trim() && (ordered ? ol.test(lines[i + 1] || '') : ul.test(lines[i + 1] || ''))) { i++; continue; }
        break;
      }
      for (const it of items) flushFaqAnswer(it);
      out.push(ordered
        ? `<ol${start !== 1 ? ` start="${start}"` : ''}>${items.map((t) => `<li>${inline(t)}</li>`).join('')}</ol>`
        : `<ul>${items.map((t) => `<li>${inline(t)}</li>`).join('')}</ul>`);
      continue;
    }
    const para = [];
    while (i < lines.length && lines[i].trim() && !/^(#{1,4}\s|[-*] |\d+\. |\||> |<!--|!\[)/.test(lines[i])) para.push(lines[i++].trim());
    if (!para.length) { out.push(`<p>${inline(lines[i++])}</p>`); continue; }
    const text = para.join(' ');
    flushFaqAnswer(text);
    out.push(`<p>${inline(text)}</p>`);
  }
  if (faq && faq.q) faqItems.push([faq.q, faq.a.join(' ')]);
  return { html: out.join('\n'), toc, faq: faqItems.map(([q, a]) => [q, a.replace(/\*\*?/g, '')]) };
}

// Turn the first plain-text mention of an internal link's anchor into a link. Returns the links not placed.
function placeLinks(html, links) {
  const left = [];
  for (const l of links) {
    const needle = esc(l.anchor);
    let placed = false;
    html = html.replace(/<(p|li)>([\s\S]*?)<\/\1>/g, (whole, tag, inner) => {
      if (placed || /<a /.test(inner)) return whole;
      const idx = inner.toLocaleLowerCase('tr').indexOf(needle.toLocaleLowerCase('tr'));
      if (idx < 0) return whole;
      placed = true;
      return `<${tag}>${inner.slice(0, idx)}<a href="${l.slug}">${inner.slice(idx, idx + needle.length)}</a>${inner.slice(idx + needle.length)}</${tag}>`;
    });
    if (!placed) left.push(l);
  }
  return { html, left };
}

// ---------- load articles ----------
const articles = [];
for (const lang of ['tr', 'en']) {
  for (const file of (await readdir(join(srcDir, lang))).filter((f) => f.endsWith('.md')).sort()) {
    const raw = await readFile(join(srcDir, lang, file), 'utf8');
    const text = raw.replaceAll('{N}', String((raw.match(/^#\. /gm) || []).length));
    const { data, body } = parseFrontmatter(text, file);
    for (const k of ['id', 'lang', 'slug', 'h1', 'seo_title', 'meta_description', 'cta_hook', 'cta_sub']) {
      if (!data[k] || typeof data[k] !== 'string') throw Error(`${file}: missing ${k}`);
    }
    if (data.lang !== lang || !data.slug.startsWith(BASE[lang])) throw Error(`${file}: slug or lang does not match its folder`);
    if (!/^\/(rehber|en\/guides)\/[a-z0-9-]+\/$/.test(data.slug)) throw Error(`${file}: invalid slug ${data.slug}`);
    articles.push({ ...data, file, body, num: Number(data.id.slice(1)), internal_links: data.internal_links || [] });
  }
}
const bySlug = new Map(articles.map((a) => [a.slug, a]));

// Licensed photos (Openverse: Wikimedia Commons / Flickr, CC0, CC BY, CC BY-SA), credited under each image.
const IMAGES = JSON.parse(await readFile(join(srcDir, 'images.json'), 'utf8'));
for (const slug of Object.keys(IMAGES)) if (!bySlug.has(slug)) throw Error('images.json has an unknown article: ' + slug);
function figureHtml(img, lang, first) {
  const by = lang === 'tr' ? 'Fotoğraf' : 'Photo';
  const who = img.creator ? (img.source ? `<a href="${esc(img.source)}" rel="nofollow noopener" target="_blank">${esc(img.creator)}</a>` : esc(img.creator)) : (img.source ? `<a href="${esc(img.source)}" rel="nofollow noopener" target="_blank">${lang === 'tr' ? 'kaynak' : 'source'}</a>` : '');
  const lic = img.license_url ? `<a href="${esc(img.license_url)}" rel="license nofollow noopener" target="_blank">${esc(img.license)}</a>` : esc(img.license);
  return `<figure class="gfig"><img src="${img.src}" width="${img.w}" height="${img.h}" alt="${esc(img.alt)}" loading="${first ? 'eager' : 'lazy'}" decoding="async"><figcaption>${by}: ${who}${who ? ' · ' : ''}${lic}</figcaption></figure>`;
}
if (bySlug.size !== articles.length) throw Error('Duplicate article slug');

// ---------- check link targets ----------
const liveCache = new Map();
async function linkTarget(href, lang) {
  if (bySlug.has(href)) return href;
  if (/^\/(ilan|en\/listings)\//.test(href)) {
    if (!liveCache.has(href)) {
      let ok = null;
      try { ok = (await fetch(site + href, { method: 'HEAD', redirect: 'follow' })).ok; } catch { ok = null; }
      liveCache.set(href, ok);
    }
    const ok = liveCache.get(href);
    if (ok === false) {
      const hub = lang === 'tr' ? '/ilan/' : '/en/listings/';
      console.warn(`  ${href} is 404, linking ${hub} instead`);
      return hub;
    }
    if (ok === null) console.warn(`  could not check ${href}, keeping it`);
    return href;
  }
  try { await stat(join(root, href.replace(/^\//, ''), 'index.html')); return href; } catch {
    console.warn(`  dropping link to unknown page ${href}`);
    return null;
  }
}

// ---------- pages ----------
const dateLabel = (lang, date) => new Intl.DateTimeFormat(lang === 'tr' ? 'tr-TR' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(date));
const ogImage = (lang) => `${site}/assets/home/og-${lang}.png`;
const footTools = (lang) => lang === 'tr'
  ? [['/rehber/', 'Tüm rehberler'], ['/beden-hesaplama/', 'Beden hesaplama'], ['/sutyen-bedeni-hesaplama/', 'Sütyen bedeni hesaplama'], ['/orgu-ilmek-hesaplama/', 'Örgü ilmek hesaplama'], ['/arkadaslik-testi/', 'Arkadaşlık testi'], ['/rehber/arkadasa-sorulacak-sorular/', 'Arkadaşa sorulacak sorular'], ['/rehber/instagram-biyografi-sozleri/', 'Instagram biyografi sözleri'], ['/hangi-manifest-kizisin/', 'Hangi Manifest kızısın?'], ['/ilan/etkinlik/', 'Etkinlik ilanları'], ['/ilan/kiz-ev-arkadasi/', 'Kız ev arkadaşı ilanları'], ['/ruya-tabirleri/', 'Rüya tabirleri'], ['/burclar/', 'Burçlar']]
  : [['/en/guides/', 'All guides'], ['/en/listings/events/', 'Event listings'], ['/en/listings/female-roommates/', 'Female roommate listings'], ['/en/dream-meaning/', 'Dream meanings'], ['/en/zodiac/', 'Zodiac']];
const shell = (lang) => ({ theme: 'guide', css: CSS, nav: UI[lang].nav, footTools: UI[lang].footTools, tools: footTools(lang), disclaimer: UI[lang].disclaimer });
const titleHtml = (s) => esc(s).replace(/\*([^*]+)\*/g, '<em>$1</em>');

function ctaBox(a, kind) {
  const t = UI[a.lang];
  const id = kind === 'inline' ? 'chaput-cta' : 'chaput-cta-end';
  return `<section class="hook gcta gcta--${kind}" id="${id}" aria-labelledby="${id}-h">
  <div class="hook__text">
    <p class="eyebrow">${esc(t.eyebrowCta)}</p>
    <h2 id="${id}-h">${esc(a.cta_hook)}</h2>
    <p>${esc(a.cta_sub)}</p>
    ${stores(a.lang, `guide-${kind}`)}
    <a class="hook__more" href="${t.home}">${esc(t.more)}</a>
  </div>
  ${figure('wishtree', t.figure, 'hl--hook')}
</section>`;
}

function playBox(a) {
  const first = a.body.match(/^#\. (.*)$/m)[1];
  const sections = a.body.split(/^## /m).filter((s) => /^#\. /m.test(s)).length;
  if (a.play_sections?.length !== sections) throw Error(`${a.slug}: play_sections needs ${sections} names`);
  return `<section class="gplay" id="gplay" aria-labelledby="gplay-h">
  <h2 id="gplay-h">${esc(a.play)}</h2>
  <p class="gplay__q" id="gplay-q" aria-live="polite">${esc(first)}</p>
  <div class="gplay__row"><label for="gplay-c">Bölüm</label><select id="gplay-c" disabled><option value="">Hepsi</option>${a.play_sections.map((s, i) => `<option value="${i}">${esc(s)}</option>`).join('')}</select>
  <button type="button" id="gplay-b" disabled>Yenisini getir</button></div>
</section>`;
}

let warnings = 0;
for (const a of articles) {
  const t = UI[a.lang];
  const links = [];
  for (const l of a.internal_links) {
    if (!l.slug || !l.anchor) continue;
    const href = await linkTarget(l.slug, a.lang);
    if (href && href !== a.slug) links.push({ slug: href, anchor: l.anchor });
    else warnings++;
  }
  const imgs = IMAGES[a.slug] || [];
  const md = markdown(a.body, a.lang, (kind) => ctaBox(a, kind), imgs.map((img, i) => figureHtml(img, a.lang, i === 0)));
  const hero = imgs[0] ? site + imgs[0].src : null;
  const { html: bodyHtml, left } = placeLinks(md.html, links);
  const cluster = clusterOf(a);
  const siblings = articles.filter((x) => x.lang === a.lang && x !== a && clusterOf(x) === cluster);
  const related = [...left.map((l) => ({ href: l.slug, label: bySlug.get(l.slug)?.h1 || l.anchor })),
    ...siblings.map((x) => ({ href: x.slug, label: x.h1 }))]
    .filter((r, i, all) => all.findIndex((y) => y.href === r.href) === i).slice(0, 6);
  const c = crumbs(a.lang, [[BASE[a.lang], t.hub], [a.slug, a.h1]]);
  const body = `<article class="gart wrap wrap--narrow">
${c.html}
<header class="ghead">
  <p class="eyebrow">${esc(CLUSTERS[a.lang][cluster]?.[0] || t.hub)}</p>
  <h1>${esc(a.h1)}</h1>
  <p class="gdate">${esc(t.updated + dateLabel(a.lang, a.updated || PUBLISHED))}</p>
</header>
${a.play ? playBox(a) : ''}
<div class="gbody"${a.copy ? ' data-copy' : ''}>
${bodyHtml}
</div>
${related.length ? `<nav class="dsec grelated" aria-label="${esc(t.related)}"><h2>${esc(t.related)}</h2><ul class="dlinks">${related.map((r) => `<li><a href="${r.href}">${esc(r.label)}</a></li>`).join('')}</ul></nav>` : ''}
</article>`;
  const schema = [
    c.schema,
    {
      '@type': 'Article', headline: a.h1, description: a.meta_description, inLanguage: a.lang,
      datePublished: a.published || PUBLISHED, dateModified: a.updated || PUBLISHED, mainEntityOfPage: site + a.slug,
      author: organization, publisher: organization, keywords: (a.primary_keywords || []).join(', '),
      image: hero ? { '@type': 'ImageObject', url: hero, width: imgs[0].w, height: imgs[0].h } : { '@type': 'ImageObject', url: ogImage(a.lang), width: 1200, height: 630 },
    },
  ];
  if (md.faq.length) schema.push({ '@type': 'FAQPage', mainEntity: md.faq.map(([q, ans]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: ans } })) });
  if (!/id="chaput-cta"/.test(bodyHtml)) { console.warn(`  ${a.id}: no CTA:inline marker`); warnings++; }
  const title = a.seo_title.length <= 52 ? `${a.seo_title} | Chaput` : a.seo_title;
  await write(a.slug, page({ ...shell(a.lang), scripts: a.play || a.copy ? [LISTS_JS] : [], lang: a.lang, path: a.slug, alt: { [a.lang]: a.slug }, title, ogTitle: a.h1, description: a.meta_description, schema, body, ogImage: hero || ogImage(a.lang) }));
}

// ---------- hubs ----------
for (const lang of ['tr', 'en']) {
  const t = UI[lang];
  const list = articles.filter((a) => a.lang === lang);
  const c = crumbs(lang, [[BASE[lang], t.hub]]);
  const groups = CLUSTERS[lang].map(([name], idx) => {
    const items = list.filter((a) => clusterOf(a) === idx).sort((x, y) => x.num - y.num);
    if (!items.length) return '';
    return `<section class="dsec ghub" aria-labelledby="g-${idx}"><h2 id="g-${idx}">${esc(name)}</h2><ul class="gcards">${items.map((a) => `<li><a href="${a.slug}"><b>${esc(a.h1)}</b><span>${esc(a.meta_description)}</span></a></li>`).join('')}</ul></section>`;
  }).join('\n');
  // Calculators sit above the articles on the Turkish hub.
  const calculators = lang !== 'tr' ? '' : [['Beden ve sütyen araçları', SIZE_TOOLS], ['Örgü araçları', KNIT_TOOLS]].map(([name, tools], i) => `<section class="dsec ghub" aria-labelledby="c-${i}"><h2 id="c-${i}">${esc(name)}</h2><ul class="gcards">${tools.filter(([u]) => !u.startsWith(BASE.tr)).map(([u, label, text]) => `<li><a href="${u}"><b>${esc(label)}</b><span>${esc(text)}</span></a></li>`).join('')}</ul></section>`).join('\n');
  const body = `<div class="wrap">
${c.html}
<header class="ghubhead"><h1>${titleHtml(t.hubH1)}</h1><p class="lead">${esc(t.hubLead)}</p></header>
${calculators}
${groups}
</div>`;
  const schema = [c.schema, {
    '@type': 'CollectionPage', name: t.hubTitle, description: t.hubDesc, inLanguage: lang, url: site + BASE[lang],
    publisher: organization, dateModified: list.map((a) => a.updated || PUBLISHED).sort().at(-1),
    mainEntity: { '@type': 'ItemList', itemListElement: list.map((a, i) => ({ '@type': 'ListItem', position: i + 1, url: site + a.slug, name: a.h1 })) },
  }];
  await write(BASE[lang], page({ ...shell(lang), lang, path: BASE[lang], alt: { tr: BASE.tr, en: BASE.en }, title: t.hubTitle, description: t.hubDesc, schema, body, ogType: 'website', ogImage: ogImage(lang) }));
}

// Remove pages of articles that no longer exist.
for (const lang of ['tr', 'en']) {
  const dir = join(root, BASE[lang].replace(/^\//, ''));
  for (const name of await readdir(dir)) {
    if (name === 'index.html') continue;
    if (!bySlug.has(`${BASE[lang]}${name}/`)) { await rm(join(dir, name), { recursive: true }); console.log(`  removed stale ${BASE[lang]}${name}/`); }
  }
}

console.log(`Built ${articles.length} guides (${articles.filter((a) => a.lang === 'tr').length} TR, ${articles.filter((a) => a.lang === 'en').length} EN) and 2 hubs. ${warnings} link warning(s).`);

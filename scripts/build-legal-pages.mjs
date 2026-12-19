// Builds /legal/, /legal/{tr,en}/ and /legal/{tr,en}/<slug>/ from legal-src/content/{tr,en}/<slug>.json.
// The JSON is written by legal-src/generator/generate.mjs (Claude API). Document list, groups and dates: legal-src/plan.mjs.
// Run from the repo root: node scripts/build-legal-pages.mjs

import fs from "node:fs/promises";
import path from "node:path";
import { plan, groups, dates, company } from "../legal-src/plan.mjs";

const root = process.cwd();
const domain = "https://chaput.app";
const ogImage = `${domain}/assets/images/large-logo.png`;
const CSS_VERSION = "2";

const t = {
  tr: {
    locale: "tr_TR",
    inLanguage: "tr-TR",
    other: "en",
    otherLabel: "English",
    home: "Ana sayfa",
    legal: "Yasal belgeler",
    all: "Tüm belgeler",
    eyebrow: "Chaput yasal belgeleri",
    effective: "Yürürlük",
    updated: "Son güncelleme",
    short: "Kısaca",
    toc: "İçindekiler",
    sections: "bölüm",
    related: "Diğer belgeler",
    contactTitle: "Sorunuz mu var?",
    contactText: "Bu belgeyle ilgili her soru ve talep için bize yazabilirsiniz:",
    print: "Yazdır / PDF kaydet",
    indexTitle: "Yasal belgeler",
    indexLead:
      "Chaput'u kullanırken geçerli olan sözleşmeler, gizlilik bildirimleri ve kurallar. Her belgenin başında sade bir özet var.",
    footer: "Göktigin tarafından geliştirildi.",
    skip: "İçeriğe geç",
  },
  en: {
    locale: "en_US",
    inLanguage: "en-US",
    other: "tr",
    otherLabel: "Türkçe",
    home: "Home",
    legal: "Legal",
    all: "All documents",
    eyebrow: "Chaput legal documents",
    effective: "Effective",
    updated: "Last updated",
    short: "In short",
    toc: "Contents",
    sections: "sections",
    related: "Other documents",
    contactTitle: "Questions?",
    contactText: "Write to us about anything in this document:",
    print: "Print / save as PDF",
    indexTitle: "Legal documents",
    indexLead:
      "The agreements, privacy notices and rules that apply when you use Chaput. Every document starts with a plain-language summary.",
    footer: "Made by Göktigin.",
    skip: "Skip to content",
  },
};

const companyLabelsEn = {
  Unvan: "Company",
  Adres: "Address",
  "MERSİS No": "MERSIS No",
  "Vergi No": "Tax No",
  "E-posta": "E-mail",
  "Çocuk güvenliği": "Child safety",
  "Web sitesi": "Website",
};

const esc = (v) =>
  String(v ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");

const hrefFor = (lang, slug = "") => `/legal/${lang}/${slug ? `${slug}/` : ""}`;

// **bold** and [text](https://… | mailto:… | doc:slug | doc:slug#id | #id); bare e-mails become links
function inline(raw, lang) {
  const value = String(raw ?? "");
  const re = /\*\*([^*]+)\*\*|\[([^\]]+)\]\(([^)\s]+)\)|([a-z0-9._-]+@[a-z0-9-]+(?:\.[a-z0-9-]+)*\.[a-z]{2,})/gi;
  let out = "";
  let i = 0;
  let m;
  while ((m = re.exec(value))) {
    out += esc(value.slice(i, m.index));
    if (m[1] !== undefined) out += `<strong>${esc(m[1])}</strong>`;
    else if (m[4] !== undefined) out += `<a href="mailto:${esc(m[4])}">${esc(m[4])}</a>`;
    else {
      const [label, dest] = [m[2], m[3]];
      if (dest.startsWith("doc:")) {
        const [slug, hash] = dest.slice(4).split("#");
        out += plan.some((d) => d.slug === slug)
          ? `<a href="${hrefFor(lang, slug)}${hash ? `#${esc(hash)}` : ""}">${esc(label)}</a>`
          : esc(label);
      } else if (/^https:\/\//.test(dest)) out += `<a href="${esc(dest)}" rel="noopener" target="_blank">${esc(label)}</a>`;
      else if (/^(mailto:|#)/.test(dest)) out += `<a href="${esc(dest)}">${esc(label)}</a>`;
      else out += esc(label);
    }
    i = re.lastIndex;
  }
  return out + esc(value.slice(i));
}

function renderBlock(b, lang) {
  switch (b.type) {
    case "p":
      return `<p>${inline(b.text, lang)}</p>`;
    case "note":
      return `<aside class="lg-note">${inline(b.text, lang)}</aside>`;
    case "ul":
    case "ol":
      return `<${b.type}>${(b.items || []).map((x) => `<li>${inline(x, lang)}</li>`).join("")}</${b.type}>`;
    case "table": {
      const head = b.head || [];
      const thead = head.length ? `<thead><tr>${head.map((h) => `<th scope="col">${esc(h)}</th>`).join("")}</tr></thead>` : "";
      const rows = (b.rows || [])
        .map((r) => `<tr>${r.map((c, ci) => `<td${head[ci] ? ` data-label="${esc(head[ci])}"` : ""}>${inline(c, lang)}</td>`).join("")}</tr>`)
        .join("");
      return `<div class="lg-table"><table>${thead}<tbody>${rows}</tbody></table></div>`;
    }
    default:
      return "";
  }
}

const chevron = `<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M9 6l6 6-6 6"/></svg>`;

function head({ lang, title, description, canonical, alternates, type, jsonLd }) {
  const L = t[lang];
  return `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<meta name="robots" content="index, follow">
<meta name="theme-color" content="#E6F0E6">
<link rel="canonical" href="${canonical}">
${alternates.map(([hl, href]) => `<link rel="alternate" hreflang="${hl}" href="${href}">`).join("\n")}
<meta property="og:type" content="${type}">
<meta property="og:locale" content="${L.locale}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${canonical}">
<meta property="og:site_name" content="Chaput">
<meta property="og:image" content="${ogImage}">
<meta name="twitter:card" content="summary">
<link rel="icon" href="/favicon.ico">
<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png">
<link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png">
<link rel="stylesheet" href="/assets/legal.css?v=${CSS_VERSION}">
<script type="application/ld+json">${JSON.stringify(jsonLd)}</script>
</head>`;
}

function topbar(lang, otherHref) {
  const L = t[lang];
  return `<a class="lg-skip" href="#main">${L.skip}</a>
<header class="lg-top">
  <div class="lg-top__in">
    <a class="lg-brand" href="${lang === "tr" ? "/" : "/en/"}" aria-label="Chaput ${L.home}"><img src="/assets/images/appicon.png" alt="" width="30" height="30"><span>Chaput</span></a>
    <nav class="lg-top__nav" aria-label="${L.legal}">
      <a href="${hrefFor(lang)}">${L.all}</a>
      <a href="${otherHref}" hreflang="${L.other}" lang="${L.other}">${L.otherLabel}</a>
    </nav>
  </div>
</header>`;
}

function footer(lang) {
  const L = t[lang];
  const links = ["terms", "privacy", "kvkk", "community", "refunds"]
    .map((s) => plan.find((d) => d.slug === s))
    .filter(Boolean)
    .map((d) => `<li><a href="${hrefFor(lang, d.slug)}">${esc(d[lang])}</a></li>`)
    .join("");
  return `<footer class="lg-foot">
  <div class="lg-wrap">
    <ul class="lg-foot__links">${links}</ul>
    <p>© ${dates.year} Chaput · ${esc(company.Unvan)}. <a href="https://goktigin.com" rel="noopener">${L.footer}</a></p>
  </div>
</footer>`;
}

const SCRIPT = `<script>
(function(){
  var toc=document.querySelector('details.lg-toc');
  var mq=window.matchMedia('(min-width:1024px)');
  function sync(){if(toc)toc.open=mq.matches;}
  sync();if(mq.addEventListener)mq.addEventListener('change',sync);
  var links=[].slice.call(document.querySelectorAll('.lg-toc a[href^="#"]'));
  links.forEach(function(a){a.addEventListener('click',function(){if(toc&&!mq.matches)toc.open=false;});});
  var p=document.querySelector('[data-print]');if(p)p.addEventListener('click',function(){window.print();});
  if(!('IntersectionObserver' in window))return;
  var map={};links.forEach(function(a){map[a.getAttribute('href').slice(1)]=a;});
  var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){links.forEach(function(a){a.removeAttribute('aria-current');});var a=map[e.target.id];if(a)a.setAttribute('aria-current','true');}});},{rootMargin:'-15% 0px -75% 0px'});
  document.querySelectorAll('.lg-article section[id]').forEach(function(s){io.observe(s);});
})();
</script>`;

function docPage(lang, d, doc) {
  const L = t[lang];
  const canonical = `${domain}${hrefFor(lang, d.slug)}`;
  const otherHref = hrefFor(L.other, d.slug);
  const date = dates[lang];
  const toc = doc.sections.map((s) => `<li><a href="#${esc(s.id)}">${esc(s.heading)}</a></li>`).join("");
  const related = plan
    .filter((x) => x.slug !== d.slug && (x.group === d.group || ["terms", "privacy"].includes(x.slug)))
    .slice(0, 6)
    .map((x) => `<li><a href="${hrefFor(lang, x.slug)}"><span>${esc(x[lang])}</span>${chevron}</a></li>`)
    .join("");
  return `${head({
    lang,
    title: `${doc.title} | Chaput`,
    description: doc.description,
    canonical,
    type: "article",
    alternates: [
      [lang, canonical],
      [L.other, `${domain}${otherHref}`],
      ["x-default", `${domain}${hrefFor("tr", d.slug)}`],
    ],
    jsonLd: {
      "@context": "https://schema.org",
      "@type": "WebPage",
      name: doc.title,
      description: doc.description,
      url: canonical,
      inLanguage: L.inLanguage,
      datePublished: dates.iso,
      dateModified: dates.iso,
      publisher: { "@type": "Organization", name: company.Unvan, url: domain },
      breadcrumb: {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Chaput", item: domain },
          { "@type": "ListItem", position: 2, name: L.legal, item: `${domain}${hrefFor(lang)}` },
          { "@type": "ListItem", position: 3, name: doc.title, item: canonical },
        ],
      },
    },
  })}
<body>
${topbar(lang, otherHref)}
<main id="main" class="lg-wrap lg-doc">
  <header class="lg-hero">
    <p class="lg-eyebrow"><a href="${hrefFor(lang)}">${L.eyebrow}</a></p>
    <h1>${esc(doc.title)}</h1>
    <p class="lg-meta">${L.effective}: <time datetime="${dates.iso}">${date}</time> · ${L.updated}: <time datetime="${dates.iso}">${date}</time></p>
    <p class="lg-lead">${inline(doc.summary, lang)}</p>
  </header>
  ${
    doc.highlights?.length
      ? `<section class="lg-short" aria-labelledby="lg-short-h"><h2 id="lg-short-h">${L.short}</h2><ul>${doc.highlights
          .map((h) => `<li>${inline(h, lang)}</li>`)
          .join("")}</ul></section>`
      : ""
  }
  <div class="lg-layout">
    <details class="lg-toc">
      <summary><span>${L.toc}</span><small>${doc.sections.length} ${L.sections}</small></summary>
      <ol>${toc}</ol>
    </details>
    <article class="lg-article">
      ${doc.sections
        .map((s) => `<section id="${esc(s.id)}"><h2>${esc(s.heading)}</h2>${s.blocks.map((b) => renderBlock(b, lang)).join("")}</section>`)
        .join("\n      ")}
      <div class="lg-contact">
        <h2>${L.contactTitle}</h2>
        <p>${L.contactText} <a href="mailto:${company["E-posta"]}">${company["E-posta"]}</a></p>
        <button type="button" class="lg-print" data-print>${L.print}</button>
      </div>
    </article>
  </div>
  <nav class="lg-related" aria-label="${L.related}">
    <h2>${L.related}</h2>
    <ul class="lg-list lg-list--compact">${related}</ul>
  </nav>
</main>
${footer(lang)}
${SCRIPT}
</body>
</html>
`;
}

function indexPage(lang, docsByLang, { hub = false } = {}) {
  const L = t[lang];
  const canonical = hub ? `${domain}/legal/` : `${domain}${hrefFor(lang)}`;
  const body = groups
    .map((g) => {
      const items = plan
        .filter((d) => d.group === g.id)
        .map((d) => {
          const doc = docsByLang[d.slug];
          return `<li><a href="${hrefFor(lang, d.slug)}"><span class="lg-list__txt"><span class="lg-list__t">${esc(doc?.title || d[lang])}</span>${
            doc?.description ? `<span class="lg-list__d">${esc(doc.description)}</span>` : ""
          }</span>${chevron}</a></li>`;
        })
        .join("");
      return `<section class="lg-group"><h2>${esc(g[lang])}</h2><ul class="lg-list">${items}</ul></section>`;
    })
    .join("\n  ");
  const companyRows = Object.entries(company)
    .map(([k, v]) => `<div><dt>${esc(lang === "en" ? companyLabelsEn[k] || k : k)}</dt><dd>${inline(v, lang)}</dd></div>`)
    .join("");
  return `${head({
    lang,
    title: `${L.indexTitle} | Chaput`,
    description: L.indexLead,
    canonical,
    type: "website",
    alternates: [
      ["tr", `${domain}/legal/tr/`],
      ["en", `${domain}/legal/en/`],
      ["x-default", `${domain}/legal/`],
    ],
    jsonLd: { "@context": "https://schema.org", "@type": "CollectionPage", name: `Chaput ${L.indexTitle}`, description: L.indexLead, url: canonical, inLanguage: L.inLanguage },
  })}
<body>
${topbar(lang, hrefFor(L.other))}
<main id="main" class="lg-wrap lg-index">
  <header class="lg-hero">
    <p class="lg-eyebrow">Chaput</p>
    <h1>${L.indexTitle}</h1>
    <p class="lg-lead">${L.indexLead}</p>
    <p class="lg-meta">${L.updated}: <time datetime="${dates.iso}">${dates[lang]}</time></p>
  </header>
  ${body}
  <section class="lg-company" aria-label="${lang === "tr" ? "Şirket bilgileri" : "Company details"}"><dl>${companyRows}</dl></section>
</main>
${footer(lang)}
</body>
</html>
`;
}

async function readDoc(lang, slug) {
  try {
    return JSON.parse(await fs.readFile(path.join(root, "legal-src/content", lang, `${slug}.json`), "utf8"));
  } catch {
    return null;
  }
}

async function write(rel, html) {
  const file = path.join(root, rel, "index.html");
  await fs.mkdir(path.dirname(file), { recursive: true });
  await fs.writeFile(file, html);
}

const missing = [];
for (const lang of ["tr", "en"]) {
  const docsByLang = {};
  for (const d of plan) {
    const doc = await readDoc(lang, d.slug);
    if (!doc) {
      missing.push(`${lang}/${d.slug}`);
      continue;
    }
    docsByLang[d.slug] = doc;
    await write(`legal/${lang}/${d.slug}`, docPage(lang, d, doc));
  }
  await write(`legal/${lang}`, indexPage(lang, docsByLang));
  if (lang === "tr") await write("legal", indexPage("tr", docsByLang, { hub: true }));
}
// sitemap.xml: replace every /legal/ entry with the current document set
const sitemapPath = path.join(root, "sitemap.xml");
const sitemap = await fs.readFile(sitemapPath, "utf8");
const entry = (loc, priority) =>
  `<url>\n<loc>${domain}${loc}</loc>\n<lastmod>${dates.iso}</lastmod>\n<changefreq>monthly</changefreq>\n<priority>${priority}</priority>\n</url>`;
const legalUrls = [
  entry("/legal/", "0.5"),
  ...["tr", "en"].map((l) => entry(hrefFor(l), "0.5")),
  ...plan.flatMap((d) => ["tr", "en"].map((l) => entry(hrefFor(l, d.slug), "0.6"))),
];
const cleaned = sitemap.replace(/<url>\s*<loc>https:\/\/chaput\.app\/legal\/[\s\S]*?<\/url>\s*/g, "");
await fs.writeFile(sitemapPath, cleaned.replace("</urlset>", `${legalUrls.join("\n")}\n</urlset>`));

console.log(`legal pages built${missing.length ? `; no content yet for: ${missing.join(", ")}` : ""}`);

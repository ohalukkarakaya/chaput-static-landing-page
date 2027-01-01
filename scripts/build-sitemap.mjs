import { readdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const sitemapPath = join(root, 'sitemap.xml');
const lastmod = '2026-07-14';
// Pages whose content changed materially in the 2026-11-30 update (women-led positioning).
const updated = '2026-11-30';
// The two homepages were redesigned and their Turkish copy rewritten on 2026-12-01.
const homeUpdated = '2026-12-07';
const freshPaths = ['/', '/en/', 'what-is-chaput/', 'how-chaput-works/', 'privacy-and-safety/', 'women-led-social-network/', 'wish-tree-chaput-tradition/', 'chaput-games/', 'profile-tree-customization/', 'make-new-friends-app/'];
function isFresh(url) {
  const path = url.replace('https://chaput.app', '');
  if (path === '/' || path === '/en/') return true;
  return freshPaths.some((p) => p.length > 4 && (path === `/${p}` || path === `/tr/${p}`));
}
const ignoredRoots = new Set(['assets', 'cloudflare', 'legal', 'legal-src', 'privacy', 'scripts', '.git']);

async function collectHtml(dir, found = []) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    if (entry.isDirectory() && ignoredRoots.has(entry.name) && dir === root) continue;
    const path = join(dir, entry.name);
    if (entry.isDirectory()) await collectHtml(path, found);
    if (entry.isFile() && entry.name === 'index.html') found.push(path);
  }
  return found;
}

function urlBlock(url, priority = '0.7') {
  return `<url>\n<loc>${url}</loc>\n<lastmod>${/^https:\/\/chaput\.app\/(en\/)?$/.test(url) ? homeUpdated : toolUrls.has(url) ? toolUrls.get(url) : isFresh(url) ? updated : lastmod}</lastmod>\n<changefreq>monthly</changefreq>\n<priority>${priority}</priority>\n</url>`;
}

const toolUrls = new Map();
// Dream entries got new internal links and search descriptions; their readings (dateModified) did not change.
const dreamLinksUpdated = '2026-12-23';
const isDream = (url) => /^https:\/\/chaput\.app\/(ruya-tabirleri|en\/dream-meaning)\//.test(url);
const previous = await readFile(sitemapPath, 'utf8');
const legalBlocks = [...previous.matchAll(/<url>\s*<loc>https:\/\/chaput\.app\/legal\/[\s\S]*?<\/url>/g)].map((match) => match[0]);
const files = await collectHtml(root);
const urls = new Set();

for (const file of files) {
  const html = await readFile(file, 'utf8');
  const tool = html.includes('/assets/tools/tools.css') || html.includes('/assets/linkup.css');
  if (!tool && !html.includes('/assets/content.css')) continue;
  if (/<meta name="(?:robots|googlebot)" content="[^"]*\b(?:noindex|none)\b/i.test(html)) continue;
  const canonical = html.match(/<link rel="canonical" href="([^"]+)">/)?.[1];
  if (tool) {
    const expected = 'https://chaput.app/' + relative(root, file).replace(/index\.html$/, '');
    if (canonical !== expected) throw Error(`Tool page canonical mismatch: ${file} → ${canonical}`);
    const modified = html.match(/"dateModified"\s*:\s*"(\d{4}-\d{2}-\d{2})"/)?.[1];
    toolUrls.set(canonical, isDream(canonical) ? [modified || homeUpdated, dreamLinksUpdated].sort().at(-1) : modified || homeUpdated);
  }
  if (canonical?.startsWith('https://chaput.app/')) urls.add(canonical);
}

const contentBlocks = [...urls].sort().map((url) => urlBlock(url, /\/(guides|goth|use-cases)\/$/.test(url) ? '0.8' : '0.7'));
const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" xsi:schemaLocation="http://www.sitemaps.org/schemas/sitemap/0.9 http://www.sitemaps.org/schemas/sitemap/0.9/sitemap.xsd" xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urlBlock('https://chaput.app/', '1.0')}
${urlBlock('https://chaput.app/en/', '1.0')}
${contentBlocks.join('\n')}
${legalBlocks.join('\n')}
</urlset>
`;

await writeFile(sitemapPath, xml);
console.log(`Wrote sitemap.xml with ${2 + contentBlocks.length + legalBlocks.length} URLs (${contentBlocks.length} localized content pages).`);

// Section sitemaps repeat sitemap.xml's URLs so Search Console reports indexing per section.
// sitemap.xml stays the complete list (build-legal-pages.mjs and the smoke test read it).
const sections = {
  'sitemap-ruya-tabirleri.xml': /^https:\/\/chaput\.app\/(ruya-tabirleri|ruya-yorumla)\//,
  'sitemap-dream-meaning.xml': /^https:\/\/chaput\.app\/en\/(dream-meaning|dream-interpreter)\//,
  'sitemap-rehber.xml': /^https:\/\/chaput\.app\/(rehber|en\/guides)\//,
  'sitemap-beden-orgu.xml': /^https:\/\/chaput\.app\/(sutyen-bedeni-hesaplama|beden-hesaplama|kiyafete-gore-sutyen|orgu-ilmek-hesaplama|bebek-yelegi-hesaplama|battaniye-hesaplama|kol-yaka-kesimi-hesaplama|sis-tig-numaralari)\//,
  'sitemap-burclar.xml': /^https:\/\/chaput\.app\/(burclar|burc-uyumu|yukselen-burc-hesaplama|dogum-haritasi-hesaplama|ay-burcu-hesaplama|venus-burcu-hesaplama|mars-burcu-hesaplama|hangi-burc|en\/zodiac|en\/zodiac-compatibility|en\/rising-sign-calculator|en\/what-is-my-zodiac-sign)\//,
};
for (const [name, pattern] of Object.entries(sections)) {
  const blocks = [...urls].sort().filter((u) => pattern.test(u)).map((u) => urlBlock(u));
  await writeFile(join(root, name), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${blocks.join('\n')}
</urlset>
`);
  console.log(`Wrote ${name} with ${blocks.length} URLs.`);
}

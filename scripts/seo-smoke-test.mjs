import { access, readFile, readdir } from 'node:fs/promises';
import { dirname, extname, join, relative, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const site = 'https://chaput.app';
const iosUrl = 'https://apps.apple.com/us/app/chaput/id6777180189';
const androidUrl = 'https://play.google.com/store/apps/details?id=com.goktigin.chaput';
const excludedRoots = new Set(['.git', '.tmp_pdf_pages', 'assets', 'cloudflare', 'legal', 'legal-src', 'netlify', 'privacy', 'scripts']);
const failures = [];

function fail(scope, message) {
  failures.push(`${scope}: ${message}`);
}

function decode(value) {
  return String(value)
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/\s+/g, ' ')
    .trim();
}

function stripTags(value) {
  return decode(String(value).replace(/<[^>]*>/g, ' '));
}

function matchOne(html, pattern) {
  const match = html.match(pattern);
  return match ? decode(match[1]) : '';
}

async function walk(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    if (entry.name.startsWith('.') && entry.name !== '.well-known') continue;
    if (directory === root && excludedRoots.has(entry.name)) continue;
    const absolute = join(directory, entry.name);
    if (entry.isDirectory()) files.push(...await walk(absolute));
    else if (entry.isFile() && entry.name === 'index.html') files.push(absolute);
  }
  return files;
}

function canonicalToLocal(canonical) {
  const url = new URL(canonical);
  if (url.origin !== site) return null;
  const pathname = decodeURIComponent(url.pathname);
  if (pathname === '/') return join(root, 'index.html');
  if (extname(pathname)) return join(root, pathname.replace(/^\//, ''));
  return join(root, pathname.replace(/^\//, ''), 'index.html');
}

// Listing pages (/ilan/ and /{lang}/{base}/ such as /en/listings/) are rendered by the
// listings Worker (chaput repo, cloudflare/chaput-listings.mjs), not by files in this repo.
const workerRoots = ['ilan', 'en/listings', 'de/anzeigen', 'es/anuncios', 'fr/annonces', 'ru/obyavleniya',
  'sv/annonser', 'nb/annonser', 'da/annoncer', 'fi/ilmoitukset', 'is/auglysingar'].map((p) => join(root, p));

async function exists(path) {
  if (workerRoots.some((w) => path === w || path.startsWith(`${w}/`))) return true;
  try {
    await access(path);
    return true;
  } catch (_) {
    return false;
  }
}

function schemaNodes(payload) {
  if (Array.isArray(payload)) return payload.flatMap(schemaNodes);
  if (!payload || typeof payload !== 'object') return [];
  const graph = Array.isArray(payload['@graph']) ? payload['@graph'] : [];
  return [payload, ...graph.flatMap(schemaNodes)];
}

function localPathForHref(pageFile, href) {
  if (!href || href.startsWith('#') || /^(?:https?:|mailto:|tel:|javascript:|data:)/i.test(href)) return null;
  const withoutHash = href.split('#')[0].split('?')[0];
  if (!withoutHash) return null;
  if (withoutHash.startsWith('/')) {
    if (withoutHash === '/') return join(root, 'index.html');
    if (extname(withoutHash)) return join(root, withoutHash.slice(1));
    return join(root, withoutHash.slice(1), 'index.html');
  }
  const absolute = resolve(dirname(pageFile), withoutHash);
  return extname(absolute) ? absolute : join(absolute, 'index.html');
}

const pageFiles = [join(root, 'index.html'), ...await walk(root).then((files) => files.filter((file) => file !== join(root, 'index.html')))];
const pages = [];
const localizedTools = new Map();
const titles = new Map();
const descriptions = new Map();
const canonicals = new Map();

for (const file of pageFiles) {
  const html = await readFile(file, 'utf8');
  const scope = relative(root, file) || 'index.html';
  const generated = html.includes('/assets/content.css');
  const toolPage = html.includes('/assets/tools/tools.css') || html.includes('/assets/linkup.css');
  if (file !== join(root, 'index.html') && file !== join(root, 'en', 'index.html') && !generated && !toolPage) continue;
  // Opened only from a link a friend sent; it is noindex on purpose.
  if (scope === join('arkadaslik-testi', 'coz', 'index.html')) {
    if (!/noindex/i.test(html)) fail(scope, 'must stay noindex');
    continue;
  }
  if (toolPage) {
    for (const match of html.matchAll(/<link rel="alternate" hreflang="[^"]+" href="([^"]+)"|<meta property="og:image" content="([^"]+)"/g)) {
      const target = canonicalToLocal(match[1] || match[2]);
      if (!target || !await exists(target)) fail(scope, 'missing translation or share image');
    }
  }

  const h1Count = (html.match(/<h1\b/gi) || []).length;
  if (h1Count !== 1) fail(scope, `expected exactly one H1, found ${h1Count}`);

  const title = matchOne(html, /<title>([\s\S]*?)<\/title>/i);
  const description = matchOne(html, /<meta\s+name=["']description["']\s+content="([^"]*)"/i);
  const canonical = matchOne(html, /<link\s+rel=["']canonical["']\s+href=["']([^"']+)["']/i);
  if (!title) fail(scope, 'missing title');
  if (!description) fail(scope, 'missing meta description');
  if (!canonical) fail(scope, 'missing canonical');
  if (/noindex/i.test(html)) fail(scope, 'contains noindex');

  for (const [map, value, label] of [[titles, title, 'title'], [descriptions, description, 'description'], [canonicals, canonical, 'canonical']]) {
    if (!value) continue;
    if (map.has(value)) fail(scope, `duplicate ${label} also used by ${map.get(value)}`);
    else map.set(value, scope);
  }

  if (toolPage) {
    if (!canonical.startsWith(site + '/') || canonicalToLocal(canonical) !== file) fail(scope, 'canonical points away from this page');
    const lang = matchOne(html, /<html lang="([^"]+)"/);
    const alternates = new Map([...html.matchAll(/<link rel="alternate" hreflang="([^"]+)" href="([^"]+)"/g)]
      .map(([, language, url]) => [language, url]));
    if (alternates.get(lang) !== canonical) fail(scope, 'missing self-referencing hreflang');
    // Guides are written separately per language, so an article has no translation to pair with.
    // The size and knitting calculators exist only in Turkish too.
    const turkishOnly = /\/(sutyen-bedeni-hesaplama|beden-hesaplama|kiyafete-gore-sutyen|orgu-ilmek-hesaplama|bebek-yelegi-hesaplama|battaniye-hesaplama|kol-yaka-kesimi-hesaplama|sis-tig-numaralari)\//.test(canonical);
    // The friendship test and the “which member are you” tests exist only in Turkish.
    if (!turkishOnly && !/\/(harf|letter)\//.test(canonical) && !/\/(rehber|en\/guides)\/[^/]+\/$/.test(canonical) && !canonical.includes('/arkadaslik-testi/') && !/\/hangi-(manifest-kizisin|aura-kizisin|crush-uyesisin|blackpink-uyesisin)\/$/.test(canonical) && !/\/(dogum-haritasi|ay-burcu|venus-burcu|mars-burcu)-hesaplama\/$/.test(canonical) && (!alternates.has('en') || !alternates.has('tr'))) fail(scope, 'missing language pair');
    localizedTools.set(canonical, { lang, alternates });
  }

  const schemas = [];
  for (const match of html.matchAll(/<script\s+type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)) {
    try {
      schemas.push(JSON.parse(match[1]));
    } catch (error) {
      fail(scope, `invalid JSON-LD: ${error.message}`);
    }
  }
  if (!schemas.length) fail(scope, 'missing JSON-LD');

  if (generated) {
    const alternates = [...html.matchAll(/<link\s+rel=["']alternate["']\s+hreflang=["']([^"']+)["']\s+href=["']([^"']+)["']/gi)];
    const alternateLanguages = new Set(alternates.map((match) => match[1]));
    for (const language of ['en', 'tr', 'x-default']) {
      if (!alternateLanguages.has(language)) fail(scope, `missing ${language} hreflang`);
    }

    for (const image of html.matchAll(/<img\b([^>]*)>/gi)) {
      const attributes = image[1];
      const src = matchOne(attributes, /\bsrc=["']([^"']+)["']/i);
      const altMatch = attributes.match(/\balt=["']([^"']*)["']/i);
      if (!altMatch) fail(scope, `image ${src || '(unknown)'} has no alt attribute`);
      else if (!decode(altMatch[1]) && !src.endsWith('/appicon.png')) fail(scope, `image ${src} has empty alt text`);
    }

    const nodes = schemas.flatMap(schemaNodes);
    const faqSchema = nodes.find((node) => node['@type'] === 'FAQPage');
    if (!faqSchema) fail(scope, 'missing FAQPage schema');
    else {
      const visibleFaqs = [...html.matchAll(/<details\s+class=["']faq-item["'][^>]*>\s*<summary>([\s\S]*?)<\/summary>\s*<p>([\s\S]*?)<\/p>/gi)]
        .map((match) => [stripTags(match[1]), stripTags(match[2])]);
      const schemaFaqs = (faqSchema.mainEntity || []).map((item) => [decode(item.name), decode(item.acceptedAnswer?.text || '')]);
      if (JSON.stringify(visibleFaqs) !== JSON.stringify(schemaFaqs)) fail(scope, 'visible FAQ content does not match FAQ schema');
    }
  }

  for (const match of html.matchAll(/\bhref=["']([^"']+)["']/gi)) {
    const local = localPathForHref(file, decode(match[1]));
    if (local && !await exists(local)) fail(scope, `broken internal link ${match[1]}`);
  }

  const normalizedText = stripTags(html).toLowerCase();
  const bannedClaims = ['millions of users', 'thousands of users', 'free forever'];
  for (const claim of bannedClaims) {
    if (normalizedText.includes(claim)) fail(scope, `contains unsupported claim "${claim}"`);
  }
  for (const claim of ['guaranteed match', 'guaranteed relationship']) {
    var claimIndex = normalizedText.indexOf(claim);
    while (claimIndex !== -1) {
      const context = normalizedText.slice(Math.max(0, claimIndex - 36), claimIndex);
      if (!/(?:no|not|never|does not|without)\s+[^.]{0,24}$/.test(context)) {
        fail(scope, `contains unsupported claim "${claim}"`);
      }
      claimIndex = normalizedText.indexOf(claim, claimIndex + claim.length);
    }
  }
  if (canonical.includes('/goth/')) {
    for (const phrase of ['hot goth girls', 'goth chicks', 'goth babes', 'guaranteed goth date']) {
      if (normalizedText.includes(phrase)) fail(scope, `contains unsafe community phrase "${phrase}"`);
    }
  }

  pages.push({ scope, canonical, generated });
}

const sitemap = await readFile(join(root, 'sitemap.xml'), 'utf8');
const locations = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(match => match[1]);
const sitemapUrls = new Set(locations);
if (sitemapUrls.size !== locations.length) fail('sitemap.xml', 'duplicate loc entries');
for (const [url, {lang, alternates}] of localizedTools) {
  for (const [code, target] of alternates) {
    const other = localizedTools.get(target);
    if (!sitemapUrls.has(target) || !other) fail(url, `non-canonical alternate: ${target}`);
    else if (code === 'x-default') {
      if (![alternates.get('en'), alternates.get('tr')].includes(target)) fail(url, 'unrecognized fallback');
    } else if (code !== other.lang || other.alternates.get(lang) !== url) fail(url, `nonreciprocal ${code} alternate`);
  }
}
for (const page of pages) {
  if (!sitemapUrls.has(page.canonical)) fail(page.scope, 'canonical is missing from sitemap.xml');
}
for (const prefix of ['/me/', '/u/', '/c/', '/post/', '/profile/', '/admin/', '/api/', '/auth/', '/account/']) {
  if (sitemap.includes(`<loc>${site}${prefix}`)) fail('sitemap.xml', `private or transactional route is indexed: ${prefix}`);
}

const robots = await readFile(join(root, 'robots.txt'), 'utf8');
if (!robots.includes(`Sitemap: ${site}/sitemap.xml`)) fail('robots.txt', 'missing absolute sitemap declaration');
if (/User-agent:\s*OAI-SearchBot[\s\S]*?Disallow:\s*\//i.test(robots)) fail('robots.txt', 'OAI-SearchBot is blocked from public pages');

const llms = await readFile(join(root, 'llms.txt'), 'utf8');
for (const match of llms.matchAll(/https:\/\/chaput\.app\/[^\s)]+/g)) {
  const url = match[0].replace(/[.,;:]$/, '');
  const local = canonicalToLocal(url);
  if (local && !await exists(local)) fail('llms.txt', `broken official link ${url}`);
}

const rootHtml = await readFile(join(root, 'index.html'), 'utf8');
for (const literal of [iosUrl, androidUrl, 'com.goktigin.chaput', '/^\\/(me|u|c|post|profile)\\//']) {
  if (!rootHtml.includes(literal)) fail('index.html', `critical store or deep-link literal changed: ${literal}`);
}
for (const lang of ['en', 'tr']) {
  for (let index = 1; index <= 5; index += 1) {
    const screenshot = join(root, 'assets', 'images', 'screenshots', `${lang}_${index}.png`);
    if (!await exists(screenshot)) fail('assets/images/screenshots', `missing ${lang}_${index}.png`);
  }
}

if (failures.length) {
  console.error(`SEO smoke test failed with ${failures.length} issue(s):`);
  for (const failure of failures) console.error(`- ${failure}`);
  process.exit(1);
}

console.log(`SEO smoke test passed for ${pages.length} public pages (${pages.filter((page) => page.generated).length} generated localized pages).`);

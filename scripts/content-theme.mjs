// Brings generated content pages in line with the homepage theme.
// build-content-pages.mjs runs every page through themeMarkup(). It is idempotent, so it can
// also be applied to pages that were edited by hand after a build:
//   node scripts/content-theme.mjs what-is-chaput/index.html how-chaput-works/index.html
import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const labels = {
  en: { home: '/en/', admission: 'Admission', download: 'Download', iosSmall: 'Download on the', playSmall: 'Get it on' },
  tr: { home: '/', admission: 'Kabul', download: 'İndir', iosSmall: 'İndir:', playSmall: 'İndir:' },
};

const appleIcon = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M16.37 12.6c.02 2.43 2.13 3.24 2.16 3.25-.02.06-.34 1.15-1.11 2.28-.67.98-1.36 1.95-2.45 1.97-1.07.02-1.42-.63-2.64-.63-1.23 0-1.61.61-2.62.65-1.05.04-1.85-1.06-2.52-2.03-1.38-1.99-2.43-5.62-1.02-8.07.7-1.22 1.95-1.99 3.31-2.01 1.03-.02 2 .7 2.63.7.63 0 1.81-.86 3.05-.73.52.02 1.98.21 2.92 1.58-.08.05-1.74 1.02-1.72 3.04M14.37 5.1c.56-.67.93-1.61.83-2.55-.8.03-1.77.53-2.35 1.2-.52.6-.97 1.55-.85 2.47.89.07 1.81-.45 2.37-1.12"/></svg>';
const playIcon = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M4.2 2.6c-.2.2-.3.6-.3 1v16.8c0 .4.1.8.3 1l9.4-9.4zm10.6 8.2 2.9-2.9L5.6 1c-.3-.2-.6-.2-.8-.1zm0 2.4-9.9 9.9c.2.1.5.1.8-.1l12.1-6.9zm4.1-4.6-3.2 3.4 3.2 3.4 3.3-1.9c.9-.5.9-1.4 0-1.9z"/></svg>';

export function themeMarkup(html, lang) {
  const t = labels[lang === 'tr' ? 'tr' : 'en'];
  let out = html;

  out = out.replace('<meta name="theme-color" content="#f6f8fa">', '<meta name="theme-color" content="#E6F0E6">');

  // Version the shared assets so browsers drop the old purple theme.
  out = out.replace(/\/assets\/content\.css(\?v=\d+)?"/g, '/assets/content.css?v=4"');
  out = out.replace(/\/assets\/content\.js(\?v=\d+)?"/g, '/assets/content.js?v=2"');

  // Home links go to the homepage in the page's own language.
  out = out.replace('<a class="brand" href="/" aria-label="Chaput">', `<a class="brand" href="${t.home}" aria-label="Chaput">`);
  out = out.replace('<nav class="breadcrumb" aria-label="Breadcrumb"><a href="/">', `<nav class="breadcrumb" aria-label="Breadcrumb"><a href="${t.home}">`);

  // The old "Community" item pointed at the goth hub; it now points at the admission section.
  out = out.replace(/<a href="\/(?:tr\/)?goth\/">[^<]*<\/a>(?=\s*<a class="language-switch")/, `<a href="${t.home}#kabul">${t.admission}</a>`);

  if (!out.includes('class="header-cta"')) {
    out = out.replace('</nav>\n</div></header>', `</nav>\n  <a class="header-cta" href="#download">${t.download}</a>\n</div></header>`);
  }

  // Store badges become the same buttons as on the homepage. URLs and data attributes stay as they are.
  out = out.replace(
    /<a class="store-button" data-store-target="android" href="([^"]+)" target="_blank" rel="noopener noreferrer"><img [^>]*alt="([^"]*)"><\/a>/,
    (_, href, alt) => `<a class="store-button" data-store-target="android" href="${href}" target="_blank" rel="noopener noreferrer" aria-label="${alt}">${playIcon}<span><small>${t.playSmall}</small>Google Play</span></a>`,
  );
  out = out.replace(
    /<a class="store-button" data-store-target="ios" href="([^"]+)" target="_blank" rel="noopener noreferrer"><img [^>]*alt="([^"]*)"><\/a>/,
    (_, href, alt) => `<a class="store-button" data-store-target="ios" href="${href}" target="_blank" rel="noopener noreferrer" aria-label="${alt}">${appleIcon}<span><small>${t.iosSmall}</small>App Store</span></a>`,
  );

  return out;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const root = resolve(import.meta.dirname, '..');
  for (const file of process.argv.slice(2)) {
    const path = resolve(root, file);
    const html = await readFile(path, 'utf8');
    const lang = /<html lang="tr"/.test(html) ? 'tr' : 'en';
    await writeFile(path, themeMarkup(html, lang));
    console.log(`Themed ${file}`);
  }
}

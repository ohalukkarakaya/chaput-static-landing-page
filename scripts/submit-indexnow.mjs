// Tells Bing, Yandex and other IndexNow engines that pages changed.
//   INDEXNOW_KEY=<key> node scripts/submit-indexnow.mjs https://chaput.app/a/ https://chaput.app/b/
//   INDEXNOW_KEY=<key> node scripts/submit-indexnow.mjs --since=2026-12-16   (every sitemap.xml URL with lastmod >= date)
// The key file https://chaput.app/<key>.txt must be live first, or engines silently drop the batch.
import { readFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';

const key = process.env.INDEXNOW_KEY?.trim();
if (!key) {
  console.error('Set INDEXNOW_KEY before submitting. No request was sent.');
  process.exit(1);
}

const root = resolve(import.meta.dirname, '..');
const args = process.argv.slice(2);
const since = args.find((a) => a.startsWith('--since='))?.slice(8);
let urls = args.filter((a) => !a.startsWith('--'));
if (since) {
  const xml = await readFile(join(root, 'sitemap.xml'), 'utf8');
  urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>\s*<lastmod>([^<]+)<\/lastmod>/g)].filter(([, , d]) => d >= since).map(([, u]) => u);
}
if (urls.length === 0) {
  console.error('Pass absolute chaput.app URLs or --since=YYYY-MM-DD.');
  process.exit(1);
}

for (const url of urls) {
  const parsed = new URL(url);
  if (parsed.protocol !== 'https:' || parsed.hostname !== 'chaput.app') {
    throw new Error(`Refusing non-canonical URL: ${url}`);
  }
}

for (let i = 0; i < urls.length; i += 10000) {
  const batch = urls.slice(i, i + 10000);
  const response = await fetch('https://api.indexnow.org/indexnow', {
    method: 'POST',
    headers: { 'content-type': 'application/json; charset=utf-8' },
    body: JSON.stringify({ host: 'chaput.app', key, keyLocation: `https://chaput.app/${key}.txt`, urlList: batch }),
  });
  if (!response.ok) throw new Error(`IndexNow returned HTTP ${response.status}: ${await response.text()}`);
  console.log(`Submitted ${batch.length} URL(s) to IndexNow (HTTP ${response.status}).`);
}

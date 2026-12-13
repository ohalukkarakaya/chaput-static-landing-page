// Run node scripts/test-linkup.mjs with Chrome and the LinkUp development dependencies installed.
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { mkdir } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { join, resolve } from 'node:path';
import { pages } from './linkup-copy.mjs';
import { ios, android } from './tools/shared.mjs';

const root = resolve(import.meta.dirname, '..');
const require = createRequire(import.meta.url);
const { chromium } = require(
  require.resolve('playwright-core', {
    paths: [root, resolve(root, '../chaput_api/linkup')],
  })
);
const mac = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const browser = await chromium.launch({
  executablePath: process.env.CHROME_BIN || (existsSync(mac) ? mac : undefined),
});
const errors = [];
const shots = process.env.LINKUP_SCREENSHOTS_DIR;
const site = 'https://chaput.app';
async function openPage(javaScriptEnabled = true) {
  const page = await browser.newPage({ javaScriptEnabled });
  page.setDefaultTimeout(5000);
  page.on('pageerror', (err) => errors.push(err.message));
  // Serve files directly from the checkout. Never contact production or overwrite the user's clipboard.
  await page.route('**/*', async (route) => {
    const { origin, pathname } = new URL(route.request().url());
    const path = join(root, pathname, pathname.endsWith('/') ? 'index.html' : '');
    if (origin === site && existsSync(path)) return route.fulfill({ path });
    errors.push(pathname);
    return route.abort();
  });
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', {
      value: {
        writeText: async (text) => {
          window.copied = text;
        },
      },
    });
  });
  return page;
}

try {
  if (shots) await mkdir(shots, { recursive: true });
  const page = await openPage();
  for (const [key, spec] of Object.entries(pages)) {
    for (const lang of ['tr', 'en']) {
      const prefix = lang === 'tr' ? '/tr/' : '/';
      const url = site + prefix + spec.path + '/';
      await page.goto(url);
      await page.locator('.hl svg path').first().waitFor({ state: 'attached' });
      await page.evaluate(() => document.fonts.ready);
      assert.ok(
        await page.evaluate(() => {
          const ids = [...document.querySelectorAll('[id]')].map((e) => e.id);
          return new Set(ids).size === ids.length;
        }),
        'Unique anchors on ' + url
      );
      assert.equal(await page.locator('link[rel=canonical]').getAttribute('href'), url);
      assert.equal(await page.locator('header nav [aria-current]').textContent(), spec[lang].nav);
      assert.equal(await page.locator('.hl').getAttribute('data-hairline'), spec.figure);
      for (const width of [1440, 768, 390, 320]) {
        await page.setViewportSize({ width, height: width < 500 ? 844 : 960 });
        assert.ok(
          await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
          url + ' ' + width
        );
        if (shots && [1440, 390].includes(width)) {
          const height = await page.evaluate(() => document.documentElement.scrollHeight);
          await page.setViewportSize({ width, height });
          await page.screenshot({ path: join(shots, `${key}-${lang}-${width}.png`) });
        }
      }
      await page.setViewportSize({ width: 1280, height: 850 });
      await page.locator('.tour').click();
      assert.equal(await page.locator('.tour').getAttribute('aria-pressed'), 'true');
      await page.locator('.tour').click();
      assert.equal(await page.locator('.tour').getAttribute('aria-pressed'), 'false');
      await page.locator('.address button').click();
      assert.equal(await page.evaluate(() => window.copied), 'hello@goktigin.com');
      if (key === 'support') {
        const input = page.locator('input');
        await input.fill(lang === 'tr' ? 'baglantiyi kaldir' : 'disconnect');
        assert.equal(await page.locator('#disconnect').isVisible(), true);
        assert.equal(await page.locator('#apply').isVisible(), false);
        await input.fill('xyz-999');
        await page.locator('#empty button').click();
        assert.equal(await page.locator('details:visible').count(), spec[lang].sections.length);
        await page.locator('#publish summary').click();
        assert.equal(page.url(), url + '#publish');
        await page.reload();
        await page.locator('#publish[open]').waitFor();
        await page.locator('.languages a:not([aria-current])').click();
        assert.ok(page.url().endsWith('chatgpt-support/#publish'));
        await page.locator('#publish[open]').waitFor();
      } else {
        for (const [id] of spec[lang].sections) {
          await page.locator('.outline a[href="#' + id + '"]').click();
          assert.ok(page.url().endsWith('#' + id));
          assert.equal(await page.locator('#' + id).count(), 1);
        }
      }
      console.log('PASS', url);
    }
  }
  await page.goto(site + '/tr/chatgpt-support/');
  const box = page.locator('.hl');
  await box.locator('svg').waitFor();
  const bounds = await box.boundingBox();
  const original = await box.innerHTML();
  await page.mouse.move(bounds.x + bounds.width / 2, bounds.y + bounds.height * 0.38);
  await page.waitForTimeout(1000);
  assert.notEqual(await box.innerHTML(), original);
  await page.mouse.move(1, 1);
  await page.waitForTimeout(1050);
  assert.equal((await box.innerHTML()) === original, true, 'envelopes settle back');
  const simple = await openPage(false);
  await simple.goto(site + '/chatgpt-support/');
  await simple.locator('#connect summary').click();
  assert.ok(await simple.locator('#connect p').first().isVisible());
  assert.equal(
    await simple
      .locator('.action')
      .getAttribute('href')
      .then((h) => h.startsWith('mailto:hello@goktigin.com')),
    true
  );
  const download = site + '/chatgpt-download/';
  await simple.goto(download);
  assert.equal(await simple.locator('#ios').getAttribute('href'), ios);
  assert.equal(await simple.locator('#android').getAttribute('href'), android);
  for (const [platform, touch, expected] of [
    ['iPhone', 1, ios],
    ['Android', 5, android],
    ['Macintosh', 5, ios],
    ['Macintosh', 0, null],
    ['Linux', 0, null],
  ]) {
    const phone = await browser.newPage({
      userAgent: 'Mozilla/5.0 (' + platform + ')',
      viewport: { width: 390, height: 844 },
      locale: 'tr-TR',
    });
    phone.setDefaultTimeout(4500);
    await phone.addInitScript((n) => Object.defineProperty(navigator, 'maxTouchPoints', { value: n }), touch);
    const targets = [];
    await phone.route('**/*', (route) => {
      const req = route.request(),
        url = new URL(req.url());
      if (url.origin === site) {
        const path = join(root, url.pathname, url.pathname.endsWith('/') ? 'index.html' : '');
        if (existsSync(path)) return route.fulfill({ path });
      }
      targets.push([req.url(), req.headers().referer]);
      return route.fulfill({ contentType: 'text/html', body: '<title>Store</title>' });
    });
    const target = download + '?next=https://example.invalid/#test';
    await phone.goto(target, { waitUntil: 'commit' });
    if (expected) await phone.waitForURL(expected);
    else {
      await phone.locator('#ios').waitFor();
      assert.equal(phone.url(), target);
      assert.ok(await phone.locator('#android').isVisible());
      for (const width of [320, 390]) {
        await phone.setViewportSize({ width, height: 844 });
        const badges = phone.locator('.stores img:visible');
        assert.equal(await badges.count(), 2);
        assert.deepEqual(await phone.locator('.stores small:visible').allInnerTexts(), [
          'İndirin',
          'İndirin',
        ]);
        await badges.evaluateAll((images) => Promise.all(images.map((img) => img.decode())));
        assert.ok(await phone.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
      }
      if (shots && platform === 'Linux') await phone.screenshot({ path: join(shots, 'download-tr.png') });
    }
    assert.deepEqual(targets, expected ? [[expected, undefined]] : []);
    await phone.close();
  }
  console.log('PASS QR download, iPhone, iPadOS desktop mode, Android, desktop and no-JS fallback');
  assert.deepEqual(errors, []);
  console.log('PASS pointer response, no-JS support, no missing assets or browser errors');
} finally {
  await browser.close();
}

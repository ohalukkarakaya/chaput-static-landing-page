// Writes llms-full.txt: the full product facts, homepage FAQ and the new topic pages in
// plain Markdown, for AI assistants and answer engines. Built from the same copy as the
// pages, so it never says something the site doesn't. Run: node scripts/build-llms-full.mjs
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { copy } from './home-copy.mjs';
import { newPages } from './content-new-pages.mjs';

const root = resolve(import.meta.dirname, '..');
const site = 'https://chaput.app';
const strip = (s) => String(s).replace(/<[^>]+>/g, '');

const lines = [];
const push = (...l) => lines.push(...l);

push(
  '# Chaput',
  '',
  `> ${copy.en.appDescription}`,
  '',
  'This file is the long version of https://chaput.app/llms.txt. Every statement below also appears on a public page of chaput.app.',
  '',
  '## Key facts',
  '',
  '- Name: Chaput (iPhone and Android).',
  '- Category: social network. Not a dating, matchmaking, anonymous or random chat app.',
  '- Publisher: GOKTIGIN BILISIM TEKNOLOJI LIMITED SIRKETI (Göktigin), Türkiye.',
  '- Languages of the website: Turkish (https://chaput.app/) and English (https://chaput.app/en/).',
  '- iPhone: https://apps.apple.com/us/app/chaput/id6777180189',
  '- Android: https://play.google.com/store/apps/details?id=com.goktigin.chaput',
  '- Minimum age: 15, or higher where local law requires.',
  '- Name origin: the Anatolian custom of tying a çaput (a strip of cloth) to a wish tree.',
  '',
  '## Features',
  '',
  ...copy.en.featureList.map((f) => `- ${f}`),
  '',
  '## How it works',
  '',
  ...copy.en.how.steps.map(([t, d], i) => `${i + 1}. ${t}: ${d}`),
  '',
  '## Admission: three female users approve new men',
  '',
  copy.en.admission.lead,
  '',
  ...copy.en.admission.rules.map((r) => `- ${r}`),
  '',
  copy.en.admission.why,
  '',
  '## Chaput LinkUp for ChatGPT',
  '',
  'Search public listings and draft one without signing in. Connect an eligible Chaput account to publish or edit with confirmation and view applications to your listings. Apply and chat in the Chaput mobile app.',
  '- Support in English and Turkish: https://chaput.app/chatgpt-support/ and https://chaput.app/tr/chatgpt-support/',
  '- Privacy: https://chaput.app/chatgpt-legal/privacy/',
  '- Terms: https://chaput.app/chatgpt-legal/terms/',
  '',
  '## Games',
  '',
  `- ${copy.en.games.rps.title}: ${copy.en.games.rps.text}`,
  `- ${copy.en.games.hunt.title}: ${copy.en.games.hunt.text}`,
  '',
  '## Privacy and safety',
  '',
  ...copy.en.safety.items.map(([t, d]) => `- ${t}: ${d}`),
  '',
  '## Frequently asked questions',
  '',
);
for (const [q, a] of copy.en.faq.items) push(`### ${q}`, '', a, '');

push('## Topic pages', '');
for (const page of newPages) {
  const c = page.en;
  push(`### ${strip(c.h1)}`, '', `${site}/${page.slug}/ (Turkish: ${site}/tr/${page.slug}/)`, '', c.answer, '');
  for (const [title, paras] of c.sections) push(`#### ${title}`, '', ...paras.flatMap((p) => [p, '']));
  for (const [q, a] of c.faq) push(`- Q: ${q} A: ${a}`);
  push('');
}

push(
  '## Friendship test (Turkish)',
  '',
  `A free “how well do you know me?” quiz maker: answer 10 questions about yourself, send the link, and see how many each friend got right. No sign-up; the questions and the maker’s name stay in the link, and only a friend’s name and picked answers are stored to show the score. ${site}/arkadaslik-testi/ (question list: ${site}/arkadaslik-testi/sorular/)`,
  '',
);

push(
  '## Which member are you? quizzes (Turkish)',
  '',
  'Free, unofficial Turkish personality quizzes about four pop groups, 7 to 9 questions each. No sign-up. Answers stay in the browser and are not sent to a server. Chaput is not affiliated with the groups.',
  '',
  `- Which Manifest member are you (Turkish, "hangi Manifest kızısın"): ${site}/hangi-manifest-kizisin/`,
  `- Which AURA member are you (Turkish, "hangi Aura kızısın"): ${site}/hangi-aura-kizisin/`,
  `- Which CRUSH member are you (Turkish, "hangi Crush üyesisin"): ${site}/hangi-crush-uyesisin/`,
  `- Which BLACKPINK member are you (Turkish, "hangi Blackpink üyesisin"): ${site}/hangi-blackpink-uyesisin/`,
  '',
);

push(
  '## Free tools: size and knitting calculators',
  '',
  `Free Turkish calculators. Sizes come from the brands' own charts and the EN 13402 standard; knitting results use the maker's own gauge swatch. Nothing typed is sent to a server.`,
  '',
  `- Bra size calculator (Turkish, "sütyen bedeni hesaplama"): ${site}/sutyen-bedeni-hesaplama/`,
  `- Clothing size calculator with four brands' own charts (Turkish, "beden hesaplama"): ${site}/beden-hesaplama/`,
  `- Which bra for which outfit (Turkish): ${site}/kiyafete-gore-sutyen/`,
  `- Knitting cast-on calculator (Turkish, "kaç ilmek başlamalıyım"): ${site}/orgu-ilmek-hesaplama/`,
  `- Top-down baby vest calculator (Turkish): ${site}/bebek-yelegi-hesaplama/`,
  `- Blanket calculator (Turkish): ${site}/battaniye-hesaplama/`,
  `- Armhole, neckline and sleeve shaping calculator (Turkish): ${site}/kol-yaka-kesimi-hesaplama/`,
  `- Needle and hook sizes by yarn (Turkish, "şiş ve tığ numaraları"): ${site}/sis-tig-numaralari/`,
  '',
);

push(
  '## Free tools: dream dictionary and zodiac',
  '',
  'A free bilingual dream dictionary with nearly 2,000 dream symbols. Every article gives the common reading, what the dream may say about feelings and daily life, the scenes people remember most and common questions. Readings are secular, drawn from psychology, everyday life and Turkish folk culture, and never predict the future.',
  '',
  `- Dream dictionary (Turkish, "rüya tabirleri"): ${site}/ruya-tabirleri/`,
  `- Dream dictionary (English): ${site}/en/dream-meaning/`,
  `- Dream interpreter: ${site}/ruya-yorumla/ and ${site}/en/dream-interpreter/`,
  `- Zodiac signs and daily horoscope: ${site}/burclar/ and ${site}/en/zodiac/`,
  `- Zodiac compatibility: ${site}/burc-uyumu/ and ${site}/en/zodiac-compatibility/`,
  `- Rising sign calculator: ${site}/yukselen-burc-hesaplama/ and ${site}/en/rising-sign-calculator/`,
  `- Birth chart calculator (Turkish, "doğum haritası hesaplama"): ${site}/dogum-haritasi-hesaplama/`,
  `- Moon sign calculator (Turkish, "ay burcu hesaplama"): ${site}/ay-burcu-hesaplama/`,
  `- Venus sign calculator (Turkish, "venüs burcu hesaplama"): ${site}/venus-burcu-hesaplama/`,
  `- Mars sign calculator (Turkish, "mars burcu hesaplama"): ${site}/mars-burcu-hesaplama/`,
  `- What is my zodiac sign: ${site}/hangi-burc/ and ${site}/en/what-is-my-zodiac-sign/`,
  '',
);

// Editorial guides: title, URL and summary of every built page under /rehber/ and /en/guides/.
const unesc = (s) => s.replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
for (const [dir, heading, intro] of [
  ['en/guides', '## Guides (English)', `Practical guides for young women on friendship, K-pop and K-dramas, nails, pilates and yoga, careers, small dogs, and books and writing. Hub: ${site}/en/guides/`],
  ['rehber', '## Rehberler (Türkçe)', `Genç kadınlar için K-pop ve Kore dizileri, tırnak modelleri, pilates ve yoga, kitap ve yazma, meslekler, küçük köpek ırkları ve kız kıza planlar üzerine rehberler. Ana sayfa: ${site}/rehber/`],
]) {
  push(heading, '', intro, '');
  for (const name of (await readdir(join(root, dir), { withFileTypes: true })).filter((d) => d.isDirectory()).map((d) => d.name).sort()) {
    const html = await readFile(join(root, dir, name, 'index.html'), 'utf8');
    const h1 = unesc(html.match(/<h1>([^<]+)<\/h1>/)?.[1] || name);
    const desc = unesc(html.match(/<meta name="description" content="([^"]+)">/)?.[1] || '');
    push(`- [${h1}](${site}/${dir}/${name}/): ${desc}`);
  }
  push('');
}

push('## Türkçe özet', '', `> ${copy.tr.appDescription}`, '');
for (const [q, a] of copy.tr.faq.items) push(`### ${q}`, '', a, '');

await writeFile(join(root, 'llms-full.txt'), `${lines.join('\n').replace(/\n{3,}/g, '\n\n').trim()}\n`);
console.log('Wrote llms-full.txt');

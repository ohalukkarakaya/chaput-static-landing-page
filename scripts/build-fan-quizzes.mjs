// Builds the "which member are you?" tests: /hangi-manifest-kizisin/, /hangi-aura-kizisin/,
// /hangi-crush-uyesisin/ and /hangi-blackpink-uyesisin/.
// Questions, members and texts: scripts/data/fan-quizzes-tr.mjs. Played by assets/tools/fan-quiz.js.
// Everything runs in the browser; answers are never sent anywhere. No photos or group logos are used.
// Share images: node scripts/build-fan-quiz-images.mjs (needs Google Chrome).
// Run: node scripts/build-fan-quizzes.mjs && node scripts/build-sitemap.mjs   (node 20+)
import { site, esc, rich, write, page, crumbs, hook, organization } from './tools/shared.mjs';
import { quizzes } from './data/fan-quizzes-tr.mjs';

const UPDATED = '2026-12-23';
const ASSET = '1'; // raise after changing fan-quiz.js or fan-quiz.css

const GUIDES = [
  ['/rehber/kpop-gruplari/', 'K-pop grupları ve üyeleri'], ['/rehber/blackpink/', 'BLACKPINK üyeleri'],
  ['/rehber/bts-uyeleri/', 'BTS üyeleri'], ['/rehber/kpop-baslangic-rehberi/', 'K-pop’a nereden başlanır?'],
  ['/rehber/o-mu-bu-mu-sorulari/', 'O mu bu mu soruları'], ['/rehber/arkadasa-sorulacak-sorular/', 'Arkadaşa sorulacak sorular'],
  ['/arkadaslik-testi/', 'Arkadaşlık testi hazırla'], ['/rehber/16-kisilik-tipi/', '16 kişilik tipi'],
];

function check(z) {
  for (const place of [0, 1]) {
    const seen = Object.fromEntries(z.members.map((m) => [m.key, 0]));
    for (const [q, options] of z.q) for (const [, keys] of options) {
      if (keys[place] === undefined) continue;
      if (!(keys[place] in seen)) throw Error(`${z.id}: unknown key in “${q}”`);
      seen[keys[place]]++;
    }
    if (new Set(Object.values(seen)).size !== 1) throw Error(`${z.id}: members are not balanced: ${JSON.stringify(seen)}`);
  }
}

for (const z of quizzes) {
  check(z);
  const others = quizzes.filter((x) => x !== z);
  const c = crumbs('tr', [[z.path, z.short]]);
  const faqs = [
    ...z.faqs,
    ['Sonuç nasıl hesaplanıyor?', `Her cevap ${z.q[0][1][0][1].length > 1 ? 'bir üyeye 2, bir üyeye 1 puan verir' : 'bir üyeye puan verir'}. Sonda en çok puanı toplayan üye çıkar. Eşitlik olursa son cevapların belirler. Aynı cevapları verirsen hep aynı sonucu alırsın.`],
    ['Bu test resmi mi?', `Hayır. Testi Chaput eğlence için hazırladı. ${z.group} ya da şirketiyle bir bağımız yok. Sonuç metinleri seni anlatıyor, üyelerin gerçek kişiliği hakkında bir iddia değil.`],
    ['Cevaplarım kaydediliyor mu?', 'Hayır. Cevapların telefonunda kalır, bize gönderilmez. Üyelik de gerekmez.'],
  ];
  const [q0, o0] = z.q[0];
  await write(z.path, page({
    lang: 'tr', theme: 'quiz', colors: z.colors, bar: false, path: z.path, alt: { tr: z.path }, ogType: 'website',
    css: ['/assets/tools/quiz.css?v=1', `/assets/tools/fan-quiz.css?v=${ASSET}`],
    scripts: [`/assets/tools/fan-quiz.js?v=${ASSET}`],
    nav: [['/arkadaslik-testi/', 'Arkadaşlık testi'], ['/burc-uyumu/', 'Burç uyumu'], ['/ruya-tabirleri/', 'Rüya tabirleri'], ['/rehber/', 'Rehberler']],
    footTools: 'Testler ve rehberler',
    tools: [...quizzes.map((x) => [x.path, x.short]), ['/arkadaslik-testi/', 'Arkadaşlık testi'], ['/rehber/', 'Rehberler']],
    disclaimer: `Bu test eğlence içindir. ${z.group} ile resmi bir bağlantısı yoktur.`,
    ogImage: `${site}/assets/tools/og-${z.id}-testi.png`,
    title: z.title, description: z.description, ogDescription: z.og,
    data: {
      group: z.group, short: z.short, path: z.path, colors: z.colors,
      members: z.members.map(({ id, key, name, title, text, color, dark }) => ({ id, key, name, title, text, color, dark: !!dark })),
      q: z.q,
    },
    schema: [
      { '@type': 'WebPage', '@id': `${site}${z.path}#page`, url: site + z.path, name: z.title, inLanguage: 'tr', dateModified: UPDATED, publisher: { '@id': `${site}/#organization` } },
      c.schema,
      { '@type': 'WebApplication', name: z.short, url: site + z.path, applicationCategory: 'EntertainmentApplication', operatingSystem: 'Web', inLanguage: 'tr', isAccessibleForFree: true, offers: { '@type': 'Offer', price: '0', priceCurrency: 'TRY' } },
      organization,
    ],
    body: `<div class="wrap wrap--narrow">
${c.html}
<h1 class="qh1 fh1">${rich(z.h1)}</h1>
<p class="qlead">${esc(z.lead)}</p>
<p class="ffriend" id="ffriend" hidden></p>
<section id="fquiz" class="fquiz" aria-label="Test">
  <div class="qbar"><p>Soru <b>1</b> / ${z.q.length}</p></div>
  <h2 class="qq">${esc(q0)}</h2>
  <div class="qopts">${o0.map(([t], i) => `<button type="button" class="qopt" disabled><span>${'ABCD'[i]}</span><b>${esc(t)}</b></button>`).join('')}</div>
  <noscript><p class="qerr">Testi çözmek için tarayıcında JavaScript açık olmalı.</p></noscript>
</section>
<section class="dsec"><h2>${esc(z.membersTitle)}</h2>
  <p>${esc(z.about)}</p>
  <ul class="fmembers">${z.members.map((m) => `<li style="--m:${m.color}"><h3>${esc(m.full)}</h3><p class="frole">${esc(z.roleLabel)}: ${esc(m.role)}${m.tag ? ` · ${esc(m.tag)}` : ''}</p><p><b>${esc(m.title)}.</b> ${esc(m.text)}</p></li>`).join('')}</ul></section>
<section class="dsec"><h2>Sık sorulanlar</h2><div class="tfaq">${faqs.map(([q, a]) => `<details class="faq-item"><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}</div></section>
<nav class="dsec" aria-label="Diğer testler"><h2>Diğer testler ve rehberler</h2><ul class="dlinks">${[...others.map((x) => [x.path, x.short]), ...GUIDES].map(([href, label]) => `<li><a href="${href}">${esc(label)}</a></li>`).join('')}</ul></nav>
</div>
<div class="wrap">${hook('tr', 'fans', 'fan-quiz')}</div>`,
  }));
}
console.log(`Wrote ${quizzes.length} member tests.`);

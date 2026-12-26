// Builds the friendship test:
//   /arkadaslik-testi/          make a test, send it, see the scores (indexed)
//   /arkadaslik-testi/sorular/  the whole question list (indexed)
//   /arkadaslik-testi/coz/      where a sent link opens (noindex, it has no content of its own)
// Questions: scripts/data/friend-quiz-tr.mjs. Everything interactive: assets/tools/quiz.js.
// Run: node scripts/build-friend-quiz.mjs && node scripts/build-sitemap.mjs   (node 20+)
import { site, esc, write, page, crumbs, hook, organization } from './tools/shared.mjs';
import { packs } from './data/friend-quiz-tr.mjs';

const UPDATED = '2026-12-23';
const ASSET = '1'; // raise after changing quiz.js or quiz.css
const BASE = '/arkadaslik-testi/';
const total = packs.reduce((n, p) => n + p.q.length, 0);
const data = { packs: packs.map(({ id, q }) => ({ id, q })) };
const shell = {
  lang: 'tr', theme: 'quiz', bar: false, css: [`/assets/tools/quiz.css?v=${ASSET}`],
  nav: [[BASE, 'Arkadaşlık testi'], ['/burc-uyumu/', 'Burç uyumu'], ['/ruya-tabirleri/', 'Rüya tabirleri'], ['/rehber/', 'Rehberler']],
  footTools: 'Testler ve rehberler',
  tools: [[BASE, 'Arkadaşlık testi'], [`${BASE}sorular/`, 'Arkadaşlık testi soruları'], ['/burc-uyumu/', 'Burç uyumu'], ['/ruya-tabirleri/', 'Rüya tabirleri'], ['/rehber/', 'Rehberler']],
  disclaimer: null, ogImage: `${site}/assets/tools/og-quiz-tr.png`,
};
const early = '<script>if(/^#[ts]\\./.test(location.hash))document.documentElement.classList.add(\'quiz-on\')</script>';
const script = [`/assets/tools/quiz.js?v=${ASSET}`];
const graph = (path, name, extra = []) => [
  { '@type': 'WebPage', '@id': `${site}${path}#page`, url: site + path, name, inLanguage: 'tr', dateModified: UPDATED, publisher: { '@id': `${site}/#organization` } },
  ...extra, organization];

const faqs = [
  ['Arkadaşlık testi nasıl hazırlanır?', 'Adını yaz, bir test seç ve 10 soruda kendin için doğru olan cevaba dokun. Sana bir link verilir. Linki arkadaşlarına gönderirsin, onlar da senin cevaplarını bulmaya çalışır.'],
  ['Üye olmam ya da uygulama indirmem gerekiyor mu?', 'Hayır. Sen de arkadaşların da testi doğrudan tarayıcıda, ücretsiz kullanırsınız.'],
  ['Arkadaşımın kaç bildiğini nasıl görürüm?', 'Arkadaşın testi bitirince skoru kendiliğinden puan tablona düşer. Tabloyu görmek için testi hazırladığın telefonda ve tarayıcıda bu sayfayı aç. Bağlantı sorunu olursa arkadaşın skorunu sana WhatsApp’tan da yollayabilir.'],
  ['Kendi sorularımı yazabilir miyim?', 'Evet. Her sorunun altında “Soruyu kendim yazayım” seçeneği var. Beğenmediğin hazır soruyu “Başka soru getir” ile de değiştirebilirsin.'],
  ['Cevaplarım bir yere kaydediliyor mu?', 'Adın, soruların ve cevapların linkin içinde taşınır, sunucumuza gelmez. Testi çözen arkadaşının yazdığı ad ve seçtiği şıklar, skoru sana gösterebilmemiz için sunucumuzda tutulur. Test 90 gün boyunca yeni skor almazsa silinir, “Bu testi sil” dersen hemen silinir. Linki alan herkes testi açabildiği için adres, telefon numarası ya da şifre gibi bilgileri soru yapma.'],
  ['Bir arkadaşım testi iki kez çözebilir mi?', 'Aynı telefonda ve tarayıcıda testi bir kez çözebilir. Linke tekrar dokunursa ilk sonucunu görür.'],
];
const demo = packs[0].q[1];

// ---------- the test ----------
{
  const title = 'Arkadaşlık Testi Oluştur: Beni Ne Kadar Tanıyorsun?';
  const c = crumbs('tr', [[BASE, 'Arkadaşlık testi']]);
  await write(BASE, page({
    ...shell, path: BASE, alt: { tr: BASE }, ogType: 'website', title, data, scripts: script,
    description: 'Kendi arkadaşlık testini bir dakikada hazırla: 10 soruyu cevapla, linki WhatsApp’tan gönder, seni en iyi kim tanıyor gör. Ücretsiz, üyelik yok.',
    ogDescription: '10 soruda seni en iyi kim tanıyor? Testini hazırla, arkadaşlarına gönder.',
    schema: graph(BASE, title, [c.schema, { '@type': 'WebApplication', name: 'Arkadaşlık Testi', url: site + BASE, applicationCategory: 'EntertainmentApplication', operatingSystem: 'Web', inLanguage: 'tr', isAccessibleForFree: true, offers: { '@type': 'Offer', price: '0', priceCurrency: 'TRY' } }]),
    body: `${early}
<div id="quiz">
<div id="qview" class="wrap"></div>
<section class="qhide wrap">
  ${c.html}
  <div class="qhero">
    <div>
      <h1>Arkadaşlık testi: beni <em>ne kadar tanıyorsun?</em></h1>
      <p class="qlead">Kendinle ilgili 10 soruyu cevapla, linki arkadaşlarına gönder. Seni en iyi kim tanıyor, gör.</p>
      <div id="qmine" hidden></div>
      <form id="qstart" class="qcard" novalidate>
        <label for="who">Adın</label>
        <input id="who" name="who" maxlength="20" autocomplete="given-name" enterkeyhint="go" placeholder="Arkadaşların bu adı görecek">
        <p class="qerr" role="alert"></p>
        <fieldset><legend>Hangi testi hazırlayacaksın?</legend>
          ${packs.map((p, i) => `<label class="qpack"><input type="radio" name="test" value="${p.id}"${i ? '' : ' checked'}><span><b>${esc(p.name)}</b>${esc(p.desc)}</span></label>`).join('\n          ')}
        </fieldset>
        <button class="qbtn qbtn--main" disabled>Testimi hazırla</button>
        <p class="qnote">Ücretsiz. Üyelik yok, uygulama indirmek gerekmez.</p>
        <noscript><p class="qerr">Testi hazırlamak için tarayıcında JavaScript açık olmalı.</p></noscript>
      </form>
    </div>
    <figure class="qdemo">
      <figcaption>Örnek: arkadaşın bunu görür</figcaption>
      <div class="qcard"><p class="qwho">Ayşe soruyor</p><p>${esc(demo[0])}</p>
        <div class="qopts">${demo[1].map((o, i) => `<div class="qopt${i === 1 ? ' is-right' : ''}"><span>${'ABCD'[i]}</span><b>${esc(o)}</b></div>`).join('')}</div></div>
      <figcaption>Sen bunu görürsün</figcaption>
      <div class="qcard qscores"><ol>${[['Zeynep', 9], ['Elif', 7], ['Mert', 4]].map(([n, s]) => `<li><div class="qrow"><b>${n}</b><span class="qmeter"><i style="width:${s}0%"></i></span><em>${s} / 10</em></div></li>`).join('')}</ol></div>
    </figure>
  </div>
</section>
<div class="qhide wrap">
  <section class="dsec"><h2>Nasıl çalışıyor?</h2>
    <ol class="qhow">
      <li><b>Testini hazırla</b>Adını yaz, bir test seç, 10 soruda kendi cevabına dokun. Yaklaşık bir dakika sürer.</li>
      <li><b>Linki gönder</b>WhatsApp’tan yolla, gruba at ya da Instagram hikayene ekle.</li>
      <li><b>Skorları gör</b>Arkadaşın testi bitirince skoru kendiliğinden puan tablona düşer.</li>
    </ol></section>
  <section class="dsec"><h2>Hazır testlerden örnek sorular</h2>
    <div class="qlists">${packs.map((p) => `<div><h3>${esc(p.name)}</h3><ul>${p.q.slice(0, 4).map(([q]) => `<li>${esc(q)}</li>`).join('')}</ul></div>`).join('')}</div>
    <a class="tmore" href="${BASE}sorular/">${total} sorunun hepsini gör</a></section>
  <section class="dsec"><h2>Testi daha eğlenceli yapmak için</h2>
    <p>En iyi sorular, sadece seni tanıyanların bileceği küçük ayrıntılardır. “En sevdiğim renk” yerine “Kafede ne söylerim?” gibi bir soru, seninle gerçekten vakit geçirenleri belli eder.</p>
    <p>Yakın arkadaş grubunda en çok kanka testi ve komik test işe yarar. Herkes kendi testini hazırlarsa sırayla çözebilirsiniz. Yan yanaysanız “Bu telefonda çözdür” düğmesine basıp telefonu arkadaşına vermen yeterli.</p></section>
  <section class="dsec"><h2>Sık sorulanlar</h2><div class="tfaq">${faqs.map(([q, a]) => `<details class="faq-item"><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}</div></section>
  <nav class="dsec" aria-label="Arkadaşlarınla yapabileceğin başka şeyler"><h2>Arkadaşlarınla yapabileceğin başka şeyler</h2><ul class="dlinks">
    <li><a href="/hangi-manifest-kizisin/">Hangi Manifest kızısın?</a></li><li><a href="/hangi-aura-kizisin/">Hangi AURA kızısın?</a></li>
    <li><a href="/hangi-crush-uyesisin/">Hangi CRUSH üyesisin?</a></li><li><a href="/hangi-blackpink-uyesisin/">Hangi BLACKPINK üyesisin?</a></li>
    <li><a href="/burc-uyumu/">Burç uyumunuza bakın</a></li><li><a href="/rehber/arkadaslarla-yapilacak-seyler/">Kız kıza yapılacak 50 eğlenceli şey</a></li>
    <li><a href="/rehber/pijama-partisi-fikirleri/">Pijama partisi fikirleri</a></li><li><a href="/rehber/arkadasa-dogum-gunu-surprizi/">Arkadaşa doğum günü sürprizi</a></li>
    <li><a href="/rehber/arkadasa-sorulacak-sorular/">Arkadaşa sorulacak sorular</a></li><li><a href="/rehber/dogruluk-mu-cesaret-mi-sorulari/">Doğruluk mu cesaret mi soruları</a></li>
    <li><a href="/rehber/16-kisilik-tipi/">16 kişilik tipi</a></li><li><a href="/rehber/nasil-arkadas-edinilir/">Nasıl arkadaş edinilir?</a></li></ul></nav>
</div>
</div>
<div class="wrap">${hook('tr', 'friends', 'quiz')}</div>`,
  }));
}

// ---------- the question list ----------
{
  const path = `${BASE}sorular/`, title = `Arkadaşlık Testi Soruları: Şıklı ${total} Hazır Soru`;
  const c = crumbs('tr', [[BASE, 'Arkadaşlık testi'], [path, 'Sorular']]);
  await write(path, page({
    ...shell, path, alt: { tr: path }, title,
    description: `“Beni ne kadar tanıyorsun?” için şıklarıyla ${total} soru: arkadaşlık, kanka, zor, komik, sevgili ve kardeş testi. Beğendiğinle kendi testini hazırla.`,
    schema: graph(path, title, [c.schema]),
    body: `<div class="wrap wrap--narrow">
${c.html}
<h1 class="qh1">Arkadaşlık testi soruları</h1>
<p class="qlead">Şıklarıyla birlikte ${total} hazır soru. Yan yanaysanız buradan okuyup sorabilirsin. Uzaktaysanız testi hazırla, linkini gönder.</p>
<a class="qbtn qbtn--main qbtn--fit" href="${BASE}">Testimi hazırla</a>
${packs.map((p) => `<section class="dsec" id="${p.id}"><h2>${esc(p.name)} soruları</h2><ol class="qall">${p.q.map(([q, o]) => `<li><b>${esc(q)}</b><span>${o.map(esc).join(' · ')}</span></li>`).join('')}</ol>
<a class="qbtn qbtn--line qbtn--fit" href="${BASE}#test-${p.id}">Bu sorularla test hazırla</a></section>`).join('\n')}
${hook('tr', 'friends', 'quiz')}
</div>`,
  }));
}

// ---------- where a sent link opens ----------
{
  const path = `${BASE}coz/`;
  await write(path, page({
    ...shell, path, alt: {}, noindex: true, ogType: 'website', data, scripts: script,
    title: 'Beni ne kadar tanıyorsun? Testimi çöz', description: '10 soruluk arkadaşlık testi. Bakalım kaçını bileceksin?',
    schema: graph(path, 'Arkadaşlık testini çöz'),
    body: `${early}
<div id="quiz">
<div id="qview" class="wrap"></div>
<section class="qhide wrap"><div class="qnarrow"><h1 class="qh1">Arkadaşının testini çöz</h1>
<p class="qlead">Bu sayfa arkadaşının gönderdiği linkle açılır. Linkin yoksa kendi testini hazırlayabilirsin.</p>
<a class="qbtn qbtn--main" href="${BASE}">Kendi testimi hazırla</a></div></section>
</div>
<div class="wrap">${hook('tr', 'friends', 'quiz')}</div>`,
  }));
}
console.log(`Wrote the friendship test (${packs.length} tests, ${total} questions).`);

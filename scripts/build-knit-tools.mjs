// Builds the knitting calculators: /orgu-ilmek-hesaplama/ (+ 5 product pages), /bebek-yelegi-hesaplama/,
// /battaniye-hesaplama/, /kol-yaka-kesimi-hesaplama/ and /sis-tig-numaralari/.
// Maths: assets/tools/knit-core.js. Check it with: node scripts/test-size-knit.mjs
// Run: node scripts/build-knit-tools.mjs
// Body sizes and yarn weights: Craft Yarn Council standards, read on 2027-01-01.
import { K, num, tool, form, field, select, hidden, row, sec, P, UL, OL, T } from './tools/measure-kit.mjs';

const CYC = 'https://www.craftyarncouncil.com/standards/';
const GAUGES = [16, 20, 24, 28];
const gaugeCols = GAUGES.map((g) => `10 cm’de ${g} ilmek`);
const r5 = (n) => Math.round(n * 2) / 2;

const SWATCH = sec('ornek', 'Önce örnek ör', OL(['Kullanacağın ip ve şişle 15 cm eninde bir parça ör. Motifin varsa motifle ör.', 'Parçayı yıka, kurut ve düz ser. Çoğu ip yıkanınca değişir.', 'Ortasına cetveli koy, 10 cm içindeki ilmekleri say. Kenar ilmeklerini sayma.', 'Aynı yerde 10 cm yükseklikteki sıraları da say.'])
  + P('Aynı iple iki kişi farklı sıklıkta örer. Bu yüzden internette gördüğün hazır ilmek sayısı sende büyük ya da küçük çıkabilir.'));

// ---------- cast on ----------
const babies = ['b3', 'b6', 'b12', 'b18', 'b24'], kids = ['c4', 'c6', 'c8', 'c10', 'c12', 'c14'], men = ['m1', 'm2', 'm3', 'm4'];
const WOMEN = [[36, 84], [38, 88], [40, 92], [42, 96], [44, 100], [46, 104], [48, 110], [50, 116]];
const people = (adult) => [
  ...WOMEN.map(([s, b]) => [`w${s}`, `Kadın ${s} beden (göğüs ${b})`, { around: b, ease: adult }]),
  ...babies.map((id) => [id, `Bebek ${K.body(id).label} (göğüs ${num(K.body(id).chest)})`, { around: K.body(id).chest, ease: 5 }]),
  ...kids.map((id) => [id, `Çocuk ${K.body(id).label} (göğüs ${num(K.body(id).chest)})`, { around: K.body(id).chest, ease: 6 }]),
  ...men.map((id) => [id, K.body(id).label, { around: r5(K.body(id).chest), ease: adult + 2 }]),
];
const HEADS = [['bebek', 'Bebek (baş 38)', 38, -2], ['kucuk', '1–3 yaş (baş 43)', 43, -3], ['cocuk', 'Çocuk (baş 48)', 48, -3], ['genc', 'Büyük çocuk (baş 53,5)', 53.5, -4], ['kadin', 'Kadın (baş 56)', 56, -4], ['erkek', 'Erkek (baş 58,5)', 58.5, -4]];
const SCARF = [['kadin', 'Kadın, 20 cm', 20], ['kadin-genis', 'Kadın geniş, 30 cm', 30], ['erkek', 'Erkek, 25 cm', 25], ['cocuk', 'Çocuk, 15 cm', 15]];
const ADULT_EASE = { yelek: 6, hirka: 10, kazak: 8 };

const gaugeRow = () => row(field('sts', '10 cm’deki ilmek', { min: 4, max: 60, value: 20, hint: 'Kendi örneğinden say.' }), field('rows', '10 cm’deki sıra', { min: 4, max: 90, optional: true, hint: 'Boşsa sıra hesaplanmaz.' }), field('length', 'Örülecek boy', { unit: 'cm', min: 3, max: 300, optional: true, hint: 'İsteğe bağlı.' }));
const repeatRow = () => row(field('repeat', 'Desen kaç ilmekte tekrar ediyor?', { min: 1, max: 80, value: 1, hint: 'Düz örgüde 1. 2x2 lastikte 4.' }), field('edge', 'Desen dışı kenar ilmeği', { min: 0, max: 30, value: 0, hint: 'Tarifte “4’ün katı + 2” yazıyorsa 2.' }));
function castForm(product) {
  const all = !product, on = (list) => (all ? `product=${list}` : undefined), garment = ['yelek', 'hirka', 'kazak'];
  const fields = [];
  if (all) fields.push(row(select('product', 'Ne örüyorsun?', [['bere', 'Bere'], ['atki', 'Atkı'], ['yelek', 'Yelek'], ['hirka', 'Hırka'], ['kazak', 'Kazak']], { switch: true })));
  else fields.push(hidden('product', product));
  const pre = [];
  if (all || product === 'bere') pre.push(select('', 'Kime?', HEADS.map(([v, t, around, ease]) => [v, t, { around, ease }]), { value: 'kadin', preset: true, show: on('bere') }));
  if (all || product === 'atki') pre.push(select('', 'Kime?', SCARF.map(([v, t, width]) => [v, t, { width }]), { preset: true, show: on('atki') }));
  for (const g of garment) if (all || product === g) pre.push(select('', 'Kime?', people(ADULT_EASE[g]), { value: 'w38', preset: true, show: on(g) }));
  const nums = [];
  if (all || product !== 'atki') nums.push(field('around', product === 'bere' ? 'Baş çevresi' : all ? 'Baş ya da göğüs çevresi' : 'Göğüs çevresi', { unit: 'cm', min: 20, max: 180, show: on('bere|yelek|hirka|kazak'), hint: 'Kendi ölçünü biliyorsan değiştir.' }),
    field('ease', 'Bolluk payı', { unit: 'cm', min: -15, max: 50, show: on('bere|yelek|hirka|kazak'), hint: product === 'bere' ? 'Eksi sayı: bere başı sarsın diye küçük örülür.' : 'Bol istersen artır.' }));
  if (all || product === 'atki') nums.push(field('width', 'Atkı eni', { unit: 'cm', min: 5, max: 100, show: on('atki') }));
  if (all || product === 'hirka') nums.push(field('band', 'Düğme bandı', { unit: 'cm', min: 0, max: 15, value: 3, show: on('hirka'), hint: 'Sonradan örülecekse genişliği. Yoksa 0.' }));
  return form('cast', all ? 'İlmek sayını bul' : 'Kendi ipine göre hesapla', [...fields, row(...pre), row(...nums), gaugeRow(), repeatRow()], 'Kaç ilmek, hesapla');
}
const around = (rows, ease, half) => T([half ? 'Beden' : 'Kime', ...gaugeCols], rows.map(([t, a, e]) => [t, ...GAUGES.map((g) => K.cast((a + (e ?? ease)) / (half ? 2 : 1), g, half ? 2 : 4, 0).n)]));
const garmentRows = (adult) => [...babies.map((id) => [`Bebek ${K.body(id).label}`, K.body(id).chest, 5]), ...kids.map((id) => [K.body(id).label, K.body(id).chest, 6]), ...WOMEN.map(([s, b]) => [`Kadın ${s}`, b, adult]), ...men.map((id) => [K.body(id).label, K.body(id).chest, adult + 2])];
const EASE_NOTE = 'Bolluk payı, giysinin vücuttan ne kadar geniş olacağıdır. Tabloda bebekte 5, çocukta 6 cm aldık.';
const SIZE_SOURCE = `Bebek, çocuk, erkek ve baş ölçüleri [Craft Yarn Council](${CYC}body-sizing) tablolarından. Kadın bedenlerinde parantezdeki göğüs ölçüsü esas alındı.`;
const PARENT = ['/orgu-ilmek-hesaplama/', 'Kaç ilmek başlamalıyım?'];
const PRODUCTS = {
  bere: ['Bere', 'Bere kaç ilmek?'], atki: ['Atkı', 'Atkı kaç ilmek?'], yelek: ['Yelek', 'Yelek kaç ilmek?'], hirka: ['Hırka', 'Hırka kaç ilmek?'], kazak: ['Kazak', 'Kazak kaç ilmek?'],
};
const productLinks = Object.entries(PRODUCTS).map(([k, [, t]]) => [`/orgu-ilmek-hesaplama/${k}/`, t, 'Bedene göre tablo ve hesap.']);

await tool({
  kind: 'knit', path: '/orgu-ilmek-hesaplama/', label: 'Kaç ilmek başlamalıyım?',
  title: 'Kaç İlmek Başlamalıyım? Örgü İlmek Hesaplama', description: 'Bere, atkı, yelek, hırka ve kazak için kaç ilmek başlayacağını kendi ipine ve şişine göre hesapla. Desen tekrarına göre yuvarlar, sıra sayısını da verir.',
  h1: 'Kaç ilmek *başlamalıyım?*', lead: 'Ne öreceğini seç, kendi örneğinde 10 cm’deki ilmeği yaz. Başlayacağın ilmek sayısını desenine göre yuvarlayıp verelim.',
  forms: [castForm()], related: productLinks,
  sections: [
    SWATCH,
    sec('formul', 'İlmek nasıl hesaplanır?', P('İstediğin eni 10 cm’deki ilmekle çarp, 10’a böl. Örnek: 50 cm en, 10 cm’de 22 ilmek. 50 × 22 ÷ 10 = 110 ilmek.', 'Desenin varsa sayıyı desene uydur. 2x2 lastik 4 ilmekte bir tekrar eder. 110 dörde bölünmez, 108 ya da 112 başlarsın.')),
    sec('urunler', 'Ne örüyorsan onun tablosu', T(['Örgü', 'Ölçü', ...gaugeCols], [['Kadın beresi', '52 cm çevre', ...GAUGES.map((g) => K.cast(52, g, 4).n)], ['Kadın atkısı', '20 cm en', ...GAUGES.map((g) => K.cast(20, g, 2).n)], ['38 beden kazak, arka', '48 cm en', ...GAUGES.map((g) => K.cast(48, g, 2).n)], ['38 beden hırka, arka', '49 cm en', ...GAUGES.map((g) => K.cast(49, g, 2).n)], ['1 yaş yelek, arka', '25,3 cm en', ...GAUGES.map((g) => K.cast(25.25, g, 2).n)]])
      + P('Ayrıntılı tablolar: [bere](/orgu-ilmek-hesaplama/bere/), [atkı](/orgu-ilmek-hesaplama/atki/), [yelek](/orgu-ilmek-hesaplama/yelek/), [hırka](/orgu-ilmek-hesaplama/hirka/) ve [kazak](/orgu-ilmek-hesaplama/kazak/).')),
    sec('lastik', 'Lastik için daha az ilmek mi başlanır?', P('Bel ya da etek lastiğinin gövdeyi toplamasını istiyorsan lastiği yarım ya da bir numara küçük şişle ör. İlmek sayısını aynı tutabilirsin. Bol duran bir lastik istiyorsan şişi değiştirme.')),
  ],
  faq: [
    ['10 cm’de kaç ilmek olduğunu nereden bileceğim?', 'İp etiketindeki küçük karede yazar. Doğrusu yine de kendi ördüğün örnekten saymaktır, çünkü herkesin eli farklıdır.'],
    ['Kenar ilmekleri hesaba dahil mi?', 'Hayır. Parçaları dikeceksen her iki kenara birer ilmek ekle.'],
    ['Tığ işinde de kullanabilir miyim?', 'Evet. 10 cm’deki tığ ilmeğini yaz. Başlangıç zincirine, kullandığın dönüş zincirini de ekle.'],
    ['İlmek sayım tarifle tutmuyor, neden?', 'Tarifi yazan kişinin ipi ya da eli seninkinden farklıdır. Tarifteki eni bul, kendi ilmeğinle yeniden hesapla.'],
  ],
});

await tool({
  kind: 'knit', path: '/orgu-ilmek-hesaplama/bere/', label: 'Bere kaç ilmek?', parent: PARENT, related: productLinks,
  title: 'Bere Kaç İlmek Başlanır? Bebek, Kadın, Erkek', description: 'Bebek, çocuk, kadın ve erkek beresi için kaç ilmek başlanır? Baş çevresine ve ipine göre tablo, kendi örneğinle hesaplama.',
  h1: 'Bere *kaç ilmek* başlanır?', lead: 'Kadın beresi, 10 cm’de 20 ilmek veren iple yaklaşık 104 ilmek. İpin farklıysa aşağıda kendi sayını hesapla.',
  forms: [castForm('bere')],
  sections: [
    sec('tablo', 'Bere ilmek tablosu', around(HEADS.map(([, t, a, e]) => [t, a, e]), 0) + P('Sayılar tek parça, yuvarlak örülen bere için. 4’ün katına yuvarlandı, 1x1 ve 2x2 lastiğe uyar. Düz örüp dikeceksen 2 ilmek ekle.', 'Bere esnesin ve başı sarsın diye baş çevresinden 2–4 cm küçük hesaplandı.')),
    sec('boy', 'Bere boyu ne kadar olmalı?', P('En iyisi başında denemek. Kulağın altından başın tepesine ölç. Lastiği katlayacaksan katlanan kısmı da ekle. Tepe eksiltmesine, istediğin boya 4–6 cm kala başla.')),
    sec('tepe', 'Tepesi nasıl kapatılır?', OL(['İlmekleri 8 eşit parçaya ayır. Bölünmüyorsa ilk sırada birkaç ilmek eksilt.', 'Her parçanın sonunda iki ilmeği birlikte ör. Bir sırada 8 ilmek eksilir.', 'Bir sıra düz, bir sıra eksiltmeli devam et.', '8 ya da 16 ilmek kalınca ipi kes, iğneyle ilmeklerin içinden geçir ve çek.'])),
    SWATCH, sec('kaynak', 'Ölçüler nereden?', P(SIZE_SOURCE)),
  ],
  faq: [['Erkek beresi kaç ilmek?', '10 cm’de 20 ilmek veren iple yaklaşık 108 ilmek. Kalın ipte, 10 cm’de 16 ilmekle yaklaşık 88.'], ['Bebek beresi kaç ilmek?', 'Baş çevresi 38 cm olan bebek için 10 cm’de 24 ilmekle yaklaşık 88 ilmek. Yenidoğanda baş daha küçüktür, ölçüp hesapla.'], ['Bere büyük oldu, ne yapabilirim?', 'Lastiği daha küçük şişle yeniden örebilir ya da içinden ince lastik ip geçirebilirsin.']],
});

await tool({
  kind: 'knit', path: '/orgu-ilmek-hesaplama/atki/', label: 'Atkı kaç ilmek?', parent: PARENT, related: productLinks,
  title: 'Atkı Kaç İlmek Başlanır? Kadın ve Erkek Atkısı', description: 'Kadın, erkek ve çocuk atkısı için kaç ilmek başlanır, boyu kaç cm olur? Ene ve ipine göre tablo, kendi örneğinle hesaplama.',
  h1: 'Atkı *kaç ilmek* başlanır?', lead: '20 cm enindeki atkı, 10 cm’de 20 ilmek veren iple 40 ilmek. Lastik desende daha fazla başlarsın.',
  forms: [castForm('atki')],
  sections: [
    sec('tablo', 'Atkı ilmek tablosu', T(['Atkı eni', ...gaugeCols], [12, 15, 20, 25, 30, 35].map((w) => [`${w} cm`, ...GAUGES.map((g) => K.cast(w, g, 2).n)]))),
    sec('boy', 'Atkı eni ve boyu', T(['Kime', 'En', 'Boy'], [['Çocuk', '12–15 cm', '100–120 cm'], ['Kadın', '20–30 cm', '150–180 cm'], ['Erkek', '20–28 cm', '160–180 cm']]) + P('Bunlar sık görülen ölçüler. Boynuna iki kez dolamak istersen boyu 180 cm’den uzun tut. Sevdiğin bir atkıyı ölçmek en kolayı.')),
    sec('lastik', 'Lastik atkı neden dar çıkıyor?', P('Lastik örgü kendini içeri çeker. Düz örgüyle saydığın ilmek lastikte tutmaz. Örneğini lastikle ör, hafifçe açıp öyle ölç.', 'Düz örgü atkı da kenarlardan kıvrılır. Haroşa, pirinç ya da lastik desen düz durur.')),
    SWATCH,
  ],
  faq: [['Erkek atkısı kaç ilmek?', '25 cm en için 10 cm’de 20 ilmekle 50 ilmek. Kalın ipte, 10 cm’de 16 ilmekle 40.'], ['Atkı için kaç yumak ip gerekir?', 'İpine bağlı. 10 x 10 cm örneğini tart, [battaniye hesaplayıcıya](/battaniye-hesaplama/) atkının enini ve boyunu yaz. Aynı hesap atkıda da çalışır.'], ['Atkı hangi örgüyle örülür?', 'Yeni başlıyorsan haroşa en kolayı. Her sırayı düz örersin ve iki yüzü aynı görünür.']],
});

const garmentPage = (key, o) => tool({
  kind: 'knit', path: `/orgu-ilmek-hesaplama/${key}/`, parent: PARENT, related: productLinks, forms: [castForm(key)], ...o,
  sections: [
    sec('tablo', o.tableTitle, around(garmentRows(ADULT_EASE[key]), 0, true) + P(`${EASE_NOTE} Kadında ${ADULT_EASE[key]}, erkekte ${ADULT_EASE[key] + 2} cm.`, o.tableNote)),
    ...o.extra, SWATCH, sec('kaynak', 'Ölçüler nereden?', P(SIZE_SOURCE)),
  ],
});
const half = (chest, ease, g) => K.cast((chest + ease) / 2, g, 2).n;
await garmentPage('yelek', {
  label: 'Yelek kaç ilmek?', title: 'Yelek Kaç İlmek Başlanır? 1 Yaş, 2 Yaş, 38–50 Beden', description: 'Bebek, çocuk, kadın ve erkek yeleği için arka ve ön parçaya kaç ilmek başlanır? Yaşa ve bedene göre tablo, kendi ipinle hesaplama.',
  h1: 'Yelek *kaç ilmek* başlanır?', lead: 'Yaşı ya da bedeni seç, kendi örneğindeki ilmeği yaz. Arka ve ön parçaya başlayacağın sayıyı verelim.',
  tableTitle: 'Yelek ilmek tablosu (arka parça)', tableNote: 'Önü kapalı yelekte ön parça da aynı sayıdır. Önü açık yelekte bu sayının yarısından düğme bandının yarısını çıkar.',
  extra: [sec('bebek', 'Bebek yeleği ölçüleri', T(['Yaş', 'Göğüs', 'Yelek genişliği (5 cm bollukla)', 'Kol evi derinliği'], babies.map((id) => { const b = K.body(id); return [b.label, `${num(b.chest)} cm`, `${num(b.chest + 5)} cm`, `${num(b.armhole)}–${num(b.armhole + 1.5)} cm`]; })) + P('Bebekler hızlı büyür. İki yaş arasındaysan büyüğünü ör. Yakadan başlamak istersen [yakadan bebek yeleği hesabı](/bebek-yelegi-hesaplama/) robayı ve artırmaları da verir.')),
    sec('kol-evi', 'Kol evinde kaç ilmek kesilir?', P('Arkanın eninden omuzdan omuza ölçüyü çıkar, ikiye böl. Sıra sıra kesimi [kol ve yaka kesimi](/kol-yaka-kesimi-hesaplama/) sayfası hesaplar.'))],
  faq: [['1 yaş bebek yeleği kaç ilmek?', `Arka parça, 10 cm’de 24 ilmek veren iple yaklaşık ${half(45.5, 5, 24)} ilmek. Önü kapalıysa ön de aynı.`], ['2 yaş yelek kaç ilmek?', `Arka parça, 10 cm’de 24 ilmekle yaklaşık ${half(50.5, 5, 24)} ilmek.`], ['40 beden yelek kaç ilmek?', `Göğüs 92 cm ve 6 cm bollukla arka parça, 10 cm’de 20 ilmekle yaklaşık ${half(92, 6, 20)} ilmek.`]],
});
await garmentPage('hirka', {
  label: 'Hırka kaç ilmek?', title: 'Hırka Kaç İlmek Başlanır? 38, 42 Beden ve Çocuk', description: '38, 40, 42 beden kadın hırkası ve çocuk hırkası için arka ve ön parçalara kaç ilmek başlanır? Düğme bandını da hesaba katan tablo ve hesaplama.',
  h1: 'Hırka *kaç ilmek* başlanır?', lead: 'Arkayı ve iki önü ayrı ayrı hesaplar. Düğme bandını sonradan öreceksen ön parçalardan düşer.',
  tableTitle: 'Hırka ilmek tablosu (arka parça)', tableNote: 'Her bir ön, arkanın yarısından düğme bandının yarısı kadar azdır. Yukarıdaki hesap ikisini de verir.',
  extra: [sec('bant', 'Düğme bandı ilmekleri', P('Bandı ön parçayla birlikte öreceksen “düğme bandı” alanına 0 yaz. Sonra her öne bandın yarısı kadar ilmek ekle: iki ön, düğmeler kapanınca bant eni kadar üst üste biner.', 'Bandı sonradan öreceksen ön kenardan ilmek çıkar. Her sıradan çıkarma: çoğu düz örgüde 4 sıraya 3 ilmek düzgün durur. Küçük bir parçada dene.'))],
  faq: [['38 beden hırka kaç ilmek?', `Göğüs 88 cm ve 10 cm bollukla arka parça, 10 cm’de 20 ilmekle yaklaşık ${half(88, 10, 20)} ilmek.`], ['42 beden hırka kaç ilmek?', `Göğüs 96 cm ve 10 cm bollukla arka parça, 10 cm’de 20 ilmekle yaklaşık ${half(96, 10, 20)} ilmek.`], ['5 yaş hırka kaç ilmek?', `4 yaş ölçüsüyle arka parça 10 cm’de 24 ilmekle ${half(58.5, 6, 24)}, 6 yaş ölçüsüyle ${half(63.5, 6, 24)} ilmek. 5 yaş için çocuğun göğsünü ölç, emin değilsen 6 yaşı ör.`]],
});
await garmentPage('kazak', {
  label: 'Kazak kaç ilmek?', title: 'Kazak Kaç İlmek Başlanır? 38, 40, 42 Beden', description: 'Kadın, erkek ve çocuk kazağı için ön ve arkaya kaç ilmek başlanır? 36–50 beden ilmek tablosu ve kendi ipine göre hesaplama.',
  h1: 'Kazak *kaç ilmek* başlanır?', lead: 'Bedenini seç ya da göğüs ölçünü yaz. Ön ve arka için ilmek sayını kendi ipine göre bulalım.',
  tableTitle: 'Kazak ilmek tablosu (ön ya da arka)', tableNote: 'Ön ve arka aynı sayıyla başlar. Yuvarlak öreceksen iki katını başla.',
  extra: [sec('bol', 'Bol kazak için ne eklemeli?', T(['Duruş', 'Bolluk payı'], [['Vücuda oturan', '0–5 cm'], ['Normal', '5–10 cm'], ['Bol', '10–20 cm'], ['Çok bol (oversize)', '20 cm ve üstü']]) + P('En güvenli yol, sevdiğin bir kazağı yere serip koltuk altından enini ölçmek. Eninin iki katından göğüs ölçünü çıkar, bolluk payını bulursun.'))],
  faq: [['38 beden kazak kaç ilmek?', `Göğüs 88 cm ve 8 cm bollukla ön ve arka, 10 cm’de 20 ilmekle yaklaşık ${half(88, 8, 20)} ilmek.`], ['Kazak kaç numara şişle örülür?', 'İpin etiketine bak. Etiket yoksa [şiş ve tığ numaraları](/sis-tig-numaralari/) sayfası ipin metresinden tahmin eder.'], ['Kazak için kaç yumak ip alınır?', 'Bu hesap ip miktarını vermez. Aynı ip kalınlığında, aynı bedende bir tarifin metre toplamına bak. Yumak sayısına değil, metreye göre karşılaştır.']],
});

// ---------- baby yoke ----------
const NECK = { b3: 26, b6: 27, b12: 28, b18: 29, b24: 30, c4: 32 };
const yokeOf = (id, sts, rows) => { const b = K.body(id); return K.yoke({ chest: b.chest, ease: 5, upper: b.upper, sleeveEase: 4, under: 2.5, depth: b.armhole + 1.5, length: 15, neck: NECK[id], sts, rows }); };
await tool({
  kind: 'knit', path: '/bebek-yelegi-hesaplama/', label: 'Yakadan bebek yeleği',
  title: 'Yakadan Bebek Yeleği Kaç İlmek? Robadan Hesap', description: 'Yakadan başlama bebek yeleği ve hırkası için ilmek, roba artırması, kol ayırma ve gövde sayıları. 3 aydan 4 yaşa, kendi ipine göre sıra sıra tarif.',
  h1: 'Yakadan başlama *bebek yeleği*', lead: 'Yaşı seç, ipinin ilmek ve sıra sayısını yaz. Yakadan kaç ilmek başlayacağını, robada nerede artıracağını ve kolları nerede ayıracağını sıra sıra verelim.',
  forms: [form('baby', 'Tarifini çıkar', [
    row(select('', 'Yaş', Object.entries(NECK).map(([id, neck]) => { const b = K.body(id); return [id, `${b.label} (göğüs ${num(b.chest)} cm)`, { chest: b.chest, upper: b.upper, depth: b.armhole + 1.5, neck, length: r5(b.back * 0.75) }]; }), { value: 'b12', preset: true }), select('kind', 'Ne örüyorsun?', [['yelek', 'Yelek (kolsuz)'], ['hirka', 'Hırka (kollu)']]), select('way', 'Roba', [['reglan', 'Reglan: dört çizgide artırma'], ['duz', 'Düz roba: üç sırada artırma']])),
    row(field('sts', '10 cm’deki ilmek', { min: 8, max: 50, value: 24 }), field('rows', '10 cm’deki sıra', { min: 8, max: 80, value: 32 })),
    row(field('chest', 'Göğüs çevresi', { unit: 'cm', min: 30, max: 75 }), field('ease', 'Bolluk payı', { unit: 'cm', min: 0, max: 15, value: 5 }), field('neck', 'Yaka çevresi', { unit: 'cm', min: 18, max: 45, hint: 'Önü açık yakanın tamamı.' })),
    row(field('depth', 'Roba boyu', { unit: 'cm', min: 6, max: 22, hint: 'Yakadan kol altına.' }), field('length', 'Kol altından boy', { unit: 'cm', min: 5, max: 40 }), field('upper', 'Üst kol çevresi', { unit: 'cm', min: 10, max: 30 })),
  ], 'Tarifi çıkar')],
  sections: [
    sec('tablo', 'Yaşa göre örnek sayılar', P('Reglan roba, 10 cm’de 24 ilmek ve 32 sıra veren ip, 5 cm bolluk.') + T(['Yaş', 'Yakadan', 'Artırma', 'Kol ayırırken', 'Gövde'], Object.keys(NECK).map((id) => { const y = yokeOf(id, 24, 32); return [K.body(id).label, `${y.raglan.cast} ilmek`, `${y.raglan.steps} kez`, `${y.split} ilmek`, `${y.body} ilmek`]; }))),
    sec('hangisi', 'Reglan mı, düz roba mı?', P('**Reglan** robada ön, kol ve arka arasında dört çizgi olur. Artırmalar hep aynı yerde yapılır, saymak kolaydır.', '**Düz** robada artırmalar üç sıraya dağıtılır. Araya motif, renk ya da saç örgüsü koymak istiyorsan bu daha uygundur.')),
    sec('ayirma', 'Kollar nasıl ayrılır?', OL(['Ön parçayı ör.', 'Kol ilmeklerini yelekte kes, hırkada yedek ipe al.', 'Kol altı için yeni ilmek at. Bu ilmekler kol altında rahatlık sağlar.', 'Arkayı, diğer kolu ve diğer önü aynı şekilde geç. Gövde artık tek parçadır.'])),
    sec('guvenlik', 'Bebek için dikkat', UL(['Yumuşak, makinede yıkanabilen ip seç.', 'Düğmeleri sağlam ipe iki kez dik ve çekerek dene. Kopan düğme yutulabilir.', 'Boyuna bağlanan ip, kordon ve ponpon kullanma.', 'Bebeği uyuturken üstünü kalın örgüyle örtme.'])),
    SWATCH, sec('kaynak', 'Ölçüler nereden?', P(`Göğüs, üst kol ve kol evi ölçüleri [Craft Yarn Council bebek](${CYC}baby-size) ve [çocuk](${CYC}child-youth-sizes) tablolarından. Yaka çevresi ve boy, sık kullanılan başlangıç değerleridir. Elinde bedeni uyan bir hırka varsa ondan ölçüp değiştir.`)),
  ],
  faq: [['1 yaş bebek yeleği yakadan kaç ilmek?', `10 cm’de 24 ilmek veren iple, 28 cm yaka için yaklaşık ${yokeOf('b12', 24, 32).raglan.cast} ilmek. Düğme bandı bu sayıya dahil değil.`], ['Düğme bandını baştan mı eklemeliyim?', 'İkisi de olur. Baştan eklersen her öne 5–7 ilmek koy ve bu ilmekleri hep haroşa ör. Artırma hesabına katma.'], ['Roba uzun oldu, ne yapmalıyım?', 'Sıra sayın 10 cm’de yazdığından az olabilir. Örneğini yıkayıp yeniden say. Gerekirse artırmaları bitirip kolları birkaç sıra erken ayır.']],
});

// ---------- blanket ----------
const BLANKETS = [['puset', 'Puset, 70 x 90', 70, 90], ['bebek', 'Bebek, 80 x 100', 80, 100], ['besik', 'Beşik, 100 x 130', 100, 130], ['diz', 'Diz ve koltuk, 120 x 150', 120, 150], ['tek', 'Tek kişilik yatak, 160 x 220', 160, 220], ['cift', 'Çift kişilik yatak, 220 x 240', 220, 240]];
await tool({
  kind: 'knit', path: '/battaniye-hesaplama/', label: 'Battaniye hesaplama',
  title: 'Battaniye Kaç İlmek, Kaç Motif, Kaç Yumak?', description: 'Bebek battaniyesi ve motifli battaniye için kaç motif, kaç ilmek ve kaç yumak ip gerektiğini hesapla. Puset, beşik ve yatak battaniyesi ölçüleri.',
  h1: 'Battaniye *hesaplama*', lead: 'Ölçüyü seç, motifini ya da örneğini ölç ve tart. Kaç motif, kaç ilmek ve kaç yumak ip gerektiğini bulalım.',
  forms: [form('blanket', 'Battaniyeni hesapla', [
    row(select('way', 'Nasıl örüyorsun?', [['motif', 'Motifleri birleştirerek'], ['duz', 'Tek parça, şiş ya da tığla']]), select('', 'Battaniye', BLANKETS.map(([v, t, w, h]) => [v, t, { w, h }]), { value: 'bebek', preset: true })),
    row(field('w', 'En', { unit: 'cm', min: 20, max: 400 }), field('h', 'Boy', { unit: 'cm', min: 20, max: 400 })),
    row(field('motif', 'Bir motifin kenarı', { unit: 'cm', min: 2, max: 100, value: 10, optional: true, show: 'way=motif', hint: 'Birleştirme sırasıyla birlikte ölç.' }), field('sts', '10 cm’deki ilmek', { min: 3, max: 60, value: 18, optional: true, show: 'way=duz' }), field('rows', '10 cm’deki sıra', { min: 2, max: 90, value: 24, optional: true, show: 'way=duz' })),
    `<div data-show="way=duz">${repeatRow()}</div>`,
    row(field('grams', 'Örneğin ağırlığı', { unit: 'gram', min: 0.5, max: 500, optional: true, hint: 'Motifte bir motif, tek parçada 10 x 10 cm örnek.' }), field('ball', 'Bir yumak', { unit: 'gram', min: 10, max: 1000, value: 100, optional: true })),
  ], 'Hesapla')],
  sections: [
    sec('olculer', 'Battaniye ölçüleri', T(['Battaniye', 'En x boy', '10 cm motiften', '15 cm motiften'], BLANKETS.map(([, t, w, h]) => [t.split(',')[0], `${w} x ${h} cm`, K.blanket({ way: 'motif', w, h, motif: 10 }).count, K.blanket({ way: 'motif', w, h, motif: 15 }).count])) + P('Bunlar sık görülen ölçüler. Yatak için yatağın enini ölç, iki yandan sarkmasını istediğin kadar ekle.')),
    sec('tek-parca', 'Bebek battaniyesi kaç ilmek?', T(['En', ...gaugeCols], [70, 80, 90, 100].map((w) => [`${w} cm`, ...GAUGES.map((g) => K.cast(w, g, 2).n)])) + P('Düz örgü kenarlardan kıvrılır. Dört kenara 5 cm haroşa ya da pirinç örgü koy.')),
    sec('ip', 'İp miktarı nasıl bulunur?', P('En doğru yol tartmak. Mutfak terazisinde bir motifi tart, motif sayısıyla çarp. 10 x 10 cm düz parça için battaniyenin alanını 100’e böl, örneğin gramıyla çarp. Biz bu sayıya yüzde 10 ekliyoruz.', 'Terazin küçük ağırlıkları göstermiyorsa 5 motifi birlikte tart ve 5’e böl.')),
    sec('bebek', 'Bebek battaniyesinde güvenlik', P('İlk bir yaşta bebek uyurken yatakta gevşek battaniye bulunması önerilmez. Ördüğün battaniyeyi uyanıkken, pusette ve kucakta kullan. Büyük delikli motiflere parmak takılabilir, sık örgü seç.')),
    SWATCH,
  ],
  faq: [['Bebek battaniyesi kaç cm olmalı?', 'Pusette 70 x 90, genel kullanımda 80 x 100 cm sık görülen ölçülerdir. Beşik için 100 x 130 cm örebilirsin.'], ['80 x 100 bebek battaniyesi kaç motif?', '10 cm’lik motifle 80, 20 cm’lik motifle 20 motif.'], ['Motif sayısı tam bölünmezse ne olur?', 'En yakın sayıya yuvarlarız ve çıkacak gerçek ölçüyü yazarız. Farkı kenar suyuyla kapatabilirsin.']],
});

// ---------- shaping ----------
const shapeSets = [...WOMEN.slice(0, 6).map(([s, b]) => { const id = b < 88 ? 'w2' : b < 99 ? 'w3' : 'w4', y = K.body(id); return [`w${s}`, `Kadın ${s} beden (göğüs ${b})`, { width: (b + 8) / 2, cross: b < 88 ? 37.5 : b < 99 ? 39 : 41, armhole: y.armhole + 2, neck: 18, upper: y.upper + 5, cuff: 20, arm: y.arm, drop: 8 }]; }),
  ...[...babies.slice(1), ...kids].map((id) => { const y = K.body(id), baby = id[0] === 'b'; return [id, `${baby ? 'Bebek' : 'Çocuk'} ${y.label}`, { width: r5((y.chest + 6) / 2), cross: Math.min(y.cross, r5((y.chest + 6) / 2) - 2), armhole: y.armhole + 1.5, neck: r5(y.cross * 0.48), upper: y.upper + 4, cuff: r5(y.upper * 0.8), arm: y.arm, drop: baby ? 4 : 5 }]; }),
  ...men.map((id) => { const y = K.body(id); return [id, y.label, { width: r5((y.chest + 10) / 2), cross: y.cross, armhole: y.armhole + 2, neck: 19, upper: y.upper + 6, cuff: 23, arm: y.arm, drop: 8 }]; })];
await tool({
  kind: 'knit', path: '/kol-yaka-kesimi-hesaplama/', label: 'Kol ve yaka kesimi',
  title: 'Örgüde Kol ve Yaka Kesimi Hesaplama', description: 'Yelek, hırka ve kazakta kol evi, bisiklet yaka, V yaka ve takma kol kesimi için kaç ilmek, kaç sırada bir eksiltilir? Kendi ipine göre sıra sıra hesap.',
  h1: 'Örgüde *kol ve yaka* kesimi', lead: 'Bedeni seç, ilmeğini ve sıranı yaz. Kol evinde, yakada ve kolda kaç ilmeği hangi sırada keseceğini tek tek verelim.',
  forms: [form('shaping', 'Kesimini hesapla', [
    row(select('', 'Kime?', shapeSets, { value: 'w38', preset: true }), select('shape', 'Yaka', [['round', 'Bisiklet yaka'], ['v', 'V yaka']])),
    row(field('sts', '10 cm’deki ilmek', { min: 6, max: 50, value: 20 }), field('rows', '10 cm’deki sıra', { min: 6, max: 80, value: 28 })),
    row(field('width', 'Parçanın eni', { unit: 'cm', min: 18, max: 110, hint: 'Koltuk altından, tek parça.' }), field('cross', 'Omuzdan omuza', { unit: 'cm', min: 14, max: 60 }), field('armhole', 'Kol evi derinliği', { unit: 'cm', min: 7, max: 35 })),
    row(field('neck', 'Yaka genişliği', { unit: 'cm', min: 6, max: 35 }), field('drop', 'Ön yaka derinliği', { unit: 'cm', min: 2, max: 35, hint: 'V yakada 15–20 cm yaz.' })),
    row(field('cuff', 'Bilek genişliği (çevre)', { unit: 'cm', min: 8, max: 45 }), field('upper', 'Üst kol (çevre)', { unit: 'cm', min: 12, max: 70 }), field('arm', 'Bilekten koltuk altı', { unit: 'cm', min: 8, max: 65 })),
  ], 'Kesimi hesapla')],
  sections: [
    sec('kol-evi', 'Kol evi kesimi nasıl yapılır?', P('Önce tek seferde yaklaşık 2,5 cm’lik ilmek kesilir. Sonra 2’şer, en sonda 1’er eksiltilir. Böylece kol evi yuvarlak çıkar.') + OL(['Arkanın ilmeğinden omuzdan omuza ilmeği çıkar, ikiye böl. Bu, her kenardan eksilecek sayıdır.', 'Kesmeyi hep sıranın başında yap. Bu yüzden her kenar 2 sırada bir kesilir.', 'Ön parçada da aynı sayıları kullan. Önü açık hırkada yalnızca kol tarafını kes.'])),
    sec('bisiklet', 'Bisiklet yaka kesimi', P('Yaka ilmeğinin yarıya yakını ortadan bir kerede kesilir. Kalanı iki yandan 3, 2, 2, sonra 1’er eksilir. Arka yaka daha sığdır, son 2–3 cm’de kesilir.')),
    sec('v-yaka', 'V yaka kesimi', P('Ön ortadan ikiye ayrılır. Yaka ilmeğinin yarısı her yandan birer birer eksilir ve eksiltmeler yaka boyuna eşit yayılır. Tek ilmekle başlıyorsan ortadaki ilmeği çengelli iğneye al.')),
    sec('takma-kol', 'Takma kol kesimi', P('Bilekten koltuk altına kadar iki kenardan artırırsın. Kol başında önce kol evindeki ilk kesim kadar ilmek kesilir, sonra iki kenardan eksilir, tepede birkaç santim düz kalır.', 'Kol başını dikmeden önce kol evinin çevresine tut. Kol başı biraz uzunsa yedirerek dikebilirsin. Belirgin uzun ya da kısaysa söküp yüksekliğini değiştir.')),
    SWATCH, sec('kaynak', 'Ölçüler nereden?', P(`Omuz, kol evi, üst kol ve kol boyu [Craft Yarn Council](${CYC}body-sizing) vücut tablolarından başlatıldı, üzerine bolluk eklendi. Yaka ve bilek genişliği sık kullanılan değerlerdir. Üzerine oturan bir kazaktan ölçersen sonuç daha iyi olur.`)),
  ],
  faq: [['Kol evi kaç cm olmalı?', 'Kadında 18–22, bebekte 9–12 cm sık görülür. Bol modelde daha derin olur.'], ['Yaka kesimine ne zaman başlanır?', 'Bisiklet yakada omuza yaklaşık 7–8 cm kala, bebekte 4 cm kala. V yakada çoğunlukla kol evi kesimiyle aynı hizada.'], ['Kol kesmeden yelek örülür mü?', 'Evet. Düşük omuzlu modellerde kol evi kesilmez, parça düz devam eder. Omuz kola doğru sarkar.']],
});

// ---------- needles ----------
await tool({
  kind: 'knit', path: '/sis-tig-numaralari/', label: 'Şiş ve tığ numaraları',
  title: 'Hangi İp Kaç Numara Şiş ve Tığla Örülür? Tablo', description: 'İp kalınlığına göre şiş ve tığ numaraları tablosu. Etiketteki gram ve metreden numara bul. Kağıt ip, lif ipi, amigurumi ve ABD numaraları.',
  h1: 'Hangi ip *kaç numara* şişle örülür?', lead: 'Etikette numara yoksa gram ve metre yeter. İpinin kalınlığını ve deneyebileceğin şiş ile tığı gösterelim.',
  forms: [form('yarn', 'Etiketten numara bul', [row(field('grams', 'Yumak ağırlığı', { unit: 'gram', min: 5, max: 1000, value: 100 }), field('metres', 'Yumaktaki ip', { unit: 'metre', min: 3, max: 3000, hint: 'Etikette “m” olarak yazar.' }))], 'Numarayı göster')],
  sections: [
    sec('tablo', 'Şiş ve tığ numaraları tablosu', T(['İp', 'Şiş (mm)', 'Tığ (mm)', '10 cm’de düz örgü ilmeği', '10 cm’de sık iğne'], K.YARN.map((y) => [`${y.no}. ${y.name}`, y.needle, y.hook, y.sts, y.sc])) + P(`Baştaki sayı, bazı etiketlerde yumak resminin içinde yazan kalınlık numarası. Tablo [Craft Yarn Council](${CYC}yarn-weight-system) standardından.`)),
    sec('etiket', 'Etikette nereye bakılır?', UL(['Çapraz iki şiş ya da tığ resmi: önerilen numara. Türkiye’de numara milimetredir, 4 numara şiş 4 mm’dir.', 'Küçük kare: 10 x 10 cm’de kaç ilmek ve kaç sıra çıktığı.', 'Gram ve metre: aynı gramda metre ne kadar çoksa ip o kadar incedir.', 'Parti numarası: aynı örgü için hepsini aynı partiden al.'])),
    sec('ozel', 'Kağıt ip, lif ipi ve amigurumi', P('Bu ipler yün gibi davranmaz. Yukarıdaki metre hesabını bunlarda kullanma, etiketteki numaradan başla.') + UL(['**Kağıt ip:** esnemez. Dik duran bir çanta için etikettekinden yarım numara küçük, yumuşak bir şapka için etiketteki tığı dene.', '**Lif ipi:** banyo lifinde gözenekli örgü çabuk kurur. Etiketteki tığla 10 cm’lik küçük bir parça örüp ıslatarak dene.', '**Amigurumi:** içindeki elyaf görünmesin diye etikettekinden 1–1,5 numara küçük tığ kullan.', '**İki kat ip:** iki ipi birlikte örüyorsan metreyi yarıya böl ve hesaba öyle yaz.'])),
    sec('abd', 'ABD şiş ve tığ numaraları', T(['mm', 'ABD şiş', 'ABD tığ'], [['2,25', '1', 'B-1'], ['2,75', '2', 'C-2'], ['3,25', '3', 'D-3'], ['3,5', '4', 'E-4'], ['3,75', '5', 'F-5'], ['4', '6', 'G-6'], ['4,5', '7', '7'], ['5', '8', 'H-8'], ['5,5', '9', 'I-9'], ['6', '10', 'J-10'], ['6,5', '10 ½', 'K-10 ½'], ['8', '11', 'L-11'], ['9', '13', 'M/N-13'], ['10', '15', 'N/P-15']]) + P('Yabancı tarifte harf ve numara farklı olabilir. Milimetreyi esas al.')),
    sec('numara-sec', 'Örgü sert ya da gevşek çıktıysa', P('10 cm’de tariftekinden çok ilmek sayıyorsan örgün sıkı demektir, yarım numara büyük şişe geç. Az ilmek sayıyorsan küçült. Şişi değiştirince örneği yeniden ör.')),
  ],
  faq: [['Kağıt ip kaç numara tığla örülür?', 'Etiketindeki numarayla başla. Çantada yarım numara küçüğü daha sık ve dik bir örgü verir.'], ['Bebek ipi kaç numara şişle örülür?', 'İnce bebek ipleri çoğunlukla 2,5–3,5 mm ile örülür. Kalın bebek ipleri de var, etikete bak.'], ['5 numara şiş kaç mm?', 'Türkiye’de satılan şişlerde 5 mm. ABD’de 5 numara yazan şiş ise 3,75 mm.'], ['Kazak için hangi numara?', 'Klasik kazak ipinde 4–5,5 mm sık kullanılır. Doğru numara, 10 cm’de tarifteki ilmeği veren numaradır.']],
});
console.log('Built 10 knitting pages.');

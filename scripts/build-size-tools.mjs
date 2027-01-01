// Builds /sutyen-bedeni-hesaplama/, /beden-hesaplama/ and /kiyafete-gore-sutyen/.
// Maths: assets/tools/size-core.js. Check it with: node scripts/test-size-knit.mjs
// Run: node scripts/build-size-tools.mjs
// Size tables were read on 2027-01-01 from the pages linked in the "Kaynaklar" sections.
import { S, num, tool, form, field, select, row, sec, P, UL, OL, H3, T } from './tools/measure-kit.mjs';

const SRC = {
  en: 'https://en.wikipedia.org/wiki/EN_13402', pinarcaBra: 'https://www.pinarca.com/blogs/rehber/sutyen-beden-tablosu-numaralar-arasi-gecis-rehberi', pinarca: 'https://www.pinarca.com/pages/beden-tablosu',
  kotonBra: 'https://www.koton.com/blog/moda/sutyen-bedenleri', koton: 'https://www.koton.com/beden-tablosu-kadin/', blackspade: 'https://www.blackspade.com.tr/sutyen-beden-tablosu-kap-olculeri',
  dagi: 'https://www.dagi.com.tr/pages/sutyen-olcunu-hesapla', ms: 'https://www.marksandspencer.com.tr/size-chart/', mavi: 'https://www.mavi.com/beden-tablosu',
};
const bands = [60, 65, 70, 75, 80, 85, 90, 95, 100, 105, 110, 115, 120].map((b) => [String(b), String(b)]);
const cups = S.CUPS.map((c) => [c, c]);

// ---------- bra size ----------
const braRow = (b) => [`${b} (${b - 2}–${b + 2} cm)`, ...['A', 'B', 'C', 'D', 'E', 'F'].map((c) => `${b + S.EN[c][0]}–${b + S.EN[c][1]}`)];
const common = [[70, 'B'], [75, 'A'], [75, 'B'], [75, 'C'], [75, 'D'], [80, 'B'], [80, 'C'], [80, 'D'], [85, 'B'], [85, 'C'], [85, 'D'], [90, 'B'], [90, 'C'], [90, 'D'], [95, 'C'], [95, 'D']];
await tool({
  kind: 'size', path: '/sutyen-bedeni-hesaplama/', label: 'Sütyen bedeni hesaplama',
  title: 'Sütyen Bedeni Hesaplama: 75B Ne Demek, Kaç Cm?', description: 'Göğüs altı ve göğüs çevreni yaz, sütyen bedenini, çapraz bedenlerini ve yurt dışı karşılığını gör. Aynı ölçünün markalarda hangi kaba düştüğünü karşılaştır.',
  h1: 'Sütyen bedeni *hesaplama*', lead: 'İki ölçü yeter: göğüs altı ve göğüs çevresi. Bedenini, denemen gereken komşu bedenleri ve aynı ölçünün markalarda hangi harfe düştüğünü gösteririz.',
  forms: [
    form('bra', 'Ölçülerinden bedenini bul', [row(field('under', 'Göğüs altı', { unit: 'cm', min: 40, max: 160, hint: 'Göğsün hemen altından, nefesini verince.' }), field('bust', 'Göğüs çevresi', { unit: 'cm', min: 50, max: 200, hint: 'En dolgun yerinden, mezurayı sıkmadan.' }))], 'Bedenimi hesapla'),
    form('bralabel', 'Etiketteki beden ne demek?', [row(select('band', 'Sayı', bands, { value: '75' }), select('cup', 'Harf', cups, { value: 'B' }))], 'Kaç cm olduğunu göster'),
  ],
  sections: [
    sec('olcu', 'Ölçü nasıl alınır?', OL(['Dolgusuz, seni sıkmayan bir sütyenle ayna karşısında dur.', 'Mezurayı göğsünün hemen altından geçir. Yere paralel ve tene değecek kadar sıkı olsun. Nefesini verip oku.', 'Göğsünün en dolgun yerinden ölç. Mezura göğsünü bastırmasın, sırtında aşağı kaymasın.', 'İki ölçüyü birer kez daha al. Farklı çıkarsa ortalamasını yaz.'])
      + P('Adet öncesinde, hamilelikte ve emzirirken göğüs büyüyebilir. Bedenini o dönemde bulduysan birkaç ay sonra yeniden ölç.')),
    sec('ne-demek', '75B ne demek?', P('Sayı göğüs altı ölçünü söyler. 75 beden, göğüs altı 73 ile 77 cm arası demek. Harf de göğüs çevresiyle göğüs altı arasındaki farktır. B kapta bu fark 14–16 cm.', 'Harf tek başına göğüs büyüklüğünü anlatmaz. 85B’nin kabı 75B’ninkinden büyüktür, çünkü bant büyüdükçe kap da büyür.')),
    sec('tablo', 'Sütyen beden tablosu (cm)', P('İlk sütun beden ve göğüs altı ölçüsü. Diğerleri, göğüs altı tam o sayı olduğunda göğüs çevresi.') + T(['Beden', 'A', 'B', 'C', 'D', 'E', 'F'], [65, 70, 75, 80, 85, 90, 95, 100].map(braRow))),
    sec('markalar', 'Markalar neden farklı harf veriyor?', P('Çünkü kapların başladığı fark aynı değil. Göğüs altı 75, göğüs çevresi 90 cm olan biri standarda göre 75B, Koton’un tablosuna göre 75C çıkıyor.')
      + T(['Kaynak', 'A', 'B', 'C', 'D', 'E'], [['Avrupa standardı', '12–14', '14–16', '16–18', '18–20', '20–22'], ['Pinarca', '12–14', '14–16', '16–18', '18–20', '20–22'], ['Koton', '10–12', '12–14', '14–16', '16–18', '–'], ['Blackspade', '10–12', '13–15', '16–18', '19–21', '22–24'], ['Dagi (bant sayısına göre)', '11–13', '13–15', '15–17', '17–19', '19–21']])
      + P('Tablodaki sayılar cm olarak fark. Dagi farkı ölçtüğün göğüs altından değil, bedenin sayısından hesaplıyor.')),
    sec('capraz', 'Çapraz beden ne demek?', P('Bandı bir küçültüp harfi bir büyüttüğünde kap hacmi neredeyse aynı kalır. 75B, 70C ve 80A birbirinin çapraz bedenidir.') + UL(['Kap iyi, bant sıkıyorsa: sayıyı büyüt, harfi küçült. 75C yerine 80B.', 'Kap iyi, bant sırtında yukarı kayıyorsa: sayıyı küçült, harfi büyüt. 80B yerine 75C.'])),
    sec('yurt-disi', 'Yurt dışı beden karşılıkları', T(['Türkiye', 'Fransa, İspanya', 'İtalya', 'İngiltere', 'ABD'], common.map(([b, c]) => { const a = S.abroad(b, c); return [a.eu, a.fr, a.it, a.uk, a.us]; })) + P('D kaptan sonra İngiltere’de DD, ABD’de DD ya da E gelir. 34B, Türkiye’de 75B’dir. 36C ise 80C.')),
    sec('oturdu-mu', 'Sütyen doğru oturuyor mu?', UL(['Alt bant sırtında yere paralel durur. Altına iki parmak girer.', 'Ortadaki parça göğüs kemiğine değer.', 'Göğsün kabın üstünden ya da yanından taşmaz, kapta da boşluk kalmaz.', 'Balen göğsünün üstüne değil, arkasına oturur.', 'Askıyı indirdiğinde sütyen yerinde kalır. Yükü asıl bant taşır.', 'Yeni sütyen en dıştaki kopçada rahat olmalı. Bant zamanla esner, sonra içteki kopçalara geçersin.'])),
    sec('harfli', 'S, M, L bralet kaç beden?', P('Harfli bedenler markadan markaya çok değişir. Marks & Spencer’ın bralet tablosu şöyle:')
      + T(['Sütyen bedenin', 'A', 'B', 'C', 'D', 'DD'], [['70', 'S', 'S', 'S', 'M', 'M'], ['75', 'S', 'S', 'M', 'M', 'L'], ['80', 'S', 'M', 'M', 'L', 'L'], ['85', 'M', 'M', 'L', 'L', 'XL'], ['90', 'M', 'L', 'L', 'XL', 'XL'], ['95', 'L', 'L', 'XL', 'XL', 'XL']]) + P('Elbisede ve bluzda hangi bedeni alacağını [beden hesaplama](/beden-hesaplama/) sayfasında bulabilirsin.')),
    sec('kaynaklar', 'Kaynaklar', P(`Standart tablo [EN 13402](${SRC.en}) beden standardından. Marka tabloları [Pinarca](${SRC.pinarcaBra}), [Koton](${SRC.kotonBra}), [Blackspade](${SRC.blackspade}), [Dagi](${SRC.dagi}) ve [Marks & Spencer](${SRC.ms}) sayfalarından 1 Ocak 2027’de alındı.`)),
  ],
  faq: [
    ['75B kaç cm?', 'Göğüs altı 73–77 cm. Göğüs altın tam 75 cm ise göğüs çevresi standarda göre 89–91 cm. Bazı markalar B kabı 87 cm’den başlatıyor.'],
    ['B cup, C cup ve D cup ne demek?', 'Kap harfleridir. Standarda göre göğüs çevresiyle göğüs altı arasındaki fark B’de 14–16, C’de 16–18, D’de 18–20 cm.'],
    ['En büyük sütyen bedeni kaç?', 'Tek bir üst sınır yok. Avrupa standardı 125 banda ve H kaba kadar gidiyor, bazı İngiliz markaları daha büyük kaplar da üretiyor.'],
    ['34B, 36B ve 36C Türkiye’de kaç beden?', '34B 75B, 36B 80B, 36C 80C demek. 34 sayısı 75, 36 sayısı 80, 38 sayısı 85 bedendir.'],
    ['İki farklı bedende de rahat ediyorum, hangisini almalıyım?', 'En dıştaki kopçada rahat duran ve bandı yukarı kaymayanı al. Bant kullandıkça esner.'],
  ],
});

// ---------- clothes ----------
const cell = (v) => (Array.isArray(v) ? `${v[0]}–${v[1]}` : num(v));
const rowsOf = (b) => b.rows.map((r) => [r.size, ...(b.rows.some((x) => x.eu) ? [r.eu] : []), cell(r.bust), cell(r.waist), cell(r.hip)]);
const letters = ['XS', 'S', 'M', 'L', 'XL', 'XXL', '3XL'];
const byLetter = (l) => S.BRANDS.map((b) => { const r = b.rows.filter((x) => x.size === l); if (!r.length) return '–'; const eu = [r[0].eu, r.at(-1).eu].filter((v, i, a) => v && a.indexOf(v) === i).join('–'); const bust = r.length > 1 ? `${cell(r[0].bust)}–${cell(r.at(-1).bust)}` : cell(r[0].bust); return eu ? `${eu} (${bust} cm)` : `${bust} cm`; });
const euLetter = (name, eu) => { const r = S.BRANDS.find((b) => b.name === name).rows.find((x) => x.eu.split('–').includes(String(eu))); return r ? r.size : '–'; };
await tool({
  kind: 'size', path: '/beden-hesaplama/', label: 'Beden hesaplama',
  title: 'Beden Hesaplama: S, M, L, XL Kaç Beden?', description: 'Göğüs, bel ve basen ölçünü yaz, Koton, Mavi, Pinarca ve Marks & Spencer’da kaç beden olduğunu gör. XL 42 mi 48 mi? Kadın beden tablosu cm olarak.',
  h1: 'Beden *hesaplama*', lead: 'XL bir markada 42, bir diğerinde 48 beden. Ölçülerini yaz, dört markanın kendi tablosunda nereye düştüğünü birlikte görelim.',
  forms: [form('clothes', 'Bedenini bul', [
    row(select('kind', 'Ne alıyorsun?', [['top', 'Üst: bluz, tişört, gömlek, ceket'], ['dress', 'Elbise'], ['bottom', 'Alt: pantolon, etek, kot']])),
    row(field('bust', 'Göğüs çevresi', { unit: 'cm', min: 60, max: 180, optional: true, show: 'kind=top|dress' }), field('waist', 'Bel', { unit: 'cm', min: 45, max: 180, optional: true, show: 'kind=bottom|dress' }), field('hip', 'Basen', { unit: 'cm', min: 60, max: 190, optional: true, show: 'kind=bottom|dress' })),
    `<div data-show="kind=top|dress"><p class="zcalc__hint" style="margin-bottom:10px">Göğüs çevreni bilmiyorsan boş bırak, sütyen bedenini seç.</p>${row(select('band', 'Sütyen sayısı', [['', 'Seç'], ...bands]), select('cup', 'Sütyen harfi', [['', 'Seç'], ...cups]))}</div>`,
  ], 'Bedenimi bul')],
  sections: [
    sec('xl-kac-beden', 'S, M, L, XL kaç beden?', P('Parantezdeki sayı, o bedenin göğüs çevresi. Aynı harfin yanındaki sayıların ne kadar değiştiğine bak.')
      + T(['Harf', ...S.BRANDS.map((b) => (b.note ? `${b.name} (${b.note})` : b.name))], letters.map((l) => [l, ...byLetter(l)]))
      + P('**XL kaç beden?** Koton ve Pinarca’da 42, Marks & Spencer’da 48–50. **L kaç beden?** Koton ve Pinarca’da 40, Marks & Spencer’da 44–46. **M kaç beden?** Koton ve Pinarca’da 38, Marks & Spencer’da 40–42.')),
    sec('42-beden', '42 beden L mi, XL mi?', P('Markasına bağlı. Koton ve Pinarca’da XL, Marks & Spencer’da M. Sayılı bedenler de aynı ölçüyü anlatmıyor: 42 beden Koton’da 96, Pinarca’da 99, Marks & Spencer’da 97 cm göğüs.')
      + T(['Beden', 'Koton', 'Pinarca', 'Marks & Spencer', 'M&S’te UK'], [34, 36, 38, 40, 42, 44, 46, 48, 50, 52].map((eu) => [eu, euLetter('Koton', eu), euLetter('Pinarca', eu), euLetter('Marks & Spencer', eu), eu - 28]))),
    sec('tablolar', 'Kadın beden tablosu (cm)', S.BRANDS.map((b) => H3(b.name.toLowerCase().replace(/[^a-z]+/g, '-'), b.note ? `${b.name} (${b.note})` : b.name) + T(['Harf', ...(b.rows.some((x) => x.eu) ? ['Beden'] : []), 'Göğüs', 'Bel', 'Basen'], rowsOf(b))).join('')),
    sec('kot', 'Kot bedeni: 28, 30, 32 kaç beden?', P('Kot bedenindeki sayı inç cinsinden beli anlatır ama etiketle mezura birebir tutmaz. Mavi’nin kadın kot tablosu:') + T(['Kot', 'Beden', 'Bel (cm)', 'Basen (cm)'], S.JEANS.map((r) => [r.size, r.eu, r.waist[0] === r.waist[1] ? r.waist[0] : r.waist.join('–'), r.hip[0] === r.hip[1] ? r.hip[0] : r.hip.join('–')]))),
    sec('olcu', 'Bel ve basen nasıl ölçülür?', UL(['**Göğüs:** en dolgun yerinden, mezurayı sıkmadan.', '**Bel:** yana eğildiğinde katlanan yerden, gövdenin en ince noktasından. Karnını içine çekme.', '**Basen:** ayakların bitişikken kalçanın en geniş yerinden.', 'Kot alırken bir de pantolonun oturacağı yerden ölç. Düşük belde bu, asıl belinden geniştir.'])),
    sec('gogus-buyukse', 'Göğsüne göre aldığın beden belde bol mu?', P('Elbisede ve gömlekte önce göğse uyan bedeni seç. Bel bol kalırsa terzi yan dikişten ya da pensten daraltabilir.') + UL(['Gömlekte iki düğme arası açılıyorsa bir büyük bedeni dene.', 'Kruvaze ve bağlamalı modeller beli ayrıca sıktığın için iki ölçüye de uyar.', 'Likralı ve triko kumaşlar bir beden farkı kapatabilir. Poplin ve saten esnemez.', 'Takımlarda üstü ve altı ayrı bedende satan markalara bak.'])),
    sec('kilo', 'Kilodan beden çıkar mı?', P('Kesin çıkmaz. Aynı boy ve kilodaki iki kişinin göğsü, beli ve baseni farklı olabilir. Koton kendi sayfasında M için 60–65, XL için 75–85 kilo gibi aralıklar veriyor ama bunlar boyu ve vücut yapını bilmiyor. Mezurayla üç ölçü almak bir dakikadan kısa sürer.')),
    sec('kaynaklar', 'Kaynaklar', P(`Tablolar [Koton](${SRC.koton}), [Mavi](${SRC.mavi}), [Pinarca](${SRC.pinarca}) ve [Marks & Spencer](${SRC.ms}) sayfalarından 1 Ocak 2027’de alındı. Koton’da 42’den, Mavi’de XXL’den büyük bedenler için sayfada ölçü bulamadık. Markalar tablolarını değiştirebilir, ürün sayfasındaki tablo her zaman önce gelir.`)),
  ],
  faq: [
    ['XL kaç beden?', 'Koton ve Pinarca’da 42, Marks & Spencer’da 48–50 beden. Bu yüzden harfe değil, markanın cm tablosuna bak.'],
    ['L kaç beden?', 'Koton ve Pinarca’da 40, Marks & Spencer’da 44–46 beden.'],
    ['2XL kaç beden?', 'Pinarca’da 44, Marks & Spencer’da 52 beden. Mavi’de XXL 108 cm göğüs, 90 cm bel ve 116 cm basen.'],
    ['30 beden pantolon kaç beden?', 'Mavi’nin kadın kot tablosunda 30, 40 bedene denk geliyor: 72–74 cm bel, 101–103 cm basen.'],
    ['UK 12 kaç beden?', 'Marks & Spencer’da UK 12, 40 beden. Aynı tabloda UK 10, 38 beden.'],
    ['Online alışverişte iki beden arasında kaldım, ne yapmalıyım?', 'Dar kesim ve esnemeyen kumaşta büyüğünü, bol kesim ya da likralı kumaşta küçüğünü al. İade koşuluna sipariş vermeden önce bak.'],
  ],
});

// ---------- bra by outfit ----------
const OUTFITS = {
  'sirti-acik': { name: 'Sırtı açık elbise', pick: ['yapışkanlı silikon kap', 'Sırtta hiçbir şey görünmez. Kısa bir gece ve hafif destek için uygundur.'], more: ['bele dolanan alçak sırtlı sütyen', 'Bandı belden geçtiği için hem sırtı açık bırakır hem taşır. Sırt beline kadar açıksa göğüs bandı daha iyi saklanır.'],
    check: ['Elbisenin sırtının en alçak noktasını ölç. Sütyenin bandı bunun altında kalmalı.', 'Yapışkanlı kapta krem ya da yağ sürme, tutmaz.', 'Evde on dakika otur, kalk ve kollarını kaldır.'], backup: 'Terziye elbisenin içine kap diktirebilirsin. Aynı elbiseyi birkaç kez giyeceksen en rahat çözüm budur.' },
  straplez: { name: 'Straplez elbise', pick: ['içi silikon şeritli straplez sütyen', 'Silikon şerit tene tutunur ve aşağı kaymayı azaltır.'], more: ['balenli uzun straplez ya da büstiyer', 'Bele kadar inen model yükü daha geniş bir alana yayar. Yan balenleri olan, üç dört kopçalı birini seç.'],
    check: ['Askı olmayınca bütün yükü bant taşır. Normal bedeninde bant bolsa bir küçük bandı ve bir büyük harfi dene.', 'Zıpla ve eğil. Aşağı iniyorsa bant boldur.', 'Kabın üst kenarı elbisenin kenarından görünmemeli.'], backup: 'Elbisenin içinde dikili kap ya da balen varsa sütyensiz de durabilir. Önce içine bak.' },
  'halter-yaka': { name: 'Halter yaka', pick: ['askısı boyuna takılan çok yönlü sütyen', 'Askıları sökülüp ensede birleşir, omuzda iz görünmez.'], more: ['balenli ve çıkarılabilir askılı straplez', 'Askısını boynuna takarsın ama yükü bant taşır, boynun ağrımaz.'],
    check: ['Elbisenin sırtı da açıksa sütyenin bandı görünür. O zaman sırtı açık seçeneğine geç.', 'Omuzun ne kadarının açıkta kaldığına bak.', 'Askıyı ensede fazla sıkma.'], backup: 'Arkada askıları birleştiren küçük bir klips, normal sütyeni yüzücü sırtına çevirir. Omuzları içe kesik üstlerde işe yarar.' },
  abiye: { name: 'Abiye', pick: ['straplez ya da derin yakalı, dikişsiz sütyen', 'Saten ve ince kumaşta dikiş belli olur. Ten rengi ve düz yüzeyli bir kap seç.'], more: ['balenli büstiyer', 'Göğsü belden destekler ve uzun bir gecede yerinden oynamaz.'],
    check: ['Sütyeni provaya götür. Terzi boyu ve göğsü ona göre ayarlar.', 'Elbisenin yakasını, sırtını ve kolunu ayrı ayrı kontrol et.', 'İçinde en az yarım saat otur.'], backup: 'Abiyenin içine kap diktirmek çoğu zaman mümkün. Provada sor.' },
  'derin-v': { name: 'Derin V yaka', pick: ['derin yakalı (plunge) sütyen', 'Ortadaki köprüsü alçaktır, yakadan görünmez.'], more: ['köprüsü çok alçak, balenli ve yan destekli model', 'U biçimli köprü göğüs kemiğinin altına iner. Yan paneller de göğsü ortada tutar.'],
    check: ['Yakanın en alt noktasıyla sütyenin köprüsünü karşılaştır.', 'Dolgu kalınlığına bak. Kalın dolgu göğsü yakaya doğru iter.', 'Öne eğilip aynaya bak.'], backup: 'Yaka göğüs altına kadar iniyorsa göğüs bandı ya da kumaşı tene tutturan çift taraflı bant kullanabilirsin.' },
  'tek-omuz': { name: 'Tek omuz', pick: ['askısı sökülebilen sütyen', 'Bir askıyı çıkarıp diğerini elbisenin kapalı omzunda bırakabilirsin.'], more: ['balenli straplez, tek askısı takılı', 'Bant iki yanı eşit taşır. Askı yalnızca yardımcı olur.'],
    check: ['Askının takıldığı yerin iki yanda da sağlam olduğuna bak.', 'Açık omuz tarafında kabın kenarı görünmemeli.', 'Bir tarafı daha çok sarkıyorsa bant boldur.'], backup: 'Açık taraftaki askının yerine şeffaf askı takma. Flaşta parlar ve tende belli olur.' },
  gelinlik: { name: 'Gelinlik', pick: ['gelinliğin içine dikilen kap', 'Saatlerce giyeceğin için en az kayan ve en az hissedilen çözüm genellikle budur.'], more: ['gelin büstiyeri', 'Balenli ve çok kopçalıdır. Eteğin ağırlığı ve dans sırasında bile yerinde kalır.'],
    check: ['Sütyeni ilk provadan önce al. Ölçü onunla alınır.', 'Aynı sütyenle otur, sarıl ve dans et.', 'Kapalı kopça sayısını not al. O gün aynı kopçayı kullan.'], backup: 'Çantana küçük bir dikiş seti ve çift taraflı bant koy.' },
  'beyaz-tisort': { name: 'Beyaz tişört', pick: ['ten rengine yakın, dikişsiz tişört sütyeni', 'Beyaz sütyen beyaz tişörtün altında çoğu zaman belli olur. Kendi ten rengine yakın olan daha az görünür.'], more: ['dikişsiz ama kalıplı balenli sütyen', 'Kalıplı kap düz bir görünüm verir, balen de destekler.'],
    check: ['Gün ışığında aynaya bak. Mağaza ışığı yanıltabilir.', 'Kabın üst kenarı tişörtten iz yapıyorsa kap küçüktür.', 'Dantel ve kalın dikiş ince pamuklunun altında belli olur.'], backup: 'Tişört çok inceyse altına ten rengi bir atlet giymek en kolay çözüm.' },
};
await tool({
  kind: 'size', path: '/kiyafete-gore-sutyen/', label: 'Kıyafete göre sütyen',
  title: 'Sırtı Açık, Straplez, Abiye İçin Hangi Sütyen?', description: 'Sırtı açık elbise, straplez, halter yaka, derin V, tek omuz, abiye, gelinlik ve beyaz tişörtün altına hangi sütyen giyilir? Kıyafetini seç, öneriyi gör.',
  h1: 'Bu kıyafetin altına *hangi sütyen?*', lead: 'Kıyafetini ve ne kadar destek istediğini seç. Hangi modele bakacağını, denerken neyi kontrol edeceğini ve yedek çözümü gösterelim.',
  forms: [form('outfit', 'Kıyafetini seç', [row(select('outfit', 'Kıyafet', Object.entries(OUTFITS).map(([k, o]) => [k, o.name])), select('support', 'Destek', [['normal', 'Hafif destek yeter'], ['more', 'Daha çok destek istiyorum']]))], 'Öneriyi göster')],
  sections: [
    sec('ozet', 'Kısaca hangisi?', T(['Kıyafet', 'Hafif destek', 'Daha çok destek'], Object.values(OUTFITS).map((o) => [o.name, o.pick[0], o.more[0]]), true)),
    ...Object.entries(OUTFITS).map(([id, o]) => sec(id, `${o.name} altına ne giyilir?`, P(`Hafif destek yetiyorsa **${o.pick[0]}**. ${o.pick[1]}`, `Daha çok destek istiyorsan **${o.more[0]}**. ${o.more[1]}`) + UL(o.check) + P(o.backup))),
    sec('once-beden', 'Önce beden, sonra model', P('Askısız modellerde yanlış beden hemen belli olur. Almadan önce [sütyen bedenini hesapla](/sutyen-bedeni-hesaplama/). Göğüs bandı kullanacaksan [takma ve çıkarma rehberine](/rehber/gogus-bandi/) bak.')),
  ],
  faq: [
    ['Sütyen askısı nasıl gizlenir?', 'Askıları arkada birleştiren bir klips, askısı sökülen bir model ya da elbisenin omzuna dikilen küçük bir çıtçıtlı şerit işini görür. Şeffaf askı flaşta parlayabilir.'],
    ['Straplez sütyen neden aşağı kayar?', 'Çoğu zaman bandı bol olduğu için. Bir küçük bant ve bir büyük harf dene: 80B yerine 75C.'],
    ['Silikon sütyen kaç saat takılır?', 'Ürünün kutusundaki süreyi geçme. Cildin kaşınır ya da yanarsa hemen çıkar.'],
    ['Bu öneriler bir markaya ait mi?', 'Hayır. Marka önermiyoruz ve bu sayfada satış bağlantısı yok.'],
  ],
  data: { outfits: OUTFITS },
});
console.log('Built 3 size pages.');

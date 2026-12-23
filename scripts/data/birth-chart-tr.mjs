// Turkish copy for the birth chart, Moon, Venus and Mars pages.
// The long Moon and rising texts come from zodiac/signs.json; the ones here belong to these pages only.
export const PLANET = {
  sun: ['Güneş', 'Temel karakterini, seni sen yapan özellikleri anlatır.'],
  moon: ['Ay', 'Duygularını ve kendini nerede rahat hissettiğini anlatır.'],
  mercury: ['Merkür', 'Nasıl düşündüğünü ve nasıl konuştuğunu anlatır.'],
  venus: ['Venüs', 'Sevgini nasıl gösterdiğini ve neyi güzel bulduğunu anlatır.'],
  mars: ['Mars', 'Enerjini, cesaretini ve kızınca ne yaptığını anlatır.'],
  jupiter: ['Jüpiter', 'Büyümeyi, şansını ve cömertliğini anlatır.'],
  saturn: ['Satürn', 'Sabır, emek ve sorumluluk isteyen yanını anlatır.'],
  uranus: ['Uranüs', 'Özgürlük isteğini ve alışılmışın dışına çıktığın yeri anlatır.'],
  neptune: ['Neptün', 'Hayal gücünü ve sezgilerini anlatır.'],
  pluto: ['Plüton', 'Derinden değiştiğin ve güçlendiğin yeri anlatır.'],
  node: ['Kuzey Ay Düğümü', 'Hayatta alışmadığın hâlde seni geliştiren yönü anlatır.'],
};

export const HOUSES = [
  ['Sen', 'görünüşün, tarzın ve ilk izlenimin'],
  ['Para ve değerler', 'kazandıkların, harcadıkların ve sana değerli gelen şeyler'],
  ['İletişim', 'konuşmaların, kardeşlerin ve yakın çevren'],
  ['Ev ve aile', 'ailen, evin ve köklerin'],
  ['Aşk ve eğlence', 'flörtlerin, hobilerin ve yaratıcılığın'],
  ['Günlük düzen', 'alışkanlıkların, işlerin ve kendine bakman'],
  ['İlişkiler', 'sevgililerin, ortakların ve birebir ilişkilerin'],
  ['Paylaşım ve değişim', 'yakınlık, güven ve büyük değişimler'],
  ['Uzaklar', 'yolculukların, okulun ve dünyaya bakışın'],
  ['Meslek', 'işin, hedeflerin ve insanların seni nasıl tanıdığı'],
  ['Arkadaşlar', 'arkadaşların, grupların ve geleceğe dair umutların'],
  ['İç dünya', 'yalnız kaldığın zamanlar, rüyaların ve kimseye söylemediklerin'],
];

export const ASPECT = {
  conjunction: ['Kavuşum', 'yan yana duruyor. Bu iki yanın hep birlikte çalışır.'],
  sextile: ['Altmışlık', 'birbirine 60 derece uzakta. İstediğinde bu iki yanın birbirine yardım eder.'],
  square: ['Kare', 'birbirine 90 derece uzakta. Bu iki yanın arada çekişir, seni harekete de geçirir.'],
  trine: ['Üçgen', 'birbirine 120 derece uzakta. Bu iki yanın kendiliğinden anlaşır.'],
  opposition: ['Karşıt', 'tam karşı karşıya. Bu iki yanın arasında denge kurmayı öğrenirsin.'],
};

export const MERCURY = {
  aries: 'Hızlı düşünür, lafı dolandırmazsın. Aklına geleni o an söylemek istersin, bazen karşındakinin sözü bitmeden başlarsın.',
  taurus: 'Karar vermeden önce tartarsın. Yavaş öğrensen de öğrendiğin aklında kalır, fikrini değiştirmek için iyi bir sebep istersin.',
  gemini: 'Aynı anda beş konuyu konuşabilirsin. Merakın hiç bitmez, mesajlara verdiğin cevaplarla ortamı güldürürsün.',
  cancer: 'Söylenenleri kelimelerden çok ses tonuyla hatırlarsın. Hafızan güçlüdür, eski bir anıyı en ince ayrıntısıyla anlatırsın.',
  leo: 'Anlattığın her şey hikâyeye dönüşür. Sözlerin sıcak ve kendinden emindir, dinlendiğini hissetmek sana iyi gelir.',
  virgo: 'Kimsenin görmediği hatayı sen görürsün. Listeler, notlar ve net cümleler seni rahatlatır.',
  libra: 'Bir konunun iki tarafını da anlatabilirsin. Sözünü kırmadan söylersin, karar vermek ise vaktini alır.',
  scorpio: 'Az sorar, çok şey anlarsın. Söylenmeyeni fark eder, merak ettiğin konunun dibine kadar inersin.',
  sagittarius: 'Büyük resmi seversin, ayrıntılar seni sıkar. Dürüst konuşur, bir fikre kapılınca saatlerce anlatırsın.',
  capricorn: 'Söylediğin şeyin işe yaramasını istersin. Az ve öz konuşur, planı kafanda çoktan kurmuş olursun.',
  aquarius: 'Kimsenin aklına gelmeyen soruyu sorarsın. Herkesin kabul ettiği bir fikri bile önce kendi süzgecinden geçirirsin.',
  pisces: 'Resimlerle ve duygularla düşünürsün. Bir şarkı, bir bakış sana uzun bir açıklamadan fazlasını anlatır.',
};

export const VENUS = {
  aries: ['Hoşlandığını saklayamazsın. İlk mesajı atan, buluşmayı teklif eden çoğu zaman sensindir. Heyecanın sürmesini ister, belirsizlikten çabuk sıkılırsın.', 'Birlikte yeni bir şey denemek, ani bir plan, tatlı bir iddia.'],
  taurus: ['Yavaş ısınır, sevince uzun süre seversin. Güzel bir sofra, yumuşak bir battaniye ve verilen sözün tutulması kalbini kazanır. Sevgini yanında durarak ve emek vererek gösterirsin.', 'El yapımı bir hediye, birlikte yemek yapmak, sakin bir akşam.'],
  gemini: ['Seni güldüren ve merakını canlı tutan insana bağlanırsın. Gün içinde atılan küçük mesajlar senin için büyük bir şeydir. Konuşacak konu bitince ilgin de azalır.', 'Bitmeyen sohbetler, komik videolar, beraber gezilen kitapçılar.'],
  cancer: ['Sevdiğin kişiyi korumak, beslemek, halini hatırını sormak istersin. Kırıldığında kabuğuna çekilirsin ve karşındakinin bunu fark etmesini beklersin. Güvendiğin yerde çok şefkatlisin.', 'Evde film gecesi, eski fotoğraflar, sabah atılan bir günaydın.'],
  leo: ['Severken cömertsin, sevilirken de fark edilmek istersin. İçten bir iltifat bütün gününü değiştirir. Sevdiğin kişiyi herkesin yanında gururla anlatırsın.', 'Özenle hazırlanmış bir sürpriz, süslenip çıkılan bir akşam, içten bir övgü.'],
  virgo: ['Sevgini küçük işlerle gösterirsin: ilacını hatırlatır, çantasına su koyarsın. Duygularını söylemekte zorlanabilirsin, ama ayrıntıları unutmazsın. Sana özen gösterildiğinde yumuşarsın.', 'Düşünülmüş küçük yardımlar, düzenli buluşmalar, sözünde durmak.'],
  libra: ['İlişkide nezaket ve denge ararsın. Güzel giyinmeyi, güzel mekânları ve karşılıklı özeni seversin. Tartışmadan kaçarken bazen ne istediğini söylemeyi unutursun.', 'Birlikte sergi gezmek, uyumlu kombinler, kibar bir davet.'],
  scorpio: ['Ya hep ya hiç diye seversin. Yüzeysel bir ilgi sana yetmez, karşındakinin iç dünyasını bilmek istersin. Güvenin zor kazanılır, kazanılınca da çok sağlamdır.', 'Gece yarısı itirafları, sır tutmak, tam bir dürüstlük.'],
  sagittarius: ['Aşkta da özgürlüğünü seversin. Seninle yola çıkan, birlikte gülebildiğin birine kapılırsın. Üstüne fazla gelindiğinde uzaklaşır, rahat bırakıldığında geri dönersin.', 'Ani bir yolculuk, yeni bir mutfak, bol kahkaha.'],
  capricorn: ['Duygularını ağırdan alırsın. Önce güvenir, sonra seversin, sevince de ilişkiye emek verirsin. Sözden çok davranışa bakarsın.', 'Uzun vadeli planlar, dakiklik, işine saygı duyulması.'],
  aquarius: ['Önce arkadaş olmak istersin. Kendine ait alanı olan, farklı düşünen insanlar ilgini çeker. Sevgini alışılmadık yollarla gösterirsin, kalıplar seni boğar.', 'Tuhaf ortak meraklar, gece yürüyüşü, kendi alanına saygı.'],
  pisces: ['Romantik ve yumuşak kalplisin. Karşındakinin ne hissettiğini söylemeden anlarsın. Sevdiğin insanı olduğundan güzel görebilir, kendi ihtiyacını sona bırakabilirsin.', 'Sana gönderilen bir şarkı, deniz kenarı, el yazısı bir not.'],
};

export const MARS = {
  aries: ['Beklemeyi sevmezsin, aklına koyduğun an başlarsın. Çabuk parlar, çabuk sakinleşirsin. Yarış ve hareket seni canlandırır.', 'Açıkça söyler, beş dakika sonra unutursun.'],
  taurus: ['Ağır ama durdurulamaz ilerlersin. Bir işe başlayınca bitirirsin, kimse seni acele ettiremez. Gücünü sabrından alırsın.', 'Uzun süre susar, taşınca herkesi şaşırtırsın.'],
  gemini: ['Enerjin kafandan ve dilinden akar. Aynı anda birkaç iş yürütür, tekrar eden işlerden sıkılırsın. Hızlı cevapların meşhurdur.', 'Söz düellosuna girer, lafı yerine oturtursun.'],
  cancer: ['Sevdiklerin söz konusu olunca çok cesursun. Kendin için istemekte zorlanır, onlar için kapıları zorlarsın. Moralin yüksekken her şeye yetişirsin.', 'Küser, içine atar, sorulunca anlatırsın.'],
  leo: ['Yaptığın işi gösterişli ve iyi yapmak istersin. Övgü seni daha da çalıştırır. İnsanları peşinden sürükleyen bir enerjin var.', 'Gururun incinir, sesini yükseltir, özrü duyunca yumuşarsın.'],
  virgo: ['Gücünü düzenli çalışmaktan alırsın. Kimsenin uğraşmadığı ayrıntıyı halledersin. İşin iyi olsun diye kendini yorabilirsin.', 'Eleştirir, söylenir, sonra gidip sorunu düzeltirsin.'],
  libra: ['Birlikte çalışınca açılırsın. Haksızlık görünce harekete geçer, başkasının hakkını kendininkinden kolay savunursun. Karar anında oyalanabilirsin.', 'Kibar kalmaya çalışır, içinden uzun uzun tartışırsın.'],
  scorpio: ['Sessiz ama çok kararlısın. Hedefini kimseye söylemeden uğraşır, sonunda alırsın. Zor durumda soğukkanlı kalırsın.', 'Belli etmezsin, ama hiçbir ayrıntıyı unutmazsın.'],
  sagittarius: ['Bir fikre inanınca seni kimse tutamaz. Hareket, yol ve yeni hedefler sana enerji verir. Başladığını bitirmek bazen zor gelir.', 'Aklına geleni dan diye söyler, sonra şakaya vurursun.'],
  capricorn: ['Adım adım, planlı ilerlersin. Yorulsan da bırakmazsın, sonuç görmek seni besler. Uzun yolun insanısın.', 'Soğur, mesafe koyar, işine dönersin.'],
  aquarius: ['Kendi yöntemini bulmadan rahat etmezsin. Biri sana ne yapacağını söylediğinde tersini yapasın gelir. Arkadaşlarınla ortak bir amaç için çok çalışırsın.', 'Mantığınla tartışır, bir anda konuyu kapatırsın.'],
  pisces: ['Enerjin dalga dalga gelir. İlham gelince saatlerce çalışır, gelmeyince ortadan kaybolursun. Müzik, su ve hayal kurmak seni toparlar.', 'Kavgadan kaçar, uzaklaşıp yalnız kalmak istersin.'],
};

// Moon page: what comforts you, what hurts you.
export const MOON = {
  aries: ['Hareket etmek ve derdini hemen anlatmak.', 'Oyalanmak, duygunun küçümsenmesi.'],
  taurus: ['Sessiz bir ev, sevdiğin yemek, tanıdık insanlar.', 'Ani değişiklikler ve acele ettirilmek.'],
  gemini: ['Bir arkadaşını arayıp saatlerce konuşmak.', 'Dinlenmemek ve cevapsız kalan mesajlar.'],
  cancer: ['Ailen, odan ve sana sarılan biri.', 'Soğuk bir ses tonu, unutulan özel günler.'],
  leo: ['Sevildiğini duymak ve birlikte gülmek.', 'Görmezden gelinmek, herkesin içinde eleştirilmek.'],
  virgo: ['Ortalığı toplamak ve bir plan yapmak.', 'Dağınıklık, emeğinin fark edilmemesi.'],
  libra: ['Güzel bir ortam ve tatlı bir sohbet.', 'Bağırılması ve kırgın ayrılmak.'],
  scorpio: ['Güvendiğin tek bir kişiye her şeyi anlatmak.', 'Yalan söylenmesi, sırrının paylaşılması.'],
  sagittarius: ['Dışarı çıkmak ve yeni bir plan kurmak.', 'Kısıtlanmak, sürekli hesap vermek.'],
  capricorn: ['İşleri yoluna koymak ve yalnız kalabilmek.', 'Zayıf görünmek, sözlerin tutulmaması.'],
  aquarius: ['Biraz mesafe ve seni olduğun gibi kabul eden arkadaşlar.', 'Duygularını açıklamaya zorlanmak.'],
  pisces: ['Müzik, uyku, suya yakın bir yer.', 'Kaba sözler, kalabalık ve gürültü.'],
};

export const PAGES = {
  chart: {
    title: 'Doğum Haritası Hesaplama: Ücretsiz ve Yorumlu | Chaput',
    desc: 'Doğum tarihini, saatini ve şehrini gir, doğum haritanı çizelim. Yükselenin, gezegenlerin, evlerin ve açıların Türkçe açıklamalarıyla.',
    eyebrow: 'Doğum haritası hesaplama', h1: 'Doğum haritanı *çıkar*',
    lead: 'Doğum tarihini, saatini ve şehrini yaz. Haritanı çizip gezegenlerinin hangi burçta olduğunu sade bir dille anlatalım. Ücretsiz, üyelik yok.',
    submit: 'Haritamı çıkar',
    faq: [
      ['Doğum haritası nedir?', 'Doğduğun anda Güneş, Ay ve gezegenlerin gökyüzünde nerede durduğunu gösteren çizimdir. Natal harita ya da yıldız haritası da denir. Astrolojide insanın karakterini anlatmak için kullanılır.'],
      ['Doğum saatimi bilmiyorum, ne yapmalıyım?', '“Doğum saatimi bilmiyorum” kutusunu işaretle. Gezegenlerinin burçlarını yine görürsün, yalnızca yükselen burç ve evler hesaplanmaz. Doğum saati hastane kaydında, doğum belgesinde ya da ailenin notlarında yazıyor olabilir.'],
      ['Saat birkaç dakika yanlışsa ne olur?', 'Gezegenlerin burçları değişmez. Yükselen burç ise yaklaşık iki saatte bir değişir, yükselenin bir burcun ilk ya da son derecelerindeyse birkaç dakika bile sonucu değiştirebilir.'],
      ['Doğduğum ilçe listede yok, hangisini seçeyim?', 'Bağlı olduğu ili seçmen yeterli. İl içindeki mesafe yükselenini genellikle en fazla bir iki derece oynatır.'],
      ['Yaz saatini hesaba katmam gerekir mi?', 'Hayır. Doğum belgesinde yazan saati gir. Türkiye’de ve diğer ülkelerde o gün geçerli olan yaz saatini araç kendisi hesaba katar.'],
      ['Bilgilerim bir yere kaydediliyor mu?', 'Hayır. Harita telefonunda ya da bilgisayarında hesaplanır, doğum bilgilerin sunucumuza gönderilmez. Sayfalar arasında yeniden yazmaman için bu sekmede tutulur, sekmeyi kapatınca silinir.'],
      ['Hangi ev sistemi kullanılıyor?', 'Placidus, yani en yaygın kullanılan ev sistemi. Burçlar tropikal zodyaka göre hesaplanır.'],
    ],
  },
  moon: {
    title: 'Ay Burcu Hesaplama: Ay Burcun Hangisi? | Chaput',
    desc: 'Doğum tarihini ve saatini gir, Ay burcunu hemen öğren. 12 Ay burcunun anlamı, neyin sana iyi geldiği ve bugün Ay’ın hangi burçta olduğu.',
    eyebrow: 'Ay burcu hesaplama', h1: 'Ay burcun *hangisi?*',
    lead: 'Ay burcu duygularını anlatır: neye sevindiğini, neye kırıldığını, seni neyin rahatlattığını. Doğum tarihini gir, Ay burcunu söyleyelim.',
    submit: 'Ay burcumu göster',
    faq: [
      ['Ay burcu nedir?', 'Doğduğun anda Ay’ın bulunduğu burçtur. Güneş burcun genel karakterini, Ay burcun ise duygularını ve yakınlarının yanındaki halini anlatır.'],
      ['Ay burcu nasıl hesaplanır?', 'Ay yaklaşık iki buçuk günde bir burç değiştirir. Bu yüzden doğum gününün yanında doğum saati de gerekir. Bu araç o andaki Ay’ın gökyüzündeki yerini hesaplar.'],
      ['Doğum saatimi bilmeden Ay burcumu öğrenebilir miyim?', 'Çoğu zaman evet. Doğduğun gün Ay burç değiştirmediyse sonuç kesindir. Değiştirdiyse iki burcu da ve değişim saatini gösteririz.'],
      ['Ay burcu mu Güneş burcu mu daha önemli?', 'İkisi farklı şeyleri anlatır. Seni yeni tanıyanlar çoğu zaman yükselenini, arkadaşların Güneş burcunu, en yakınların da Ay burcunu görür denir.'],
    ],
  },
  venus: {
    title: 'Venüs Burcu Hesaplama ve Yıllara Göre Tablo | Chaput',
    desc: 'Doğum tarihini gir, Venüs burcunu öğren. Aşkta nasıl sevdiğin, neyin kalbini kazandığı, 12 Venüs burcunun anlamı ve 1980–2015 tablosu.',
    eyebrow: 'Venüs burcu hesaplama', h1: 'Venüs burcun *hangisi?*',
    lead: 'Venüs burcu nasıl sevdiğini, sevgini nasıl gösterdiğini ve neyi güzel bulduğunu anlatır. Doğum tarihin yeterli, saat gerekmez.',
    submit: 'Venüs burcumu göster',
    faq: [
      ['Venüs burcu nedir?', 'Doğduğun gün Venüs’ün bulunduğu burçtur. Astrolojide aşkı, zevkleri ve ilişkide aradığın şeyleri anlatır.'],
      ['Venüs burcum neden Güneş burcumdan farklı?', 'Venüs gökyüzünde Güneş’ten en fazla yaklaşık 47 derece uzaklaşır. Bu yüzden Venüs burcun Güneş burcunla aynı, bir önceki, bir sonraki ya da en fazla iki yanındaki burç olur.'],
      ['Doğum saati gerekiyor mu?', 'Çoğu gün gerekmez. Venüs doğduğun gün burç değiştirdiyse iki burcu ve değişim saatini gösteririz.'],
      ['Venüs ve Mars burcu farkı nedir?', 'Venüs nasıl sevdiğini ve neyden hoşlandığını, Mars ise istediğin şeyin peşinden nasıl gittiğini anlatır.'],
    ],
  },
  mars: {
    title: 'Mars Burcu Hesaplama ve Yıllara Göre Tablo | Chaput',
    desc: 'Doğum tarihini gir, Mars burcunu öğren. Enerjin, cesaretin, kızınca ne yaptığın, 12 Mars burcunun anlamı ve 1980–2015 tablosu.',
    eyebrow: 'Mars burcu hesaplama', h1: 'Mars burcun *hangisi?*',
    lead: 'Mars burcu enerjini, cesaretini ve kızdığında ne yaptığını anlatır. Doğum tarihin yeterli, saat gerekmez.',
    submit: 'Mars burcumu göster',
    faq: [
      ['Mars burcu nedir?', 'Doğduğun gün Mars’ın bulunduğu burçtur. Astrolojide harekete geçme şeklini, cesaretini ve öfkeni anlatır.'],
      ['Mars ne kadar sürede burç değiştirir?', 'Genellikle altı yedi haftada bir. Geri gittiği dönemlerde aynı burçta aylarca kalabilir.'],
      ['Doğum saati gerekiyor mu?', 'Çoğu gün gerekmez. Mars doğduğun gün burç değiştirdiyse iki burcu ve değişim saatini gösteririz.'],
    ],
  },
};

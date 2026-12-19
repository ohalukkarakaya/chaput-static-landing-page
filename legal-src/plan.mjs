// Chaput legal document set: what exists, how it is grouped, and what each document must cover.
// The briefs go to Claude (legal-src/generator/generate.mjs); the text itself lives in legal-src/content/.

export const company = {
  Unvan: "GÖKTİGİN BİLİŞİM TEKNOLOJİ LİMİTED ŞİRKETİ",
  Adres: "Pınarbaşı Mah. Hürriyet Cad. Akdeniz Üniversitesi Uluğbey Ar-Ge 2 No: 3A İç Kapı No: B103 Konyaaltı / Antalya",
  "MERSİS No": "0406072354000001",
  "Vergi No": "4060723540",
  "E-posta": "hello@goktigin.com",
  "Çocuk güvenliği": "child-safety@goktigin.com",
  "Web sitesi": "https://chaput.app",
};

export const dates = { iso: "2026-12-20", tr: "20 Aralık 2026", en: "20 December 2026", year: 2026 };

export const groups = [
  { id: "core", tr: "Temel belgeler", en: "Core documents" },
  { id: "community", tr: "Topluluk ve güvenlik", en: "Community and safety" },
  { id: "billing", tr: "Satın alma ve iade", en: "Purchases and refunds" },
  { id: "data", tr: "Hesap, veri ve web sitesi", en: "Account, data and website" },
];

export const plan = [
  {
    slug: "terms",
    group: "core",
    tr: "Kullanıcı Sözleşmesi",
    en: "Terms of Service",
    brief: `Ana sözleşme. Diğer belgeler bunun eki sayılır; bunu açıkça yaz ve hepsine bağlantı ver.
Eksikti, mutlaka ekle:
- Uygunluk: en az 15 yaş; 15–17 yaştakilerin velisinin bilgisi dahilinde kullanması; yanlış yaş beyanında hesabın kapatılması.
- Kadınların yön verdiği topluluk modeli ve erkek hesapların onay süreci (3 kadın kullanıcının onayı, 2 ay içinde onaylanmazsa hesabın ve fotoğrafların silinmesi). Ayrıntı için [Katılım ve Hesap Onayı](doc:admission). Bunun meşru amacını (topluluk güvenliği) sade ve ayrımcılık iddiasına karşı dikkatli yaz; erkeklerin hizmetten tamamen dışlandığını söyleme.
- Hizmetin bölümleri: profil ağacı, chaput'lar ve cevaplar (24 saat içinde cevaplanmayan chaput arşive düşer), gizli/özel chaput türleri, fısıltı, takip/engelle/kısıtla, mini oyunlar, ilanlar, web'deki herkese açık ilan sayfaları ve profil bağlantıları.
- İlanlar: Chaput yalnızca ilan yayınlama aracıdır; kira, depozito, ev arkadaşlığı veya etkinlik ilişkisinin tarafı değildir, ödemeye aracılık etmez, ilan verenleri doğrulamaz. Ayrıntı [İlan Kuralları](doc:listings).
- Satın almalar: abonelikler ve krediler, mağaza üzerinden ödeme; ayrıntı [Abonelik ve Satın Alma](doc:subscriptions) ve [İade ve İptal](doc:refunds).
- Apple'ın EULA şartları için: kabul edilemez içeriğe ve kötü niyetli kullanıcılara sıfır tolerans, raporlama ve engelleme imkânı, raporların incelenmesi.
- Kullanıcı içeriği lisansı (hizmetin işletilmesi için sınırlı, münhasır olmayan, hesap silinince sona eren lisans), içerik sorumluluğu, 5651 kapsamında yer sağlayıcı sıfatı ve uyar-kaldır.
- Fikri mülkiyet, yasaklı kullanımlar (bot, scraping, ters mühendislik, sahte hesap, başkasını taklit, onay sürecini manipüle etmek, kredi/hesap ticareti).
- Hesabın askıya alınması/kapatılması, kullanıcı tarafından dondurma ve silme ([Hesap Silme](doc:deletion)).
- Web sitesindeki rüya tabiri, burç, rehber içeriklerinin genel bilgi/eğlence amaçlı olduğu.
- Sorumluluğun sınırlandırılması (tüketici mevzuatının izin verdiği ölçüde), hizmet değişiklikleri, sözleşme değişikliklerinin bildirimi, uygulanacak hukuk (Türk hukuku), yetkili merci (tüketiciler için Tüketici Hakem Heyetleri ve Tüketici Mahkemeleri; ikamet yeri kuralı), Apple/Google üçüncü taraf lehtar maddesi.
Çıkar: reklam/ödüllü reklamla ilgili her şey; artık olmayan veya gerçek durumla çelişen anlatımlar.`,
  },
  {
    slug: "privacy",
    group: "core",
    tr: "Gizlilik Politikası",
    en: "Privacy Policy",
    brief: `Uluslararası okur için tam gizlilik politikası (KVKK aydınlatma metni ayrıca var; çakışırsa birbirine atıf yapsın).
Eksikti, mutlaka ekle:
- Toplanan verilerin tam ve doğru listesi (tablo): hesap (e-posta, ad, kullanıcı adı, cinsiyet, doğum tarihi), profil (fotoğraf, galeri, biyografi, sosyal bağlantılar, şehir), içerik (chaput, cevap, fısıltı, beğeni, GIF, ilan ve ilan başvuruları), cihaz (cihaz kimliği, push token, IDFV, ATT izni varsa IDFA), kullanım/analitik, satın alma (RevenueCat üzerinden abonelik durumu; kart bilgisi bize gelmez), destek yazışmaları, moderasyon kayıtları.
- Toplanmayanlar: kamera, konum (GPS), rehber, telefon numarası, yüz doğrulama. Bunu açıkça yaz.
- Erkek hesap onayı: adayın profil ve galeri fotoğraflarının, onay vermek üzere kadın kullanıcılara gösterilmesi.
- Görünürlük: neyin herkese açık olduğu (profil, ağaç, herkese açık chaput'lar, web profil bağlantıları, ilanların web sayfaları; ilan sahibinin adı web'de gösterilmez, iletişim bilgileri maskelenir).
- Üçüncü taraflar (tablo: sağlayıcı / amaç / aktarılan veri): Firebase (Analytics, Cloud Messaging), Meta SDK, TikTok Business SDK, Apple Search Ads, Snap Conversions API (hashlenmiş e-posta vb.), RevenueCat, Apple/Google mağazaları, Resend (e-posta), Cloudflare, GitHub Pages, GIF sağlayıcısı (gerçek durumda varsa), ChatGPT LinkUp (kullanıcı başlatırsa).
- iOS App Tracking Transparency: izin verilmezse IDFA paylaşılmaz; Android reklam kimliği ve nasıl sıfırlanacağı.
- Saklama süreleri tablosu (gerçek durumdaki sürelerle: OTP 10 dk, bekleyen erkek hesabı 2 ay, silme sonrası tutulanlar vb.).
- Uluslararası aktarım, güvenlik önlemleri, çocuklar (15 yaş altı kullanılamaz), haklar (KVKK m.11 ve GDPR benzeri haklar), başvuru yolu, değişiklikler.
Çıkar: Google Mobile Ads / reklam gösterimi.`,
  },
  {
    slug: "kvkk",
    group: "core",
    tr: "KVKK Aydınlatma Metni",
    en: "KVKK Privacy Notice",
    brief: `6698 sayılı KVKK m.10 ve Aydınlatma Yükümlülüğünün Yerine Getirilmesinde Uyulacak Usul ve Esaslar Hakkında Tebliğ'e tam uygun aydınlatma metni.
- Veri sorumlusu kimliği, işlenen veri kategorileri, amaçlar, hukuki sebepler (m.5/2 bentleri tek tek, m.6 özel nitelikli veri işlenmediği; cinsiyet özel nitelikli değildir), toplama yöntemi, aktarılan alıcı grupları (yurt içi/yurt dışı; m.9 güncel hâli: standart sözleşme, bildirim), saklama ve imha, m.11 hakları, başvuru yolları (yazılı, KEP yoksa e-posta ile kayıtlı adres; Başvuru Tebliği), 30 gün içinde cevap, Kurula şikâyet.
- Bu kalemleri amaç–veri–hukuki sebep tablosuyla göster.
- Açık rızaya dayanan işlemeleri sadece [Açık Rıza Metni](doc:consent)'ne yönlendir; aydınlatma ile rızayı karıştırma.
- 15–17 yaş kullanıcılar için not.
- Eski metinde olmayan: erkek hesap onayında fotoğrafların kadın kullanıcılara gösterilmesi, cinsiyet verisi, ilanlar, reklam ölçümü/atıf SDK'ları, Snap CAPI, silme sonrası saklananlar.`,
  },
  {
    slug: "consent",
    group: "core",
    tr: "Açık Rıza Metni",
    en: "Explicit Consent Text",
    brief: `KVKK m.3 tanımına uygun, belirli konuya ilişkin, bilgilendirmeye dayanan, özgür iradeyle verilen açık rıza metni. Hizmet şartına bağlanmış "toplu rıza" olmasın; reddetmenin hizmetin temel kullanımını engellemediğini belirt (yalnızca ilgili işleme yapılmaz).
Gerçekten rızaya dayanması gereken işlemeleri ayrı ayrı say: (1) reklam ölçümü ve atıf amacıyla Meta, TikTok, Snap ve Apple Search Ads ile veri paylaşımı ve bu kapsamda yurt dışına aktarım (m.9 açık rıza seçeneği), (2) varsa pazarlama bildirimleri, (3) diğer rızaya tabi işlemeler gerçek durumda varsa.
Rızanın nasıl geri alınacağı (ayarlar, iOS ATT ayarı, e-posta) ve geri almanın geçmişe etkili olmadığı. Kısa ve net olsun.`,
  },
  {
    slug: "admission",
    group: "community",
    tr: "Katılım ve Hesap Onayı",
    en: "Admission and Account Approval",
    brief: `YENİ belge. Chaput'un kadınların yön verdiği topluluk modelini ve erkek hesapların onay sürecini anlatır.
- Neden: kadın kullanıcıların güvenli hissettiği bir topluluk; topluluk güvenliği meşru amacı.
- Kadın hesaplar: profil fotoğrafı + en az bir galeri fotoğrafı, onay beklemez.
- Erkek hesaplar: profil fotoğrafı ve galeri fotoğrafı yükler; hesabı 3 kadın kullanıcı onaylayana kadar bekleyen durumdadır; bu sürede aramada, önerilerde, profillerde, ilanlarda görünmez ve etkileşim kuramaz; "beni onayla" davet bağlantısıyla tanıdığı bir kadına onay isteği gönderebilir; 2 ay içinde onaylanmazsa e-postayla bilgilendirilir, hesabı ve fotoğrafları kalıcı olarak silinir, isterse yeniden başvurabilir; yönetici gerektiğinde hesabı onaylayabilir veya reddedebilir.
- Onay veren kadın kullanıcıların sorumluluğu: oy dürüst ve kişisel önyargısız verilir, onay kararı bir güvence değildir, aday fotoğraflarını kaydetmek/paylaşmak yasaktır.
- Cinsiyet ve fotoğraf beyanı: gerçeğe aykırı cinsiyet beyanı veya başkasının fotoğrafını kullanmak hesabın kapatılma nedenidir. Chaput kimlik/yüz doğrulaması yapmaz; bunu dürüstçe yaz.
- Onaylandıktan sonra erkek kullanıcıların uyması gereken ek beklentiler (rıza, ısrar etmeme, ilk mesajda sınırlara saygı) ve topluluk kurallarına bağlantı.
- Kişisel veriler: onay sürecinde kimin neyi gördüğü, [Gizlilik Politikası](doc:privacy) bağlantısı.
- İlanlarda "yalnızca kadınlar / yalnızca erkekler" hedef kitlesinin nasıl çalıştığına kısa değin ([İlan Kuralları](doc:listings)).`,
  },
  {
    slug: "community",
    group: "community",
    tr: "Topluluk Kuralları",
    en: "Community Guidelines",
    brief: `Herkesin okuyacağı, kısa başlıklı, örnekli kurallar. Yasak olanlar: taciz, ısrarlı takip ve ısrarlı chaput gönderme, istenmeyen cinsel içerik, çıplaklık, nefret söylemi, şiddet ve tehdit, kendine zarar verme teşviki (yardım hatları: 112, ALO 183 gibi gerçek hatlar), reşit olmayanların cinselleştirilmesi (sıfır tolerans, [Çocuk Güvenliği](doc:children)), kişisel verilerin ifşası (doxxing), izinsiz fotoğraf/ekran görüntüsü yayma, dolandırıcılık ve sahte ilan, spam, sahte hesap/başkasını taklit, kredi/hesap satışı, yasa dışı mal ve hizmet, yanıltıcı bilgi.
Eksikti: fısıltı ve gizli chaput'ların kötüye kullanımı, onay sürecinin kötüye kullanımı (oy satma, sahte onay), ilanlarda ayrımcı/aşağılayıcı dil, platform dışına (WhatsApp vb.) hızlıca çekip dolandırma, buluşma güvenliği önerileri.
Kural ihlalinde neler olur (kademeli yaptırım tablosu: içerik kaldırma, uyarı, kısıtlama, askı, kalıcı kapatma ve engel listesi) ve nasıl raporlanır. Ayrıntılı süreç [Moderasyon](doc:moderation).
Ton: yasakçı değil, saygı ve güvenlik odaklı; kadınları suçlayan ya da ahlâk dersi veren ifade yok.`,
  },
  {
    slug: "listings",
    group: "community",
    tr: "İlan Kuralları",
    en: "Listings Rules",
    brief: `YENİ belge. İlanlar özelliğinin kullanım şartları ve güvenlik kuralları.
- Kategoriler: ev arkadaşı (evi olan / ev arayan), kiralık ev, oyun ve spor arkadaşı, etkinlik. Hedef kitle: kadınlar, erkekler, herkes; kısıtlı ilanları yalnızca o gruptaki kullanıcılar görür, oluşturur ve başvurur (web'deki herkese açık sayfası hariç).
- Limitler: başlık/açıklama uzunlukları, en fazla 4 fotoğraf, en fazla 5 aktif ilan, günde 8 ilan ve 15 başvuru, bitiş tarihi en fazla 90 gün.
- Herkese açık web sayfaları: ilan chaput.app/ilan ve diğer dil sayfalarında arama motorlarında görünebilir; ilan sahibinin adı gösterilmez, e-posta, telefon, IBAN, link ve kullanıcı adı otomatik maskelenir; bulunan ilanlar web'de gösterilmez.
- Başvuru ve yazışma: başvuru ayrı bir ilan yazışması açar; ilan sahibi cevap verene kadar başvuran yazamaz; ilan kapanınca yazışma her iki taraf için kilitlenir ve gizlenir ama şikâyet incelemesi için kayıtlar tutulur.
- Chaput'un rolü: yalnızca ilan aracı; kira sözleşmesi, depozito, kapora, aidat ve buluşmalar tamamen taraflar arasındadır; Chaput para tahsil etmez, ilan verenleri veya mülkleri doğrulamaz. Emlak komisyonculuğu ve ticari amaçlı ilan yasak (gerçek kişiler arası ilanlar). Kiralık ev ilanlarında yalnızca kişinin kendi oturduğu veya kiralama yetkisi olduğu yerin ilanı.
- Yasaklı ilanlar: sahte/var olmayan ev, ön ödeme isteyen ilan, kişisel veri içeren ilan, cinsel içerikli veya refakat ilanı, yasa dışı ürün/hizmet, ayrımcı (etnik köken, din, engellilik vb.) dil. Not: kadınlara/erkeklere özel ev arkadaşı ilanı ürünün bir özelliğidir; bunun dışındaki gruplar aleyhine dışlayıcı dil yasaktır.
- Güvenlik önerileri: evi görmeden para gönderme, kapora isteyene dikkat, ilk buluşmayı kalabalık yerde yap, birine haber ver, kimlik ve tapu/kira yetkisini kontrol et, şüpheli ilanı raporla.
- Moderasyon: raporlama, yönetici tarafından kaldırma, tekrarında hesap yaptırımı.`,
  },
  {
    slug: "moderation",
    group: "community",
    tr: "İçerik Moderasyonu ve Şikâyet",
    en: "Content Moderation and Reporting",
    brief: `Kullanıcı içeriği politikası (eski "ugc" belgesi buraya birleştirildi) ve şikâyet süreci.
- Neler raporlanabilir (profil, chaput, cevap, ilan, ilan yazışması) ve rapor nedenleri (spam, taciz, nefret, şiddet, taklit, dolandırıcılık, diğer); uygulamada nasıl raporlanır ve engellenir; web'den veya hesabı olmayanların e-postayla bildirimi.
- İnceleme: insan moderasyonu; otomatik içerik filtresi olmadığını dürüstçe yaz; çocuk güvenliği raporları öncelikli; hedef süreler (makul, örn. 24 saat içinde ilk değerlendirme hedefi; garanti değil diye belirt).
- Yaptırımlar (tablo): içerik/ilan kaldırma, uyarı, gölge kısıtlama, askıya alma, kalıcı kapatma, e-posta ve kullanıcı adının engel listesine alınması.
- 5651 kapsamında hukuka aykırı içerik bildirimi ve kişilik hakkı ihlali başvuruları, resmî makam talepleri, suç teşkil eden durumlarda yetkili makamlara bildirim.
- İtiraz: e-postayla, 14 gün içinde değerlendirme.
- Fikri mülkiyet ihlali bildirimi.`,
  },
  {
    slug: "children",
    group: "community",
    tr: "Çocuk Güvenliği Standartları",
    en: "Child Safety Standards",
    brief: `Google Play Child Safety Standards ve Apple gereklerine uygun. Eski metin uzun ve iyi kısımları var: koru, sadeleştir, gerçek duruma uydur.
- CSAE/CSAM'a sıfır tolerans, tanımlar, yasaklı davranışlar (grooming, sextortion, reşit olmayanla cinsel içerikli iletişim, reşit olmayanlarla buluşma ayarlama).
- Yaş sınırı 15; 15–17 yaş kullanıcılar için ek korumalar gerçek durumda neyse onu yaz, olmayanı yazma; 15 yaş altı olduğu anlaşılan hesapların kapatılması.
- Raporlama: uygulama içi rapor ve child-safety@goktigin.com; acil durumda 112; yetkili makamlara (Türkiye'de Cumhuriyet Başsavcılığı / EGM Siber Suçlarla Mücadele, ihbarweb.org.tr) ve uygun olduğunda NCMEC'e bildirim.
- Moderasyon ve kanıt saklama, çocuk güvenliği iletişim kişisi (Google Play gereği belirlenmiş temas noktası).
- Çocukların gizliliği: 15 yaş altından bilerek veri toplanmaz; öğrenilirse silinir.
- İlanlarda reşit olmayanlarla ev arkadaşlığı ve buluşma riskleri.`,
  },
  {
    slug: "subscriptions",
    group: "billing",
    tr: "Abonelik ve Satın Alma Şartları",
    en: "Subscription and Purchase Terms",
    brief: `6502 sayılı Kanun ve Mesafeli Sözleşmeler Yönetmeliği'ne uygun, Apple 3.1.2 ve Google Play abonelik kurallarına uygun.
- Ne satılıyor: Chaput Plus (aylık), Chaput Pro (aylık ve yıllık) abonelikleri ve tüketilebilir krediler (gizli chaput, özel chaput, fısıltı, bağlama, canlandırma/revive). Her birinin ne işe yaradığını tablo ile anlat (ücretsiz: günde 1 yeni chaput başlatma; Plus 5; Pro sınırsız; kadınlar için başlatma ücretsiz ve sınırsız; gerçek durumda neyse).
- Fiyatlar uygulamada ve mağazada gösterilir; belgede fiyat yazma.
- Ödeme Apple/Google üzerinden; Chaput kart bilgisi görmez; RevenueCat abonelik durumunu yönetir.
- Otomatik yenileme, dönem sonundan en az 24 saat önce iptal edilmezse yenilenir; iptal yolu (App Store ayarları / Google Play abonelikler) adım adım; iptal dönem sonuna kadar haklar sürer; fiyat değişikliği bildirimi; deneme süresi varsa şartları.
- Krediler: tüketildikten sonra geri alınamaz, nakde çevrilemez, devredilemez; hesap kapatılırsa ne olur; hediye krediler.
- Satın alımları geri yükleme ve hesap silinip aynı e-postayla geri gelinirse plan/kredilerin geri yüklenmesi.
- Cayma hakkı: Mesafeli Sözleşmeler Yönetmeliği m.15/1-ğ (elektronik ortamda anında ifa edilen hizmetler ve tüketiciye anında teslim edilen gayrimaddi mallar) istisnası; tüketicinin satın alma anında onayı ile ifaya başlandığı; ama ayıplı hizmet ve mevzuattan doğan haklar saklı. İade için [İade ve İptal](doc:refunds).
- Satıcı bilgileri (şirket bilgileri) ve şikâyet yolları (Tüketici Hakem Heyeti, Tüketici Mahkemesi).`,
  },
  {
    slug: "refunds",
    group: "billing",
    tr: "İade ve İptal Politikası",
    en: "Refund and Cancellation Policy",
    brief: `Eski metin genel ve yetersizdi. Kullanıcının "param geri gelir mi, nasıl?" sorusuna adım adım cevap veren pratik belge.
- İadeler mağaza üzerinden: Apple (reportaproblem.apple.com, adımlar), Google Play (48 saat içinde Play üzerinden, sonrası geliştiriciye; adımlar ve bağlantı). Chaput'un Apple iadelerini doğrudan yapamadığını, Google Play'de ise geliştirici olarak iade talebini değerlendirebileceğini dürüstçe yaz.
- Bize yazarak destek isteme: hello@goktigin.com, gerekli bilgiler (sipariş no, e-posta, tarih), cevap süresi.
- Hangi durumlarda iadeyi destekleriz/öneririz: teknik hata nedeniyle hizmet verilmemesi, yanlışlıkla mükerrer satın alma, kredinin hesaba yansımaması (önce geri yükleme), hesabın hatalı kapatılması.
- Hangi durumlarda iade beklenmez: tüketilmiş krediler, dönem içinde kullanılan abonelik, kural ihlali nedeniyle kapatılan hesaplar (mevzuat saklı).
- Erkek hesabı onay bekliyorken veya 2 ay sonunda silinirse satın alma durumu: gerçek durumda erkek hesapların onaysız satın alma yapıp yapamadığı bilinmiyorsa genel ifade kullan; onay bekleyen hesabın bir şey satın almasının gerekmediğini ve iptal/iade yolunu açıkla.
- İade sonrası: abonelik ve krediler hesaptan geri alınır (RevenueCat iade olunca hakkı kaldırır).
- İptal: aboneliğin nasıl iptal edileceği, iptalin iade olmadığı, dönem sonuna kadar haklar.
- Hesap silmenin aboneliği iptal etmediği; önce mağazadan iptal edilmesi gerektiği (çok önemli, note bloğu).
- Yasal haklar: cayma hakkı istisnası ve ayıplı hizmette tüketici hakları saklı.`,
  },
  {
    slug: "deletion",
    group: "data",
    tr: "Hesap Silme ve Veri Silme",
    en: "Account and Data Deletion",
    brief: `Google Play hesap silme gerekliliğine uygun (uygulama dışından silme talebi yolu da olmalı: e-posta ile, kayıtlı e-posta adresinden).
- Uygulamada silme: Ayarlar yolu, silme nedeni yazılması zorunlu, silme anında ve geri alınamaz.
- Dondurma: ayrı ve geri alınabilir seçenek; farkı tablo ile.
- Silinince ne silinir (profil, fotoğraflar, chaput'lar, cevaplar, ilanlar, takipler, raporlar vb.) ve ne kalır, ne kadar süreyle, neden (gerçek durumdaki saklananlar ve süreleri).
- Diğer kullanıcıların cihazındaki bildirimler/ekran görüntüleri gibi Chaput'un kontrolü dışında kalanlar.
- Abonelik uyarısı: silme mağaza aboneliğini iptal etmez (note).
- Bekleyen erkek hesaplarının 2 ay sonra otomatik silinmesi.
- Yasaklanan hesapların silinmesi ve engel listesi.
- E-posta ile silme talebi: kimlik doğrulama için kayıtlı e-postadan yazılması, 30 gün içinde sonuç.`,
  },
  {
    slug: "cookies",
    minSections: 3,
    group: "data",
    tr: "Web Sitesi Çerez ve Yerel Depolama Bildirimi",
    en: "Website Cookie and Local Storage Notice",
    brief: `YENİ, kısa belge. chaput.app web sitesi için: üçüncü taraf reklam/izleme çerezi kullanılmadığı; yalnızca kendi ölçümü için localStorage'da rastgele ziyaretçi kimliği tutulduğu ve api.chaput.app'e gönderilen bilgiler (gerçek durumdaki liste); Cloudflare'in güvenlik ve performans için zorunlu çerez/kayıt tutabileceği; GitHub Pages barındırma; tarayıcıdan nasıl silinir; bu işlemenin hukuki sebebi (meşru menfaat, kişisel veri minimizasyonu). Uygulama içindeki SDK'lar için [Gizlilik Politikası](doc:privacy)'na atıf.`,
  },
  {
    slug: "store-privacy",
    group: "data",
    tr: "Uygulama Mağazası Gizlilik Özetleri",
    en: "App Store Privacy Summaries",
    brief: `App Store "App Privacy" (Data Linked to You / Data Used to Track You / Data Not Linked) ve Google Play "Data safety" formlarına girilecek bilgilerin kamuya açık özeti. Gerçek duruma göre tablo: veri türü / toplanıyor mu / izleme için mi / amaç / paylaşılıyor mu / zorunlu mu. Meta, TikTok, Snap ve Apple Search Ads nedeniyle "izleme" kategorisini dürüstçe işaretle (ATT izniyle). Şifreleme (aktarımda TLS), silme talebi imkânı. Kısa bir giriş: bu sayfa mağaza formlarıyla tutarlılık içindir, asıl metin Gizlilik Politikası'dır.`,
  },
];

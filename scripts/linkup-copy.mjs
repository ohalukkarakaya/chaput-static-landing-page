// Each entry has a stable anchor shared by both translations.
export const pages = {
  support: {
    path: 'chatgpt-support',
    figure: 'letterbox',
    tr: {
      nav: 'Destek',
      title: 'ChatGPT için Chaput LinkUp desteği',
      heading: ['Nasıl yardımcı', 'olabiliriz?'],
      description:
        'Chaput hesabını ChatGPT’ye bağlama, ilan yayımlama ve başvurularla ilgili sorularına burada yanıt bulabilirsin.',
      illustration: 'Üzerine gelince zarfları sırayla yükselen mektup kutusu',
      sections: [
        [
          'search',
          'Hesap açmadan neler yapabilirim?',
          'Herkese açık ilanları arayabilir, ayrıntılarını görebilir ve kendi ilanının taslağını hazırlayabilirsin. Örneğin “Berlin’de konsere birlikte gidebileceğim birini arıyorum” diye yaz. İlanını yayımlamak veya sana gelen başvuruları görmek için Chaput hesabını bağla.',
        ],
        [
          'signup',
          'Chaput hesabım yok. Nasıl kayıt olurum?',
          'Bağlantı ekranında “Hesap aç”ı seç. Telefonda uygulama mağazan açılır. Bilgisayarda QR kodu telefonunun kamerasıyla okut. Chaput’u indirip uygulamada kaydını tamamla.',
          'ChatGPT’deki bağlantı ekranına dönüp “Girişe dön”ü seç. Kayıt olduğun e-posta adresini gir ve yeni bir kod iste. Bağlantının süresi dolduysa ChatGPT’den tekrar başlat.',
        ],
        [
          'connect',
          'Chaput hesabımı nasıl bağlarım?',
          'ChatGPT’de Chaput LinkUp’ı seçip “İlanlarımı göster” yaz. Bağlantı istendiğinde Chaput giriş sayfasında e-posta adresini gir. Gelen kodu yalnızca o sayfaya yaz. İstenen izinleri gözden geçirip bağlantıyı onayla.',
          'Kod gelmediyse adresini ve gereksiz posta klasörünü kontrol et. Oturumun süresi dolduysa bağlantı adımını tekrarla.',
        ],
        [
          'publish',
          'İlanımı nasıl yayımlar, düzenler veya kapatırım?',
          'Ne aradığını, hangi şehirde olduğunu ve ilanının son gününü yaz. LinkUp eksik bilgileri sorar. Önizlemeyi kontrol et ve hazır olduğunda “İlanı yayımla” düğmesine bas.',
          'Değişiklik için “İlanlarımı göster” yazıp ilgili ilanı seç. Düzenlemeyi veya kapatmayı karttan onayla. Kapanan ilan yeni başvuru almaz ve başvuru sohbetleri gizlenir.',
        ],
        [
          'approval',
          'Hesabımı bağladım. Neden ilan yayımlayamıyorum?',
          '“Üyelik durumumu göster” diyerek eksik izinleri kontrol et. Üyelik adımlarını Chaput uygulamasında tamamla. Üyeliği onaya tabi erkek kullanıcıların üç kadın üyeden onay alması gerekir. Hesap bağlantısı bu adımın yerini tutmaz.',
        ],
        [
          'apply',
          'Bir ilana nasıl başvururum?',
          'İlanı incele ve “Chaput’ta başvur” bağlantısını aç. Başvurunu ve sohbeti Chaput mobil uygulamasında sürdür. Uygulama yüklü değilse ilan sayfasında indirme bağlantılarını bulabilirsin. Kurulumdan sonra aynı ilan bağlantısını tekrar aç.',
        ],
        [
          'permissions',
          'ChatGPT hangi bilgilerimi görebilir?',
          'İzinlerine göre üyelik durumun, ilanların ve kendi ilanlarına gelen görünür başvuruların kullanıcı adları, tarihleri ve durumları paylaşılabilir. LinkUp özel mesajlarını veya giriş kodunu ChatGPT’ye iletmez.',
        ],
        [
          'disconnect',
          'Bağlantıyı nasıl kaldırırım?',
          'ChatGPT’de Ayarlar → Eklentiler bölümünde Chaput LinkUp’ı seçip bağlantıyı kes. Bu işlem mevcut ilanlarını kapatmaz ve eski sohbetleri silmez. İlanlarını Chaput’ta, sohbet geçmişini ChatGPT’de yönetebilirsin.',
        ],
        [
          'report',
          'Bir ilanı nasıl şikâyet ederim?',
          'İlanı Chaput uygulamasında açıp şikâyet seçeneğini kullan. Bağlantıyla ilgili bir sorunu bildirirken destek ekibine ilan bağlantısını ve karşılaştığın hatayı yaz. Başvuranların bilgilerini paylaşma.',
        ],
      ],
    },
    en: {
      nav: 'Support',
      title: 'Chaput LinkUp support for ChatGPT',
      heading: ['How can', 'we help?'],
      description:
        'Get help connecting your Chaput account to ChatGPT, publishing a listing or checking applications.',
      illustration: 'A letterbox with envelopes that rise in sequence as you hover',
      sections: [
        [
          'search',
          'What can I do without an account?',
          'Search public listings, read the details and draft a listing of your own. Try “Find someone to go to a concert with in Berlin.” Connect your Chaput account to publish or check applications to your listings.',
        ],
        [
          'signup',
          'How do I create a Chaput account?',
          'Select “Create an account” on the sign-in screen. On a phone, this opens your app store. On a computer, scan the QR code with your phone. Install Chaput and sign up in the app.',
          'Return to the connection screen in ChatGPT and select “Back to sign in”. Enter your registered email address and request a new code. If your session has expired, reconnect from ChatGPT.',
        ],
        [
          'connect',
          'How do I connect my Chaput account?',
          'Select Chaput LinkUp in ChatGPT and ask “Show my listings.” When prompted, enter your email on the Chaput sign-in page. Enter the code from your email only on that page. Review the requested permissions and approve the connection.',
          'If the code does not arrive, check your address and spam folder. If your session has expired, reconnect your account.',
        ],
        [
          'publish',
          'How do I publish, edit or close a listing?',
          'Describe what you need, the city and the last day your listing should stay open. LinkUp asks for missing details. Review the preview and choose “Publish listing” when you are ready.',
          'Ask “Show my listings” to select one to edit or close. Confirm the change on the card. Closing a listing stops new applications and hides its application chats.',
        ],
        [
          'approval',
          'Why can’t I publish after connecting?',
          'Ask “Check my membership status” to see which permissions you have. Complete any outstanding steps in the Chaput app. Men whose membership requires approval need approval from three women members. Connecting your account does not bypass this step.',
        ],
        [
          'apply',
          'How do I apply to a listing?',
          'Open the details and select “Apply in Chaput.” Applications and conversations happen in the Chaput mobile app. If you need the app, use the download links on the listing page. Open the same listing link again after installation.',
        ],
        [
          'permissions',
          'What can ChatGPT see?',
          'Depending on your permissions, ChatGPT can receive your membership status, listings and the usernames, dates and statuses of visible applications to your listings. LinkUp does not send your private messages or login code to ChatGPT.',
        ],
        [
          'disconnect',
          'How do I disconnect?',
          'In ChatGPT, go to Settings → Plugins, select Chaput LinkUp and disconnect. Your existing listings stay open and earlier chats remain in your history. Manage listings in Chaput and chat history in ChatGPT.',
        ],
        [
          'report',
          'How do I report a listing?',
          'Open the listing in the Chaput mobile app and use the report option. For a problem with the integration, email support with the listing link and a description of the error. Leave out applicant details.',
        ],
      ],
    },
  },
  privacy: {
    path: 'chatgpt-legal/privacy',
    figure: 'gate',
    tr: {
      nav: 'Gizlilik',
      title: 'Chaput LinkUp gizlilik bildirimi',
      heading: ['Gizlilik', 'bildirimi'],
      description:
        'LinkUp’ı ChatGPT’de kullanırken hangi bilgilerin paylaşıldığını, ne kadar süreyle saklandığını ve izinlerini nasıl yönetebileceğini öğren.',
      illustration: 'İmleçle mandalları açılan bahçe kapısı',
      sections: [
        [
          'scope',
          'Bu bildirim kimi kapsar?',
          'Chaput LinkUp’ı Göktigin Bilişim Teknoloji Limited Şirketi sunar. Chaput tarafındaki kişisel veriler için veri sorumlusu Göktigin’dir. Bu bildirim, Chaput Gizlilik Politikası’nı tamamlar ve ChatGPT bağlantısına özgü işlemleri açıklar.',
        ],
        [
          'data',
          'Hangi bilgileri alıyoruz?',
          'ChatGPT, isteğini yerine getirmek için arama ifadelerini, şehir ve bütçe gibi filtreleri, seçtiğin ilan kodunu veya taslak alanlarını ilgili araca iletir. LinkUp’ın çalışması için tüm sohbet geçmişine erişim gerekmez. İlan metnine telefon numarası, açık adres veya başka kişilerin özel bilgilerini ekleme.',
          'Hesap bağlantısında Chaput e-posta adresini ve tek kullanımlık kodunu doğrular. Oturum kimliği, izinler, IP adresi ve istek zamanı gibi teknik bilgiler bağlantıyı korumak, istek sayısını sınırlamak ve kötüye kullanımı önlemek için işlenir.',
        ],
        [
          'sharing',
          'Kimler hangi bilgileri görebilir?',
          'Chaput, araç sonuçlarını ChatGPT’yi işleten OpenAI’a iletir. Sonuçlar arama eşleşmelerini ve izinlerine göre hesap durumunu, ilanlarını veya ilanlarına gelen görünür başvuruların kullanıcı adlarını, tarihlerini ve durumlarını içerebilir. LinkUp özel mesaj içeriklerini, doğum tarihini veya doğrulama kodunu ChatGPT’ye göndermez.',
          'Onayladığın ilanı seçtiğin kitle görebilir. Herkese açık ilanlar internette de görünebilir. Barındırma ve e-posta sağlayıcıları hizmeti yürütmek için gerekli verileri işleyebilir. Kanunen gerektiğinde veriler yetkili mercilere iletilebilir. Hizmet sağlayıcıları yurt dışında bulunabilir.',
        ],
        [
          'retention',
          'Bilgiler ne kadar süre kalır?',
          'Giriş adımı 10 dakika, tek kullanımlık yetkilendirme kodu 2 dakika, erişim anahtarı 1 saat geçerlidir. Hesap bağlamadan hazırladığın taslak Chaput’a ilan olarak kaydedilmez.',
          'Onaya sunduğun değişiklik 10 dakika geçerlidir. İşlem tamamlanınca önizleme içeriği temizlenir. Aynı isteğin tekrarlanmasını önleyen işlem kaydı 24 saat geçerlidir. Süresi biten kayıtlar sonraki işlemlerde gruplar hâlinde temizlenir. Geçerlilik süresi, fiziksel silme anından farklı olabilir.',
          'İlanlar, hesap ve destek kayıtları Chaput Gizlilik Politikası’ndaki amaçlar için gerekli olduğu sürece saklanır. Güvenlik incelemeleri, uyuşmazlıklar ve yasal yükümlülükler daha uzun saklama gerektirebilir.',
        ],
        [
          'control',
          'İzinler ve veri talepleri',
          'ChatGPT’de Ayarlar → Eklentiler üzerinden bağlantıyı kesebilirsin. Daha önce oluşturduğun ilanları Chaput’ta, sohbet geçmişini ve veri tercihlerini ChatGPT’de ayrıca yönetebilirsin. OpenAI’ın kendi veri işlemleri için OpenAI Gizlilik Politikası geçerlidir.',
          'Erişim, düzeltme, silme veya itiraz taleplerin için aşağıdaki iletişim adresini kullan. Türkiye’deki hakların ve başvuru yolların için Chaput KVKK Aydınlatma Metni’ne bak.',
        ],
      ],
    },
    en: {
      nav: 'Privacy',
      title: 'Chaput LinkUp privacy notice',
      heading: ['Privacy', 'notice'],
      description:
        'Learn what Chaput LinkUp shares with ChatGPT, how long records are kept and how to manage access to your account.',
      illustration: 'A garden gate with latches that lift as you move the pointer',
      sections: [
        [
          'scope',
          'Who is responsible?',
          'Göktigin Bilişim Teknoloji Limited Şirketi provides Chaput LinkUp and is the controller for personal data processed by Chaput. This notice supplements the Chaput Privacy Policy and explains how the ChatGPT connection works.',
        ],
        [
          'data',
          'What do we receive?',
          'ChatGPT sends the tool the details needed for your request, such as search terms, city and budget filters, a listing code or draft fields. LinkUp does not require access to your full chat history. Keep phone numbers, exact addresses and other people’s private details out of listings.',
          'When you connect, Chaput verifies your email address and one-time code. We process technical information such as session identifiers, permissions, IP address and request time to secure the connection, limit requests and prevent abuse.',
        ],
        [
          'sharing',
          'Who can see your information?',
          'Chaput returns tool results to OpenAI, the provider of ChatGPT. These can include search matches and, with permission, account status, your listings and the usernames, dates and statuses of visible applications to them. LinkUp does not send your private messages, date of birth or verification code to ChatGPT.',
          'People in your chosen audience may see the listing you approve. Public listings may also appear on the web. Hosting and email providers may process information needed to run the service. We may share information with authorities when required by law. Service providers may process data in other countries.',
        ],
        [
          'retention',
          'How long do records stay?',
          'The sign-in step lasts 10 minutes, a single-use authorization code lasts 2 minutes and access lasts 1 hour. A draft prepared without connecting an account is not saved as a Chaput listing.',
          'A proposed change is valid for 10 minutes. Once completed, its preview content is cleared. A record that prevents duplicate submissions remains valid for 24 hours. Expired records are cleaned up in batches during later operations. Expiry and physical deletion can occur at different times.',
          'We keep listings, account and support records as long as needed for the purposes in the Chaput Privacy Policy. Security reviews, disputes and legal obligations may require longer retention.',
        ],
        [
          'control',
          'Permissions and data requests',
          'Disconnect in ChatGPT under Settings → Plugins. Manage earlier listings in Chaput and chat history and data preferences separately in ChatGPT. OpenAI’s Privacy Policy covers its own handling of data.',
          'For access, correction, deletion or objection requests, use the contact address below. See the Chaput KVKK notice for rights and application procedures in Türkiye.',
        ],
      ],
    },
  },
  terms: {
    path: 'chatgpt-legal/terms',
    figure: 'recipebox',
    tr: {
      nav: 'Koşullar',
      title: 'Chaput LinkUp kullanım koşulları',
      heading: ['Kullanım', 'koşulları'],
      description:
        'ChatGPT’de ilan ararken, kendi ilanlarını yönetirken ve başvuruları incelerken geçerli olan Chaput kuralları.',
      illustration: 'Ayraçları hareket eden açık bir kart kutusu',
      sections: [
        [
          'access',
          'Yaş ve üyelik',
          'Chaput LinkUp, Göktigin Bilişim Teknoloji Limited Şirketi tarafından sunulur. Bu koşullar Chaput Kullanıcı Sözleşmesi’ni tamamlar. Chaput’u kullanmak için en az 15 yaşında olmalısın. Yaşadığın yerde daha yüksek bir asgari yaş geçerliyse o sınıra uymalısın.',
          'Herkese açık ilanları arayabilir ve hesap bağlamadan taslak hazırlayabilirsin. Yalnızca kendi hesabını bağla. Üyelik kuralları ve izinler geçerliliğini korur. Onay gereken erkek hesapları için üç kadın üyenin onayı gerekir.',
        ],
        [
          'approval',
          'Yayımlamadan önce',
          'Başlığı, açıklamayı, konumu, fiyatı, son günü ve hedef kitleyi kartta kontrol et. Yapay zekâ isteğini yanlış yorumlayabilir. Yalnızca yapmak istediğin işlemi onayla. Yayımlama, düzenleme ve kapatma için ilgili karttaki düğmeyi kullan.',
          'Bir ilanı kapatmak yeni başvuruları durdurur ve başvuru sohbetlerini gizler. Hesap bağlantısını kesmek daha önce onayladığın değişiklikleri geri almaz.',
        ],
        [
          'content',
          'İlan ve başvuru kuralları',
          'Paylaştığın bilgiler doğru olmalı ve bunları yayımlama hakkına sahip olmalısın. Yanıltıcı, ayrımcı, taciz içeren veya yasa dışı ilanlar verme. Başkalarının iletişim bilgilerini, özel verilerini veya izinsiz içeriklerini paylaşma.',
          'Başvuran bilgilerini yalnızca kendi ilanına gelen başvuruları değerlendirmek için kullan. Verileri toplu olarak çekme, başka amaçlarla dağıtma veya erişim sınırlarını aşmaya çalışma. İhlaller içeriğin kaldırılmasına veya erişimin kısıtlanmasına yol açabilir.',
        ],
        [
          'safety',
          'Başvuru ve güvenlik',
          'Başvuru ve mesajlaşma Chaput mobil uygulamasında yapılır. İlanlar kullanıcılar tarafından hazırlanır. Bir ilanın görünmesi, doğruluğunun veya uygunluğunun garanti edildiği anlamına gelmez. Buluşma öncesi ayrıntıları kontrol et. Para, giriş kodu veya kimlik belgesi isteyen şüpheli ilanları Chaput’ta bildir.',
        ],
        [
          'changes',
          'Erişim ve destek',
          'Bir ilan kaldırılabilir, kapanabilir veya süresi dolabilir. Bağlantı, bakım veya izin değişiklikleri bazı işlemleri etkileyebilir. Bir işlem yarıda kalırsa yeniden yayımlamadan önce kendi ilanlarını kontrol et. Sorun sürerse aşağıdaki adresten bize ulaşabilirsin.',
        ],
      ],
    },
    en: {
      nav: 'Terms',
      title: 'Chaput LinkUp terms of use',
      heading: ['Terms', 'of use'],
      description:
        'The Chaput rules that apply when you search, manage your listings or review applications in ChatGPT.',
      illustration: 'An open card box with moving dividers',
      sections: [
        [
          'access',
          'Age and membership',
          'Göktigin Bilişim Teknoloji Limited Şirketi provides Chaput LinkUp. These terms supplement the Chaput Terms of Use. You must be at least 15 to use Chaput. If the minimum age where you live is higher, you must meet that requirement.',
          'You can search public listings and draft one without connecting an account. Only connect your own account. Membership rules and permissions still apply. Men whose accounts require approval need approval from three women members.',
        ],
        [
          'approval',
          'Before you publish',
          'Check the title, description, location, price, closing date and audience on the card. AI can misunderstand a request. Confirm only the action you intend. Use the button on the relevant card to publish, edit or close a listing.',
          'Closing a listing stops new applications and hides application chats. Disconnecting your account does not undo changes you previously confirmed.',
        ],
        [
          'content',
          'Listings and applicants',
          'Provide accurate information and only publish content you have the right to share. Do not post deceptive, discriminatory, harassing or illegal listings. Keep other people’s contact details, private data and unauthorized content out of your listing.',
          'Only use applicant information to assess applications to your own listings. Do not collect it in bulk, redistribute it for other purposes or bypass access limits. Violations may lead to content removal or restricted access.',
        ],
        [
          'safety',
          'Applying and staying safe',
          'Apply and message people in the Chaput mobile app. Users create the listings. A listing appearing in search does not guarantee its accuracy or suitability. Check the details before meeting. Report suspicious requests for money, login codes or identity documents in Chaput.',
        ],
        [
          'changes',
          'Availability and support',
          'Listings can be removed, closed or expire. Connectivity, maintenance or changes in permissions can affect actions. If a request is interrupted, check your listings before trying to publish again. Contact us below if you still need help.',
        ],
      ],
    },
  },
};

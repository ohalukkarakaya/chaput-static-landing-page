// New content for the women-led positioning (2026-11-30).
// Old pages and their text stay as they are because Google already indexed them.
// `additions` are appended to existing pages; `newPages` get their own URLs.
// Spelling: the app's object is always "chaput". "çaput" only appears where the
// Anatolian cloth tradition itself is described.

export const additions = {
  'what-is-chaput': {
    en: {
      sections: [
        ['A women-led community', ['New male members join Chaput only after three female users approve their profile. Women add their photos and start right away. Each woman can approve a candidate once, and profiles waiting for approval do not appear in search or suggestions.', 'If three approvals do not arrive within two months, the account and its photos are deleted.']],
        ['Named after the wish tree', ['In Anatolia people tie strips of cloth, called çaput, to wish trees. Chaput takes its name from that custom. Every profile is a 3D tree, and the chaputs your friends tie to it are one-line notes that can grow into a story when you answer.']],
      ],
      faq: [
        ['How do men join Chaput?', 'New male accounts add their photos and wait until three female users approve them. Without three approvals in two months, the account is deleted.'],
      ],
    },
    tr: {
      sections: [
        ['Kadınların yön verdiği bir topluluk', ['Yeni erkek üyeler Chaput’a ancak üç kadın kullanıcı profillerine onay verdikten sonra katılır. Kadınlar fotoğraflarını ekleyip hemen başlar. Her kadın bir adaya bir kez onay verebilir ve onay bekleyen profiller aramada ya da önerilerde görünmez.', 'İki ay içinde üç onay gelmezse hesap ve fotoğrafları silinir.']],
        ['Adını dilek ağacından alıyor', ['Anadolu’da insanlar dilek ağaçlarına çaput denen bez parçaları bağlar. Chaput adını bu gelenekten alıyor. Uygulamada her profil üç boyutlu bir ağaç. Arkadaşlarının bu ağaca bağladığı chaputlar tek cümlelik notlardır ve sen yanıt verdiğinde bir hikâyeye dönüşebilir.']],
      ],
      faq: [
        ['Erkekler Chaput’a nasıl katılıyor?', 'Yeni erkek hesaplar fotoğraflarını ekler ve üç kadın kullanıcının onayını bekler. İki ay içinde üç onay gelmezse hesap silinir.'],
      ],
    },
  },
  'how-chaput-works': {
    en: {
      sections: [
        ['Admission for new men', ['Before a new male account can use Chaput, three female users have to approve it. He adds a clear profile photo and a few gallery photos first. He can share an invite link with a woman he knows so she can review his profile first. After the third approval he receives a shareable admission certificate.']],
        ['Your tree and two games', ['You can change your tree model and the colours of its leaves, trunk and background in Settings > Preferences once you follow people and have an open chaput on your tree. Chaput also has two games: Rock Paper Scissors challenges and Code Hunt, where you try to guess a profile’s 4-digit code that resets every Monday.']],
      ],
      faq: [
        ['Do women need approval to join?', 'No. Women add a profile photo and at least one gallery photo, then start right away.'],
      ],
    },
    tr: {
      sections: [
        ['Yeni erkek üyeler için kabul', ['Yeni bir erkek hesabın Chaput’u kullanabilmesi için üç kadın kullanıcının onay vermesi gerekir. Önce yüzünün net göründüğü bir profil fotoğrafı ve birkaç galeri fotoğrafı ekler. Tanıdığı bir kadına davet bağlantısını gönderirse profilini ilk o değerlendirebilir. Üçüncü onaydan sonra paylaşabileceği bir kabul sertifikası alır.']],
        ['Ağacın ve iki oyun', ['İnsanları takip etmeye başladığında ve ağacında açık bir chaput olduğunda, Ayarlar > Tercihler’den ağaç modelini, yaprak, gövde ve arka plan rengini değiştirebilirsin. Chaput’ta iki de oyun var: birine meydan okuduğun Taş Kağıt Makas ve her pazartesi yenilenen 4 haneli kodları tahmin ettiğin Kod Avı.']],
      ],
      faq: [
        ['Kadınlar katılmak için onay bekliyor mu?', 'Hayır. Kadınlar bir profil fotoğrafı ve en az bir galeri fotoğrafı ekleyip hemen başlar.'],
      ],
    },
  },
  'privacy-and-safety': {
    en: {
      sections: [
        ['Women decide who comes in', ['New male accounts need approval from three female users before they can join. Only women’s accounts see the approval list, each woman can approve a candidate once, and pending profiles stay out of search and suggestions. Photos submitted for review cannot be changed until the decision is made.']],
      ],
      faq: [],
    },
    tr: {
      sections: [
        ['Kimin gireceğine kadınlar karar verir', ['Yeni erkek hesapların katılabilmesi için üç kadın kullanıcının onayı gerekir. Onay listesini yalnızca kadın hesaplar görür, her kadın bir adaya bir kez onay verebilir ve onay bekleyen profiller aramada ya da önerilerde görünmez. Değerlendirmeye gönderilen fotoğraflar karar verilene kadar değiştirilemez.']],
      ],
      faq: [],
    },
  },
};

export const newPages = [
  {
    slug: 'women-led-social-network', kind: 'product', image: 2,
    en: {
      title: 'Women-Led Social Network: Men Join With Three Approvals',
      description: 'On Chaput, new male members join only after three female users approve them. See how admission works, what women see and what happens after two months.',
      eyebrow: 'Admission', h1: 'A social network where women decide who joins',
      answer: 'Chaput is a women-led social network. Women join right away, and new male members get in only after three female users approve their profile.',
      sections: [
        ['How admission works', ['A new male account adds a profile photo where his face is clear and up to four gallery photos. His profile then appears on the approval list that only women’s accounts can see. When three female users approve him, the account opens and he receives a welcome screen and a shareable admission certificate.', 'Each woman can approve a candidate once. Closing the review sheet does not count as a vote, so a woman can come back to a profile later.']],
        ['Speeding it up with an invite', ['A candidate can share an invite link with a woman he knows. When she joins Chaput, his profile is the first one she can review. On Android the link survives the install; on iPhone she taps the same link again after installing.']],
        ['What happens if approvals don’t come', ['If three approvals do not arrive within two months, the account and its photos are deleted. He can sign up again later. Profiles waiting for approval do not appear in search or suggestions, and their photos cannot be changed until the decision.']],
        ['Why we built it this way', ['We wanted a social network where women feel at ease from the first day, and we think they are the best judges of who should come in. Older accounts that joined before this system are not affected.']],
      ],
      faq: [
        ['Do women need approval?', 'No. Women add a profile photo and at least one gallery photo, then start right away.'],
        ['How many approvals does a man need?', 'Three approvals from three different women.'],
        ['Is Chaput a dating app?', 'No. Chaput is a social network for making friends and getting to know people through the stories on their trees. It does not promise matches or relationships.'],
      ],
    },
    tr: {
      title: 'Kadınların Yön Verdiği Sosyal Ağ: Üç Onayla Katılım',
      description: 'Chaput’ta yeni erkek üyeler üç kadın kullanıcının onayıyla katılır. Kabulün nasıl işlediğini, kadınların ne gördüğünü ve iki ay sonunda ne olduğunu öğren.',
      eyebrow: 'Kabul', h1: 'Kimin katılacağına kadınların karar verdiği sosyal ağ',
      answer: 'Chaput kadınların yön verdiği bir sosyal ağ. Kadınlar hemen başlar, yeni erkek üyeler ise üç kadın kullanıcı profillerine onay verdiğinde içeri girer.',
      sections: [
        ['Kabul nasıl işliyor?', ['Yeni bir erkek hesap önce yüzünün net göründüğü bir profil fotoğrafı ve en fazla dört galeri fotoğrafı ekler. Ardından profili, yalnızca kadın hesapların gördüğü onay listesine düşer. Üç kadın onay verdiğinde hesap açılır; kişiyi bir karşılama ekranı ve paylaşabileceği bir kabul sertifikası bekler.', 'Her kadın bir adaya bir kez onay verebilir. Değerlendirme ekranını kapatmak oy sayılmaz, yani bir profile daha sonra dönüp onay verilebilir.']],
        ['Davetle hızlandırmak', ['Aday, tanıdığı bir kadına davet bağlantısını gönderebilir. Bu kişi Chaput’a katıldığında ilk değerlendirebileceği profil onunki olur. Android’de bağlantı kurulumdan sonra da hatırlanır; iPhone’da kurulumdan sonra aynı bağlantıya bir kez daha dokunmak gerekir.']],
        ['Onay gelmezse ne olur?', ['İki ay içinde üç onay gelmezse hesap ve fotoğrafları silinir. Daha sonra yeniden kaydolmak mümkün. Onay bekleyen profiller aramada ya da önerilerde görünmez ve karar verilene kadar fotoğrafları değiştirilemez.']],
        ['Neden böyle yaptık?', ['Kadınların ilk günden rahat hissettiği bir sosyal ağ istedik. Kimin içeri gireceğine de en iyi onların karar vereceğini düşünüyoruz. Bu sistemden önce katılmış eski hesaplar etkilenmez.']],
      ],
      faq: [
        ['Kadınlar onay bekliyor mu?', 'Hayır. Kadınlar bir profil fotoğrafı ve en az bir galeri fotoğrafı ekleyip hemen başlar.'],
        ['Bir erkeğin kaç onaya ihtiyacı var?', 'Üç farklı kadından üç onaya.'],
        ['Chaput bir flört uygulaması mı?', 'Hayır. Chaput arkadaş edinmek ve insanları ağaçlarındaki hikâyelerden tanımak için var. Eşleşme ya da ilişki vaat etmez.'],
      ],
    },
  },
  {
    slug: 'wish-tree-chaput-tradition', kind: 'guide', image: 1, published: '2026-11-30',
    en: {
      title: 'The Wish Tree and the Çaput Tradition Behind Chaput',
      description: 'Why Anatolian people tie strips of cloth to wish trees, where the custom comes from, and how Chaput turned it into a social network.',
      eyebrow: 'Culture', h1: 'The wish tree and the çaput tradition',
      answer: 'A çaput is a strip of cloth that people in Anatolia tie to a wish tree while making a wish. The custom goes back to old Turkic beliefs in Central Asia, and Chaput takes its name from it.',
      sections: [
        ['What a wish tree is', ['Across Anatolia you can find trees near shrines, springs and old graves with branches covered in coloured cloth. People tie a çaput to a branch, make a wish and leave it there. Many of these trees are old and some have been visited for generations.']],
        ['Where the custom comes from', ['Researchers connect the practice to the tree cult of early Turkic belief in Central Asia, where trees were seen as a link between the earth and the sky. The custom travelled west with Turkic peoples and mixed with local traditions in Anatolia and the Balkans.']],
        ['How Chaput uses the idea', ['On Chaput every profile is a 3D tree. Instead of a wish, you tie a chaput: a one-line note such as a question or a compliment, on a friend’s tree. If they answer, it becomes a story on that branch.']],
      ],
      faq: [
        ['What does çaput mean?', 'In Turkish, çaput is a piece of cloth or rag. In the wish-tree custom it is the strip of fabric tied to a branch.'],
        ['Is the custom still practised?', 'Yes. Wish trees with cloth strips are still common in many parts of Anatolia.'],
        ['Why is the app called Chaput?', 'Because each note you leave on someone’s tree works like a çaput on a wish tree.'],
      ],
    },
    tr: {
      title: 'Dilek Ağacı ve Çaput Bağlama Geleneği',
      description: 'Anadolu’da insanlar dilek ağaçlarına neden çaput bağlar, bu gelenek nereden gelir ve Chaput onu nasıl bir sosyal ağa dönüştürdü?',
      eyebrow: 'Kültür', h1: 'Dilek ağacı ve çaput bağlama geleneği',
      answer: 'Çaput, Anadolu’da dilek tutarken dilek ağacının dalına bağlanan bez parçasıdır. Gelenek Orta Asya’daki eski Türk inançlarına dayanır ve Chaput adını buradan alır.',
      sections: [
        ['Dilek ağacı nedir?', ['Anadolu’nun birçok yerinde türbelerin, pınarların ya da eski mezarların yanında dalları rengârenk bezlerle dolu ağaçlar görürsün. İnsanlar bir dilek tutar, dala bir çaput bağlar ve oradan ayrılır. Bu ağaçların bir kısmı çok yaşlıdır ve kuşaklardır ziyaret edilir.']],
        ['Gelenek nereden geliyor?', ['Araştırmacılar bu geleneği, Orta Asya’daki eski Türk inancında ağaca duyulan saygıya bağlar. O inanışta ağaç yerle göğü birbirine bağlayan bir varlık olarak görülürdü. Gelenek Türk boylarıyla birlikte batıya taşındı ve Anadolu’da, Balkanlar’da yerel inançlarla karıştı.']],
        ['Chaput bu fikri nasıl kullanıyor?', ['Chaput’ta her profil üç boyutlu bir ağaç. Dilek yerine bir arkadaşının ağacına chaput bağlarsın: bir soru, bir iltifat ya da aklından geçen tek bir cümle. Arkadaşın yanıt verirse o dalda bir hikâye başlar.']],
      ],
      faq: [
        ['Çaput ne demek?', 'Çaput, Türkçede bez parçası ya da paçavra anlamına gelir. Dilek ağacı geleneğinde dala bağlanan kumaş şeridin adıdır.'],
        ['Bu gelenek hâlâ yaşıyor mu?', 'Evet. Anadolu’nun birçok yerinde dalları bezlerle dolu dilek ağaçları hâlâ var.'],
        ['Uygulamanın adı neden Chaput?', 'Çünkü birinin ağacına bıraktığın her not, dilek ağacına bağlanan bir çaput gibi.'],
      ],
    },
  },
  {
    slug: 'chaput-games', kind: 'product', image: 4,
    en: {
      title: 'Chaput Games: Rock Paper Scissors and Code Hunt',
      description: 'Chaput has two built-in games. Challenge friends to Rock Paper Scissors or hunt their 4-digit code in Code Hunt, which resets every Monday.',
      eyebrow: 'Games', h1: 'Games on Chaput',
      answer: 'Chaput has two games: Rock Paper Scissors, where you challenge another member, and Code Hunt, where you try to guess a profile’s secret 4-digit code.',
      sections: [
        ['Rock Paper Scissors', ['Challenge someone and you both choose a move. The result shows up for both of you, and one tap starts a rematch. It is a light way to say hello before you tie your first chaput to someone’s tree.']],
        ['Code Hunt', ['Every profile has a secret 4-digit code that resets every Monday. While a person is offline, different digits of their code appear during the day. Keep track of them, complete the code and make your guess.', 'A correct guess hunts that person, and you can leave a hunter’s message that stays on their profile until they rejoin the game. A wrong guess means you are the one who gets hunted. When the target comes online, their code is protected again.']],
      ],
      faq: [
        ['When does my Code Hunt code change?', 'Every Monday.'],
        ['What happens if I guess wrong in Code Hunt?', 'You get hunted and can’t guess again until you are back in the game.'],
        ['Are the games free?', 'The games are part of the app. Check the App Store or Google Play listing for current in-app purchases.'],
      ],
    },
    tr: {
      title: 'Chaput Oyunları: Taş Kağıt Makas ve Kod Avı',
      description: 'Chaput’ta iki oyun var. Arkadaşlarına Taş Kağıt Makas ile meydan oku ya da Kod Avı’nda her pazartesi yenilenen 4 haneli kodlarını avla.',
      eyebrow: 'Oyunlar', h1: 'Chaput’taki oyunlar',
      answer: 'Chaput’ta iki oyun var: birine meydan okuduğun Taş Kağıt Makas ve bir profilin gizli 4 haneli kodunu tahmin etmeye çalıştığın Kod Avı.',
      sections: [
        ['Taş Kağıt Makas', ['Birine meydan okursun, ikiniz de hamlenizi seçersiniz. Sonuç ikinizin ekranında görünür ve tek dokunuşla rövanş başlar. Birinin ağacına ilk chaputu bağlamadan önce selam vermenin kolay bir yolu.']],
        ['Kod Avı', ['Her profilin her pazartesi yenilenen 4 haneli gizli bir kodu var. Kişi çevrimdışıyken gün içinde kodun farklı basamakları görünür. Basamakları takip edip kodu tamamlarsın ve tahminini yaparsın.', 'Doğru tahmin edersen o kişiyi avlarsın ve oyuna dönene kadar profilinde kalacak bir avcı mesajı bırakabilirsin. Yanlış tahmin edersen avlanan sen olursun. Hedef çevrimiçi olduğunda kodu yeniden koruma altına girer.']],
      ],
      faq: [
        ['Kod Avı kodum ne zaman değişir?', 'Her pazartesi.'],
        ['Kod Avı’nda yanlış tahmin edersem ne olur?', 'Avlanırsın ve oyuna dönene kadar yeni tahmin yapamazsın.'],
        ['Oyunlar ücretsiz mi?', 'Oyunlar uygulamanın bir parçası. Güncel uygulama içi satın alımlar için App Store ya da Google Play sayfasına bak.'],
      ],
    },
  },
  {
    slug: 'profile-tree-customization', kind: 'product', image: 3,
    en: {
      title: 'Customize Your 3D Profile Tree on Chaput',
      description: 'Pick one of six 3D tree models and change the leaf, trunk and background colours of your Chaput profile tree. Here is how and when it unlocks.',
      eyebrow: 'Profile tree', h1: 'Make your profile tree your own',
      answer: 'Every Chaput profile is a 3D tree. You can choose one of six tree models and set the leaf, trunk and background colours separately.',
      sections: [
        ['What you can change', ['There are six tree models. In the editor you go through four steps: tree, background, leaves and trunk. Nothing is saved until you confirm at the end, and leaving the editor cancels the draft.', 'When you save, the new colours apply to your tree and to every chaput tied to it at the same time.']],
        ['When it unlocks', ['The editor lives in Settings > Preferences. It opens once you follow people and have an open chaput on your tree. Chaputs that are still waiting for an answer or sitting in the archive do not count.']],
      ],
      faq: [
        ['How many trees are there?', 'Six tree models, each with its own default background colour.'],
        ['Does changing colours affect other people’s trees?', 'No. Only your tree and the chaputs on it change.'],
        ['Can I go back to the original look?', 'Yes. Open the editor again and choose the colours you want.'],
      ],
    },
    tr: {
      title: 'Chaput’ta 3D Profil Ağacını Kişiselleştir',
      description: 'Altı 3D ağaç modelinden birini seç, Chaput profil ağacının yaprak, gövde ve arka plan rengini değiştir. Nasıl yapılır ve ne zaman açılır?',
      eyebrow: 'Profil ağacı', h1: 'Profil ağacını kendine göre ayarla',
      answer: 'Chaput’ta her profil üç boyutlu bir ağaç. Altı ağaç modelinden birini seçebilir, yaprak, gövde ve arka plan rengini ayrı ayrı belirleyebilirsin.',
      sections: [
        ['Neleri değiştirebilirsin?', ['Altı ağaç modeli var. Düzenleyicide dört adımdan geçersin: ağaç, arka plan, yapraklar ve gövde. Sondaki onaya kadar hiçbir şey kaydedilmez; düzenleyiciden çıkarsan taslak iptal olur.', 'Kaydettiğinde yeni renkler hem ağacına hem de ağacına bağlı bütün chaputlara aynı anda uygulanır.']],
        ['Ne zaman açılır?', ['Düzenleyici Ayarlar > Tercihler’de. İnsanları takip etmeye başladığında ve ağacında açık bir chaput olduğunda açılır. Yanıt bekleyen ya da arşivdeki chaputlar sayılmaz.']],
      ],
      faq: [
        ['Kaç ağaç var?', 'Altı ağaç modeli var ve her birinin kendi varsayılan arka plan rengi bulunuyor.'],
        ['Renkleri değiştirmek başkalarının ağacını etkiler mi?', 'Hayır. Yalnızca senin ağacın ve üzerindeki chaputlar değişir.'],
        ['Eski görünüme dönebilir miyim?', 'Evet. Düzenleyiciyi yeniden açıp istediğin renkleri seçebilirsin.'],
      ],
    },
  },
  {
    slug: 'make-new-friends-app', kind: 'product', image: 2,
    en: {
      title: 'An App to Make New Friends: How Chaput Works for Friendship',
      description: 'Looking for a friendship app? On Chaput you get to know people through the stories on their 3D trees, tie a one-line chaput and see if a friendship starts.',
      eyebrow: 'Friendship', h1: 'Making new friends on Chaput',
      answer: 'Chaput is a social network for making friends. You find people, read the stories on their 3D trees and tie a one-line chaput to start.',
      sections: [
        ['Finding people', ['You can search by name or username and browse suggested people. Profiles are private by default, so you may need to wait for a follow request to be accepted before you can tie a chaput.']],
        ['Starting with one line', ['A chaput is a single sentence you tie to someone’s tree. You can’t send a second one until they answer, which keeps things calm for both sides. If they answer within 24 hours, the chaput becomes a story on that branch. If not, it moves to the archive.']],
        ['More than a first line', ['Stories on a tree show how someone thinks and what makes them laugh, which is often more useful than a profile photo. When you want something lighter, challenge them to Rock Paper Scissors or try to hunt their code in Code Hunt.']],
      ],
      faq: [
        ['Is Chaput a dating app?', 'No. It is a social network for making friends and does not promise matches or relationships.'],
        ['Who can join?', 'People aged 15 and older, or older where local law requires. New male members join after three female users approve them.'],
        ['Is it on iPhone and Android?', 'Yes, on the App Store and Google Play.'],
      ],
    },
    tr: {
      title: 'Arkadaş Bulma Uygulaması: Chaput’ta Yeni Arkadaşlar Edin',
      description: 'Arkadaş bulma uygulaması mı arıyorsun? Chaput’ta insanları 3D ağaçlarındaki hikâyelerden tanır, tek cümlelik bir chaput bağlayıp arkadaşlığı başlatırsın.',
      eyebrow: 'Arkadaşlık', h1: 'Chaput’ta yeni arkadaşlar edinmek',
      answer: 'Chaput arkadaş edinmek için bir sosyal ağ. İnsanları bulur, 3D ağaçlarındaki hikâyeleri okur ve tek cümlelik bir chaput bağlayarak başlarsın.',
      sections: [
        ['İnsanları bulmak', ['İsme ya da kullanıcı adına göre arama yapabilir, önerilen kişilere göz atabilirsin. Profiller varsayılan olarak gizli olduğu için chaput bağlamadan önce takip isteğinin kabul edilmesini beklemen gerekebilir.']],
        ['Tek cümleyle başlamak', ['Chaput, birinin ağacına bağladığın tek bir cümle. Karşı taraf yanıt verene kadar ikincisini gönderemezsin, bu da iki taraf için de işleri sakin tutar. 24 saat içinde yanıt gelirse chaput o dalda bir hikâyeye dönüşür, gelmezse arşive düşer.']],
        ['İlk cümleden fazlası', ['Bir ağaçtaki hikâyeler, birinin nasıl düşündüğünü ve neye güldüğünü profil fotoğrafından daha iyi anlatır. Daha hafif bir şey istersen Taş Kağıt Makas ile meydan okuyabilir ya da Kod Avı’nda kodunu avlamayı deneyebilirsin.']],
      ],
      faq: [
        ['Chaput bir flört uygulaması mı?', 'Hayır. Chaput arkadaş edinmek için bir sosyal ağ; eşleşme ya da ilişki vaat etmez.'],
        ['Kimler katılabilir?', '15 yaş ve üzeri herkes; yerel hukuk daha yüksek bir yaş istiyorsa o sınır geçerli. Yeni erkek üyeler üç kadın kullanıcının onayıyla katılır.'],
        ['iPhone ve Android’de var mı?', 'Evet, App Store’da ve Google Play’de.'],
      ],
    },
  },
];

export const newRelated = {
  'women-led-social-network': ['what-is-chaput', 'privacy-and-safety', 'make-new-friends-app'],
  'wish-tree-chaput-tradition': ['what-is-chaput', 'profile-tree-customization', 'women-led-social-network'],
  'chaput-games': ['make-new-friends-app', 'how-chaput-works', 'profile-tree-customization'],
  'profile-tree-customization': ['wish-tree-chaput-tradition', 'how-chaput-works', 'chaput-games'],
  'make-new-friends-app': ['women-led-social-network', 'chaput-games', 'how-chaput-works'],
  'what-is-chaput': ['women-led-social-network', 'wish-tree-chaput-tradition', 'how-chaput-works'],
  'how-chaput-works': ['women-led-social-network', 'profile-tree-customization', 'chaput-games'],
};

# Chaput product fact sheet (code as of 2026-12-19)
Paths: APP=chaput/, API=chaput_api/, LEGAL= (all under alukkarakaya/Desktop/dosyalar/projeler/01_2026/). Marked "unknown" = not determinable from code.

## 1. Sign-up / login
- Passwordless: email + 6-digit OTP, valid 10 min, max 5 attempts. Sign-up body: email, device_id, full_name, username, gender (M/F only), birth_date, optional referral_code (inviter user id) (API :~70-85; ;  for 10 MIN).
- Disposable email domains blocked ; ; admin blacklist of email/username/full name (migration 061 user_blacklist).
- Sessions: JWT access 300s, refresh token 30 days  jwt; . Device id stored (upsertDevice/device_users). Rate limit: signup 3/hour, login 5/15min.
- Profile: bio (150 chars, mig 008), birth_date, social links (instagram, x, tiktok...; mig 010), profile photo + gallery up to 4 photos (AdmissionService, ProfileGalleryRepository), avatar default by gender, city preference (mig 077).
- NO camera, NO GPS location, NO contacts, NO phone number, NO face/selfie verification. Photos come only from gallery (ImageSource.gallery in  etc.). Location = user-chosen city/country from a bundled city list (discovery_cities), not device location.
- Min age: CLIENT enforces 15 (APP ;  "signup.age_restriction_error"). SERVER enforces only 13 (API , `24*365*13` hours). Self-declared birthdate only; no ID check. -> inconsistency 15 vs 13.
- Signup requires ticking 5 documents (terms, privacy, KVKK, explicit consent, community) ; . Docs are web pages chaput.app/legal/{tr|en}/{terms,privacy,kvkk,consent,community}/ (non-TR locales get EN).
- Signup gifts: 2 HIDDEN, 1 SPECIAL, 1 WHISPER chaput credits + 1 user SPECIAL credit :~165-180). Referral: inviter gets task credit via signup_referrals.

## 2. Men gating (women-only-ish admission)
- Gender is self-declared M/F. New MEN start `admission_requires_approval=TRUE` . Flow: PHOTO (profile photo) -> GALLERY (>=1 gallery photo, up to 4) -> PENDING -> APPROVED (mig 074, .
- APPROVED = 3 approvals from verified WOMEN reviewers ("female_reviewer_required", ; vote() :154-205, count==3). Only approvals count; a "reject" vote is stored but does nothing (no rejection state). Admin can force-approve (forceApprove :207; admin route admitPendingUser).
- Pending men expire after 2 calendar months: stage=TIMEOUT, email "application expired" sent, account + photos hard-deleted ; mig 085;  admission.timeout_body).
- While not NONE/APPROVED, men are invisible: excluded from search, recommendations, profiles, threads, notifications, listings (admission_stage IN ('NONE','APPROVED') in , ,  ...).
- Women: PHOTO + GALLERY step too (needs 1 photo + 1 gallery photo) but no approval (finished->NONE). Women's chaput starts are unlimited/free ,175).
- Men can share invite link https://chaput.app/approve/{userId} ("Vouch for me") so a woman friend reviews them first ; . Reviewers see candidate photos (candidates(), 20/page).
- Existing accounts before rollout grandfathered (mig 074/075). Photos of pending men are shown to women reviewers; reviewers who block/are blocked don't see them.

## 3. Core features
- Profile "tree": each profile has a tree (tree_id 1-6 random at signup; tree customization mig 076). Chaput = 1-sentence message left on someone's profile starting a thread; thread states PENDING -> OPEN -> ARCHIVED (mig 048). PENDING expires after 24h (config chaput.pending_hours=24; ;  onboarding.slide3). If no reply -> archived; REVIVE credit reopens (revive()).
- Thread kinds NORMAL / HIDDEN (sender identity visible only to recipient) / SPECIAL ("Super") / HIDDEN_SPECIAL (mig 058; credits consumed . Messages: replies (reply_to_id), likes, GIF messages (mig 081), WHISPER messages (credit; visible only to the two participants, masked for others ,607-613). => "fısıltı/whisper" DOES exist.
- Visibility: a conversation is viewable by users who follow at least one of the two profiles  onboarding.slide2). Profiles can be public/private (profiles.is_public default 0 at signup,  with follow requests (mig 015). Follow, follow requests, block (mig 016), restrict (mig 030), report (mig 021/024/061), view logs (chaput_views), thread read receipts (mig 055), thread share slug (mig 067).
- Free start quota per day: FREE 1, PLUS 5, PRO unlimited, women unlimited . Beyond quota men use NORMAL credit, code-hunt reward or claimed ad reward.
- Mini games: Rock-Paper-Scissors between users (mig 079, features/rps), "Code Hunt" weekly 4-char codes, attacks, deaths, streaks, expiring rewards (mig 084, features/code_hunt). Onboarding tasks (mig 082). Recommended users rotation (mig 073), profile recommendation reminders (080).
- AI: NONE in app/API. No Claude/OpenAI/dream-interpretation ("rüya tabiri") code found in lib/, API src/, admin, cloudflare. Only AI-adjacent thing: chaput_api/linkup/ = MCP server + OAuth so users can search/create/manage listings from ChatGPT (README.md; mig 096/097 linkup_grants, linkup_intents, linkup_refresh_tokens). Data about the user's listings flows to ChatGPT/OpenAI on the user's request; contacts are masked .
- Notifications: FCM push (push_tokens mig 056, locale/badge mig 066) + in-app notifications (mig 057) + email (OTP, admission). Types incl. chaput_started, admission_approval, listing application. Realtime via WebSocket (ChaputSocketHub).
- Deep links/web: iOS associated domains + Android autoVerify for chaput.app/www.chaput.app, schemes app.chaput, com.goktigin.chaput; paths /u/ (profile), /c/ & /post (chaput thread), /profile, /me, /approve/{id}, /ilan... ; Runner.entitlements). /share/metadata API gives OG previews (ShareMetadataController). Landing analytics pixel/redirect (LandingAnalyticsController).
- Feedback: in-app feedback (feedback package) with screenshot, email, device model, OS, app version stored (mig 069 app_feedback_reports).

## 4. Listings (ilan)
- Categories ROOMMATE (modes HAS_PLACE "kiralık oda" / SEEKING "kalacak yer arayan"), RENT_HOME, GAME_SPORT, EVENT (mig 090). Audience WOMEN / MEN / EVERYONE; only same-gender (or admin) can create or view/apply to restricted audience ,656-662,861).
- Status DRAFT/ACTIVE/FOUND/REMOVED (removed_by OWNER/ADMIN). Title 6-90 chars, description 20-1500 (DB 2000), optional price (int, currency) and area; city from city list; end date max 90 days (default), max 5 active, 8 creations/day, 4 photos, 15 applications/day (cfgInt defaults ,674,741,806,1017; prod config has no listings override). Expiry derived from ends_at; expired/found rows kept.
- Apply = opens a separate listing thread (not a chaput; not on tree) between applicant and owner; one application per person per listing; owner gets inbox; first reply -> both follow each other (mig 090/094). Thread closes when listing found/expired/removed . Saved listings private (mig 093). Listing can be shared as card in chaput messages.
- Public web (Cloudflare Worker chaput.app/ilan*, /en/listings etc., 11 languages): shows title, masked description, city, price, preview photos (not full-size), audience label, expiry; owner identity NEVER shown (only badge woman/approved_man/member); contact info masked (email, URL, IBAN, phone, @handle -> "•••", ,445); found listings hidden from lists, shown as "not taking applications"; expired indexable; sitemaps + IndexNow ping (cloudflare/README.md; ListingService pingIndexNow). Women-only/men-only listings ARE publicly visible on web (audience filter only on viewer in app).
- Moderation: report target 'listing' (mig 090), admin removal route POST /admin/listings/{id}/remove , shadow-banned owners hidden, blocked pairs hidden. No automated text/image filter beyond contact masking (public/LinkUp only). No prohibited-content list in code for listings (price field exists but no payment).
- Money: NO payments/deposits through Chaput; price is display-only text field. Contacts exchanged via in-app chat.

## 5. Payments
- RevenueCat (purchases_flutter ^10.1.0, purchases_ui_flutter) over Apple IAP / Google Play Billing (com.android.vending.BILLING). Server webhook + client verify ; . Entitlement id chaput_subscription. Bundle/package com.goktigin.chaput. iOS app id 6777180189.
- Products  billing.products): subscriptions chaput_plus_month (PLUS), chaput_pro_month, chaput_pro_year (PRO); consumable credits chaput_bind_{1,5,20} (NORMAL chaput starts), chaput_hidden_{1,5,20}, chaput_special_{1,5,20}, chaput_whisper_{1,10,30}, chaput_revive_1. Prices NOT in code (store-side) -> unknown.
- Subscription gifts on activation: PLUS = 2 hidden+1 special+10 whisper; PRO = 5 hidden+4 special+30 whisper . PLUS daily free starts 5, PRO unlimited.
- Auto-renew: store-managed; will_renew, canceled_at, refunded_at, revoked_at tracked (mig 064). Refund handling: webhook REFUND/REVOKE/CANCELLATION(CUSTOMER_SUPPORT) marks refunded and revokes ,344-362). No refunds done by Chaput itself; stores handle them. Admin can gift credits/subscription (mig 061 admin_gift_events).
- Restore: /me/purchases/restore; on account deletion a snapshot of plan/credits is stored by email in account_restore_snapshots and re-granted if same email re-registers; NO expiry/cleanup found in code (mig 059; .
- Rewarded ads: API still has ad-reward endpoints (watchAd, networks FAKE/LEVELPLAY, daily cap 4; config chaput.ads_daily_cap=4) but the app has NO ad SDK (no google_mobile_ads/LevelPlay in pubspec/Podfile/gradle; lib/features/ads is empty). Web payments: none.
- Account in subscriptions table: plan FREE/PLUS/PRO.

## 6. Third parties / recipients
- Firebase: core, Analytics (iOS Podfile FirebaseAnalytics 12.10.0; firebase_analytics), Cloud Messaging push (pubspec). No Crashlytics/Sentry/AppsFlyer/Adjust/OneSignal.
- Meta (Facebook) SDK iOS FBSDKCoreKit 18.1 & Android facebook-core 18.3.0; AutoLogAppEvents=true, AdvertiserIDCollection=false ; AndroidManifest). TikTok Business SDK 1.7.0 (iOS+Android) (Podfile:36; . Snap Conversions API server-side : sends install/signup/login/purchase with SHA-256 hashed email, IDFV, IDFA only if ATT authorized, client IP, user agent, extinfo (mig 091; ad_attribution_devices; disabled by default in example config, snap.enabled flag). Apple Search Ads (AdServices token, AppleSearchAdsAttributionController). Android installreferrer + AD_ID permission.
- RevenueCat; Apple App Store / Google Play; ChatGPT/OpenAI (LinkUp, only user-initiated).
- Email: prod SMTP user "resend" (Resend) from no-reply@chaput.app ; example uses GoDaddy smtpout.secureserver.net).
- Cloudflare: Workers for chaput.app/ilan*, share metadata; GitHub Pages hosts landing site (cloudflare/README.md). API at api.chaput.app, admin at admin.chaput.app. IndexNow (Bing/Yandex). Booking-page webview in delete flow (settings.delete_help_*) - provider unknown.
- Uploads stored on API server disk (/uploads/ static route). Hosting provider/country: unknown. DB MariaDB/MySQL. No maps SDK.

## 7. Account deletion
- In-app: Settings -> delete flow with offer for free 10-min help call, mandatory reason 12-500 chars ;  settings.delete_*). DELETE /me/account hard-deletes immediately (no grace) via hardDeleteUser: deletes sessions/tokens, follows, blocks, restrictions, own chaput messages/comments/threads, credits ledger, purchases, subscriptions, push tokens, notifications, reports by/about user, social links, gallery, profile, user ; photo files and listing photos removed from disk; listings cascade. Also "freeze" (hide account, reversible) /me/account/freeze (mig 009).
- RETAINED after deletion: account_deletion_requests (email, username, full name, reason, created_at, gender, account_created_at; mig 065/089; no retention limit in code); account_restore_snapshots (email + plan/credits, indefinite); user_blacklist entries if banned; ad_conversion_events (user_id set NULL); revenuecat_webhook_events/purchases payload tables not cleaned (unknown); app_feedback_reports user_id SET NULL (screenshots kept). Reports are DELETED on account deletion (about or by user).
- Admission-timeout deletion uses same hard delete after email.

## 8. Moderation
- Report reasons: spam, harassment, hate, violence, impersonation, scam, other + optional details <=500 ; . Targets: user, chaput, comment, message, listing. Statuses open/reviewing/resolved/rejected; action NONE/BANNED (mig 061).
- Admin (chaput_admin + /admin API, roles OWNER/STAFF with flags can_review_reports, can_ban_users, can_manage_gifts, can_manage_staff): review/reject report, ban (purges account permanently, blacklists email/username/name, deletes restore snapshot; , shadow ban (user invisible, their content hidden; mig 072), force-approve admission, remove listing, blacklist mgmt, OTP overrides, feedback inbox, deletion survey, gifts  routes).
- No automated word filter/image moderation found, except blacklist of names/emails and contact masking on public listings. No appeals mechanism in code (contact email only). Block + restrict user-level tools.
- Child safety email child-safety@goktigin.com (LEGAL only).

## 9. Permissions
- iOS: photo library read (NSPhotoLibraryUsageDescription) and add (NSPhotoLibraryAddUsageDescription, saves "approval certificate"), ATT (NSUserTrackingUsageDescription; requested after onboarding), push notifications. No camera/mic/location/contacts keys . Android: INTERNET, POST_NOTIFICATIONS, RECEIVE_BOOT_COMPLETED, BILLING, AD_ID (adservices perms removed).

## 10. Languages / company / contacts
- 11 app languages: en, tr, de, fr, sv, nb, da, fi, es, ru, is ; assets/i18n). Legal docs only TR + EN.
- Company (LEGAL, not code): GÖKTİGİN BİLİŞİM TEKNOLOJİ LİMİTED ŞİRKETİ; package com.goktigin.chaput; emails hello@goktigin.com, child-safety@goktigin.com, no-reply@chaput.app (sender).

## 11. Contradictions / gaps in current LEGAL
- Age: legal says 15 ,857,895); client 15, server 13 -> server should be raised to 15 or text clarified.
- Legal never mentions: men's 3-woman approval gate, gender collection, 2-month expiry/deletion, listings (ilan) at all (0 matches), public listing web pages/SEO, listing threads, mini games, Code Hunt, discovery city, ChatGPT LinkUp, Meta/TikTok/Snap/Firebase Analytics SDKs and ATT, Apple Search Ads, Resend/Cloudflare/GitHub Pages, hashed email sent to Snap, account-deletion retention of reason/restore snapshot, referral/invite link, feedback screenshots, photo gallery review by other users.
- Legal lists "Google Mobile Ads"/rewarded ads  privacy 194,258) but app has no ad SDK today (API ad endpoints dormant).
- Legal mentions "fısıltı/whisper" correctly (feature exists) but gender/approval-based visibility of profile photos to reviewers is missing.
- Refunds: legal has only generic "iade" wording; real behavior is store refunds + RevenueCat revoke; no Turkish consumer "cayma hakkı" (digital content) text found; Chaput does not itself refund.
- Legal mentions "account freeze/suspension" generally; code: freeze reversible, delete is immediate and irreversible, snapshots kept for restore (not disclosed).
- Legal in-app locale: non-TR users get EN docs only although app has 11 languages.
- Note: the "rüya tabiri" Claude key the user remembers is NOT in these repos (searched lib/, API src/, admin src, cloudflare for anthropic/claude/openai/dream: only chaput_api/linkup mentions ChatGPT). Admin panel (chaput_admin) was only checked via API routes, not read in depth. Prod config exposes: Resend SMTP; no listings overrides.

## Ek bilgiler (ürün sahibinden ve web sitesinden)
- Belgelerdeki yaş sınırı 15'tir; uygulama 15 yaş altına kayıt izni vermez. 15–17 yaş kullanıcılar reşit değildir; belgeler bunu dikkate almalıdır.
- Web sitesi (chaput.app): rüya tabirleri, burçlar, rehber yazıları ve herkese açık ilan sayfaları içerir. Bu içerikler genel bilgi ve eğlence amaçlıdır; sağlık, hukuk, finans veya psikolojik danışmanlık yerine geçmez. İçeriklerin hazırlanmasında yapay zekâ araçlarından yardım alınmış olabilir, editoryal olarak gözden geçirilir. Uygulamanın içinde yapay zekâ özelliği yoktur.
- Web sitesi üçüncü taraf reklam/izleme çerezi kullanmaz. Kendi ölçümü için tarayıcının yerel depolamasına (localStorage) rastgele bir ziyaretçi kimliği yazar ve api.chaput.app adresine sayfa görüntüleme ve mağaza butonu tıklaması bilgisi (ziyaretçi kimliği, kaynak/UTM, sayfa yolu, yönlendiren alan adı) gönderir. Barındırma: GitHub Pages ve Cloudflare.
- Uygulamada şu an reklam gösterilmez (ödüllü reklam yok). Belgeler reklamdan söz etmemelidir.
- Snap Conversions API sunucu tarafında kullanılır (hashlenmiş e-posta, IDFV, ATT izni varsa IDFA, IP, user agent). Meta ve TikTok SDK'ları reklam ölçümü/atıf içindir; iOS'ta ATT izni olmadan izleme yapılmaz.
- Hesap silindikten sonra tutulanlar: silme kaydı (e-posta, ad, cinsiyet, silme nedeni) yasal taleplere karşı savunma ve yasaklı hesapların yeniden açılmasını önlemek için en fazla 2 yıl; satın alınmış abonelik/kredi bakiyesinin aynı e-postayla geri yüklenebilmesi için plan/kredi bilgisi en fazla 1 yıl; yasaklanan hesapların e-posta/kullanıcı adı engel listesi yasak sürdüğü sürece. Mevzuattan doğan saklama yükümlülükleri (ör. 5651 kapsamındaki trafik/erişim kayıtları, ticari kayıtlar) saklıdır.
- Sunucular ve barındırma sağlayıcısının ülkesi kesin bilinmiyor: yurt dışı aktarımını KVKK m.9 (standart sözleşme vb.) çerçevesinde genel ama doğru şekilde anlat; Firebase/Google, Meta, TikTok, Snap, RevenueCat, Resend, Cloudflare yurt dışında işleme yapan sağlayıcılardır.
- İtiraz: moderasyon kararlarına uygulama içinde itiraz akışı yok; itiraz e-postayla yapılır (hello@goktigin.com), 14 gün içinde değerlendirilir.
- ChatGPT LinkUp eklentisinin kendi koşulları chaput.app/chatgpt-legal/ altında ayrıca yayımlanır; burada yalnızca kısa atıf yap.

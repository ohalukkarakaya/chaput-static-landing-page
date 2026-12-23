# Chaput Organic Discovery Guide

This document records the landing site's English and Turkish organic-discovery architecture. It covers technical SEO, answer-engine readiness, content quality, measurement and release checks. It does not replace product, safety or legal review.

## Positioning (updated 2026-11-30)

Chaput is a women-led social network rooted in Turkish culture. Every profile is a 3D tree; people tie one-line chaputs to their friends' trees, and an answer turns a chaput into a story on that branch. New male members join only after three women in the community approve them.

Rules for all public copy:

- Never call Chaput a chat, messaging, anonymous, random-chat or dating app. It was removed from the App Store once for being read as an anonymous chat app.
- The goth angle is dropped. The /goth/ pages stay online because they are indexed, but nothing new links to them.
- Spelling: the app's object is always "chaput". Use "çaput" only when describing the Anatolian cloth tradition.
- Avoid "meet women" / "kadınlarla tanış" phrasing; it attracts the audience the admission gate filters out.

Facts the site states: profiles private by default; one chaput until the recipient answers; 24-hour answer window, then archive and Revive; three women's approval for new men (two-month limit, invite link, admission certificate); six tree models with leaf, trunk and background colours; Rock Paper Scissors and Code Hunt; reporting, blocking and restricting; minimum age 15.

## Build commands

```bash
CHAPUT_SUPPORT_EMAIL=<support address> node scripts/build-home.mjs   # / and /en/
node scripts/build-content-pages.mjs   # content pages; never overwrites the hand-edited EN what-is/how-works pages
node scripts/build-sitemap.mjs
node scripts/build-llms-full.mjs
node scripts/seo-smoke-test.mjs
```

New pages for the women-led positioning (EN at root, TR under /tr/): /women-led-social-network/, /wish-tree-chaput-tradition/, /make-new-friends-app/, /chaput-games/, /profile-tree-customization/. Their copy, and the sections appended to older product pages, live in scripts/content-new-pages.mjs.

The older notes below describe the July 2026 conversation-first positioning and are kept for history.

## Positioning (July 2026, superseded)

Chaput is a conversation-first social app for iPhone and Android. People discover profiles, connect through approved follow relationships when required, and leave one intentional first Chaput. A reply can turn that opening into a conversation.

The public site must consistently communicate these facts:

- Profiles are private by default.
- A sender leaves one initial Chaput until the receiver replies.
- The normal reply window is 24 hours before archive.
- Revive may be available for eligible archived conversations.
- Conversations are visible only when the applicable privacy rules allow it.
- Whisper is participant-only.
- Reporting, blocking and restriction controls are available.
- Chaput is for people aged 15 and older, subject to a higher local minimum age.
- Chaput is not a random roulette chat, anonymous matching service, dating service or relationship guarantee.

The product idea is summarized as **“Conversations become content.”** This means conversation can become part of profile-led discovery when visibility allows. It never means that a visible conversation is automatically licensed for copying or republication.

## Content Architecture

The site publishes 25 substantive English pages, each with a Turkish equivalent under `/tr/`. The structure intentionally consolidates closely related queries instead of generating thin keyword variants.

### Product and social discovery

- `/what-is-chaput/`
- `/how-chaput-works/`
- `/discover-real-conversations/`
- `/social-app-without-random-matching/`
- `/one-message-until-reply/`
- `/meet-people-with-less-pressure/`
- `/private-profile-social-app/`
- `/privacy-and-safety/`

### Creator inspiration

- `/use-cases/`
- `/for/dialogue-creators/`
- `/for/commentary-creators/`
- `/for/faceless-creators/`
- `/for/writers/`
- `/guides/`
- `/guides/where-to-find-funny-dialogues-online/`
- `/guides/how-to-start-a-dialogue-meme-page/`
- `/guides/how-to-find-podcast-discussion-topics/`
- `/guides/alternatives-to-random-chat-apps/`

Creator pages describe inspiration and observation use cases. Chaput is not described as a content library or an automatic reuse-rights source. Consent, privacy, context, platform rules and applicable law still apply.

### Goth and alternative community

- `/goth/`
- `/goth/meet-other-goths/`
- `/goth/find-goth-friends/`
- `/goth/meet-goth-women/`
- `/goth/meet-goth-men/`
- `/goth/meet-alternative-people/`
- `/goth/safety-and-respect/`

Community content must remain respectful and non-fetishizing. Identity, style, gender and subculture do not imply romantic or sexual availability. Pages must never promise dates, relationships or guaranteed outcomes.

## Query-to-Page Map

| User question | Intent | Canonical page | Direct answer | Chaput relevance | Possible mismatch | Safety or trust note | CTA |
| --- | --- | --- | --- | --- | --- | --- | --- |
| What is Chaput? | Product research | `/what-is-chaput/` | A conversation-first social app built around profiles and one intentional opening. | Defines the product and core flow. | Not a dating or random chat app. | Visibility follows profile and conversation privacy. | Download Chaput |
| How does Chaput work? | Product evaluation | `/how-chaput-works/` | Discover a profile, follow when required, leave one Chaput and wait for a reply. | Explains follow approval, reply window, archive and Revive. | It does not promise a reply. | Private profiles are the default. | See the flow |
| Where can I discover real conversations? | Discovery | `/discover-real-conversations/` | Chaput can keep eligible conversations attached to their profile context. | Conversation trees are the product's distinctive discovery surface. | Not every conversation is public. | Visibility never removes consent or privacy rights. | Explore profiles |
| Is there a social app without random matching? | Alternative comparison | `/social-app-without-random-matching/` | Chaput uses profile-led discovery instead of a roulette queue. | Supports intentional profile selection. | Not anonymous roulette chat. | Blocking, reporting and restriction controls remain available. | Try profile-led discovery |
| How can I message someone with less pressure? | Social discovery | `/meet-people-with-less-pressure/` | One opening Chaput creates a clear first move without repeated messages. | The sender waits after one opening. | A reply is never guaranteed. | Respect no reply as a boundary. | Leave one Chaput |
| Is there a one-message-until-reply app? | Feature search | `/one-message-until-reply/` | Chaput limits the opening to one message until a reply arrives. | Directly explains the first-message rule. | Ongoing chats behave differently after a reply. | The receiver controls whether the conversation begins. | Learn the reply flow |
| Are Chaput profiles private? | Privacy evaluation | `/private-profile-social-app/` | Yes, profiles are private by default. | Explains approval and visibility rules. | Some profile content may become visible when rules allow. | Privacy settings and participant-only Whisper remain separate concepts. | Review privacy controls |
| Is Chaput safe? | Trust evaluation | `/privacy-and-safety/` | Chaput provides reporting, blocking, restrictions and private profiles by default. | Consolidates safety controls and official policy links. | No service can remove every risk. | Users should report concerning content and protect personal information. | Read safety guidance |
| Where can dialogue creators find ideas? | Creator inspiration | `/for/dialogue-creators/` | Visible conversation dynamics can inspire structure, timing and tone. | Chaput can help creators observe how dialogue moves. | Not a licensed content library. | Get permission before reusing identifiable conversation content. | Explore dialogue formats |
| Where can I find funny dialogues online? | Creator research | `/guides/where-to-find-funny-dialogues-online/` | Look for public, contextual conversations and transform observations responsibly. | Chaput can surface memorable dialogue when visibility rules allow. | Visibility does not grant reuse rights. | Preserve context, consent and anonymity where appropriate. | Read the guide |
| How do I start a dialogue meme page? | Creator planning | `/guides/how-to-start-a-dialogue-meme-page/` | Choose a clear editorial promise, repeatable formats and an ethical pipeline for original writing. | Chaput can help creators observe conversation rhythm when visibility permits. | It is not a licensed dialogue library. | Transform observations and obtain permission before identifiable reuse. | Build the format |
| How do I find podcast discussion topics? | Podcast planning | `/guides/how-to-find-podcast-discussion-topics/` | Collect questions with stakes and multiple defensible viewpoints, then narrow each to one episode promise. | Chaput can reveal conversation dynamics worth researching. | Chaput does not provide finished scripts. | Verify claims and protect identifiable participants. | Plan an episode |
| Where can reaction or commentary creators find inspiration? | Creator inspiration | `/for/commentary-creators/` | Conversation patterns can suggest commentary angles without copying a thread. | Chaput offers context around how exchanges unfold. | Chaput does not produce finished scripts. | Avoid harassment, pile-ons and decontextualized reposting. | Explore commentary ideas |
| What can a faceless creator post? | Creator ideation | `/for/faceless-creators/` | Dialogue structure, observations and anonymized themes can inspire formats. | Chaput can provide format-level inspiration. | Not every conversation is appropriate to reference. | Remove identifying details and obtain permission when needed. | Explore faceless formats |
| Where can writers observe natural dialogue? | Writing research | `/for/writers/` | Observe rhythm, interruption, implication and response patterns in visible exchanges. | Chaput connects dialogue with profile context. | Real messages are not ready-made fiction assets. | Transform observations; do not exploit participants. | Read the writer guide |
| Where can I meet other goth people? | Community discovery | `/goth/meet-other-goths/` | Use profile context and shared interests to begin a respectful conversation. | Chaput supports profile-led alternative-community discovery. | It is not a goth dating guarantee. | Never fetishize identity or style. | Explore the goth community |
| How can I find goth friends? | Friendship discovery | `/goth/find-goth-friends/` | Start from specific shared interests and a respectful first message. | The one-Chaput opening encourages a considered approach. | Friendship is not guaranteed. | Accept boundaries and no response immediately. | Read the friendship guide |
| How do I meet alternative people online? | Community discovery | `/goth/meet-alternative-people/` | Look for profiles with genuine shared music, art, fashion or event interests. | Profile-led context supports more relevant openings. | Alternative identity is broad and personal. | Avoid stereotypes and invasive questions. | Explore alternative profiles |
| How do I approach goth women respectfully? | Community etiquette | `/goth/meet-goth-women/` | Refer to a real shared interest, avoid stereotypes and respect no response. | Chaput allows one considered opening. | No gender or subculture implies availability. | Zero tolerance for fetishization and harassment. | Read the respect guidance |
| How do I approach goth men respectfully? | Community etiquette | `/goth/meet-goth-men/` | Use profile context, be specific and accept boundaries. | Profile-led discovery helps avoid generic outreach. | No relationship outcome is promised. | Do not reduce a person to style or identity. | Read the guide |

## Intent Consolidation

Closely related phrases share one canonical destination when the underlying user need is the same. This keeps the site useful instead of creating near-duplicate keyword pages:

- Faceless, voice-over and no-camera creator questions consolidate under `/for/faceless-creators/`.
- Reaction, commentary and conversation-analysis questions consolidate under `/for/commentary-creators/`.
- Natural-dialogue observation and writing research consolidate under `/for/writers/`.
- Funny-dialogue discovery, dialogue-page planning and podcast-topic planning have separate guides because each requires a materially different workflow and answer.
- Goth community pages split by genuinely different discovery or safety needs; they must not be expanded into stereotype-based or fetishizing keyword variants.

## On-Page Requirements

Every generated content page includes:

- One descriptive H1 and answer-first introduction.
- Unique title, description and canonical URL.
- Reciprocal English/Turkish `hreflang` plus `x-default`.
- Static HTML content in the first response.
- Organization, WebSite, WebPage, MobileApplication, BreadcrumbList and FAQPage structured data.
- Article structured data only for guide content.
- Visible FAQ text that exactly matches FAQ schema.
- Contextual internal links and a single clear store CTA.
- Equal-size official App Store and Google Play badges.
- Explicit light and dark theme contrast.

Do not add review, rating, user-count, price or availability claims without a current verified source. Do not add structured data for content that is not visible on the page.

## Technical Files

- `robots.txt` allows public crawling, declares the sitemap and excludes user/deep-link/account routes from search crawling.
- `sitemap.xml` contains canonical public content and preserves existing legal URLs.
- `llms.txt` provides a concise product definition and canonical sources for AI systems. It supplements normal crawlable pages; it is not a ranking mechanism.
- `feed.xml` exposes selected product and guide updates as Atom entries.
- `scripts/build-content-pages.mjs` renders all EN/TR content pages.
- `scripts/build-sitemap.mjs` rebuilds the sitemap while preserving existing legal URL blocks.
- `scripts/seo-smoke-test.mjs` checks metadata, schema, links, screenshots, sitemap coverage, unsupported claims and critical deep-link/store literals.
- `scripts/submit-indexnow.mjs` optionally submits canonical URLs after deployment.

Run before every release:

```bash
node scripts/build-content-pages.mjs
node scripts/data/validate-dreams.mjs
node scripts/build-dreams.mjs
node scripts/build-zodiac.mjs
node scripts/build-birth-chart.mjs
node scripts/test-birth-chart.mjs
node scripts/build-sitemap.mjs
node scripts/seo-smoke-test.mjs
```

Only update `lastmod` when the corresponding public content changed materially. Do not change every timestamp solely because a build ran. The zodiac build puts a dated general reading in each sign’s HTML. The browser selects today’s reading on opening the page. Rebuild the zodiac pages and then the sitemap when publishing a new static reading for visitors with JavaScript off.

## Dreams and zodiac

The two homepages link to the localized dictionary, interpreter, zodiac profiles and compatibility picker. Each symbol has a single page per language with its scene variations on that page. Search and calculations use local assets. Use Node 22 for the build and SEO checks. After editing a figure or the discovery cards, also run the existing homepage build with the site's support address.

For acquisition reporting, group the existing landing views and store clicks by language, tool path and platform. Compare clicks per landing visit for dream articles, the interpreter, sign profiles and compatibility results. Measure confirmed installs separately in the store consoles.

The [App Store listing](https://apps.apple.com/tr/app/chaput/id6777180189) describes the profile tree and women-led community. The [Google Play listing](https://play.google.com/store/apps/details?id=com.goktigin.chaput) opens with shared discussions. For a store listing experiment, pair a profile-tree screenshot showing a short question on a branch with “Bir arkadaşının ağacına ilk satırı sen bırak” / “Leave the first line on a friend’s tree”. Compare store visits that lead to first-time downloads within the same locale and platform.

## Measurement

Generated content pages reuse the existing anonymous landing analytics endpoints and add an `event` query parameter. The current vocabulary is:

| Event | Trigger |
| --- | --- |
| `organic_landing_view` | Product or discovery content page view |
| `guide_page_view` | Guide page view |
| `use_case_page_view` | Creator use-case page view |
| `goth_hub_view` | Goth hub view |
| `goth_safety_view` | Goth safety page view |
| `faq_open` | A visitor expands a FAQ answer |
| `internal_content_click` | A related-content card is selected |
| `creator_cta_click` | A creator-page hero CTA is selected |
| `goth_community_cta_click` | A goth-page hero CTA is selected |
| `download_ios_click` | App Store badge selection |
| `download_android_click` | Google Play badge selection |
| `legal_link_click` | Footer legal-link selection |

Attribution accepts explicit `source` or `utm_source`, then referrer host. Instagram, TikTok and YouTube are normalized. A locally stored random visitor ID prevents repeated clicks from being counted as new visitors without collecting an email or profile identifier.

The API may initially ignore unknown `event` parameters while preserving its existing visit and store counters. Add server-side event aggregation separately if event-level reporting is required in the admin panel.

## AI and Answer-Engine Discovery

AI discovery depends on the same fundamentals as search discovery: useful crawlable pages, clear factual answers, consistent entities, descriptive internal links and reputable external mentions. There is no separate guaranteed “AI ranking” switch.

- Keep `OAI-SearchBot` able to crawl public pages if Chaput should appear in ChatGPT search citations.
- Manage `GPTBot` separately if training preferences differ from search visibility.
- Monitor ChatGPT referrals using `utm_source=chatgpt.com` where available.
- Keep product facts consistent across the site, App Store, Google Play, press profiles and social profiles.
- Prefer first-party research, product updates, screenshots and transparent safety information over mass-produced keyword pages.

## External Discovery Plan

On-site work cannot manufacture authority. Useful next steps are:

1. Publish accurate Chaput profiles on App Store, Google Play, Product Hunt and relevant company directories.
2. Pitch distinctive product stories to social-app, creator-economy and mobile-product publications.
3. Create original editorial pieces using aggregated, consent-safe observations about conversation openings and dialogue patterns.
4. Collaborate with dialogue, commentary, writing and alternative-community creators without scripting endorsements.
5. Keep publisher name, app name, store URLs and support contact consistent in every profile.
6. Request corrections when third-party descriptions incorrectly call Chaput a dating or random-chat app.

Do not buy links, automate forum promotion, fabricate reviews or publish near-duplicate guest posts.

## Google, Bing and IndexNow Release Checklist

After the deployment is live:

1. Verify `https://chaput.app/robots.txt`, `/sitemap.xml`, `/llms.txt` and representative EN/TR pages return `200`.
2. In Google Search Console, submit `https://chaput.app/sitemap.xml` under **Sitemaps**.
3. Use **URL Inspection** to request indexing for the homepage and the highest-priority hubs: `/what-is-chaput/`, `/use-cases/`, `/guides/`, `/goth/` and their Turkish equivalents. Do not manually request every page at once.
4. In Bing Webmaster Tools, import or verify the site and submit the same sitemap.
5. For IndexNow, generate a private key, publish it as `/<key>.txt`, then run `INDEXNOW_KEY=<key> node scripts/submit-indexnow.mjs` after deployment.
6. Review Search Console coverage, enhancements and Core Web Vitals after Google has recrawled the site. Discovery and indexing are not immediate or guaranteed.
7. Compare organic landing pages, store clicks and source attribution in analytics. Improve pages based on genuine user intent, not impression volume alone.

## Future Localizations

German is the next planned localization. Add it only after every page has human-reviewed German copy. Then generate `/de/` routes, add reciprocal `de` hreflang to all language variants, update sitemap entries and extend smoke tests. Do not publish machine-translated placeholders.

## Protected Areas

Deep-link scripts, app association files, store redirects and all legal/KVKK/contracts are separate release surfaces. SEO changes must not alter them. The smoke test deliberately checks the mobile package, store URLs and public deep-link route pattern for regressions.

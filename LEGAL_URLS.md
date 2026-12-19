# Legal URLs

Source of truth: `legal-src/plan.mjs` (document list, groups, briefs, dates) and `legal-src/content/{tr,en}/<slug>.json` (text).

- Rewrite text with Claude: `cd legal-src/generator && npm install && env -u ANTHROPIC_BASE_URL node generate.mjs [--only=slug,slug] [--lang=tr|en] [--force]`
  (key from `ANTHROPIC_API_KEY` or `~/chaput-dream-generator/.api-key`; spend logged in `legal-src/content/usage.json`, cap `--max-usd=30`)
- Build pages + sitemap entries: `node scripts/build-legal-pages.mjs`
- Inputs Claude gets: `legal-src/brief.md` (rules, tone), `legal-src/facts.md` (product as it is in code), the brief in `plan.mjs`, and the old May 2026 text from `legal-src/documents.mjs`.

## Pages (`/legal/tr/<slug>/`, `/legal/en/<slug>/`)
terms, privacy, kvkk, consent, admission, community, listings, moderation, children, subscriptions, refunds, deletion, cookies, store-privacy

The app links: terms, privacy, kvkk, consent, community (`lib/core/legal/legal_documents.dart`). Keep those slugs.

## Moved
- `/legal/{tr,en}/ugc/` → `/legal/{tr,en}/moderation/` (merged; old page is a meta-refresh redirect)
- `/privacy/` → `/legal/tr/privacy/`

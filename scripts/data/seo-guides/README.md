# Women's editorial SEO guides — source drafts

78 article sources (51 Turkish, 27 English), Markdown with YAML frontmatter. All 78 passed the current automated writer validator on 2026-12-17. This is a draft handoff, not a publication or factual verification approval.

- `tr/`, `en/`: article sources; frontmatter `slug` is the proposed route.
- `production-report.md`: editorial and factual verification queue.
- `validation.txt`: final automated validation output.

Before release: resolve the `needs_verification` items, review copy against current product facts, create/license the required images, replace image placeholders, implement the page renderer/CTA tracking and route integration, and run site SEO checks. Do not deploy these drafts or submit URLs for indexing yet. No HTML, sitemap, navigation or deployment configuration is changed by this import.


Pages: `node scripts/build-guides.mjs` renders these into /rehber/ and /en/guides/ (image placeholders are skipped until real images exist). Then run `node scripts/build-sitemap.mjs` and `node scripts/build-llms-full.mjs`.

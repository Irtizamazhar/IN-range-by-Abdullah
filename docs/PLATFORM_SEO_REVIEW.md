# Platform-owned metadata and image accessibility

14 November 2026, Asia/Karachi. Local changes only. No production connection, database writes, migration, commit, push or deployment was performed. Vendor records and original image files are unchanged.

## Improvements

- Added reusable `metaDescription()` formatting for meta, Open Graph and Twitter descriptions. It extracts plain text, decodes entities, normalizes whitespace and removes script/style content from the **display summary only**. It prefers a complete sentence near 140–155 characters, otherwise stops at a whole word with an ellipsis. Unicode characters and punctuation inside words are protected. An oversized identifier is not cut into a misleading fragment.
- Short descriptions remain meaningful and short. Empty/markup-only product descriptions fall back to the existing product name and category; no new product attributes or promotional claims are invented. The original vendor description is neither rewritten nor persisted.
- Kept `seoText()` and Product/Offer/Breadcrumb JSON-LD generation unchanged. Metadata, structured-data descriptions and visible vendor content retain separate responsibilities. Canonicals, slugs, titles, prices, categories and public visibility rules are unchanged.
- Homepage product-image alt text now uses the existing product name. The supporting product image also uses the name. Product gallery thumbnail/full-screen controls include the existing name in their accessible labels; thumbnail images inside already-labelled controls remain decorative.
- JORO logo alt text is concise (`JORO.pk`); the sharing-image fallback is labelled JORO.pk rather than a product title when it actually shows the platform icon. Platform-managed campaign banner alt text uses its existing admin-provided title.
- Audited navigation/category imagery, hero backgrounds, footer skyline and social icons. Existing visible link labels or explicit accessible names already describe the controls. Decorative/redundant images retain `alt=""` and existing hidden semantics; no keyword stuffing or fabricated image descriptions were added.

No CSS, layout, responsive sizing, image URLs/bytes, checkout, authentication, orders, analytics or vendor editing workflow was changed. No dependency was added; the formatter reuses the installed HTML sanitizer on the server.

## Validation

| Check | Result |
| --- | --- |
| `npm test` | **319/319 passed**, no skips |
| `npx tsc --noEmit` | Passed |
| `npm run lint` | Passed; existing image warnings remain |
| Standard local production build with `JORO_DEPLOY_MIGRATIONS=false` | Passed, migrations disabled, fonts unchanged |
| `node scripts/test-platform-seo-browser.mjs` | Passed 390px/1440px: actual server HTML and hydrated meta/OG/Twitter descriptions, long/short/empty cases, image alt text, gallery labels, correct decorative semantics, unchanged Product JSON-LD/canonicals; no JS exceptions or page overflow |
| `node scripts/test-catalog-slug-http.mjs` | Passed 308/200/404 routes, canonicals, sitemap, robots and existing policy structured-data checks; zero attempted database writes |
| Current-build image regression | Passed 390px/1440px grids, gallery/lightbox, public/private image handling and caching; disposable original-image checksums unchanged; zero database writes |
| `git diff --check` / staged-file review | Passed; nothing staged |

The image regression used `JORO_IMAGE_TEST_BUILD` pointing at the current `.next` artifact; this optional test-only override avoids testing an older cached build. Its default historical build location remains supported. The route-test transpiler now uses `esModuleInterop=true`, matching the repository TypeScript configuration rather than mis-loading the existing CommonJS sanitizer. No validation was disabled.

Rendered tests preload a write-blocking catalog fixture, use a deliberately unreachable dummy database target and never contact a real catalog database. Description/image variants are opt-in fixture data only. The long-description case verifies that JSON-LD still includes the original trailing content after the meta summary ends. Image checks use generated disposable files, not vendor uploads. No real customer transaction or vendor edit occurred.

## Exact changed files

1. `lib/seo.ts`
2. `app/(user)/products/[id]/page.tsx`
3. `app/(user)/new-arrivals/[id]/page.tsx`
4. `app/(user)/products/[id]/ProductDetailClient.tsx`
5. `components/user/HomeProductCard.tsx`
6. `components/user/HomepageAdditions.tsx`
7. `components/user/LogoMark.tsx`
8. `tests/seo.test.ts`
9. `tests/catalog-slug-routes.test.mjs`
10. `scripts/fixtures/seo-prisma.cjs`
11. `scripts/test-platform-seo-browser.mjs` — new
12. `scripts/test-product-image-optimization.mjs`
13. `docs/PLATFORM_SEO_REVIEW.md` — new

## Limits

Specific Bing-flagged URLs and a live recrawl were not provided or verified. These checks establish local rendered behaviour, not that Bing has reprocessed the site. Some vendor descriptions legitimately remain below 140 characters; padding them would invent content. Decorative empty alt text remains intentional. A banner containing additional text not present in its admin title may require the platform owner to supply accurate accessible copy in a later, separately scoped change. No vendor data modification is required or proposed here.

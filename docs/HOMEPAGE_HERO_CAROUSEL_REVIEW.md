# Approved homepage hero carousel — local review

Follow-up: [full-width frame and removal of all slider controls](HERO_FULL_WIDTH_FIX.md). The original layout/control description below is retained as the earlier review record.

14 November 2026. The existing `HeroSection` now displays the three supplied banners. Previous uncommitted platform SEO changes were preserved. No database/schema/migration, product/category, checkout/payment, authentication, dashboard, live-chat or SEO configuration change was made for this task. Nothing was staged, committed, pushed or deployed.

## Hero behaviour and design

- Uses `/images/hero/hero1.png`, `/images/hero/hero2.png`, `/images/hero/hero3.png` exactly. Originals are 2172×724 and their SHA-256 checksums remain unchanged. No replacement, generated image or renamed asset was used.
- All headings, descriptions and CTA labels follow the supplied copy. The hero uses **Request a Post**; the existing request dialog and internal identifiers retain their original names outside the hero.
- Desktop maintains a 3:1 frame with emerald typography on the reserved left space. Photography remains undistorted and fully framed. Below 1024px, copy stacks above right-aligned photography; the 2:1 photo viewport removes the unused left third while retaining the main faces/products. It does not stretch the original image.
- First slide is server-rendered. Rotation runs `1 → 2 → 3 → 1` at five-second intervals, with opacity fades, previous/next buttons, three pagination controls and active progress. There is also an explicit play/pause control.
- Arrow keys and native touch swipes work. Mouse hover, focus inside the hero and hidden-page state pause rotation. Manual selection resets the cycle. A single rotation timeout is cleaned up on pause, selection and unmount; the separately cleaned-up image-staging timeout does not advance slides. Touch pointers do not create a sticky synthetic hover pause.
- Reduced-motion preference starts with autoplay off and removes transitions/progress animation. Manual controls remain available; the user can explicitly choose Play. Inactive slides are hidden from assistive technology, their CTAs are excluded from tab order, and only the active slide has an H1.
- Initial server HTML loads/prioritizes only hero1. The shared early-shell preload uses the same source, quality and responsive sizes as the image. The next photo is staged after the current one decodes; manual navigation waits for its photo rather than fading to an unloaded image. Responsive sizes account for mobile's right-aligned crop. No new library was added.

## Existing CTA destinations

- Explore Products: existing crawlable `/products` link.
- Request a Post: existing `PostWantButton` / `PostWantProvider` request dialog, confirmed to open and close; no new request API or renamed model.
- Sell on JORO: existing `sellNowHref` (`/sell` on the homepage), preserving its vendor-entry redirect.

The header, logo, welcome bar, navigation and subsequent homepage sections retain their existing components and settings. The hero's new intended dimensions move later content; its dimensions stay constant while slides rotate. Existing metadata, canonical URLs, JSON-LD and sitemap behaviour are preserved.

## Validation

| Check | Result |
| --- | --- |
| `npm test` | **319/319 passed**, no skips |
| `node --require ./scripts/test-userinfo-fallback.cjs --import tsx --test tests/home-hero-preload.test.ts` | **2/2 passed**, early-shell preload/deduplication and matching image settings |
| `npx tsc --noEmit` | Passed |
| `npm run lint` | Passed; existing image warnings remain |
| Standard local production build, `JORO_DEPLOY_MIGRATIONS=false` | Passed; no migration execution or temporary font transport required |
| `node scripts/test-home-hero-carousel.mjs` | Passed all three images, exact copy, stable dimensions, controls, native touch swipe, keyboard, request dialog and links at **320, 375, 390, 430, 768, 1024, 1440, 1920px** |
| Real-time browser timing | Passed actual five-second `1→2→3→1`, hover/focus pause, manual reset/resume without duplicate advances and explicit pause |
| `node scripts/test-catalog-slug-http.mjs` | Passed redirects, canonicals, sitemap, robots and public route statuses; zero attempted DB writes |
| `node scripts/test-platform-seo-browser.mjs` | Passed rendered descriptions, image semantics, unchanged structured data/canonicals at 390px/1440px |
| Image integrity / `git diff --check` | Original supplied image bytes unchanged; diff check passed |

Browser checks use the built app with explicitly preloaded write-blocking catalog fixtures and an unreachable dummy database target. No vendor/customer transaction or live catalog operation occurs. Chromium viewport/touch emulation was used; physical iOS/Android devices and a production deployment were not tested. No Lighthouse score or live LCP improvement is claimed.

## Screenshots

Before: [mobile homepage](../.release-prep/incremental-carousel-before-390.png), [desktop homepage](../.release-prep/incremental-carousel-before-1440.png).

| Width | Slide 1 | Slide 2 | Slide 3 |
| --- | --- | --- | --- |
| 320 | [Image](../.release-prep/carousel-320-slide-1.png) | [Image](../.release-prep/carousel-320-slide-2.png) | [Image](../.release-prep/carousel-320-slide-3.png) |
| 375 | [Image](../.release-prep/carousel-375-slide-1.png) | [Image](../.release-prep/carousel-375-slide-2.png) | [Image](../.release-prep/carousel-375-slide-3.png) |
| 390 | [Image](../.release-prep/carousel-390-slide-1.png) | [Image](../.release-prep/carousel-390-slide-2.png) | [Image](../.release-prep/carousel-390-slide-3.png) |
| 430 | [Image](../.release-prep/carousel-430-slide-1.png) | [Image](../.release-prep/carousel-430-slide-2.png) | [Image](../.release-prep/carousel-430-slide-3.png) |
| 768 | [Image](../.release-prep/carousel-768-slide-1.png) | [Image](../.release-prep/carousel-768-slide-2.png) | [Image](../.release-prep/carousel-768-slide-3.png) |
| 1024 | [Image](../.release-prep/carousel-1024-slide-1.png) | [Image](../.release-prep/carousel-1024-slide-2.png) | [Image](../.release-prep/carousel-1024-slide-3.png) |
| 1440 | [Image](../.release-prep/carousel-1440-slide-1.png) | [Image](../.release-prep/carousel-1440-slide-2.png) | [Image](../.release-prep/carousel-1440-slide-3.png) |
| 1920 | [Image](../.release-prep/carousel-1920-slide-1.png) | [Image](../.release-prep/carousel-1920-slide-2.png) | [Image](../.release-prep/carousel-1920-slide-3.png) |

Visual review confirms the main photographed subjects remain visible, left-side text does not overlap them, and mobile content remains readable. Screenshots are ignored local review artifacts, not release assets.

## Exact hero-only changed files

1. `components/user/HeroSection.tsx`
2. `components/user/HeroSection.module.css`
3. `components/user/HomeHeroPreload.tsx`
4. `lib/hero-image.ts`
5. `tests/home-hero-preload.test.ts`
6. `scripts/test-home-hero-carousel.mjs` — new
7. `docs/HOMEPAGE_HERO_CAROUSEL_REVIEW.md` — new

The three supplied PNGs were already present and untracked at the start. They remain unchanged and must accompany any separately approved future release. Other pending files belong to the previous SEO task and were not overwritten. Old unused hero artwork/headline components were retained rather than deleting unrelated files.

No unresolved local carousel failures remain. Production appearance, network conditions and deployment remain unverified. Review the changes and supplied assets before any separately authorized release; this task does not authorize commit, push or deployment.

# Mobile hero signature — final local verification

15 November 2026. Continued the interrupted implementation without restarting it. Existing SEO and other pending work was preserved. No production database access, migrations, commit, push or deployment occurred.

## Implementation scope

Mobile styles apply only through 767px. The three slides share an ivory canvas, emerald curve, lime transition, dark-green HTML headings, lime primary CTA and underlined secondary CTA. Photography uses CSS cropping and masks, without changing original assets. Foreground faces and important products take priority over background subjects at narrow widths. Not every background person or product can fit the portrait crop. Slide one's description remains in the source and desktop rendering but is hidden on mobile to match the supplied reference.

The existing Request a Post wording and dialog, Explore Products link and Sell on JORO link remain. No visible carousel controls were added. The existing five-second timer, image-readiness gating, hover/focus/visibility pauses, reduced-motion preference and cleanup remain intact. Rotation may wait for an image to decode on a slow network.

Hero work across the interrupted implementation touches these files (these include changes already present before this final verification):

- `components/user/HeroSection.tsx`
- `components/user/HeroSection.module.css`
- `components/user/HomeHeroPreload.tsx`
- `lib/hero-image.ts`
- `tests/home-hero-preload.test.ts`
- `scripts/test-home-hero-carousel.mjs`
- This review document.

The three pre-existing, supplied PNGs under `public/images/hero/` remain unmodified. Earlier carousel/full-width review documents and unrelated SEO changes remain in the working tree. This continuation only extended the browser verification and added this report; it did not redesign the hero again.

## Verification

- Existing full-suite result retained: **319/319 passed**, zero skipped. No application code changed after that run.
- Image preload regression: **2/2 passed**. Initial HTML contains only hero1, high-priority; preload and displayed image share source, quality and sizes.
- `npx.cmd tsc --noEmit`: passed again.
- `npm.cmd run lint`: passed again; pre-existing image warnings remain.
- Built-application browser test: passed at **320, 360, 375, 390, 414, 430, 767, 768, 1024, 1440 and 1920px**. All three slides captured at every width.
- Real, unaccelerated autoplay exercised 1 → 2 → 3 → 1; source review confirms 5000ms duration and timeout cleanup. Reduced motion stays on the first slide. Correct photo/headline/CTA pairing, dialog open/close, existing link destinations, constant slide height, square edge-to-edge frame, no controls, no horizontal overflow and no page JavaScript errors passed.
- SHA-256 values for all three original 2172×724 PNGs exactly match the saved pre-change checksums. Images decode successfully and use `object-fit: cover`, without stretching. Stable hero height was checked across rotations; this is not a measured whole-page CLS score.
- At 768, 1024 and 1440px, hero bounds match the saved pre-mobile-change baseline. Full-page captures preserve the visible header/hero layout. Pixel comparison is not exact because captures contain time-varying content; no claim of pixel-identical full pages is made. At 1920px, bounds also match the earlier full-width screenshot. Mobile override rules do not apply at these widths.
- Browser test uses write-blocking catalog fixtures and confirmed zero attempted database writes. It does not exercise real customer orders, production integrations or real devices.
- `git diff --check`: passed. Environment files, schema, migrations and application configuration were not edited.

## Screenshots

Reviewed mobile crops show the same design across slides, readable copy, clear CTA spacing and visible foreground faces. No text covers the photographed models. The original wide photos necessarily crop differently from the supplied portrait inspiration.

- 390px: [slide 1](../.release-prep/hero-mobile-signature-390-slide-1.png), [slide 2](../.release-prep/hero-mobile-signature-390-slide-2.png), [slide 3](../.release-prep/hero-mobile-signature-390-slide-3.png).
- Additional requested widths, slide 1: [320](../.release-prep/hero-mobile-signature-320-slide-1.png), [375](../.release-prep/hero-mobile-signature-375-slide-1.png), [430](../.release-prep/hero-mobile-signature-430-slide-1.png), [768](../.release-prep/hero-mobile-signature-768-slide-1.png), [1024](../.release-prep/hero-mobile-signature-1024-slide-1.png), [1440](../.release-prep/hero-mobile-signature-1440-slide-1.png), [1920](../.release-prep/hero-mobile-signature-1920-slide-1.png).
- Saved pre-change full-page baselines: [768](../.release-prep/incremental-mobile-hero-before-768.png), [1024](../.release-prep/incremental-mobile-hero-before-1024.png), [1440](../.release-prep/incremental-mobile-hero-before-1440.png).
- Final full-page comparisons: [768](../.release-prep/mobile-hero-final-full-768.png), [1024](../.release-prep/mobile-hero-final-full-1024.png), [1440](../.release-prep/mobile-hero-final-full-1440.png), [1920](../.release-prep/mobile-hero-final-full-1920.png).

Logs, screenshots, isolated builds and font transport helpers are ignored local review artifacts, not release files. They are retained as verification evidence. No user files were removed.

## Production build and completion

`npm.cmd run build` with `JORO_DEPLOY_MIGRATIONS=false` first failed fetching Plus Jakarta Sans from Google Fonts (network EACCES). A retry with the ignored, temporary `.release-prep/font-curl-transport.cjs` helper and network access **passed, exit 0**, including Prisma client generation, Next compilation, type/lint checks and page generation. The helper retrieves genuine Google font bytes with curl; it does not supply mock fonts or alter production source. Fonts, build validation and migration safeguards were not changed. The build used an isolated `JORO_NEXT_DIST_DIR`; temporary Next tsconfig additions were restored. The plain build without this transport workaround did not pass and is not claimed as passed.

**Task COMPLETE for local verification.** No functional hero issue remains in the tested Chromium layouts. Remaining limits: physical iOS/Android and other browser engines were not tested; a normal network path for Google Fonts is still required for a plain build. No Lighthouse improvement or production readiness claim is made. Release approval and deployment remain outside this task.

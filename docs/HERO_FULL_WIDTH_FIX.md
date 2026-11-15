# Full-width automatic hero — targeted follow-up

Local revision, 14 November 2026. Previous SEO and carousel work was preserved. Only hero layout, slider controls and their tests/documentation changed. No database records, schema, migrations, checkout/authentication, categories, live chat or SEO configuration were changed. No commit, push or deployment was performed.

## Result

- Hero section has no outer padding or margins. Its wrapper no longer uses `max-w-site` or centring constraints and fills the available page width, including 1920px.
- Hero, image and photo frames have square corners, no border, no frame outline and no shadow. The section background no longer creates dark-green side strips. Existing CTA styling and keyboard focus indicators remain.
- The complete slider control bar was removed from the DOM and CSS: dots, progress, previous/next, play/pause and its background. The mobile footer area and desktop bottom padding reserved for those controls were removed.
- The existing exact headings, descriptions, Request a Post wording, product/seller links and request-dialog workflow remain. Original PNGs are not modified or renamed.
- Automatic rotation keeps the five-second `hero1 → hero2 → hero3 → hero1` loop. A slide's image and copy remain inside the same fading article. The existing decoded-image guard avoids switching copy to an image that has not loaded.
- Rotation cleanup, background-tab pause and hover/focus pause remain. Reduced motion disables autoplay and fades; changing that preference back resumes automatic operation. There are no hidden manual controls or swipe/key navigation handlers targeting removed controls.
- Responsive image/preload sizing now reflects full viewport width (and the larger rendered source required by the mobile right-aligned crop). First-image priority, later image staging and quality remain unchanged.

## Verification

- Full suite: **319/319 passed**, no skips.
- Hero preload suite: **2/2 passed**.
- TypeScript and lint: passed; pre-existing image warnings remain.
- Guarded production build: passed with migrations disabled. A running local dev process held the Windows Prisma DLL; the verified project dev process was temporarily paused and restored on its original port **3001**. Browser verification uses the repository's existing `JORO_NEXT_DIST_DIR` option at `node_modules/.cache/hero-full-width-build`, so development cannot overwrite the artifact. That separate build hit an existing `next/font` loader error after Prisma generation succeeded. Retrying its failed Next.js step with the ignored curl transport for genuine Google Font responses passed, including Next's type/lint checks. Fonts were not changed and no build validation was disabled. Original tsconfig contents were preserved/restored.
- Final browser run: **passed all six widths**, covering all three image/copy pairs at 320/390/768/1024/1440/1920px, actual five-second automatic rotation and wraparound, edge-to-edge geometry, square borderless frames, absence of controls/reserved space, stable height, CTA destinations, overflow, JavaScript errors, reduced motion and original-image checksums.

The browser test uses write-blocking catalog fixtures and an unreachable dummy database URL. It neither reads nor changes the production database. No new Lighthouse score or physical-device result is claimed.

Visual review of the final mobile and 1920px screenshots confirms the framing changes and preservation of the photographed faces. No unresolved local hero-layout failure remains. The temporary font transport is outside release files in ignored `.release-prep`; only the isolated verification build required it, rather than the earlier successful standard build.

## Review screenshots

Each width has all three slides captured from the actual build:

| Width | Slide 1 | Slide 2 | Slide 3 |
| --- | --- | --- | --- |
| 320 | [View](../.release-prep/hero-full-width-320-slide-1.png) | [View](../.release-prep/hero-full-width-320-slide-2.png) | [View](../.release-prep/hero-full-width-320-slide-3.png) |
| 390 | [View](../.release-prep/hero-full-width-390-slide-1.png) | [View](../.release-prep/hero-full-width-390-slide-2.png) | [View](../.release-prep/hero-full-width-390-slide-3.png) |
| 768 | [View](../.release-prep/hero-full-width-768-slide-1.png) | [View](../.release-prep/hero-full-width-768-slide-2.png) | [View](../.release-prep/hero-full-width-768-slide-3.png) |
| 1024 | [View](../.release-prep/hero-full-width-1024-slide-1.png) | [View](../.release-prep/hero-full-width-1024-slide-2.png) | [View](../.release-prep/hero-full-width-1024-slide-3.png) |
| 1440 | [View](../.release-prep/hero-full-width-1440-slide-1.png) | [View](../.release-prep/hero-full-width-1440-slide-2.png) | [View](../.release-prep/hero-full-width-1440-slide-3.png) |
| 1920 | [View](../.release-prep/hero-full-width-1920-slide-1.png) | [View](../.release-prep/hero-full-width-1920-slide-2.png) | [View](../.release-prep/hero-full-width-1920-slide-3.png) |

Screenshots/logs are ignored local review artifacts. Fixture products elsewhere on the page are not live catalog evidence.

## Files changed in this follow-up

1. `components/user/HeroSection.tsx`
2. `components/user/HeroSection.module.css`
3. `lib/hero-image.ts`
4. `tests/home-hero-preload.test.ts`
5. `scripts/test-home-hero-carousel.mjs`
6. `docs/HERO_FULL_WIDTH_FIX.md` — new
7. `docs/HOMEPAGE_HERO_CAROUSEL_REVIEW.md` — follow-up link

Other pending files predate this follow-up. The supplied hero PNGs remain unchanged and must accompany any separately approved release. Production deployment and physical iOS/Android verification remain outside this local task.

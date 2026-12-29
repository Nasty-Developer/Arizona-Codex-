# Arizona Codex • December 30, 2026

This frontend release builds on 380a3de8aefd418edad737f947d1a7363c6624d4. The competition snapshot and evidence remain historical records.

## Identity and discovery

The ribbon comes from the supplied public/brand/infinite-a.png. A transparent crop removes margins and baked-in lettering. It appears with a scalable wordmark, a matching browser icon and a short, skippable first-visit intro. The intro runs during rendering, respects reduced motion and stays hidden after the first visit in a tab. Route loading reserves space for incoming content.

Desktop search stays centered between the ceramics workshop and café photos. Phones put location beside the assistant, with scrollable categories and listings, collapsible filters and a persistent tab bar. Photos use local WebP variants with explicit proportions. See /image-credits for sources. Sample records remain marked, and stock images are illustrative. Existing account, checkout and booking capabilities retain their prior limitations.

## Verification

Run npm ci, npm run lint, npm run typecheck, npm test and npm run build. The startup tests cover the intro and reduced motion. In a local production build check home at 320, 360, 390, 430, 768, 1024, 1366, 1440 and 1920 CSS pixels. Check synchronized search, keyboard suggestions, city filtering, touch browsing and both themes. Run Lighthouse against the production build using desktop and mobile profiles. The separate release audit contains screenshots and measurements.

Production verification uses scripts/verify-production.mjs with BASE set to https://arizonaprojectcodex.vercel.app. No new backend integration, data migration or production write tests belong to this change.

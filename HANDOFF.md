# BOKIT — Engineering Handoff Notes

Repository: `https://github.com/numobuenor91-lab/bokit`
Live site (GitHub Pages): `https://numobuenor91-lab.github.io/bokit/`

## Architecture Overview
- **Framework**: Next.js 16 (App Router, `output: "export"`, static HTML export to `out/`).
- **Styling**: Custom editorial CSS design system in `src/app/globals.css` (warm cream paper `#f7f3ea`, deep forest green `#0f3d36`, vermilion `#d5502a`, Fraunces display serif + Inter body). Do **not** add Tailwind utility sprawl unless refactoring intentionally.
- **Brand config**: Single source of truth in `src/lib/site.ts` (`SITE.name = "BOKIT"`, `asset()` subpath helper).
- **Browser-Local AI (Zero Server / Zero API Keys)**:
  - `src/lib/face.ts`: On-device face landmarks & tilt angle via `@mediapipe/tasks-vision` + `public/models/face_landmarker.task`.
  - `src/lib/segment.ts`: On-device AI background removal via `@mediapipe/tasks-vision` + `public/models/selfie_segmenter.tflite`.
  - Bundled WASM runtime lives in `public/mediapipe/wasm/` (all files < 15 MiB, safe for Cloudflare Pages 25 MiB limit).
  - **Never** add COOP/COEP headers to `public/_headers` (breaks Google AdSense iframes).
- **Photo Studio UI**: `src/components/PhotoMaker.tsx` (auto-align, AI background removal toggle, edge cleanup, zoom, drag, straighten, brightness, before/after hold, live checks, size-capped JPG export, 300 DPI 4x6 print sheet).
- **SEO & Presets**: 20 presets in `src/lib/presets.ts`, static routes in `src/app/photo/[slug]/page.tsx`, searchable filter in `src/components/DocumentBrowser.tsx`, plus `src/app/sitemap.ts`, `src/app/robots.ts`, `src/app/about/page.tsx`, `src/app/privacy/page.tsx`, `src/app/terms/page.tsx`.

## Commands
```bash
npm install
npx tsc --noEmit
npm run lint
npm run build              # Root-domain build for Cloudflare Pages -> out/
```

## Deploying Updates
- **Cloudflare Pages (root domain / custom domain)**: Build command `npm run build`, output directory `out`, `NODE_VERSION=22`.
- **GitHub Pages (`gh-pages` branch)**:
  ```bash
  NEXT_PUBLIC_BASE_PATH=/bokit NEXT_PUBLIC_SITE_URL=https://numobuenor91-lab.github.io/bokit npm run build
  touch out/.nojekyll
  ```
  Then publish the contents of `out/` to the `gh-pages` branch.

## Suggested Next Upgrades
1. Expand `src/lib/presets.ts` from 20 to 50+ verified country/visa presets (adding official government URLs).
2. Add a clean, non-intrusive affiliate recommendation card below the download confirmation notice (e.g. Travelpayouts eSIM / travel insurance / iVisa).
3. Add Project #6 (Passport Power, Visa Entry Rules & Schengen 90/180-Day Calculator) onto this same BOKIT hub domain.

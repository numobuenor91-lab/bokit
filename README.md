# BOKIT — Free, Private Passport & Visa Photo Studio

BOKIT is a static Next.js web application that lets travelers create compliant passport, visa, and ID photos **100% inside the browser** — with automatic on-device face alignment, AI background removal, JPEG file-size targeting, and 300 DPI 4×6 print sheets.

## Features
- **20 Country & Document Presets** (US Passport, DS-160, DV Lottery, UK Passport, Schengen Visa, Canada IRCC, Ghana, Nigeria, India, Australia, China, Japan, UAE, and more) with dedicated SEO pages, specification tables, and FAQs.
- **100% Browser-Local AI**: Face landmark alignment (`face_landmarker.task`) and background removal (`selfie_segmenter.tflite`) run via bundled MediaPipe WebAssembly — zero image uploads, zero API costs.
- **Studio Controls**: Zoom, drag-to-frame, auto/manual straighten, brightness balance, edge refinement, background color swatches, alignment guides, and hold-to-compare original.
- **Portal-Ready Exports**: Exact pixel JPG tuned under portal KB caps + 300 DPI 4×6 print sheet.

## Local Development
```bash
npm install
npm run dev
```

## Deploy Free on Cloudflare Pages
1. In the Cloudflare Dashboard, open **Workers & Pages → Create → Pages → Connect to Git**.
2. Select this repository (`bokit`).
3. Use these build settings:
   - **Framework preset**: `Next.js (Static HTML Export)` (or `None`)
   - **Build command**: `npm run build`
   - **Build output directory**: `out`
   - **Node version** (optional env var): `NODE_VERSION = 22`
4. Optional environment variables (set when you connect your custom domain):
   - `NEXT_PUBLIC_SITE_URL` = `https://yourdomain.com`
   - `NEXT_PUBLIC_CONTACT_EMAIL` = `hello@yourdomain.com`
5. Click **Save and Deploy**. Every future `git push` deploys automatically.

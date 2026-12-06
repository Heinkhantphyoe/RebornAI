# Reborn AI

> **Your Waste Could Be Someone Else's Treasure.**  
> *Give waste a second life. Give someone a better one.*

Reborn AI is an AI-powered waste transformation and social-impact discovery web app. Upload a photo of leftover materials—such as textile scraps, wood offcuts, clean plastic, scrap metal, or agricultural by-products—to identify likely material traits, explore practical reuse ideas, estimate environmental impact, and visualize a finished second-life product and story.

---

## Features

- **AI Waste Scanner (`/scan`)**: Drag-and-drop or capture a photo with optional quantity, unit (`kg`, `pieces`, `meters`, `bundles`), location, and notes. Includes 6 ready-to-run sample materials for instant offline/pitch demos or live Gemini analysis.
- **Discovery Results (`/results`)**:
  - Visual material identification with category, confidence badge, visible traits, and inline **Correct Material** re-analysis.
  - **Practical Reuse Possibilities (3)**: Realistic product ideas tailored to the material and potential community beneficiaries.
  - **Industry & Community Opportunities**: Suggested workshops, micro-recyclers, makers, and community groups.
  - **Environmental Impact Estimator**: Dynamic waste-diversion (`kg`) and avoided-emissions (`CO₂e`) range calculator.
- **Second Life Studio (`/studio`)**:
  - Side-by-side **Original Material → AI Concept Visual** comparison.
  - **Second-Life Visual Story Player**: Plays prepared `.mp4` demo videos for all 18 curated reuse ideas across the 6 presets, live AI-generated video when a video provider is configured, or an interactive 3-scene **Storyboard Motion Reel** fallback.
  - **Second-Life Story & Downloads**: Generates a headline, narrative, and social-impact quote with **Save Visual** (`.jpg`) and **Download Video** (`.mp4`) actions.
- **Zero-Auth Experience**: No login or signup required; active scan state is stored in browser `sessionStorage`.

---

## 6 Curated Demo Scenarios (18 Demo Videos)

| Material | Option 1 | Option 2 | Option 3 |
| --- | --- | --- | --- |
| Leftover Textile Scraps | `baby-shirt.mp4` | `grocery-pouch.mp4` | `cushion-cover.mp4` |
| Timber & Plywood Offcuts | `study-table.mp4` | `book-rack.mp4` | `plant-box.mp4` |
| Clean HDPE Plastic Material | `desk-organizer.mp4` | `hardware-bins.mp4` | `plant-markers.mp4` |
| Sheet & Scrap Metal Offcuts | `metal-tray.mp4` | `wall-tool-strip.mp4` | `alloy-recovery.mp4` |
| Agricultural Fiber By-Products | `seeding-pot.mp4` | `mulch-rings.mp4` | `mushroom-substrate.mp4` |
| Heavy Denim & Canvas Offcuts | `school-tote.mp4` | `work-apron.mp4` | `laptop-sleeve.mp4` |

---

## Tech Stack

- **Frontend**: React 19, TypeScript, Vite 6, Tailwind CSS v4, React Router v7, Lucide Icons
- **Backend / Serverless**: Vercel Functions (`api/*.ts`), served locally through a custom Vite dev/preview middleware (`vite.config.ts`)
- **AI Integrations**:
  - **Analysis & Stories**: Google Gemini (`@google/genai`)
  - **Concept Images**: Cloudflare Workers AI, OpenAI, fal.ai, or Gemini (with preset/storyboard fallbacks)
  - **Video Generation**: Krea AI, fal.ai, or Gemini Veo (with preset `.mp4` and Storyboard Motion Reel fallbacks)
- **Testing**: Vitest

---

## Getting Started

### Prerequisites

- **Node.js** 18+ and **npm**
- *(Optional)* A **Gemini API key** for live image analysis and story generation (the 6 instant demos work without any API keys)

### Installation

1. Install dependencies:
   ```bash
   npm install
   ```

2. Create your environment file from the example:
   ```bash
   cp .env.example .env.local
   ```
   *(Or on Windows PowerShell: `Copy-Item .env.example .env.local`)*

3. Configure your API keys in `.env.local` (or `.env`) as needed, then start the development server:
   ```bash
   npm run dev
   ```

---

## Environment Variables

| Variable | Default | Description |
| --- | --- | --- |
| `GEMINI_API_KEY` | — | Required for live `/api/analyze` material scanning and Gemini-generated stories |
| `GEMINI_TEXT_MODEL` | `gemini-4-neon` | Primary Gemini model used for material analysis and story generation |
| `GEMINI_TEXT_MODELS` | `gemini-4-neon,gemini-4-hydrogen,gemini-3.6-flash-lite,gemini-3.1-flash-lite,gemini-3-flash-live` | Comma-separated fallback list tried in order if a model is unavailable |
| `IMAGE_PROVIDER` | `none` | Concept image provider: `none`, `cloudflare`, `openai`, `fal`, or `gemini` |
| `IMAGE_MODEL` | `@cf/black-forest-labs/flux-1-schnell` | Model ID for the selected image provider |
| `CLOUDFLARE_ACCOUNT_ID` | — | Cloudflare account ID (when `IMAGE_PROVIDER=cloudflare`) |
| `CLOUDFLARE_API_TOKEN` | — | Cloudflare Workers AI token (when `IMAGE_PROVIDER=cloudflare`) |
| `IMAGE_API_KEY` | — | API key for `openai` or `fal` image providers |
| `VIDEO_PROVIDER` | `none` | Video provider: `none`, `krea`, `fal`, or `gemini` |
| `KREA_API_KEY` | — | Krea API token (when `VIDEO_PROVIDER=krea`) |
| `KREA_VIDEO_ENDPOINT` | `https://api.krea.ai/generate/video/alibaba/wan-3.0` | Krea video generation endpoint |
| `VIDEO_API_KEY` | — | API key for `fal` (or fallback token for `krea`) |
| `VIDEO_MODEL` | — | Model override for `fal` (e.g. `fal-ai/ltx-video`) or `gemini` (e.g. `veo-2.0-generate-001`) |

---

## Available Scripts

| Script | Command | Description |
| --- | --- | --- |
| Dev server | `npm run dev` | Starts Vite with local `/api/*` and `/demo/*` (with HTTP Range support) middleware |
| Typecheck | `npm run typecheck` | Runs TypeScript check (`tsc --noEmit`) |
| Tests | `npm test` | Runs Vitest unit and handler tests (`vitest run`) |
| Build | `npm run build` | Compiles TypeScript (`tsc -b`), bundles with Vite, and copies `demo/` to `dist/demo/` |
| Preview | `npm run preview` | Previews the production build locally |

---

## API Endpoints

- `POST /api/analyze` — Analyzes an uploaded base64 image with Gemini and returns structured material traits, 3 reuse ideas, and community/industry opportunities.
- `POST /api/generate-image` — Generates a second-life story with Gemini and a concept image via the configured `IMAGE_PROVIDER` (or falls back cleanly).
- `POST /api/generate-video` — Starts live video generation via `VIDEO_PROVIDER` or returns a prepared demo video / Storyboard Motion Reel fallback.
- `GET /api/video-status?op=...&provider=...` — Polls async video generation jobs for Krea AI or Gemini Veo.

---

## Project Structure

```text
Reborn/
├── api/                     # Vercel serverless API handlers
│   ├── _lib/gemini.ts       # Gemini client, system prompt, and image helpers
│   ├── __tests__/           # API handler tests
│   ├── analyze.ts
│   ├── generate-image.ts
│   ├── generate-video.ts
│   └── video-status.ts
├── demo/                    # Static sample assets copied to dist/demo on build
│   ├── images/              # Before/after photos for the 6 presets
│   └── videos/              # 18 transformation .mp4 demo videos (3 options × 6 materials)
├── src/
│   ├── components/          # Layout and TrustSafetyModal
│   ├── context/             # RebornContext session & API state provider
│   ├── data/                # 6 curated demoPresets & preset tests
│   ├── pages/               # HomePage, ScannerPage, ResultsPage, StudioPage
│   ├── types/               # Shared TypeScript interfaces
│   └── utils/               # Image compression & impactEstimator (+ tests)
├── vercel.json              # Vercel rewrites & function maxDuration config
└── vite.config.ts           # Vite config + local API & demo static/range server
```

---

## Deployment

The project is configured for **Vercel** via `vercel.json`:
- Serverless functions in `api/*.ts` are configured with `maxDuration: 60`.
- `npm run build` outputs the frontend bundle and copies `demo/` assets into `dist/demo/`.
- SPA rewrites in `vercel.json` route non-asset requests to `/index.html`.

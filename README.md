# ImportNow — Direct China-to-India Sourcing, Shipping & Customs Platform

A production-ready, multi-page React + TypeScript + Three.js web platform for **ImportNow** (`Shanghai Shengqiao Chain Trading Co., Ltd.` · Hyderabad & Shanghai). Built with a modular folder architecture, two interactive Three.js 3D experiences, a live Landed Cost Estimator, guided Canton Fair trip itineraries, searchable import guides, and WhatsApp quote workflows.

---

## Features

- **Brand & Visual System**: Custom `IMPORTNOW` wordmark with power/compass-circle SVG "O", Plus Jakarta Sans (`700/800`) + Inter + JetBrains Mono typography, crisp inline SVG flags for China (`CN`) and India (`IN`) across all OS/browsers, and a high-contrast `#FFFFFF / #F8F9FA / #0A0A0B / #E02424` palette.
- **Interactive 3D Earth Globe (Hero)**: Three.js globe centered on the China–India trade corridor with procedural satellite Earth texture, blue Fresnel atmospheric halo, pointer drag-to-rotate controls, curved luminous trade arcs with animated light pulses, and 3D-to-2D projected city pins (`Shanghai`, `Yiwu`, `Guangzhou`, `Nhava Sheva`, `Hyderabad`, `Chennai`).
- **6-Stage 3D Port-to-Port Shipping Simulation (`#how-it-works`)**: Full-viewport Three.js scene modeling Shanghai Port (red gantry cranes, red arched warehouses, container yards, waving Chinese flag), Chennai Port (charcoal gantry cranes, dark-roofed warehouses, waving Indian flag, inland delivery truck, hazy skyline), the branded `IMPORTNOW` container vessel with wake foam, and real-time mirrored water reflections. Synchronized to scroll, clickable stage controls (`1–6`), and `Auto-Sail Voyage` play/pause playback (`Day 0` → `Day 35`).
- **Interactive Landed Cost Estimator (`/services`)**: Real-time INR landed cost calculation across 6 product categories and 4 freight modes (`LCL Shared`, `20ft FCL`, `40ft HC`, `Express Air`), computing freight, Basic Customs Duty (BCD), Social Welfare Surcharge (SWS), IGST, clearing/inland haulage, and one-click WhatsApp quote lock-in.
- **China Business Trips (`/china-trips`)**: 7-day Canton Fair & wholesale hub itinerary (`Guangzhou`, `Foshan`, `Shenzhen`, `Yiwu`, `Macau`), Spring/Autumn departure schedules, inclusions checklist, and WhatsApp seat reservation form.
- **Import Guides Blog & Reader (`/blog`, `/blog/:slug`, `/article`)**: Searchable, category-filterable directory of 5 in-depth China-to-India import guides with Key Takeaways, structured sections, and related reading recommendations.

---

## Folder Structure

```text
├── LICENSE                     # MIT License
├── CONTRIBUTING.md             # Contribution & PR workflow guidelines
├── CODE_OF_CONDUCT.md          # Community code of conduct
├── SECURITY.md                 # Vulnerability reporting policy
├── .editorconfig               # Consistent cross-editor formatting rules
├── .github/                    # Issue templates, PR template & CI workflow
├── index.html                  # Document entry, SEO meta tags, Google Fonts
├── vercel.json                 # Clean client-side SPA routing for Vercel
├── package.json                # Dependencies, metadata & npm scripts
├── src/
│   ├── main.tsx                # React root bootstrap
│   ├── App.tsx                 # Multi-page router & scroll restoration
│   ├── index.css               # Tailwind CSS v4 tokens & animations
│   ├── data/                   # Typed domain data modules
│   │   ├── services.ts         # 6 service stages & shipping mode comparison
│   │   ├── hubs.ts             # 6 Chinese manufacturing hubs & marquee routes
│   │   ├── shipments.ts        # Recently delivered client containers & simulation stages
│   │   ├── blog.ts             # 5 full-length import guides & categories
│   │   ├── trips.ts            # 7-day Canton Fair itinerary & inclusions
│   │   └── faq.ts              # Pre-import FAQ accordion data
│   ├── scenes/                 # Three.js 3D modules & procedural texture generators
│   │   ├── HeroGlobe.tsx       # Interactive 3D trade corridor globe
│   │   ├── ShippingSimulation.tsx # 6-stage Shanghai → Chennai 3D voyage scene
│   │   ├── globeTextures.ts    # Procedural satellite Earth canvas texture
│   │   ├── oceanShader.ts      # 4K procedural Gerstner ocean, sky & Kelvin V-wake shader
│   │   └── portTextures.ts     # Hull lettering, container, lorry, flag & water normal textures
│   ├── components/             # Reusable UI components
│   │   ├── Logo.tsx            # IMPORTNOW power-circle SVG wordmark
│   │   ├── Flags.tsx           # Crisp inline SVG China & India flags
│   │   ├── Navbar.tsx          # Sticky header with responsive mobile menu
│   │   ├── Footer.tsx          # 5-column dark obsidian footer
│   │   ├── WhatsAppFloat.tsx   # Floating bottom-right WhatsApp quick action
│   │   ├── BusinessLicenceCard.tsx # 3D-tilted Shanghai company licence parchment card
│   │   ├── QuoteForm.tsx       # Validated sourcing quote form wired to WhatsApp
│   │   ├── CostEstimator.tsx   # Interactive landed cost calculator widget
│   │   └── FaqAccordion.tsx    # Accessible collapsible FAQ list
│   ├── pages/                  # Route-level page views
│   │   ├── HomePage.tsx        # 12-section flagship landing page
│   │   ├── ServicesPage.tsx    # Deep-dive process, comparison table & cost estimator
│   │   ├── ChinaTripsPage.tsx  # 7-day Canton Fair itinerary & reservation form
│   │   ├── BlogPage.tsx        # Searchable & filterable import guides directory
│   │   └── ArticlePage.tsx     # Dynamic slug-based article reader
│   └── utils/                  # Pure business logic + unit tests
│       ├── costEstimator.ts    # Deterministic INR landed cost math
│       ├── costEstimator.test.ts # Node test suite for estimator math
│       ├── whatsapp.ts         # WhatsApp deep-link payload builders
│       ├── whatsapp.test.ts    # Node test suite for WhatsApp formatting
│       └── webgl.ts            # Software-WebGL detection & frame pacing helper
```

---

## Tech Stack

- **Frontend**: React 19, TypeScript, Vite 8, React Router v7
- **Styling**: Tailwind CSS v4, Lucide React icons
- **3D Graphics**: Three.js (procedural PBR materials, custom Fresnel shaders, `InstancedMesh` container yards, mirrored water reflections, software-WebGL safe pacing)
- **Testing**: Built-in `node:test` runner via `tsx`

---

## Local Development

### Prerequisites

- **Node.js** `>= 20.0.0`
- **npm** `>= 10.0.0`

```bash
# 1. Install dependencies
npm install

# 2. Typecheck
npm run lint

# 3. Run unit tests for landed cost estimator and WhatsApp builders
npm test

# 4. Start local dev server on port 3000
npm run dev

# 5. Build for production
npm run build
```

---

## Deploying to Vercel

1. Push this repository to GitHub.
2. Import the repository in [Vercel](https://vercel.com/new).
3. Keep the auto-detected **Vite** framework preset (`Build Command: npm run build`, `Output Directory: dist`).
4. Deploy — `vercel.json` automatically handles clean SPA routes (`/services`, `/china-trips`, `/blog`, `/blog/:slug`, `/article`).

---

## Architecture & Workflow Summary

1. **Design System Extraction**: Mapped typography (`Plus Jakarta Sans` + `Inter`), color tokens (`#FFFFFF`, `#F8F9FA`, `#0A0A0B`, `#E02424`), spacing rhythm, and component hierarchy directly from the ImportNow reference specifications.
2. **Modular Decomposition**: Separated pure financial calculations (`costEstimator.ts`), WhatsApp message formatting (`whatsapp.ts`), static catalog datasets (`src/data/*`), procedural Three.js renderers (`src/scenes/*`), and page shells (`src/pages/*`).
3. **Procedural 3D Asset Engineering**: Built zero-dependency procedural textures (`CanvasTexture`) and custom GLSL shaders for Earth geography, 4K ocean waves & Kelvin V-wake, ship hull branding (`IMPORTNOW`), corrugated container panels, and waving flags—eliminating external CDN dependencies and ensuring instant load times.
4. **Automated Verification**: Verified pure business logic via `node:test`, verified TypeScript & Vite compilation, and inspected rendered desktop/mobile viewports and interactive 3D states in headless Chromium.

---

## Contributing & Security

- Please read [CONTRIBUTING.md](./CONTRIBUTING.md) and our [Code of Conduct](./CODE_OF_CONDUCT.md) before opening a pull request.
- To report a security issue privately, see [SECURITY.md](./SECURITY.md).

---

## License

This project is licensed under the [MIT License](./LICENSE) — Copyright © 2026 **Akash Injeti**.


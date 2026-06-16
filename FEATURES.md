# Pallet Freight Estimator — Feature Documentation

Complete guide to how each feature works and which files implement it.

---

## Table of Contents

1. [Architecture Overview](#1-architecture-overview)
2. [Application Shell & Navigation](#2-application-shell--navigation)
3. [LTL Freight Estimator (Home Page)](#3-ltl-freight-estimator-home-page)
4. [Container Packing Planner](#4-container-packing-planner)
5. [Packing Advisor Chatbot](#5-packing-advisor-chatbot)
6. [ImprintID Product Lookup](#6-imprintid-product-lookup)
7. [NMFC & Freight Class Engine](#7-nmfc--freight-class-engine)
8. [Live LTL Quote Engine](#8-live-ltl-quote-engine)
9. [Pallet Planning Engine](#9-pallet-planning-engine)
10. [Saved Shipments (Database)](#10-saved-shipments-database)
11. [API Routes Reference](#11-api-routes-reference)
12. [State Management](#12-state-management)
13. [Types & Validation](#13-types--validation)
14. [Deployment Files](#14-deployment-files)
15. [Complete File Index](#15-complete-file-index)

---

## 1. Architecture Overview

```mermaid
flowchart TB
  subgraph UI [Pages & Components]
    Layout[src/app/layout.tsx]
    Home[src/app/page.tsx]
    Container[src/app/container-packing/page.tsx]
    Chatbot[src/components/chat/packing-advisor-chatbot.tsx]
  end

  subgraph State [Client State]
    EstStore[src/store/estimator-store.ts]
    ContStore[src/store/container-packing-store.ts]
  end

  subgraph Engine [Business Logic]
    Estimator[src/lib/freight/estimator.ts]
    Pallet[src/lib/freight/pallet.ts]
    Class[src/lib/freight/freight-class.ts]
    LTL[src/lib/freight/ltl-rate-engine.ts]
    PackEng[src/lib/container/packing-engine.ts]
    Advisor[src/lib/packing-advisor/advise.ts]
  end

  subgraph API [Next.js API Routes]
    Estimate[/api/estimate]
    LiveQuote[/api/quote/live]
    Shipments[/api/shipments]
    ContainerPack[/api/container/pack]
    PackingAdvisor[/api/packing-advisor]
    ImprintID[/api/imprintid/*]
  end

  subgraph Data [Data Layer]
    Prisma[src/lib/prisma.ts]
    PG[(PostgreSQL / Neon)]
    JSON[src/data/*.json]
  end

  Layout --> Home
  Layout --> Container
  Layout --> Chatbot
  Home --> EstStore
  Container --> ContStore
  EstStore --> Estimator
  Estimator --> Pallet
  Estimator --> Class
  EstStore --> LiveQuote
  LiveQuote --> LTL
  ContStore --> PackEng
  Chatbot --> PackingAdvisor
  PackingAdvisor --> Advisor
  Shipments --> Prisma
  Prisma --> PG
  Class --> JSON
  Advisor --> ImprintID
```

**Stack:** Next.js 14 (App Router) · TypeScript · Tailwind CSS · Zustand · React Hook Form · Zod · Prisma · PostgreSQL

---

## 2. Application Shell & Navigation

### What it does
- Wraps every page with theme support, global navigation, and the floating Packing Advisor chatbot.
- Provides links between **LTL Freight Estimator** (`/`) and **Container Packing** (`/container-packing`).

### How it works
1. `layout.tsx` loads fonts, global CSS, `ThemeProvider`, `AppNav`, page content, and `PackingAdvisorChatbot`.
2. `AppNav` reads the current path and highlights the active module.
3. `ThemeToggle` switches light/dark mode via `next-themes`.

### Files

| File | Role |
|------|------|
| `src/app/layout.tsx` | Root layout, metadata, global providers |
| `src/app/globals.css` | Tailwind + CSS variables (colors, radius) |
| `src/components/layout/app-nav.tsx` | Top navigation bar |
| `src/components/theme-provider.tsx` | Theme context wrapper |
| `src/components/theme-toggle.tsx` | Light/dark toggle button |
| `src/app/error.tsx` | Route-level error boundary |
| `src/app/global-error.tsx` | Root error boundary |
| `src/app/not-found.tsx` | 404 page |

---

## 3. LTL Freight Estimator (Home Page)

**Route:** `/`  
**Entry:** `src/app/page.tsx` → `FreightDashboard`

### 3.1 Shipment Input Form

**What it does**  
Collects commodity, carton, pallet, lane, and accessorial data. Form starts empty except fixed defaults.

**Fixed defaults**
- Ship from ZIP: `20109`
- Pallet: 48×40 in, 20 lbs tare, 96 in max height
- Pickup date: today + 3 days

**How it works**
1. `ShipmentForm` uses React Hook Form + Zod (`shipmentInputSchema`).
2. On every valid field change, parsed data flows to `useEstimatorStore.setInput()`.
3. Store recalculates `estimate` via `estimateShipment()`.
4. ImprintID lookup and NMFC catalog picker auto-fill fields via `setValue()`.

**Files**

| File | Role |
|------|------|
| `src/components/estimator/shipment-form.tsx` | Main form UI |
| `src/lib/validations/shipment.ts` | Zod schema for all shipment fields |
| `src/store/estimator-store.ts` | Form state + estimate + live quote |
| `src/types/freight.ts` | `FreightEstimatorInput`, `FreightEstimate` types |

---

### 3.2 Pallet Layout Visualization

**What it does**  
Shows 2D top-down and 3D stacked views of cartons on each pallet. Supports drag-and-drop for visual experimentation (does not change calculations).

**How it works**
1. Reads `estimate.placements` and `estimate.pallets` from Zustand store.
2. `calculatePalletPlan()` in `pallet.ts` produces box positions per layer/pallet.
3. Shows empty state until shipment details are calculated.

**Files**

| File | Role |
|------|------|
| `src/components/estimator/pallet-visualization.tsx` | 2D/3D pallet views |
| `src/lib/freight/pallet.ts` | Layer layout + multi-pallet placement engine |
| `src/lib/freight/empty-estimate.ts` | Zero-state estimate before user input |

---

### 3.3 Quote Summary Card

**What it does**  
Displays pallet count, freight class, weight breakdown, density, accessorials, and live linehaul price.

**Weight breakdown**
- **Product weight** = total cartons × box weight
- **Pallet weight** = pallet tare (20 lbs) × number of pallets
- **Total shipment weight** = product + pallet (used for quoting & density)

**How it works**
1. Subscribes to `estimate`, `input`, `liveQuote` from store.
2. `buildQuoteConfidence()` scores quote reliability.
3. When ship-from + ship-to ZIPs are valid, live quote price appears.

**Files**

| File | Role |
|------|------|
| `src/components/estimator/summary-card.tsx` | Summary UI |
| `src/lib/freight/quote-confidence.ts` | Routing validation + confidence scoring |
| `src/lib/freight/density.ts` | Cubic feet + lbs/ft³ density math |
| `src/lib/utils.ts` | `formatNumber()` helper |

---

### 3.4 Live Quote Auto-Sync

**What it does**  
Automatically refreshes the linehaul quote when lane, weight, class, or accessorials change.

**How it works**
1. `useLiveQuoteSync()` builds a stable cache key via `buildLiveQuoteKey()`.
2. Debounces 450 ms, then POSTs to `/api/quote/live`.
3. Store updates `liveQuote` and `estimate.quoteConfidence`.

**Files**

| File | Role |
|------|------|
| `src/components/estimator/use-live-quote-sync.ts` | Client-side quote polling hook |
| `src/components/estimator/freight-dashboard.tsx` | Mounts the sync hook |
| `src/lib/freight/live-quote-key.ts` | Stable hash key for quote requests |
| `src/app/api/quote/live/route.ts` | Live quote API endpoint |

---

### 3.5 Accessorials

**What it does**  
Checkbox list for LTL special services (liftgate, residential, inside delivery, etc.) that add surcharges to the quote.

**Files**

| File | Role |
|------|------|
| `src/lib/freight/accessorials.ts` | Accessorial definitions + surcharge helpers |
| `src/components/estimator/shipment-form.tsx` | Checkbox UI (Lane & accessorials section) |
| `src/lib/freight/ltl-rate-engine.ts` | Applies accessorial dollar amounts to quote |

---

## 4. Container Packing Planner

**Route:** `/container-packing`  
**Entry:** `src/app/container-packing/page.tsx` → `ContainerPackingDashboard`

### What it does
Plans how many ready-to-ship cartons fit inside a shipping container (20ft, 40ft, high-cube). Supports mixed SKU loads, CBM calculation, step animation, and printable packing slips.

### How it works
1. User selects container preset and enters carton lines (L×W×H, weight, quantity).
2. `useContainerPackingStore` calls `packContainer()` on every change.
3. `packing-engine.ts` runs a first-fit-decreasing 3D bin packer.
4. `ContainerVisualization` animates placement sequence.
5. `PackingSlip` renders a printable load list including overflow cartons.

### Files

| File | Role |
|------|------|
| `src/app/container-packing/page.tsx` | Page entry |
| `src/components/container/container-packing-dashboard.tsx` | Layout shell |
| `src/components/container/container-packing-form.tsx` | Container + box input form |
| `src/components/container/container-summary.tsx` | CBM, weight, fill % stats |
| `src/components/container/container-visualization.tsx` | 3D/sequence visualization |
| `src/components/container/packing-slip.tsx` | Printable packing slip |
| `src/store/container-packing-store.ts` | Zustand store for container module |
| `src/lib/container/packing-engine.ts` | 3D bin packing algorithm |
| `src/lib/container/cbm.ts` | Cubic meter calculations |
| `src/types/container-packing.ts` | Container/box/plan types |
| `src/app/api/container/pack/route.ts` | Server-side pack API (optional POST) |

---

## 5. Packing Advisor Chatbot

**Location:** Floating button bottom-right on every page (via `layout.tsx`)

### What it does
Accepts a product description or weblink and recommends:
- Units per box
- Ideal carton dimensions (L×W×H)
- Carton weight
- Packing layout (units per layer × layers)

**Example input:** `20 oz tumbler, product size 6.6" H x 3.5" W`  
**Example output:** 48 units in 24×16×16 carton, ~37.5 lbs

### How it works
1. User message POSTs to `/api/packing-advisor`.
2. `parseProductInput()` handles three input paths:
   - **URL/SKU** → ImprintID lookup (`lookupImprintIdProduct`)
   - **Description with dimensions** → regex parser
   - **Product keywords** (tumbler, mug, etc.) → industry defaults
3. `recommendBox()` tries standard carton sizes and grid-packs units in 3D.
4. Response renders as a structured card in the chat UI.

### Files

| File | Role |
|------|------|
| `src/components/chat/packing-advisor-chatbot.tsx` | Floating chat UI |
| `src/app/api/packing-advisor/route.ts` | API endpoint |
| `src/lib/packing-advisor/advise.ts` | Orchestrates parse + recommend |
| `src/lib/packing-advisor/parse-input.ts` | Description/URL parsing |
| `src/lib/packing-advisor/box-engine.ts` | Carton fit algorithm |
| `src/lib/packing-advisor/types.ts` | Advisor types |

---

## 6. ImprintID Product Lookup

### What it does
Loads carton specs (units/box, dimensions, weight) from an ImprintID product URL or SKU and auto-fills the shipment form.

### How it works
1. User pastes URL or SKU in `ImprintIdProductLookup`.
2. Client calls `GET /api/imprintid/product?q=...`.
3. Server extracts SKU from URL (`url.ts`), checks local catalog (`imprintid-catalog.json`), optionally scrapes product page HTML (`parser.ts`), merges results (`lookup.ts`).
4. Form fields update via React Hook Form `setValue()`.

**Search:** `GET /api/imprintid/search?q=...` filters the local catalog.

### Files

| File | Role |
|------|------|
| `src/components/estimator/imprintid-product-lookup.tsx` | Form lookup UI |
| `src/app/api/imprintid/product/route.ts` | Product lookup API |
| `src/app/api/imprintid/search/route.ts` | Catalog search API |
| `src/lib/imprintid/lookup.ts` | Catalog + scrape merge logic |
| `src/lib/imprintid/parser.ts` | HTML scraping for dimensions/weight |
| `src/lib/imprintid/url.ts` | SKU extraction from ImprintID URLs |
| `src/lib/imprintid/catalog.ts` | Local catalog search helpers |
| `src/lib/imprintid/types.ts` | `ImprintIdProductSpec` type |
| `src/data/imprintid-catalog.json` | Seed product specs |

---

## 7. NMFC & Freight Class Engine

### What it does
Determines LTL freight class using NMFC catalog items, density-based rating (NMFC Item 170), or manual override.

### Priority order
1. **Entered class** — user types a class override
2. **Density-based NMFC** — catalog item flagged `densityBased: true` → 13-sub density table
3. **Fixed NMFC class** — catalog item with a default class
4. **Name fallback** — commodity name keyword matching

### How it works
1. `CommodityCatalogPicker` sets `commodityCatalogId`, name, category, NMFC code.
2. `estimateShipment()` computes density from total weight ÷ cubic feet.
3. `estimateFreightClass()` resolves class via `nmfc-catalog.ts`.
4. Result shown in summary as class + density sub (if applicable).

### Files

| File | Role |
|------|------|
| `src/components/estimator/commodity-catalog-picker.tsx` | Catalog dropdown UI |
| `src/lib/freight/nmfc-catalog.ts` | NMFC catalog + 13-sub density table |
| `src/lib/freight/freight-class.ts` | Class resolution logic |
| `src/lib/freight/density.ts` | Density = weight / cubic feet |
| `src/data/nmfc-commodity-catalog.json` | NMFC inventory catalog data |

---

## 8. Live LTL Quote Engine

### What it does
Calculates an estimated linehaul price from lane distance, shipment weight, freight class, pallet count, and accessorials. No external carrier API — internal calibrated CWT model.

### Formula (simplified)
```
cwt = totalWeight / 100
classFactor = (freightClass / 70) ^ 0.8
mileFactor = 12.08 + 10.91 × (miles / 1000)
linehaul = cwt × mileFactor × classFactor
price = max($185 minimum, linehaul + pallet handling + accessorials)
```

### Requirements
- Valid 5-digit **ship-from** ZIP (default `20109`)
- Valid 5-digit **ship-to** ZIP
- Complete shipment details (units, box dims, weight)

### Files

| File | Role |
|------|------|
| `src/lib/freight/ltl-rate-engine.ts` | CWT pricing model + accessorial surcharges |
| `src/lib/freight/lane-distance.ts` | ZIP centroid lookup + haversine miles + transit days |
| `src/lib/freight/live-quote.ts` | Quote service wrapper |
| `src/lib/freight/cost-estimator.ts` | Placeholder cost range (pre-quote fallback) |
| `src/lib/freight/carrier-integrations.ts` | Stub adapters for future carrier APIs |
| `src/app/api/quote/live/route.ts` | Live quote endpoint |
| `src/app/api/estimate/route.ts` | Full estimate + quote + carrier stub endpoint |

---

## 9. Pallet Planning Engine

### What it does
Core calculation pipeline for the LTL estimator.

### Pipeline

```mermaid
flowchart LR
  Input[FreightEstimatorInput] --> PalletPlan[calculatePalletPlan]
  PalletPlan --> Layer[calculateLayerLayout]
  Layer --> Multi[Multi-pallet distribution]
  Multi --> Weight[productWeight + palletWeight]
  Weight --> Density[density lbs/ft³]
  Density --> Class[estimateFreightClass]
  Class --> Cost[estimatePlaceholderCost]
  Class --> Output[FreightEstimate]
  Cost --> Output
```

### Key calculations (`pallet.ts`)
- **Layer layout:** Dynamic shelf packing with carton rotation + overhang allowance
- **Stack height:** Respects `maxPalletHeight` (96 in) and `stackable` flag
- **Per-pallet summaries:** Box count, layers, height, weight (includes 20 lb pallet tare)
- **Multi-pallet:** Splits total cartons across pallets when one pallet fills up

### Files

| File | Role |
|------|------|
| `src/lib/freight/estimator.ts` | Main orchestrator — ties all engines together |
| `src/lib/freight/pallet.ts` | Pallet layer + placement + per-pallet summaries |
| `src/lib/freight/empty-estimate.ts` | Empty state before form is filled |

---

## 10. Saved Shipments (Database)

### What it does
Persists calculated shipments to PostgreSQL via Prisma. Requires `DATABASE_URL` (Neon on Vercel).

### How it works
- `GET /api/shipments` — lists last 25 shipments
- `POST /api/shipments` — validates input, runs `estimateShipment()`, saves to `Shipment` table

### Files

| File | Role |
|------|------|
| `src/app/api/shipments/route.ts` | CRUD API |
| `src/lib/prisma.ts` | Prisma client singleton |
| `prisma/schema.prisma` | Database models (User, Shipment, Commodity, etc.) |
| `prisma/seed.ts` | Sample seed data |

> **Note:** The UI does not yet expose a "Save shipment" button — the API and schema are ready for integration.

---

## 11. API Routes Reference

| Endpoint | Method | Purpose | Key files |
|----------|--------|---------|-----------|
| `/api/estimate` | POST | Full estimate + live quote + carrier stubs | `estimator.ts`, `live-quote.ts` |
| `/api/quote/live` | POST | Live linehaul quote only | `ltl-rate-engine.ts` |
| `/api/shipments` | GET, POST | List / save shipments | `prisma.ts`, `estimator.ts` |
| `/api/container/pack` | POST | Server-side container pack | `packing-engine.ts` |
| `/api/packing-advisor` | POST | Chatbot box recommendation | `packing-advisor/*` |
| `/api/imprintid/product` | GET | ImprintID product lookup | `imprintid/lookup.ts` |
| `/api/imprintid/search` | GET | ImprintID catalog search | `imprintid/catalog.ts` |

All POST routes validate input with `shipmentInputSchema` (except packing-advisor and container pack which have their own schemas).

---

## 12. State Management

### Estimator store (`useEstimatorStore`)

| Field | Purpose |
|-------|---------|
| `input` | Current `FreightEstimatorInput` |
| `estimate` | Computed `FreightEstimate` |
| `liveQuote` | Latest linehaul quote result |
| `liveQuoteStatus` | `idle` · `loading` · `success` · `error` |
| `setInput()` | Updates input + recalculates estimate |
| `refreshLiveQuote()` | Calls `/api/quote/live` |
| `resetForm()` | Clears to empty defaults |

**File:** `src/store/estimator-store.ts`

### Container packing store (`useContainerPackingStore`)

| Field | Purpose |
|-------|---------|
| `container` | Container dimensions preset |
| `boxes` | Carton line items |
| `plan` | Computed pack plan |
| `animationStep` | Visualization step index |
| `setContainer()` / `setBoxes()` | Updates + recalculates plan |

**File:** `src/store/container-packing-store.ts`

---

## 13. Types & Validation

| File | Contents |
|------|----------|
| `src/types/freight.ts` | All LTL types: input, estimate, pallet plan, live quote |
| `src/types/container-packing.ts` | Container, box, placement, plan types |
| `src/lib/validations/shipment.ts` | Zod schema for shipment form + API validation |

---

## 14. Deployment Files

| File | Purpose |
|------|---------|
| `vercel.json` | Vercel build config (`npm run vercel-build`) |
| `Procfile` | Heroku release + web commands |
| `package.json` | Scripts: `vercel-build`, `heroku-postbuild`, Node 20 engine |
| `.env.example` | `DATABASE_URL` + `DIRECT_URL` for Neon |
| `prisma/schema.prisma` | `directUrl` for serverless migrations |

**Live URL:** https://pallet-freight-estimator.vercel.app  
**GitHub:** https://github.com/yashwanth5251/abc

---

## 15. Complete File Index

### Pages
```
src/app/page.tsx                          → LTL estimator (home)
src/app/container-packing/page.tsx        → Container packing
src/app/layout.tsx                        → Root layout
```

### Estimator components
```
src/components/estimator/freight-dashboard.tsx
src/components/estimator/shipment-form.tsx
src/components/estimator/summary-card.tsx
src/components/estimator/pallet-visualization.tsx
src/components/estimator/commodity-catalog-picker.tsx
src/components/estimator/imprintid-product-lookup.tsx
src/components/estimator/use-live-quote-sync.ts
```

### Container components
```
src/components/container/container-packing-dashboard.tsx
src/components/container/container-packing-form.tsx
src/components/container/container-summary.tsx
src/components/container/container-visualization.tsx
src/components/container/packing-slip.tsx
```

### Chatbot
```
src/components/chat/packing-advisor-chatbot.tsx
```

### Freight engine (lib)
```
src/lib/freight/estimator.ts              ← Main orchestrator
src/lib/freight/pallet.ts                 ← Pallet layout
src/lib/freight/freight-class.ts          ← Class resolution
src/lib/freight/nmfc-catalog.ts           ← NMFC data + density table
src/lib/freight/density.ts                ← Cubic feet + density
src/lib/freight/ltl-rate-engine.ts        ← Linehaul pricing
src/lib/freight/lane-distance.ts          ← ZIP → miles
src/lib/freight/live-quote.ts             ← Quote service
src/lib/freight/live-quote-key.ts         ← Quote cache key
src/lib/freight/quote-confidence.ts       ← Confidence scoring
src/lib/freight/accessorials.ts           ← Accessorial definitions
src/lib/freight/cost-estimator.ts         ← Placeholder cost range
src/lib/freight/carrier-integrations.ts   ← Future carrier stubs
src/lib/freight/empty-estimate.ts         ← Empty estimate state
```

### Container engine (lib)
```
src/lib/container/packing-engine.ts
src/lib/container/cbm.ts
```

### Packing advisor (lib)
```
src/lib/packing-advisor/advise.ts
src/lib/packing-advisor/parse-input.ts
src/lib/packing-advisor/box-engine.ts
src/lib/packing-advisor/types.ts
```

### ImprintID (lib)
```
src/lib/imprintid/lookup.ts
src/lib/imprintid/parser.ts
src/lib/imprintid/url.ts
src/lib/imprintid/catalog.ts
src/lib/imprintid/types.ts
```

### Data files
```
src/data/nmfc-commodity-catalog.json      ← NMFC inventory items
src/data/imprintid-catalog.json           ← ImprintID product seed data
```

### API routes
```
src/app/api/estimate/route.ts
src/app/api/quote/live/route.ts
src/app/api/shipments/route.ts
src/app/api/container/pack/route.ts
src/app/api/packing-advisor/route.ts
src/app/api/imprintid/product/route.ts
src/app/api/imprintid/search/route.ts
```

### Shared UI
```
src/components/ui/button.tsx
src/components/ui/card.tsx
src/components/ui/input.tsx
src/components/ui/label.tsx
src/components/ui/badge.tsx
src/components/ui/table.tsx
src/lib/utils.ts
```

---

## Quick Reference: Feature → Files

| Feature | Primary files |
|---------|---------------|
| Shipment form | `shipment-form.tsx`, `estimator-store.ts`, `shipment.ts` (validation) |
| Pallet calculation | `estimator.ts` → `pallet.ts` |
| Freight class | `freight-class.ts` → `nmfc-catalog.ts` |
| Live linehaul quote | `use-live-quote-sync.ts` → `/api/quote/live` → `ltl-rate-engine.ts` |
| Pallet visualization | `pallet-visualization.tsx` ← `pallet.ts` placements |
| NMFC catalog picker | `commodity-catalog-picker.tsx` + `nmfc-commodity-catalog.json` |
| ImprintID lookup | `imprintid-product-lookup.tsx` → `/api/imprintid/product` |
| Container packing | `container-packing-store.ts` → `packing-engine.ts` |
| Packing chatbot | `packing-advisor-chatbot.tsx` → `/api/packing-advisor` |
| Save shipments | `/api/shipments` → `prisma.ts` → `schema.prisma` |
| Theme / nav | `layout.tsx`, `app-nav.tsx`, `theme-toggle.tsx` |

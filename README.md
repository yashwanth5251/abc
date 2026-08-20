# Pallet Freight Estimator

A modern full-stack LTL shipment estimator for pallet planning, freight-class approximation, shipment weight, palletized dimensions, and visual carton layout.

## Stack

- React 18 (Vite), TypeScript, Tailwind CSS, shadcn/ui-style components
- Express API server
- React Router for client routing
- PostgreSQL and Prisma ORM
- Zustand state management
- React Hook Form and Zod validation
- HTML/CSS pallet visualization with drag-and-drop layout exploration

## Getting Started

```bash
npm install
cp .env.example .env
npm run prisma:generate
npm run prisma:migrate
npm run prisma:seed
npm run dev
```

For complete requirements, database setup, run commands, API details, and troubleshooting, see [`RUNNING.md`](./RUNNING.md).

## Example Scenario

The default estimator values support:

- 500 Tumblers
- 50 units per carton
- 24 x 16 x 16 inch carton
- 38 lbs per carton

Expected planning output includes 10 cartons, 5 cartons per pallet layer, 2 rows required, 1 pallet, and 400 lbs total shipment weight.

## API Routes

- `POST /api/estimate` returns an estimate without saving.
- `GET /api/shipments` lists recent saved shipments.
- `POST /api/shipments` calculates and stores a shipment.
- `GET /api/imprintid/product?q=SKU_OR_URL` loads carton specs from [ImprintID](https://www.imprintid.com/).
- `GET /api/imprintid/search?q=query` searches the local ImprintID product catalog.

Imported ImprintID fields (`unitsPerBox`, weight, box dimensions) auto-fill the form and remain fully editable. Extend the catalog in `src/data/imprintid-catalog.json`.

Carrier integrations are intentionally isolated in `src/lib/freight/carrier-integrations.ts` for future FedEx Freight, XPO, Estes, Old Dominion, and UPS Freight adapters.

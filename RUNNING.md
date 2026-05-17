# Pallet Freight Estimator: Requirements and Run Guide

This document explains everything needed to install, configure, run, and verify the Pallet Freight Estimator application.

## 1. Project Requirements

### Required Software

- Node.js 20.12 or newer
  - Current project uses Prisma `6.19.3`, which works with Node 20.12.
  - Prisma 7 requires Node 20.19+, so do not upgrade Prisma unless Node is upgraded first.
- npm 10 or newer
- PostgreSQL 14 or newer
- Git, optional but recommended

### Main Frameworks and Libraries

- Next.js 14
- React 18
- TypeScript
- Tailwind CSS
- Prisma ORM
- PostgreSQL
- Zustand
- React Hook Form
- Zod
- next-themes
- lucide-react

## 2. Folder Structure

```text
Freight_Project/
  prisma/
    schema.prisma        # Database models
    seed.ts              # Sample commodity and pallet seed data
  src/
    app/
      api/
        estimate/route.ts    # Estimate API route
        shipments/route.ts   # Saved shipment API route
      globals.css
      layout.tsx
      page.tsx
    components/
      estimator/         # Dashboard, form, summary, visualization
      ui/                # Reusable UI components
    lib/
      freight/           # Pallet, density, class, cost, carrier utilities
      validations/       # Zod schemas
      prisma.ts          # Prisma client
      utils.ts
    store/
      estimator-store.ts # Zustand store
    types/
      freight.ts
```

## 3. Environment Setup

Create a local environment file:

```bash
cp .env.example .env
```

Default database URL:

```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/pallet_freight_estimator?schema=public"
```

Update the username, password, host, port, or database name if your PostgreSQL setup is different.

## 4. Database Setup

Make sure PostgreSQL is running, then create the database if it does not already exist:

```bash
createdb pallet_freight_estimator
```

Install packages:

```bash
npm install
```

Generate the Prisma client:

```bash
npm run prisma:generate
```

Run database migrations:

```bash
npm run prisma:migrate
```

Seed sample data:

```bash
npm run prisma:seed
```

Seed data includes:

- Tumblers, class 125
- Electronics, class 150
- Furniture, class 175
- Metal Parts, class 70
- Standard 48x40 pallet configuration

## 5. Run the App Locally

Start the development server:

```bash
npm run dev
```

Open the app in your browser:

```text
http://localhost:3000
```

The default form values load the example shipment:

- 500 Tumblers
- 50 units per carton
- 24 x 16 x 16 inch carton
- 38 lbs per carton

Expected output:

- 10 cartons
- 5 cartons per row/layer
- 2 rows required
- 1 pallet
- 380 lbs product weight
- 20 lbs pallet weight
- 400 lbs total shipment weight
- Freight class 125

## 6. Available npm Scripts

```bash
npm run dev
```

Runs the local development server.

```bash
npm run build
```

Builds the production app and checks TypeScript validity.

```bash
npm run start
```

Runs the production build after `npm run build`.

```bash
npm run lint
```

Runs Next.js ESLint checks.

```bash
npm run prisma:generate
```

Generates the Prisma client.

```bash
npm run prisma:migrate
```

Creates/applies database migrations.

```bash
npm run prisma:seed
```

Loads sample data into PostgreSQL.

## 7. API Endpoints

### Estimate Shipment

```http
POST /api/estimate
```

Calculates a shipment estimate without saving it.

### List Saved Shipments

```http
GET /api/shipments
```

Returns recent saved shipment records.

### Save Shipment

```http
POST /api/shipments
```

Calculates and saves a shipment record.

## 8. Production Run

Build the app:

```bash
npm run build
```

Start the production server:

```bash
npm run start
```

The app will run on:

```text
http://localhost:3000
```

## 9. Troubleshooting

### Prisma Version Error

If you see a message saying Prisma requires Node 20.19+, you likely installed Prisma 7. This project is pinned to Prisma 6 because the current local Node version is Node 20.12.

Fix:

```bash
npm install @prisma/client@6
npm install -D prisma@6
npm run prisma:generate
```

### Database Connection Error

Check that PostgreSQL is running and that `.env` has the correct `DATABASE_URL`.

Test database connection manually:

```bash
psql "postgresql://postgres:postgres@localhost:5432/pallet_freight_estimator?schema=public"
```

### Missing Tables

Run:

```bash
npm run prisma:migrate
npm run prisma:seed
```

### Port Already in Use

Run Next.js on another port:

```bash
npm run dev -- -p 3001
```

Then open:

```text
http://localhost:3001
```

## 10. Verification Checklist

Before considering the project ready, run:

```bash
npm run prisma:generate
npm run lint
npm run build
```

If all commands pass, the app is ready to run locally or deploy.

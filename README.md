# Deal Compass MVP

This Next.js + Prisma project delivers a lightweight matching experience for investment bankers. It lets users:

- land on a marketing page that sets context, trust, and calls to action
- capture mandate inputs (check size, EBITDA, revenue, financing preferences, sectors, scenarios)
- run a server-side scoring algorithm against a SQLite dataset of capital providers
- review the top match, five close matches, and blurred previews of additional providers
- download the selected visible providers as a CSV for quick sharing or Excel import

## Tech Stack

- [Next.js 15 (App Router)](https://nextjs.org/) with Tailwind for UI
- [Prisma](https://www.prisma.io/) as the ORM with a local SQLite database
- TypeScript throughout the app for type safety

## Getting Started

1. **Install dependencies**
   ```bash
   cd web
   npm install
   ```

2. **Apply the database schema** (creates `dev.db` under `prisma/`)
   ```bash
   npx prisma migrate dev --name init
   ```

3. **Seed the sample capital provider data**
   ```bash
   npm run db:seed
   ```

4. **Start the development server**
   ```bash
   npm run dev
   ```
   The app will be available at [http://localhost:3000](http://localhost:3000).

## Demo Workflow

- Visit `/` for the landing experience.
- Navigate to `/search` to input mandate details and trigger the matching API.
- Select any visible providers and click **Export selected** to download a CSV.

## Project Structure Highlights

- `src/app/page.tsx` – marketing landing page
- `src/app/search/page.tsx` – client-side search form and result rendering
- `src/app/api/search/route.ts` – server route that pulls providers, scores them, and returns structured results
- `src/lib/matching.ts` – scoring utilities shared across the API
- `prisma/schema.prisma` – database schema for capital providers
- `prisma/seed.js` – seeds example provider records into SQLite

## Linting & Formatting

Run the linter at any time:
```bash
npm run lint
```

## Next Steps

- Add authentication and account gating to unlock blurred providers
- Replace the seed data with a richer dataset or ingestion pipeline
- Swap SQLite for a production-ready database (e.g., PostgreSQL) when deploying


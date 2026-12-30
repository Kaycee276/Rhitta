# Rhitta Backend — Stellar, Prisma & Turso API

Express + TypeScript backend bridging audio/cover uploads, Prisma ORM + Turso (LibSQL/SQLite), and Soroban smart contract interactions on Stellar Testnet.

## Architecture

- **Database Layer**: Prisma ORM + Turso LibSQL (`https://` HTTP transport) with local SQLite fallback (`file:dev.db`)
- **Blockchain Layer**: Real Soroban RPC contract invocation (`publish_song`, `record_play`) and read-only simulation (`get_song`, `get_song_count`, `get_song_by_index`) via `@stellar/stellar-sdk`
- **File Storage**: Optional Supabase bucket upload with local static `/uploads` fallback
- **Security**: Configurable `ALLOWED_ORIGINS` CORS allow-list

## Getting Started

1. Install dependencies:
   ```bash
   pnpm install
   ```

2. Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```

3. Configure environment variables:
   - **Local SQLite**: `DATABASE_URL=file:./dev.db`
   - **Turso Cloud**: `TURSO_DATABASE_URL` and `TURSO_AUTH_TOKEN`
   - **Stellar**: `STELLAR_SECRET_KEY`, `STELLAR_PUBLIC_KEY`, `STELLAR_CONTRACT_ID`
   - **CORS**: `ALLOWED_ORIGINS` (comma-separated origins; defaults to `*` if unset)
   - **Local uploads base URL**: `PUBLIC_BASE_URL` (used when Supabase storage is unset)

4. Initialize tables:
   ```bash
   pnpm run db:push
   ```

5. Run development server:
   ```bash
   pnpm run dev
   ```

## Scripts

- `pnpm run dev` — Start development server with hot reload
- `pnpm run format:check` — Verify Prettier formatting
- `pnpm run lint` — TypeScript type check (`tsc --noEmit`)
- `pnpm run test` — Run unit and HTTP route tests
- `pnpm run build` — Compile TypeScript to `dist/`

## Endpoints

- `GET /health` — Health check
- `GET /songs` — List catalog songs (supports `?genre=` and `?search=`, falls back to Soroban contract read simulation when DB is empty)
- `GET /songs/:id` — Fetch a single song by ID
- `POST /songs/:id/play` — Increment play count and submit `record_play` on-chain
- `POST /new-upload` — Upload track audio and optional cover art, persist via Prisma, and publish to Soroban
- `POST /publish-songs` — Batch-publish any unpublished tracks in the database to Soroban
- `GET /events` — Inspect recent upload events buffered in memory

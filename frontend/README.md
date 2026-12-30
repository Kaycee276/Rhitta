# Rhitta Frontend — Stellar Music Streaming App

React 19 + TypeScript + Vite web application for **Rhitta**, powered by **Stellar**, **Soroban**, and **Freighter Wallet**.

## Features

- **Freighter Wallet Integration**: Connect and authenticate Stellar accounts (`G...`) via `@stellar/freighter-api`.
- **Soroban Read & Event Sync**: Hydrates the track catalog from the backend API with read-only Soroban RPC fallback and polls `SongPublishedEvent` / `SongPlayedEvent`.
- **Web Audio Streaming**: Queue management, shuffle/repeat, volume, seek controls, and persistent liked songs.
- **Discovery & Trending**: Interactive genre filtering, search bar, library view, and play-count charts.

## Tech Stack

- **React 19** + **TypeScript** + **Vite 7**
- **Tailwind CSS v4**
- **Zustand** (catalog, audio player, toast, and notification stores)
- **@stellar/freighter-api** & **@stellar/stellar-sdk**

## Getting Started

1. Install dependencies:
   ```bash
   pnpm install
   ```

2. Copy environment template:
   ```bash
   cp .env.example .env
   ```

3. Configure variables in `.env`:
   ```ini
   VITE_STELLAR_NETWORK=TESTNET
   VITE_STELLAR_SOROBAN_RPC_URL=https://soroban-testnet.stellar.org
   VITE_STELLAR_HORIZON_URL=https://horizon-testnet.stellar.org
   VITE_STELLAR_NETWORK_PASSPHRASE=Test SDF Network ; September 2015
   VITE_STELLAR_CONTRACT_ID=CBQU2AB6ZEGNCMMXPPXOMGCHFXEBGU3EL7OC2PSLDTI4JKE5GT6XCPDC
   VITE_API_URL=http://localhost:4000
   ```

4. Start the development server:
   ```bash
   pnpm run dev
   ```

## Scripts

- `pnpm run dev` — Start Vite dev server on port 4444
- `pnpm run format:check` — Verify Prettier formatting
- `pnpm run lint` — Run ESLint (`--max-warnings 0`)
- `pnpm run typecheck` — TypeScript check (`tsc -b`)
- `pnpm run test` — Run store and utility unit tests
- `pnpm run build` — Production TypeScript + Vite build

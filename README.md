# Rhitta — Decentralized Music Streaming on Stellar

<div align="center">

[![CI](https://github.com/Kaycee276/Rhitta/actions/workflows/ci.yml/badge.svg?branch=dev)](https://github.com/Kaycee276/Rhitta/actions/workflows/ci.yml)
![Stellar](https://img.shields.io/badge/Powered%20by-Stellar%20%26%20Soroban-black?style=for-the-badge&logo=stellar)
![License](https://img.shields.io/badge/License-MIT-blue?style=for-the-badge)
![Default Branch](https://img.shields.io/badge/Default%20Branch-dev-green?style=for-the-badge)

**Open-source decentralized music streaming powered by Stellar and Soroban smart contracts**

[Live App](https://rhitta.vercel.app) • [StellarExpert Contract](https://stellar.expert/explorer/testnet/contract/CBQU2AB6ZEGNCMMXPPXOMGCHFXEBGU3EL7OC2PSLDTI4JKE5GT6XCPDC) • [Stellar Lab](https://lab.stellar.org/r/testnet/contract/CBQU2AB6ZEGNCMMXPPXOMGCHFXEBGU3EL7OC2PSLDTI4JKE5GT6XCPDC)

[Features](#features) • [Architecture](#architecture) • [Smart Contracts](#smart-contracts) • [Backend API](#backend-api) • [Testing & CI](#testing--ci) • [Deployment](#deployment) • [Getting Started](#getting-started) • [Contributing](#contributing)

</div>

---

## Overview

**Rhitta** is an open-source decentralized music streaming platform built on the **Stellar Network** and **Soroban** WebAssembly (WASM) smart contracts. Creators publish track metadata on-chain via the `rhitta-music` Soroban contract, audio media is indexed with Prisma/Turso SQLite, and listeners stream tracks while connecting any Stellar wallet via **[Project Blue (`@blue-stellar`)](https://github.com/blue-stellar)**.

### Why Stellar & Soroban?

- **Fast finality (3–5s)** and minimal transaction fees for on-chain track publishing and play events
- **Soroban Smart Contracts**: Memory-safe Rust contracts compiled to WebAssembly (`soroban-sdk` v27)
- **Project Blue Multi-Wallet Connect (`@blue-stellar/core`, `@blue-stellar/react`, `@blue-stellar/ui`)**: Accessible Connect & Account modals supporting Freighter, Albedo, xBull, LOBSTR, and Rabet with live XLM balance queries
- **Live Contract Event & State Sync**: Direct Soroban RPC read simulation (`get_song_count`, `get_song_by_index`, `get_song`) and `getEvents` polling for `SongPublishedEvent` and `SongPlayedEvent`

---

## Live Links

- **Web App (Vercel)**: [https://rhitta.vercel.app](https://rhitta.vercel.app) *(hydrates live on-chain tracks directly from Stellar Testnet via Soroban RPC)*
- **Soroban Contract (StellarExpert)**: [`CBQU2AB6ZEGNCMMXPPXOMGCHFXEBGU3EL7OC2PSLDTI4JKE5GT6XCPDC`](https://stellar.expert/explorer/testnet/contract/CBQU2AB6ZEGNCMMXPPXOMGCHFXEBGU3EL7OC2PSLDTI4JKE5GT6XCPDC)
- **Soroban Contract (Stellar Lab)**: [Inspect & Invoke on Stellar Lab](https://lab.stellar.org/r/testnet/contract/CBQU2AB6ZEGNCMMXPPXOMGCHFXEBGU3EL7OC2PSLDTI4JKE5GT6XCPDC)

---

## Features

### Implemented

- **Web Audio Streaming Player**: Queue management, shuffle/repeat modes, seek bar, volume control, and persistent liked tracks
- **On-Chain Track Registry (`rhitta-music`)**: Stores track metadata, artist address, duration, XLM price (in stroops), and play counts on Soroban
- **Real Soroban RPC Submission & Read Simulation**: Backend builds, prepares, signs, submits, and confirms `publish_song` and `record_play` transactions; frontend and backend both read catalog entries directly from contract storage
- **Live Soroban Event Sync**: Frontend polls `SongPublishedEvent` / `SongPlayedEvent` and hydrates full track records via `get_song`
- **Catalog Discovery & Trending**: Interactive genre filters, search bar, liked library, and trending play-count charts
- **Project Blue Multi-Wallet Connect**: Powered by [`@blue-stellar/core`](https://www.npmjs.com/package/@blue-stellar/core), [`@blue-stellar/react`](https://www.npmjs.com/package/@blue-stellar/react), and [`@blue-stellar/ui`](https://www.npmjs.com/package/@blue-stellar/ui) with live XLM balance display, account details modal, and StellarExpert links
- **Hybrid Indexing API**: Express + Prisma ORM + Turso LibSQL (with local SQLite fallback), configurable `ALLOWED_ORIGINS` CORS, and optional Supabase media storage

### Open-Source Roadmap (Open Issues)

- Multi-party royalty split payouts & direct XLM/USDC creator tipping ([#3](https://github.com/Kaycee276/Rhitta/issues/3))
- Soroban persistent state TTL auto-extension (`extend_ttl` / `bump_song_ttl`) ([#2](https://github.com/Kaycee276/Rhitta/issues/2))
- Rate-limited, listener-authenticated `record_play` proofs ([#4](https://github.com/Kaycee276/Rhitta/issues/4))
- SEP-10 / Freighter challenge-response upload authentication ([#5](https://github.com/Kaycee276/Rhitta/issues/5))
- Magic-byte file validation & exponential backoff for Soroban RPC submissions ([#6](https://github.com/Kaycee276/Rhitta/issues/6), [#7](https://github.com/Kaycee276/Rhitta/issues/7))
- Ledger cursor persistence, offline audio caching (Cache API + IndexedDB), and Web Audio spectrum visualizer ([#8](https://github.com/Kaycee276/Rhitta/issues/8), [#9](https://github.com/Kaycee276/Rhitta/issues/9), [#10](https://github.com/Kaycee276/Rhitta/issues/10))

---

## Architecture

```text
┌────────────────────────────────────┐
│      Frontend (React 19 + Vite)    │
│  - Freighter Wallet Connector      │
│  - Web Audio Player & Zustand      │
│  - Soroban RPC Read & Event Sync   │
└──────────┬───────────────┬─────────┘
           │ REST API      │ Soroban RPC (read/events)
           ▼               ▼
┌─────────────────────┐  ┌──────────────────────────────────┐
│  Backend (Express)  │  │  Soroban Contract (rhitta-music) │
│  - Prisma + Turso   ├─►│  - init(admin)                   │
│  - Media Storage    │  │  - publish_song(...)             │
│  - Soroban Tx Sign  │  │  - record_play(song_id)          │
└─────────────────────┘  │  - get_song / get_song_by_index  │
                         └──────────────────────────────────┘
```

---

## Tech Stack

- **Smart Contracts ([`contracts/`](./contracts))**: Rust, Stellar Soroban SDK v27, `cargo test` unit suite
- **Backend ([`backend/`](./backend))**: Node.js 22, TypeScript, Express, Prisma ORM, Turso LibSQL / SQLite, `@stellar/stellar-sdk`, Multer, `music-metadata`
- **Frontend ([`frontend/`](./frontend))**: React 19, TypeScript, Vite 7, Tailwind CSS v4, Zustand, [`@blue-stellar/core`](https://github.com/blue-stellar/blue-core), [`@blue-stellar/react`](https://github.com/blue-stellar/blue-react), [`@blue-stellar/ui`](https://github.com/blue-stellar/blue-ui), `@tanstack/react-query`, `@stellar/stellar-sdk`

---

## Smart Contracts

### Deployed Contract (Stellar Testnet)

- **Network**: Stellar Testnet
- **Contract ID**: [`CBQU2AB6ZEGNCMMXPPXOMGCHFXEBGU3EL7OC2PSLDTI4JKE5GT6XCPDC`](https://stellar.expert/explorer/testnet/contract/CBQU2AB6ZEGNCMMXPPXOMGCHFXEBGU3EL7OC2PSLDTI4JKE5GT6XCPDC)
- **WASM Hash**: `09d8412cf7c6f1c2733c04dac95de924ee1dd6ce02840606db0decddc44c24df`
- **Deployment Transaction**: [`fd6ef411...51d77803`](https://stellar.expert/explorer/testnet/tx/fd6ef41159a0d8f44c8f5da9d4764e2eea51ae9fee01b17b35bb145851d77803)
- **Admin Account**: `GBELXTVUSO745SBIL6OINE3FR3YB4BTXKOL5BY7LK6GC5AOQJCZOVMBX`
- **Stellar Lab**: [Inspect on Stellar Lab](https://lab.stellar.org/r/testnet/contract/CBQU2AB6ZEGNCMMXPPXOMGCHFXEBGU3EL7OC2PSLDTI4JKE5GT6XCPDC)

### Contract Methods (`RhittaMusicContract`)

| Method | Parameters | Description |
| :--- | :--- | :--- |
| `init` | `admin: Address` | Initializes the contract with an admin address (callable once). |
| `publish_song` | `artist, id, title, artist_name, cover_art, audio_url, genre, duration, price` | Registers a track on-chain (`artist.require_auth()`) and emits `SongPublishedEvent`. |
| `record_play` | `song_id: String` | Increments on-chain play count and emits `SongPlayedEvent`. |
| `get_song` | `song_id: String` | Fetches a track record by unique ID. |
| `get_song_count` | *none* | Returns total published tracks in the catalog. |
| `get_song_by_index` | `index: u32` | Retrieves a track by zero-based index. |

### Verified Live Testnet Transactions

The deployed Testnet contract is live with seeded tracks and verified play-event invocations:

| Method | Track / Song ID | Details | Transaction |
| :--- | :--- | :--- | :--- |
| `publish_song` | **Lumen Drift** (`song-lumen-drift`) | Electronic • 1.5 XLM • Ledger `6522139` | [`0276c483...517a546`](https://stellar.expert/explorer/testnet/tx/0276c483680de9f685f597f39395d43d827a0350903ff3b9499ee37bd517a546) |
| `publish_song` | **Soroban Pulse** (`song-soroban-pulse`) | Synthwave • Free (0 XLM) • Ledger `6522140` | [`98a8d673...24b9a2`](https://stellar.expert/explorer/testnet/tx/98a8d673d3fb91654dfb4f3fa482545bd8775158a3c14df17d5aa9705324b9a2) |
| `record_play` | `song-lumen-drift` | Emits `SongPlayedEvent` (`play_count: 1`) | [`7f3274a9...40cfa5`](https://stellar.expert/explorer/testnet/tx/7f3274a95abda8b4e3840926fcdf88353ab26337cff1adbe5234f1296240cfa5) |
| `record_play` | `song-soroban-pulse` | Emits `SongPlayedEvent` (`play_count: 1`) | [`6f058664...89aa36`](https://stellar.expert/explorer/testnet/tx/6f05866402ef154a762c2d3d5dc29c3f4d0cafc232e5001319742bd98789aa36) |

See [`contracts/README.md`](./contracts/README.md) for contract build and deployment details.

---

## Backend API

| Endpoint | Description |
| :--- | :--- |
| `GET /health` | Service health check (`{ "status": "ok" }`). |
| `GET /songs` | Returns catalog songs (supports `?genre=` and `?search=`, falls back to on-chain Soroban storage when DB is empty). |
| `GET /songs/:id` | Returns a single track by ID (`404` if not found). |
| `POST /songs/:id/play` | Increments play count in the database and submits `record_play` to Soroban. |
| `POST /new-upload` | Uploads audio/cover files, extracts duration, persists via Prisma, and submits `publish_song` on Soroban. |
| `POST /publish-songs` | Batch-publishes any pending unpublished database records to Soroban. |
| `GET /events` | Returns buffered recent upload events. |

See [`backend/README.md`](./backend/README.md) and [`frontend/README.md`](./frontend/README.md) for package-specific documentation.

---

## Testing & CI

All pull requests and pushes to `dev` and `master` are automatically validated by [`.github/workflows/ci.yml`](./.github/workflows/ci.yml) across **27 unit & route tests**:

| Component | Checks & Tests Run in CI |
| :--- | :--- |
| **Contracts** (`contracts/`) | `cargo fmt --all -- --check`, `cargo clippy --all-targets -- -D warnings`, `cargo test` (**7 unit tests** covering init, duplicates, indexing, missing tracks, and artist auth) |
| **Backend** (`backend/`) | `pnpm run format:check`, `pnpm run lint`, `pnpm run test` (**11 unit & HTTP route tests**), `pnpm run build` (emits `dist/index.js`) |
| **Frontend** (`frontend/`) | `pnpm run format:check`, `pnpm run lint` (`--max-warnings 0`), `pnpm run typecheck`, `pnpm run test` (**9 store, wallet config & utility tests**), `pnpm run build` |

---

## Deployment

- **Backend (Render Blueprint)**: Configured via [`render.yaml`](./render.yaml) (Node `22.x`, pnpm v11 `allowBuilds`, health check at `/health`). Set `TURSO_DATABASE_URL`, `TURSO_AUTH_TOKEN`, `STELLAR_SECRET_KEY`, `STELLAR_PUBLIC_KEY`, `STELLAR_CONTRACT_ID`, and `ALLOWED_ORIGINS` (e.g. `https://rhitta.vercel.app`) in Render.
- **Frontend (Vercel)**: Configured via [`frontend/vercel.json`](./frontend/vercel.json). Set `VITE_API_URL` (pointing to your Render backend URL) and `VITE_STELLAR_*` variables from [`frontend/.env.example`](./frontend/.env.example).

---

## Getting Started

### Prerequisites

- **Node.js** >= 22
- **pnpm** v11 (`corepack enable && corepack prepare pnpm@11 --activate`)
- **Rust** stable toolchain + `wasm32-unknown-unknown` target
- [Freighter Wallet](https://www.freighter.app/) browser extension

### Local Setup

```bash
git clone https://github.com/Kaycee276/Rhitta.git
cd Rhitta

# 1. Backend
cd backend
cp .env.example .env
pnpm install
pnpm run db:push
pnpm run dev

# 2. Frontend (in a second terminal)
cd frontend
cp .env.example .env
pnpm install
pnpm run dev
```

See [`DEVELOPMENT.md`](./DEVELOPMENT.md) for running all local CI checks and tests before opening a pull request.

---

## Contributing & Governance

- **Protected Default Branch**: `dev` is the default development branch and is protected with required PR reviews and required passing CI checks (`Contracts`, `Backend`, `Frontend`). `master` tracks synced releases.
- **Repository Docs**:
  - [`CONTRIBUTING.md`](./CONTRIBUTING.md) — Branching workflow, PR guidelines, and local checks
  - [`DEVELOPMENT.md`](./DEVELOPMENT.md) — Local development and test verification guide
  - [`CODE_OF_CONDUCT.md`](./CODE_OF_CONDUCT.md) — Community standards
  - [`SECURITY.md`](./SECURITY.md) — Vulnerability disclosure and secret hygiene policy

---

## License

[MIT](./LICENSE)

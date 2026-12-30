# Rhitta — Decentralized Music Streaming on Stellar

<div align="center">

[![CI](https://github.com/Kaycee276/Rhitta/actions/workflows/ci.yml/badge.svg?branch=dev)](https://github.com/Kaycee276/Rhitta/actions/workflows/ci.yml)
![Stellar](https://img.shields.io/badge/Powered%20by-Stellar%20%26%20Soroban-black?style=for-the-badge&logo=stellar)
![License](https://img.shields.io/badge/License-MIT-blue?style=for-the-badge)
![Default Branch](https://img.shields.io/badge/Default%20Branch-dev-green?style=for-the-badge)

**Open-source decentralized music streaming powered by Stellar and Soroban smart contracts**

[Features](#features) • [Architecture](#architecture) • [Tech Stack](#tech-stack) • [Smart Contracts](#smart-contracts) • [Getting Started](#getting-started) • [Contributing](#contributing)

</div>

---

## Overview

**Rhitta** is an open-source decentralized music streaming platform built on the **Stellar Network** and **Soroban** WebAssembly (WASM) smart contracts. Creators publish track metadata on-chain via the `rhitta-music` Soroban contract, audio media is served with Prisma/Turso indexing, and listeners stream tracks while connecting their **Freighter** Stellar wallet.

### Why Stellar & Soroban?

- **Fast finality (3–5s)** and minimal transaction fees for on-chain track publishing and play events
- **Soroban Smart Contracts**: Memory-safe Rust contracts compiled to WebAssembly (`soroban-sdk` v27)
- **Freighter Wallet Integration**: Non-custodial Stellar account (`G...`) authentication
- **Live Contract Event Indexing**: Soroban RPC `getEvents` polling for `SongPublishedEvent` and `SongPlayedEvent`

---

## Features

### Implemented

- **Web Audio Streaming Player**: Queue management, shuffle/repeat modes, seek bar, volume control, and liked tracks persistence
- **On-Chain Track Registry (`rhitta-music`)**: Stores track metadata, artist address, duration, XLM price (in stroops), and play counts on Soroban
- **Real-Time Soroban Event Sync**: Frontend subscribes to `SongPublishedEvent` / `SongPlayedEvent` and hydrates full track records from contract storage
- **Catalog Discovery & Trending**: Interactive genre filters, search, liked library, and trending play-count charts
- **Freighter Wallet Connect**: Official `@stellar/freighter-api` wallet connection and network detection
- **Hybrid Indexing API**: Express + Prisma ORM + Turso LibSQL (with local SQLite fallback) and optional Supabase media storage

### Open-Source Roadmap (Open Issues)

- Multi-party royalty split payouts & direct XLM/USDC creator tipping ([#3](https://github.com/Kaycee276/Rhitta/issues/3))
- Soroban persistent state TTL auto-extension (`extend_ttl` / `bump_song_ttl`) ([#2](https://github.com/Kaycee276/Rhitta/issues/2))
- Rate-limited, listener-authenticated `record_play` proofs ([#4](https://github.com/Kaycee276/Rhitta/issues/4))
- SEP-10 / Freighter challenge-response upload authentication ([#5](https://github.com/Kaycee276/Rhitta/issues/5))
- Offline audio caching (Cache API + IndexedDB) and Web Audio spectrum visualizer ([#9](https://github.com/Kaycee276/Rhitta/issues/9), [#10](https://github.com/Kaycee276/Rhitta/issues/10))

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
- **Frontend ([`frontend/`](./frontend))**: React 19, TypeScript, Vite 7, Tailwind CSS v4, Zustand, `@stellar/freighter-api`, `@stellar/stellar-sdk`

---

## Smart Contracts

### Deployed Contract (Stellar Testnet)

- **Contract ID**: [`CBQU2AB6ZEGNCMMXPPXOMGCHFXEBGU3EL7OC2PSLDTI4JKE5GT6XCPDC`](https://stellar.expert/explorer/testnet/contract/CBQU2AB6ZEGNCMMXPPXOMGCHFXEBGU3EL7OC2PSLDTI4JKE5GT6XCPDC)
- **WASM Hash**: `09d8412cf7c6f1c2733c04dac95de924ee1dd6ce02840606db0decddc44c24df`
- **Deployment Transaction**: [`fd6ef411...51d77803`](https://stellar.expert/explorer/testnet/tx/fd6ef41159a0d8f44c8f5da9d4764e2eea51ae9fee01b17b35bb145851d77803)
- **Admin Account**: `GBELXTVUSO745SBIL6OINE3FR3YB4BTXKOL5BY7LK6GC5AOQJCZOVMBX`
- **Stellar Lab**: [Inspect on Stellar Lab](https://lab.stellar.org/r/testnet/contract/CBQU2AB6ZEGNCMMXPPXOMGCHFXEBGU3EL7OC2PSLDTI4JKE5GT6XCPDC)

See [`contracts/README.md`](./contracts/README.md) for full method specs, build steps, and testing commands.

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

See [`DEVELOPMENT.md`](./DEVELOPMENT.md) for full local CI validation commands across all three packages.

---

## Contributing

Contributions are welcome! Please read:

- [`CONTRIBUTING.md`](./CONTRIBUTING.md) — Branch policy (`dev` is the default branch for all PRs) and quality checks
- [`DEVELOPMENT.md`](./DEVELOPMENT.md) — Running formatters, linters, type-checks, and tests locally
- [`CODE_OF_CONDUCT.md`](./CODE_OF_CONDUCT.md) — Community standards
- [`SECURITY.md`](./SECURITY.md) — Responsible security disclosure

---

## License

[MIT](./LICENSE)

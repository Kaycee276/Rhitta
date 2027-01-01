# Rhitta Soroban Smart Contracts

Smart contracts for **Rhitta** — decentralized music streaming platform on the **Stellar Network** using **Soroban SDK v27**.

## Contract Overview (`rhitta-music`)

The `RhittaMusicContract` implements on-chain music track registration, play event recording, catalog querying, and event emissions.

### Methods

| Function | Parameters | Description |
| :--- | :--- | :--- |
| `init` | `admin: Address` | Sets the initial administrator address. Can only be invoked once. |
| `publish_song` | `artist: Address, id: String, title: String, artist_name: String, cover_art: String, audio_url: String, genre: String, duration: u32, price: i128` | Registers a track on-chain, requiring authorization from `artist`. Emits `SongPublishedEvent`. |
| `record_play` | `song_id: String` | Increments verified stream count and emits `SongPlayedEvent`. |
| `get_song` | `song_id: String` | Retrieves stored metadata and play count for a track. |
| `get_song_count` | *none* | Returns the total count of songs published in the catalog. |
| `get_song_by_index` | `index: u32` | Returns track data by sequential index. |

---

## Deployed Contract (Stellar Testnet)

- **Contract ID**: [`CBQU2AB6ZEGNCMMXPPXOMGCHFXEBGU3EL7OC2PSLDTI4JKE5GT6XCPDC`](https://stellar.expert/explorer/testnet/contract/CBQU2AB6ZEGNCMMXPPXOMGCHFXEBGU3EL7OC2PSLDTI4JKE5GT6XCPDC)
- **WASM Hash**: `09d8412cf7c6f1c2733c04dac95de924ee1dd6ce02840606db0decddc44c24df`
- **Deployment Transaction**: [`fd6ef411...51d77803`](https://stellar.expert/explorer/testnet/tx/fd6ef41159a0d8f44c8f5da9d4764e2eea51ae9fee01b17b35bb145851d77803)
- **Network**: Stellar Testnet
- **Admin**: `GBELXTVUSO745SBIL6OINE3FR3YB4BTXKOL5BY7LK6GC5AOQJCZOVMBX`
- **Stellar Lab**: [Inspect on Stellar Lab](https://lab.stellar.org/r/testnet/contract/CBQU2AB6ZEGNCMMXPPXOMGCHFXEBGU3EL7OC2PSLDTI4JKE5GT6XCPDC)

### Verified On-Chain Testnet Activity

| Method | Song ID | Transaction |
| :--- | :--- | :--- |
| `publish_song` | `song-lumen-drift` (Ledger `6522139`) | [`0276c483...517a546`](https://stellar.expert/explorer/testnet/tx/0276c483680de9f685f597f39395d43d827a0350903ff3b9499ee37bd517a546) |
| `publish_song` | `song-soroban-pulse` (Ledger `6522140`) | [`98a8d673...24b9a2`](https://stellar.expert/explorer/testnet/tx/98a8d673d3fb91654dfb4f3fa482545bd8775158a3c14df17d5aa9705324b9a2) |
| `record_play` | `song-lumen-drift` | [`7f3274a9...40cfa5`](https://stellar.expert/explorer/testnet/tx/7f3274a95abda8b4e3840926fcdf88353ab26337cff1adbe5234f1296240cfa5) |
| `record_play` | `song-soroban-pulse` | [`6f058664...89aa36`](https://stellar.expert/explorer/testnet/tx/6f05866402ef154a762c2d3d5dc29c3f4d0cafc232e5001319742bd98789aa36) |

---

## Development & Testing

### Prerequisites

- [Rust](https://rustup.rs/) (stable toolchain)
- `wasm32-unknown-unknown` target:
  ```bash
  rustup target add wasm32-unknown-unknown
  ```
- [Stellar CLI](https://developers.stellar.org/docs/tools/developer-tools/cli/stellar-cli) (v22+)

### Run Checks & Tests

```bash
# Check formatting
cargo fmt --all -- --check

# Run linter
cargo clippy --all-targets -- -D warnings

# Run unit tests
cargo test
```

### Build Contract WASM

```bash
cargo build --target wasm32-unknown-unknown --release
```

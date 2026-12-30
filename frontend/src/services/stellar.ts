import {
  Account,
  BASE_FEE,
  Contract,
  TransactionBuilder,
  nativeToScVal,
  rpc,
  scValToNative,
  xdr,
} from "@stellar/stellar-sdk";
import useSongStore from "../store/songStore";
import type { Song } from "../types";
import {
  STELLAR_CONTRACT_ID,
  STELLAR_NETWORK_PASSPHRASE,
  STELLAR_SOROBAN_RPC_URL,
} from "../utils/stellarConfig";

const READ_ONLY_SOURCE_ACCOUNT =
  "GAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAWHF";

let _subscribeRunning = false;
let _intervalId: number | null = null;

function createRpcServer() {
  return new rpc.Server(STELLAR_SOROBAN_RPC_URL);
}

async function simulateReadOnly(
  server: rpc.Server,
  method: string,
  args: xdr.ScVal[] = [],
): Promise<unknown> {
  if (!STELLAR_CONTRACT_ID) return null;

  const source = new Account(READ_ONLY_SOURCE_ACCOUNT, "0");
  const contract = new Contract(STELLAR_CONTRACT_ID);
  const tx = new TransactionBuilder(source, {
    fee: BASE_FEE,
    networkPassphrase: STELLAR_NETWORK_PASSPHRASE,
  })
    .addOperation(contract.call(method, ...args))
    .setTimeout(30)
    .build();

  const sim = await server.simulateTransaction(tx);
  if (!rpc.Api.isSimulationSuccess(sim) || !sim.result?.retval) {
    return null;
  }
  return scValToNative(sim.result.retval);
}

function mapContractSong(raw: Record<string, unknown>): Song {
  const rawPrice = raw.price;
  const stroops =
    typeof rawPrice === "bigint"
      ? Number(rawPrice)
      : typeof rawPrice === "number"
        ? rawPrice
        : Number(rawPrice || 0);

  return {
    id: String(raw.id ?? ""),
    title: String(raw.title ?? "Untitled"),
    artist: String(raw.artist_name ?? "Unknown Artist"),
    artistId: String(raw.artist ?? ""),
    coverArt: String(raw.cover_art ?? ""),
    audioUrl: String(raw.audio_url ?? ""),
    genre: String(raw.genre ?? "General"),
    duration: Number(raw.duration ?? 0),
    playCount: Number(raw.play_count ?? 0),
    listenerCount: 0,
    price: String(stroops / 10_000_000),
    contractId: STELLAR_CONTRACT_ID,
    likes: 0,
    isLiked: false,
    releaseDate: new Date().toISOString().split("T")[0],
  };
}

export async function fetchOnChainSong(songId: string): Promise<Song | null> {
  const server = createRpcServer();
  const raw = await simulateReadOnly(server, "get_song", [
    nativeToScVal(songId, { type: "string" }),
  ]);
  if (!raw || typeof raw !== "object") {
    return null;
  }
  return mapContractSong(raw as Record<string, unknown>);
}

export async function fetchOnChainSongs(): Promise<Song[]> {
  if (!STELLAR_CONTRACT_ID) return [];

  const server = createRpcServer();
  const rawCount = await simulateReadOnly(server, "get_song_count");
  const count = Number(rawCount ?? 0);
  if (!Number.isFinite(count) || count <= 0) {
    return [];
  }

  const songs: Song[] = [];
  for (let i = 0; i < count; i++) {
    const raw = await simulateReadOnly(server, "get_song_by_index", [
      nativeToScVal(i, { type: "u32" }),
    ]);
    if (raw && typeof raw === "object") {
      songs.push(mapContractSong(raw as Record<string, unknown>));
    }
  }
  return songs;
}

export async function subscribe(): Promise<(() => void) | null> {
  if (_subscribeRunning) {
    console.debug("stellar.subscribe: already running");
    return stop;
  }

  _subscribeRunning = true;
  const server = createRpcServer();
  let lastLedger: number | undefined;

  console.debug("[Stellar] Started subscription service");

  _intervalId = window.setInterval(async () => {
    if (!STELLAR_CONTRACT_ID) return;

    try {
      const latestLedgerRes = await server.getLatestLedger();
      const startLedger =
        lastLedger || Math.max(1, latestLedgerRes.sequence - 50);

      const events = await server.getEvents({
        startLedger,
        filters: [
          {
            type: "contract",
            contractIds: [STELLAR_CONTRACT_ID],
          },
        ],
      });

      if (events?.events?.length) {
        const { upsertSong, updatePlayCount } = useSongStore.getState();

        for (const event of events.events) {
          try {
            const topicStrings = (event.topic || []).map((t) => {
              try {
                return String(scValToNative(t)).toLowerCase();
              } catch {
                return "";
              }
            });

            const nativeVal = scValToNative(event.value) as
              Record<string, unknown> | undefined;

            if (topicStrings.some((t) => t.includes("publish"))) {
              const songId =
                nativeVal && typeof nativeVal === "object"
                  ? String(nativeVal.song_id ?? nativeVal.id ?? "")
                  : "";
              if (songId) {
                const fullSong = await fetchOnChainSong(songId);
                if (fullSong) {
                  upsertSong(fullSong);
                }
              }
            } else if (topicStrings.some((t) => t.includes("play"))) {
              if (nativeVal && typeof nativeVal === "object") {
                const songId = String(nativeVal.song_id ?? "");
                const playCount = Number(nativeVal.play_count);
                if (songId && Number.isFinite(playCount)) {
                  updatePlayCount(songId, playCount);
                }
              }
            }
          } catch (e) {
            console.debug("Error processing Stellar event:", e);
          }
        }
      }

      lastLedger = latestLedgerRes.sequence;
    } catch (err) {
      console.debug("[Stellar] Event query interval notice:", err);
    }
  }, 10000);

  return stop;
}

export function stop() {
  if (_intervalId !== null) {
    window.clearInterval(_intervalId);
    _intervalId = null;
  }
  _subscribeRunning = false;
  console.debug("[Stellar] Stopped subscription service");
}

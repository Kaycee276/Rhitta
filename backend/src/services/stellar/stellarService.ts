import "../../loadEnv.ts";
import {
  rpcServer,
  getConfiguredBackendKeypair,
  STELLAR_NETWORK_PASSPHRASE,
  STELLAR_CONTRACT_ID,
} from "./stellarConfig.ts";
import {
  Account,
  Address,
  BASE_FEE,
  Contract,
  TransactionBuilder,
  nativeToScVal,
  rpc,
  scValToNative,
  xdr,
} from "@stellar/stellar-sdk";

const READ_ONLY_SOURCE_ACCOUNT =
  "GAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAWHF";
const POLL_INTERVAL_MS = 1000;
const MAX_POLL_ATTEMPTS = 20;

export interface SongInput {
  id: string;
  title?: string;
  artist?: string;
  artist_id?: string;
  cover_art?: string;
  audio_url?: string;
  genre?: string;
  duration?: number;
  price?: number;
}

export interface OnChainSong {
  id: string;
  title: string;
  artistName: string;
  artist: string;
  coverArt: string;
  audioUrl: string;
  genre: string;
  duration: number;
  price: number;
  playCount: number;
}

export interface PublishSongResult {
  success: boolean;
  contractId: string;
  songId: string;
  txHash?: string;
  ledger?: number;
  error?: string;
}

export interface RecordPlayResult {
  success: boolean;
  contractId: string;
  songId: string;
  playCount?: number;
  txHash?: string;
  error?: string;
}

async function pollTransaction(
  hash: string,
): Promise<rpc.Api.GetSuccessfulTransactionResponse> {
  for (let attempt = 0; attempt < MAX_POLL_ATTEMPTS; attempt++) {
    const statusRes = await rpcServer.getTransaction(hash);
    if (statusRes.status === rpc.Api.GetTransactionStatus.SUCCESS) {
      return statusRes;
    }
    if (statusRes.status === rpc.Api.GetTransactionStatus.FAILED) {
      throw new Error(`Soroban transaction ${hash} failed on-chain`);
    }
    await new Promise((resolve) => setTimeout(resolve, POLL_INTERVAL_MS));
  }
  throw new Error(
    `Timed out waiting for Soroban transaction ${hash} confirmation`,
  );
}

async function invokeSignedContractMethod(
  method: string,
  args: xdr.ScVal[],
): Promise<{
  hash: string;
  ledger: number;
  returnValue?: xdr.ScVal;
}> {
  const keypair = getConfiguredBackendKeypair();
  if (!keypair) {
    throw new Error(
      "STELLAR_SECRET_KEY is not configured. Set a funded Stellar testnet secret key to submit Soroban transactions.",
    );
  }

  const sourceAccount = await rpcServer.getAccount(keypair.publicKey());
  const contract = new Contract(STELLAR_CONTRACT_ID);

  const builtTx = new TransactionBuilder(sourceAccount, {
    fee: BASE_FEE,
    networkPassphrase: STELLAR_NETWORK_PASSPHRASE,
  })
    .addOperation(contract.call(method, ...args))
    .setTimeout(30)
    .build();

  const preparedTx = await rpcServer.prepareTransaction(builtTx);
  preparedTx.sign(keypair);

  const sendRes = await rpcServer.sendTransaction(preparedTx);
  if (sendRes.status === "ERROR") {
    throw new Error(
      `Soroban sendTransaction rejected (${sendRes.hash}): ${JSON.stringify(sendRes.errorResult ?? sendRes)}`,
    );
  }

  const confirmed = await pollTransaction(sendRes.hash);
  return {
    hash: sendRes.hash,
    ledger: confirmed.ledger,
    returnValue: confirmed.returnValue,
  };
}

async function simulateReadOnlyMethod(
  method: string,
  args: xdr.ScVal[] = [],
): Promise<unknown> {
  const sourceAccount = new Account(READ_ONLY_SOURCE_ACCOUNT, "0");
  const contract = new Contract(STELLAR_CONTRACT_ID);

  const tx = new TransactionBuilder(sourceAccount, {
    fee: BASE_FEE,
    networkPassphrase: STELLAR_NETWORK_PASSPHRASE,
  })
    .addOperation(contract.call(method, ...args))
    .setTimeout(30)
    .build();

  const simRes = await rpcServer.simulateTransaction(tx);
  if (!rpc.Api.isSimulationSuccess(simRes) || !simRes.result?.retval) {
    throw new Error(
      `Soroban read simulation failed for ${method}: ${"error" in simRes ? simRes.error : "no return value"}`,
    );
  }

  return scValToNative(simRes.result.retval);
}

function normalizeOnChainSong(raw: Record<string, unknown>): OnChainSong {
  const rawPrice = raw.price;
  const priceStroops =
    typeof rawPrice === "bigint"
      ? Number(rawPrice)
      : typeof rawPrice === "number"
        ? rawPrice
        : Number(rawPrice || 0);

  return {
    id: String(raw.id ?? ""),
    title: String(raw.title ?? "Untitled"),
    artistName: String(raw.artist_name ?? "Unknown Artist"),
    artist: String(raw.artist ?? ""),
    coverArt: String(raw.cover_art ?? ""),
    audioUrl: String(raw.audio_url ?? ""),
    genre: String(raw.genre ?? "General"),
    duration: Number(raw.duration ?? 0),
    price: priceStroops / 10_000_000,
    playCount: Number(raw.play_count ?? 0),
  };
}

/**
 * Publish a song to the deployed Soroban `rhitta-music` contract.
 * Signs with the backend publisher keypair so `artist.require_auth()` succeeds.
 */
export async function publishSong(song: SongInput): Promise<PublishSongResult> {
  const songId = song.id.startsWith("song-") ? song.id : `song-${song.id}`;
  const keypair = getConfiguredBackendKeypair();

  if (!keypair) {
    return {
      success: false,
      contractId: STELLAR_CONTRACT_ID,
      songId,
      error:
        "STELLAR_SECRET_KEY is not configured; skipped on-chain publication.",
    };
  }

  console.log(
    `[Stellar] Publishing song "${song.title || songId}" to Soroban contract ${STELLAR_CONTRACT_ID}...`,
  );

  // `publish_song` enforces `artist.require_auth()`, so the authorizing address must match the signer.
  const publisherAddr = Address.fromString(keypair.publicKey());
  const priceInStroops = BigInt(Math.round((song.price || 0) * 10_000_000));

  const args: xdr.ScVal[] = [
    publisherAddr.toScVal(),
    nativeToScVal(songId, { type: "string" }),
    nativeToScVal(song.title || "Untitled", { type: "string" }),
    nativeToScVal(song.artist || "Unknown Artist", { type: "string" }),
    nativeToScVal(song.cover_art || "", { type: "string" }),
    nativeToScVal(song.audio_url || "", { type: "string" }),
    nativeToScVal(song.genre || "General", { type: "string" }),
    nativeToScVal(Math.max(0, Math.floor(song.duration || 0)), { type: "u32" }),
    nativeToScVal(priceInStroops, { type: "i128" }),
  ];

  const result = await invokeSignedContractMethod("publish_song", args);
  console.log(
    `[Stellar] Song "${songId}" published on-chain (tx: ${result.hash}, ledger: ${result.ledger})`,
  );

  return {
    success: true,
    contractId: STELLAR_CONTRACT_ID,
    songId,
    txHash: result.hash,
    ledger: result.ledger,
  };
}

/**
 * Record a song playback event on-chain via `record_play(song_id)`.
 */
export async function recordPlayOnChain(
  songId: string,
): Promise<RecordPlayResult> {
  const keypair = getConfiguredBackendKeypair();
  if (!keypair) {
    return {
      success: false,
      contractId: STELLAR_CONTRACT_ID,
      songId,
      error: "STELLAR_SECRET_KEY is not configured; skipped on-chain play log.",
    };
  }

  const args: xdr.ScVal[] = [nativeToScVal(songId, { type: "string" })];
  const result = await invokeSignedContractMethod("record_play", args);
  const playCount = result.returnValue
    ? Number(scValToNative(result.returnValue))
    : undefined;

  return {
    success: true,
    contractId: STELLAR_CONTRACT_ID,
    songId,
    playCount,
    txHash: result.hash,
  };
}

/**
 * Fetch a single song from the Soroban contract via read-only simulation.
 */
export async function getOnChainSong(
  songId: string,
): Promise<OnChainSong | null> {
  const raw = await simulateReadOnlyMethod("get_song", [
    nativeToScVal(songId, { type: "string" }),
  ]);
  if (!raw || typeof raw !== "object") {
    return null;
  }
  return normalizeOnChainSong(raw as Record<string, unknown>);
}

/**
 * Fetch all published songs stored in the Soroban contract catalog.
 */
export async function fetchOnChainSongs(): Promise<OnChainSong[]> {
  const rawCount = await simulateReadOnlyMethod("get_song_count");
  const count = Number(rawCount ?? 0);
  if (!Number.isFinite(count) || count <= 0) {
    return [];
  }

  const songs: OnChainSong[] = [];
  for (let index = 0; index < count; index++) {
    const raw = await simulateReadOnlyMethod("get_song_by_index", [
      nativeToScVal(index, { type: "u32" }),
    ]);
    if (raw && typeof raw === "object") {
      songs.push(normalizeOnChainSong(raw as Record<string, unknown>));
    }
  }
  return songs;
}

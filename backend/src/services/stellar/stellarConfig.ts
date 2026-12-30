import "../../loadEnv.ts";
import { Horizon, rpc, Keypair, Networks } from "@stellar/stellar-sdk";

export const STELLAR_NETWORK = process.env.STELLAR_NETWORK || "TESTNET";
export const STELLAR_NETWORK_PASSPHRASE =
  process.env.STELLAR_NETWORK_PASSPHRASE || Networks.TESTNET;
export const STELLAR_HORIZON_URL =
  process.env.STELLAR_HORIZON_URL || "https://horizon-testnet.stellar.org";
export const STELLAR_SOROBAN_RPC_URL =
  process.env.STELLAR_SOROBAN_RPC_URL || "https://soroban-testnet.stellar.org";
export const STELLAR_CONTRACT_ID =
  process.env.STELLAR_CONTRACT_ID ||
  "CBQU2AB6ZEGNCMMXPPXOMGCHFXEBGU3EL7OC2PSLDTI4JKE5GT6XCPDC";

export const horizonServer = new Horizon.Server(STELLAR_HORIZON_URL);
export const rpcServer = new rpc.Server(STELLAR_SOROBAN_RPC_URL);

/**
 * Returns the configured backend Stellar signer keypair, or null if not configured.
 */
export function getConfiguredBackendKeypair(): Keypair | null {
  const secret = process.env.STELLAR_SECRET_KEY;
  if (secret && secret.startsWith("S") && secret.length === 56) {
    return Keypair.fromSecret(secret);
  }
  return null;
}

/**
 * Returns backend signer keypair from STELLAR_SECRET_KEY or throws in production.
 */
export function getBackendKeypair(): Keypair {
  const configured = getConfiguredBackendKeypair();
  if (configured) {
    return configured;
  }

  throw new Error(
    "STELLAR_SECRET_KEY is not configured with a valid Stellar secret key (56 chars starting with 'S').",
  );
}

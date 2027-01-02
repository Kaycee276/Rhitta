const env = (import.meta.env ?? {}) as Record<string, string | undefined>;

export const STELLAR_NETWORK = env.VITE_STELLAR_NETWORK || "TESTNET";

export const STELLAR_SOROBAN_RPC_URL =
  env.VITE_STELLAR_SOROBAN_RPC_URL || "https://soroban-testnet.stellar.org";

export const STELLAR_HORIZON_URL =
  env.VITE_STELLAR_HORIZON_URL || "https://horizon-testnet.stellar.org";

export const STELLAR_NETWORK_PASSPHRASE =
  env.VITE_STELLAR_NETWORK_PASSPHRASE || "Test SDF Network ; September 2015";

export const STELLAR_CONTRACT_ID =
  env.VITE_STELLAR_CONTRACT_ID ||
  "CBQU2AB6ZEGNCMMXPPXOMGCHFXEBGU3EL7OC2PSLDTI4JKE5GT6XCPDC";

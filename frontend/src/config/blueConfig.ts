import {
  BlueClient,
  StellarWalletsKitAdapter,
  type StellarWalletsKitAdapterOptions,
} from "@blue-stellar/core";
import type { BlueConnectTheme } from "@blue-stellar/ui";
import {
  STELLAR_HORIZON_URL,
  STELLAR_NETWORK,
  STELLAR_NETWORK_PASSPHRASE,
  STELLAR_SOROBAN_RPC_URL,
} from "../utils/stellarConfig";

export const RHITTA_BLUE_THEME: BlueConnectTheme = {
  accentColor: "#dc2626",
  accentColorForeground: "#ffffff",
  backgroundColor: "#18181b",
  color: "#f3f4f6",
  mutedColor: "#9ca3af",
  borderColor: "#27272a",
  borderRadius: "12px",
  fontFamily: '"Stack Sans Notch", sans-serif',
  fontWeight: 600,
  textTransform: "none",
};

export function createRhittaBlueClient(): BlueClient {
  const walletAdapter = new StellarWalletsKitAdapter({
    id: "stellar-wallets-kit",
    name: "Stellar Wallets",
    network: STELLAR_NETWORK_PASSPHRASE as NonNullable<
      StellarWalletsKitAdapterOptions["network"]
    >,
  });

  return new BlueClient({
    rpcUrl: STELLAR_SOROBAN_RPC_URL,
    horizonUrl: STELLAR_HORIZON_URL,
    network: STELLAR_NETWORK,
    networkPassphrase: STELLAR_NETWORK_PASSPHRASE,
    connectors: [walletAdapter],
    defaultConnectorId: walletAdapter.id,
  });
}

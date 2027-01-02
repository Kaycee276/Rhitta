/* eslint-disable react-refresh/only-export-components */
import React, { useEffect, useRef, useState } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  BlueProvider,
  useAccount,
  useBalance,
  useConnect,
  useDisconnect,
} from "@blue-stellar/react";
import { createRhittaBlueClient } from "../config/blueConfig";
import { addNotification } from "../utils/notifications";

export interface StellarWalletContextType {
  address: string | null;
  shortAddress: string | null;
  isConnected: boolean;
  isConnecting: boolean;
  accountType: "classic" | "smart-passkey" | "custom" | null;
  connectorName: string | null;
  network: string;
  networkPassphrase: string;
  xlmBalance: string | null;
  connect: () => Promise<void>;
  disconnect: () => Promise<void>;
}

const BlueNotificationSync: React.FC = () => {
  const { address, isConnected, connector } = useAccount();
  const prevAddressRef = useRef<string | null>(null);

  useEffect(() => {
    const current = isConnected && address ? address : null;
    const prev = prevAddressRef.current;

    if (current && current !== prev) {
      addNotification(
        "Wallet Connected",
        `Connected via ${connector?.name || "Blue Stellar"} as ${current.slice(0, 4)}...${current.slice(-4)}`,
        "success",
      );
    } else if (!current && prev) {
      addNotification("Disconnected", "Stellar wallet disconnected.", "info");
    }

    prevAddressRef.current = current;
  }, [address, isConnected, connector]);

  return null;
};

export const StellarWalletProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 10_000,
            refetchOnWindowFocus: false,
          },
        },
      }),
  );
  const [blueClient] = useState(() => createRhittaBlueClient());

  return (
    <QueryClientProvider client={queryClient}>
      <BlueProvider client={blueClient} autoConnect>
        <BlueNotificationSync />
        {children}
      </BlueProvider>
    </QueryClientProvider>
  );
};

export const useStellarWallet = (): StellarWalletContextType => {
  const {
    address,
    isConnected,
    accountType,
    connector,
    network,
    networkPassphrase,
  } = useAccount();
  const { connectAsync, isPending: isConnecting } = useConnect();
  const { disconnectAsync } = useDisconnect();
  const { data: balance } = useBalance({
    address: isConnected ? address : undefined,
    assetCode: "XLM",
  });

  const normalizedAddress = isConnected && address ? address : null;
  const shortAddress = normalizedAddress
    ? `${normalizedAddress.slice(0, 4)}...${normalizedAddress.slice(-4)}`
    : null;

  return {
    address: normalizedAddress,
    shortAddress,
    isConnected: Boolean(normalizedAddress),
    isConnecting,
    accountType: accountType ?? null,
    connectorName: connector?.name ?? null,
    network,
    networkPassphrase,
    xlmBalance: balance?.formatted ?? null,
    connect: async () => {
      await connectAsync();
    },
    disconnect: async () => {
      await disconnectAsync();
    },
  };
};

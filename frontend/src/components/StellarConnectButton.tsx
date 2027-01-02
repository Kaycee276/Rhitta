import React from "react";
import { Wallet } from "lucide-react";
import { BlueConnectButton } from "@blue-stellar/ui";
import { RHITTA_BLUE_THEME } from "../config/blueConfig";
import { useStellarWallet } from "../context/StellarWalletContext";

export const StellarConnectButton: React.FC = () => {
  const { isConnected, xlmBalance, network } = useStellarWallet();

  return (
    <div className="flex items-center gap-2.5">
      {isConnected && (
        <div className="hidden lg:flex items-center gap-2 px-3 py-1.5 text-xs font-mono bg-(--bg-tertiary) border border-(--border) rounded-full text-(--text-secondary)">
          <span className="uppercase tracking-wider text-(--text-tertiary)">
            {network}
          </span>
          {xlmBalance && (
            <>
              <span className="text-(--border)">|</span>
              <span className="text-(--text) font-medium">
                {xlmBalance} XLM
              </span>
            </>
          )}
        </div>
      )}
      <BlueConnectButton
        label="Connect Stellar"
        modalTitle="Connect to Rhitta on Stellar"
        icon={<Wallet className="w-4 h-4" />}
        theme={RHITTA_BLUE_THEME}
        style={{ borderRadius: "9999px", padding: "8px 16px" }}
      />
    </div>
  );
};

export default StellarConnectButton;

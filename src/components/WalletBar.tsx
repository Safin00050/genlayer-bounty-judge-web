"use client";

import React, { useState } from "react";
import { Check, Copy, Droplets, LogOut, RefreshCw } from "lucide-react";
import type { ActiveWallet } from "@/lib/types";
import { shortenAddress } from "@/lib/genlayer";

interface WalletBarProps {
  wallet: ActiveWallet;
  busy: boolean;
  onOpenConnectModal: () => void;
  onStartSandbox: () => Promise<void>;
  onSwitchHunter: () => Promise<void>;
  onFundSandbox: () => Promise<void>;
  onDisconnect: () => void;
  walletNote: string | null;
}

export function WalletBar({
  wallet,
  busy,
  onOpenConnectModal,
  onStartSandbox,
  onSwitchHunter,
  onFundSandbox,
  onDisconnect,
  walletNote,
}: WalletBarProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    if (!wallet.address) return;
    await navigator.clipboard.writeText(wallet.address);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  if (wallet.mode === "none" || !wallet.address) {
    return (
      <div className="flex flex-wrap items-center gap-2.5">
        <button
          type="button"
          onClick={onStartSandbox}
          disabled={busy}
          className="inline-flex items-center gap-2 rounded-lg border border-white/14 bg-[#181C24] px-3.5 py-2 text-xs font-medium text-[#F5F5F2] transition hover:border-white/30 hover:bg-[#202530] disabled:opacity-50"
        >
          <span className="h-1.5 w-1.5 rounded-full bg-[#4DC99A]" />
          {busy ? "Funding Sandbox..." : "Instant Sandbox Wallet"}
        </button>
        <button
          type="button"
          onClick={onOpenConnectModal}
          disabled={busy}
          className="inline-flex items-center gap-2 rounded-lg bg-[#F5F5F2] px-4 py-2 text-xs font-semibold text-[#0C0E12] transition hover:bg-white disabled:opacity-50"
        >
          Connect Wallet
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <div className="inline-flex items-center gap-2 rounded-lg border border-white/12 bg-[#161A22] px-3 py-1.5 text-xs">
        <span className="relative flex h-2 w-2">
          <span className="live-ring absolute inline-flex h-full w-full rounded-full bg-[#1E9E6E]" />
          <span className="relative inline-flex h-2 w-2 rounded-full bg-[#4DC99A]" />
        </span>
        <span className="font-medium text-[#9A9FA8]">{wallet.label}</span>
        <span className="font-mono text-[#F5F5F2] tabular-nums">
          {shortenAddress(wallet.address, 4)}
        </span>
        <button
          type="button"
          onClick={handleCopy}
          className="rounded p-0.5 text-[#9A9FA8] transition hover:bg-white/10 hover:text-white"
          title="Copy active wallet address"
        >
          {copied ? (
            <Check className="h-3.5 w-3.5 text-[#4DC99A]" />
          ) : (
            <Copy className="h-3.5 w-3.5" />
          )}
        </button>
      </div>

      {wallet.mode === "sandbox" && (
        <>
          <button
            type="button"
            onClick={onSwitchHunter}
            disabled={busy}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/14 bg-[#181C24] px-2.5 py-1.5 text-xs font-medium text-[#F5F5F2] transition hover:border-white/30 hover:bg-[#202530] disabled:opacity-50"
            title="Create and fund a second burner address to test hunter submissions and appeals"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${busy ? "animate-spin" : ""}`} />
            Switch to New Hunter Wallet
          </button>
          <button
            type="button"
            onClick={onFundSandbox}
            disabled={busy}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/12 bg-[#161A22] px-2.5 py-1.5 text-xs font-medium text-[#C5C9D0] transition hover:border-white/25 hover:text-white disabled:opacity-50"
            title="Request 50 test GEN from Studionet faucet"
          >
            <Droplets className="h-3.5 w-3.5 text-[#4DC99A]" />
            Fund 50 GEN
          </button>
        </>
      )}

      <button
        type="button"
        onClick={onDisconnect}
        className="inline-flex items-center gap-1 rounded-lg border border-transparent px-2 py-1.5 text-xs text-[#9A9FA8] transition hover:border-white/12 hover:bg-white/5 hover:text-white"
        title="Disconnect active wallet"
      >
        <LogOut className="h-3.5 w-3.5" />
      </button>

      {walletNote && (
        <span className="text-xs font-medium text-[#4DC99A]">{walletNote}</span>
      )}
    </div>
  );
}

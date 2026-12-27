"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { AlertCircle, ExternalLink, Loader2, Smartphone, X } from "lucide-react";
import {
  WALLET_OPTIONS,
  detectIsMobileDevice,
  resolveDetectedWallets,
  type DetectedWalletState,
  type Eip1193Provider,
  type Eip6963ProviderDetail,
  type WalletOption,
} from "@/lib/wallets";
import { extractFriendlyError } from "@/lib/genlayer";

interface ConnectWalletModalProps {
  open: boolean;
  busy: boolean;
  onClose: () => void;
  onSelectEvmProvider: (provider: Eip1193Provider, label: string) => Promise<void>;
  onStartSandbox: () => Promise<void>;
}

export function ConnectWalletModal({
  open,
  busy,
  onClose,
  onSelectEvmProvider,
  onStartSandbox,
}: ConnectWalletModalProps) {
  const [detected, setDetected] = useState<Record<string, DetectedWalletState>>({});
  const [isMobile, setIsMobile] = useState(false);
  const [connectingId, setConnectingId] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  // Discover EIP 6963 providers and legacy browser extensions on open
  useEffect(() => {
    if (!open) return;
    setNotice(null);
    setIsMobile(detectIsMobileDevice());

    const map = new Map<string, Eip6963ProviderDetail>();
    const update = () => {
      setDetected(resolveDetectedWallets(map));
    };

    const handler = (event: Event) => {
      const detail = (event as CustomEvent<Eip6963ProviderDetail>).detail;
      if (detail?.info?.uuid && detail?.provider) {
        map.set(detail.info.uuid, detail);
        update();
      }
    };

    window.addEventListener("eip6963:announceProvider", handler);
    window.dispatchEvent(new Event("eip6963:requestProvider"));
    update();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      window.removeEventListener("eip6963:announceProvider", handler);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open, onClose]);

  const handleWalletClick = async (option: WalletOption) => {
    setNotice(null);
    const state = detected[option.id];

    if (state?.installed) {
      if (!option.supportsEvm || !state.provider) {
        setNotice(
          `${option.name} uses ${option.ecosystemLabel} signing, while GenLayer Studionet requires an EVM signer. Connect an EVM wallet, Phantom EVM, or the Instant Sandbox Wallet below.`
        );
        return;
      }

      try {
        setConnectingId(option.id);
        await onSelectEvmProvider(state.provider, option.name);
        onClose();
      } catch (err) {
        setNotice(extractFriendlyError(err));
      } finally {
        setConnectingId(null);
      }
      return;
    }

    const currentUrl =
      typeof window !== "undefined"
        ? window.location.href
        : "https://genlayer-bounty-judge.vercel.app";

    if (isMobile && option.buildMobileDeepLink) {
      window.open(option.buildMobileDeepLink(currentUrl), "_blank", "noopener,noreferrer");
      return;
    }

    const targetUrl = isMobile ? option.mobileAppUrl : option.installUrl;
    window.open(targetUrl, "_blank", "noopener,noreferrer");
  };

  const handleSandboxClick = async () => {
    setNotice(null);
    try {
      setConnectingId("sandbox");
      await onStartSandbox();
      onClose();
    } catch (err) {
      setNotice(extractFriendlyError(err));
    } finally {
      setConnectingId(null);
    }
  };

  const evmWallets = WALLET_OPTIONS.filter((w) => w.group === "evm");
  const ecosystemWallets = WALLET_OPTIONS.filter((w) => w.group === "ecosystem");

  const renderWalletRow = (option: WalletOption) => {
    const state = detected[option.id];
    const isInstalled = Boolean(state?.installed);
    const isConnecting = connectingId === option.id;

    let actionLabel = "Install";
    if (isInstalled) {
      actionLabel = option.supportsEvm ? "Connect" : "Installed";
    } else if (isMobile) {
      actionLabel = option.buildMobileDeepLink ? "Open App" : "Get App";
    }

    return (
      <button
        key={option.id}
        type="button"
        onClick={() => handleWalletClick(option)}
        disabled={busy || Boolean(connectingId)}
        className="group relative flex w-full items-center justify-between gap-3 rounded-xl border border-white/8 bg-[#101319] px-3.5 py-3 text-left transition hover:border-white/25 hover:bg-[#171B23] disabled:opacity-50"
      >
        <div className="flex min-w-0 items-center gap-3">
          <div className="relative flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-white/10 bg-[#181C24] p-1.5">
            <img
              src={option.iconPath}
              alt={`${option.name} logo`}
              width={26}
              height={26}
              className="h-6 w-6 object-contain"
            />
          </div>
          <div className="min-w-0">
            <div className="truncate font-display text-sm font-semibold text-[#F5F5F2] group-hover:text-white">
              {option.name}
            </div>
            <div className="mt-0.5 flex items-center gap-1.5 text-[11px] text-[#8C929D]">
              <span>{option.ecosystemLabel}</span>
              {isInstalled && (
                <span className="inline-flex items-center gap-1 text-[#4DC99A]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#4DC99A]" />
                  Detected
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="shrink-0">
          {isConnecting ? (
            <span className="inline-flex items-center gap-1 rounded-lg border border-white/20 bg-white/10 px-2.5 py-1 text-[11px] font-semibold text-[#F5F5F2]">
              <Loader2 className="h-3 w-3 animate-spin" />
              Connecting
            </span>
          ) : isInstalled ? (
            <span className="inline-flex items-center rounded-lg border border-[#1E9E6E]/40 bg-[#1E9E6E]/15 px-2.5 py-1 text-[11px] font-semibold text-[#4DC99A]">
              {actionLabel}
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-[#181C24] px-2.5 py-1 text-[11px] font-medium text-[#C5C9D0] transition group-hover:border-white/25 group-hover:text-white">
              {actionLabel}
              <ExternalLink className="h-2.5 w-2.5 opacity-75" />
            </span>
          )}
        </div>
      </button>
    );
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 14 }}
            transition={{ type: "spring", stiffness: 360, damping: 28 }}
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-label="Connect Wallet"
            className="studio-surface max-h-[88vh] w-full max-w-2xl overflow-y-auto rounded-2xl"
          >
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-white/8 bg-[#12151B]/95 px-5 py-4 backdrop-blur">
              <div>
                <h2 className="font-display text-lg font-bold tracking-tight text-[#F5F5F2]">
                  Connect Wallet
                </h2>
                <p className="mt-0.5 text-xs text-[#9A9FA8]">
                  Sign transactions on GenLayer Studionet (Chain ID 61999)
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close wallet dialog"
                className="rounded-lg p-1.5 text-[#9A9FA8] transition hover:bg-white/10 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-5 p-5">
              <div className="rounded-xl border border-[#1E9E6E]/30 bg-[#101917] p-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#4DC99A]">
                      <span className="h-2 w-2 rounded-full bg-[#4DC99A]" />
                      Quick Testnet Sandbox
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-[#C5C9D0]">
                      Generate a client side burner wallet funded automatically with 50 test GEN on Studionet. No browser extension required.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleSandboxClick}
                    disabled={busy || Boolean(connectingId)}
                    className="shrink-0 rounded-xl bg-[#F5F5F2] px-3.5 py-2 text-xs font-semibold text-[#0C0E12] transition hover:bg-white disabled:opacity-50"
                  >
                    {connectingId === "sandbox" ? "Funding 50 GEN..." : "Launch Sandbox"}
                  </button>
                </div>
              </div>

              {notice && (
                <div className="flex items-start gap-2.5 rounded-xl border border-[#D49B35]/35 bg-[#D49B35]/10 p-3.5 text-xs text-[#E6B85C]">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#D49B35]" />
                  <p className="leading-relaxed">{notice}</p>
                </div>
              )}

              <div>
                <div className="mb-2.5 flex items-center justify-between">
                  <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#8C929D]">
                    Popular EVM Wallets
                  </span>
                  {isMobile && (
                    <span className="inline-flex items-center gap-1 text-[11px] text-[#4DC99A]">
                      <Smartphone className="h-3 w-3" />
                      Mobile Deep Links Ready
                    </span>
                  )}
                </div>
                <div className="grid gap-2.5 sm:grid-cols-2">
                  {evmWallets.map(renderWalletRow)}
                </div>
              </div>

              <div>
                <div className="mb-2.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-[#8C929D]">
                  Multi Chain and Ecosystem Wallets
                </div>
                <div className="grid gap-2.5 sm:grid-cols-2">
                  {ecosystemWallets.map(renderWalletRow)}
                </div>
              </div>

              <div className="rounded-xl border border-white/6 bg-[#0C0E12] px-3.5 py-2.5 text-[11px] leading-relaxed text-[#6E7480]">
                Connecting an EVM wallet automatically prompts to add or switch to GenLayer Studionet (RPC https://studio.genlayer.com/api, Chain ID 61999).
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

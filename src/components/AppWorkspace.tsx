"use client";

import React, { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ExternalLink, Plus } from "lucide-react";
import type {
  ActiveWallet,
  Bounty,
  BountyStatus,
  ContractStats,
  Submission,
} from "@/lib/types";
import type { Eip1193Provider } from "@/lib/wallets";
import {
  CONTRACT_ADDRESS,
  GENLAYER_DISCORD_URL,
  GENLAYER_X_URL,
  GITHUB_REPO_URL,
  clearInjectedProvider,
  connectInjectedWallet,
  createNewSandboxWallet,
  explorerAddressUrl,
  extractFriendlyError,
  fetchBounties,
  fetchStats,
  fetchSubmissions,
  fundSandboxAddress,
} from "@/lib/genlayer";
import { LiveBackground } from "./LiveBackground";
import { BrandMark } from "./BrandMark";
import { GenLayerLogo } from "./GenLayerLogo";
import { WalletBar } from "./WalletBar";
import { ConnectWalletModal } from "./ConnectWalletModal";
import { StatsStrip } from "./StatsStrip";
import { ConsensusPipeline } from "./ConsensusPipeline";
import { BountyLedger } from "./BountyLedger";
import { BountyDetail } from "./BountyDetail";
import { CreateBountyModal } from "./CreateBountyModal";
import { ConsensusSection } from "./ConsensusSection";

const SANDBOX_STORAGE_KEY = "bounty_escrow_judge_sandbox_v1";

const HERO_PHRASES = [
  "Validator Consensus",
  "Weighted Rubrics",
  "Autonomous Escrow",
  "Verified Appeals",
];

interface AppWorkspaceProps {
  initialStats: ContractStats | null;
  initialBounties: Bounty[];
  initialSubmissions: Submission[];
}

export function AppWorkspace({
  initialStats,
  initialBounties,
  initialSubmissions,
}: AppWorkspaceProps) {
  const [stats, setStats] = useState<ContractStats | null>(initialStats);
  const [bounties, setBounties] = useState<Bounty[]>(initialBounties);
  const [selectedId, setSelectedId] = useState<number | null>(
    initialBounties.length > 0 ? initialBounties[0].id : null
  );
  const [submissions, setSubmissions] = useState<Submission[]>(initialSubmissions);
  const [statusFilter, setStatusFilter] = useState<"ALL" | BountyStatus>("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [loadingSubs, setLoadingSubs] = useState(false);
  const [composerOpen, setComposerOpen] = useState(false);
  const [walletModalOpen, setWalletModalOpen] = useState(false);
  const [phraseIdx, setPhraseIdx] = useState(0);

  const [wallet, setWallet] = useState<ActiveWallet>({
    mode: "none",
    address: null,
    label: "",
  });
  const [walletBusy, setWalletBusy] = useState(false);
  const [walletNote, setWalletNote] = useState<string | null>(null);
  const [hunterCounter, setHunterCounter] = useState(1);

  // Cycle the live hero highlight phrase smoothly
  useEffect(() => {
    const timer = setInterval(() => {
      setPhraseIdx((prev) => (prev + 1) % HERO_PHRASES.length);
    }, 3200);
    return () => clearInterval(timer);
  }, []);

  // Restore saved sandbox wallet from browser storage on mount
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(SANDBOX_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as ActiveWallet;
        if (parsed.mode === "sandbox" && parsed.address && parsed.privateKey) {
          setWallet(parsed);
        }
      }
    } catch {
      // Ignore storage read errors
    }
  }, []);

  const loadSubmissionsFor = useCallback(async (bountyId: number) => {
    setLoadingSubs(true);
    try {
      const list = await fetchSubmissions(bountyId);
      setSubmissions(list);
    } finally {
      setLoadingSubs(false);
    }
  }, []);

  const refreshAll = useCallback(async () => {
    setLoading(true);
    try {
      const [nextStats, nextBounties] = await Promise.all([
        fetchStats(),
        fetchBounties(0, 50),
      ]);
      setStats(nextStats);
      setBounties(nextBounties);
      const targetId =
        selectedId !== null && nextBounties.some((b) => b.id === selectedId)
          ? selectedId
          : nextBounties[0]?.id ?? null;
      setSelectedId(targetId);
      if (targetId !== null) {
        await loadSubmissionsFor(targetId);
      }
    } finally {
      setLoading(false);
    }
  }, [selectedId, loadSubmissionsFor]);

  const handleSelectBounty = async (id: number) => {
    setSelectedId(id);
    await loadSubmissionsFor(id);
  };

  const handleStartSandbox = async () => {
    setWalletBusy(true);
    setWalletNote(null);
    try {
      const created = createNewSandboxWallet("Sandbox Creator");
      await fundSandboxAddress(created.address!, 50);
      const ready: ActiveWallet = { ...created, funded: true };
      setWallet(ready);
      window.localStorage.setItem(SANDBOX_STORAGE_KEY, JSON.stringify(ready));
      setWalletNote("Funded 50 test GEN on Studionet");
    } catch (err) {
      setWalletNote(extractFriendlyError(err));
    } finally {
      setWalletBusy(false);
    }
  };

  const handleSwitchHunter = async () => {
    setWalletBusy(true);
    setWalletNote(null);
    try {
      const nextNum = hunterCounter;
      setHunterCounter((n) => n + 1);
      const hunter = createNewSandboxWallet(`Sandbox Hunter ${nextNum}`);
      await fundSandboxAddress(hunter.address!, 50);
      const ready: ActiveWallet = { ...hunter, funded: true };
      setWallet(ready);
      window.localStorage.setItem(SANDBOX_STORAGE_KEY, JSON.stringify(ready));
      setWalletNote(`Switched to funded Hunter ${nextNum}`);
    } catch (err) {
      setWalletNote(extractFriendlyError(err));
    } finally {
      setWalletBusy(false);
    }
  };

  const handleFundSandbox = async () => {
    if (!wallet.address) return;
    setWalletBusy(true);
    setWalletNote(null);
    try {
      await fundSandboxAddress(wallet.address, 50);
      setWalletNote("Added 50 test GEN");
    } catch (err) {
      setWalletNote(extractFriendlyError(err));
    } finally {
      setWalletBusy(false);
    }
  };

  const handleSelectEvmProvider = async (
    provider: Eip1193Provider,
    label: string
  ) => {
    setWalletBusy(true);
    setWalletNote(null);
    try {
      const connected = await connectInjectedWallet(provider, label);
      setWallet(connected);
      setWalletNote(`Connected via ${label}`);
    } finally {
      setWalletBusy(false);
    }
  };

  const handleDisconnect = () => {
    clearInjectedProvider();
    setWallet({ mode: "none", address: null, label: "" });
    setWalletNote(null);
    try {
      window.localStorage.removeItem(SANDBOX_STORAGE_KEY);
    } catch {
      // Ignore storage removal errors
    }
  };

  const selectedBounty =
    bounties.find((b) => b.id === selectedId) ?? bounties[0] ?? null;

  return (
    <div className="relative min-h-screen overflow-hidden bg-gradient-to-b from-[#0C0E12] via-[#0F1218] to-[#12151B] text-[#F5F5F2]">
      <LiveBackground />

      <header className="sticky top-0 z-30 border-b border-white/8 bg-[#0C0E12]/85 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3.5">
            <BrandMark className="h-10 w-10 shrink-0" />
            <div>
              <div className="font-display text-lg font-bold leading-none tracking-tight text-[#F5F5F2]">
                BountyEscrowJudge
              </div>
              <div className="mt-1 flex items-center gap-1.5 text-[11px] text-[#9A9FA8]">
                <span>Built on</span>
                <GenLayerLogo className="h-3.5 w-auto text-[#F5F5F2]" />
              </div>
            </div>
          </div>

          <WalletBar
            wallet={wallet}
            busy={walletBusy}
            onOpenConnectModal={() => setWalletModalOpen(true)}
            onStartSandbox={handleStartSandbox}
            onSwitchHunter={handleSwitchHunter}
            onFundSandbox={handleFundSandbox}
            onDisconnect={handleDisconnect}
            walletNote={walletNote}
          />
        </div>
      </header>

      <main className="relative z-10 mx-auto max-w-7xl space-y-6 px-4 py-9 sm:px-6 lg:px-8">
        <motion.section
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: "easeOut" }}
          className="flex flex-wrap items-end justify-between gap-6"
        >
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#1E9E6E]/35 bg-[#1E9E6E]/10 px-3 py-1 text-[11px] font-medium tracking-wide text-[#4DC99A]">
              <span className="relative flex h-2 w-2">
                <span className="live-ring absolute inline-flex h-full w-full rounded-full bg-[#1E9E6E]" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-[#4DC99A]" />
              </span>
              Live Intelligent Contract on GenLayer Studionet
            </div>

            <h1 className="mt-4 font-display text-3xl font-bold tracking-tight sm:text-5xl sm:leading-[1.08]">
              <span className="headline-sheen block">
                Public Bounties Judged by
              </span>
              <span className="relative mt-1 block h-[1.22em] overflow-hidden">
                <AnimatePresence mode="wait">
                  <motion.span
                    key={HERO_PHRASES[phraseIdx]}
                    initial={{ opacity: 0, y: 22, filter: "blur(6px)" }}
                    animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                    exit={{ opacity: 0, y: -22, filter: "blur(6px)" }}
                    transition={{ duration: 0.45, ease: "easeOut" }}
                    className="absolute inset-x-0 top-0 text-[#4DC99A]"
                  >
                    {HERO_PHRASES[phraseIdx]}
                  </motion.span>
                </AnimatePresence>
              </span>
            </h1>

            <p className="mt-3 text-sm leading-relaxed text-[#9A9FA8] sm:text-base">
              Publish weighted evaluation rubrics, submit public deliverable URLs, trigger live Optimistic Democracy validator consensus, and audit every score and appeal directly on Studionet.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setComposerOpen(true)}
              className="inline-flex items-center gap-2 rounded-xl bg-[#F5F5F2] px-4 py-2.5 text-xs font-semibold text-[#0C0E12] transition hover:bg-white"
            >
              <Plus className="h-4 w-4" />
              Create Bounty
            </button>
            <a
              href="#consensus"
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/14 bg-[#181C24] px-4 py-2.5 text-xs font-medium text-[#F5F5F2] transition hover:border-white/30 hover:bg-[#202530]"
            >
              Consensus Rules
            </a>
          </div>
        </motion.section>

        <ConsensusPipeline />

        <StatsStrip stats={stats} loading={loading} onRefresh={refreshAll} />

        <section className="grid items-start gap-6 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <BountyLedger
              bounties={bounties}
              selectedId={selectedBounty?.id ?? null}
              statusFilter={statusFilter}
              searchQuery={searchQuery}
              onStatusFilterChange={setStatusFilter}
              onSearchChange={setSearchQuery}
              onSelectBounty={handleSelectBounty}
            />
          </div>

          <div className="lg:col-span-7">
            <BountyDetail
              bounty={selectedBounty}
              submissions={submissions}
              loadingSubmissions={loadingSubs}
              wallet={wallet}
              onRequireWallet={async () => setWalletModalOpen(true)}
              onRefreshAll={refreshAll}
            />
          </div>
        </section>

        <ConsensusSection />
      </main>

      <footer className="relative z-10 mt-16 border-t border-white/8 bg-[#0A0C10]/95">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-6">
            <div className="flex flex-wrap items-center gap-3">
              <BrandMark className="h-8 w-8" />
              <div>
                <div className="font-display text-sm font-bold text-[#F5F5F2]">
                  BountyEscrowJudge
                </div>
                <div className="mt-0.5 flex items-center gap-1.5 text-[11px] text-[#9A9FA8]">
                  <span>Built on</span>
                  <GenLayerLogo className="h-3.5 w-auto text-[#F5F5F2]" />
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-5 text-xs">
              <a
                href={explorerAddressUrl(CONTRACT_ADDRESS)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-[#C5C9D0] transition hover:text-white hover:underline"
              >
                Studio Explorer
                <ExternalLink className="h-3 w-3" />
              </a>
              <a
                href={GITHUB_REPO_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-[#C5C9D0] transition hover:text-white hover:underline"
              >
                Contract Repository
                <ExternalLink className="h-3 w-3" />
              </a>

              <span className="hidden h-4 w-px bg-white/10 sm:inline-block" />

              <div className="flex items-center gap-2.5">
                <span className="font-mono text-[11px] font-medium uppercase tracking-wider text-[#9A9FA8]">
                  Join GenLayer
                </span>
                <a
                  href={GENLAYER_X_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="GenLayer on X"
                  title="Follow GenLayer on X"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-white/12 bg-[#141820] text-[#F5F5F2] transition hover:border-white/35 hover:bg-white/10 hover:text-white"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    className="h-4 w-4"
                    aria-hidden="true"
                  >
                    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                  </svg>
                </a>
                <a
                  href={GENLAYER_DISCORD_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="GenLayer on Discord"
                  title="Join GenLayer Discord"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-white/12 bg-[#141820] text-[#F5F5F2] transition hover:border-[#5865F2]/60 hover:bg-[#5865F2]/20 hover:text-white"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    className="h-4 w-4"
                    aria-hidden="true"
                  >
                    <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994a.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.028zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z" />
                  </svg>
                </a>
              </div>
            </div>
          </div>
        </div>
      </footer>

      <ConnectWalletModal
        open={walletModalOpen}
        busy={walletBusy}
        onClose={() => setWalletModalOpen(false)}
        onSelectEvmProvider={handleSelectEvmProvider}
        onStartSandbox={handleStartSandbox}
      />

      <CreateBountyModal
        open={composerOpen}
        wallet={wallet}
        onClose={() => setComposerOpen(false)}
        onRequireWallet={async () => setWalletModalOpen(true)}
        onCreated={refreshAll}
      />
    </div>
  );
}

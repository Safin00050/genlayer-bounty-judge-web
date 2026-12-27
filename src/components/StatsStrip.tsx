"use client";

import React, { useEffect, useState } from "react";
import { Check, Copy, ExternalLink, RefreshCw } from "lucide-react";
import type { ContractStats } from "@/lib/types";
import {
  CONTRACT_ADDRESS,
  explorerAddressUrl,
  shortenAddress,
} from "@/lib/genlayer";

interface StatsStripProps {
  stats: ContractStats | null;
  loading: boolean;
  onRefresh: () => Promise<void>;
}

function AnimatedNumber({ value }: { value: number }) {
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    let frame = 0;
    const duration = 550;
    const start = performance.now();
    const from = display;
    const delta = value - from;

    if (delta === 0) {
      setDisplay(value);
      return;
    }

    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(from + delta * eased));
      if (progress < 1) {
        frame = requestAnimationFrame(tick);
      }
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [value]);

  return <>{display}</>;
}

export function StatsStrip({ stats, loading, onRefresh }: StatsStripProps) {
  const [copied, setCopied] = useState(false);

  const copyContract = async () => {
    await navigator.clipboard.writeText(CONTRACT_ADDRESS);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const metrics = [
    { label: "Total Bounties", value: stats?.total_bounties ?? 0, tone: "text-[#F5F5F2]" },
    { label: "Open", value: stats?.open_bounties ?? 0, tone: "text-[#E6B85C]" },
    { label: "Awarded", value: stats?.awarded_bounties ?? 0, tone: "text-[#4DC99A]" },
    { label: "Cancelled", value: stats?.cancelled_bounties ?? 0, tone: "text-[#9A9FA8]" },
    { label: "Submissions", value: stats?.total_submissions ?? 0, tone: "text-[#F5F5F2]" },
    { label: "Approved", value: stats?.approved_submissions ?? 0, tone: "text-[#4DC99A]" },
    { label: "Appeals", value: stats?.total_appeals ?? 0, tone: "text-[#E6B85C]" },
  ];

  return (
    <section className="studio-surface overflow-hidden rounded-2xl">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/8 px-4 py-3 sm:px-5">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs">
          <span className="inline-flex items-center gap-2 font-medium text-[#4DC99A]">
            <span className="relative flex h-2 w-2">
              <span className="live-ring absolute inline-flex h-full w-full rounded-full bg-[#1E9E6E]" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-[#4DC99A]" />
            </span>
            Studionet Chain 61999 Live
          </span>
          <span className="text-white/15">|</span>
          <div className="inline-flex items-center gap-1.5">
            <span className="text-[#9A9FA8]">Contract</span>
            <code className="rounded-md border border-white/10 bg-[#0C0E12] px-2 py-0.5 font-mono text-[11px] text-[#E2E4E8] tabular-nums">
              <span className="hidden sm:inline">{CONTRACT_ADDRESS}</span>
              <span className="sm:hidden">{shortenAddress(CONTRACT_ADDRESS, 6)}</span>
            </code>
            <button
              type="button"
              onClick={copyContract}
              className="rounded p-1 text-[#9A9FA8] transition hover:bg-white/10 hover:text-white"
              title="Copy contract address"
            >
              {copied ? (
                <Check className="h-3.5 w-3.5 text-[#4DC99A]" />
              ) : (
                <Copy className="h-3.5 w-3.5" />
              )}
            </button>
          </div>
        </div>

        <div className="flex items-center gap-3 text-xs">
          <a
            href={explorerAddressUrl(CONTRACT_ADDRESS)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 font-medium text-[#D4D7DC] transition hover:text-white hover:underline"
          >
            Studio Explorer
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
          <button
            type="button"
            onClick={onRefresh}
            disabled={loading}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/12 bg-[#181C24] px-2.5 py-1 text-xs font-medium text-[#F5F5F2] transition hover:border-white/25 hover:bg-[#202530] disabled:opacity-50"
          >
            <RefreshCw className={`h-3 w-3 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 divide-x divide-y divide-white/6 sm:grid-cols-4 lg:grid-cols-7 lg:divide-y-0">
        {metrics.map((item) => (
          <div key={item.label} className="px-4 py-4 sm:px-5">
            <div className="text-[11px] font-medium uppercase tracking-wider text-[#8C929D]">
              {item.label}
            </div>
            <div
              className={`mt-1.5 font-mono text-2xl font-semibold tabular-nums ${item.tone}`}
            >
              <AnimatedNumber value={item.value} />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

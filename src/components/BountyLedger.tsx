"use client";

import React from "react";
import { motion } from "framer-motion";
import { ArrowRight, Search } from "lucide-react";
import type { Bounty, BountyStatus } from "@/lib/types";
import { StatusBadge } from "./StatusBadge";
import { shortenAddress } from "@/lib/genlayer";

interface BountyLedgerProps {
  bounties: Bounty[];
  selectedId: number | null;
  statusFilter: "ALL" | BountyStatus;
  searchQuery: string;
  onStatusFilterChange: (next: "ALL" | BountyStatus) => void;
  onSearchChange: (next: string) => void;
  onSelectBounty: (id: number) => void;
}

const FILTERS: { key: "ALL" | BountyStatus; label: string }[] = [
  { key: "ALL", label: "All" },
  { key: "OPEN", label: "Open" },
  { key: "AWARDED", label: "Awarded" },
  { key: "CANCELLED", label: "Cancelled" },
];

export function BountyLedger({
  bounties,
  selectedId,
  statusFilter,
  searchQuery,
  onStatusFilterChange,
  onSearchChange,
  onSelectBounty,
}: BountyLedgerProps) {
  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filtered = bounties.filter((b) => {
    if (statusFilter !== "ALL" && b.status !== statusFilter) return false;
    if (!normalizedQuery) return true;
    return (
      b.title.toLowerCase().includes(normalizedQuery) ||
      b.description.toLowerCase().includes(normalizedQuery) ||
      b.creator.toLowerCase().includes(normalizedQuery) ||
      String(b.id) === normalizedQuery
    );
  });

  return (
    <div className="studio-surface flex flex-col overflow-hidden rounded-2xl">
      <div className="border-b border-white/8 p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-lg font-semibold tracking-tight text-[#F5F5F2]">
            Bounty Ledger
          </h2>
          <span className="rounded-md border border-white/10 bg-[#0C0E12] px-2 py-0.5 font-mono text-[11px] text-[#9A9FA8] tabular-nums">
            {filtered.length} of {bounties.length}
          </span>
        </div>

        <div className="mt-3.5 flex flex-wrap items-center gap-1 rounded-xl border border-white/8 bg-[#0C0E12] p-1">
          {FILTERS.map((f) => {
            const active = statusFilter === f.key;
            return (
              <button
                key={f.key}
                type="button"
                onClick={() => onStatusFilterChange(f.key)}
                className={`relative rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                  active ? "text-[#0C0E12]" : "text-[#9A9FA8] hover:text-[#F5F5F2]"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="ledgerFilterPill"
                    transition={{ type: "spring", stiffness: 380, damping: 32 }}
                    className="absolute inset-0 rounded-lg bg-[#F5F5F2]"
                  />
                )}
                <span className="relative z-10">{f.label}</span>
              </button>
            );
          })}
        </div>

        <div className="relative mt-3">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#6E7480]" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search by title, id, or creator"
            className="w-full rounded-xl border border-white/10 bg-[#0C0E12] py-2 pl-8 pr-3 text-xs text-[#F5F5F2] placeholder:text-[#6E7480] focus:border-white/30 focus:outline-none"
          />
        </div>
      </div>

      <div className="divide-y divide-white/6">
        {filtered.length === 0 ? (
          <div className="p-8 text-center text-xs text-[#9A9FA8]">
            No bounties match the active filter.
          </div>
        ) : (
          filtered.map((bounty, idx) => {
            const selected = bounty.id === selectedId;
            return (
              <motion.button
                key={bounty.id}
                type="button"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25, delay: idx * 0.04 }}
                onClick={() => onSelectBounty(bounty.id)}
                className={`group relative block w-full text-left transition ${
                  selected ? "bg-[#F5F5F2]/[0.055]" : "bg-transparent hover:bg-[#F5F5F2]/[0.025]"
                }`}
              >
                {selected && (
                  <span className="absolute inset-y-0 left-0 w-[2.5px] bg-[#1E9E6E]" />
                )}
                <div className="flex items-start justify-between gap-3 p-4 sm:px-5">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-[11px] font-semibold text-[#D4D7DC] tabular-nums">
                        #{bounty.id}
                      </span>
                      <StatusBadge status={bounty.status} />
                      <span className="font-mono text-[11px] text-[#8C929D] tabular-nums">
                        Pass {bounty.passing_score}/100
                      </span>
                    </div>
                    <h3 className="mt-2 truncate font-display text-sm font-semibold tracking-tight text-[#F5F5F2] group-hover:text-white">
                      {bounty.title}
                    </h3>
                    <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#9A9FA8]">
                      {bounty.description}
                    </p>
                    <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-[#6E7480]">
                      <span className="text-[#C5C9D0]">{bounty.criteria.length} criteria</span>
                      <span className="text-[#C5C9D0]">
                        {bounty.submission_count}{" "}
                        {bounty.submission_count === 1 ? "submission" : "submissions"}
                      </span>
                      <span className="font-mono tabular-nums">
                        Creator {shortenAddress(bounty.creator, 4)}
                      </span>
                    </div>
                  </div>
                  <ArrowRight
                    className={`mt-1 h-4 w-4 shrink-0 transition ${
                      selected
                        ? "translate-x-0.5 text-[#4DC99A]"
                        : "text-[#545A66] group-hover:translate-x-0.5 group-hover:text-[#F5F5F2]"
                    }`}
                  />
                </div>
              </motion.button>
            );
          })
        )}
      </div>
    </div>
  );
}

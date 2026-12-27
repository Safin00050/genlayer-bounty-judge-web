"use client";

import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";

const STAGES = [
  {
    step: "01",
    title: "Web Fetch",
    sub: "gl.nondet.web.render",
    note: "Retrieves public URL text cleanly",
  },
  {
    step: "02",
    title: "Leader Scoring",
    sub: "0 to 100 JSON mode",
    note: "Scores each criterion independently",
  },
  {
    step: "03",
    title: "Validator Equivalence",
    sub: "15 point tolerance band",
    note: "Independent recheck across validators",
  },
  {
    step: "04",
    title: "On Chain Verdict",
    sub: "Deterministic rubric math",
    note: "Finalizes state and records winner",
  },
];

const TICKER_ITEMS = [
  "STUDIONET CHAIN 61999 ACTIVE",
  "CUSTOM VALIDATOR EQUIVALENCE WITHIN 15 POINTS",
  "DETERMINISTIC WEIGHTED RUBRIC ARITHMETIC",
  "SINGLE APPEAL GUARD ENFORCED ON CHAIN",
  "UNTRUSTED CONTENT BOUNDARIES ACTIVE",
];

export function ConsensusPipeline() {
  const [activeIdx, setActiveIdx] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % STAGES.length);
    }, 2600);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="studio-surface overflow-hidden rounded-2xl">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/8 px-4 py-2.5 sm:px-5">
        <div className="flex items-center gap-2">
          <span className="relative flex h-2 w-2">
            <span className="live-ring absolute inline-flex h-full w-full rounded-full bg-[#1E9E6E]" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-[#4DC99A]" />
          </span>
          <span className="font-mono text-[11px] font-medium uppercase tracking-widest text-[#D4D7DC]">
            Consensus Execution Pipeline
          </span>
        </div>

        <div className="hidden max-w-md overflow-hidden sm:block">
          <div className="ticker-track font-mono text-[10px] tracking-widest text-[#8C929D]">
            <span className="whitespace-nowrap pr-8">
              {TICKER_ITEMS.join("   ·   ")}   ·   
            </span>
            <span className="whitespace-nowrap pr-8">
              {TICKER_ITEMS.join("   ·   ")}   ·   
            </span>
          </div>
        </div>
      </div>

      <div className="grid divide-y divide-white/8 sm:grid-cols-2 sm:divide-x sm:divide-y-0 lg:grid-cols-4">
        {STAGES.map((stage, idx) => {
          const active = idx === activeIdx;
          return (
            <button
              key={stage.step}
              type="button"
              onClick={() => setActiveIdx(idx)}
              className={`relative px-5 py-4 text-left transition ${
                active ? "bg-[#F5F5F2]/[0.045]" : "bg-transparent hover:bg-[#F5F5F2]/[0.02]"
              }`}
            >
              <div className="flex items-center justify-between">
                <span
                  className={`font-mono text-xs font-semibold tabular-nums transition ${
                    active ? "text-[#4DC99A]" : "text-[#6E7480]"
                  }`}
                >
                  {stage.step}
                </span>
                <span
                  className={`h-1.5 w-1.5 rounded-full transition ${
                    active ? "bg-[#4DC99A]" : "bg-white/15"
                  }`}
                />
              </div>

              <div
                className={`mt-3 font-display text-sm font-semibold tracking-tight transition ${
                  active ? "text-[#F5F5F2]" : "text-[#B5B9C2]"
                }`}
              >
                {stage.title}
              </div>
              <div className="mt-1 font-mono text-[11px] text-[#8C929D]">
                {stage.sub}
              </div>
              <div className="mt-1.5 text-[11px] text-[#6E7480]">
                {stage.note}
              </div>

              <div className="mt-3.5 h-[2px] w-full overflow-hidden bg-white/8">
                {active && (
                  <motion.div
                    key={`bar-${activeIdx}`}
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: 1 }}
                    transition={{ duration: 2.55, ease: "linear" }}
                    style={{ transformOrigin: "left" }}
                    className="h-full w-full bg-[#1E9E6E]"
                  />
                )}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

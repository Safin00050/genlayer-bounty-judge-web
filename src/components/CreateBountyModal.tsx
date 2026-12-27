"use client";

import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { AlertCircle, CheckCircle2, Loader2, Plus, Trash2, X } from "lucide-react";
import type { ActiveWallet, TxFeedback } from "@/lib/types";
import { BOUNTY_PRESETS } from "@/lib/presets";
import {
  executeContractWrite,
  explorerTxUrl,
  extractFriendlyError,
} from "@/lib/genlayer";

interface CreateBountyModalProps {
  open: boolean;
  wallet: ActiveWallet;
  onClose: () => void;
  onRequireWallet: () => Promise<void>;
  onCreated: () => Promise<void>;
}

interface DraftCriterion {
  id: string;
  requirement: string;
  weight: number;
  mandatory: boolean;
}

export function CreateBountyModal({
  open,
  wallet,
  onClose,
  onRequireWallet,
  onCreated,
}: CreateBountyModalProps) {
  const initial = BOUNTY_PRESETS[0];
  const [title, setTitle] = useState(initial.title);
  const [rewardLabel, setRewardLabel] = useState(initial.rewardLabel);
  const [description, setDescription] = useState(initial.description);
  const [mode, setMode] = useState<"structured" | "plaintext">("structured");
  const [passingScore, setPassingScore] = useState(initial.passingScore);
  const [criterionPassScore, setCriterionPassScore] = useState(
    initial.criterionPassScore
  );
  const [revisionFloor, setRevisionFloor] = useState(initial.revisionFloor);
  const [criteria, setCriteria] = useState<DraftCriterion[]>(initial.criteria);
  const [plainRubric, setPlainRubric] = useState(initial.plainTextRubric);
  const [tx, setTx] = useState<TxFeedback>({ stage: "idle", label: "" });

  const totalWeight = criteria.reduce((sum, c) => sum + Number(c.weight || 0), 0);
  const isBusy =
    tx.stage === "signing" || tx.stage === "submitted" || tx.stage === "consensus";

  const applyPreset = (idx: number) => {
    const p = BOUNTY_PRESETS[idx];
    if (!p) return;
    setTitle(p.title);
    setRewardLabel(p.rewardLabel);
    setDescription(p.description);
    setPassingScore(p.passingScore);
    setCriterionPassScore(p.criterionPassScore);
    setRevisionFloor(p.revisionFloor);
    setCriteria(p.criteria.map((c) => ({ ...c })));
    setPlainRubric(p.plainTextRubric);
  };

  const addCriterion = () => {
    if (criteria.length >= 8) return;
    setCriteria([
      ...criteria,
      {
        id: `criterion_${criteria.length + 1}`,
        requirement: "",
        weight: 0,
        mandatory: false,
      },
    ]);
  };

  const removeCriterion = (index: number) => {
    if (criteria.length <= 1) return;
    setCriteria(criteria.filter((_, i) => i !== index));
  };

  const updateCriterion = (index: number, patch: Partial<DraftCriterion>) => {
    setCriteria(criteria.map((c, i) => (i === index ? { ...c, ...patch } : c)));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!wallet.address || wallet.mode === "none") {
      await onRequireWallet();
      return;
    }

    let rubricPayload = plainRubric.trim();
    if (mode === "structured") {
      if (totalWeight !== 100) {
        setTx({
          stage: "error",
          label: "Weights must sum to 100",
          detail: `Current total is ${totalWeight}%. Adjust criterion weights before publishing.`,
        });
        return;
      }
      rubricPayload = JSON.stringify({
        passing_score: passingScore,
        criterion_pass_score: criterionPassScore,
        revision_floor: revisionFloor,
        criteria: criteria.map((c) => ({
          id: c.id.trim(),
          requirement: c.requirement.trim(),
          weight: Number(c.weight),
          mandatory: Boolean(c.mandatory),
        })),
      });
    }

    try {
      setTx({ stage: "signing", label: "Publish bounty on Studionet" });
      const { hash } = await executeContractWrite({
        wallet,
        functionName: "create_bounty",
        args: [
          title.trim(),
          description.trim(),
          rubricPayload,
          rewardLabel.trim(),
        ],
        onStage: (stage, txHash) => {
          setTx({ stage, label: "Publish bounty on Studionet", hash: txHash });
        },
      });
      setTx({
        stage: "confirmed",
        label: "Bounty published on Studionet",
        hash,
      });
      await onCreated();
    } catch (err) {
      setTx({
        stage: "error",
        label: "Could not publish bounty",
        detail: extractFriendlyError(err),
      });
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ type: "spring", stiffness: 360, damping: 28 }}
            className="studio-surface max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl"
          >
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-white/8 bg-[#12151B]/95 px-6 py-4 backdrop-blur">
              <div>
                <h2 className="font-display text-xl font-bold tracking-tight text-[#F5F5F2]">
                  Create Rubric Bounty
                </h2>
                <p className="text-xs text-[#9A9FA8]">
                  Publish a new bounty directly to BountyEscrowJudge on Studionet.
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg p-1.5 text-[#9A9FA8] hover:bg-white/10 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5 p-6">
              <div>
                <div className="text-[11px] font-semibold uppercase tracking-wider text-[#6E7480]">
                  Quick Presets
                </div>
                <div className="mt-2 flex flex-wrap gap-2">
                  {BOUNTY_PRESETS.map((preset, idx) => (
                    <button
                      key={preset.name}
                      type="button"
                      onClick={() => applyPreset(idx)}
                      className="rounded-lg border border-white/12 bg-[#181C24] px-3 py-1.5 text-xs font-medium text-[#E2E4E8] transition hover:border-white/25 hover:bg-[#202530]"
                    >
                      {preset.name}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-[#C5C9D0]">
                    Bounty Title
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={120}
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-white/10 bg-[#0C0E12] px-3 py-2 text-xs text-[#F5F5F2] focus:border-white/30 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#C5C9D0]">
                    Reward Label
                  </label>
                  <input
                    type="text"
                    maxLength={120}
                    value={rewardLabel}
                    onChange={(e) => setRewardLabel(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-white/10 bg-[#0C0E12] px-3 py-2 text-xs text-[#F5F5F2] focus:border-white/30 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#C5C9D0]">
                  Deliverable Specification
                </label>
                <textarea
                  required
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-white/10 bg-[#0C0E12] px-3 py-2 text-xs text-[#F5F5F2] focus:border-white/30 focus:outline-none"
                />
              </div>

              <div className="rounded-xl border border-white/10 bg-[#101319] p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="text-xs font-semibold text-[#F5F5F2]">
                    Rubric Format
                  </div>
                  <div className="inline-flex rounded-lg border border-white/10 bg-[#0C0E12] p-0.5 text-xs">
                    <button
                      type="button"
                      onClick={() => setMode("structured")}
                      className={`rounded-md px-2.5 py-1 font-medium transition ${
                        mode === "structured"
                          ? "bg-[#F5F5F2] text-[#0C0E12]"
                          : "text-[#9A9FA8] hover:text-white"
                      }`}
                    >
                      Structured JSON Builder
                    </button>
                    <button
                      type="button"
                      onClick={() => setMode("plaintext")}
                      className={`rounded-md px-2.5 py-1 font-medium transition ${
                        mode === "plaintext"
                          ? "bg-[#F5F5F2] text-[#0C0E12]"
                          : "text-[#9A9FA8] hover:text-white"
                      }`}
                    >
                      Plain Text Mode
                    </button>
                  </div>
                </div>

                {mode === "structured" ? (
                  <div className="mt-4 space-y-4">
                    <div className="grid grid-cols-3 gap-3">
                      <div>
                        <label className="block text-[11px] font-medium text-[#9A9FA8]">
                          Passing Score
                        </label>
                        <input
                          type="number"
                          min={1}
                          max={100}
                          value={passingScore}
                          onChange={(e) => setPassingScore(Number(e.target.value))}
                          className="mt-1 w-full rounded-lg border border-white/10 bg-[#0C0E12] px-2.5 py-1.5 font-mono text-xs text-[#F5F5F2] tabular-nums"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-medium text-[#9A9FA8]">
                          Criterion Pass
                        </label>
                        <input
                          type="number"
                          min={1}
                          max={100}
                          value={criterionPassScore}
                          onChange={(e) =>
                            setCriterionPassScore(Number(e.target.value))
                          }
                          className="mt-1 w-full rounded-lg border border-white/10 bg-[#0C0E12] px-2.5 py-1.5 font-mono text-xs text-[#F5F5F2] tabular-nums"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-medium text-[#9A9FA8]">
                          Revision Floor
                        </label>
                        <input
                          type="number"
                          min={0}
                          max={99}
                          value={revisionFloor}
                          onChange={(e) => setRevisionFloor(Number(e.target.value))}
                          className="mt-1 w-full rounded-lg border border-white/10 bg-[#0C0E12] px-2.5 py-1.5 font-mono text-xs text-[#F5F5F2] tabular-nums"
                        />
                      </div>
                    </div>

                    <div className="space-y-2.5">
                      {criteria.map((c, idx) => (
                        <div
                          key={idx}
                          className="rounded-xl border border-white/8 bg-[#161A22] p-3"
                        >
                          <div className="flex flex-wrap items-center gap-2">
                            <input
                              type="text"
                              required
                              value={c.id}
                              onChange={(e) =>
                                updateCriterion(idx, { id: e.target.value })
                              }
                              placeholder="criterion_id"
                              className="w-36 rounded-lg border border-white/10 bg-[#0C0E12] px-2.5 py-1 font-mono text-xs text-[#F5F5F2]"
                            />
                            <div className="flex items-center gap-1">
                              <input
                                type="number"
                                min={1}
                                max={100}
                                required
                                value={c.weight}
                                onChange={(e) =>
                                  updateCriterion(idx, {
                                    weight: Number(e.target.value),
                                  })
                                }
                                className="w-16 rounded-lg border border-white/10 bg-[#0C0E12] px-2 py-1 font-mono text-xs text-[#F5F5F2] tabular-nums"
                              />
                              <span className="text-xs text-[#9A9FA8]">%</span>
                            </div>
                            <label className="inline-flex items-center gap-1.5 text-xs text-[#C5C9D0]">
                              <input
                                type="checkbox"
                                checked={c.mandatory}
                                onChange={(e) =>
                                  updateCriterion(idx, {
                                    mandatory: e.target.checked,
                                  })
                                }
                              />
                              Mandatory
                            </label>
                            {criteria.length > 1 && (
                              <button
                                type="button"
                                onClick={() => removeCriterion(idx)}
                                className="ml-auto rounded p-1 text-[#6E7480] hover:bg-[#C95B5B]/15 hover:text-[#E58080]"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            )}
                          </div>
                          <input
                            type="text"
                            required
                            value={c.requirement}
                            onChange={(e) =>
                              updateCriterion(idx, { requirement: e.target.value })
                            }
                            placeholder="Requirement description scored from 0 to 100"
                            className="mt-2 w-full rounded-lg border border-white/10 bg-[#0C0E12] px-2.5 py-1.5 text-xs text-[#F5F5F2]"
                          />
                        </div>
                      ))}
                    </div>

                    <div className="flex items-center justify-between">
                      <button
                        type="button"
                        onClick={addCriterion}
                        disabled={criteria.length >= 8}
                        className="inline-flex items-center gap-1 rounded-lg border border-white/12 bg-[#181C24] px-2.5 py-1 text-xs font-medium text-[#E2E4E8] hover:bg-[#202530] disabled:opacity-40"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        Add Criterion
                      </button>
                      <div
                        className={`font-mono text-xs font-semibold tabular-nums ${
                          totalWeight === 100 ? "text-[#4DC99A]" : "text-[#E58080]"
                        }`}
                      >
                        Total Weight: {totalWeight}% / 100%
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="mt-4">
                    <label className="block text-[11px] font-medium text-[#9A9FA8]">
                      Plain Text Rubric
                    </label>
                    <textarea
                      required
                      rows={4}
                      value={plainRubric}
                      onChange={(e) => setPlainRubric(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-white/10 bg-[#0C0E12] px-3 py-2 text-xs text-[#F5F5F2] focus:border-white/30 focus:outline-none"
                    />
                  </div>
                )}
              </div>

              {tx.stage !== "idle" && (
                <div
                  className={`flex flex-wrap items-center justify-between gap-2 rounded-xl border px-4 py-3 text-xs ${
                    tx.stage === "error"
                      ? "border-[#C95B5B]/35 bg-[#C95B5B]/10 text-[#E58080]"
                      : tx.stage === "confirmed"
                      ? "border-[#1E9E6E]/35 bg-[#1E9E6E]/12 text-[#88E0BC]"
                      : "border-[#D49B35]/35 bg-[#D49B35]/10 text-[#E6B85C]"
                  }`}
                >
                  <div className="flex items-center gap-2">
                    {tx.stage === "error" ? (
                      <AlertCircle className="h-4 w-4 shrink-0" />
                    ) : tx.stage === "confirmed" ? (
                      <CheckCircle2 className="h-4 w-4 shrink-0" />
                    ) : (
                      <Loader2 className="h-4 w-4 shrink-0 animate-spin" />
                    )}
                    <div>
                      <div className="font-semibold">{tx.label}</div>
                      {tx.detail && <div className="mt-0.5">{tx.detail}</div>}
                    </div>
                  </div>
                  {tx.hash && (
                    <a
                      href={explorerTxUrl(tx.hash)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-mono underline"
                    >
                      View Transaction
                    </a>
                  )}
                </div>
              )}

              <div className="flex items-center justify-end gap-2 border-t border-white/8 pt-4">
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-lg px-4 py-2 text-xs font-medium text-[#9A9FA8] hover:bg-white/5 hover:text-white"
                >
                  Close
                </button>
                <button
                  type="submit"
                  disabled={isBusy || (mode === "structured" && totalWeight !== 100)}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#F5F5F2] px-4 py-2 text-xs font-semibold text-[#0C0E12] transition hover:bg-white disabled:opacity-45"
                >
                  {isBusy ? "Publishing..." : "Publish Bounty on Studionet"}
                </button>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

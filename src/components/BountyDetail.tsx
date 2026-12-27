"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import {
  AlertCircle,
  CheckCircle2,
  ExternalLink,
  Loader2,
  RotateCcw,
  Send,
  XCircle,
} from "lucide-react";
import type { ActiveWallet, Bounty, Submission, TxFeedback } from "@/lib/types";
import { StatusBadge } from "./StatusBadge";
import {
  executeContractWrite,
  explorerAddressUrl,
  explorerTxUrl,
  extractFriendlyError,
  shortenAddress,
} from "@/lib/genlayer";

interface BountyDetailProps {
  bounty: Bounty | null;
  submissions: Submission[];
  loadingSubmissions: boolean;
  wallet: ActiveWallet;
  onRequireWallet: () => Promise<void>;
  onRefreshAll: () => Promise<void>;
}

export function BountyDetail({
  bounty,
  submissions,
  loadingSubmissions,
  wallet,
  onRequireWallet,
  onRefreshAll,
}: BountyDetailProps) {
  const [deliverableUrl, setDeliverableUrl] = useState("");
  const [summary, setSummary] = useState("");
  const [appealTargetId, setAppealTargetId] = useState<number | null>(null);
  const [appealUrl, setAppealUrl] = useState("");
  const [appealNote, setAppealNote] = useState("");
  const [tx, setTx] = useState<TxFeedback>({ stage: "idle", label: "" });

  if (!bounty) {
    return (
      <div className="studio-surface flex min-h-[420px] items-center justify-center rounded-2xl p-10 text-center">
        <div>
          <h3 className="font-display text-xl font-semibold text-[#F5F5F2]">
            Select a Bounty from the Ledger
          </h3>
          <p className="mt-2 text-xs text-[#9A9FA8]">
            Inspect its weighted rubric, live validator scores, and interactive actions.
          </p>
        </div>
      </div>
    );
  }

  const activeAddress = wallet.address?.toLowerCase() || "";
  const isCreator = Boolean(activeAddress && activeAddress === bounty.creator.toLowerCase());
  const alreadySubmitted = Boolean(
    activeAddress && submissions.some((s) => s.hunter.toLowerCase() === activeAddress)
  );
  const isBusy =
    tx.stage === "signing" || tx.stage === "submitted" || tx.stage === "consensus";

  const runAction = async (
    label: string,
    functionName: string,
    args: (string | number | boolean)[],
    onSuccess?: () => void
  ) => {
    if (!wallet.address || wallet.mode === "none") {
      await onRequireWallet();
      return;
    }
    try {
      setTx({ stage: "signing", label });
      const { hash } = await executeContractWrite({
        wallet,
        functionName,
        args,
        onStage: (stage, txHash) => {
          setTx({ stage, label, hash: txHash });
        },
      });
      setTx({
        stage: "confirmed",
        label: `${label} confirmed on Studionet`,
        hash,
      });
      onSuccess?.();
      await onRefreshAll();
    } catch (err) {
      setTx({
        stage: "error",
        label: `${label} did not succeed`,
        detail: extractFriendlyError(err),
      });
    }
  };

  const handleSubmitDeliverable = async (e: React.FormEvent) => {
    e.preventDefault();
    await runAction(
      "Submit deliverable",
      "submit_deliverable",
      [bounty.id, deliverableUrl.trim(), summary.trim()],
      () => {
        setDeliverableUrl("");
        setSummary("");
      }
    );
  };

  const handleJudge = async (submissionId: number) => {
    await runAction("Live validator judging", "judge_submission", [
      bounty.id,
      submissionId,
    ]);
  };

  const handleAppeal = async (e: React.FormEvent, submissionId: number) => {
    e.preventDefault();
    await runAction(
      "Appeal submission",
      "appeal_submission",
      [bounty.id, submissionId, appealUrl.trim(), appealNote.trim()],
      () => {
        setAppealTargetId(null);
        setAppealUrl("");
        setAppealNote("");
      }
    );
  };

  const handleCancel = async () => {
    await runAction("Cancel bounty", "cancel_bounty", [bounty.id]);
  };

  const txProgress =
    tx.stage === "signing"
      ? 25
      : tx.stage === "submitted"
      ? 55
      : tx.stage === "consensus"
      ? 80
      : tx.stage === "confirmed"
      ? 100
      : 0;

  return (
    <motion.div
      key={bounty.id}
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28 }}
      className="space-y-5"
    >
      <div className="studio-surface rounded-2xl p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-xs font-semibold text-[#D4D7DC] tabular-nums">
                Bounty #{bounty.id}
              </span>
              <StatusBadge status={bounty.status} />
              {bounty.reward_label && (
                <span className="rounded-full border border-white/12 bg-[#181C24] px-2.5 py-0.5 text-[11px] font-medium text-[#D4D7DC]">
                  {bounty.reward_label}
                </span>
              )}
            </div>
            <h2 className="mt-2.5 font-display text-2xl font-bold tracking-tight text-[#F5F5F2]">
              {bounty.title}
            </h2>
          </div>

          {bounty.status === "OPEN" && !bounty.has_winner && isCreator && (
            <button
              type="button"
              onClick={handleCancel}
              disabled={isBusy}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#C95B5B]/35 bg-[#C95B5B]/12 px-3 py-1.5 text-xs font-medium text-[#E58080] transition hover:bg-[#C95B5B]/20 disabled:opacity-50"
            >
              <XCircle className="h-3.5 w-3.5" />
              Cancel Bounty
            </button>
          )}
        </div>

        <p className="mt-3 text-sm leading-relaxed text-[#C5C9D0]">
          {bounty.description}
        </p>

        <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-white/8 pt-4 text-xs text-[#9A9FA8]">
          <div>
            Creator{" "}
            <a
              href={explorerAddressUrl(bounty.creator)}
              target="_blank"
              rel="noopener noreferrer"
              className="font-mono text-[#F5F5F2] hover:underline tabular-nums"
            >
              {shortenAddress(bounty.creator, 6)}
            </a>
            {isCreator && (
              <span className="ml-1.5 rounded border border-white/12 bg-white/5 px-1.5 py-0.5 text-[10px] font-medium text-[#D4D7DC]">
                Active Wallet
              </span>
            )}
          </div>
          {bounty.has_winner && bounty.winner && (
            <div>
              Winner{" "}
              <a
                href={explorerAddressUrl(bounty.winner)}
                target="_blank"
                rel="noopener noreferrer"
                className="font-mono text-[#4DC99A] hover:underline tabular-nums"
              >
                {shortenAddress(bounty.winner, 6)}
              </a>{" "}
              (Submission #{bounty.winning_submission_id})
            </div>
          )}
        </div>

        {tx.stage !== "idle" && (
          <div
            className={`mt-4 overflow-hidden rounded-xl border px-4 py-3 text-xs ${
              tx.stage === "error"
                ? "border-[#C95B5B]/35 bg-[#C95B5B]/10 text-[#E58080]"
                : tx.stage === "confirmed"
                ? "border-[#1E9E6E]/35 bg-[#1E9E6E]/12 text-[#88E0BC]"
                : "border-[#D49B35]/35 bg-[#D49B35]/10 text-[#E6B85C]"
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                {tx.stage === "error" ? (
                  <AlertCircle className="h-4 w-4 shrink-0" />
                ) : tx.stage === "confirmed" ? (
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                ) : (
                  <Loader2 className="h-4 w-4 shrink-0 animate-spin" />
                )}
                <div>
                  <div className="font-semibold">
                    {tx.stage === "signing" && `Preparing and signing: ${tx.label}`}
                    {tx.stage === "submitted" && `Broadcast to Studionet: ${tx.label}`}
                    {tx.stage === "consensus" &&
                      `Waiting for Optimistic Democracy validator consensus: ${tx.label}`}
                    {tx.stage === "confirmed" && tx.label}
                    {tx.stage === "error" && tx.label}
                  </div>
                  {tx.detail && <div className="mt-0.5 opacity-90">{tx.detail}</div>}
                </div>
              </div>
              {tx.hash && (
                <a
                  href={explorerTxUrl(tx.hash)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-mono underline"
                >
                  View Transaction
                  <ExternalLink className="h-3 w-3" />
                </a>
              )}
            </div>
            {txProgress > 0 && tx.stage !== "error" && (
              <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-black/35">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${txProgress}%` }}
                  transition={{ duration: 0.45 }}
                  className="h-full rounded-full bg-[#1E9E6E]"
                />
              </div>
            )}
          </div>
        )}
      </div>

      <div className="studio-surface rounded-2xl p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-display text-lg font-semibold tracking-tight text-[#F5F5F2]">
            Weighted Evaluation Rubric
          </h3>
          <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] tabular-nums">
            <span className="rounded-md border border-[#1E9E6E]/30 bg-[#1E9E6E]/10 px-2 py-0.5 text-[#4DC99A]">
              Pass {bounty.passing_score}
            </span>
            <span className="rounded-md border border-white/12 bg-white/5 px-2 py-0.5 text-[#D4D7DC]">
              Criterion {bounty.criterion_pass_score}
            </span>
            <span className="rounded-md border border-[#D49B35]/30 bg-[#D49B35]/10 px-2 py-0.5 text-[#E6B85C]">
              Revision Floor {bounty.revision_floor}
            </span>
          </div>
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-white/8 text-[11px] uppercase tracking-wider text-[#6E7480]">
                <th className="pb-2.5 pr-4 font-medium">Criterion</th>
                <th className="pb-2.5 pr-4 font-medium">Requirement</th>
                <th className="pb-2.5 pr-4 text-right font-medium">Weight</th>
                <th className="pb-2.5 text-right font-medium">Rule</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/6">
              {bounty.criteria.map((c) => (
                <tr key={c.id}>
                  <td className="py-3 pr-4 font-mono font-semibold text-[#F5F5F2]">
                    {c.id}
                  </td>
                  <td className="py-3 pr-4 leading-relaxed text-[#C5C9D0]">
                    {c.requirement}
                  </td>
                  <td className="py-3 pr-4 text-right font-mono font-semibold text-[#F5F5F2] tabular-nums">
                    {c.weight}%
                  </td>
                  <td className="py-3 text-right">
                    {c.mandatory ? (
                      <span className="inline-flex rounded-md border border-[#D49B35]/30 bg-[#D49B35]/12 px-2 py-0.5 text-[11px] font-medium text-[#E6B85C]">
                        Mandatory
                      </span>
                    ) : (
                      <span className="text-[#6E7480]">Weighted</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="studio-surface rounded-2xl p-6">
        <div className="flex items-center justify-between gap-2">
          <h3 className="font-display text-lg font-semibold tracking-tight text-[#F5F5F2]">
            Submissions and Consensus Verdicts
          </h3>
          <span className="rounded-md border border-white/10 bg-[#0C0E12] px-2 py-0.5 font-mono text-[11px] text-[#9A9FA8] tabular-nums">
            {submissions.length} total
          </span>
        </div>

        {loadingSubmissions ? (
          <div className="flex items-center gap-2 py-8 text-xs text-[#9A9FA8]">
            <Loader2 className="h-4 w-4 animate-spin text-[#4DC99A]" />
            Reading submissions from Studionet...
          </div>
        ) : submissions.length === 0 ? (
          <div className="mt-4 rounded-xl border border-dashed border-white/12 bg-[#0C0E12]/60 p-6 text-center text-xs text-[#9A9FA8]">
            No deliverables have been submitted to this bounty yet.
          </div>
        ) : (
          <div className="mt-4 space-y-4">
            {submissions.map((sub) => {
              const isHunter = Boolean(
                activeAddress && activeAddress === sub.hunter.toLowerCase()
              );
              const canAppeal =
                bounty.status === "OPEN" &&
                !sub.appealed &&
                (sub.status === "NEEDS_REVISION" || sub.status === "REJECTED") &&
                isHunter;
              const canJudge = bounty.status === "OPEN" && sub.status === "PENDING";

              return (
                <div
                  key={sub.id}
                  className="rounded-xl border border-white/10 bg-[#101319]/95 p-4 sm:p-5"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs font-semibold text-[#F5F5F2] tabular-nums">
                          Submission #{sub.id}
                        </span>
                        <StatusBadge status={sub.status} />
                        {sub.appealed && (
                          <span className="rounded-full border border-[#D49B35]/30 bg-[#D49B35]/10 px-2 py-0.5 text-[11px] font-medium text-[#E6B85C]">
                            Appealed
                          </span>
                        )}
                      </div>
                      <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#9A9FA8]">
                        <span className="font-mono tabular-nums">
                          Hunter {shortenAddress(sub.hunter, 6)}
                        </span>
                        <a
                          href={sub.deliverable_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 font-medium text-[#F5F5F2] hover:underline"
                        >
                          Open Deliverable URL
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      {sub.status !== "PENDING" && (
                        <div className="rounded-xl border border-white/10 bg-[#161A22] px-3.5 py-2 text-right">
                          <div className="text-[10px] font-medium uppercase tracking-wider text-[#8C929D]">
                            Weighted Score
                          </div>
                          <div
                            className={`font-mono text-2xl font-bold tabular-nums ${
                              sub.status === "APPROVED"
                                ? "text-[#4DC99A]"
                                : sub.status === "NEEDS_REVISION"
                                ? "text-[#E6B85C]"
                                : "text-[#E58080]"
                            }`}
                          >
                            {sub.score}
                            <span className="text-xs font-normal text-[#6E7480]">
                              /100
                            </span>
                          </div>
                        </div>
                      )}

                      {canJudge && (
                        <button
                          type="button"
                          onClick={() => handleJudge(sub.id)}
                          disabled={isBusy}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-[#F5F5F2] px-3.5 py-2 text-xs font-semibold text-[#0C0E12] transition hover:bg-white disabled:opacity-50"
                        >
                          Run Live Judge
                        </button>
                      )}

                      {canAppeal && (
                        <button
                          type="button"
                          onClick={() => {
                            setAppealTargetId(sub.id);
                            setAppealUrl(sub.deliverable_url);
                            setAppealNote("");
                          }}
                          disabled={isBusy}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-[#D49B35]/35 bg-[#D49B35]/12 px-3 py-2 text-xs font-medium text-[#E6B85C] transition hover:bg-[#D49B35]/20 disabled:opacity-50"
                        >
                          <RotateCcw className="h-3.5 w-3.5" />
                          Appeal
                        </button>
                      )}
                    </div>
                  </div>

                  <p className="mt-3 text-xs leading-relaxed text-[#C5C9D0]">
                    {sub.summary}
                  </p>

                  {sub.rationale && (
                    <div className="mt-3.5 rounded-xl border border-white/8 bg-[#161A22]/85 p-3.5">
                      <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#8C929D]">
                        Validator Consensus Rationale
                      </div>
                      <p className="mt-1 text-xs leading-relaxed text-[#E2E4E8]">
                        {sub.rationale}
                      </p>
                    </div>
                  )}

                  {sub.criteria_breakdown && sub.criteria_breakdown.length > 0 && (
                    <div className="mt-3.5 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                      {sub.criteria_breakdown.map((cb, idx) => (
                        <div
                          key={cb.id}
                          className="rounded-xl border border-white/8 bg-[#161A22]/90 p-3"
                        >
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-mono font-semibold text-[#F5F5F2]">
                              {cb.id}
                            </span>
                            <span
                              className={`font-mono font-bold tabular-nums ${
                                cb.passed ? "text-[#4DC99A]" : "text-[#E58080]"
                              }`}
                            >
                              {cb.score}/100
                            </span>
                          </div>
                          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/8">
                            <motion.div
                              initial={{ width: 0 }}
                              animate={{
                                width: `${Math.min(100, Math.max(0, cb.score))}%`,
                              }}
                              transition={{
                                duration: 0.7,
                                delay: idx * 0.08,
                                ease: "easeOut",
                              }}
                              className={`h-full rounded-full ${
                                cb.passed ? "bg-[#1E9E6E]" : "bg-[#C95B5B]"
                              }`}
                            />
                          </div>
                          <div className="mt-1.5 flex items-center justify-between text-[10px] text-[#8C929D]">
                            <span>Weight {cb.weight}%</span>
                            <span className={cb.passed ? "text-[#4DC99A]" : "text-[#E58080]"}>
                              {cb.passed ? "Passed" : "Below threshold"}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {sub.appealed && (
                    <div className="mt-3.5 rounded-xl border border-[#D49B35]/25 bg-[#D49B35]/8 p-3.5 text-xs text-[#C5C9D0]">
                      <div className="font-semibold text-[#E6B85C]">
                        Appeal Record (Initial score {sub.initial_score}, verdict{" "}
                        {sub.initial_verdict.replaceAll("_", " ")})
                      </div>
                      <div className="mt-1">
                        Updated URL:{" "}
                        <a
                          href={sub.appeal_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[#F5F5F2] hover:underline"
                        >
                          {sub.appeal_url}
                        </a>
                      </div>
                      {sub.appeal_note && (
                        <div className="mt-1">Note: {sub.appeal_note}</div>
                      )}
                    </div>
                  )}

                  {appealTargetId === sub.id && (
                    <form
                      onSubmit={(e) => handleAppeal(e, sub.id)}
                      className="mt-3.5 space-y-3 rounded-xl border border-white/12 bg-[#161A22] p-4"
                    >
                      <div className="text-xs font-semibold text-[#F5F5F2]">
                        Submit Single Appeal for Live Rejudging
                      </div>
                      <div>
                        <label className="block text-[11px] font-medium text-[#9A9FA8]">
                          Updated Public Deliverable URL
                        </label>
                        <input
                          type="url"
                          required
                          value={appealUrl}
                          onChange={(e) => setAppealUrl(e.target.value)}
                          placeholder="https://raw.githubusercontent.com/..."
                          className="mt-1 w-full rounded-lg border border-white/10 bg-[#0C0E12] px-3 py-2 text-xs text-[#F5F5F2] focus:border-white/30 focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-medium text-[#9A9FA8]">
                          Appeal Note
                        </label>
                        <textarea
                          required
                          rows={2}
                          value={appealNote}
                          onChange={(e) => setAppealNote(e.target.value)}
                          placeholder="Explain what was updated to meet every mandatory criterion"
                          className="mt-1 w-full rounded-lg border border-white/10 bg-[#0C0E12] px-3 py-2 text-xs text-[#F5F5F2] focus:border-white/30 focus:outline-none"
                        />
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="submit"
                          disabled={isBusy}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-[#F5F5F2] px-3.5 py-1.5 text-xs font-semibold text-[#0C0E12] hover:bg-white disabled:opacity-50"
                        >
                          Submit Appeal and Rejudge
                        </button>
                        <button
                          type="button"
                          onClick={() => setAppealTargetId(null)}
                          className="rounded-lg px-3 py-1.5 text-xs text-[#9A9FA8] hover:bg-white/5 hover:text-white"
                        >
                          Cancel
                        </button>
                      </div>
                    </form>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {bounty.status === "OPEN" && (
        <div className="studio-surface rounded-2xl p-6">
          <h3 className="font-display text-lg font-semibold tracking-tight text-[#F5F5F2]">
            Submit Deliverable
          </h3>
          <p className="mt-1 text-xs text-[#9A9FA8]">
            Provide a public URL that validators can fetch and evaluate against the rubric above.
          </p>

          {isCreator && (
            <div className="mt-3 rounded-xl border border-[#D49B35]/30 bg-[#D49B35]/10 p-3 text-xs text-[#E6B85C]">
              On chain guard active: your current wallet created this bounty, so the contract blocks self submission. Use Switch to New Hunter Wallet in the header to test submitting as a hunter.
            </div>
          )}

          {alreadySubmitted && !isCreator && (
            <div className="mt-3 rounded-xl border border-[#D49B35]/30 bg-[#D49B35]/10 p-3 text-xs text-[#E6B85C]">
              On chain guard active: this wallet has already submitted to Bounty #{bounty.id}. Switch to a fresh hunter wallet to submit another deliverable.
            </div>
          )}

          <form onSubmit={handleSubmitDeliverable} className="mt-4 space-y-3">
            <div>
              <label className="block text-xs font-medium text-[#C5C9D0]">
                Public Deliverable URL
              </label>
              <input
                type="url"
                required
                value={deliverableUrl}
                onChange={(e) => setDeliverableUrl(e.target.value)}
                placeholder="https://raw.githubusercontent.com/owner/repo/main/README.md"
                className="mt-1 w-full rounded-xl border border-white/10 bg-[#0C0E12] px-3.5 py-2.5 text-xs text-[#F5F5F2] placeholder:text-[#6E7480] focus:border-white/30 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#C5C9D0]">
                Deliverable Summary
              </label>
              <textarea
                required
                rows={3}
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
                placeholder="Summarize what the deliverable covers and how it satisfies the weighted criteria"
                className="mt-1 w-full rounded-xl border border-white/10 bg-[#0C0E12] px-3.5 py-2.5 text-xs text-[#F5F5F2] placeholder:text-[#6E7480] focus:border-white/30 focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={isBusy || isCreator || alreadySubmitted}
              className="inline-flex items-center gap-2 rounded-xl bg-[#F5F5F2] px-4 py-2.5 text-xs font-semibold text-[#0C0E12] transition hover:bg-white disabled:opacity-45"
            >
              <Send className="h-3.5 w-3.5" />
              Submit to Studionet
            </button>
          </form>
        </div>
      )}
    </motion.div>
  );
}

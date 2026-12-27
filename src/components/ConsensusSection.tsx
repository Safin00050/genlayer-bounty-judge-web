import React from "react";

const PILLARS = [
  {
    num: "01",
    title: "Narrow Non Deterministic Scope",
    body: "Inside gl.vm.run_nondet, the leader fetches the public deliverable URL with gl.nondet.web.render (falling back to gl.nondet.web.get) and asks gl.nondet.exec_prompt in JSON mode only for individual criterion scores from 0 to 100 plus a brief rationale.",
  },
  {
    num: "02",
    title: "Deterministic Rubric Arithmetic",
    body: "Weighted score totals, mandatory criterion checks, pass or fail flags, and final verdicts (APPROVED, NEEDS_REVISION, REJECTED, or FINAL_REJECTED on appeal) are calculated purely on chain from the stored rubric weights and thresholds.",
  },
  {
    num: "03",
    title: "Custom Validator 15 Point Band",
    body: "Instead of fragile strict_eq string matching, each validator independently fetches and scores the deliverable. A validator accepts the leader only when the final verdict matches, every criterion pass or fail flag matches, and the weighted total stays within 15 points.",
  },
  {
    num: "04",
    title: "Prompt Injection Boundaries",
    body: "Every untrusted web document, bounty description, hunter summary, and appeal note is enclosed in explicit [UNTRUSTED ...] markers before entering the model prompt, paired with strict on chain guards against creator self submission and duplicate URLs.",
  },
];

export function ConsensusSection() {
  return (
    <section id="consensus" className="studio-surface rounded-2xl p-6 sm:p-8">
      <div className="max-w-2xl">
        <div className="font-mono text-xs font-medium uppercase tracking-widest text-[#4DC99A]">
          Optimistic Democracy Architecture
        </div>
        <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-[#F5F5F2] sm:text-3xl">
          How Validator Consensus Adjudicates Deliverables
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-[#9A9FA8]">
          BountyEscrowJudge separates subjective web reading from deterministic state transitions so independent validators can reach reliable agreement on real public artifacts.
        </p>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        {PILLARS.map((pillar) => (
          <div
            key={pillar.num}
            className="studio-surface-hover rounded-xl border border-white/8 bg-[#101319]/90 p-5"
          >
            <div className="flex items-center justify-between border-b border-white/8 pb-3">
              <h3 className="font-display text-sm font-semibold text-[#F5F5F2]">
                {pillar.title}
              </h3>
              <span className="font-mono text-xs font-semibold text-[#4DC99A] tabular-nums">
                {pillar.num}
              </span>
            </div>
            <p className="mt-3 text-xs leading-relaxed text-[#9A9FA8]">
              {pillar.body}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}

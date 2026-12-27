export type BountyStatus = "OPEN" | "AWARDED" | "CANCELLED";

export type SubmissionStatus =
  | "PENDING"
  | "APPROVED"
  | "NEEDS_REVISION"
  | "REJECTED"
  | "FINAL_REJECTED";

export interface Criterion {
  id: string;
  requirement: string;
  weight: number;
  mandatory: boolean;
}

export interface Bounty {
  id: number;
  creator: string;
  title: string;
  description: string;
  rubric: string;
  criteria: Criterion[];
  passing_score: number;
  criterion_pass_score: number;
  revision_floor: number;
  reward_label: string;
  status: BountyStatus;
  submission_count: number;
  has_winner: boolean;
  winner: string;
  winning_submission_id: number;
}

export interface CriterionBreakdown {
  id: string;
  score: number;
  weight: number;
  mandatory: boolean;
  passed: boolean;
}

export interface Submission {
  id: number;
  bounty_id: number;
  hunter: string;
  deliverable_url: string;
  summary: string;
  status: SubmissionStatus;
  verdict: string;
  score: number;
  rationale: string;
  criteria_breakdown: CriterionBreakdown[];
  appealed: boolean;
  appeal_url: string;
  appeal_note: string;
  initial_verdict: string;
  initial_score: number;
}

export interface ContractStats {
  total_bounties: number;
  open_bounties: number;
  awarded_bounties: number;
  cancelled_bounties: number;
  total_submissions: number;
  pending_submissions: number;
  approved_submissions: number;
  needs_revision_submissions: number;
  rejected_submissions: number;
  final_rejected_submissions: number;
  total_appeals: number;
  appeals_approved: number;
}

export type WalletMode = "none" | "sandbox" | "injected";

export interface ActiveWallet {
  mode: WalletMode;
  address: `0x${string}` | null;
  privateKey?: `0x${string}`;
  label: string;
  funded?: boolean;
}

export interface TxFeedback {
  stage: "idle" | "signing" | "submitted" | "consensus" | "confirmed" | "error";
  label: string;
  hash?: string;
  detail?: string;
}

import React from "react";
import type { BountyStatus, SubmissionStatus } from "@/lib/types";

type AnyStatus = BountyStatus | SubmissionStatus | string;

const STATUS_STYLE: Record<
  string,
  { bg: string; text: string; border: string; dot: string; label: string }
> = {
  OPEN: {
    bg: "bg-[#D49B35]/12",
    text: "text-[#E6B85C]",
    border: "border-[#D49B35]/30",
    dot: "bg-[#D49B35]",
    label: "Open",
  },
  AWARDED: {
    bg: "bg-[#1E9E6E]/14",
    text: "text-[#4DC99A]",
    border: "border-[#1E9E6E]/35",
    dot: "bg-[#1E9E6E]",
    label: "Awarded",
  },
  CANCELLED: {
    bg: "bg-[#9A9FA8]/12",
    text: "text-[#C5C9D0]",
    border: "border-[#9A9FA8]/25",
    dot: "bg-[#9A9FA8]",
    label: "Cancelled",
  },
  PENDING: {
    bg: "bg-[#F5F5F2]/8",
    text: "text-[#E2E4E8]",
    border: "border-[#F5F5F2]/20",
    dot: "bg-[#D4D7DC]",
    label: "Pending",
  },
  APPROVED: {
    bg: "bg-[#1E9E6E]/14",
    text: "text-[#4DC99A]",
    border: "border-[#1E9E6E]/35",
    dot: "bg-[#1E9E6E]",
    label: "Approved",
  },
  NEEDS_REVISION: {
    bg: "bg-[#D49B35]/14",
    text: "text-[#E6B85C]",
    border: "border-[#D49B35]/35",
    dot: "bg-[#D49B35]",
    label: "Needs Revision",
  },
  REJECTED: {
    bg: "bg-[#C95B5B]/14",
    text: "text-[#E58080]",
    border: "border-[#C95B5B]/35",
    dot: "bg-[#C95B5B]",
    label: "Rejected",
  },
  FINAL_REJECTED: {
    bg: "bg-[#C95B5B]/18",
    text: "text-[#E58080]",
    border: "border-[#C95B5B]/40",
    dot: "bg-[#C95B5B]",
    label: "Final Rejected",
  },
};

export function StatusBadge({ status }: { status: AnyStatus }) {
  const style = STATUS_STYLE[status] || {
    bg: "bg-[#9A9FA8]/12",
    text: "text-[#C5C9D0]",
    border: "border-[#9A9FA8]/25",
    dot: "bg-[#9A9FA8]",
    label: status.replaceAll("_", " "),
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium tracking-wide ${style.bg} ${style.text} ${style.border}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${style.dot}`} />
      {style.label}
    </span>
  );
}

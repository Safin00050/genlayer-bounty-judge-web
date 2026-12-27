import React from "react";

interface BrandMarkProps {
  className?: string;
}

export function BrandMark({ className = "h-10 w-10" }: BrandMarkProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 40 40"
      fill="none"
      className={className}
      aria-label="BountyEscrowJudge geometric seal"
    >
      <rect
        x="2"
        y="2"
        width="36"
        height="36"
        rx="9"
        fill="#141820"
        stroke="#F5F5F2"
        strokeOpacity="0.22"
        strokeWidth="1.35"
      />
      <path d="M20 10V30.5" stroke="#D4D7DC" strokeWidth="1.65" strokeLinecap="round" />
      <path d="M13.5 30.5H26.5" stroke="#8C929D" strokeWidth="1.65" strokeLinecap="round" />
      <path d="M10.5 14.5H29.5" stroke="#F5F5F2" strokeWidth="1.65" strokeLinecap="round" />
      <path
        d="M11.5 14.5L8.75 21.5H14.25L11.5 14.5Z"
        stroke="#C9CDD4"
        strokeWidth="1.3"
        strokeLinejoin="round"
      />
      <path
        d="M28.5 14.5L25.75 21.5H31.25L28.5 14.5Z"
        stroke="#C9CDD4"
        strokeWidth="1.3"
        strokeLinejoin="round"
      />
      <path
        d="M8.25 21.5C8.25 23.4 9.7 24.5 11.5 24.5C13.3 24.5 14.75 23.4 14.75 21.5"
        stroke="#F5F5F2"
        strokeWidth="1.45"
        strokeLinecap="round"
      />
      <path
        d="M25.25 21.5C25.25 23.4 26.7 24.5 28.5 24.5C30.3 24.5 31.75 23.4 31.75 21.5"
        stroke="#F5F5F2"
        strokeWidth="1.45"
        strokeLinecap="round"
      />
      <polygon points="20,7.2 23,10.8 20,14.4 17,10.8" fill="#1E9E6E" />
    </svg>
  );
}

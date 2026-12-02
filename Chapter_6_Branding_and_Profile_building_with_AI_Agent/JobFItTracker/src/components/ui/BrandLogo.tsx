import React from "react";

interface BrandLogoProps {
  size?: number;
  showWordmark?: boolean;
  subtitle?: string;
}

export function BrandLogoMark({ size = 36 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="shrink-0"
      aria-hidden="true"
    >
      <rect
        x="6"
        y="6"
        width="52"
        height="52"
        rx="12"
        fill="#FAF7F2"
        stroke="#D3C7B4"
        strokeWidth="2.5"
      />
      <rect x="6" y="6" width="12" height="52" rx="6" fill="#4F6D58" />
      <line x1="24" y1="21" x2="50" y2="21" stroke="#E5DDD0" strokeWidth="1.5" />
      <line x1="24" y1="32" x2="50" y2="32" stroke="#E5DDD0" strokeWidth="1.5" />
      <line x1="24" y1="43" x2="50" y2="43" stroke="#E5DDD0" strokeWidth="1.5" />
      <text
        x="37"
        y="39"
        textAnchor="middle"
        fontFamily="var(--font-heading), var(--font-sans), system-ui, sans-serif"
        fontWeight="700"
        fontSize="20"
        fill="#242220"
        letterSpacing="-0.5"
      >
        JF
      </text>
    </svg>
  );
}

export function BrandLogo({
  size = 36,
  showWordmark = true,
  subtitle = "career journal",
}: BrandLogoProps) {
  return (
    <div className="flex items-center gap-2.5 text-left">
      <BrandLogoMark size={size} />
      {showWordmark && (
        <div className="overflow-hidden">
          <div className="text-sm font-bold tracking-tight text-[var(--ink-primary)]">
            JobFitTracker
          </div>
          {subtitle && (
            <div className="text-[11px] font-medium text-[var(--accent-brown)] leading-none">
              {subtitle}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

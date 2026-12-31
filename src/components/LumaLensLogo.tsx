interface LumaLensLogoProps {
  size?: number;
  showWordmark?: boolean;
  showVersion?: boolean;
  className?: string;
}

export function LumaLensLogo({
  size = 28,
  showWordmark = true,
  showVersion = false,
  className = '',
}: LumaLensLogoProps) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <svg
        width={size}
        height={size}
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect width="64" height="64" rx="16" fill="#141417" stroke="#2D2D36" strokeWidth="2" />
        <circle cx="32" cy="32" r="20" stroke="#2D2D36" strokeWidth="2.2" />
        <path
          d="M 20 17 A 18 18 0 0 1 46 21"
          stroke="#F5B700"
          strokeWidth="3.2"
          strokeLinecap="round"
        />
        <g stroke="#F5F5F7" strokeWidth="1.9" strokeLinecap="round" opacity="0.86">
          <path d="M 32 16 Q 39 23 36.5 29" />
          <path d="M 46 24 Q 43 33 36.5 34.5" />
          <path d="M 46 40 Q 37 43 32 37.5" />
          <path d="M 32 48 Q 25 41 27.5 35" />
          <path d="M 18 40 Q 21 31 27.5 29.5" />
          <path d="M 18 24 Q 27 21 32 26.5" />
        </g>
        <circle cx="32" cy="32" r="6.2" fill="#0A0A0B" stroke="#F5B700" strokeWidth="2.2" />
        <circle cx="34.2" cy="29.8" r="2" fill="#F5B700" />
      </svg>
      {showWordmark && (
        <span className="inline-flex items-baseline gap-1.5 whitespace-nowrap">
          <span className="font-display text-lg font-semibold tracking-tight text-[#F5F5F7]">
            Luma<span className="text-[#F5B700]">Lens</span>
          </span>
          {showVersion && (
            <span className="font-mono-num text-xs font-medium text-[#9A9AA3]">v1</span>
          )}
        </span>
      )}
    </span>
  );
}

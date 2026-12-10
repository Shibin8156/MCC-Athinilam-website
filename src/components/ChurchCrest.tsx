import React, { useState } from 'react';

interface ChurchCrestProps {
  initials: string;
  foundedYear: string;
  logoUrl?: string;
  churchName?: string;
  size?: 'sm' | 'lg';
  className?: string;
}

export const ChurchCrest: React.FC<ChurchCrestProps> = ({
  initials,
  foundedYear,
  logoUrl,
  churchName = 'MCC Athinilam',
  size = 'sm',
  className = '',
}) => {
  const [imgFailed, setImgFailed] = useState(false);
  const isLarge = size === 'lg';

  if (logoUrl && !imgFailed) {
    return (
      <div className={`inline-flex items-center gap-3 shrink-0 select-none ${className}`}>
        <div
          className={`overflow-hidden bg-[#F7F5F1] border border-[#D4B48E]/60 flex items-center justify-center shrink-0 ${
            isLarge ? 'w-20 h-20 rounded-xl p-1.5' : 'w-10 h-10 rounded-lg p-1'
          }`}
        >
          <img
            src={logoUrl}
            alt={`${churchName} official emblem`}
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="w-full h-full object-contain"
          />
        </div>
        {isLarge && foundedYear && (
          <div className="flex flex-col">
            <span className="text-[11px] tracking-[0.2em] uppercase text-[#D4B48E] tabular-nums font-medium">
              Est. {foundedYear}
            </span>
            <span className="text-xs text-white/75 mt-0.5">
              We proclaim Christ crucified
            </span>
          </div>
        )}
      </div>
    );
  }

  const dim = isLarge ? 'w-20 h-24' : 'w-9 h-11';
  return (
    <div
      className={`inline-flex items-center gap-2 shrink-0 select-none ${className}`}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 64 80"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={dim}
      >
        <path
          d="M8 72V34C8 18 20 8 32 4C44 8 56 18 56 34V72H8Z"
          stroke="currentColor"
          strokeWidth="1.6"
        />
        <path
          d="M16 27C21 24 27 24 32 27C37 24 43 24 48 27V41C43 38 37 38 32 41C27 38 21 38 16 41V27Z"
          stroke="currentColor"
          strokeWidth="1.2"
          opacity="0.85"
        />
        <path d="M32 27V41" stroke="currentColor" strokeWidth="1.1" opacity="0.7" />
        {isLarge && (
          <text
            x="32"
            y="55"
            textAnchor="middle"
            fill="currentColor"
            fontSize="11"
            fontFamily='"SF Pro Display", -apple-system, BlinkMacSystemFont, "Inter", "Helvetica Neue", Helvetica, Arial, sans-serif'
            letterSpacing="0.08em"
            fontWeight="600"
          >
            {initials}
          </text>
        )}
      </svg>
      {isLarge && foundedYear && (
        <span className="text-[11px] tracking-[0.2em] uppercase opacity-75 tabular-nums">
          Est. {foundedYear}
        </span>
      )}
    </div>
  );
};

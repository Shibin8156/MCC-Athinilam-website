import React from 'react';

interface SectionCurveDividerProps {
  fillClassName?: string;
  variant?: 'arch' | 'wave';
  flip?: boolean;
  className?: string;
}

export const SectionCurveDivider: React.FC<SectionCurveDividerProps> = ({
  fillClassName = 'text-white',
  variant = 'arch',
  flip = false,
  className = '',
}) => {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none w-full overflow-hidden leading-none select-none ${
        flip ? 'rotate-180' : ''
      } ${className}`}
    >
      {variant === 'arch' ? (
        <svg
          viewBox="0 0 1440 72"
          fill="none"
          preserveAspectRatio="none"
          className={`block w-full h-8 sm:h-12 lg:h-16 ${fillClassName}`}
        >
          <path
            d="M0 72V38C360 -4 1080 -4 1440 38V72H0Z"
            fill="currentColor"
          />
        </svg>
      ) : (
        <svg
          viewBox="0 0 1440 80"
          fill="none"
          preserveAspectRatio="none"
          className={`block w-full h-8 sm:h-12 lg:h-16 ${fillClassName}`}
        >
          <path
            d="M0 80V34C240 68 480 4 720 34C960 64 1200 10 1440 34V80H0Z"
            fill="currentColor"
          />
        </svg>
      )}
    </div>
  );
};

export const EditorialArchRule: React.FC<{ className?: string }> = ({
  className = '',
}) => (
  <div
    aria-hidden="true"
    className={`flex items-center justify-center gap-3.5 ${className}`}
  >
    <span className="h-[1px] w-14 sm:w-20 bg-gradient-to-r from-transparent via-[#A07850]/35 to-[#A07850]/80" />
    <svg
      viewBox="0 0 36 18"
      fill="none"
      className="w-9 h-4.5 text-[#A07850]"
    >
      <path
        d="M18 1.75L20.5 4.25L18 6.75L15.5 4.25L18 1.75Z"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinejoin="round"
      />
      <path
        d="M2.5 14C7.5 8.5 13 8.5 18 13.5C23 8.5 28.5 8.5 33.5 14"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M6.5 10.25C10.5 6.75 14.5 6.75 18 10.25C21.5 6.75 25.5 6.75 29.5 10.25"
        stroke="currentColor"
        strokeWidth="1.15"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity="0.65"
      />
    </svg>
    <span className="h-[1px] w-14 sm:w-20 bg-gradient-to-l from-transparent via-[#A07850]/35 to-[#A07850]/80" />
  </div>
);


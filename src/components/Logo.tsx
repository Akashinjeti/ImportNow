import React from 'react';

interface LogoProps {
  variant?: 'dark' | 'light';
  className?: string;
}

/**
 * IMPORTNOW brand wordmark featuring the open-circle downward-arrow SVG
 * replacing the "O" in IMP[O]RTNOW.
 */
export const Logo: React.FC<LogoProps> = ({ variant = 'dark', className = '' }) => {
  const textColor = variant === 'light' ? 'text-white' : 'text-[#0A0A0B]';

  return (
    <span
      className={`inline-flex items-center font-extrabold tracking-[-0.025em] text-[21px] leading-none select-none whitespace-nowrap shrink-0 ${textColor} ${className}`}
      style={{ fontFamily: 'var(--font-display)' }}
    >
      <span>IMP</span>
      <svg
        viewBox="0 0 24 24"
        className="w-[19px] h-[19px] mx-[0.5px] -mt-[0.5px] shrink-0"
        fill="none"
        aria-hidden="true"
      >
        {/* Open-top circular ring with crisp flat terminals */}
        <path
          d="M15.94 4.78 A8.4 8.4 0 1 1 8.06 4.78"
          stroke="currentColor"
          strokeWidth="3.2"
          strokeLinecap="butt"
        />
        {/* Bold downward import arrow centered inside the open ring */}
        <path
          d="M10.55 2.2 H13.45 V11.01 L14.78 9.68 L16.62 11.52 L12 16.14 L7.38 11.52 L9.22 9.68 L10.55 11.01 Z"
          fill="currentColor"
        />
      </svg>
      <span>RTNOW</span>
    </span>
  );
};

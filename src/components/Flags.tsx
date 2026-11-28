import React from 'react';

interface FlagProps {
  className?: string;
}

/**
 * Crisp inline SVG flag of China (CN) so it renders identically on Windows,
 * macOS, Linux, and mobile browsers without relying on Unicode flag emojis.
 */
export const ChinaFlag: React.FC<FlagProps> = ({ className = 'w-5 h-3.5 shrink-0' }) => (
  <svg
    viewBox="0 0 30 20"
    className={`inline-block rounded-[2px] shadow-[0_0_0_0.5px_rgba(0,0,0,0.08)] ${className}`}
    aria-label="China flag"
    role="img"
  >
    <rect width="30" height="20" fill="#DE2910" />
    <polygon
      fill="#FFDE00"
      points="5,2.2 5.75,4.5 8.15,4.5 6.2,5.9 6.95,8.2 5,6.8 3.05,8.2 3.8,5.9 1.85,4.5 4.25,4.5"
    />
    <circle cx="10.2" cy="2.3" r="0.85" fill="#FFDE00" />
    <circle cx="12" cy="4.2" r="0.85" fill="#FFDE00" />
    <circle cx="12" cy="6.8" r="0.85" fill="#FFDE00" />
    <circle cx="10.2" cy="8.7" r="0.85" fill="#FFDE00" />
  </svg>
);

/**
 * Crisp inline SVG flag of India (IN) with saffron, white, green bands and
 * 24-spoke navy Ashoka Chakra wheel.
 */
export const IndiaFlag: React.FC<FlagProps> = ({ className = 'w-5 h-3.5 shrink-0' }) => (
  <svg
    viewBox="0 0 30 20"
    className={`inline-block rounded-[2px] shadow-[0_0_0_0.5px_rgba(0,0,0,0.12)] ${className}`}
    aria-label="India flag"
    role="img"
  >
    <rect width="30" height="6.67" y="0" fill="#FF9933" />
    <rect width="30" height="6.67" y="6.67" fill="#FFFFFF" />
    <rect width="30" height="6.67" y="13.33" fill="#138808" />
    <g transform="translate(15, 10)" stroke="#000080" fill="none">
      <circle r="2.35" strokeWidth="0.45" />
      <circle r="0.45" fill="#000080" stroke="none" />
      <line x1="0" y1="-2.3" x2="0" y2="2.3" strokeWidth="0.3" />
      <line x1="-2.3" y1="0" x2="2.3" y2="0" strokeWidth="0.3" />
      <line x1="-1.62" y1="-1.62" x2="1.62" y2="1.62" strokeWidth="0.3" />
      <line x1="-1.62" y1="1.62" x2="1.62" y2="-1.62" strokeWidth="0.3" />
    </g>
  </svg>
);

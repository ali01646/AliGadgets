'use client';

import React from 'react';

interface AliGadgetsLogoProps {
  variant?: 'light' | 'dark';
  showWordmark?: boolean;
}

export const AliGadgetsLogo: React.FC<AliGadgetsLogoProps> = ({
  variant = 'light',
  showWordmark = true,
}) => {
  const textColor = variant === 'light' ? 'text-white' : 'text-[#111318]';

  return (
    <span className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0">
      <svg
        width="28"
        height="28"
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect width="32" height="32" rx="8" fill="#F26522" />
        <path
          d="M16 6.5L7.5 24.5H12.1L16 15.8L19.9 24.5H24.5L16 6.5Z"
          fill="#FFFFFF"
        />
        <circle cx="16" cy="22.5" r="2.1" fill="#0F1115" />
      </svg>
      {showWordmark && (
        <span className={`font-display text-lg font-bold tracking-tight ${textColor}`}>
          Ali<span className="text-[#F26522]">Gadgets</span>
        </span>
      )}
    </span>
  );
};

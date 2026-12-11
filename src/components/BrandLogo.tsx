import React from 'react';

interface BrandLogoProps {
  customLogoUrl?: string | null;
  size?: 'sm' | 'md' | 'lg' | 'xl';
}

const SIZE_CLASSES: Record<NonNullable<BrandLogoProps['size']>, string> = {
  sm: 'w-9 h-9',
  md: 'w-11 h-11',
  lg: 'w-16 h-16',
  xl: 'w-24 h-24',
};

export const BrandLogo: React.FC<BrandLogoProps> = ({
  customLogoUrl,
  size = 'md',
}) => {
  return (
    <div className="inline-flex items-center gap-3 shrink-0">
      <div
        className={`relative ${SIZE_CLASSES[size]} rounded-xl overflow-hidden bg-slate-900 border border-slate-300/20 flex items-center justify-center shadow-lg shadow-sky-500/10 shrink-0`}
      >
        {customLogoUrl ? (
          <img
            src={customLogoUrl}
            alt="BG – BALA GAMING Logo"
            className="w-full h-full object-cover"
            referrerPolicy="no-referrer"
          />
        ) : (
          <svg
            viewBox="0 0 120 120"
            className="w-full h-full p-1.5"
            fill="none"
            aria-label="BG – BALA GAMING Crest"
          >
            <defs>
              <linearGradient id="bgCrestStroke" x1="10" y1="10" x2="110" y2="110" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#38BDF8" />
                <stop offset="55%" stopColor="#A855F7" />
                <stop offset="100%" stopColor="#FBBF24" />
              </linearGradient>
              <linearGradient id="bgCrestSilver" x1="25" y1="25" x2="90" y2="95" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#F8FAFC" />
                <stop offset="100%" stopColor="#94A3B8" />
              </linearGradient>
            </defs>
            <path
              d="M60 10L104 35V85L60 110L16 85V35L60 10Z"
              fill="#0B1120"
              stroke="url(#bgCrestStroke)"
              strokeWidth="4.5"
            />
            <path
              d="M36 42H54C61 42 66 46 66 52C66 56 64 59 60 60.5C64.5 62 67 65.5 67 70.5C67 77 61.5 82 53.5 82H36V42ZM44.5 49V57.5H52.5C56 57.5 58 55.8 58 53.2C58 50.6 56 49 52.5 49H44.5ZM44.5 64V75H53C56.8 75 59 73 59 69.5C59 66 56.8 64 53 64H44.5Z"
              fill="url(#bgCrestSilver)"
            />
            <path
              d="M84 60H71.5V67.5H79.5C78.4 72 75 74.8 70.2 74.8C64 74.8 60 70.2 60 62C60 53.8 64.2 49 70.5 49C74.5 49 77.4 50.8 79.2 53.8L86 49.2C82.8 44 77.2 41 70.2 41C58.8 41 51.2 49.5 51.2 62C51.2 74.5 58.6 83 69.8 83C80 83 86.4 76 86.4 64.8V60H84Z"
              fill="url(#bgCrestStroke)"
            />
          </svg>
        )}
      </div>
    </div>
  );
};

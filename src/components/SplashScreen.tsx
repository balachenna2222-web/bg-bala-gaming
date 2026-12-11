import React, { useEffect, useState } from 'react';
import { BrandLogo } from './BrandLogo';

interface SplashScreenProps {
  customLogoUrl: string | null;
  onComplete: () => void;
}

export const SplashScreen: React.FC<SplashScreenProps> = ({ customLogoUrl, onComplete }) => {
  const [progress, setProgress] = useState(12);
  const [fading, setFading] = useState(false);

  useEffect(() => {
    const t1 = window.setTimeout(() => setProgress(58), 160);
    const t2 = window.setTimeout(() => setProgress(100), 480);
    const t3 = window.setTimeout(() => setFading(true), 760);
    const t4 = window.setTimeout(() => onComplete(), 1020);

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
      window.clearTimeout(t4);
    };
  }, [onComplete]);

  return (
    <div
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#07090F] px-6 transition-opacity duration-300 ${
        fading ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      <div className="flex flex-col items-center text-center max-w-sm w-full">
        <div className="mb-6 transform transition-transform duration-500 scale-100">
          <BrandLogo customLogoUrl={customLogoUrl} size="xl" />
        </div>

        <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
          BG – BALA GAMING
        </h1>
        <p className="mt-2 text-xs sm:text-sm font-semibold tracking-[0.26em] text-amber-400">
          PLAY • EXPLORE • ENJOY
        </p>

        <div className="mt-8 w-full h-1.5 rounded-full bg-slate-800/90 overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-sky-400 via-purple-500 to-amber-400 transition-all duration-500 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>

        <button
          type="button"
          onClick={onComplete}
          className="mt-6 text-xs font-medium text-slate-400 hover:text-sky-400 transition-colors cursor-pointer py-2 px-4"
        >
          Skip intro
        </button>
      </div>
    </div>
  );
};

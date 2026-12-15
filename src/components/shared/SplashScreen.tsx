import { useEffect, useState } from 'react';

interface SplashScreenProps {
  onComplete: () => void;
}

export function SplashScreen({ onComplete }: SplashScreenProps) {
  const [fading, setFading] = useState(false);
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const holdMs = prefersReduced ? 600 : 1500;
    const fadeMs = prefersReduced ? 150 : 420;

    const fadeTimer = window.setTimeout(() => setFading(true), holdMs);
    const doneTimer = window.setTimeout(() => onComplete(), holdMs + fadeMs);

    return () => {
      window.clearTimeout(fadeTimer);
      window.clearTimeout(doneTimer);
    };
  }, [onComplete]);

  return (
    <div
      role="presentation"
      onClick={onComplete}
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center px-6 bg-[#160306] text-[#FBF5E9] transition-opacity duration-400 cursor-pointer select-none ${
        fading ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      {/* Subtle radial imperial crimson glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(212,175,55,0.12)_0%,rgba(43,6,11,0.55)_45%,rgba(22,3,6,0.98)_100%)]"
      />

      <div className="vvv-splash-enter relative z-10 flex flex-col items-center text-center max-w-xs w-full">
        {/* Inbuilt Logo Frame */}
        <div className="relative w-44 h-44 sm:w-52 sm:h-52 rounded-2xl overflow-hidden border border-[#D4AF37]/45 bg-[#2B060B] shadow-[0_20px_60px_rgba(0,0,0,0.65)]">
          {!imgError ? (
            <img
              src="/logo-square.png"
              alt="VENI•VIDI•VECI emblem"
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-b from-[#3A0912] to-[#160306] p-4">
              <span className="font-display text-2xl font-bold tracking-widest text-[#E5C158]">
                V·V·V
              </span>
            </div>
          )}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 ring-1 ring-inset ring-[#E5C158]/25 rounded-2xl"
          />
        </div>

        {/* Brand Title in Serif Gold Typography */}
        <h1 className="mt-7 font-display text-2xl sm:text-3xl font-bold tracking-[0.22em] text-[#E5C158]">
          VENI•VIDI•VECI
        </h1>

        <p className="mt-2.5 text-xs tracking-wide text-[#D5BFA8]">
          CBSE Class 12 Arts · Pre-Board 2 &amp; Boards 2027
        </p>

        {/* Subtle Hairline Gold Divider */}
        <div
          aria-hidden="true"
          className="mt-6 h-px w-28 bg-gradient-to-r from-transparent via-[#D4AF37]/70 to-transparent"
        />
      </div>
    </div>
  );
}

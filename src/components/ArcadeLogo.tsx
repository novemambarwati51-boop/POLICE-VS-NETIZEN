import React from 'react';

interface ArcadeLogoProps {
  compact?: boolean;
}

export const CheckeredFlagSvg: React.FC<{ className?: string; flip?: boolean }> = ({
  className = 'w-16 h-16',
  flip = false,
}) => (
  <svg
    viewBox="0 0 80 70"
    className={className}
    style={flip ? { transform: 'scaleX(-1)' } : undefined}
    aria-hidden="true"
  >
    {/* Pole */}
    <rect x="8" y="8" width="5" height="58" rx="2.5" fill="#e2e8f0" stroke="#0f172a" strokeWidth="2" />
    <circle cx="10.5" cy="7" r="4" fill="#facc15" stroke="#0f172a" strokeWidth="2" />
    {/* Waving Checkered Cloth */}
    <g transform="translate(13, 10) rotate(-8)">
      <rect x="0" y="0" width="56" height="36" rx="4" fill="#ffffff" stroke="#0f172a" strokeWidth="2.5" />
      {[0, 1, 2, 3].map((col) =>
        [0, 1, 2].map((row) =>
          (col + row) % 2 === 0 ? (
            <rect
              key={`${col}-${row}`}
              x={col * 14}
              y={row * 12}
              width="14"
              height="12"
              fill="#0f172a"
            />
          ) : null
        )
      )}
    </g>
  </svg>
);

export const ArcadeLogo: React.FC<ArcadeLogoProps> = ({ compact = false }) => {
  return (
    <div className="relative flex flex-col items-center select-none max-w-full">
      {/* Crossed Checkered Flags behind title */}
      <div className="relative flex items-center justify-center">
        <CheckeredFlagSvg
          className={`${
            compact
              ? 'w-12 h-10 -mr-3'
              : 'w-14 h-12 sm:w-20 sm:h-16 xl:w-28 xl:h-24 -mr-4 sm:-mr-6'
          } drop-shadow-lg -rotate-12 shrink-0`}
          flip
        />
        <div className="relative z-10 flex flex-col items-center">
          <div className="flex items-center gap-1.5 sm:gap-3">
            <span
              className={`font-display font-black italic tracking-tight text-sky-300 arcade-stroke arcade-text-shadow ${
                compact
                  ? 'text-2xl sm:text-4xl'
                  : 'text-3xl sm:text-5xl lg:text-6xl 2xl:text-7xl'
              }`}
            >
              POLISI
            </span>
            <span
              className={`font-display font-black italic bg-gradient-to-b from-yellow-300 via-amber-400 to-orange-600 text-slate-950 px-2.5 sm:px-3 py-0.5 sm:py-1 rounded-xl border-2 sm:border-3 border-slate-900 shadow-lg -rotate-3 ${
                compact
                  ? 'text-lg sm:text-2xl'
                  : 'text-xl sm:text-3xl lg:text-4xl 2xl:text-5xl'
              }`}
            >
              VS
            </span>
          </div>
          <span
            className={`font-display font-black italic tracking-tight text-red-500 arcade-stroke arcade-text-shadow -mt-1 sm:-mt-2 ${
              compact
                ? 'text-2xl sm:text-4xl'
                : 'text-3xl sm:text-5xl lg:text-6xl 2xl:text-7xl'
            }`}
          >
            NETIZEN
          </span>
        </div>
        <CheckeredFlagSvg
          className={`${
            compact
              ? 'w-12 h-10 -ml-3'
              : 'w-14 h-12 sm:w-20 sm:h-16 xl:w-28 xl:h-24 -ml-4 sm:-ml-6'
          } drop-shadow-lg rotate-12 shrink-0`}
        />
      </div>

      {/* Yellow Education Subtitle Ribbon */}
      <div className="mt-2 bg-gradient-to-b from-yellow-300 to-amber-500 border-2 border-slate-900 rounded-lg px-3.5 sm:px-5 py-1 sm:py-1.5 shadow-lg -rotate-1 max-w-[92vw]">
        <p className="font-display font-extrabold text-slate-950 text-[11px] sm:text-sm 2xl:text-base tracking-wide text-center">
          Game Edukasi Operasi Hitung Bilangan Bulat
        </p>
      </div>
    </div>
  );
};

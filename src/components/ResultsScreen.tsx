import React from 'react';
import { Home, RotateCcw, Star, Trophy } from 'lucide-react';
import { CheckeredFlagSvg } from './ArcadeLogo';
import { GameResults } from '../types/game';
import { soundEngine } from '../utils/soundEngine';

interface ResultsScreenProps {
  results: GameResults;
  onPlayAgain: () => void;
  onMainMenu: () => void;
}

function formatTime(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const mm = String(Math.floor(s / 60)).padStart(2, '0');
  const ss = String(s % 60).padStart(2, '0');
  return `${mm}:${ss}`;
}

export const ResultsScreen: React.FC<ResultsScreenProps> = ({
  results,
  onPlayAgain,
  onMainMenu,
}) => {
  const accuracy =
    results.questionsTotal > 0
      ? Math.round((results.questionsCorrect / results.questionsTotal) * 100)
      : 0;

  const praiseTitle =
    results.stars === 3
      ? 'Kamu Hebat!'
      : results.stars === 2
      ? 'Kerja Bagus!'
      : 'Terus Semangat!';

  const praiseSub =
    results.outcome === 'escaped'
      ? 'Pengetahuanmu Canggih! Kamu Berhasil Lolos!'
      : accuracy >= 60
      ? 'Hitunganmu Cepat! Hati-hati Hindari Tabrakan!'
      : 'Latih Terus Operasi Bilangan Bulatmu!';

  return (
    <div className="relative z-10 w-full h-full overflow-y-auto safe-area-pad flex flex-col items-center justify-center px-3 sm:px-6 py-4 pointer-events-none">
      <div className="w-full max-w-xl 2xl:max-w-2xl my-auto flex flex-col items-center pointer-events-auto">
        {/* 3 Golden Stars */}
        <div className="flex items-end justify-center gap-2 sm:gap-3 mb-2">
          {[1, 2, 3].map((idx) => {
            const lit = idx <= results.stars;
            const isCenter = idx === 2;
            return (
              <Star
                key={idx}
                className={`${
                  isCenter
                    ? 'w-11 h-11 sm:w-14 sm:h-14 2xl:w-16 2xl:h-16 -mb-1'
                    : 'w-9 h-9 sm:w-11 sm:h-11 2xl:w-13 2xl:h-13'
                } drop-shadow-lg ${
                  lit
                    ? 'fill-yellow-300 text-amber-800'
                    : 'fill-slate-700/70 text-slate-900'
                }`}
              />
            );
          })}
        </div>

        {/* Crossed Checkered Flags + Curved Red Ribbon "GAME SELESAI!" */}
        <div className="relative flex items-center justify-center mb-3 sm:mb-4">
          <CheckeredFlagSvg className="w-12 h-10 sm:w-16 sm:h-14 -mr-4 sm:-mr-5 -rotate-12" flip />
          <div className="relative z-10 bg-gradient-to-b from-red-500 via-red-600 to-red-800 border-3 border-amber-300 rounded-2xl px-6 sm:px-12 py-2 sm:py-2.5 shadow-2xl">
            <h1 className="font-display font-black italic text-xl sm:text-4xl 2xl:text-5xl text-white arcade-text-shadow tracking-wide whitespace-nowrap">
              GAME SELESAI!
            </h1>
          </div>
          <CheckeredFlagSvg className="w-12 h-10 sm:w-16 sm:h-14 -ml-4 sm:-ml-5 rotate-12" />
        </div>

        {/* New High Score Callout if earned */}
        {results.isNewBest && (
          <div className="mb-3 bg-emerald-600 border-2 border-emerald-200 rounded-xl px-4 py-1 shadow-lg">
            <span className="font-display font-extrabold text-xs sm:text-sm text-white">
              Rekor Skor Terbaik Baru!
            </span>
          </div>
        )}

        {/* Two Dark Blue Stat Cards: Skor Akhir & Waktu */}
        <div className="w-full grid grid-cols-2 gap-3 sm:gap-4 mb-3 sm:mb-4">
          <div className="bg-slate-900/95 border-3 border-sky-400/75 rounded-2xl py-3 sm:py-4 px-3 sm:px-4 text-center shadow-2xl">
            <p className="font-display font-bold text-xs sm:text-base 2xl:text-lg text-sky-200">
              Skor Akhir
            </p>
            <p className="font-mono-num font-black text-3xl sm:text-5xl 2xl:text-6xl text-white mt-1">
              {results.score}
            </p>
          </div>

          <div className="bg-slate-900/95 border-3 border-sky-400/75 rounded-2xl py-3 sm:py-4 px-3 sm:px-4 text-center shadow-2xl">
            <p className="font-display font-bold text-xs sm:text-base 2xl:text-lg text-sky-200">
              Waktu
            </p>
            <p className="font-mono-num font-black text-3xl sm:text-5xl 2xl:text-6xl text-white mt-1">
              {formatTime(results.elapsedSeconds)}
            </p>
          </div>
        </div>

        {/* Golden Trophy Banner */}
        <div className="w-full bg-gradient-to-b from-yellow-300 via-amber-400 to-amber-500 border-3 border-amber-900 rounded-2xl px-4 sm:px-5 py-2.5 sm:py-3 shadow-2xl flex items-center justify-center gap-3 mb-3">
          <Trophy className="w-8 h-8 sm:w-10 sm:h-10 text-amber-950 fill-yellow-200 shrink-0" />
          <div className="text-left">
            <h2 className="font-display font-black text-lg sm:text-2xl 2xl:text-3xl text-slate-950 leading-tight">
              {praiseTitle}
            </h2>
            <p className="text-xs sm:text-sm 2xl:text-base font-extrabold text-amber-950">
              {praiseSub}
            </p>
          </div>
        </div>

        {/* Compact STEM Accuracy & Speed Summary */}
        <div className="w-full bg-slate-900/90 border border-white/20 rounded-xl px-3 sm:px-4 py-2 sm:py-2.5 mb-4 sm:mb-5 flex flex-wrap items-center justify-around gap-2 text-[11px] sm:text-sm 2xl:text-base text-slate-200 font-semibold">
          <span>
            Jawaban Benar:{' '}
            <strong className="font-mono-num text-emerald-300">
              {results.questionsCorrect}/{results.questionsTotal}
            </strong>
          </span>
          <span aria-hidden="true">·</span>
          <span>
            Akurasi:{' '}
            <strong className="font-mono-num text-sky-300">{accuracy}%</strong>
          </span>
          <span aria-hidden="true">·</span>
          <span>
            Top Speed:{' '}
            <strong className="font-mono-num text-amber-300">
              {results.topSpeedKmh} km/j
            </strong>
          </span>
        </div>

        {/* Bottom Two Buttons: Main Lagi (Blue) & Menu Utama (Purple) */}
        <div className="w-full grid grid-cols-2 gap-3 sm:gap-4">
          <button
            type="button"
            onClick={() => {
              soundEngine.unlock();
              soundEngine.playClick();
              onPlayAgain();
            }}
            className="min-h-[48px] 2xl:min-h-[58px] py-3 sm:py-3.5 px-4 sm:px-5 rounded-2xl border-2 border-slate-900 arcade-btn-blue font-display font-black text-base sm:text-xl 2xl:text-2xl text-white flex items-center justify-center gap-2 cursor-pointer transition-transform"
          >
            <RotateCcw className="w-4 h-4 sm:w-5 sm:h-5" />
            <span>Main Lagi</span>
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.unlock();
              soundEngine.playClick();
              onMainMenu();
            }}
            className="min-h-[48px] 2xl:min-h-[58px] py-3 sm:py-3.5 px-4 sm:px-5 rounded-2xl border-2 border-slate-900 arcade-btn-purple font-display font-black text-base sm:text-xl 2xl:text-2xl text-white flex items-center justify-center gap-2 cursor-pointer transition-transform"
          >
            <Home className="w-4 h-4 sm:w-5 sm:h-5" />
            <span>Menu Utama</span>
          </button>
        </div>
      </div>
    </div>
  );
};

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
    <div className="relative z-10 w-full h-full flex flex-col items-center justify-center px-4 py-6 pointer-events-none">
      <div className="w-full max-w-xl flex flex-col items-center pointer-events-auto">
        {/* 3 Golden Stars */}
        <div className="flex items-end justify-center gap-3 mb-2">
          {[1, 2, 3].map((idx) => {
            const lit = idx <= results.stars;
            const isCenter = idx === 2;
            return (
              <Star
                key={idx}
                className={`${
                  isCenter ? 'w-14 h-14 -mb-1' : 'w-11 h-11'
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
        <div className="relative flex items-center justify-center mb-4">
          <CheckeredFlagSvg className="w-16 h-14 -mr-5 -rotate-12" flip />
          <div className="relative z-10 bg-gradient-to-b from-red-500 via-red-600 to-red-800 border-3 border-amber-300 rounded-2xl px-8 sm:px-12 py-2.5 shadow-2xl">
            <h1 className="font-display font-black italic text-2xl sm:text-4xl text-white arcade-text-shadow tracking-wide whitespace-nowrap">
              GAME SELESAI!
            </h1>
          </div>
          <CheckeredFlagSvg className="w-16 h-14 -ml-5 rotate-12" />
        </div>

        {/* New High Score Callout if earned */}
        {results.isNewBest && (
          <div className="mb-3 bg-emerald-600 border-2 border-emerald-200 rounded-xl px-4 py-1 shadow-lg">
            <span className="font-display font-extrabold text-xs sm:text-sm text-white">
              Rekor Skor Terbaik Baru!
            </span>
          </div>
        )}

        {/* Two Dark Blue Stat Cards: Skor Akhir & Waktu (matching storyboard) */}
        <div className="w-full grid grid-cols-2 gap-4 mb-4">
          <div className="bg-slate-900/95 border-3 border-sky-400/75 rounded-2xl py-4 px-4 text-center shadow-2xl">
            <p className="font-display font-bold text-sm sm:text-base text-sky-200">
              Skor Akhir
            </p>
            <p className="font-mono-num font-black text-3xl sm:text-5xl text-white mt-1">
              {results.score}
            </p>
          </div>

          <div className="bg-slate-900/95 border-3 border-sky-400/75 rounded-2xl py-4 px-4 text-center shadow-2xl">
            <p className="font-display font-bold text-sm sm:text-base text-sky-200">
              Waktu
            </p>
            <p className="font-mono-num font-black text-3xl sm:text-5xl text-white mt-1">
              {formatTime(results.elapsedSeconds)}
            </p>
          </div>
        </div>

        {/* Golden Trophy Banner: Kamu Hebat! Pengetahuanmu Canggih! */}
        <div className="w-full bg-gradient-to-b from-yellow-300 via-amber-400 to-amber-500 border-3 border-amber-900 rounded-2xl px-5 py-3 shadow-2xl flex items-center justify-center gap-3.5 mb-3">
          <Trophy className="w-10 h-10 text-amber-950 fill-yellow-200 shrink-0" />
          <div className="text-left">
            <h2 className="font-display font-black text-xl sm:text-2xl text-slate-950 leading-tight">
              {praiseTitle}
            </h2>
            <p className="text-xs sm:text-sm font-extrabold text-amber-950">
              {praiseSub}
            </p>
          </div>
        </div>

        {/* Compact STEM Accuracy & Speed Summary */}
        <div className="w-full bg-slate-900/90 border border-white/20 rounded-xl px-4 py-2.5 mb-5 flex flex-wrap items-center justify-around gap-2 text-xs sm:text-sm text-slate-200 font-semibold">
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
        <div className="w-full grid grid-cols-2 gap-4">
          <button
            type="button"
            onClick={() => {
              soundEngine.unlock();
              soundEngine.playClick();
              onPlayAgain();
            }}
            className="py-3.5 px-5 rounded-2xl border-2 border-slate-900 arcade-btn-blue font-display font-black text-lg sm:text-xl text-white flex items-center justify-center gap-2 cursor-pointer transition-transform"
          >
            <RotateCcw className="w-5 h-5" />
            <span>Main Lagi</span>
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.unlock();
              soundEngine.playClick();
              onMainMenu();
            }}
            className="py-3.5 px-5 rounded-2xl border-2 border-slate-900 arcade-btn-purple font-display font-black text-lg sm:text-xl text-white flex items-center justify-center gap-2 cursor-pointer transition-transform"
          >
            <Home className="w-5 h-5" />
            <span>Menu Utama</span>
          </button>
        </div>
      </div>
    </div>
  );
};

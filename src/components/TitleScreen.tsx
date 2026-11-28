import React, { useState } from 'react';
import { BookOpen, LogOut, Play, ShieldAlert } from 'lucide-react';
import { ArcadeLogo } from './ArcadeLogo';
import { soundEngine } from '../utils/soundEngine';

interface TitleScreenProps {
  bestScore: number;
  onStart: () => void;
  onOpenHowToPlay: () => void;
}

export const TitleScreen: React.FC<TitleScreenProps> = ({
  bestScore,
  onStart,
  onOpenHowToPlay,
}) => {
  const [showExitNote, setShowExitNote] = useState(false);

  return (
    <div className="relative z-10 w-full h-full flex flex-col justify-between items-center px-4 py-6 sm:py-8 pointer-events-none">
      {/* Top Hook Banner */}
      <div className="w-full max-w-4xl flex items-center justify-between gap-4 pointer-events-auto">
        <div className="bg-slate-900/90 border-2 border-sky-400/50 rounded-xl px-4 py-2 shadow-lg">
          <p className="text-xs sm:text-sm font-semibold text-sky-100">
            Hindari Kejaran Polisi, Jawab Pertanyaannya, Raih Skor Tertinggi!
          </p>
        </div>

        <div className="bg-slate-900/90 border-2 border-amber-400/70 rounded-xl px-4 py-2 shadow-lg flex items-center gap-2 shrink-0">
          <span className="text-xs font-bold text-amber-300">Skor Terbaik:</span>
          <span className="font-mono-num font-extrabold text-base text-white">{bestScore}</span>
        </div>
      </div>

      {/* Center Storyboard Hero Stack (Logo + MULAI GAME + Cara Bermain + Keluar) */}
      <div className="flex flex-col items-center justify-center my-auto pointer-events-auto">
        <ArcadeLogo />

        <div className="mt-7 flex flex-col items-center gap-3 w-64 sm:w-72">
          <button
            type="button"
            onClick={() => {
              soundEngine.unlock();
              soundEngine.playClick();
              onStart();
            }}
            className="w-full py-3.5 px-6 rounded-2xl border-2 border-slate-900 arcade-btn-gold font-display font-black text-xl sm:text-2xl text-slate-950 tracking-wide flex items-center justify-center gap-2.5 cursor-pointer transition-transform"
          >
            <Play className="w-6 h-6 fill-slate-950" />
            <span>MULAI GAME</span>
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.unlock();
              soundEngine.playClick();
              onOpenHowToPlay();
            }}
            className="w-4/5 py-2.5 px-5 rounded-xl border-2 border-slate-900 arcade-btn-blue font-display font-bold text-base text-white flex items-center justify-center gap-2 cursor-pointer transition-transform"
          >
            <BookOpen className="w-4 h-4" />
            <span>Cara Bermain</span>
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.unlock();
              soundEngine.playClick();
              setShowExitNote(true);
            }}
            className="w-4/5 py-2 px-5 rounded-xl border-2 border-slate-900 arcade-btn-blue font-display font-bold text-sm text-sky-100 flex items-center justify-center gap-2 cursor-pointer transition-transform"
          >
            <LogOut className="w-4 h-4" />
            <span>Keluar</span>
          </button>
        </div>
      </div>

      {/* Bottom STEM Anchor */}
      <div className="pointer-events-auto bg-slate-900/85 border border-white/15 rounded-xl px-4 py-2 text-center shadow-md">
        <p className="text-xs text-slate-200 font-medium">
          Edukasi STEM Digital · Operasi Hitung Bilangan Bulat & Kinematika Kecepatan
        </p>
      </div>

      {/* Polite Exit Dialog (since browser iframes cannot window.close) */}
      {showExitNote && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 flex items-center justify-center p-4 pointer-events-auto">
          <div className="w-full max-w-sm bg-slate-900 border-2 border-sky-400 rounded-2xl p-6 shadow-2xl text-center">
            <div className="w-12 h-12 mx-auto rounded-xl bg-amber-500/20 border border-amber-400 flex items-center justify-center mb-3">
              <ShieldAlert className="w-6 h-6 text-amber-300" />
            </div>
            <h2 className="font-display font-extrabold text-xl text-white">
              Siap Menutup Sesi?
            </h2>
            <p className="text-sm text-slate-300 mt-2">
              Kamu dapat menutup tab browser kapan saja, atau lanjutkan latihan operasi bilangan bulat bersama mobil sport 3D!
            </p>
            <div className="mt-5 flex gap-3 justify-center">
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setShowExitNote(false);
                }}
                className="px-5 py-2.5 rounded-xl arcade-btn-gold border-2 border-slate-900 font-display font-bold text-slate-950 cursor-pointer"
              >
                Lanjut Bermain
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

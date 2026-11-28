import React from 'react';
import { ArrowLeft, Play, Settings, Star, Trophy } from 'lucide-react';
import { DifficultyLevel } from '../types/game';
import { soundEngine } from '../utils/soundEngine';

interface DashboardScreenProps {
  selectedLevel: DifficultyLevel;
  bestScore: number;
  onSelectLevel: (level: DifficultyLevel) => void;
  onStartGame: () => void;
  onOpenSettings: () => void;
  onBackToTitle: () => void;
}

interface LevelOption {
  id: DifficultyLevel;
  title: string;
  stars: number;
  description: string;
  cardBg: string;
  innerBg: string;
  border: string;
  ring: string;
}

const LEVELS: LevelOption[] = [
  {
    id: 'mudah',
    title: 'Mudah',
    stars: 1,
    description: 'Pertanyaan penjumlahan & pengurangan bilangan bulat',
    cardBg: 'from-emerald-400 via-green-500 to-green-700',
    innerBg: 'bg-green-950/65',
    border: 'border-emerald-200',
    ring: 'ring-4 ring-yellow-300 scale-[1.03]',
  },
  {
    id: 'sedang',
    title: 'Sedang',
    stars: 2,
    description: 'Pertanyaan penjumlahan, pengurangan & perkalian bilangan bulat',
    cardBg: 'from-amber-300 via-orange-500 to-amber-700',
    innerBg: 'bg-amber-950/65',
    border: 'border-amber-100',
    ring: 'ring-4 ring-yellow-300 scale-[1.03]',
  },
  {
    id: 'sulit',
    title: 'Sulit',
    stars: 3,
    description: 'Pertanyaan penjumlahan, pengurangan, perkalian & pembagian bilangan bulat',
    cardBg: 'from-violet-400 via-purple-600 to-purple-800',
    innerBg: 'bg-purple-950/65',
    border: 'border-violet-200',
    ring: 'ring-4 ring-yellow-300 scale-[1.03]',
  },
];

export const DashboardScreen: React.FC<DashboardScreenProps> = ({
  selectedLevel,
  bestScore,
  onSelectLevel,
  onStartGame,
  onOpenSettings,
  onBackToTitle,
}) => {
  return (
    <div className="relative z-10 w-full h-full flex flex-col justify-between px-4 sm:px-8 py-5 sm:py-7 pointer-events-none">
      {/* Top Bar matching Storyboard Screen 2 */}
      <div className="w-full max-w-6xl mx-auto flex items-center justify-between gap-4 pointer-events-auto">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onOpenSettings();
            }}
            aria-label="Pengaturan"
            className="w-12 h-12 rounded-2xl border-2 border-slate-900 arcade-btn-blue flex items-center justify-center text-white cursor-pointer transition-transform"
          >
            <Settings className="w-6 h-6" />
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onBackToTitle();
            }}
            className="h-12 px-4 rounded-2xl border-2 border-slate-900 bg-slate-900/90 hover:bg-slate-800 text-slate-100 font-display font-bold text-sm flex items-center gap-1.5 shadow-lg cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="hidden sm:inline">Judul</span>
          </button>
        </div>

        {/* Center Wooden Plaque: Pilih Level */}
        <div className="bg-gradient-to-b from-amber-700 via-amber-800 to-amber-950 border-3 border-amber-300 rounded-2xl px-7 sm:px-10 py-2 shadow-xl">
          <h1 className="font-display font-black text-xl sm:text-3xl text-amber-50 arcade-text-shadow whitespace-nowrap">
            Pilih Level:
          </h1>
        </div>

        {/* Top-Right Best Score */}
        <div className="bg-slate-900/95 border-2 border-amber-400 rounded-2xl px-4 py-2 shadow-xl flex items-center gap-2.5">
          <Trophy className="w-6 h-6 text-amber-400 shrink-0" />
          <div className="flex flex-col leading-tight">
            <span className="text-[11px] font-bold text-amber-200 whitespace-nowrap">
              Skor Terbaik:
            </span>
            <span className="font-mono-num font-black text-lg sm:text-xl text-white">
              {bestScore}
            </span>
          </div>
        </div>
      </div>

      {/* Center 3 Level Cards */}
      <div className="w-full max-w-5xl mx-auto my-auto grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6 pointer-events-auto">
        {LEVELS.map((lvl) => {
          const isSelected = selectedLevel === lvl.id;
          return (
            <button
              key={lvl.id}
              type="button"
              onClick={() => {
                soundEngine.playClick();
                onSelectLevel(lvl.id);
              }}
              className={`group relative flex flex-col items-center text-center rounded-3xl p-4 sm:p-5 border-4 ${lvl.border} bg-gradient-to-b ${lvl.cardBg} shadow-2xl transition-all duration-150 cursor-pointer ${
                isSelected ? lvl.ring : 'opacity-92 hover:opacity-100 hover:-translate-y-1'
              }`}
            >
              {/* Stars Row */}
              <div className="flex items-center justify-center gap-1.5 mb-2">
                {Array.from({ length: lvl.stars }).map((_, idx) => (
                  <Star
                    key={idx}
                    className="w-8 h-8 sm:w-10 sm:h-10 fill-yellow-300 text-amber-900 drop-shadow"
                  />
                ))}
              </div>

              <h2 className="font-display font-black text-2xl sm:text-3xl text-white arcade-text-shadow mb-3">
                {lvl.title}
              </h2>

              <div
                className={`w-full flex-1 ${lvl.innerBg} border border-white/20 rounded-2xl p-4 flex items-center justify-center`}
              >
                <p className="text-sm sm:text-base font-semibold text-white leading-snug">
                  {lvl.description}
                </p>
              </div>

              <div className="mt-3 text-xs font-extrabold uppercase tracking-wider text-white/95">
                {isSelected ? 'Level Terpilih' : 'Klik untuk Memilih'}
              </div>
            </button>
          );
        })}
      </div>

      {/* Bottom Primary Mulai Button */}
      <div className="w-full flex justify-center pointer-events-auto">
        <button
          type="button"
          onClick={() => {
            soundEngine.unlock();
            soundEngine.playClick();
            onStartGame();
          }}
          className="px-14 sm:px-20 py-3.5 rounded-2xl border-3 border-slate-900 arcade-btn-gold font-display font-black text-2xl sm:text-3xl text-slate-950 flex items-center gap-3 cursor-pointer transition-transform"
        >
          <Play className="w-7 h-7 fill-slate-950" />
          <span>Mulai</span>
        </button>
      </div>
    </div>
  );
};

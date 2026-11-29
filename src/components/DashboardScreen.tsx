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
    ring: 'ring-4 ring-yellow-300 sm:scale-[1.03]',
  },
  {
    id: 'sedang',
    title: 'Sedang',
    stars: 2,
    description: 'Pertanyaan penjumlahan, pengurangan & perkalian bilangan bulat',
    cardBg: 'from-amber-300 via-orange-500 to-amber-700',
    innerBg: 'bg-amber-950/65',
    border: 'border-amber-100',
    ring: 'ring-4 ring-yellow-300 sm:scale-[1.03]',
  },
  {
    id: 'sulit',
    title: 'Sulit',
    stars: 3,
    description: 'Pertanyaan penjumlahan, pengurangan, perkalian & pembagian bilangan bulat',
    cardBg: 'from-violet-400 via-purple-600 to-purple-800',
    innerBg: 'bg-purple-950/65',
    border: 'border-violet-200',
    ring: 'ring-4 ring-yellow-300 sm:scale-[1.03]',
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
    <div className="relative z-10 w-full h-full overflow-y-auto safe-area-pad flex flex-col justify-between px-3 sm:px-6 lg:px-8 py-3 sm:py-6 2xl:py-8 pointer-events-none">
      {/* Top Bar matching Storyboard Screen 2 */}
      <div className="w-full max-w-6xl 2xl:max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2 sm:gap-4 pointer-events-auto">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onOpenSettings();
            }}
            aria-label="Pengaturan"
            className="w-11 h-11 sm:w-12 sm:h-12 2xl:w-14 2xl:h-14 rounded-2xl border-2 border-slate-900 arcade-btn-blue flex items-center justify-center text-white cursor-pointer transition-transform"
          >
            <Settings className="w-5 h-5 sm:w-6 sm:h-6 2xl:w-7 2xl:h-7" />
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onBackToTitle();
            }}
            className="h-11 sm:h-12 2xl:h-14 px-3 sm:px-4 rounded-2xl border-2 border-slate-900 bg-slate-900/90 hover:bg-slate-800 text-slate-100 font-display font-bold text-xs sm:text-sm 2xl:text-base flex items-center gap-1.5 shadow-lg cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 2xl:w-5 2xl:h-5" />
            <span>Judul</span>
          </button>
        </div>

        {/* Center Wooden Plaque: Pilih Level */}
        <div className="order-3 sm:order-2 w-full sm:w-auto flex justify-center">
          <div className="bg-gradient-to-b from-amber-700 via-amber-800 to-amber-950 border-3 border-amber-300 rounded-2xl px-6 sm:px-10 2xl:px-12 py-1.5 sm:py-2 shadow-xl">
            <h1 className="font-display font-black text-lg sm:text-2xl lg:text-3xl 2xl:text-4xl text-amber-50 arcade-text-shadow whitespace-nowrap">
              Pilih Level:
            </h1>
          </div>
        </div>

        {/* Top-Right Best Score */}
        <div className="order-2 sm:order-3 bg-slate-900/95 border-2 border-amber-400 rounded-2xl px-3 sm:px-4 py-1.5 sm:py-2 shadow-xl flex items-center gap-2">
          <Trophy className="w-5 h-5 sm:w-6 sm:h-6 2xl:w-7 2xl:h-7 text-amber-400 shrink-0" />
          <div className="flex flex-col leading-tight">
            <span className="text-[10px] sm:text-[11px] 2xl:text-xs font-bold text-amber-200 whitespace-nowrap">
              Skor Terbaik:
            </span>
            <span className="font-mono-num font-black text-base sm:text-lg 2xl:text-2xl text-white">
              {bestScore}
            </span>
          </div>
        </div>
      </div>

      {/* Center 3 Level Cards (compact stack on HP, 3-col on Tablet/Desktop/PID) */}
      <div className="w-full max-w-5xl 2xl:max-w-6xl mx-auto my-auto py-3 sm:py-5 grid grid-cols-1 md:grid-cols-3 gap-3 sm:gap-5 2xl:gap-7 pointer-events-auto">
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
              className={`group relative flex md:flex-col items-center text-left md:text-center rounded-2xl sm:rounded-3xl p-3 sm:p-5 2xl:p-7 border-3 sm:border-4 ${lvl.border} bg-gradient-to-b ${lvl.cardBg} shadow-2xl transition-all duration-150 cursor-pointer gap-3 md:gap-0 ${
                isSelected ? lvl.ring : 'opacity-92 hover:opacity-100 md:hover:-translate-y-1'
              }`}
            >
              {/* Stars + Title */}
              <div className="flex flex-col items-center shrink-0 min-w-[92px] md:min-w-0">
                <div className="flex items-center justify-center gap-1 sm:gap-1.5 mb-1 sm:mb-2">
                  {Array.from({ length: lvl.stars }).map((_, idx) => (
                    <Star
                      key={idx}
                      className="w-6 h-6 sm:w-8 sm:h-8 2xl:w-11 2xl:h-11 fill-yellow-300 text-amber-900 drop-shadow"
                    />
                  ))}
                </div>
                <h2 className="font-display font-black text-xl sm:text-2xl lg:text-3xl 2xl:text-4xl text-white arcade-text-shadow md:mb-3">
                  {lvl.title}
                </h2>
              </div>

              {/* Description Box */}
              <div
                className={`w-full flex-1 ${lvl.innerBg} border border-white/20 rounded-xl sm:rounded-2xl p-2.5 sm:p-4 2xl:p-5 flex items-center justify-center`}
              >
                <p className="text-xs sm:text-sm lg:text-base 2xl:text-lg font-semibold text-white leading-snug">
                  {lvl.description}
                </p>
              </div>

              <div className="hidden md:block mt-3 text-xs 2xl:text-sm font-extrabold uppercase tracking-wider text-white/95">
                {isSelected ? 'Level Terpilih' : 'Klik untuk Memilih'}
              </div>
            </button>
          );
        })}
      </div>

      {/* Bottom Primary Mulai Button */}
      <div className="w-full flex justify-center pt-1 pb-1 pointer-events-auto">
        <button
          type="button"
          onClick={() => {
            soundEngine.unlock();
            soundEngine.playClick();
            onStartGame();
          }}
          className="min-h-[48px] px-10 sm:px-16 2xl:px-24 py-3 sm:py-3.5 2xl:py-4 rounded-2xl border-3 border-slate-900 arcade-btn-gold font-display font-black text-xl sm:text-2xl 2xl:text-3xl text-slate-950 flex items-center gap-3 cursor-pointer transition-transform"
        >
          <Play className="w-6 h-6 2xl:w-8 2xl:h-8 fill-slate-950" />
          <span>Mulai</span>
        </button>
      </div>
    </div>
  );
};

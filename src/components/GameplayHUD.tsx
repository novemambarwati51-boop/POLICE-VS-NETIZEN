import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  HelpCircle,
  Pause,
  Play,
  Shield,
  Volume2,
  VolumeX,
  XCircle,
} from 'lucide-react';
import { CheckeredFlagSvg } from './ArcadeLogo';
import { DifficultyLevel, LiveHudState } from '../types/game';
import { soundEngine } from '../utils/soundEngine';

interface GameplayHUDProps {
  hud: LiveHudState;
  difficulty: DifficultyLevel;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onSubmitAnswer: (idx: number) => void;
  onTogglePause: () => void;
  onTouchSteer: (dir: -1 | 0 | 1) => void;
  onNudgeLane: (dir: -1 | 1) => void;
  onQuitToMenu: () => void;
}

function formatTime(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const mm = String(Math.floor(s / 60)).padStart(2, '0');
  const ss = String(s % 60).padStart(2, '0');
  return `${mm}:${ss}`;
}

const SportsCarMiniSvg: React.FC = () => (
  <svg viewBox="0 0 64 28" className="w-8 h-4 sm:w-10 sm:h-5 shrink-0" aria-hidden="true">
    <path
      d="M4 20 L8 12 L22 10 L32 5 L48 6 L58 13 L61 20 Z"
      fill="#ef4444"
      stroke="#0f172a"
      strokeWidth="2"
    />
    <path d="M24 11 L33 7 L46 7.5 L50 12 Z" fill="#0f172a" />
    <circle cx="17" cy="21" r="4.5" fill="#1e293b" stroke="#e2e8f0" strokeWidth="1.5" />
    <circle cx="48" cy="21" r="4.5" fill="#1e293b" stroke="#e2e8f0" strokeWidth="1.5" />
  </svg>
);

const PoliceCarMiniSvg: React.FC = () => (
  <svg viewBox="0 0 64 28" className="w-8 h-4 sm:w-10 sm:h-5 shrink-0" aria-hidden="true">
    <path
      d="M4 20 L7 12 L19 10 L26 5 L44 5 L52 12 L60 15 L60 20 Z"
      fill="#1e3a8a"
      stroke="#0f172a"
      strokeWidth="2"
    />
    <rect x="23" y="11" width="18" height="8" fill="#f8fafc" />
    <rect x="28" y="2.5" width="6" height="3" rx="1" fill="#ef4444" />
    <rect x="34" y="2.5" width="6" height="3" rx="1" fill="#38bdf8" />
    <circle cx="16" cy="21" r="4.5" fill="#1e293b" stroke="#cbd5e1" strokeWidth="1.5" />
    <circle cx="48" cy="21" r="4.5" fill="#1e293b" stroke="#cbd5e1" strokeWidth="1.5" />
  </svg>
);

const OPTION_LETTERS = ['A', 'B', 'C', 'D'];

export const GameplayHUD: React.FC<GameplayHUDProps> = ({
  hud,
  difficulty,
  soundEnabled,
  onToggleSound,
  onSubmitAnswer,
  onTogglePause,
  onTouchSteer,
  onNudgeLane,
  onQuitToMenu,
}) => {
  const [showMobileGuide, setShowMobileGuide] = useState(false);

  const sportPct = Math.min(100, Math.max(12, ((hud.playerSpeedKmh - 60) / 180) * 100));
  const policePct = Math.min(100, Math.max(12, ((hud.policeSpeedKmh - 60) / 180) * 100));
  const isDangerClose = hud.policeDistanceM <= 12;

  return (
    <div className="relative z-10 w-full h-full safe-area-pad flex flex-col justify-between p-2 sm:p-4 2xl:p-6 pointer-events-none">
      {/* Collision Red Edge Flash */}
      {hud.collisionFlash > 0 && (
        <div
          className="fixed inset-0 pointer-events-none border-8 border-red-500/75 transition-opacity"
          style={{ opacity: Math.min(1, hud.collisionFlash * 2.5) }}
        />
      )}

      {/* TOP REGION: Skor/Waktu (Left) | Question Card (Top-Center!) | Speed Gauges (Right) */}
      <div className="w-full flex flex-col lg:grid lg:grid-cols-[auto_minmax(0,1fr)_auto] items-stretch lg:items-start gap-2 sm:gap-3">
        {/* Top Row Wrapper on Mobile/Tablet; Left & Right Flanks on Desktop/PID */}
        <div className="flex flex-col sm:flex-row lg:contents justify-between gap-2">
          {/* Top-Left: Skor, Waktu, Nyawa & Quick Controls */}
          <div className="flex items-center sm:flex-col sm:items-start justify-between gap-1.5 sm:gap-2 pointer-events-auto lg:order-1">
            <div className="flex sm:flex-col gap-1.5 sm:gap-2">
              <div className="bg-slate-900/95 border-2 border-slate-500/80 rounded-xl px-2.5 sm:px-3.5 py-1 sm:py-1.5 shadow-lg flex items-center justify-between gap-2 sm:gap-3 sm:min-w-[160px] 2xl:min-w-[195px]">
                <span className="font-display font-bold text-xs sm:text-sm 2xl:text-base text-slate-200">
                  Skor :
                </span>
                <span className="font-mono-num font-extrabold text-sm sm:text-lg 2xl:text-2xl text-amber-300">
                  {hud.score}
                </span>
              </div>

              <div className="bg-slate-900/95 border-2 border-slate-500/80 rounded-xl px-2.5 sm:px-3.5 py-1 sm:py-1.5 shadow-lg flex items-center justify-between gap-2 sm:gap-3 sm:min-w-[160px] 2xl:min-w-[195px]">
                <span className="font-display font-bold text-xs sm:text-sm 2xl:text-base text-slate-200">
                  Waktu :
                </span>
                <span className="font-mono-num font-extrabold text-sm sm:text-lg 2xl:text-2xl text-sky-300">
                  {formatTime(hud.elapsedSeconds)}
                  <span className="hidden sm:inline text-xs 2xl:text-sm text-slate-400 font-normal">
                    /{formatTime(hud.targetSeconds)}
                  </span>
                </span>
              </div>
            </div>

            {/* Nyawa / Shield + Sound + Pause + Mobile Guide Toggle */}
            <div className="flex items-center gap-1.5">
              <div className="bg-slate-900/95 border-2 border-slate-600 rounded-xl px-2 py-1.5 shadow-md flex items-center gap-1">
                {Array.from({ length: hud.maxHealth }).map((_, idx) => (
                  <Shield
                    key={idx}
                    className={`w-3.5 h-3.5 sm:w-4 sm:h-4 2xl:w-5 2xl:h-5 ${
                      idx < hud.health
                        ? 'fill-emerald-400 text-emerald-200'
                        : 'fill-slate-800 text-slate-600'
                    }`}
                  />
                ))}
              </div>

              <button
                type="button"
                onClick={onToggleSound}
                aria-label={soundEnabled ? 'Matikan Suara' : 'Nyalakan Suara'}
                className="min-w-[36px] min-h-[36px] sm:p-2 rounded-xl bg-slate-900/95 border-2 border-slate-600 text-white hover:bg-slate-800 flex items-center justify-center cursor-pointer"
              >
                {soundEnabled ? (
                  <Volume2 className="w-4 h-4 2xl:w-5 2xl:h-5" />
                ) : (
                  <VolumeX className="w-4 h-4 2xl:w-5 2xl:h-5 text-slate-400" />
                )}
              </button>

              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  onTogglePause();
                }}
                aria-label="Jeda"
                className="min-w-[36px] min-h-[36px] sm:p-2 rounded-xl bg-slate-900/95 border-2 border-slate-600 text-white hover:bg-slate-800 flex items-center justify-center cursor-pointer"
              >
                {hud.isPaused ? (
                  <Play className="w-4 h-4 2xl:w-5 2xl:h-5" />
                ) : (
                  <Pause className="w-4 h-4 2xl:w-5 2xl:h-5" />
                )}
              </button>

              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setShowMobileGuide((v) => !v);
                }}
                aria-label="Cara Bermain"
                className="md:hidden min-w-[36px] min-h-[36px] rounded-xl bg-amber-100 border-2 border-amber-700 text-slate-900 flex items-center justify-center cursor-pointer"
              >
                <HelpCircle className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Top-Right: Kecepatan Mobil Sport & Kecepatan Polisi */}
          <div className="grid grid-cols-2 sm:flex lg:flex-col items-start gap-1.5 sm:gap-2 pointer-events-auto lg:order-3">
            {/* Kecepatan Mobil Sport */}
            <div className="bg-slate-900/95 border-2 border-slate-500/80 rounded-xl sm:rounded-2xl px-2.5 sm:px-3 py-1.5 shadow-xl sm:min-w-[195px] lg:w-[225px] 2xl:w-[270px]">
              <div className="flex items-center justify-between gap-1.5 mb-1">
                <span className="font-display font-bold text-[10px] sm:text-xs 2xl:text-sm text-white truncate">
                  Kecepatan Mobil Sport:
                </span>
                <span className="font-mono-num text-[11px] sm:text-xs 2xl:text-sm font-extrabold text-emerald-300 shrink-0">
                  {hud.playerSpeedKmh} <span className="hidden sm:inline">km/j</span>
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <div className="flex-1 h-2.5 sm:h-3 bg-slate-800 rounded-full overflow-hidden border border-slate-600">
                  <div
                    className="h-full bg-gradient-to-r from-emerald-500 via-yellow-400 to-orange-500 transition-all duration-150"
                    style={{ width: `${sportPct}%` }}
                  />
                </div>
                <SportsCarMiniSvg />
              </div>
            </div>

            {/* Kecepatan Polisi */}
            <div
              className={`bg-slate-900/95 border-2 rounded-xl sm:rounded-2xl px-2.5 sm:px-3 py-1.5 shadow-xl sm:min-w-[195px] lg:w-[225px] 2xl:w-[270px] ${
                isDangerClose ? 'border-red-400' : 'border-slate-500/80'
              }`}
            >
              <div className="flex items-center justify-between gap-1.5 mb-1">
                <span className="font-display font-bold text-[10px] sm:text-xs 2xl:text-sm text-white truncate">
                  Kecepatan Polisi:
                </span>
                <span className="font-mono-num text-[11px] sm:text-xs 2xl:text-sm font-extrabold text-rose-300 shrink-0">
                  {hud.policeSpeedKmh} <span className="hidden sm:inline">km/j</span>
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <div className="flex-1 h-2.5 sm:h-3 bg-slate-800 rounded-full overflow-hidden border border-slate-600">
                  <div
                    className="h-full bg-gradient-to-r from-red-600 to-rose-400 transition-all duration-150"
                    style={{ width: `${policePct}%` }}
                  />
                </div>
                <PoliceCarMiniSvg />
              </div>
              <div className="mt-0.5 flex items-center justify-between text-[10px] sm:text-[11px] 2xl:text-xs font-semibold">
                <span className={isDangerClose ? 'text-red-300 font-bold' : 'text-slate-300'}>
                  {isDangerClose ? 'Awas! Dekat' : 'Jarak Polisi'}
                </span>
                <span className="font-mono-num font-bold text-white">{hud.policeDistanceM} m</span>
              </div>
            </div>
          </div>
        </div>

        {/* TOP-CENTER: Integer Math Question Panel (positioned in upper sky zone so road stays 100% clear) */}
        <div className="w-full max-w-xl 2xl:max-w-2xl mx-auto flex flex-col items-center gap-1.5 pointer-events-auto lg:order-2">
          {hud.activeQuestion && (
            <div className="w-full bg-slate-900/95 border-2 border-sky-400/90 rounded-2xl px-3 py-2 sm:px-4 sm:py-2.5 2xl:px-5 2xl:py-3.5 shadow-2xl">
              <div className="flex items-center justify-between text-[10px] sm:text-[11px] 2xl:text-xs font-bold text-sky-300 mb-0.5">
                <span className="uppercase tracking-wider">Level {difficulty}</span>
                {hud.streak > 1 ? (
                  <span className="text-amber-300 font-mono-num">
                    Kombo x{hud.streak}
                  </span>
                ) : (
                  <span className="hidden sm:inline text-slate-400">
                    Pilih jawaban atau tekan [1–4]
                  </span>
                )}
              </div>

              <p className="font-display font-extrabold text-sm sm:text-lg lg:text-xl 2xl:text-2xl text-white text-center leading-snug mb-2">
                {hud.activeQuestion.prompt}
              </p>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 sm:gap-2">
                {hud.activeQuestion.options.map((opt, idx) => (
                  <button
                    key={`${hud.activeQuestion?.id}-${idx}`}
                    type="button"
                    onClick={() => onSubmitAnswer(idx)}
                    className="w-full min-h-[40px] sm:min-h-[44px] 2xl:min-h-[52px] py-1.5 px-2.5 sm:px-3 rounded-xl bg-slate-100 hover:bg-amber-200 active:bg-amber-300 border-2 border-slate-400 hover:border-amber-600 text-slate-900 font-display font-extrabold text-sm sm:text-base 2xl:text-xl flex items-center justify-center gap-1.5 transition-colors cursor-pointer shadow-sm"
                  >
                    <span className="font-mono-num">
                      {OPTION_LETTERS[idx]}. {opt}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Live Feedback Banner tucked cleanly right under top-center question */}
          {hud.lastFeedback && Date.now() - hud.lastFeedback.timestamp < 3600 && (
            <div
              className={`w-full rounded-xl px-3 py-1.5 border-2 shadow-lg flex items-center justify-center gap-2 ${
                hud.lastFeedback.correct
                  ? 'bg-emerald-950/95 border-emerald-400 text-emerald-100'
                  : 'bg-rose-950/95 border-rose-400 text-rose-100'
              }`}
            >
              {hud.lastFeedback.correct ? (
                <CheckCircle2 className="w-4 h-4 sm:w-5 sm:h-5 text-emerald-400 shrink-0" />
              ) : (
                <XCircle className="w-4 h-4 sm:w-5 sm:h-5 text-rose-400 shrink-0" />
              )}
              <div className="text-[11px] sm:text-xs 2xl:text-sm leading-tight text-center">
                <span className="font-extrabold">{hud.lastFeedback.headline}</span>
                <span className="hidden sm:inline text-white/85 ml-2">
                  · {hud.lastFeedback.explanation}
                </span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Collapsible Mobile Cara Bermain Card */}
      {showMobileGuide && (
        <div className="md:hidden mx-auto w-full max-w-xs bg-amber-100 text-slate-900 border-3 border-amber-700 rounded-2xl p-3 shadow-2xl pointer-events-auto">
          <div className="flex items-center justify-between mb-1">
            <h3 className="font-display font-black text-sm">Cara Bermain:</h3>
            <button
              type="button"
              onClick={() => setShowMobileGuide(false)}
              className="text-xs font-bold text-amber-900 underline cursor-pointer"
            >
              Tutup
            </button>
          </div>
          <ol className="text-xs font-bold text-slate-800 space-y-0.5 list-decimal list-inside">
            <li>Pilih kotak tanda tanya di jalan.</li>
            <li>Jawab pertanyaan di atas tengah layar.</li>
            <li>Geser layar atau tekan Kiri/Kanan untuk hindari polisi!</li>
          </ol>
        </div>
      )}

      {/* BOTTOM REGION: Steering + Cara Bermain (Left) | Jika Benar Info (Right) */}
      <div className="w-full flex flex-col md:flex-row items-stretch md:items-end justify-between gap-2 sm:gap-3 mt-auto">
        {/* Bottom-Left: Touch Steering + Cara Bermain */}
        <div className="flex flex-col gap-2 w-full md:w-72 lg:w-80 2xl:w-96 pointer-events-auto">
          {/* Touch / PID Smartboard Steering Buttons */}
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onMouseDown={() => onTouchSteer(-1)}
              onMouseUp={() => onTouchSteer(0)}
              onMouseLeave={() => onTouchSteer(0)}
              onTouchStart={(e) => {
                e.preventDefault();
                onTouchSteer(-1);
              }}
              onTouchEnd={() => onTouchSteer(0)}
              onClick={() => onNudgeLane(-1)}
              className="min-h-[46px] 2xl:min-h-[58px] py-2 px-3 rounded-xl bg-slate-900/95 hover:bg-slate-800 border-2 border-sky-400 text-white font-display font-bold text-xs sm:text-sm 2xl:text-base flex items-center justify-center gap-1.5 shadow-lg cursor-pointer active:scale-95"
            >
              <ArrowLeft className="w-4 h-4 2xl:w-5 2xl:h-5" />
              <span>Kiri</span>
              <span className="hidden sm:inline text-sky-300">(A)</span>
            </button>

            <button
              type="button"
              onMouseDown={() => onTouchSteer(1)}
              onMouseUp={() => onTouchSteer(0)}
              onMouseLeave={() => onTouchSteer(0)}
              onTouchStart={(e) => {
                e.preventDefault();
                onTouchSteer(1);
              }}
              onTouchEnd={() => onTouchSteer(0)}
              onClick={() => onNudgeLane(1)}
              className="min-h-[46px] 2xl:min-h-[58px] py-2 px-3 rounded-xl bg-slate-900/95 hover:bg-slate-800 border-2 border-sky-400 text-white font-display font-bold text-xs sm:text-sm 2xl:text-base flex items-center justify-center gap-1.5 shadow-lg cursor-pointer active:scale-95"
            >
              <span>Kanan</span>
              <span className="hidden sm:inline text-sky-300">(D)</span>
              <ArrowRight className="w-4 h-4 2xl:w-5 2xl:h-5" />
            </button>
          </div>

          {/* Storyboard Cara Bermain Parchment Box (visible on Tablet/Laptop/PID) */}
          <div className="hidden md:block relative bg-amber-100 text-slate-900 border-3 border-amber-700 rounded-2xl p-3.5 2xl:p-4 shadow-xl">
            <CheckeredFlagSvg className="w-11 h-9 2xl:w-14 2xl:h-11 absolute -top-4 -right-2 rotate-12 pointer-events-none" />
            <h3 className="font-display font-black text-base 2xl:text-lg text-slate-900 mb-1.5">
              Cara Bermain:
            </h3>
            <ol className="text-xs lg:text-[13px] 2xl:text-sm font-bold text-slate-800 space-y-1 list-decimal list-inside leading-snug">
              <li>Pilih kotak tanda tanya di jalan.</li>
              <li>Jawab pertanyaan operasi hitung bilangan bulat.</li>
              <li>Hindari tabrakan dengan mobil polisi!</li>
            </ol>
          </div>
        </div>

        {/* Bottom-Right: Storyboard "Jika benar:" Box (Tablet/Desktop/PID) */}
        <div className="hidden md:block w-64 lg:w-72 2xl:w-80 bg-slate-900/95 border-2 border-slate-500/80 rounded-2xl px-4 py-2.5 2xl:py-3 shadow-xl text-center pointer-events-auto">
          <p className="font-display font-extrabold text-xs sm:text-sm 2xl:text-base text-amber-300">
            Jika benar:
          </p>
          <p className="text-xs 2xl:text-sm font-semibold text-slate-100 leading-snug mt-0.5">
            Mobil sport semakin cepat, Polisi semakin cepat jika berhasil menjawab.
          </p>
        </div>
      </div>

      {/* Pause Overlay */}
      {hud.isPaused && (
        <div className="fixed inset-0 z-40 bg-slate-950/80 flex items-center justify-center p-4 pointer-events-auto">
          <div className="w-full max-w-sm bg-slate-900 border-2 border-sky-400 rounded-3xl p-6 text-center shadow-2xl">
            <h2 className="font-display font-black text-2xl sm:text-3xl text-white mb-2">
              Permainan Dijeda
            </h2>
            <p className="text-sm text-slate-300 mb-6">
              Siap melanjutkan aksi kejar-kejaran dan hitung bilangan bulat?
            </p>
            <div className="flex flex-col gap-3">
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  onTogglePause();
                }}
                className="w-full min-h-[48px] py-3 rounded-xl border-2 border-slate-900 arcade-btn-gold font-display font-black text-lg text-slate-950 cursor-pointer"
              >
                Lanjutkan
              </button>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  onQuitToMenu();
                }}
                className="w-full min-h-[46px] py-2.5 rounded-xl border-2 border-slate-900 arcade-btn-purple font-display font-bold text-base text-white cursor-pointer"
              >
                Kembali ke Menu Utama
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

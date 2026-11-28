import React from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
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
  <svg viewBox="0 0 64 28" className="w-11 h-5 shrink-0" aria-hidden="true">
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
  <svg viewBox="0 0 64 28" className="w-11 h-5 shrink-0" aria-hidden="true">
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
  const sportPct = Math.min(100, Math.max(12, ((hud.playerSpeedKmh - 60) / 180) * 100));
  const policePct = Math.min(100, Math.max(12, ((hud.policeSpeedKmh - 60) / 180) * 100));
  const isDangerClose = hud.policeDistanceM <= 12;

  return (
    <div className="relative z-10 w-full h-full flex flex-col justify-between p-3 sm:p-4 pointer-events-none">
      {/* Collision Red Edge Flash */}
      {hud.collisionFlash > 0 && (
        <div
          className="fixed inset-0 pointer-events-none border-8 border-red-500/75 transition-opacity"
          style={{ opacity: Math.min(1, hud.collisionFlash * 2.5) }}
        />
      )}

      {/* TOP BAR: Skor & Waktu (Left) + Kecepatan Mobil Sport & Kecepatan Polisi (Center/Right) */}
      <div className="w-full flex flex-wrap items-start justify-between gap-3">
        {/* Top-Left: Skor, Waktu, Nyawa & Quick Controls */}
        <div className="flex flex-col gap-2 pointer-events-auto">
          <div className="bg-slate-900/95 border-2 border-slate-500/80 rounded-xl px-4 py-1.5 shadow-lg flex items-center justify-between gap-4 min-w-[155px]">
            <span className="font-display font-bold text-sm sm:text-base text-slate-200">
              Skor :
            </span>
            <span className="font-mono-num font-extrabold text-base sm:text-lg text-amber-300">
              {hud.score}
            </span>
          </div>

          <div className="bg-slate-900/95 border-2 border-slate-500/80 rounded-xl px-4 py-1.5 shadow-lg flex items-center justify-between gap-4 min-w-[155px]">
            <span className="font-display font-bold text-sm sm:text-base text-slate-200">
              Waktu :
            </span>
            <span className="font-mono-num font-extrabold text-base sm:text-lg text-sky-300">
              {formatTime(hud.elapsedSeconds)}
              <span className="text-xs text-slate-400 font-normal">/{formatTime(hud.targetSeconds)}</span>
            </span>
          </div>

          {/* Nyawa / Shield + Sound + Pause */}
          <div className="flex items-center gap-2">
            <div className="bg-slate-900/95 border-2 border-slate-600 rounded-xl px-2.5 py-1.5 shadow-md flex items-center gap-1">
              {Array.from({ length: hud.maxHealth }).map((_, idx) => (
                <Shield
                  key={idx}
                  className={`w-4 h-4 ${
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
              className="p-2 rounded-xl bg-slate-900/95 border-2 border-slate-600 text-white hover:bg-slate-800 cursor-pointer"
            >
              {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4 text-slate-400" />}
            </button>

            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                onTogglePause();
              }}
              aria-label="Jeda"
              className="p-2 rounded-xl bg-slate-900/95 border-2 border-slate-600 text-white hover:bg-slate-800 cursor-pointer"
            >
              {hud.isPaused ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Top-Center/Right: Kecepatan Mobil Sport & Kecepatan Polisi */}
        <div className="flex flex-wrap items-start gap-2.5 sm:gap-3 pointer-events-auto">
          {/* Kecepatan Mobil Sport */}
          <div className="bg-slate-900/95 border-2 border-slate-500/80 rounded-2xl px-3.5 py-2 shadow-xl min-w-[205px] sm:min-w-[235px]">
            <div className="flex items-center justify-between gap-2 mb-1">
              <span className="font-display font-bold text-xs sm:text-sm text-white">
                Kecepatan Mobil Sport:
              </span>
              <span className="font-mono-num text-xs font-extrabold text-emerald-300">
                {hud.playerSpeedKmh} km/j
              </span>
            </div>
            <div className="flex items-center gap-2">
              <div className="flex-1 h-3.5 bg-slate-800 rounded-full overflow-hidden border border-slate-600">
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
            className={`bg-slate-900/95 border-2 rounded-2xl px-3.5 py-2 shadow-xl min-w-[205px] sm:min-w-[235px] ${
              isDangerClose ? 'border-red-400' : 'border-slate-500/80'
            }`}
          >
            <div className="flex items-center justify-between gap-2 mb-1">
              <span className="font-display font-bold text-xs sm:text-sm text-white">
                Kecepatan Polisi:
              </span>
              <span className="font-mono-num text-xs font-extrabold text-rose-300">
                {hud.policeSpeedKmh} km/j
              </span>
            </div>
            <div className="flex items-center gap-2">
              <div className="flex-1 h-3.5 bg-slate-800 rounded-full overflow-hidden border border-slate-600">
                <div
                  className="h-full bg-gradient-to-r from-red-600 to-rose-400 transition-all duration-150"
                  style={{ width: `${policePct}%` }}
                />
              </div>
              <PoliceCarMiniSvg />
            </div>
            <div className="mt-1 flex items-center justify-between text-[11px] font-semibold">
              <span className={isDangerClose ? 'text-red-300 font-bold' : 'text-slate-300'}>
                {isDangerClose ? 'Awas! Polisi Mendekat' : 'Jarak Kejaran Polisi'}
              </span>
              <span className="font-mono-num font-bold text-white">{hud.policeDistanceM} m</span>
            </div>
          </div>
        </div>
      </div>

      {/* MIDDLE + BOTTOM ROW: Bottom-Left Cara Bermain + Steering | Right Question Panel */}
      <div className="w-full flex flex-col lg:flex-row items-end justify-between gap-3 mt-auto">
        {/* Bottom-Left: Cara Bermain Card (matching storyboard parchment card) + Touch Controls */}
        <div className="flex flex-col gap-2.5 max-w-xs w-full sm:w-72 pointer-events-auto order-2 lg:order-1">
          {/* Touch / Mouse Steering Buttons */}
          <div className="flex items-center gap-2">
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
              className="flex-1 py-2.5 px-3 rounded-xl bg-slate-900/95 hover:bg-slate-800 border-2 border-sky-400 text-white font-display font-bold text-sm flex items-center justify-center gap-1.5 shadow-lg cursor-pointer active:scale-95"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Belok Kiri (A)</span>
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
              className="flex-1 py-2.5 px-3 rounded-xl bg-slate-900/95 hover:bg-slate-800 border-2 border-sky-400 text-white font-display font-bold text-sm flex items-center justify-center gap-1.5 shadow-lg cursor-pointer active:scale-95"
            >
              <span>Belok Kanan (D)</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {/* Storyboard Cara Bermain Parchment Box */}
          <div className="relative bg-amber-100 text-slate-900 border-3 border-amber-700 rounded-2xl p-3.5 shadow-xl">
            <CheckeredFlagSvg className="w-11 h-9 absolute -top-4 -right-2 rotate-12 pointer-events-none" />
            <h3 className="font-display font-black text-base text-slate-900 mb-1.5">
              Cara Bermain:
            </h3>
            <ol className="text-xs sm:text-[13px] font-bold text-slate-800 space-y-1 list-decimal list-inside leading-snug">
              <li>Pilih kotak tanda tanya di jalan.</li>
              <li>Jawab pertanyaan operasi hitung bilangan bulat.</li>
              <li>Hindari tabrakan dengan mobil polisi!</li>
            </ol>
          </div>
        </div>

        {/* Right Side: Integer Math Question Panel & "Jika benar:" Card (matching storyboard) */}
        <div className="w-full sm:w-80 lg:w-[320px] flex flex-col gap-2.5 pointer-events-auto order-1 lg:order-2">
          {/* Live Feedback Banner */}
          {hud.lastFeedback && Date.now() - hud.lastFeedback.timestamp < 4200 && (
            <div
              className={`rounded-xl px-3.5 py-2 border-2 shadow-lg flex items-start gap-2 ${
                hud.lastFeedback.correct
                  ? 'bg-emerald-950/95 border-emerald-400 text-emerald-100'
                  : 'bg-rose-950/95 border-rose-400 text-rose-100'
              }`}
            >
              {hud.lastFeedback.correct ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
              ) : (
                <XCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
              )}
              <div className="text-xs leading-tight">
                <p className="font-extrabold">{hud.lastFeedback.headline}</p>
                <p className="text-white/85 mt-0.5">{hud.lastFeedback.explanation}</p>
              </div>
            </div>
          )}

          {/* Question Card */}
          {hud.activeQuestion && (
            <div className="bg-slate-900/95 border-2 border-sky-400/85 rounded-2xl p-3.5 sm:p-4 shadow-2xl">
              <div className="flex items-center justify-between text-[11px] font-bold text-sky-300 mb-1">
                <span className="uppercase tracking-wider">Level {difficulty}</span>
                {hud.streak > 1 && (
                  <span className="text-amber-300 font-mono-num">
                    Kombo x{hud.streak}
                  </span>
                )}
              </div>

              <p className="font-display font-extrabold text-base sm:text-lg text-white text-center leading-snug mb-3">
                {hud.activeQuestion.prompt}
              </p>

              <div className="flex flex-col gap-2">
                {hud.activeQuestion.options.map((opt, idx) => (
                  <button
                    key={`${hud.activeQuestion?.id}-${idx}`}
                    type="button"
                    onClick={() => onSubmitAnswer(idx)}
                    className="w-full py-2 px-3.5 rounded-xl bg-slate-100 hover:bg-amber-200 active:bg-amber-300 border-2 border-slate-400 hover:border-amber-600 text-slate-900 font-display font-extrabold text-sm sm:text-base flex items-center justify-between transition-colors cursor-pointer shadow-sm"
                  >
                    <span className="font-mono-num">
                      {OPTION_LETTERS[idx]}. {opt}
                    </span>
                    <span className="text-[11px] font-bold text-slate-500">
                      [{idx + 1}]
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Storyboard "Jika benar:" Box */}
          <div className="bg-slate-900/95 border-2 border-slate-500/80 rounded-2xl px-4 py-2.5 shadow-xl text-center">
            <p className="font-display font-extrabold text-xs sm:text-sm text-amber-300">
              Jika benar:
            </p>
            <p className="text-xs font-semibold text-slate-100 leading-snug mt-0.5">
              Mobil sport semakin cepat, Polisi semakin cepat jika berhasil menjawab.
            </p>
          </div>
        </div>
      </div>

      {/* Pause Overlay */}
      {hud.isPaused && (
        <div className="fixed inset-0 z-40 bg-slate-950/80 flex items-center justify-center p-4 pointer-events-auto">
          <div className="w-full max-w-sm bg-slate-900 border-2 border-sky-400 rounded-3xl p-6 text-center shadow-2xl">
            <h2 className="font-display font-black text-3xl text-white mb-2">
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
                className="w-full py-3 rounded-xl border-2 border-slate-900 arcade-btn-gold font-display font-black text-lg text-slate-950 cursor-pointer"
              >
                Lanjutkan
              </button>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  onQuitToMenu();
                }}
                className="w-full py-2.5 rounded-xl border-2 border-slate-900 arcade-btn-purple font-display font-bold text-base text-white cursor-pointer"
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

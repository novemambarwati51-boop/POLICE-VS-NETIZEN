import React from 'react';
import { Camera, Gauge, Volume2, VolumeX, X } from 'lucide-react';
import { GameSettings } from '../types/game';
import { soundEngine } from '../utils/soundEngine';

interface SettingsModalProps {
  settings: GameSettings;
  onUpdateSettings: (next: GameSettings) => void;
  onResetBestScore: () => void;
  onClose: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  settings,
  onUpdateSettings,
  onResetBestScore,
  onClose,
}) => {
  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div className="w-full max-w-md my-auto bg-slate-900 border-3 border-sky-400 rounded-3xl p-4 sm:p-6 shadow-2xl text-white">
        <div className="flex items-center justify-between mb-4 sm:mb-5">
          <h2 className="font-display font-black text-xl sm:text-2xl text-white">
            Pengaturan Game
          </h2>
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onClose();
            }}
            aria-label="Tutup Pengaturan"
            className="min-w-[40px] min-h-[40px] p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 flex items-center justify-center cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-3 sm:space-y-4">
          {/* Audio Toggle */}
          <div className="flex items-center justify-between gap-2 bg-slate-800/80 rounded-2xl p-3.5 sm:p-4 border border-slate-700">
            <div className="flex items-center gap-3">
              {settings.soundEnabled ? (
                <Volume2 className="w-5 h-5 text-emerald-400 shrink-0" />
              ) : (
                <VolumeX className="w-5 h-5 text-slate-400 shrink-0" />
              )}
              <div>
                <p className="font-display font-bold text-sm">Efek Suara & Sirine</p>
                <p className="text-xs text-slate-400">Suara turbo, tabrakan & sirine polisi</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                const next = !settings.soundEnabled;
                soundEngine.setEnabled(next);
                if (next) soundEngine.playClick();
                onUpdateSettings({ ...settings, soundEnabled: next });
              }}
              className={`min-h-[38px] px-4 py-1.5 rounded-xl font-display font-bold text-xs cursor-pointer shrink-0 ${
                settings.soundEnabled
                  ? 'bg-emerald-500 text-slate-950'
                  : 'bg-slate-700 text-slate-300'
              }`}
            >
              {settings.soundEnabled ? 'Aktif' : 'Mati'}
            </button>
          </div>

          {/* Steering Sensitivity */}
          <div className="flex items-center justify-between gap-2 bg-slate-800/80 rounded-2xl p-3.5 sm:p-4 border border-slate-700">
            <div className="flex items-center gap-3">
              <Gauge className="w-5 h-5 text-amber-400 shrink-0" />
              <div>
                <p className="font-display font-bold text-sm">Sensitivitas Kemudi</p>
                <p className="text-xs text-slate-400">Kecepatan belok mobil sport</p>
              </div>
            </div>
            <div className="flex items-center gap-1 bg-slate-900 p-1 rounded-xl shrink-0">
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  onUpdateSettings({ ...settings, steerSensitivity: 'normal' });
                }}
                className={`min-h-[34px] px-3 py-1 rounded-lg text-xs font-bold cursor-pointer ${
                  settings.steerSensitivity === 'normal'
                    ? 'bg-sky-500 text-white'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Normal
              </button>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  onUpdateSettings({ ...settings, steerSensitivity: 'cepat' });
                }}
                className={`min-h-[34px] px-3 py-1 rounded-lg text-xs font-bold cursor-pointer ${
                  settings.steerSensitivity === 'cepat'
                    ? 'bg-sky-500 text-white'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Cepat
              </button>
            </div>
          </div>

          {/* Dynamic Speed Camera */}
          <div className="flex items-center justify-between gap-2 bg-slate-800/80 rounded-2xl p-3.5 sm:p-4 border border-slate-700">
            <div className="flex items-center gap-3">
              <Camera className="w-5 h-5 text-sky-400 shrink-0" />
              <div>
                <p className="font-display font-bold text-sm">Kamera Kecepatan Dinamis</p>
                <p className="text-xs text-slate-400">Efek FOV melebar saat Turbo Boost</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                onUpdateSettings({ ...settings, cameraDynamic: !settings.cameraDynamic });
              }}
              className={`min-h-[38px] px-4 py-1.5 rounded-xl font-display font-bold text-xs cursor-pointer shrink-0 ${
                settings.cameraDynamic
                  ? 'bg-sky-500 text-white'
                  : 'bg-slate-700 text-slate-300'
              }`}
            >
              {settings.cameraDynamic ? 'Aktif' : 'Tetap'}
            </button>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onResetBestScore();
            }}
            className="min-h-[42px] px-4 py-2 rounded-xl bg-rose-950 hover:bg-rose-900 border border-rose-500/60 text-rose-200 font-display font-bold text-xs cursor-pointer"
          >
            Reset Skor Terbaik
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onClose();
            }}
            className="min-h-[44px] px-6 py-2.5 rounded-xl border-2 border-slate-900 arcade-btn-gold font-display font-black text-sm text-slate-950 cursor-pointer"
          >
            Simpan & Tutup
          </button>
        </div>
      </div>
    </div>
  );
};

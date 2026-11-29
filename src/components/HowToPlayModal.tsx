import React from 'react';
import { Calculator, Car, HelpCircle, ShieldAlert, X } from 'lucide-react';
import { soundEngine } from '../utils/soundEngine';

interface HowToPlayModalProps {
  onClose: () => void;
}

export const HowToPlayModal: React.FC<HowToPlayModalProps> = ({ onClose }) => {
  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div className="w-full max-w-lg 2xl:max-w-xl my-auto bg-slate-900 border-3 border-sky-400 rounded-3xl p-4 sm:p-6 shadow-2xl text-white">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-display font-black text-xl sm:text-2xl 2xl:text-3xl text-amber-300">
            Cara Bermain
          </h2>
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onClose();
            }}
            aria-label="Tutup"
            className="min-w-[40px] min-h-[40px] p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 flex items-center justify-center cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-2.5 sm:space-y-3 text-sm text-slate-200">
          <div className="flex items-start gap-3 bg-slate-800/80 rounded-2xl p-3 sm:p-3.5 border border-slate-700">
            <HelpCircle className="w-5 h-5 sm:w-6 sm:h-6 text-amber-400 shrink-0 mt-0.5" />
            <div>
              <p className="font-display font-bold text-sm sm:text-base text-white">
                1. Ambil Kotak Tanda Tanya (?)
              </p>
              <p className="text-xs sm:text-sm text-slate-300 mt-0.5">
                Arahkan mobil sport merahmu ke kotak emas (?) di jalan raya untuk bonus skor dan pertanyaan baru.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3 bg-slate-800/80 rounded-2xl p-3 sm:p-3.5 border border-slate-700">
            <Calculator className="w-5 h-5 sm:w-6 sm:h-6 text-emerald-400 shrink-0 mt-0.5" />
            <div>
              <p className="font-display font-bold text-sm sm:text-base text-white">
                2. Jawab Operasi Hitung Bilangan Bulat
              </p>
              <p className="text-xs sm:text-sm text-slate-300 mt-0.5">
                Sentuh pilihan A, B, C, D (atau tekan 1–4 di keyboard). Jawaban benar mengaktifkan Turbo Boost agar mobil sport semakin cepat!
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3 bg-slate-800/80 rounded-2xl p-3 sm:p-3.5 border border-slate-700">
            <ShieldAlert className="w-5 h-5 sm:w-6 sm:h-6 text-rose-400 shrink-0 mt-0.5" />
            <div>
              <p className="font-display font-bold text-sm sm:text-base text-white">
                3. Hindari Tabrakan dengan Mobil Polisi
              </p>
              <p className="text-xs sm:text-sm text-slate-300 mt-0.5">
                Geser layar ke kiri/kanan pada HP/Tablet/PID, tekan tombol Kiri/Kanan, atau gunakan tombol Panah / A-D untuk berpindah jalur.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3 bg-sky-950/80 rounded-2xl p-3 sm:p-3.5 border border-sky-700">
            <Car className="w-5 h-5 sm:w-6 sm:h-6 text-sky-400 shrink-0 mt-0.5" />
            <div>
              <p className="font-display font-bold text-sm sm:text-base text-sky-200">
                Target Misi STEM: Bertahan 01:30
              </p>
              <p className="text-xs sm:text-sm text-sky-100/90 mt-0.5">
                Jaga kecepatan mobil sport tetap lebih tinggi dari kecepatan polisi agar jarak kejaran aman hingga waktu selesai!
              </p>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            soundEngine.playClick();
            onClose();
          }}
          className="mt-4 sm:mt-5 w-full min-h-[48px] py-3 rounded-xl border-2 border-slate-900 arcade-btn-gold font-display font-black text-base sm:text-lg text-slate-950 cursor-pointer"
        >
          Mengerti, Ayo Mulai!
        </button>
      </div>
    </div>
  );
};

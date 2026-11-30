'use client';

import React from 'react';
import { AlertTriangle, RotateCcw, Trash2, X } from 'lucide-react';
import { useFinance } from '../../lib/store/financeContext';

export function ResetAllDataModal() {
  const { isResetModalOpen, closeResetModal, resetAllData, hardResetCleanData } = useFinance();

  if (!isResetModalOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[var(--scrim)] backdrop-blur-xs">
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Reset Semua Data"
        className="bg-surface border border-line rounded-2xl p-5 max-w-sm w-full space-y-4 shadow-xl animate-in zoom-in-95 duration-150 text-fg"
      >
        <div className="flex items-center justify-between pb-3 border-b border-line">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-elevated border border-line text-fg flex items-center justify-center">
              <AlertTriangle className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
            </div>
            <h3 className="text-sm font-bold text-fg">Reset Semua Data</h3>
          </div>
          <button
            onClick={closeResetModal}
            className="w-9 h-9 rounded-lg text-fg-muted hover:text-fg hover:bg-elevated flex items-center justify-center transition-colors cursor-pointer"
            aria-label="Tutup modal"
          >
            <X className="w-5 h-5" strokeWidth={1.75} aria-hidden="true" />
          </button>
        </div>

        <p className="text-xs text-fg-secondary leading-relaxed">
          Pilih jenis reset yang Anda inginkan. Seluruh transaksi dan saldo yang ada akan diatur ulang sesuai opsi berikut:
        </p>

        <div className="space-y-2.5 pt-1">
          {/* Opsi 1: Bersihkan Total */}
          <button
            onClick={hardResetCleanData}
            className="w-full p-3.5 rounded-xl bg-canvas hover:bg-elevated border border-line-strong text-left transition-colors flex items-start gap-3 cursor-pointer"
          >
            <div className="w-9 h-9 rounded-xl bg-primary text-primary-fg flex items-center justify-center shrink-0 mt-0.5">
              <Trash2 className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
            </div>
            <div>
              <p className="text-xs font-bold text-fg">
                Bersih Total (Mulai dari Nol)
              </p>
              <p className="text-[11px] text-fg-muted mt-0.5 leading-relaxed">
                Hapus semua riwayat transaksi, sisakan 1 dompet Uang Tunai dengan saldo Rp 0.
              </p>
            </div>
          </button>

          {/* Opsi 2: Kembalikan ke Data Contoh Awal */}
          <button
            onClick={resetAllData}
            className="w-full p-3.5 rounded-xl bg-canvas hover:bg-elevated border border-line text-left transition-colors flex items-start gap-3 cursor-pointer"
          >
            <div className="w-9 h-9 rounded-xl bg-elevated border border-line text-fg flex items-center justify-center shrink-0 mt-0.5">
              <RotateCcw className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
            </div>
            <div>
              <p className="text-xs font-bold text-fg">
                Kembalikan ke Data Contoh Awal
              </p>
              <p className="text-[11px] text-fg-muted mt-0.5 leading-relaxed">
                Muat ulang contoh rekening (BCA, DANA, Cash, GoPay) dan contoh transaksi realistis.
              </p>
            </div>
          </button>
        </div>

        <div className="pt-1">
          <button
            onClick={closeResetModal}
            className="w-full min-h-11 rounded-xl bg-elevated text-fg hover:opacity-90 text-xs font-semibold transition-opacity cursor-pointer"
          >
            Batal
          </button>
        </div>
      </div>
    </div>
  );
}

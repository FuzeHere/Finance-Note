'use client';

import React from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Download,
  ExternalLink,
  RefreshCw,
  ShieldAlert,
  Sparkles,
  X,
} from 'lucide-react';
import { useAppUpdate } from '../../lib/updater/appUpdateContext';
import { formatBytes } from '../../lib/version';

export function AppUpdateModal() {
  const {
    status,
    installedVersion,
    updateInfo,
    downloadProgress,
    errorMessage,
    isModalOpen,
    triggerUpdate,
    openPermissionSettings,
    installPendingApk,
    dismissModal,
  } = useAppUpdate();

  if (!isModalOpen || !updateInfo) return null;

  const isDownloading = status === 'downloading';
  const isPermissionRequired = status === 'permission_required';
  const isInstallerLaunched = status === 'installer_launched';
  const isError = status === 'error';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 max-w-sm w-full space-y-4 shadow-2xl animate-in zoom-in-95 duration-150 text-slate-100">
        {/* Header */}
        <div className="flex items-center justify-between pb-2 border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-2xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white">Pembaruan Tersedia</h3>
              <p className="text-[11px] text-slate-400">DompetKu Android</p>
            </div>
          </div>

          {!isDownloading && (
            <button
              onClick={dismissModal}
              className="text-slate-400 hover:text-white p-1 rounded-lg transition-colors cursor-pointer"
              aria-label="Tutup pop-up pembaruan"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Version Comparison */}
        <div className="bg-slate-800/70 border border-slate-700/60 rounded-2xl p-3 flex items-center justify-between gap-2">
          <div>
            <p className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold">Versi Terpasang</p>
            <p className="text-xs font-bold text-slate-200 mt-0.5">v{installedVersion}</p>
          </div>
          <ArrowRight className="w-4 h-4 text-emerald-400 shrink-0" />
          <div className="text-right">
            <p className="text-[10px] uppercase tracking-wider text-emerald-400 font-semibold">Versi Terbaru</p>
            <p className="text-xs font-extrabold text-emerald-300 mt-0.5">
              {updateInfo.latestTag || `v${updateInfo.latestVersion}`}
            </p>
          </div>
        </div>

        {/* File Info & Release Notes */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-[11px] text-slate-400">
            <span className="font-semibold text-slate-300">Catatan Rilis</span>
            {updateInfo.apkSize > 0 && (
              <span className="px-2 py-0.5 rounded-full bg-slate-800 border border-slate-700 text-[10px] text-slate-300">
                {formatBytes(updateInfo.apkSize)}
              </span>
            )}
          </div>
          <div className="max-h-36 overflow-y-auto bg-slate-950/60 border border-slate-800 rounded-2xl p-3 text-[11px] text-slate-300 whitespace-pre-line leading-relaxed">
            {updateInfo.releaseNotes}
          </div>
        </div>

        {/* Download Progress */}
        {isDownloading && (
          <div className="space-y-2 bg-slate-800/60 border border-slate-700/60 rounded-2xl p-3">
            <div className="flex items-center justify-between text-[11px]">
              <span className="text-sky-300 font-semibold flex items-center gap-1.5">
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                Mengunduh APK...
              </span>
              <span className="font-bold text-white">
                {downloadProgress.totalBytes > 0
                  ? `${downloadProgress.progress}%`
                  : formatBytes(downloadProgress.downloadedBytes)}
              </span>
            </div>
            <div className="w-full h-2 bg-slate-950 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 transition-all duration-200"
                style={{
                  width: `${downloadProgress.totalBytes > 0 ? Math.max(4, downloadProgress.progress) : 45}%`,
                }}
              />
            </div>
            {downloadProgress.totalBytes > 0 && (
              <p className="text-[10px] text-slate-400 text-right">
                {formatBytes(downloadProgress.downloadedBytes)} / {formatBytes(downloadProgress.totalBytes)}
              </p>
            )}
          </div>
        )}

        {/* Permission Required State */}
        {isPermissionRequired && (
          <div className="bg-amber-500/10 border border-amber-500/30 rounded-2xl p-3 space-y-2">
            <div className="flex items-start gap-2">
              <ShieldAlert className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <div className="text-[11px] text-amber-200 leading-relaxed">
                Izinkan <strong>DompetKu</strong> untuk memasang aplikasi dari sumber tidak dikenal, lalu pasang update.
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2 pt-1">
              <button
                onClick={openPermissionSettings}
                className="py-2 px-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-[11px] transition-colors cursor-pointer"
              >
                Buka Pengaturan
              </button>
              <button
                onClick={installPendingApk}
                className="py-2 px-2.5 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-500/40 text-emerald-300 font-bold text-[11px] transition-colors cursor-pointer"
              >
                Pasang Sekarang
              </button>
            </div>
          </div>
        )}

        {/* Installer Launched */}
        {isInstallerLaunched && (
          <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-2xl p-3 flex items-center gap-2 text-[11px] text-emerald-300">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>Installer Android dibuka. Konfirmasi pemasangan untuk menyelesaikan pembaruan.</span>
          </div>
        )}

        {/* Error & Browser Fallback */}
        {isError && (
          <div className="bg-rose-500/10 border border-rose-500/30 rounded-2xl p-3 space-y-2">
            <p className="text-[11px] text-rose-300 leading-relaxed">
              {errorMessage || 'Gagal mengunduh pembaruan secara langsung.'}
            </p>
            {updateInfo.apkUrl && (
              <a
                href={updateInfo.apkUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-sky-300 hover:text-sky-200"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>Unduh manual lewat browser</span>
              </a>
            )}
          </div>
        )}

        {/* Action Buttons */}
        {!isDownloading && !isPermissionRequired && (
          <div className="flex gap-2 pt-1">
            <button
              onClick={dismissModal}
              className="flex-1 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold transition-colors cursor-pointer"
            >
              Nanti Saja
            </button>
            <button
              onClick={isInstallerLaunched ? installPendingApk : triggerUpdate}
              className="flex-[1.4] py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs shadow-md shadow-emerald-500/20 transition-all cursor-pointer flex items-center justify-center gap-1.5"
            >
              <Download className="w-4 h-4" />
              <span>{isInstallerLaunched ? 'Buka Installer Lagi' : isError ? 'Coba Lagi' : 'Update Sekarang'}</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

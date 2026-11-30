'use client';

import React from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Download,
  ExternalLink,
  RefreshCw,
  ShieldAlert,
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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[var(--scrim)] backdrop-blur-xs">
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Pembaruan Aplikasi Tersedia"
        className="bg-surface border border-line rounded-2xl p-5 max-w-sm w-full space-y-4 shadow-xl animate-in zoom-in-95 duration-150 text-fg"
      >
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-line">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-primary text-primary-fg flex items-center justify-center shrink-0">
              <Download className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-fg">Pembaruan Tersedia</h3>
              <p className="text-[11px] text-fg-muted">DompetKu Android</p>
            </div>
          </div>

          {!isDownloading && (
            <button
              onClick={dismissModal}
              className="w-9 h-9 rounded-lg text-fg-muted hover:text-fg hover:bg-elevated flex items-center justify-center transition-colors cursor-pointer"
              aria-label="Tutup pop-up pembaruan"
            >
              <X className="w-5 h-5" strokeWidth={1.75} aria-hidden="true" />
            </button>
          )}
        </div>

        {/* Version Comparison */}
        <div className="bg-canvas border border-line rounded-xl p-3.5 flex items-center justify-between gap-2">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-wider text-fg-muted font-semibold">
              Versi Terpasang
            </p>
            <p className="font-mono text-xs font-bold text-fg-secondary mt-0.5 tabular-nums">
              v{installedVersion}
            </p>
          </div>
          <ArrowRight className="w-4 h-4 text-fg-muted shrink-0" strokeWidth={1.75} aria-hidden="true" />
          <div className="text-right">
            <p className="font-mono text-[10px] uppercase tracking-wider text-fg-muted font-semibold">
              Versi Terbaru
            </p>
            <p className="font-mono text-xs font-bold text-fg mt-0.5 tabular-nums">
              {updateInfo.latestTag || `v${updateInfo.latestVersion}`}
            </p>
          </div>
        </div>

        {/* File Info & Release Notes */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-[11px] text-fg-muted">
            <span className="font-semibold text-fg-secondary">Catatan Rilis</span>
            {updateInfo.apkSize > 0 && (
              <span className="font-mono px-2 py-0.5 rounded-md bg-elevated border border-line text-[10px] text-fg-secondary tabular-nums">
                {formatBytes(updateInfo.apkSize)}
              </span>
            )}
          </div>
          <div className="max-h-36 overflow-y-auto bg-canvas border border-line rounded-xl p-3 text-xs text-fg-secondary whitespace-pre-line leading-relaxed">
            {updateInfo.releaseNotes}
          </div>
        </div>

        {/* Download Progress */}
        {isDownloading && (
          <div className="space-y-2 bg-canvas border border-line rounded-xl p-3.5">
            <div className="flex items-center justify-between text-xs">
              <span className="text-fg font-semibold flex items-center gap-1.5">
                <RefreshCw className="w-3.5 h-3.5 animate-spin" strokeWidth={1.75} aria-hidden="true" />
                Mengunduh APK...
              </span>
              <span className="font-mono font-bold text-fg tabular-nums">
                {downloadProgress.totalBytes > 0
                  ? `${downloadProgress.progress}%`
                  : formatBytes(downloadProgress.downloadedBytes)}
              </span>
            </div>
            <div className="w-full h-2 bg-elevated rounded-full overflow-hidden">
              <div
                className="h-full bg-primary transition-all duration-200"
                style={{
                  width: `${downloadProgress.totalBytes > 0 ? Math.max(4, downloadProgress.progress) : 45}%`,
                }}
              />
            </div>
            {downloadProgress.totalBytes > 0 && (
              <p className="font-mono text-[10px] text-fg-muted text-right tabular-nums">
                {formatBytes(downloadProgress.downloadedBytes)} / {formatBytes(downloadProgress.totalBytes)}
              </p>
            )}
          </div>
        )}

        {/* Permission Required State */}
        {isPermissionRequired && (
          <div className="bg-canvas border border-line-strong rounded-xl p-3.5 space-y-2.5">
            <div className="flex items-start gap-2">
              <ShieldAlert className="w-4 h-4 text-fg shrink-0 mt-0.5" strokeWidth={1.75} aria-hidden="true" />
              <div className="text-xs text-fg-secondary leading-relaxed">
                Izinkan <strong>DompetKu</strong> untuk memasang aplikasi dari sumber tidak dikenal, lalu pasang update.
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2 pt-1">
              <button
                onClick={openPermissionSettings}
                className="min-h-10 px-2.5 rounded-xl bg-primary hover:bg-primary-hover text-primary-fg font-semibold text-xs transition-colors cursor-pointer"
              >
                Buka Pengaturan
              </button>
              <button
                onClick={installPendingApk}
                className="min-h-10 px-2.5 rounded-xl bg-elevated hover:border-line-strong border border-line text-fg font-semibold text-xs transition-colors cursor-pointer"
              >
                Pasang Sekarang
              </button>
            </div>
          </div>
        )}

        {/* Installer Launched */}
        {isInstallerLaunched && (
          <div className="bg-canvas border border-line rounded-xl p-3 flex items-center gap-2 text-xs text-fg">
            <CheckCircle2 className="w-4 h-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
            <span>Installer Android dibuka. Konfirmasi pemasangan untuk menyelesaikan pembaruan.</span>
          </div>
        )}

        {/* Error & Browser Fallback */}
        {isError && (
          <div className="bg-canvas border border-line-strong rounded-xl p-3 space-y-2">
            <p className="text-xs text-fg-secondary leading-relaxed">
              {errorMessage || 'Gagal mengunduh pembaruan secara langsung.'}
            </p>
            {updateInfo.apkUrl && (
              <a
                href={updateInfo.apkUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-fg underline underline-offset-4"
              >
                <ExternalLink className="w-3.5 h-3.5" strokeWidth={1.75} aria-hidden="true" />
                <span>Unduh manual lewat browser</span>
              </a>
            )}
          </div>
        )}

        {/* Action Buttons */}
        {!isDownloading && !isPermissionRequired && (
          <div className="flex gap-2.5 pt-1">
            <button
              onClick={dismissModal}
              className="flex-1 min-h-11 rounded-xl bg-elevated hover:opacity-90 text-fg text-xs font-semibold transition-opacity cursor-pointer"
            >
              Nanti Saja
            </button>
            <button
              onClick={isInstallerLaunched ? installPendingApk : triggerUpdate}
              className="flex-[1.4] min-h-11 rounded-xl bg-primary hover:bg-primary-hover text-primary-fg font-semibold text-xs transition-colors cursor-pointer flex items-center justify-center gap-1.5"
            >
              <Download className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
              <span>{isInstallerLaunched ? 'Buka Installer Lagi' : isError ? 'Coba Lagi' : 'Update Sekarang'}</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { User, Mail, LogIn, LogOut, Check, X, Shield, Plus, Cloud, CloudCheck, RefreshCw, AlertCircle, Download } from 'lucide-react';
import { useFinance } from '../../lib/store/financeContext';
import { useAppUpdate } from '../../lib/updater/appUpdateContext';

export function ProfileModal() {
  const {
    currentUser,
    profiles,
    loginOrCreateProfile,
    switchProfile,
    logoutToGuest,
    isProfileModalOpen,
    closeProfileModal,
    cloudSyncStatus,
    cloudSyncMessage,
    lastSyncedAt,
    isCloudActive,
    hasPendingSync,
    serverUrl,
    setServerUrl,
    testServerConnection,
    syncToCloud,
    logoutFromCloud,
  } = useFinance();

  const {
    installedVersion,
    status: updateStatus,
    errorMessage: updateError,
    checkManual,
  } = useAppUpdate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [isCreatingNew, setIsCreatingNew] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [serverInput, setServerInput] = useState(serverUrl);
  const [serverTestResult, setServerTestResult] = useState<{ ok: boolean; message: string } | null>(null);
  const [isTestingServer, setIsTestingServer] = useState(false);

  if (!isProfileModalOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    loginOrCreateProfile(name.trim(), email.trim() || undefined);
    setName('');
    setEmail('');
    setIsCreatingNew(false);
  };

  const handleManualSync = async () => {
    setIsSyncing(true);
    await syncToCloud();
    setTimeout(() => setIsSyncing(false), 600);
  };

  const formatSyncTime = (isoString: string | null) => {
    if (!isoString) return 'Belum tersinkron';
    try {
      const date = new Date(isoString);
      return date.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
    } catch {
      return 'Baru saja';
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[var(--scrim)] backdrop-blur-xs">
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Akun dan Cloud Sync"
        className="bg-surface border border-line rounded-2xl p-5 max-w-sm w-full max-h-[90vh] overflow-y-auto space-y-4 shadow-xl animate-in zoom-in-95 duration-150 text-fg"
      >
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-line">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-elevated border border-line text-fg flex items-center justify-center">
              {isCloudActive ? (
                <Cloud className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
              ) : (
                <User className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
              )}
            </div>
            <div>
              <h3 className="text-sm font-bold text-fg">Akun &amp; Cloud Sync</h3>
              <p className="text-[11px] text-fg-muted">
                {isCloudActive ? 'Akun DompetKu (Cloud Aktif)' : currentUser.isGuest ? 'Mode Tamu (Offline)' : 'Akun Lokal'}
              </p>
            </div>
          </div>
          <button
            onClick={closeProfileModal}
            className="w-9 h-9 rounded-lg text-fg-muted hover:text-fg hover:bg-elevated flex items-center justify-center transition-colors cursor-pointer"
            aria-label="Tutup modal"
          >
            <X className="w-5 h-5" strokeWidth={1.75} aria-hidden="true" />
          </button>
        </div>

        {/* Profil Aktif Saat Ini */}
        <div className="bg-canvas p-3.5 rounded-xl border border-line space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-3 min-w-0">
              {currentUser.avatar ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={currentUser.avatar}
                  alt={currentUser.name}
                  className="w-10 h-10 rounded-full border border-line object-cover shrink-0"
                />
              ) : (
                <div className="w-10 h-10 rounded-full bg-primary text-primary-fg font-bold text-sm flex items-center justify-center shrink-0">
                  {currentUser.name ? currentUser.name.charAt(0).toUpperCase() : 'G'}
                </div>
              )}
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <p className="text-xs font-semibold text-fg truncate">{currentUser.name}</p>
                  {isCloudActive && (
                    <span className="px-1.5 py-0.5 rounded-md text-[10px] font-semibold bg-elevated text-fg border border-line flex items-center gap-1 shrink-0">
                      <CloudCheck className="w-3 h-3" strokeWidth={1.75} aria-hidden="true" />
                      Cloud
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-fg-muted truncate">
                  {currentUser.email || (currentUser.isGuest ? 'Hanya tersimpan di browser ini' : 'Penyimpanan lokal')}
                </p>
              </div>
            </div>

            {!currentUser.isGuest && (
              <button
                onClick={isCloudActive ? logoutFromCloud : logoutToGuest}
                className="w-9 h-9 rounded-lg text-fg-muted hover:text-fg hover:bg-elevated flex items-center justify-center transition-colors shrink-0 cursor-pointer"
                title="Keluar ke Mode Tamu"
                aria-label="Keluar ke Mode Tamu"
              >
                <LogOut className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
              </button>
            )}
          </div>

          {/* Cloud Sync Status */}
          {isCloudActive && (
            <div className="pt-2.5 border-t border-line flex items-center justify-between gap-2 text-[11px]">
              <div className="flex items-center gap-1.5 text-fg-secondary min-w-0">
                {cloudSyncStatus === 'syncing' ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin shrink-0" strokeWidth={1.75} aria-hidden="true" />
                    <span className="truncate">Menyinkronkan data...</span>
                  </>
                ) : cloudSyncStatus === 'offline' || hasPendingSync ? (
                  <>
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                    <span className="truncate">Menunggu internet untuk upload</span>
                  </>
                ) : cloudSyncStatus === 'error' ? (
                  <>
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                    <span className="truncate">{cloudSyncMessage || 'Gagal sinkron'}</span>
                  </>
                ) : (
                  <>
                    <CloudCheck className="w-3.5 h-3.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                    <span className="truncate tabular-nums">Tersinkron: {formatSyncTime(lastSyncedAt)}</span>
                  </>
                )}
              </div>

              <button
                onClick={handleManualSync}
                disabled={isSyncing || cloudSyncStatus === 'syncing'}
                className="flex items-center gap-1 min-h-8 px-2.5 rounded-lg bg-elevated hover:border-line-strong border border-line text-fg text-[11px] font-semibold transition-colors cursor-pointer disabled:opacity-50 shrink-0"
              >
                <RefreshCw className={`w-3 h-3 ${isSyncing ? 'animate-spin' : ''}`} strokeWidth={1.75} aria-hidden="true" />
                <span>Sync</span>
              </button>
            </div>
          )}
        </div>

        {/* Section: Akun DompetKu */}
        {!isCloudActive && (
          <div className="space-y-2.5 p-3.5 bg-canvas border border-line rounded-xl">
            <span className="text-xs font-semibold text-fg block">Masuk ke akun DompetKu</span>
            <p className="text-[11px] text-fg-secondary leading-relaxed">
              Buat akun dengan email dan kata sandi untuk menyimpan data di cloud dan mengaksesnya dari perangkat lain.
            </p>
            <div className="grid grid-cols-2 gap-2">
              <Link
                href="/login"
                onClick={closeProfileModal}
                className="min-h-10 rounded-xl bg-primary hover:bg-primary-hover text-primary-fg flex items-center justify-center text-xs font-semibold transition-colors"
              >
                Masuk
              </Link>
              <Link
                href="/register"
                onClick={closeProfileModal}
                className="min-h-10 rounded-xl border border-line bg-surface hover:bg-elevated text-fg flex items-center justify-center text-xs font-semibold transition-colors"
              >
                Daftar
              </Link>
            </div>
          </div>
        )}

        {/* Konfigurasi URL Server VPS */}
        <div className="space-y-1.5 pt-2 border-t border-line">
          <label className="text-[11px] font-semibold text-fg-muted block">
            URL Server VPS (Opsional untuk APK)
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              value={serverInput}
              onChange={(e) => {
                setServerInput(e.target.value);
                setServerTestResult(null);
              }}
              placeholder="http://192.168.1.10:3100"
              className="flex-1 min-h-10 bg-canvas border border-line rounded-xl px-3 py-1.5 text-xs text-fg placeholder:text-fg-muted focus:outline-none focus:border-line-strong"
            />
            <button
              type="button"
              disabled={isTestingServer}
              onClick={async () => {
                setServerUrl(serverInput);
                setIsTestingServer(true);
                const result = await testServerConnection(serverInput);
                setServerTestResult(result);
                setIsTestingServer(false);
              }}
              className="min-h-10 px-3 rounded-xl bg-elevated hover:border-line-strong border border-line text-xs font-semibold text-fg cursor-pointer disabled:opacity-50 shrink-0"
            >
              {isTestingServer ? 'Tes...' : 'Simpan & Tes'}
            </button>
          </div>
          {serverTestResult && (
            <p className={`text-[11px] ${serverTestResult.ok ? 'text-fg font-medium' : 'text-fg-secondary'}`}>
              {serverTestResult.message}
            </p>
          )}
        </div>

        {/* Daftar Profil Lokal yang Tersimpan */}
        {profiles.length > 1 && !isCreatingNew && (
          <div>
            <label className="font-mono text-[10px] font-semibold text-fg-muted uppercase tracking-wider block mb-2">
              Akun Lokal Lainnya
            </label>
            <div className="space-y-1.5 max-h-28 overflow-y-auto no-scrollbar">
              {profiles.map((p) => {
                const isActive = p.id === currentUser.id;
                return (
                  <button
                    key={p.id}
                    onClick={() => switchProfile(p.id)}
                    className={`w-full min-h-10 flex items-center justify-between p-2.5 rounded-xl border text-left transition-colors cursor-pointer ${
                      isActive
                        ? 'border-primary bg-primary text-primary-fg'
                        : 'border-line bg-canvas text-fg hover:bg-elevated'
                    }`}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <div
                        className={`w-6 h-6 rounded-full text-xs flex items-center justify-center font-bold ${
                          isActive ? 'bg-primary-fg text-primary' : 'bg-elevated text-fg'
                        }`}
                      >
                        {p.name.charAt(0).toUpperCase()}
                      </div>
                      <span className="text-xs font-semibold truncate">{p.name}</span>
                    </div>
                    {isActive && <Check className="w-4 h-4 shrink-0" strokeWidth={2.25} aria-hidden="true" />}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Form Buat Profil Lokal Manual */}
        {isCreatingNew ? (
          <form onSubmit={handleSubmit} className="space-y-3 pt-2 border-t border-line">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-fg">Buat Profil Lokal Baru</span>
              <button
                type="button"
                onClick={() => setIsCreatingNew(false)}
                className="text-[11px] font-medium text-fg-muted hover:text-fg cursor-pointer"
              >
                Batal
              </button>
            </div>

            <div>
              <label className="text-[11px] font-medium text-fg-muted block mb-1">
                Nama Lengkap / Panggilan
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-fg-muted absolute left-3 top-1/2 -translate-y-1/2" strokeWidth={1.75} aria-hidden="true" />
                <input
                  type="text"
                  placeholder="Cth: Budi Santoso"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full min-h-10 bg-canvas border border-line rounded-xl pl-9 pr-3 py-2 text-xs text-fg placeholder:text-fg-muted focus:outline-none focus:border-line-strong"
                  required
                />
              </div>
            </div>

            <div>
              <label className="text-[11px] font-medium text-fg-muted block mb-1">
                Email (Opsional)
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-fg-muted absolute left-3 top-1/2 -translate-y-1/2" strokeWidth={1.75} aria-hidden="true" />
                <input
                  type="email"
                  placeholder="budi@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full min-h-10 bg-canvas border border-line rounded-xl pl-9 pr-3 py-2 text-xs text-fg placeholder:text-fg-muted focus:outline-none focus:border-line-strong"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full min-h-11 rounded-xl bg-primary hover:bg-primary-hover text-primary-fg font-semibold text-xs transition-colors cursor-pointer flex items-center justify-center gap-1.5"
            >
              <LogIn className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
              <span>Simpan Profil Lokal</span>
            </button>
          </form>
        ) : (
          !isCloudActive && (
            <button
              type="button"
              onClick={() => setIsCreatingNew(true)}
              className="w-full min-h-10 rounded-xl bg-canvas hover:bg-elevated text-fg-secondary hover:text-fg text-xs font-semibold border border-line transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
              <span>Gunakan Profil Lokal Offline</span>
            </button>
          )
        )}

        {/* Versi Aplikasi & Pembaruan */}
        <div className="pt-3 border-t border-line space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="text-xs font-semibold text-fg">
                DompetKu <span className="font-mono text-fg-secondary">v{installedVersion}</span>
              </p>
              <p className="text-[11px] text-fg-muted truncate">
                {updateStatus === 'up_to_date'
                  ? `Sudah versi terbaru (v${installedVersion})`
                  : updateStatus === 'error'
                  ? updateError || 'Gagal memeriksa pembaruan'
                  : 'Pembaruan otomatis via GitHub Releases'}
              </p>
            </div>
            <button
              type="button"
              disabled={updateStatus === 'checking'}
              onClick={async () => {
                const res = await checkManual();
                if (res?.hasUpdate) {
                  closeProfileModal();
                }
              }}
              className="min-h-10 px-3 rounded-xl bg-elevated hover:border-line-strong border border-line text-xs font-semibold text-fg flex items-center gap-1.5 cursor-pointer disabled:opacity-50 shrink-0"
            >
              {updateStatus === 'checking' ? (
                <RefreshCw className="w-3.5 h-3.5 animate-spin" strokeWidth={1.75} aria-hidden="true" />
              ) : (
                <Download className="w-3.5 h-3.5" strokeWidth={1.75} aria-hidden="true" />
              )}
              <span>{updateStatus === 'checking' ? 'Mengecek...' : 'Cek Pembaruan'}</span>
            </button>
          </div>
        </div>

        {/* Footer Security Note */}
        <div className="pt-2 border-t border-line flex items-center gap-2 text-[11px] text-fg-muted">
          <Shield className="w-4 h-4 text-fg-secondary shrink-0" strokeWidth={1.75} aria-hidden="true" />
          <span>
            {isCloudActive
              ? 'Tersimpan aman di server database cloud Anda.'
              : 'Data tersimpan lokal di browser. Masuk ke akun DompetKu untuk backup cloud.'}
          </span>
        </div>
      </div>
    </div>
  );
}

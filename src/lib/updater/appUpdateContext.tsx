'use client';

import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import type { PluginListenerHandle } from '@capacitor/core';
import { APP_VERSION } from '../version';
import {
  AppUpdater,
  DownloadProgressEvent,
  UpdateCheckResult,
  checkForAppUpdate,
  dismissUpdateForSession,
  getInstalledAppInfo,
  isAndroidNative,
  startInAppUpdate,
} from './appUpdater';

export type UpdateStatus =
  | 'idle'
  | 'checking'
  | 'available'
  | 'up_to_date'
  | 'downloading'
  | 'permission_required'
  | 'installer_launched'
  | 'error';

interface AppUpdateContextValue {
  status: UpdateStatus;
  installedVersion: string;
  updateInfo: UpdateCheckResult | null;
  downloadProgress: DownloadProgressEvent;
  errorMessage: string | null;
  isModalOpen: boolean;
  isNativeAndroid: boolean;
  checkManual: () => Promise<UpdateCheckResult | null>;
  triggerUpdate: () => Promise<void>;
  openPermissionSettings: () => Promise<void>;
  installPendingApk: () => Promise<void>;
  dismissModal: () => void;
}

const AppUpdateContext = createContext<AppUpdateContextValue | undefined>(undefined);

const INITIAL_PROGRESS: DownloadProgressEvent = {
  progress: 0,
  downloadedBytes: 0,
  totalBytes: -1,
  status: 'downloading',
};

export function AppUpdateProvider({ children }: { children: React.ReactNode }) {
  const [status, setStatus] = useState<UpdateStatus>('idle');
  const [installedVersion, setInstalledVersion] = useState<string>(APP_VERSION);
  const [updateInfo, setUpdateInfo] = useState<UpdateCheckResult | null>(null);
  const [downloadProgress, setDownloadProgress] = useState<DownloadProgressEvent>(INITIAL_PROGRESS);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isNativeAndroid] = useState<boolean>(() => isAndroidNative());

  const hasAutoCheckedRef = useRef(false);

  const runCheck = useCallback(async (ignoreDismissed: boolean): Promise<UpdateCheckResult | null> => {
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      if (ignoreDismissed) {
        setStatus('error');
        setErrorMessage('Tidak ada koneksi internet untuk memeriksa pembaruan.');
      }
      return null;
    }

    setStatus('checking');
    setErrorMessage(null);

    try {
      const result = await checkForAppUpdate({ ignoreDismissed });
      setInstalledVersion(result.currentVersion);
      setUpdateInfo(result);

      if (result.hasUpdate) {
        setStatus('available');
        setIsModalOpen(true);
      } else {
        setStatus('up_to_date');
      }
      return result;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Gagal memeriksa pembaruan aplikasi.';
      if (ignoreDismissed) {
        setStatus('error');
        setErrorMessage(message);
      } else {
        setStatus('idle');
      }
      return null;
    }
  }, []);

  useEffect(() => {
    const androidNative = isAndroidNative();

    getInstalledAppInfo().then((info) => {
      if (info.versionName) {
        setInstalledVersion(info.versionName);
      }
    });

    if (!androidNative) return;

    const timer = setTimeout(() => {
      if (typeof navigator !== 'undefined' && navigator.onLine && !hasAutoCheckedRef.current) {
        hasAutoCheckedRef.current = true;
        runCheck(false);
      }
    }, 900);

    const handleOnline = () => {
      if ((typeof navigator === 'undefined' || navigator.onLine) && !hasAutoCheckedRef.current) {
        hasAutoCheckedRef.current = true;
        runCheck(false);
      }
    };

    window.addEventListener('online', handleOnline);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('online', handleOnline);
    };
  }, [runCheck]);

  useEffect(() => {
    if (!isAndroidNative()) return;

    let progressHandle: PluginListenerHandle | null = null;
    let permHandle: PluginListenerHandle | null = null;

    AppUpdater.addListener('downloadProgress', (event) => {
      setDownloadProgress(event);
    })
      .then((handle) => {
        progressHandle = handle;
      })
      .catch(() => {});

    AppUpdater.addListener('installPermissionGranted', () => {
      setStatus('installer_launched');
      setErrorMessage(null);
    })
      .then((handle) => {
        permHandle = handle;
      })
      .catch(() => {});

    return () => {
      progressHandle?.remove();
      permHandle?.remove();
    };
  }, []);

  const checkManual = useCallback(async () => {
    return runCheck(true);
  }, [runCheck]);

  const triggerUpdate = useCallback(async () => {
    if (!updateInfo?.apkUrl) {
      setStatus('error');
      setErrorMessage('Tautan unduhan APK tidak ditemukan pada rilis ini.');
      return;
    }

    setStatus('downloading');
    setErrorMessage(null);
    setDownloadProgress(INITIAL_PROGRESS);

    try {
      const outcome = await startInAppUpdate(updateInfo.apkUrl);
      if (outcome === 'permission_required') {
        setStatus('permission_required');
      } else {
        setStatus('installer_launched');
      }
    } catch (err) {
      setStatus('error');
      setErrorMessage(err instanceof Error ? err.message : 'Gagal mengunduh pembaruan.');
    }
  }, [updateInfo]);

  const openPermissionSettings = useCallback(async () => {
    try {
      await AppUpdater.openInstallPermissionSettings();
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Gagal membuka pengaturan izin aplikasi.');
    }
  }, []);

  const installPendingApk = useCallback(async () => {
    try {
      const res = await AppUpdater.installDownloadedApk();
      if (res.status === 'permission_required') {
        setStatus('permission_required');
      } else {
        setStatus('installer_launched');
      }
    } catch (err) {
      setStatus('error');
      setErrorMessage(err instanceof Error ? err.message : 'Gagal membuka installer APK.');
    }
  }, []);

  const dismissModal = useCallback(() => {
    if (status === 'downloading') return;
    if (updateInfo?.latestVersion) {
      dismissUpdateForSession(updateInfo.latestVersion);
    }
    setIsModalOpen(false);
  }, [status, updateInfo]);

  return (
    <AppUpdateContext.Provider
      value={{
        status,
        installedVersion,
        updateInfo,
        downloadProgress,
        errorMessage,
        isModalOpen,
        isNativeAndroid,
        checkManual,
        triggerUpdate,
        openPermissionSettings,
        installPendingApk,
        dismissModal,
      }}
    >
      {children}
    </AppUpdateContext.Provider>
  );
}

export function useAppUpdate() {
  const ctx = useContext(AppUpdateContext);
  if (!ctx) {
    throw new Error('useAppUpdate must be used within AppUpdateProvider');
  }
  return ctx;
}

'use client';

import { Capacitor, registerPlugin, type PluginListenerHandle } from '@capacitor/core';
import {
  APP_VERSION,
  GITHUB_REPO,
  GitHubReleaseInfo,
  compareSemver,
  extractReleaseApkAsset,
  formatSemver,
  isNewerVersion,
  parseSemver,
} from '../version';

export interface InstalledAppInfo {
  versionName: string;
  versionCode: number;
  packageName: string;
  canInstallPackages: boolean;
}

export interface DownloadProgressEvent {
  progress: number;
  downloadedBytes: number;
  totalBytes: number;
  status: 'downloading' | 'ready' | 'error';
}

export interface AppUpdaterPlugin {
  getAppInfo(): Promise<InstalledAppInfo>;
  canInstallPackages(): Promise<{ granted: boolean }>;
  openInstallPermissionSettings(): Promise<{ opened: boolean }>;
  downloadAndInstall(options: { url: string }): Promise<{
    status: 'installer_launched' | 'permission_required';
    filePath?: string;
  }>;
  installDownloadedApk(): Promise<{
    status: 'installer_launched' | 'permission_required';
  }>;
  addListener(
    eventName: 'downloadProgress',
    listenerFunc: (event: DownloadProgressEvent) => void
  ): Promise<PluginListenerHandle>;
  addListener(
    eventName: 'installPermissionGranted',
    listenerFunc: (event: { granted: boolean }) => void
  ): Promise<PluginListenerHandle>;
}

export const AppUpdater = registerPlugin<AppUpdaterPlugin>('AppUpdater');

const DISMISSED_UPDATE_KEY = 'pk_dismissed_update_version_v1';

export interface UpdateCheckResult {
  hasUpdate: boolean;
  currentVersion: string;
  latestVersion: string | null;
  latestTag: string | null;
  releaseName: string | null;
  releaseNotes: string;
  apkUrl: string | null;
  apkName: string | null;
  apkSize: number;
  htmlUrl: string | null;
  publishedAt: string | null;
}

export function isAndroidNative(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return Capacitor.isNativePlatform() && Capacitor.getPlatform() === 'android';
  } catch {
    return false;
  }
}

export async function getInstalledAppInfo(): Promise<InstalledAppInfo> {
  if (isAndroidNative()) {
    try {
      const info = await AppUpdater.getAppInfo();
      if (info && info.versionName) {
        return info;
      }
    } catch {
      // Fallback to build-time version if native plugin is unavailable
    }
  }
  return {
    versionName: APP_VERSION,
    versionCode: 0,
    packageName: 'com.financenote.dompetku',
    canInstallPackages: true,
  };
}

export function getDismissedUpdateVersion(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    return sessionStorage.getItem(DISMISSED_UPDATE_KEY);
  } catch {
    return null;
  }
}

export function dismissUpdateForSession(version: string): void {
  if (typeof window === 'undefined') return;
  try {
    sessionStorage.setItem(DISMISSED_UPDATE_KEY, version);
  } catch {
    // ignore
  }
}

async function fetchLatestSemverRelease(repo: string): Promise<GitHubReleaseInfo | null> {
  const headers = {
    Accept: 'application/vnd.github+json',
  };

  const latestRes = await fetch(`https://api.github.com/repos/${repo}/releases/latest`, {
    headers,
    cache: 'no-store',
  });

  if (latestRes.ok) {
    const latestJson = (await latestRes.json()) as GitHubReleaseInfo;
    if (latestJson && parseSemver(latestJson.tag_name) && extractReleaseApkAsset(latestJson)) {
      return latestJson;
    }
  }

  const listRes = await fetch(`https://api.github.com/repos/${repo}/releases?per_page=10`, {
    headers,
    cache: 'no-store',
  });

  if (!listRes.ok) {
    throw new Error(`Gagal memeriksa pembaruan (HTTP ${listRes.status})`);
  }

  const releases = (await listRes.json()) as GitHubReleaseInfo[];
  const validSemverReleases = releases.filter(
    (rel) => !rel.draft && !rel.prerelease && parseSemver(rel.tag_name) !== null && extractReleaseApkAsset(rel) !== null
  );

  if (validSemverReleases.length === 0) return null;

  validSemverReleases.sort((a, b) => compareSemver(a.tag_name, b.tag_name));
  return validSemverReleases[validSemverReleases.length - 1];
}

export async function checkForAppUpdate(options?: {
  ignoreDismissed?: boolean;
}): Promise<UpdateCheckResult> {
  const appInfo = await getInstalledAppInfo();
  const parsedCurrent = parseSemver(appInfo.versionName);
  const currentVersion = parsedCurrent ? formatSemver(parsedCurrent, false) : APP_VERSION;

  const release = await fetchLatestSemverRelease(GITHUB_REPO);
  if (!release) {
    return {
      hasUpdate: false,
      currentVersion,
      latestVersion: null,
      latestTag: null,
      releaseName: null,
      releaseNotes: '',
      apkUrl: null,
      apkName: null,
      apkSize: 0,
      htmlUrl: null,
      publishedAt: null,
    };
  }

  const parsedLatest = parseSemver(release.tag_name);
  const latestVersion = parsedLatest ? formatSemver(parsedLatest, false) : null;
  const apkAsset = extractReleaseApkAsset(release);

  const newer = latestVersion !== null && apkAsset !== null && isNewerVersion(latestVersion, currentVersion);
  const dismissed = !options?.ignoreDismissed && latestVersion !== null && getDismissedUpdateVersion() === latestVersion;

  return {
    hasUpdate: newer && !dismissed,
    currentVersion,
    latestVersion,
    latestTag: release.tag_name,
    releaseName: release.name || release.tag_name,
    releaseNotes: release.body || 'Pembaruan aplikasi DompetKu tersedia.',
    apkUrl: apkAsset?.browser_download_url || null,
    apkName: apkAsset?.name || null,
    apkSize: apkAsset?.size || 0,
    htmlUrl: release.html_url || null,
    publishedAt: release.published_at || null,
  };
}

export async function startInAppUpdate(apkUrl: string): Promise<'installer_launched' | 'permission_required' | 'browser_fallback'> {
  if (!isAndroidNative()) {
    if (typeof window !== 'undefined') {
      window.open(apkUrl, '_blank', 'noopener,noreferrer');
    }
    return 'browser_fallback';
  }

  try {
    const res = await AppUpdater.downloadAndInstall({ url: apkUrl });
    return res.status;
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    if (msg.toLowerCase().includes('not implemented') || msg.toLowerCase().includes('unimplemented')) {
      window.open(apkUrl, '_blank', 'noopener,noreferrer');
      return 'browser_fallback';
    }
    throw err;
  }
}

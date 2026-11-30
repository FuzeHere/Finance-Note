export const APP_VERSION = process.env.NEXT_PUBLIC_APP_VERSION || '1.0.0';
export const GITHUB_REPO = process.env.NEXT_PUBLIC_GITHUB_REPO || 'FuzeHere/Finance-Note';

export interface SemVer {
  major: number;
  minor: number;
  patch: number;
  prerelease: string[];
  build: string[];
}

export interface GitHubReleaseAsset {
  name: string;
  size: number;
  browser_download_url: string;
  content_type?: string;
}

export interface GitHubReleaseInfo {
  tag_name: string;
  name: string;
  body: string;
  html_url: string;
  published_at: string;
  draft?: boolean;
  prerelease?: boolean;
  assets: GitHubReleaseAsset[];
}

const SEMVER_FULL_RE =
  /^v?(\d+)\.(\d+)\.(\d+)(?:-([0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*))?(?:\+([0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*))?$/;
const SEMVER_SHORT_RE = /^v?(\d+)\.(\d+)$/;

export function parseSemver(input: string): SemVer | null {
  if (typeof input !== 'string') return null;
  const trimmed = input.trim();
  if (!trimmed) return null;

  const fullMatch = SEMVER_FULL_RE.exec(trimmed);
  if (fullMatch) {
    return {
      major: Number(fullMatch[1]),
      minor: Number(fullMatch[2]),
      patch: Number(fullMatch[3]),
      prerelease: fullMatch[4] ? fullMatch[4].split('.') : [],
      build: fullMatch[5] ? fullMatch[5].split('.') : [],
    };
  }

  const shortMatch = SEMVER_SHORT_RE.exec(trimmed);
  if (shortMatch) {
    return {
      major: Number(shortMatch[1]),
      minor: Number(shortMatch[2]),
      patch: 0,
      prerelease: [],
      build: [],
    };
  }

  return null;
}

export function formatSemver(parsed: SemVer, includeV = false): string {
  const core = `${parsed.major}.${parsed.minor}.${parsed.patch}`;
  const pre = parsed.prerelease.length > 0 ? `-${parsed.prerelease.join('.')}` : '';
  return `${includeV ? 'v' : ''}${core}${pre}`;
}

function compareIdentifiers(a: string, b: string): number {
  const aNum = /^\d+$/.test(a);
  const bNum = /^\d+$/.test(b);
  if (aNum && bNum) {
    const diff = Number(a) - Number(b);
    return diff === 0 ? 0 : diff > 0 ? 1 : -1;
  }
  if (aNum && !bNum) return -1;
  if (!aNum && bNum) return 1;
  return a === b ? 0 : a > b ? 1 : -1;
}

export function compareSemver(a: string | SemVer, b: string | SemVer): number {
  const pa = typeof a === 'string' ? parseSemver(a) : a;
  const pb = typeof b === 'string' ? parseSemver(b) : b;
  if (!pa || !pb) {
    throw new Error(`Invalid SemVer comparison: "${String(a)}" vs "${String(b)}"`);
  }

  if (pa.major !== pb.major) return pa.major > pb.major ? 1 : -1;
  if (pa.minor !== pb.minor) return pa.minor > pb.minor ? 1 : -1;
  if (pa.patch !== pb.patch) return pa.patch > pb.patch ? 1 : -1;

  const aHasPre = pa.prerelease.length > 0;
  const bHasPre = pb.prerelease.length > 0;
  if (!aHasPre && !bHasPre) return 0;
  if (!aHasPre && bHasPre) return 1;
  if (aHasPre && !bHasPre) return -1;

  const len = Math.max(pa.prerelease.length, pb.prerelease.length);
  for (let i = 0; i < len; i += 1) {
    if (i >= pa.prerelease.length) return -1;
    if (i >= pb.prerelease.length) return 1;
    const cmp = compareIdentifiers(pa.prerelease[i], pb.prerelease[i]);
    if (cmp !== 0) return cmp;
  }
  return 0;
}

export function isNewerVersion(candidate: string, current: string): boolean {
  const pc = parseSemver(candidate);
  const pCur = parseSemver(current);
  if (!pc || !pCur) return false;
  return compareSemver(pc, pCur) > 0;
}

export function computeAndroidVersionCode(version: string | SemVer): number {
  const parsed = typeof version === 'string' ? parseSemver(version) : version;
  if (!parsed) {
    throw new Error(`Invalid SemVer for versionCode: "${String(version)}"`);
  }
  return parsed.major * 1_000_000 + parsed.minor * 1_000 + parsed.patch;
}

export function extractReleaseApkAsset(release: Pick<GitHubReleaseInfo, 'assets'> | null | undefined): GitHubReleaseAsset | null {
  if (!release || !Array.isArray(release.assets)) return null;
  const apkAssets = release.assets.filter(
    (asset) =>
      typeof asset?.name === 'string' &&
      asset.name.toLowerCase().endsWith('.apk') &&
      typeof asset?.browser_download_url === 'string' &&
      asset.browser_download_url.length > 0
  );
  if (apkAssets.length === 0) return null;

  const releaseNamed = apkAssets.find((a) => !a.name.toLowerCase().includes('debug'));
  return releaseNamed || apkAssets[0];
}

export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB'];
  let idx = 0;
  let value = bytes;
  while (value >= 1024 && idx < units.length - 1) {
    value /= 1024;
    idx += 1;
  }
  return `${value >= 10 || idx === 0 ? value.toFixed(0) : value.toFixed(1)} ${units[idx]}`;
}

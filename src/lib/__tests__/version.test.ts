import { describe, expect, it } from 'vitest';
import { createRequire } from 'node:module';
import {
  compareSemver,
  computeAndroidVersionCode,
  extractReleaseApkAsset,
  formatSemver,
  isNewerVersion,
  parseSemver,
} from '../version';

const require = createRequire(import.meta.url);
const semverUtils = require('../../../scripts/semver-utils.cjs');

describe('Semantic Versioning utilities', () => {
  it('parses standard, v-prefixed, prerelease, and 2-part versions', () => {
    expect(parseSemver('1.2.3')).toEqual({
      major: 1,
      minor: 2,
      patch: 3,
      prerelease: [],
      build: [],
    });
    expect(parseSemver('v2.4.10-beta.1+build42')).toEqual({
      major: 2,
      minor: 4,
      patch: 10,
      prerelease: ['beta', '1'],
      build: ['build42'],
    });
    expect(parseSemver('1.0')).toEqual({
      major: 1,
      minor: 0,
      patch: 0,
      prerelease: [],
      build: [],
    });
    expect(parseSemver('android-latest')).toBeNull();
    expect(parseSemver('')).toBeNull();
  });

  it('compares SemVer versions accurately including prereleases', () => {
    expect(compareSemver('1.0.1', '1.0.0')).toBe(1);
    expect(compareSemver('1.1.0', '1.0.9')).toBe(1);
    expect(compareSemver('2.0.0', '1.99.99')).toBe(1);
    expect(compareSemver('v1.2.3', '1.2.3')).toBe(0);
    expect(compareSemver('1.2.0', '1.2.0-rc.1')).toBe(1);
    expect(compareSemver('1.2.0-beta.2', '1.2.0-beta.1')).toBe(1);

    expect(isNewerVersion('v1.0.1', '1.0.0')).toBe(true);
    expect(isNewerVersion('1.0.0', '1.0.0')).toBe(false);
    expect(isNewerVersion('1.0.0', '1.0.1')).toBe(false);
    expect(isNewerVersion('android-latest', '1.0.0')).toBe(false);
  });

  it('computes strictly monotonic Android versionCode from SemVer', () => {
    const v100 = computeAndroidVersionCode('1.0.0');
    const v101 = computeAndroidVersionCode('1.0.1');
    const v110 = computeAndroidVersionCode('1.1.0');
    const v200 = computeAndroidVersionCode('2.0.0');

    expect(v100).toBe(1_000_000);
    expect(v100).toBeGreaterThan(1);
    expect(v101).toBeGreaterThan(v100);
    expect(v110).toBeGreaterThan(v101);
    expect(v200).toBeGreaterThan(v110);
  });

  it('formats SemVer strings with optional v prefix', () => {
    const parsed = parseSemver('v1.2.3-alpha.1');
    expect(parsed).not.toBeNull();
    expect(formatSemver(parsed!, false)).toBe('1.2.3-alpha.1');
    expect(formatSemver(parsed!, true)).toBe('v1.2.3-alpha.1');
  });

  it('extracts preferred release APK asset from GitHub release', () => {
    const asset = extractReleaseApkAsset({
      assets: [
        { name: 'DompetKu-debug.apk', size: 100, browser_download_url: 'https://example.com/debug.apk' },
        { name: 'DompetKu-v1.1.0.apk', size: 200, browser_download_url: 'https://example.com/release.apk' },
      ],
    });
    expect(asset?.name).toBe('DompetKu-v1.1.0.apk');
    expect(extractReleaseApkAsset({ assets: [] })).toBeNull();
  });

  it('detects Conventional Commit bump types in semver-utils.cjs', () => {
    expect(semverUtils.detectCommitBumpType('fix: resolve sync bug')).toBe('patch');
    expect(semverUtils.detectCommitBumpType('feat(ui): add update modal')).toBe('minor');
    expect(semverUtils.detectCommitBumpType('feat!: drop legacy format')).toBe('major');
    expect(semverUtils.detectCommitBumpType('chore: refactor\n\nBREAKING CHANGE: new schema')).toBe('major');
    expect(semverUtils.bumpSemver('1.2.3', 'minor')).toBe('1.3.0');
  });

  it('extracts version section from CHANGELOG.md format', () => {
    const sampleMd = [
      '# Changelog',
      '',
      '## [1.1.0] - 2026-12-01 — Minor Update',
      '- Tambah fitur ekspor CSV.',
      '',
      '## [1.0.0] - 2026-11-30 — Major Update',
      '- Rilis SemVer dan In-App Update.',
      '',
    ].join('\n');

    expect(semverUtils.extractChangelogSection(sampleMd, '1.1.0')).toBe('- Tambah fitur ekspor CSV.');
    expect(semverUtils.extractChangelogSection(sampleMd, 'v1.0.0')).toBe('- Rilis SemVer dan In-App Update.');
    expect(semverUtils.extractChangelogSection(sampleMd, '9.9.9')).toBeNull();
  });
});

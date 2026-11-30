'use strict';

const SEMVER_FULL_RE =
  /^v?(\d+)\.(\d+)\.(\d+)(?:-([0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*))?(?:\+([0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*))?$/;
const SEMVER_SHORT_RE = /^v?(\d+)\.(\d+)$/;

function parseSemver(input) {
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

function formatSemver(parsed, includeV = false) {
  const core = `${parsed.major}.${parsed.minor}.${parsed.patch}`;
  const pre = parsed.prerelease && parsed.prerelease.length > 0 ? `-${parsed.prerelease.join('.')}` : '';
  return `${includeV ? 'v' : ''}${core}${pre}`;
}

function compareIdentifiers(a, b) {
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

function compareSemver(a, b) {
  const pa = typeof a === 'string' ? parseSemver(a) : a;
  const pb = typeof b === 'string' ? parseSemver(b) : b;
  if (!pa || !pb) {
    throw new Error(`Invalid SemVer comparison: "${String(a)}" vs "${String(b)}"`);
  }

  if (pa.major !== pb.major) return pa.major > pb.major ? 1 : -1;
  if (pa.minor !== pb.minor) return pa.minor > pb.minor ? 1 : -1;
  if (pa.patch !== pb.patch) return pa.patch > pb.patch ? 1 : -1;

  const aHasPre = pa.prerelease && pa.prerelease.length > 0;
  const bHasPre = pb.prerelease && pb.prerelease.length > 0;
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

function isNewerVersion(candidate, current) {
  const pc = parseSemver(candidate);
  const pCur = parseSemver(current);
  if (!pc || !pCur) return false;
  return compareSemver(pc, pCur) > 0;
}

function bumpSemver(version, bumpType) {
  const parsed = parseSemver(version);
  if (!parsed) {
    throw new Error(`Invalid SemVer: "${version}"`);
  }
  if (bumpType === 'major') {
    return formatSemver({ major: parsed.major + 1, minor: 0, patch: 0, prerelease: [] });
  }
  if (bumpType === 'minor') {
    return formatSemver({ major: parsed.major, minor: parsed.minor + 1, patch: 0, prerelease: [] });
  }
  if (bumpType === 'patch') {
    return formatSemver({ major: parsed.major, minor: parsed.minor, patch: parsed.patch + 1, prerelease: [] });
  }
  throw new Error(`Unsupported bumpType: "${bumpType}". Use major, minor, or patch.`);
}

function computeAndroidVersionCode(version) {
  const parsed = typeof version === 'string' ? parseSemver(version) : version;
  if (!parsed) {
    throw new Error(`Invalid SemVer for versionCode: "${String(version)}"`);
  }
  return parsed.major * 1_000_000 + parsed.minor * 1_000 + parsed.patch;
}

function detectCommitBumpType(commitMessages) {
  const text = Array.isArray(commitMessages) ? commitMessages.join('\n') : String(commitMessages || '');
  const lines = text.split(/\r?\n/);

  let bump = 'patch';
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) continue;
    if (
      /^BREAKING[\s-]CHANGE:/i.test(trimmed) ||
      /^[a-z]+(\([^)]+\))?!:/i.test(trimmed)
    ) {
      return 'major';
    }
    if (/^feat(\([^)]+\))?:/i.test(trimmed)) {
      bump = 'minor';
    }
  }
  return bump;
}

function extractChangelogSection(markdown, version) {
  if (typeof markdown !== 'string' || !markdown.trim()) return null;
  const cleanVersion = String(version || '').replace(/^v/i, '').trim();
  if (!cleanVersion) return null;

  const escaped = cleanVersion.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const headingRe = new RegExp(`^##\\s+\\[?v?${escaped}\\]?(?:\\s|$|-)`, 'm');
  const match = headingRe.exec(markdown);
  if (!match) return null;

  const afterHeading = markdown.slice(match.index + match[0].length);
  const firstNewline = afterHeading.indexOf('\n');
  if (firstNewline === -1) return null;

  const rest = afterHeading.slice(firstNewline + 1);
  const nextSectionMatch = /\r?\n(?:##\s+\[?|---\r?\n)/.exec(rest);
  const section = (nextSectionMatch ? rest.slice(0, nextSectionMatch.index) : rest).trim();
  return section || null;
}

module.exports = {
  parseSemver,
  formatSemver,
  compareSemver,
  isNewerVersion,
  bumpSemver,
  computeAndroidVersionCode,
  detectCommitBumpType,
  extractChangelogSection,
};

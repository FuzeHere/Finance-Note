/* eslint-disable @typescript-eslint/no-require-imports */
'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const {
  parseSemver,
  formatSemver,
  compareSemver,
  bumpSemver,
  computeAndroidVersionCode,
  detectCommitBumpType,
  extractChangelogSection,
} = require('./semver-utils.cjs');

const root = process.cwd();
const pkgPath = path.join(root, 'package.json');
const lockPath = path.join(root, 'package-lock.json');
const changelogPath = path.join(root, 'CHANGELOG.md');

function runGit(args) {
  try {
    return execFileSync('git', args, { cwd: root, encoding: 'utf8' }).trim();
  } catch {
    return '';
  }
}

function getLatestSemverTag() {
  const raw = runGit(['tag', '--list', 'v*']);
  if (!raw) return null;
  const tags = raw
    .split(/\r?\n/)
    .map((t) => t.trim())
    .filter((t) => parseSemver(t) !== null);
  if (tags.length === 0) return null;
  tags.sort((a, b) => compareSemver(a, b));
  return tags[tags.length - 1];
}

function getCommitMessages(sinceTag) {
  const range = sinceTag ? `${sinceTag}..HEAD` : 'HEAD';
  const args = ['log', range, '--no-merges', '--pretty=format:%s%n%b'];
  if (!sinceTag) args.push('-n', '15');
  return runGit(args);
}

function getChangelogBullets(sinceTag) {
  const range = sinceTag ? `${sinceTag}..HEAD` : 'HEAD';
  const args = ['log', range, '--no-merges', '--pretty=format:%s'];
  if (!sinceTag) args.push('-n', '10');
  const raw = runGit(args);
  if (!raw) return '- Pembaruan aplikasi dan peningkatan stabilitas.';
  const lines = raw
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
  if (lines.length === 0) return '- Pembaruan aplikasi dan peningkatan stabilitas.';
  return lines.map((line) => `- ${line}`).join('\n');
}

function writePackageVersion(nextVersion) {
  const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
  pkg.version = nextVersion;
  fs.writeFileSync(pkgPath, `${JSON.stringify(pkg, null, 2)}\n`, 'utf8');

  if (fs.existsSync(lockPath)) {
    const lock = JSON.parse(fs.readFileSync(lockPath, 'utf8'));
    lock.version = nextVersion;
    if (lock.packages && lock.packages['']) {
      lock.packages[''].version = nextVersion;
    }
    fs.writeFileSync(lockPath, `${JSON.stringify(lock, null, 2)}\n`, 'utf8');
  }
}

function writeGithubOutput(outputs) {
  const outPath = process.env.GITHUB_OUTPUT;
  if (!outPath) return;

  const lines = [];
  for (const [key, value] of Object.entries(outputs)) {
    const strVal = String(value);
    if (strVal.includes('\n')) {
      const delimiter = `__EOF_${key.toUpperCase()}__`;
      lines.push(`${key}<<${delimiter}\n${strVal}\n${delimiter}`);
    } else {
      lines.push(`${key}=${strVal}`);
    }
  }
  fs.appendFileSync(outPath, `${lines.join('\n')}\n`, 'utf8');
}

const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
const pkgParsed = parseSemver(pkg.version);
const pkgSemver = pkgParsed ? formatSemver(pkgParsed, false) : '1.0.0';
const latestTag = getLatestSemverTag();
const inputBump = (process.env.INPUT_BUMP_TYPE || 'auto').trim().toLowerCase();
const isExplicitBump = inputBump === 'patch' || inputBump === 'minor' || inputBump === 'major';

let resolvedVersion;
if (!latestTag) {
  resolvedVersion = isExplicitBump ? bumpSemver(pkgSemver, inputBump) : pkgSemver;
} else if (compareSemver(pkgSemver, latestTag) > 0) {
  resolvedVersion = isExplicitBump ? bumpSemver(pkgSemver, inputBump) : pkgSemver;
} else {
  const commits = getCommitMessages(latestTag);
  const bumpType = isExplicitBump ? inputBump : detectCommitBumpType(commits);
  resolvedVersion = bumpSemver(latestTag, bumpType);
}

writePackageVersion(resolvedVersion);

const tag = `v${resolvedVersion}`;
const versionCode = computeAndroidVersionCode(resolvedVersion);
const apkName = `DompetKu-${tag}.apk`;

let changelog = '';
if (fs.existsSync(changelogPath)) {
  const md = fs.readFileSync(changelogPath, 'utf8');
  changelog = extractChangelogSection(md, resolvedVersion) || '';
}
if (!changelog) {
  changelog = getChangelogBullets(latestTag);
}

writeGithubOutput({
  version: resolvedVersion,
  tag,
  version_code: versionCode,
  apk_name: apkName,
  changelog,
});

console.log(`Resolved version: ${resolvedVersion}`);
console.log(`tag=${tag}`);
console.log(`version_code=${versionCode}`);
console.log(`apk_name=${apkName}`);

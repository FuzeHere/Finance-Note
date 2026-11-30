/* eslint-disable @typescript-eslint/no-require-imports */
'use strict';

const fs = require('node:fs');
const path = require('node:path');
const {
  parseSemver,
  formatSemver,
  compareSemver,
  bumpSemver,
  computeAndroidVersionCode,
} = require('./semver-utils.cjs');

const root = process.cwd();
const pkgPath = path.join(root, 'package.json');
const lockPath = path.join(root, 'package-lock.json');
const changelogPath = path.join(root, 'CHANGELOG.md');

const arg = process.argv[2];
if (!arg) {
  console.error('Usage: node scripts/bump-version.cjs <patch|minor|major|X.Y.Z>');
  process.exit(1);
}

const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
const oldVersion = pkg.version;

let nextVersion;
if (arg === 'patch' || arg === 'minor' || arg === 'major') {
  nextVersion = bumpSemver(oldVersion, arg);
} else {
  const parsed = parseSemver(arg);
  if (!parsed) {
    console.error(`Invalid version argument: "${arg}". Expected patch, minor, major, or X.Y.Z`);
    process.exit(1);
  }
  nextVersion = formatSemver(parsed, false);
}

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

if (fs.existsSync(changelogPath) && compareSemver(nextVersion, oldVersion) > 0) {
  const md = fs.readFileSync(changelogPath, 'utf8');
  const escaped = nextVersion.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const existsRe = new RegExp(`^##\\s+\\[?v?${escaped}\\]?(?:\\s|$|-)`, 'm');
  if (!existsRe.test(md)) {
    const oldP = parseSemver(oldVersion);
    const newP = parseSemver(nextVersion);
    let label = 'Patch Update';
    if (oldP && newP) {
      if (newP.major > oldP.major) label = 'Major Update';
      else if (newP.minor > oldP.minor) label = 'Minor Update';
    }
    const today = new Date().toISOString().slice(0, 10);
    const template = `## [${nextVersion}] - ${today} — ${label}\n- Jelaskan perubahan pada versi ini.\n\n`;
    const firstEntryMatch = /^##\s+\[\d+\.\d+\.\d+\]/m.exec(md);
    const updatedMd = firstEntryMatch
      ? `${md.slice(0, firstEntryMatch.index)}${template}${md.slice(firstEntryMatch.index)}`
      : `${md.trimEnd()}\n\n${template}`;
    fs.writeFileSync(changelogPath, updatedMd, 'utf8');
  }
}

const versionCode = computeAndroidVersionCode(nextVersion);
console.log(`Updated version: ${oldVersion} -> ${nextVersion} (Android versionCode: ${versionCode})`);

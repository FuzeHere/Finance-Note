/* eslint-disable @typescript-eslint/no-require-imports */
'use strict';

const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { execFileSync } = require('node:child_process');

const root = process.cwd();
const keystorePath = path.join(root, 'android', 'dompetku-release.p12');
const credsPath = path.join(root, 'android', 'dompetku-keystore.credentials.json');
const defaultAlias = 'dompetku';

function findOpenSsl() {
  const candidates = [
    'openssl',
    'C:\\Program Files\\Git\\usr\\bin\\openssl.exe',
    'C:\\Program Files (x86)\\Git\\usr\\bin\\openssl.exe',
  ];
  for (const cmd of candidates) {
    try {
      execFileSync(cmd, ['version'], { stdio: 'ignore' });
      return cmd;
    } catch {
      // try next
    }
  }
  return null;
}

const openssl = findOpenSsl();
if (!openssl) {
  console.error('OpenSSL not found. Install Git for Windows or OpenSSL to generate a PKCS#12 keystore.');
  process.exit(1);
}

let alias = defaultAlias;
let password = '';

if (fs.existsSync(keystorePath)) {
  if (!fs.existsSync(credsPath)) {
    console.error(
      `Keystore exists at ${keystorePath}, but ${credsPath} is missing. Remove ${keystorePath} or restore credentials before re-running.`
    );
    process.exit(1);
  }
  const savedCreds = JSON.parse(fs.readFileSync(credsPath, 'utf8'));
  alias = savedCreds.alias || defaultAlias;
  password = savedCreds.password || '';
  if (!password) {
    console.error(`Saved credentials in ${credsPath} do not contain a valid password.`);
    process.exit(1);
  }
  console.log(`Reusing existing keystore at ${keystorePath} and credentials from ${credsPath}.`);
} else {
  password = crypto.randomBytes(18).toString('base64url');
  const tmpKey = path.join(root, 'android', '.tmp-release-key.pem');
  const tmpCert = path.join(root, 'android', '.tmp-release-cert.pem');
  try {
    execFileSync(
      openssl,
      [
        'req',
        '-x509',
        '-newkey',
        'rsa:4096',
        '-keyout',
        tmpKey,
        '-out',
        tmpCert,
        '-days',
        '10000',
        '-nodes',
        '-subj',
        '/CN=DompetKu/O=FinanceNote/C=ID',
      ],
      { stdio: 'inherit' }
    );
    execFileSync(
      openssl,
      [
        'pkcs12',
        '-export',
        '-in',
        tmpCert,
        '-inkey',
        tmpKey,
        '-out',
        keystorePath,
        '-name',
        alias,
        '-passout',
        `pass:${password}`,
      ],
      { stdio: 'inherit' }
    );
    fs.writeFileSync(
      credsPath,
      `${JSON.stringify({ alias, password }, null, 2)}\n`,
      { encoding: 'utf8', mode: 0o600 }
    );
    console.log(`Generated keystore: ${keystorePath}`);
    console.log(`Saved local credentials (gitignored): ${credsPath}`);
  } finally {
    if (fs.existsSync(tmpKey)) fs.unlinkSync(tmpKey);
    if (fs.existsSync(tmpCert)) fs.unlinkSync(tmpCert);
  }
}

const base64Keystore = fs.readFileSync(keystorePath).toString('base64');

let ghReady = false;
try {
  execFileSync('gh', ['auth', 'status'], { stdio: 'ignore' });
  ghReady = true;
} catch {
  ghReady = false;
}

if (ghReady) {
  execFileSync('gh', ['secret', 'set', 'ANDROID_KEYSTORE_BASE64'], {
    input: base64Keystore,
    stdio: ['pipe', 'inherit', 'inherit'],
  });
  execFileSync('gh', ['secret', 'set', 'ANDROID_KEYSTORE_PASSWORD'], {
    input: password,
    stdio: ['pipe', 'inherit', 'inherit'],
  });
  execFileSync('gh', ['secret', 'set', 'ANDROID_KEY_ALIAS'], {
    input: alias,
    stdio: ['pipe', 'inherit', 'inherit'],
  });
  execFileSync('gh', ['secret', 'set', 'ANDROID_KEY_PASSWORD'], {
    input: password,
    stdio: ['pipe', 'inherit', 'inherit'],
  });
  console.log('Uploaded Android signing secrets to GitHub repository.');
} else {
  console.log('GitHub CLI is not authenticated. Add these repository secrets manually:');
  console.log('  ANDROID_KEYSTORE_BASE64 (base64 of android/dompetku-release.p12)');
  console.log(`  ANDROID_KEYSTORE_PASSWORD=${password}`);
  console.log(`  ANDROID_KEY_ALIAS=${alias}`);
  console.log(`  ANDROID_KEY_PASSWORD=${password}`);
}

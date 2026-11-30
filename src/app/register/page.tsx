'use client';

import Link from 'next/link';
import { FormEvent, useState } from 'react';
import { ArrowLeft, Wallet2 } from 'lucide-react';
import { getApiBaseUrl, setAuthToken } from '@/lib/store/financeContext';

export default function RegisterPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      const response = await fetch(`${getApiBaseUrl()}/api/auth/register`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password }),
      });
      const result = await response.json();
      if (!response.ok) {
        setError(result.message || 'Pendaftaran gagal.');
        return;
      }
      if (result.token) setAuthToken(result.token);
      // A full reload initializes the finance context from the newly created server session.
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination
      window.location.assign('/');
    } catch {
      setError('Koneksi bermasalah. Silakan coba lagi.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="min-h-screen flex items-center justify-center px-5 py-10 bg-canvas text-fg">
      <div className="w-full max-w-sm space-y-6">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-xs font-semibold text-fg-secondary hover:text-fg transition-colors"
        >
          <ArrowLeft className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
          <span>Kembali ke DompetKu</span>
        </Link>

        <div className="bg-surface border border-line rounded-2xl p-6 space-y-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-primary text-primary-fg flex items-center justify-center shrink-0">
              <Wallet2 className="w-5 h-5" strokeWidth={1.75} aria-hidden="true" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-fg">Buat akun</h1>
              <p className="text-xs text-fg-muted mt-0.5">
                Daftar dengan email dan kata sandi.
              </p>
            </div>
          </div>

          <form onSubmit={submit} className="space-y-4">
            <label className="block text-xs font-semibold text-fg-secondary">
              Nama
              <input
                required
                minLength={2}
                maxLength={80}
                autoComplete="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="mt-1.5 w-full min-h-11 rounded-xl border border-line bg-canvas px-3.5 py-2.5 text-sm text-fg outline-none focus:border-line-strong"
              />
            </label>

            <label className="block text-xs font-semibold text-fg-secondary">
              Email
              <input
                required
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1.5 w-full min-h-11 rounded-xl border border-line bg-canvas px-3.5 py-2.5 text-sm text-fg outline-none focus:border-line-strong"
              />
            </label>

            <label className="block text-xs font-semibold text-fg-secondary">
              Kata sandi
              <input
                required
                minLength={8}
                maxLength={128}
                type="password"
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="mt-1.5 w-full min-h-11 rounded-xl border border-line bg-canvas px-3.5 py-2.5 text-sm text-fg outline-none focus:border-line-strong"
              />
              <span className="mt-1 block text-[11px] font-normal text-fg-muted">
                Minimal 8 karakter.
              </span>
            </label>

            {error && (
              <p
                role="alert"
                className="text-xs font-medium text-fg bg-elevated border border-line-strong rounded-xl px-3 py-2.5"
              >
                {error}
              </p>
            )}

            <button
              disabled={busy}
              className="w-full min-h-11 rounded-xl bg-primary hover:bg-primary-hover text-primary-fg font-semibold text-sm transition-colors cursor-pointer disabled:opacity-60"
            >
              {busy ? 'Membuat akun…' : 'Daftar'}
            </button>
          </form>
        </div>

        <p className="text-center text-xs text-fg-muted">
          Sudah punya akun?{' '}
          <Link href="/login" className="font-semibold text-fg underline underline-offset-4">
            Masuk
          </Link>
        </p>
      </div>
    </main>
  );
}

'use client';

import React, { useState } from 'react';
import {
  Wallet,
  Building2,
  Smartphone,
  Banknote,
  Plus,
  ArrowRightLeft,
  Download,
  Upload,
  RotateCcw,
  Check,
  X,
  Trash2,
  AlertCircle,
  Tags,
} from 'lucide-react';
import { useFinance } from '../../lib/store/financeContext';
import { formatIDR, parseIDRInput } from '../../lib/finance/currency';
import { AccountType } from '../../lib/types';
import { CategoryManagerModal } from '../../components/finance/CategoryManagerModal';

export default function AccountsPage() {
  const {
    accounts,
    categories,
    totalBalance,
    addAccount,
    deleteAccount,
    hasLinkedTransactions,
    openAddModal,
    openResetModal,
    exportBackupJSON,
    importBackupJSON,
    isLoaded,
  } = useFinance();

  const [isAddAccountModalOpen, setIsAddAccountModalOpen] = useState(false);
  const [newAccName, setNewAccName] = useState('');
  const [newAccType, setNewAccType] = useState<AccountType>('bank');
  const [rawInitialBalance, setRawInitialBalance] = useState('');
  const [toastMessage, setToastMessage] = useState('');
  const [accountToDeleteId, setAccountToDeleteId] = useState<string | null>(null);
  const [isCategoryManagerOpen, setIsCategoryManagerOpen] = useState(false);

  const getAccountIcon = (type: AccountType) => {
    switch (type) {
      case 'bank':
        return <Building2 className="w-5 h-5 text-fg" strokeWidth={1.75} aria-hidden="true" />;
      case 'ewallet':
        return <Smartphone className="w-5 h-5 text-fg" strokeWidth={1.75} aria-hidden="true" />;
      case 'cash':
        return <Banknote className="w-5 h-5 text-fg" strokeWidth={1.75} aria-hidden="true" />;
      default:
        return <Wallet className="w-5 h-5 text-fg" strokeWidth={1.75} aria-hidden="true" />;
    }
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 3500);
  };

  const handleCreateAccount = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAccName.trim()) return;

    addAccount({
      name: newAccName.trim(),
      type: newAccType,
      initialBalance: parseIDRInput(rawInitialBalance),
      color: '#273043',
    });

    setNewAccName('');
    setRawInitialBalance('');
    setIsAddAccountModalOpen(false);
    showToast('Dompet/Rekening baru berhasil ditambahkan!');
  };

  const handleDeleteAccount = (id: string) => {
    const res = deleteAccount(id);
    setAccountToDeleteId(null);
    if (res.success) {
      showToast('Dompet berhasil dihapus');
    } else {
      alert(res.message || 'Gagal menghapus dompet');
    }
  };

  const handleExportBackup = () => {
    const json = exportBackupJSON();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `backup-keuangan-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    showToast('File backup berhasil diunduh!');
  };

  const handleImportBackup = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      const success = importBackupJSON(content);
      if (success) {
        showToast('Data berhasil dipulihkan dari backup!');
      } else {
        alert('Format file cadangan tidak valid.');
      }
    };
    reader.readAsText(file);
  };

  if (!isLoaded) {
    return (
      <div className="w-full max-w-md mx-auto px-4 py-4 pb-24 space-y-4">
        <div className="h-24 rounded-2xl bg-surface animate-pulse border border-line" />
        <div className="h-20 rounded-xl bg-surface animate-pulse border border-line" />
        <div className="h-20 rounded-xl bg-surface animate-pulse border border-line" />
      </div>
    );
  }

  return (
    <div className="w-full max-w-md mx-auto px-4 py-4 pb-24 space-y-4">
      {/* Toast Notification */}
      {toastMessage && (
        <div
          role="status"
          className="fixed top-16 left-4 right-4 z-50 max-w-md mx-auto bg-hero text-hero-fg border border-line px-4 py-3 rounded-xl font-semibold text-xs flex items-center gap-2 shadow-lg animate-in fade-in slide-in-from-top-2"
        >
          <Check className="w-4 h-4 shrink-0" strokeWidth={2.25} aria-hidden="true" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Header Halaman */}
      <div className="flex items-center justify-between gap-2">
        <div>
          <h1 className="text-xl font-bold text-fg tracking-tight">
            Dompet &amp; Rekening
          </h1>
          <p className="text-xs text-fg-muted">
            Kelola sumber dana, bank, dan e-wallet
          </p>
        </div>

        <button
          onClick={() => setIsAddAccountModalOpen(true)}
          className="flex items-center gap-1.5 min-h-10 px-3.5 rounded-xl bg-primary hover:bg-primary-hover text-primary-fg text-xs font-semibold transition-colors duration-150 cursor-pointer"
        >
          <Plus className="w-4 h-4" strokeWidth={2.25} aria-hidden="true" />
          <span>Tambah</span>
        </button>
      </div>

      {/* Total Kekayaan Agregat */}
      <div className="bg-hero text-hero-fg border border-line rounded-2xl p-5 flex items-center justify-between gap-3">
        <div className="min-w-0">
          <span className="font-mono text-[11px] font-medium text-hero-muted uppercase tracking-widest">
            Total Sisa Saldo
          </span>
          <p className="text-2xl font-bold text-hero-fg tracking-tight tabular-nums mt-1">
            {formatIDR(totalBalance)}
          </p>
        </div>

        <button
          onClick={() => openAddModal('transfer')}
          className="flex items-center gap-1.5 min-h-10 px-3.5 rounded-xl bg-hero-fg text-hero hover:opacity-90 text-xs font-semibold transition-opacity duration-150 cursor-pointer shrink-0"
        >
          <ArrowRightLeft className="w-3.5 h-3.5" strokeWidth={2} aria-hidden="true" />
          <span>Transfer Kas</span>
        </button>
      </div>

      {/* List Akun */}
      <div className="bg-surface border border-line rounded-2xl divide-y divide-line overflow-hidden">
        {accounts.map((acc) => {
          const hasLinked = hasLinkedTransactions(acc.id);

          return (
            <div
              key={acc.id}
              className="p-4 flex items-center justify-between gap-2"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-11 h-11 rounded-xl bg-elevated border border-line flex items-center justify-center shrink-0">
                  {getAccountIcon(acc.type)}
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-fg truncate">{acc.name}</p>
                  <p className="font-mono text-[11px] text-fg-muted uppercase mt-0.5 truncate tabular-nums">
                    {acc.type} • Awal: {formatIDR(acc.initialBalance)}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0 pl-2">
                <div className="text-right">
                  <p className="text-sm font-bold text-fg tabular-nums">
                    {formatIDR(acc.currentBalance ?? acc.initialBalance)}
                  </p>
                  <span className="font-mono text-[10px] text-fg-muted uppercase">Aktif</span>
                </div>

                {accounts.length > 1 && (
                  <button
                    onClick={() => setAccountToDeleteId(acc.id)}
                    className="w-9 h-9 rounded-lg flex items-center justify-center text-fg-muted hover:text-fg hover:bg-elevated transition-colors duration-150 cursor-pointer"
                    title={hasLinked ? 'Akun memiliki riwayat transaksi' : 'Hapus Akun'}
                    aria-label={`Hapus akun ${acc.name}`}
                  >
                    <Trash2 className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Kelola Kategori Transaksi */}
      <div className="bg-surface border border-line p-4 rounded-2xl flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-11 h-11 rounded-xl bg-elevated border border-line flex items-center justify-center shrink-0">
            <Tags className="w-5 h-5 text-fg" strokeWidth={1.75} aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-fg">Kategori Transaksi</p>
            <p className="text-[11px] text-fg-muted tabular-nums mt-0.5">
              {categories.filter((c) => c.type === 'expense').length} Pengeluaran •{' '}
              {categories.filter((c) => c.type === 'income').length} Pemasukan
            </p>
          </div>
        </div>
        <button
          onClick={() => setIsCategoryManagerOpen(true)}
          className="min-h-10 px-3.5 rounded-xl bg-elevated hover:border-line-strong text-fg text-xs font-semibold border border-line transition-colors duration-150 cursor-pointer shrink-0"
        >
          Kelola
        </button>
      </div>

      {/* Manajemen Cadangan Data */}
      <div className="pt-4 border-t border-line space-y-2.5">
        <h3 className="font-mono text-[11px] font-semibold text-fg-muted uppercase tracking-wider px-0.5">
          Cadangan &amp; Pemulihan Data
        </h3>

        <div className="grid grid-cols-2 gap-2.5">
          <button
            onClick={handleExportBackup}
            className="flex items-center justify-center gap-1.5 min-h-11 px-3 rounded-xl bg-surface hover:bg-elevated text-fg text-xs font-semibold border border-line transition-colors duration-150 cursor-pointer"
          >
            <Download className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
            <span>Ekspor Cadangan</span>
          </button>

          <label className="flex items-center justify-center gap-1.5 min-h-11 px-3 rounded-xl bg-surface hover:bg-elevated text-fg text-xs font-semibold border border-line transition-colors duration-150 cursor-pointer">
            <Upload className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
            <span>Impor Cadangan</span>
            <input
              type="file"
              accept=".json"
              onChange={handleImportBackup}
              className="hidden"
            />
          </label>
        </div>

        <button
          onClick={openResetModal}
          className="w-full flex items-center justify-center gap-1.5 min-h-11 px-3 rounded-xl bg-surface hover:bg-elevated text-fg-secondary hover:text-fg text-xs font-semibold border border-line transition-colors duration-150 cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
          <span>Opsi Reset Semua Data</span>
        </button>
      </div>

      {/* Modal Tambah Akun Baru */}
      {isAddAccountModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[var(--scrim)] backdrop-blur-xs">
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Tambah Akun Baru"
            className="bg-surface border border-line rounded-2xl p-5 max-w-sm w-full space-y-4 shadow-xl animate-in zoom-in-95 duration-150"
          >
            <div className="flex items-center justify-between pb-2 border-b border-line">
              <h3 className="text-base font-bold text-fg">Tambah Akun Baru</h3>
              <button
                onClick={() => setIsAddAccountModalOpen(false)}
                className="w-9 h-9 rounded-lg flex items-center justify-center text-fg-muted hover:text-fg hover:bg-elevated cursor-pointer"
                aria-label="Tutup modal"
              >
                <X className="w-5 h-5" strokeWidth={1.75} aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={handleCreateAccount} className="space-y-3.5">
              <div>
                <label className="text-xs font-semibold text-fg-secondary block mb-1.5">
                  Nama Dompet / Rekening
                </label>
                <input
                  type="text"
                  placeholder="Cth: Mandiri Utama / OVO"
                  value={newAccName}
                  onChange={(e) => setNewAccName(e.target.value)}
                  className="w-full min-h-11 bg-canvas border border-line rounded-xl px-3 py-2 text-xs text-fg placeholder:text-fg-muted focus:outline-none focus:border-line-strong"
                  required
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-fg-secondary block mb-1.5">
                  Jenis Akun
                </label>
                <select
                  value={newAccType}
                  onChange={(e) => setNewAccType(e.target.value as AccountType)}
                  className="w-full min-h-11 bg-canvas border border-line rounded-xl px-3 py-2 text-xs text-fg focus:outline-none focus:border-line-strong"
                >
                  <option value="bank">Rekening Bank (BCA, Mandiri, BRI, dll)</option>
                  <option value="ewallet">E-Wallet (GoPay, DANA, OVO, ShopeePay)</option>
                  <option value="cash">Uang Tunai / Dompet Fisik</option>
                  <option value="savings">Tabungan / Investasi</option>
                  <option value="other">Lainnya</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-semibold text-fg-secondary block mb-1.5">
                  Saldo Awal (Rp)
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  placeholder="0"
                  value={rawInitialBalance ? formatIDR(parseIDRInput(rawInitialBalance), false) : ''}
                  onChange={(e) => setRawInitialBalance(e.target.value)}
                  className="w-full min-h-11 bg-canvas border border-line rounded-xl px-3 py-2 text-xs text-fg tabular-nums placeholder:text-fg-muted focus:outline-none focus:border-line-strong"
                />
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  className="w-full min-h-11 rounded-xl bg-primary hover:bg-primary-hover text-primary-fg font-semibold text-xs transition-colors duration-150 cursor-pointer"
                >
                  Simpan Dompet
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <CategoryManagerModal
        isOpen={isCategoryManagerOpen}
        onClose={() => setIsCategoryManagerOpen(false)}
      />

      {/* Modal Konfirmasi Hapus Akun */}
      {accountToDeleteId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[var(--scrim)] backdrop-blur-xs">
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Hapus Dompet"
            className="bg-surface border border-line rounded-2xl p-5 max-w-xs w-full text-center space-y-3 shadow-xl animate-in zoom-in-95 duration-150"
          >
            <div className="w-10 h-10 rounded-full bg-elevated border border-line text-fg flex items-center justify-center mx-auto">
              <AlertCircle className="w-5 h-5" strokeWidth={1.75} aria-hidden="true" />
            </div>
            <h3 className="text-sm font-bold text-fg">Hapus Dompet Ini?</h3>
            {hasLinkedTransactions(accountToDeleteId) ? (
              <p className="text-xs text-fg-secondary font-medium leading-relaxed">
                Dompet ini memiliki riwayat transaksi aktif. Anda tidak dapat menghapus dompet yang sedang digunakan untuk menjaga konsistensi keuangan.
              </p>
            ) : (
              <p className="text-xs text-fg-muted leading-relaxed">
                Dompet ini tidak memiliki transaksi dan aman untuk dihapus.
              </p>
            )}
            <div className="grid grid-cols-2 gap-2 pt-2">
              <button
                onClick={() => setAccountToDeleteId(null)}
                className="min-h-10 px-3 rounded-xl bg-elevated text-fg hover:opacity-90 text-xs font-semibold transition-opacity cursor-pointer"
              >
                Batal
              </button>
              <button
                onClick={() => handleDeleteAccount(accountToDeleteId)}
                disabled={hasLinkedTransactions(accountToDeleteId)}
                className="min-h-10 px-3 rounded-xl bg-primary text-primary-fg hover:bg-primary-hover text-xs font-semibold transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
              >
                Hapus
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

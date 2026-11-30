'use client';

import React, { useState, useMemo } from 'react';
import {
  Search,
  Filter,
  Trash2,
  Edit3,
  ArrowLeftRight,
  Plus,
  AlertCircle,
  X,
  RotateCcw,
} from 'lucide-react';
import { useFinance } from '../../lib/store/financeContext';
import { Transaction } from '../../lib/types';
import { formatIDR, formatSignedIDR } from '../../lib/finance/currency';
import { formatDateIndo } from '../../lib/finance/dates';
import { CategoryIcon } from '../../components/common/CategoryIcon';

export default function TransactionsPage() {
  const {
    transactions,
    categories,
    accounts,
    deleteTransaction,
    undoDeleteTransaction,
    openAddModal,
    openEditModal,
  } = useFinance();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState<string>('all');
  const [selectedAccount, setSelectedAccount] = useState<string>('all');
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [showUndoBanner, setShowUndoBanner] = useState(false);

  const filteredTransactions = useMemo(() => {
    return transactions.filter((tx) => {
      if (selectedType !== 'all' && tx.type !== selectedType) {
        return false;
      }

      if (selectedAccount !== 'all') {
        if (tx.accountId !== selectedAccount && tx.toAccountId !== selectedAccount) {
          return false;
        }
      }

      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        const cat = categories.find((c) => c.id === tx.categoryId);
        const matchNote = tx.note?.toLowerCase().includes(query);
        const matchItems = tx.receiptItems?.some((item) => item.name.toLowerCase().includes(query));
        const matchCat = cat?.name.toLowerCase().includes(query);
        const matchAmount = String(tx.amount).includes(query);

        if (!matchNote && !matchItems && !matchCat && !matchAmount) {
          return false;
        }
      }

      return true;
    });
  }, [transactions, categories, selectedType, selectedAccount, searchQuery]);

  const groupedByDate = useMemo(() => {
    const groups: { [dateStr: string]: Transaction[] } = {};
    for (const tx of filteredTransactions) {
      if (!groups[tx.date]) {
        groups[tx.date] = [];
      }
      groups[tx.date].push(tx);
    }
    return Object.keys(groups)
      .sort((a, b) => b.localeCompare(a))
      .map((dateStr) => ({
        dateStr,
        items: groups[dateStr],
      }));
  }, [filteredTransactions]);

  const getCategory = (id?: string) => categories.find((c) => c.id === id);
  const getAccount = (id: string) => accounts.find((a) => a.id === id);

  const handleDelete = (id: string) => {
    deleteTransaction(id);
    setDeleteConfirmId(null);
    setShowUndoBanner(true);
    setTimeout(() => {
      setShowUndoBanner(false);
    }, 5000);
  };

  const handleUndo = () => {
    undoDeleteTransaction();
    setShowUndoBanner(false);
  };

  return (
    <div className="w-full max-w-md mx-auto px-4 py-4 pb-24 space-y-4 relative">
      {/* Undo Floating Banner */}
      {showUndoBanner && (
        <div
          role="status"
          className="fixed bottom-20 left-4 right-4 z-50 max-w-md mx-auto bg-hero text-hero-fg px-4 py-3 rounded-xl border border-line shadow-lg flex items-center justify-between gap-2 animate-in slide-in-from-bottom-2"
        >
          <span className="text-xs font-medium">
            Transaksi telah dihapus.
          </span>
          <div className="flex items-center gap-2">
            <button
              onClick={handleUndo}
              className="flex items-center gap-1 text-xs font-semibold bg-hero-fg text-hero px-3 py-1.5 rounded-lg transition-opacity hover:opacity-90 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" strokeWidth={1.75} aria-hidden="true" />
              <span>Batal (Undo)</span>
            </button>
            <button
              onClick={() => setShowUndoBanner(false)}
              className="w-8 h-8 rounded-lg flex items-center justify-center text-hero-muted hover:text-hero-fg cursor-pointer"
              aria-label="Tutup pemberitahuan"
            >
              <X className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      {/* Header Halaman */}
      <div className="flex items-center justify-between gap-2">
        <div>
          <h1 className="text-xl font-bold text-fg tracking-tight">
            Riwayat Transaksi
          </h1>
          <p className="text-xs text-fg-muted tabular-nums">
            {filteredTransactions.length} transaksi ditemukan
          </p>
        </div>

        <button
          onClick={() => openAddModal('expense')}
          className="flex items-center gap-1.5 min-h-10 px-3.5 rounded-xl bg-primary hover:bg-primary-hover text-primary-fg text-xs font-semibold transition-colors duration-150 cursor-pointer"
        >
          <Plus className="w-4 h-4" strokeWidth={2.25} aria-hidden="true" />
          <span>Tambah</span>
        </button>
      </div>

      {/* Search Input Bar */}
      <div className="relative">
        <Search className="w-4 h-4 text-fg-muted absolute left-3.5 top-1/2 -translate-y-1/2" strokeWidth={1.75} aria-hidden="true" />
        <input
          type="text"
          placeholder="Cari transaksi, catatan, atau nominal..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          aria-label="Cari transaksi"
          className="w-full min-h-11 bg-surface border border-line rounded-xl pl-10 pr-10 py-2.5 text-xs text-fg placeholder:text-fg-muted focus:outline-none focus:border-line-strong"
        />
        {searchQuery && (
          <button
            onClick={() => setSearchQuery('')}
            className="w-8 h-8 rounded-lg flex items-center justify-center absolute right-1.5 top-1/2 -translate-y-1/2 text-fg-muted hover:text-fg cursor-pointer"
            aria-label="Hapus pencarian"
          >
            <X className="w-3.5 h-3.5" strokeWidth={1.75} aria-hidden="true" />
          </button>
        )}
      </div>

      {/* Filter Chips Tipe */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
        {[
          { id: 'all', label: 'Semua' },
          { id: 'expense', label: 'Pengeluaran' },
          { id: 'income', label: 'Pemasukan' },
          { id: 'transfer', label: 'Transfer' },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setSelectedType(tab.id)}
            className={`min-h-9 px-3.5 rounded-lg text-xs font-semibold shrink-0 transition-colors duration-150 cursor-pointer ${
              selectedType === tab.id
                ? 'bg-primary text-primary-fg'
                : 'bg-surface border border-line text-fg-secondary hover:bg-elevated hover:text-fg'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Filter Akun Dompet */}
      <div className="flex items-center gap-2">
        <Filter className="w-4 h-4 text-fg-muted shrink-0" strokeWidth={1.75} aria-hidden="true" />
        <select
          value={selectedAccount}
          onChange={(e) => setSelectedAccount(e.target.value)}
          aria-label="Filter berdasarkan dompet"
          className="w-full min-h-10 bg-surface border border-line rounded-xl px-3 py-2 text-xs text-fg focus:outline-none focus:border-line-strong"
        >
          <option value="all">Semua Dompet &amp; Rekening</option>
          {accounts.map((acc) => (
            <option key={acc.id} value={acc.id}>
              {acc.name}
            </option>
          ))}
        </select>
      </div>

      {/* Daftar Transaksi Terkelompokkan per Tanggal */}
      {groupedByDate.length === 0 ? (
        <div className="bg-surface border border-line rounded-2xl p-8 text-center my-6">
          <ArrowLeftRight className="w-7 h-7 text-fg-muted mx-auto mb-2" strokeWidth={1.75} aria-hidden="true" />
          <p className="text-xs text-fg-secondary font-semibold">Tidak ada transaksi ditemukan</p>
          <p className="text-[11px] text-fg-muted mt-1">
            Coba ubah kata kunci pencarian atau filter yang dipilih.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {groupedByDate.map((group) => {
            let dayExpense = 0;
            let dayIncome = 0;
            for (const item of group.items) {
              if (item.type === 'expense') dayExpense += item.amount;
              if (item.type === 'income') dayIncome += item.amount;
            }

            return (
              <div key={group.dateStr} className="space-y-2">
                {/* Header Tanggal */}
                <div className="flex items-center justify-between px-1 pb-1">
                  <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-fg-muted">
                    {formatDateIndo(group.dateStr, true)}
                  </span>
                  <div className="flex items-center gap-2 font-mono text-[11px] tabular-nums">
                    {dayExpense > 0 && (
                      <span className="text-fg-secondary">-{formatIDR(dayExpense)}</span>
                    )}
                    {dayIncome > 0 && (
                      <span className="text-fg font-semibold">+{formatIDR(dayIncome)}</span>
                    )}
                  </div>
                </div>

                {/* Items Transaksi */}
                <div className="bg-surface border border-line rounded-2xl divide-y divide-line overflow-hidden">
                  {group.items.map((tx) => {
                    const cat = getCategory(tx.categoryId);
                    const isIncome = tx.type === 'income';
                    const isTransfer = tx.type === 'transfer';
                    const srcAcc = getAccount(tx.accountId);
                    const destAcc = tx.toAccountId ? getAccount(tx.toAccountId) : undefined;

                    return (
                      <div
                        key={tx.id}
                        className="p-3.5 flex items-center justify-between gap-2 hover:bg-elevated/60 transition-colors duration-150"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-10 h-10 rounded-xl bg-elevated border border-line flex items-center justify-center shrink-0 text-fg">
                            {isTransfer ? (
                              <ArrowLeftRight className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
                            ) : (
                              <CategoryIcon icon={cat?.icon} categoryId={cat?.id} type={tx.type} className="w-4 h-4" />
                            )}
                          </div>

                          <div className="min-w-0">
                            <p className="text-xs font-semibold text-fg truncate">
                              {isTransfer
                                ? `Transfer: ${srcAcc?.name || 'Asal'} → ${destAcc?.name || 'Tujuan'}`
                                : tx.receiptItems?.[0]?.name || tx.note || cat?.name || 'Transaksi'}
                            </p>
                            <p className="text-[11px] text-fg-muted truncate mt-0.5">
                              {isTransfer
                                ? 'Pindah Kas'
                                : `${cat?.name || 'Kategori'} • ${srcAcc?.name || 'Akun'}${tx.receiptItems && tx.receiptItems.length > 1 ? ` • ${tx.receiptItems.length} item` : ''}`}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-1 shrink-0 pl-1">
                          <div className="text-right pr-1">
                            <p
                              className={`text-xs font-bold tracking-tight tabular-nums ${
                                isIncome ? 'text-fg' : isTransfer ? 'text-fg-muted' : 'text-fg-secondary'
                              }`}
                            >
                              {isTransfer
                                ? formatIDR(tx.amount)
                                : formatSignedIDR(tx.amount, tx.type)}
                            </p>
                            <span className="font-mono text-[10px] uppercase font-medium text-fg-muted tracking-wider">
                              {isIncome ? 'Masuk' : isTransfer ? 'Transfer' : 'Keluar'}
                            </span>
                          </div>

                          <button
                            onClick={() => openEditModal(tx)}
                            className="w-9 h-9 rounded-lg flex items-center justify-center text-fg-muted hover:text-fg hover:bg-elevated transition-colors duration-150 cursor-pointer"
                            aria-label="Ubah Transaksi"
                            title="Ubah Transaksi"
                          >
                            <Edit3 className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
                          </button>

                          <button
                            onClick={() => setDeleteConfirmId(tx.id)}
                            className="w-9 h-9 rounded-lg flex items-center justify-center text-fg-muted hover:text-fg hover:bg-elevated transition-colors duration-150 cursor-pointer"
                            aria-label="Hapus Transaksi"
                            title="Hapus Transaksi"
                          >
                            <Trash2 className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Dialog Konfirmasi Hapus Transaksi */}
      {deleteConfirmId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[var(--scrim)] backdrop-blur-xs">
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Hapus Transaksi"
            className="bg-surface border border-line rounded-2xl p-5 max-w-xs w-full text-center space-y-3 shadow-xl animate-in zoom-in-95 duration-150"
          >
            <div className="w-10 h-10 rounded-full bg-elevated border border-line text-fg flex items-center justify-center mx-auto">
              <AlertCircle className="w-5 h-5" strokeWidth={1.75} aria-hidden="true" />
            </div>
            <h3 className="text-sm font-bold text-fg">Hapus Transaksi?</h3>
            <p className="text-xs text-fg-secondary leading-relaxed">
              Transaksi akan dihapus dan saldo akun Anda akan diperbarui. Anda masih dapat membatalkannya melalui tombol Undo.
            </p>
            <div className="grid grid-cols-2 gap-2 pt-2">
              <button
                onClick={() => setDeleteConfirmId(null)}
                className="min-h-10 px-3 rounded-xl bg-elevated text-fg hover:opacity-90 text-xs font-semibold transition-opacity cursor-pointer"
              >
                Batal
              </button>
              <button
                onClick={() => handleDelete(deleteConfirmId)}
                className="min-h-10 px-3 rounded-xl bg-primary text-primary-fg hover:bg-primary-hover text-xs font-semibold transition-colors cursor-pointer"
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

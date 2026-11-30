'use client';

import React, { useState } from 'react';
import { X, Check, ArrowRight, Calendar, AlertCircle, AlertTriangle, Settings2 } from 'lucide-react';
import confetti from 'canvas-confetti';
import { useFinance } from '../../lib/store/financeContext';
import { TransactionType } from '../../lib/types';
import { formatIDR, parseIDRInput } from '../../lib/finance/currency';
import { getTodayDateString } from '../../lib/finance/dates';
import { CategoryManagerModal } from './CategoryManagerModal';
import { CategoryIcon } from '../common/CategoryIcon';

interface TransactionModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialType?: TransactionType;
}

function TransactionModalForm({
  onClose,
  initialType = 'expense',
}: {
  onClose: () => void;
  initialType?: TransactionType;
}) {
  const { accounts, categories, addTransaction, updateTransaction, editingTransaction } = useFinance();

  const isEditing = Boolean(editingTransaction);

  const [type, setType] = useState<TransactionType>(() => {
    return editingTransaction ? editingTransaction.type : initialType;
  });

  const [rawAmount, setRawAmount] = useState<string>(() => {
    return editingTransaction ? String(editingTransaction.amount) : '';
  });

  const [selectedAccountId, setSelectedAccountId] = useState<string>(() => {
    if (editingTransaction) return editingTransaction.accountId;
    return accounts.length > 0 ? accounts[0].id : '';
  });

  const [selectedToAccountId, setSelectedToAccountId] = useState<string>(() => {
    if (editingTransaction) return editingTransaction.toAccountId || '';
    return accounts.length > 1 ? accounts[1].id : '';
  });

  const [selectedCategoryId, setSelectedCategoryId] = useState<string>(() => {
    if (editingTransaction) return editingTransaction.categoryId || '';
    const filteredCats = categories.filter((c) => c.type === (initialType === 'income' ? 'income' : 'expense'));
    return filteredCats.length > 0 ? filteredCats[0].id : '';
  });

  const [date, setDate] = useState<string>(() => {
    return editingTransaction ? editingTransaction.date : getTodayDateString();
  });

  const [note, setNote] = useState<string>(() => {
    return editingTransaction?.note || '';
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [isCategoryManagerOpen, setIsCategoryManagerOpen] = useState(false);

  const handleTypeChange = (newType: TransactionType) => {
    setType(newType);
    setErrorMessage('');
    if (newType !== 'transfer') {
      const filteredCats = categories.filter((c) => c.type === newType);
      if (filteredCats.length > 0) {
        setSelectedCategoryId(filteredCats[0].id);
      }
    }
  };

  const currentNumericAmount = parseIDRInput(rawAmount);
  const availableCategories = categories.filter((c) => c.type === type);
  const effectiveCategoryId = availableCategories.some((c) => c.id === selectedCategoryId)
    ? selectedCategoryId
    : (availableCategories[0]?.id || '');

  const currentAccount = accounts.find((a) => a.id === selectedAccountId);
  const availableBalance = currentAccount?.currentBalance ?? currentAccount?.initialBalance ?? 0;
  const isBalanceWarning = (type === 'expense' || type === 'transfer') && currentNumericAmount > availableBalance;

  const handleQuickAmount = (val: number) => {
    setRawAmount(String(val));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    if (currentNumericAmount <= 0) {
      setErrorMessage('Nominal harus lebih besar dari Rp 0');
      return;
    }

    if (!selectedAccountId) {
      setErrorMessage('Pilih akun / dompet sumber');
      return;
    }

    if (type === 'transfer') {
      if (!selectedToAccountId) {
        setErrorMessage('Pilih akun / dompet tujuan transfer');
        return;
      }
      if (selectedAccountId === selectedToAccountId) {
        setErrorMessage('Akun tujuan tidak boleh sama dengan akun sumber');
        return;
      }
    } else {
      if (!effectiveCategoryId) {
        setErrorMessage('Pilih kategori transaksi');
        return;
      }
    }

    setIsSubmitting(true);

    try {
      if (isEditing && editingTransaction) {
        updateTransaction({
          ...editingTransaction,
          type,
          amount: currentNumericAmount,
          accountId: selectedAccountId,
          toAccountId: type === 'transfer' ? selectedToAccountId : undefined,
          categoryId: type !== 'transfer' ? effectiveCategoryId : undefined,
          date,
          note: note.trim() || undefined,
        });
      } else {
        addTransaction({
          type,
          amount: currentNumericAmount,
          accountId: selectedAccountId,
          toAccountId: type === 'transfer' ? selectedToAccountId : undefined,
          categoryId: type !== 'transfer' ? effectiveCategoryId : undefined,
          date,
          note: note.trim() || undefined,
        });

        const prefersReduced =
          typeof window !== 'undefined' &&
          window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
        if (!prefersReduced) {
          confetti({
            particleCount: 24,
            spread: 55,
            origin: { y: 0.8 },
            colors: ['#273043', '#9197ae', '#eff6ee'],
          });
        }
      }

      onClose();
    } catch {
      setErrorMessage('Gagal menyimpan transaksi. Coba lagi.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="w-full max-w-md bg-surface border-t sm:border border-line rounded-t-2xl sm:rounded-2xl p-5 shadow-xl max-h-[92vh] overflow-y-auto no-scrollbar animate-in slide-in-from-bottom duration-200 text-fg"
      role="dialog"
      aria-modal="true"
      aria-label={isEditing ? 'Ubah Transaksi' : 'Catat Transaksi'}
    >
      {/* Header Modal */}
      <div className="flex items-center justify-between pb-3 border-b border-line">
        <h2 className="text-base font-bold text-fg">
          {isEditing ? 'Ubah Transaksi' : 'Catat Transaksi'}
        </h2>
        <button
          type="button"
          onClick={onClose}
          className="w-9 h-9 rounded-lg text-fg-muted hover:text-fg hover:bg-elevated flex items-center justify-center transition-colors cursor-pointer"
          aria-label="Tutup modal"
        >
          <X className="w-5 h-5" strokeWidth={1.75} aria-hidden="true" />
        </button>
      </div>

      {/* Segmented Control Tipe Transaksi */}
      <div className="grid grid-cols-3 gap-1 p-1 bg-elevated rounded-xl my-4 border border-line">
        {(
          [
            { id: 'expense', label: 'Pengeluaran' },
            { id: 'income', label: 'Pemasukan' },
            { id: 'transfer', label: 'Transfer' },
          ] as const
        ).map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => handleTypeChange(item.id)}
            className={`min-h-10 text-xs font-semibold rounded-lg transition-colors duration-150 cursor-pointer ${
              type === item.id
                ? 'bg-primary text-primary-fg'
                : 'text-fg-secondary hover:text-fg'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {errorMessage && (
        <div
          role="alert"
          className="mb-4 p-3 rounded-xl bg-elevated border border-line-strong flex items-center gap-2 text-xs text-fg"
        >
          <AlertCircle className="w-4 h-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
          <span>{errorMessage}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Input Nominal Utama */}
        <div className="bg-canvas p-4 rounded-xl border border-line text-center">
          <label className="font-mono text-[11px] font-medium text-fg-muted uppercase tracking-wider block mb-1">
            Jumlah Nominal (IDR)
          </label>
          <div className="flex items-center justify-center gap-1.5">
            <span className="text-lg font-bold text-fg-muted">Rp</span>
            <input
              type="text"
              inputMode="numeric"
              autoFocus={!isEditing}
              placeholder="0"
              value={rawAmount ? formatIDR(currentNumericAmount, false) : ''}
              onChange={(e) => setRawAmount(e.target.value)}
              className="w-full text-center text-3xl font-bold text-fg bg-transparent border-none outline-none tracking-tight tabular-nums placeholder:text-fg-muted/50 focus:ring-0"
            />
          </div>

          {isBalanceWarning && (
            <div className="mt-2 text-[11px] text-fg-secondary flex items-center justify-center gap-1.5 font-medium">
              <AlertTriangle className="w-3.5 h-3.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
              <span className="tabular-nums">
                Nominal melebihi sisa saldo dompet ({formatIDR(availableBalance)})
              </span>
            </div>
          )}

          {/* Quick Amount Chips */}
          <div className="flex items-center justify-center gap-1.5 mt-3 pt-3 border-t border-line overflow-x-auto no-scrollbar">
            {[20000, 50000, 100000, 200000, 500000].map((quick) => (
              <button
                key={quick}
                type="button"
                onClick={() => handleQuickAmount(quick)}
                className="min-h-8 px-3 text-[11px] font-medium rounded-lg bg-elevated hover:border-line-strong border border-line text-fg-secondary hover:text-fg transition-colors shrink-0 tabular-nums cursor-pointer"
              >
                +{quick >= 1000000 ? `${quick / 1000000}jt` : `${quick / 1000}rb`}
              </button>
            ))}
          </div>
        </div>

        {/* Kategori */}
        {type !== 'transfer' && (
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-semibold text-fg-secondary">
                Kategori
              </label>
              <button
                type="button"
                onClick={() => setIsCategoryManagerOpen(true)}
                className="flex items-center gap-1 text-xs font-semibold text-fg-secondary hover:text-fg transition-colors cursor-pointer py-1"
              >
                <Settings2 className="w-3.5 h-3.5" strokeWidth={1.75} aria-hidden="true" />
                <span>Kelola</span>
              </button>
            </div>
            <div className="grid grid-cols-4 gap-2 max-h-40 overflow-y-auto no-scrollbar p-0.5">
              {availableCategories.map((cat) => {
                const isSelected = effectiveCategoryId === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setSelectedCategoryId(cat.id)}
                    className={`flex flex-col items-center justify-center p-2.5 min-h-[68px] rounded-xl border text-center transition-colors duration-150 cursor-pointer ${
                      isSelected
                        ? 'border-primary bg-primary text-primary-fg'
                        : 'border-line bg-canvas text-fg-secondary hover:bg-elevated hover:text-fg'
                    }`}
                  >
                    <CategoryIcon icon={cat.icon} categoryId={cat.id} type={cat.type} className="w-5 h-5 mb-1.5" />
                    <span className="text-[11px] font-medium truncate w-full">
                      {cat.name}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Dompet / Transfer */}
        {type === 'transfer' ? (
          <div className="space-y-3 bg-canvas p-3.5 rounded-xl border border-line">
            <div>
              <label className="text-[11px] font-semibold text-fg-muted block mb-1.5">
                Dari Akun / Dompet Asal
              </label>
              <select
                value={selectedAccountId}
                onChange={(e) => setSelectedAccountId(e.target.value)}
                className="w-full min-h-11 bg-surface border border-line rounded-xl px-3 py-2 text-xs text-fg focus:outline-none focus:border-line-strong"
              >
                {accounts.map((acc) => (
                  <option key={acc.id} value={acc.id}>
                    {acc.name} (Sisa: {formatIDR(acc.currentBalance ?? acc.initialBalance)})
                  </option>
                ))}
              </select>
            </div>

            <div className="flex justify-center text-fg-muted">
              <ArrowRight className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
            </div>

            <div>
              <label className="text-[11px] font-semibold text-fg-muted block mb-1.5">
                Ke Akun / Dompet Tujuan
              </label>
              <select
                value={selectedToAccountId}
                onChange={(e) => setSelectedToAccountId(e.target.value)}
                className="w-full min-h-11 bg-surface border border-line rounded-xl px-3 py-2 text-xs text-fg focus:outline-none focus:border-line-strong"
              >
                {accounts.map((acc) => (
                  <option key={acc.id} value={acc.id}>
                    {acc.name} (Sisa: {formatIDR(acc.currentBalance ?? acc.initialBalance)})
                  </option>
                ))}
              </select>
            </div>
          </div>
        ) : (
          <div>
            <label className="text-xs font-semibold text-fg-secondary block mb-2">
              Pilih Dompet / Rekening
            </label>
            <div className="grid grid-cols-2 gap-2">
              {accounts.map((acc) => {
                const isSelected = selectedAccountId === acc.id;
                return (
                  <button
                    key={acc.id}
                    type="button"
                    onClick={() => setSelectedAccountId(acc.id)}
                    className={`flex items-center justify-between p-3 min-h-12 rounded-xl border text-left transition-colors duration-150 cursor-pointer ${
                      isSelected
                        ? 'border-primary bg-primary text-primary-fg'
                        : 'border-line bg-canvas text-fg hover:bg-elevated'
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-semibold truncate">{acc.name}</p>
                      <p
                        className={`text-[11px] tabular-nums ${
                          isSelected ? 'text-primary-fg/80' : 'text-fg-muted'
                        }`}
                      >
                        {formatIDR(acc.currentBalance ?? acc.initialBalance)}
                      </p>
                    </div>
                    {isSelected && <Check className="w-4 h-4 shrink-0" strokeWidth={2.25} aria-hidden="true" />}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Tanggal & Catatan */}
        <div className="grid grid-cols-2 gap-2.5">
          <div>
            <label className="text-[11px] font-semibold text-fg-muted flex items-center gap-1 mb-1.5">
              <Calendar className="w-3.5 h-3.5" strokeWidth={1.75} aria-hidden="true" /> Tanggal
            </label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full min-h-11 bg-canvas border border-line rounded-xl px-3 py-2 text-xs text-fg focus:outline-none focus:border-line-strong"
            />
          </div>
          <div>
            <label className="text-[11px] font-semibold text-fg-muted block mb-1.5">
              Catatan (Opsional)
            </label>
            <input
              type="text"
              placeholder="Cth: Makan siang kantor"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="w-full min-h-11 bg-canvas border border-line rounded-xl px-3 py-2 text-xs text-fg focus:outline-none focus:border-line-strong placeholder:text-fg-muted"
            />
          </div>
        </div>

        {/* Tombol Simpan / Perbarui */}
        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full min-h-12 px-4 rounded-xl bg-primary hover:bg-primary-hover text-primary-fg font-semibold text-sm transition-colors duration-150 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
        >
          {isSubmitting ? (
            <span>Memproses...</span>
          ) : (
            <>
              <Check className="w-4 h-4" strokeWidth={2.25} aria-hidden="true" />
              <span>{isEditing ? 'Perbarui Transaksi' : 'Simpan Transaksi'}</span>
            </>
          )}
        </button>
      </form>

      <CategoryManagerModal
        isOpen={isCategoryManagerOpen}
        onClose={() => setIsCategoryManagerOpen(false)}
        initialType={type === 'income' ? 'income' : 'expense'}
      />
    </div>
  );
}

export function TransactionModal({ isOpen, onClose, initialType = 'expense' }: TransactionModalProps) {
  const { editingTransaction } = useFinance();

  if (!isOpen) return null;

  const modalKey = editingTransaction ? `edit-${editingTransaction.id}` : `new-${initialType}`;

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-[var(--scrim)] backdrop-blur-xs">
      <TransactionModalForm
        key={modalKey}
        onClose={onClose}
        initialType={initialType}
      />
    </div>
  );
}

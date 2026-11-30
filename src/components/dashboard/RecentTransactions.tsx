'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowLeftRight, ChevronRight } from 'lucide-react';
import { useFinance } from '../../lib/store/financeContext';
import { formatIDR, formatSignedIDR } from '../../lib/finance/currency';
import { formatDateIndo } from '../../lib/finance/dates';
import { CategoryIcon } from '../common/CategoryIcon';

export function RecentTransactions() {
  const { transactions, categories, accounts } = useFinance();

  const recent = transactions.slice(0, 5);

  const getCategoryInfo = (catId?: string) => {
    return categories.find((c) => c.id === catId);
  };

  const getAccountName = (accId: string) => {
    return accounts.find((a) => a.id === accId)?.name || 'Akun';
  };

  return (
    <section className="w-full" aria-label="Transaksi Terbaru">
      <div className="flex items-center justify-between mb-3 px-0.5">
        <h3 className="text-sm font-semibold text-fg tracking-tight">
          Transaksi Terbaru
        </h3>
        <Link
          href="/transactions"
          className="text-xs font-medium text-fg-secondary hover:text-fg flex items-center gap-0.5 py-1 transition-colors duration-150"
        >
          <span>Lihat Semua</span>
          <ChevronRight className="w-3.5 h-3.5" strokeWidth={1.75} aria-hidden="true" />
        </Link>
      </div>

      {recent.length === 0 ? (
        <div className="bg-surface border border-line rounded-2xl p-6 text-center">
          <ArrowLeftRight className="w-7 h-7 text-fg-muted mx-auto mb-2" strokeWidth={1.75} aria-hidden="true" />
          <p className="text-xs font-medium text-fg-secondary">Belum ada transaksi.</p>
          <p className="text-[11px] text-fg-muted mt-1">
            Tekan tombol Catat di bawah untuk mencatat transaksi pertama Anda.
          </p>
        </div>
      ) : (
        <div className="bg-surface border border-line rounded-2xl divide-y divide-line overflow-hidden">
          {recent.map((tx) => {
            const cat = getCategoryInfo(tx.categoryId);
            const isIncome = tx.type === 'income';
            const isTransfer = tx.type === 'transfer';

            return (
              <div
                key={tx.id}
                className="p-3.5 flex items-center justify-between gap-3 hover:bg-elevated/60 transition-colors duration-150"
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
                        ? `Transfer: ${getAccountName(tx.accountId)} → ${getAccountName(tx.toAccountId || '')}`
                        : tx.note || cat?.name || 'Transaksi'}
                    </p>
                    <p className="text-[11px] text-fg-muted truncate mt-0.5">
                      {formatDateIndo(tx.date)} • {getAccountName(tx.accountId)}
                    </p>
                  </div>
                </div>

                <div className="text-right shrink-0 pl-2">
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
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}

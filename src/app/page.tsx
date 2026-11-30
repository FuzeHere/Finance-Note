'use client';

import React from 'react';
import Link from 'next/link';
import { Receipt, ChevronRight } from 'lucide-react';
import { BalanceCard } from '../components/dashboard/BalanceCard';
import { AccountSlider } from '../components/dashboard/AccountSlider';
import { RecentTransactions } from '../components/dashboard/RecentTransactions';
import { useFinance } from '../lib/store/financeContext';
import { generateMonthlyReceipt } from '../lib/finance/reports';
import { formatIDR } from '../lib/finance/currency';

export default function HomePage() {
  const { transactions, categories, isLoaded } = useFinance();

  const currentReceipt = React.useMemo(() => {
    return generateMonthlyReceipt(transactions, categories, new Date());
  }, [transactions, categories]);

  if (!isLoaded) {
    return (
      <div className="w-full max-w-md mx-auto px-4 py-4 pb-24 space-y-4">
        <div className="h-52 rounded-2xl bg-surface animate-pulse border border-line" />
        <div className="h-28 rounded-2xl bg-surface animate-pulse border border-line" />
        <div className="h-20 rounded-xl bg-surface animate-pulse border border-line" />
      </div>
    );
  }

  return (
    <div className="w-full max-w-md mx-auto px-4 py-4 pb-24 space-y-5">
      {/* 1. Overview Kartu Total Saldo & Arus Kas */}
      <BalanceCard />

      {/* 2. Slider Dompet & Rekening */}
      <AccountSlider />

      {/* 3. Teaser Struk Digital Bulan Ini */}
      <div className="w-full bg-surface border border-line rounded-xl p-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-elevated border border-line flex items-center justify-center text-fg shrink-0">
            <Receipt className="w-5 h-5" strokeWidth={1.75} aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <h4 className="text-xs font-semibold text-fg truncate">
              Struk {currentReceipt.dateRangeLabel}
            </h4>
            <p className="text-[11px] text-fg-muted truncate tabular-nums mt-0.5">
              {currentReceipt.transactionCount} transaksi • Keluar: {formatIDR(currentReceipt.totalExpense)}
            </p>
          </div>
        </div>

        <Link
          href="/reports"
          className="min-h-10 px-3.5 rounded-lg bg-primary hover:bg-primary-hover text-primary-fg text-xs font-semibold transition-colors duration-150 flex items-center gap-1 shrink-0"
        >
          <span>Buka</span>
          <ChevronRight className="w-3.5 h-3.5" strokeWidth={2} aria-hidden="true" />
        </Link>
      </div>

      {/* 4. Transaksi Terbaru */}
      <RecentTransactions />
    </div>
  );
}

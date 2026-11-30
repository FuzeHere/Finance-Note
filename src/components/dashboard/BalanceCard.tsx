'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowDownLeft, ArrowUpRight, Eye, EyeOff, Plus, Receipt } from 'lucide-react';
import { formatIDR } from '../../lib/finance/currency';
import { useFinance } from '../../lib/store/financeContext';
import { getMonthRange } from '../../lib/finance/dates';
import { calculatePeriodCashFlow } from '../../lib/finance/calculations';

export function BalanceCard() {
  const { totalBalance, transactions, openAddModal } = useFinance();
  const [showBalance, setShowBalance] = React.useState(true);

  const monthRange = getMonthRange(new Date());
  const monthFlow = calculatePeriodCashFlow(
    transactions,
    monthRange.startStr,
    monthRange.endStr
  );

  return (
    <section
      aria-label="Ringkasan Saldo"
      className="w-full bg-hero text-hero-fg border border-line rounded-2xl p-5 transition-colors duration-200"
    >
      {/* Header Kartu */}
      <div className="flex items-center justify-between gap-2 mb-2">
        <div className="flex items-center gap-1.5">
          <span className="font-mono text-[11px] font-medium text-hero-muted tracking-widest uppercase">
            Total Kekayaan
          </span>
          <button
            onClick={() => setShowBalance(!showBalance)}
            className="w-8 h-8 rounded-lg text-hero-muted hover:text-hero-fg flex items-center justify-center transition-colors duration-150 cursor-pointer"
            aria-label={showBalance ? 'Sembunyikan Saldo' : 'Tampilkan Saldo'}
          >
            {showBalance ? (
              <EyeOff className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
            ) : (
              <Eye className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
            )}
          </button>
        </div>

        <span className="font-mono text-[11px] font-medium text-hero-muted border border-current/20 px-2.5 py-0.5 rounded-md">
          {monthRange.label}
        </span>
      </div>

      {/* Nilai Total Saldo */}
      <div className="my-1.5">
        <h2 className="text-3xl sm:text-4xl font-bold text-hero-fg tracking-tight tabular-nums">
          {showBalance ? formatIDR(totalBalance) : '••••••••'}
        </h2>
      </div>

      {/* Ringkasan Arus Kas Bulan Ini */}
      <div className="grid grid-cols-2 gap-3 pt-4 mt-4 border-t border-current/15">
        <div className="space-y-1">
          <div className="flex items-center gap-1.5 text-[11px] font-medium text-hero-muted">
            <ArrowDownLeft className="w-3.5 h-3.5" strokeWidth={2} aria-hidden="true" />
            <span>Pemasukan</span>
          </div>
          <p className="text-sm font-semibold text-hero-fg tabular-nums">
            {showBalance ? `+${formatIDR(monthFlow.totalIncome)}` : '••••••'}
          </p>
        </div>

        <div className="space-y-1 pl-3 border-l border-current/15">
          <div className="flex items-center gap-1.5 text-[11px] font-medium text-hero-muted">
            <ArrowUpRight className="w-3.5 h-3.5" strokeWidth={2} aria-hidden="true" />
            <span>Pengeluaran</span>
          </div>
          <p className="text-sm font-semibold text-hero-fg tabular-nums">
            {showBalance ? `-${formatIDR(monthFlow.totalExpense)}` : '••••••'}
          </p>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="grid grid-cols-2 gap-2.5 mt-5">
        <button
          onClick={() => openAddModal('expense')}
          className="flex items-center justify-center gap-1.5 min-h-11 px-3 rounded-xl bg-hero-fg text-hero hover:opacity-90 font-semibold text-xs transition-opacity duration-150 cursor-pointer"
        >
          <Plus className="w-4 h-4" strokeWidth={2.25} aria-hidden="true" />
          <span>Catat Cepat</span>
        </button>

        <Link
          href="/reports"
          className="flex items-center justify-center gap-1.5 min-h-11 px-3 rounded-xl border border-current/25 hover:bg-current/10 text-hero-fg font-semibold text-xs transition-colors duration-150"
        >
          <Receipt className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
          <span>Lihat Struk</span>
        </Link>
      </div>
    </section>
  );
}

'use client';

import React from 'react';
import Link from 'next/link';
import { Wallet, Building2, Smartphone, Banknote, ChevronRight, Plus } from 'lucide-react';
import { useFinance } from '../../lib/store/financeContext';
import { formatIDR } from '../../lib/finance/currency';
import { AccountType } from '../../lib/types';

export function AccountSlider() {
  const { accounts } = useFinance();

  const getAccountIcon = (type: AccountType) => {
    switch (type) {
      case 'bank':
        return <Building2 className="w-4 h-4 text-fg" strokeWidth={1.75} aria-hidden="true" />;
      case 'ewallet':
        return <Smartphone className="w-4 h-4 text-fg" strokeWidth={1.75} aria-hidden="true" />;
      case 'cash':
        return <Banknote className="w-4 h-4 text-fg" strokeWidth={1.75} aria-hidden="true" />;
      default:
        return <Wallet className="w-4 h-4 text-fg" strokeWidth={1.75} aria-hidden="true" />;
    }
  };

  return (
    <section className="w-full" aria-label="Dompet dan Rekening">
      <div className="flex items-center justify-between mb-3 px-0.5">
        <h3 className="text-sm font-semibold text-fg tracking-tight">
          Dompet &amp; Rekening
        </h3>
        <Link
          href="/accounts"
          className="text-xs font-medium text-fg-secondary hover:text-fg flex items-center gap-0.5 py-1 transition-colors duration-150"
        >
          <span>Kelola</span>
          <ChevronRight className="w-3.5 h-3.5" strokeWidth={1.75} aria-hidden="true" />
        </Link>
      </div>

      {/* Horizontal Scroll Cards */}
      <div className="flex items-stretch gap-2.5 overflow-x-auto no-scrollbar pb-1">
        {accounts.map((acc) => (
          <div
            key={acc.id}
            className="min-w-[156px] max-w-[180px] shrink-0 bg-surface hover:bg-elevated border border-line p-3.5 rounded-xl transition-colors duration-150"
          >
            <div className="flex items-center justify-between mb-2.5">
              <div className="w-8 h-8 rounded-lg bg-elevated border border-line flex items-center justify-center">
                {getAccountIcon(acc.type)}
              </div>
              <span className="font-mono text-[10px] uppercase font-medium text-fg-muted tracking-wider">
                {acc.type}
              </span>
            </div>

            <p className="text-xs font-medium text-fg-secondary truncate">{acc.name}</p>
            <p className="text-sm font-bold text-fg mt-0.5 tracking-tight tabular-nums">
              {formatIDR(acc.currentBalance ?? acc.initialBalance)}
            </p>
          </div>
        ))}

        {/* Tombol Tambah Akun Mini */}
        <Link
          href="/accounts"
          className="min-w-[112px] shrink-0 bg-transparent hover:bg-surface border border-dashed border-line-strong p-3.5 rounded-xl flex flex-col items-center justify-center text-center text-fg-muted hover:text-fg transition-colors duration-150"
        >
          <div className="w-8 h-8 rounded-lg bg-surface border border-line flex items-center justify-center mb-1.5 text-fg">
            <Plus className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
          </div>
          <span className="text-xs font-medium">Tambah</span>
        </Link>
      </div>
    </section>
  );
}

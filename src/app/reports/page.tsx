'use client';

import React, { useState, useMemo } from 'react';
import { ChevronLeft, ChevronRight, Calendar } from 'lucide-react';
import { useFinance } from '../../lib/store/financeContext';
import { ReceiptCard } from '../../components/finance/ReceiptCard';
import {
  generateWeeklyReceipt,
  generateMonthlyReceipt,
  generateYearlyReceipt,
} from '../../lib/finance/reports';

type ReportPeriodType = 'weekly' | 'monthly' | 'yearly';

export default function ReportsPage() {
  const { transactions, categories, accounts, isLoaded } = useFinance();

  const [periodType, setPeriodType] = useState<ReportPeriodType>('monthly');
  const [currentDate, setCurrentDate] = useState<Date>(new Date());

  const handlePrevPeriod = () => {
    const next = new Date(currentDate);
    if (periodType === 'weekly') {
      next.setDate(next.getDate() - 7);
    } else if (periodType === 'monthly') {
      next.setMonth(next.getMonth() - 1);
    } else if (periodType === 'yearly') {
      next.setFullYear(next.getFullYear() - 1);
    }
    setCurrentDate(next);
  };

  const handleNextPeriod = () => {
    const next = new Date(currentDate);
    if (periodType === 'weekly') {
      next.setDate(next.getDate() + 7);
    } else if (periodType === 'monthly') {
      next.setMonth(next.getMonth() + 1);
    } else if (periodType === 'yearly') {
      next.setFullYear(next.getFullYear() + 1);
    }
    setCurrentDate(next);
  };

  const handleResetToCurrent = () => {
    setCurrentDate(new Date());
  };

  const activeReport = useMemo(() => {
    if (periodType === 'weekly') {
      return generateWeeklyReceipt(transactions, categories, currentDate);
    }
    if (periodType === 'monthly') {
      return generateMonthlyReceipt(transactions, categories, currentDate);
    }
    return generateYearlyReceipt(transactions, categories, currentDate);
  }, [transactions, categories, periodType, currentDate]);

  if (!isLoaded) {
    return (
      <div className="w-full max-w-md mx-auto px-4 py-4 pb-24 space-y-4">
        <div className="h-12 rounded-xl bg-surface animate-pulse border border-line" />
        <div className="h-96 rounded-xl bg-surface animate-pulse border border-line" />
      </div>
    );
  }

  return (
    <div className="w-full max-w-md mx-auto px-4 py-4 pb-24 space-y-4">
      {/* Header Halaman */}
      <div className="flex items-center justify-between gap-2">
        <div>
          <h1 className="text-xl font-bold text-fg tracking-tight">
            Struk Keuangan
          </h1>
          <p className="text-xs text-fg-muted">
            Laporan otomatis bergaya struk digital
          </p>
        </div>

        <button
          onClick={handleResetToCurrent}
          className="min-h-10 px-3.5 rounded-xl bg-surface hover:bg-elevated border border-line text-xs font-semibold text-fg transition-colors duration-150 cursor-pointer"
        >
          Hari Ini
        </button>
      </div>

      {/* Segmented Period Switcher (Weekly / Monthly / Yearly) */}
      <div className="grid grid-cols-3 gap-1 p-1 bg-surface rounded-xl border border-line">
        {(
          [
            { id: 'weekly', label: 'Mingguan' },
            { id: 'monthly', label: 'Bulanan' },
            { id: 'yearly', label: 'Tahunan' },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            onClick={() => setPeriodType(tab.id)}
            className={`min-h-10 text-xs font-semibold rounded-lg transition-colors duration-150 cursor-pointer ${
              periodType === tab.id
                ? 'bg-primary text-primary-fg'
                : 'text-fg-secondary hover:text-fg'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Navigasi Periode */}
      <div className="flex items-center justify-between bg-surface p-1.5 rounded-xl border border-line">
        <button
          onClick={handlePrevPeriod}
          className="w-10 h-10 rounded-lg bg-elevated/70 hover:bg-elevated text-fg flex items-center justify-center transition-colors duration-150 cursor-pointer"
          aria-label="Periode Sebelumnya"
        >
          <ChevronLeft className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
        </button>

        <div className="flex items-center gap-2 text-xs font-semibold text-fg text-center">
          <Calendar className="w-4 h-4 text-fg-muted" strokeWidth={1.75} aria-hidden="true" />
          <span>{activeReport.dateRangeLabel}</span>
        </div>

        <button
          onClick={handleNextPeriod}
          className="w-10 h-10 rounded-lg bg-elevated/70 hover:bg-elevated text-fg flex items-center justify-center transition-colors duration-150 cursor-pointer"
          aria-label="Periode Berikutnya"
        >
          <ChevronRight className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
        </button>
      </div>

      {/* Kartu Struk Keuangan Digital */}
      <ReceiptCard report={activeReport} accounts={accounts} />
    </div>
  );
}

'use client';

import React, { useRef, useState } from 'react';
import { toPng } from 'html-to-image';
import { Download, Copy, Check, TrendingUp, TrendingDown, Info } from 'lucide-react';
import { ReceiptReport, Account } from '../../lib/types';
import { formatIDR, formatSignedIDR } from '../../lib/finance/currency';
import { useTheme } from '../../lib/store/themeContext';
import { CategoryIcon } from '../common/CategoryIcon';

interface ReceiptCardProps {
  report: ReceiptReport;
  accounts?: Account[];
}

export function ReceiptCard({ report, accounts = [] }: ReceiptCardProps) {
  const receiptRef = useRef<HTMLDivElement>(null);
  const { theme } = useTheme();
  const [copied, setCopied] = useState(false);
  const [isExporting, setIsExporting] = useState(false);

  const generateShareText = () => {
    let text = `${report.periodLabel} (${report.dateRangeLabel})\n`;
    text += `━━━━━━━━━━━━━━━━━━━━━\n`;
    text += `Pemasukan: +${formatIDR(report.totalIncome)}\n`;
    text += `Pengeluaran: -${formatIDR(report.totalExpense)}\n`;
    text += `Transfer antar akun: ${formatIDR(report.totalTransfers)}\n`;
    text += `Arus Kas Bersih: ${formatSignedIDR(report.netCashFlow, report.netCashFlow >= 0 ? 'income' : 'expense')}\n`;

    if (report.savingsRate !== null) {
      text += `Rasio Tabungan: ${report.savingsRate}%\n`;
    }

    text += `\nPengeluaran Terbesar:\n`;
    report.topCategories.forEach((cat, idx) => {
      text += `${idx + 1}. ${cat.categoryName}: ${formatIDR(cat.totalAmount)} (${cat.percentage}%)\n`;
    });
    text += `\nRincian transaksi (${report.transactionDetails.length}):\n`;
    report.transactionDetails.forEach((tx) => {
      text += `${tx.date} • ${tx.title} • ${formatIDR(tx.amount)}\n`;
    });

    if (report.insights.length > 0) {
      text += `\nCatatan: ${report.insights[0]}\n`;
    }

    text += `━━━━━━━━━━━━━━━━━━━━━\n`;
    text += `Dibuat otomatis oleh DompetKu`;
    return text;
  };

  const handleCopyText = async () => {
    try {
      await navigator.clipboard.writeText(generateShareText());
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      alert('Gagal menyalin teks ke clipboard');
    }
  };

  const handleDownloadImage = async () => {
    if (!receiptRef.current) return;
    setIsExporting(true);

    try {
      const dataUrl = await toPng(receiptRef.current, {
        cacheBust: true,
        backgroundColor: theme === 'dark' ? '#1d2433' : '#eff6ee',
        pixelRatio: 2,
      });

      const link = document.createElement('a');
      link.download = `struk-${report.type}-${report.startDate}.png`;
      link.href = dataUrl;
      link.click();
    } catch (e) {
      console.error('Gagal mengekspor gambar struk:', e);
      alert('Gagal membuat gambar struk. Anda dapat menggunakan tombol salin teks.');
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="w-full max-w-sm mx-auto my-2">
      {/* Container Struk Fisik Thermal (#eff6ee paper + #273043 ink + #9197ae dividers) */}
      <div
        ref={receiptRef}
        className="receipt-paper rounded-xl p-5 border border-[#9197ae]/60 text-[#273043] font-sans relative overflow-hidden"
      >
        {/* Header Struk */}
        <div className="text-center pb-2">
          <div className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-[#273043] text-[#eff6ee] font-bold text-xs mb-1.5">
            DK
          </div>
          <h2 className="text-xs font-bold tracking-widest uppercase text-[#273043]">
            DOMPETKU PERSONAL FINANCE
          </h2>
          <p className="text-[10px] text-[#273043]/70 tracking-wider uppercase font-mono mt-0.5">
            {report.periodLabel}
          </p>
          <p className="text-xs font-semibold text-[#273043] mt-0.5">
            {report.dateRangeLabel}
          </p>
        </div>

        <div className="receipt-dashed-divider" />

        {/* Ringkasan Arus Kas */}
        <div className="space-y-1.5 text-xs receipt-mono">
          <div className="flex justify-between items-center text-[#273043]">
            <span className="font-semibold">PEMASUKAN</span>
            <span className="font-bold">+{formatIDR(report.totalIncome, false)}</span>
          </div>
          <div className="flex justify-between items-center text-[#273043]/80">
            <span className="font-semibold">PENGELUARAN</span>
            <span className="font-bold">-{formatIDR(report.totalExpense, false)}</span>
          </div>
          <div className="flex justify-between items-center text-[#273043]/65">
            <span className="font-semibold">TRANSFER ANTAR AKUN</span>
            <span className="font-semibold">{formatIDR(report.totalTransfers, false)}</span>
          </div>

          <div className="receipt-dotted-divider" />

          <div className="flex justify-between items-center pt-0.5 font-bold text-sm text-[#273043]">
            <span>SISA KAS (NET)</span>
            <span>
              {formatSignedIDR(report.netCashFlow, report.netCashFlow >= 0 ? 'income' : 'expense')}
            </span>
          </div>

          {report.savingsRate !== null && (
            <div className="flex justify-between items-center text-[11px] text-[#273043]/75 pt-1">
              <span>RASIO TABUNGAN</span>
              <span className="font-bold text-[#273043]">{report.savingsRate}%</span>
            </div>
          )}
        </div>

        <div className="receipt-dotted-divider" />

        <section>
          <h3 className="mb-2 text-[10px] font-bold uppercase tracking-wider text-[#273043]/65">
            Rincian Pemasukan
          </h3>
          {report.incomeCategories.length ? (
            report.incomeCategories.map((cat) => (
              <div key={cat.categoryId} className="flex justify-between items-center gap-2 py-1 text-xs">
                <span className="flex items-center gap-1.5 truncate text-[#273043]">
                  <CategoryIcon icon={cat.categoryIcon} categoryId={cat.categoryId} type="income" className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">{cat.categoryName}</span>
                  <span className="text-[#273043]/60 font-mono text-[10px]">({cat.count}x)</span>
                </span>
                <span className="shrink-0 font-semibold receipt-mono text-[#273043]">
                  {formatIDR(cat.totalAmount)}
                </span>
              </div>
            ))
          ) : (
            <p className="text-xs italic text-[#273043]/55">Tidak ada pemasukan.</p>
          )}
        </section>

        <div className="receipt-dashed-divider" />

        {/* Top Kategori Pengeluaran */}
        <div>
          <div className="flex justify-between items-center text-[10px] font-bold text-[#273043]/65 uppercase tracking-wider mb-2">
            <span>Kategori Pengeluaran</span>
            <span>{report.transactionCount} Transaksi</span>
          </div>

          {report.topCategories.length === 0 ? (
            <p className="text-xs text-[#273043]/55 italic text-center py-2">
              Tidak ada pengeluaran pada periode ini.
            </p>
          ) : (
            <div className="space-y-2.5">
              {report.topCategories.map((cat) => (
                <div key={cat.categoryId} className="text-xs">
                  <div className="flex justify-between items-center mb-1 gap-2">
                    <span className="flex items-center gap-1.5 font-medium text-[#273043] truncate">
                      <CategoryIcon icon={cat.categoryIcon} categoryId={cat.categoryId} type="expense" className="w-3.5 h-3.5 shrink-0" />
                      <span className="truncate">{cat.categoryName}</span>
                    </span>
                    <span className="font-bold text-[#273043] receipt-mono shrink-0">
                      {formatIDR(cat.totalAmount)}
                    </span>
                  </div>
                  <div className="w-full bg-[#9197ae]/30 rounded-full h-1.5 overflow-hidden">
                    <div
                      className="bg-[#273043] h-1.5 rounded-full"
                      style={{ width: `${Math.min(cat.percentage, 100)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Pengeluaran Terbesar */}
        {report.largestExpense && (
          <>
            <div className="receipt-dotted-divider" />
            <div className="text-[11px] text-[#273043]/80">
              <span className="font-semibold text-[#273043]">Transaksi Terbesar: </span>
              <span>
                {report.largestExpense.title} ({formatIDR(report.largestExpense.amount)})
              </span>
            </div>
          </>
        )}

        <div className="receipt-dashed-divider" />

        <section>
          <div className="mb-2 flex justify-between text-[10px] font-bold uppercase tracking-wider text-[#273043]/65">
            <h3>Buku Transaksi</h3>
            <span className="font-mono">{report.transactionDetails.length} baris</span>
          </div>
          {report.transactionDetails.length ? (
            <div className="space-y-1">
              {report.transactionDetails.map((tx) => {
                const account = accounts.find((item) => item.id === tx.accountId);
                const label = tx.type === 'income' ? 'Masuk' : tx.type === 'expense' ? 'Keluar' : 'Transfer';
                return (
                  <div key={tx.id} className="border-b border-dashed border-[#9197ae]/45 py-1.5 text-[11px]">
                    <div className="flex items-start justify-between gap-2">
                      <span className="min-w-0 truncate font-semibold text-[#273043]">{tx.title}</span>
                      <span
                        className={`shrink-0 font-bold receipt-mono ${
                          tx.type === 'income' ? 'text-[#273043]' : 'text-[#273043]/75'
                        }`}
                      >
                        {tx.type === 'income' ? '+' : tx.type === 'expense' ? '−' : ''}
                        {formatIDR(tx.amount, false)}
                      </span>
                    </div>
                    <div className="mt-0.5 flex justify-between gap-2 text-[10px] text-[#273043]/65">
                      <span>
                        {new Date(`${tx.date}T00:00:00`).toLocaleDateString('id-ID')} · {label}
                      </span>
                      <span className="truncate">{account?.name || 'Akun'}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="text-xs italic text-[#273043]/55">Tidak ada transaksi periode ini.</p>
          )}
        </section>

        {/* Perbandingan Periode */}
        {report.expenseComparison.status !== 'no_history' && report.expenseComparison.percentageChange !== null && (
          <>
            <div className="receipt-dotted-divider" />
            <div className="flex items-center justify-between text-[11px] text-[#273043]">
              <span className="text-[#273043]/75">vs Periode Sebelumnya:</span>
              <span className="font-bold flex items-center gap-1">
                {report.expenseComparison.status === 'decreased' ? (
                  <TrendingDown className="w-3.5 h-3.5" strokeWidth={2} aria-hidden="true" />
                ) : (
                  <TrendingUp className="w-3.5 h-3.5" strokeWidth={2} aria-hidden="true" />
                )}
                {report.expenseComparison.status === 'decreased' ? 'Hemat' : 'Naik'}{' '}
                {report.expenseComparison.percentageChange}%
              </span>
            </div>
          </>
        )}

        <div className="receipt-dashed-divider" />

        {/* Factual Data Insights */}
        {report.insights.length > 0 && (
          <div className="bg-[#9197ae]/15 p-2.5 rounded-lg border border-[#9197ae]/35 text-[11px] text-[#273043] mb-3 flex items-start gap-2">
            <Info className="w-4 h-4 text-[#273043] shrink-0 mt-0.5" strokeWidth={1.75} aria-hidden="true" />
            <p className="leading-snug">{report.insights[0]}</p>
          </div>
        )}

        {/* Footer & Barcode Struk */}
        <div className="text-center pt-1">
          <div className="flex justify-center items-center gap-[2px] h-7 my-1 opacity-85" aria-hidden="true">
            {[3, 1, 2, 4, 1, 3, 2, 1, 4, 2, 1, 3, 2, 4, 1, 2, 3, 1, 2, 4, 1, 3, 2, 1].map((w, i) => (
              <div
                key={i}
                className="bg-[#273043] h-full"
                style={{ width: `${w}px` }}
              />
            ))}
          </div>
          <p className="text-[10px] text-[#273043]/65 font-mono tracking-widest">
            NO: {report.id.toUpperCase()}
          </p>
          <p className="text-[10px] text-[#273043]/60 mt-0.5">
            Diterbitkan: {new Date(report.generatedAt).toLocaleString('id-ID')}
          </p>
        </div>
      </div>

      {/* Action Buttons: Bagikan & Simpan Gambar */}
      <div className="grid grid-cols-2 gap-2.5 mt-3">
        <button
          onClick={handleCopyText}
          className="flex items-center justify-center gap-1.5 min-h-11 px-3 rounded-xl bg-surface hover:bg-elevated text-fg text-xs font-semibold border border-line transition-colors duration-150 cursor-pointer"
        >
          {copied ? (
            <>
              <Check className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
              <span>Tersalin!</span>
            </>
          ) : (
            <>
              <Copy className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
              <span>Salin Ringkasan</span>
            </>
          )}
        </button>

        <button
          onClick={handleDownloadImage}
          disabled={isExporting}
          className="flex items-center justify-center gap-1.5 min-h-11 px-3 rounded-xl bg-primary hover:bg-primary-hover text-primary-fg text-xs font-semibold transition-colors duration-150 cursor-pointer disabled:opacity-50"
        >
          <Download className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
          <span>{isExporting ? 'Memproses...' : 'Simpan Gambar'}</span>
        </button>
      </div>
    </div>
  );
}

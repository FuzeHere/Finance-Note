'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, Receipt, ArrowLeftRight, CreditCard, Plus } from 'lucide-react';
import { useFinance } from '../../lib/store/financeContext';

export function BottomNav() {
  const pathname = usePathname();
  const { openAddModal } = useFinance();

  const navLinkClass = (active: boolean) =>
    `flex flex-col items-center justify-center flex-1 min-h-12 py-1.5 rounded-xl transition-colors duration-150 ${
      active ? 'text-fg font-semibold' : 'text-fg-muted hover:text-fg'
    }`;

  return (
    <nav
      aria-label="Navigasi utama"
      className="fixed bottom-0 left-0 right-0 z-40 bg-surface/95 backdrop-blur-md border-t border-line safe-area-bottom"
    >
      <div className="max-w-md mx-auto px-3 h-16 flex items-center justify-between gap-1">
        <Link href="/" className={navLinkClass(pathname === '/')}>
          <Home className="w-5 h-5 mb-0.5" strokeWidth={pathname === '/' ? 2.25 : 1.75} aria-hidden="true" />
          <span className="text-[11px]">Beranda</span>
        </Link>

        <Link href="/transactions" className={navLinkClass(pathname === '/transactions')}>
          <ArrowLeftRight
            className="w-5 h-5 mb-0.5"
            strokeWidth={pathname === '/transactions' ? 2.25 : 1.75}
            aria-hidden="true"
          />
          <span className="text-[11px]">Riwayat</span>
        </Link>

        <div className="flex-1 flex justify-center px-1">
          <button
            onClick={() => openAddModal('expense')}
            className="h-11 px-4 rounded-xl bg-primary hover:bg-primary-hover text-primary-fg flex items-center justify-center gap-1.5 text-xs font-semibold transition-colors duration-150 cursor-pointer"
            aria-label="Catat Transaksi Baru"
          >
            <Plus className="w-4 h-4" strokeWidth={2.25} aria-hidden="true" />
            <span>Catat</span>
          </button>
        </div>

        <Link href="/reports" className={navLinkClass(pathname === '/reports')}>
          <Receipt
            className="w-5 h-5 mb-0.5"
            strokeWidth={pathname === '/reports' ? 2.25 : 1.75}
            aria-hidden="true"
          />
          <span className="text-[11px]">Struk</span>
        </Link>

        <Link href="/accounts" className={navLinkClass(pathname === '/accounts')}>
          <CreditCard
            className="w-5 h-5 mb-0.5"
            strokeWidth={pathname === '/accounts' ? 2.25 : 1.75}
            aria-hidden="true"
          />
          <span className="text-[11px]">Dompet</span>
        </Link>
      </div>
    </nav>
  );
}

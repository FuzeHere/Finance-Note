'use client';

import React from 'react';
import { usePathname } from 'next/navigation';
import { FinanceProvider, useFinance } from '../../lib/store/financeContext';
import { ThemeProvider } from '../../lib/store/themeContext';
import { AppUpdateProvider } from '../../lib/updater/appUpdateContext';
import { Navbar } from './Navbar';
import { BottomNav } from './BottomNav';
import { TransactionModal } from '../finance/TransactionModal';
import { ProfileModal } from '../profile/ProfileModal';
import { ResetAllDataModal } from '../common/ResetAllDataModal';
import { AppUpdateModal } from '../common/AppUpdateModal';

function AppContent({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { isAddModalOpen, closeAddModal, initialModalType } = useFinance();

  if (pathname === '/login' || pathname === '/register') return <>{children}</>;

  return (
    <div className="min-h-screen flex flex-col antialiased bg-canvas text-fg transition-colors duration-200">
      <Navbar />
      <main className="flex-1 w-full max-w-md mx-auto">
        {children}
      </main>
      <BottomNav />
      <TransactionModal
        isOpen={isAddModalOpen}
        onClose={closeAddModal}
        initialType={initialModalType}
      />
      <ProfileModal />
      <ResetAllDataModal />
      <AppUpdateModal />
    </div>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider>
      <FinanceProvider>
        <AppUpdateProvider>
          <AppContent>{children}</AppContent>
        </AppUpdateProvider>
      </FinanceProvider>
    </ThemeProvider>
  );
}

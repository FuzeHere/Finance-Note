'use client';

import React from 'react';
import {
  Award,
  BookOpen,
  Briefcase,
  Car,
  Coffee,
  Coins,
  Gamepad2,
  Gift,
  HeartPulse,
  Home,
  Laptop,
  Package,
  PawPrint,
  Plane,
  Receipt,
  ShoppingBag,
  TrendingUp,
  Utensils,
  Wallet,
  Zap,
  type LucideIcon,
} from 'lucide-react';

export const EXPENSE_ICON_OPTIONS = [
  'utensils',
  'car',
  'shopping-bag',
  'zap',
  'gamepad',
  'heart-pulse',
  'book-open',
  'coffee',
  'home',
  'paw',
  'plane',
  'package',
] as const;

export const INCOME_ICON_OPTIONS = [
  'briefcase',
  'laptop',
  'gift',
  'trending-up',
  'wallet',
  'award',
  'coins',
  'receipt',
] as const;

const ICON_MAP: Record<string, LucideIcon> = {
  // Vector keys
  utensils: Utensils,
  car: Car,
  'shopping-bag': ShoppingBag,
  zap: Zap,
  gamepad: Gamepad2,
  'heart-pulse': HeartPulse,
  'book-open': BookOpen,
  coffee: Coffee,
  home: Home,
  paw: PawPrint,
  plane: Plane,
  package: Package,
  briefcase: Briefcase,
  laptop: Laptop,
  gift: Gift,
  'trending-up': TrendingUp,
  wallet: Wallet,
  award: Award,
  coins: Coins,
  receipt: Receipt,

  // Default category IDs
  'cat-makan': Utensils,
  'cat-transport': Car,
  'cat-belanja': ShoppingBag,
  'cat-tagihan': Zap,
  'cat-hiburan': Gamepad2,
  'cat-kesehatan': HeartPulse,
  'cat-pendidikan': BookOpen,
  'cat-lain-keluar': Package,
  'cat-gaji': Briefcase,
  'cat-freelance': Laptop,
  'cat-bonus': Gift,
  'cat-investasi': TrendingUp,
  'cat-lain-masuk': Wallet,

  // Legacy emoji fallbacks for existing user data
  '🍔': Utensils,
  '🛵': Car,
  '🛍️': ShoppingBag,
  '⚡': Zap,
  '🎮': Gamepad2,
  '💊': HeartPulse,
  '📚': BookOpen,
  '☕': Coffee,
  '🏠': Home,
  '🐾': PawPrint,
  '✈️': Plane,
  '📦': Package,
  '💼': Briefcase,
  '💻': Laptop,
  '🎁': Gift,
  '📈': TrendingUp,
  '💰': Wallet,
  '🏆': Award,
  '🪙': Coins,
  '🧾': Receipt,
};

interface CategoryIconProps {
  icon?: string;
  categoryId?: string;
  type?: 'income' | 'expense' | 'transfer';
  className?: string;
  strokeWidth?: number;
}

export function CategoryIcon({
  icon,
  categoryId,
  type,
  className = 'w-4 h-4',
  strokeWidth = 1.75,
}: CategoryIconProps) {
  const IconComponent =
    (icon && ICON_MAP[icon]) ||
    (categoryId && ICON_MAP[categoryId]) ||
    (type === 'income' ? Wallet : Package);

  return <IconComponent className={className} strokeWidth={strokeWidth} aria-hidden="true" />;
}

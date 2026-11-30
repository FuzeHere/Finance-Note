'use client';

import React, { useState } from 'react';
import { X, Plus, Pencil, Trash2, Check, AlertCircle } from 'lucide-react';
import { useFinance } from '../../lib/store/financeContext';
import { Category } from '../../lib/types';
import {
  CategoryIcon,
  EXPENSE_ICON_OPTIONS,
  INCOME_ICON_OPTIONS,
} from '../common/CategoryIcon';

interface CategoryManagerModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialType?: 'income' | 'expense';
}

const PRESET_COLORS = ['#273043', '#3b465e', '#55607a', '#737b94', '#9197ae'];

function CategoryManagerContent({
  onClose,
  initialType = 'expense',
}: {
  onClose: () => void;
  initialType?: 'income' | 'expense';
}) {
  const { categories, transactions, addCategory, updateCategory, deleteCategory } = useFinance();

  const defaultIconForType = (t: 'expense' | 'income') =>
    t === 'expense' ? EXPENSE_ICON_OPTIONS[0] : INCOME_ICON_OPTIONS[0];

  const [activeType, setActiveType] = useState<'expense' | 'income'>(initialType);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [name, setName] = useState('');
  const [icon, setIcon] = useState<string>(defaultIconForType(initialType));
  const [color, setColor] = useState<string>(PRESET_COLORS[0]);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState('');

  const filteredCategories = categories.filter((c) => c.type === activeType);
  const iconOptions = activeType === 'expense' ? EXPENSE_ICON_OPTIONS : INCOME_ICON_OPTIONS;

  const resetForm = (nextType: 'expense' | 'income' = activeType) => {
    setEditingCategory(null);
    setName('');
    setIcon(defaultIconForType(nextType));
    setColor(PRESET_COLORS[0]);
    setErrorMessage('');
  };

  const handleTabChange = (nextType: 'expense' | 'income') => {
    setActiveType(nextType);
    setConfirmDeleteId(null);
    resetForm(nextType);
  };

  const handleStartEdit = (cat: Category) => {
    setEditingCategory(cat);
    setName(cat.name);
    setIcon(cat.icon);
    setColor(cat.color);
    setConfirmDeleteId(null);
    setErrorMessage('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      setErrorMessage('Nama kategori tidak boleh kosong.');
      return;
    }

    const finalIcon = icon.trim() || defaultIconForType(activeType);

    if (editingCategory) {
      updateCategory({
        ...editingCategory,
        name: trimmed,
        icon: finalIcon,
        color,
      });
    } else {
      addCategory({
        name: trimmed,
        type: activeType,
        icon: finalIcon,
        color,
      });
    }

    resetForm(activeType);
  };

  const handleDelete = (id: string) => {
    const res = deleteCategory(id);
    setConfirmDeleteId(null);
    if (!res.success) {
      setErrorMessage(res.message || 'Gagal menghapus kategori.');
      return;
    }
    if (editingCategory?.id === id) {
      resetForm(activeType);
    }
  };

  return (
    <div
      className="w-full max-w-md bg-surface border-t sm:border border-line rounded-t-2xl sm:rounded-2xl p-5 shadow-xl max-h-[90vh] flex flex-col animate-in slide-in-from-bottom duration-200 text-fg"
      role="dialog"
      aria-modal="true"
      aria-label="Kelola Kategori"
    >
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-line shrink-0">
        <div>
          <h2 className="text-base font-bold text-fg">Kelola Kategori</h2>
          <p className="text-[11px] text-fg-muted">Tambah, ubah, atau hapus kategori transaksi</p>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="w-9 h-9 rounded-lg text-fg-muted hover:text-fg hover:bg-elevated flex items-center justify-center transition-colors cursor-pointer"
          aria-label="Tutup"
        >
          <X className="w-5 h-5" strokeWidth={1.75} aria-hidden="true" />
        </button>
      </div>

      {/* Tabs Pengeluaran / Pemasukan */}
      <div className="grid grid-cols-2 gap-1 p-1 bg-elevated rounded-xl my-3 border border-line shrink-0">
        <button
          type="button"
          onClick={() => handleTabChange('expense')}
          className={`min-h-10 text-xs font-semibold rounded-lg transition-colors duration-150 cursor-pointer ${
            activeType === 'expense'
              ? 'bg-primary text-primary-fg'
              : 'text-fg-secondary hover:text-fg'
          }`}
        >
          Pengeluaran
        </button>
        <button
          type="button"
          onClick={() => handleTabChange('income')}
          className={`min-h-10 text-xs font-semibold rounded-lg transition-colors duration-150 cursor-pointer ${
            activeType === 'income'
              ? 'bg-primary text-primary-fg'
              : 'text-fg-secondary hover:text-fg'
          }`}
        >
          Pemasukan
        </button>
      </div>

      {errorMessage && (
        <div
          role="alert"
          className="mb-3 p-2.5 rounded-xl bg-elevated border border-line-strong flex items-center gap-2 text-xs text-fg shrink-0"
        >
          <AlertCircle className="w-4 h-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* Form Tambah / Ubah */}
      <form onSubmit={handleSubmit} className="bg-canvas border border-line rounded-xl p-3.5 space-y-3 mb-3 shrink-0">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-fg">
            {editingCategory ? `Ubah: ${editingCategory.name}` : 'Tambah Kategori Baru'}
          </span>
          {editingCategory && (
            <button
              type="button"
              onClick={() => resetForm(activeType)}
              className="text-[11px] font-medium text-fg-muted hover:text-fg cursor-pointer"
            >
              Batal ubah
            </button>
          )}
        </div>

        <div className="flex gap-2">
          <div
            className="w-11 h-11 rounded-xl bg-surface border border-line flex items-center justify-center shrink-0 text-fg"
            aria-label="Pratinjau ikon"
          >
            <CategoryIcon icon={icon} type={activeType} className="w-5 h-5" />
          </div>
          <input
            type="text"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (errorMessage) setErrorMessage('');
            }}
            placeholder="Nama kategori (mis: Kopi & Snack)"
            maxLength={32}
            className="flex-1 min-h-11 bg-surface border border-line rounded-xl px-3 py-2 text-xs text-fg placeholder:text-fg-muted focus:outline-none focus:border-line-strong"
          />
          <button
            type="submit"
            className="min-h-11 px-3.5 rounded-xl bg-primary hover:bg-primary-hover text-primary-fg text-xs font-semibold flex items-center gap-1 transition-colors cursor-pointer shrink-0"
          >
            {editingCategory ? (
              <Check className="w-4 h-4" strokeWidth={2.25} aria-hidden="true" />
            ) : (
              <Plus className="w-4 h-4" strokeWidth={2.25} aria-hidden="true" />
            )}
            <span>{editingCategory ? 'Simpan' : 'Tambah'}</span>
          </button>
        </div>

        {/* Pilihan Ikon Vektor */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
          {iconOptions.map((opt) => (
            <button
              key={opt}
              type="button"
              onClick={() => setIcon(opt)}
              aria-label={`Pilih ikon ${opt}`}
              className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 border transition-colors cursor-pointer ${
                icon === opt
                  ? 'bg-primary text-primary-fg border-primary'
                  : 'bg-surface border-line text-fg-secondary hover:bg-elevated hover:text-fg'
              }`}
            >
              <CategoryIcon icon={opt} type={activeType} className="w-4 h-4" />
            </button>
          ))}
        </div>

        {/* Pilihan Tone */}
        <div className="flex items-center gap-2">
          <span className="text-[11px] font-medium text-fg-muted">Nuansa:</span>
          {PRESET_COLORS.map((swatch) => (
            <button
              key={swatch}
              type="button"
              onClick={() => setColor(swatch)}
              className={`w-6 h-6 rounded-full border border-line transition-opacity cursor-pointer ${
                color === swatch ? 'ring-2 ring-fg ring-offset-2 ring-offset-canvas opacity-100' : 'opacity-70 hover:opacity-100'
              }`}
              style={{ backgroundColor: swatch }}
              aria-label={`Pilih nuansa ${swatch}`}
            />
          ))}
        </div>
      </form>

      {/* Daftar Kategori */}
      <div className="overflow-y-auto no-scrollbar space-y-2 pr-0.5 flex-1">
        {filteredCategories.map((cat) => {
          const usageCount = transactions.filter((t) => t.categoryId === cat.id).length;
          const canDelete = filteredCategories.length > 1;
          const isConfirmingDelete = confirmDeleteId === cat.id;

          return (
            <div
              key={cat.id}
              className={`flex items-center justify-between p-3 rounded-xl border transition-colors ${
                editingCategory?.id === cat.id
                  ? 'bg-elevated border-line-strong'
                  : 'bg-canvas border-line hover:bg-elevated/60'
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-surface border border-line flex items-center justify-center shrink-0 text-fg">
                  <CategoryIcon icon={cat.icon} categoryId={cat.id} type={cat.type} className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-fg truncate">{cat.name}</p>
                  <p className="text-[11px] text-fg-muted tabular-nums">
                    {usageCount > 0 ? `Dipakai di ${usageCount} transaksi` : 'Belum ada transaksi'}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1 shrink-0 pl-2">
                {isConfirmingDelete ? (
                  <>
                    <button
                      type="button"
                      onClick={() => handleDelete(cat.id)}
                      className="min-h-8 px-2.5 rounded-lg bg-primary text-primary-fg text-[11px] font-semibold cursor-pointer"
                    >
                      Hapus
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(null)}
                      className="min-h-8 px-2.5 rounded-lg bg-elevated text-fg text-[11px] font-medium cursor-pointer"
                    >
                      Batal
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() => handleStartEdit(cat)}
                      className="w-9 h-9 rounded-lg flex items-center justify-center text-fg-muted hover:text-fg hover:bg-elevated transition-colors cursor-pointer"
                      aria-label={`Ubah kategori ${cat.name}`}
                      title="Ubah"
                    >
                      <Pencil className="w-3.5 h-3.5" strokeWidth={1.75} aria-hidden="true" />
                    </button>
                    {canDelete && (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(cat.id)}
                        className="w-9 h-9 rounded-lg flex items-center justify-center text-fg-muted hover:text-fg hover:bg-elevated transition-colors cursor-pointer"
                        aria-label={`Hapus kategori ${cat.name}`}
                        title="Hapus"
                      >
                        <Trash2 className="w-3.5 h-3.5" strokeWidth={1.75} aria-hidden="true" />
                      </button>
                    )}
                  </>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function CategoryManagerModal({ isOpen, onClose, initialType = 'expense' }: CategoryManagerModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[var(--scrim)] backdrop-blur-xs animate-in fade-in duration-150">
      <CategoryManagerContent key={initialType} onClose={onClose} initialType={initialType} />
    </div>
  );
}

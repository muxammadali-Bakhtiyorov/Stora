import React from 'react';
import type {Translations} from '../i18n/translations';
import {formatQuantity} from '../utils/format';

interface StockLabelProps {
  stock: number;
  trackStock?: boolean;
  unit?: string;
  overlay?: boolean;
  t: Translations;
}

export const StockLabel: React.FC<StockLabelProps> = ({
  stock,
  trackStock = true,
  unit,
  overlay = false,
  t,
}) => {
  // Unitless / untracked product
  if (trackStock === false) {
    if (overlay) return null;
    return <span className="text-[11px] font-medium text-muted">{t.stock.noUnitLimit}</span>;
  }

  const qty = Number(stock) || 0;
  const formatted = formatQuantity(qty, unit);

  if (overlay) {
    if (qty <= 0) {
      return (
        <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] sm:text-[11px] font-semibold bg-white/95 text-rose-700 dark:bg-[#0B1528]/90 dark:text-rose-300 backdrop-blur-sm shadow-sm tabular-nums">
          {t.stock.outShort}
        </span>
      );
    }
    if (qty <= 5) {
      return (
        <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] sm:text-[11px] font-semibold bg-white/95 text-amber-700 dark:bg-[#0B1528]/90 dark:text-[#E3C17B] backdrop-blur-sm shadow-sm tabular-nums">
          {t.stock.left(formatted)}
        </span>
      );
    }
    return (
      <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] sm:text-[11px] font-semibold bg-white/95 text-emerald-700 dark:bg-[#0B1528]/90 dark:text-emerald-300 backdrop-blur-sm shadow-sm tabular-nums">
        {formatted}
      </span>
    );
  }

  if (qty <= 0) {
    return <span className="text-[11px] sm:text-xs font-medium text-rose-700 dark:text-rose-300 tabular-nums">{t.stock.outOfStock}</span>;
  }
  if (qty <= 5) {
    return <span className="text-[11px] sm:text-xs font-medium text-amber-700 dark:text-[#E3C17B] tabular-nums">{t.stock.left(formatted)}</span>;
  }
  return <span className="text-[11px] sm:text-xs font-medium text-emerald-700 dark:text-emerald-300 tabular-nums">{t.stock.inStock(formatted)}</span>;
};

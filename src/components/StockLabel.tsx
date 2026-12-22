import React from 'react';
import {formatQuantity} from '../utils/format';

interface StockLabelProps {
  stock: number;
  trackStock?: boolean;
  unit?: string;
  overlay?: boolean;
}

export const StockLabel: React.FC<StockLabelProps> = ({
  stock,
  trackStock = true,
  unit,
  overlay = false,
}) => {
  // Unitless / untracked product
  if (trackStock === false) {
    if (overlay) return null;
    return <span className="text-[11px] font-medium text-muted">No unit limit</span>;
  }

  const qty = Number(stock) || 0;
  const formatted = formatQuantity(qty, unit);

  if (overlay) {
    if (qty <= 0) {
      return (
        <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] sm:text-[11px] font-semibold bg-white/95 text-rose-700 backdrop-blur-sm shadow-sm tabular-nums">
          Out
        </span>
      );
    }
    if (qty <= 5) {
      return (
        <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] sm:text-[11px] font-semibold bg-white/95 text-amber-700 backdrop-blur-sm shadow-sm tabular-nums">
          {formatted} left
        </span>
      );
    }
    return (
      <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] sm:text-[11px] font-semibold bg-white/95 text-emerald-700 backdrop-blur-sm shadow-sm tabular-nums">
        {formatted}
      </span>
    );
  }

  if (qty <= 0) {
    return <span className="text-[11px] sm:text-xs font-medium text-rose-700 tabular-nums">Out of stock</span>;
  }
  if (qty <= 5) {
    return <span className="text-[11px] sm:text-xs font-medium text-amber-700 tabular-nums">{formatted} left</span>;
  }
  return <span className="text-[11px] sm:text-xs font-medium text-emerald-700 tabular-nums">{formatted} in stock</span>;
};

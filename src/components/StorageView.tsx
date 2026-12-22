import React, {useMemo, useState} from 'react';
import {
  Layers,
  LayoutGrid,
  List,
  PackagePlus,
  Pencil,
  Plus,
  Search,
  Tag,
  Trash2,
  Wallet,
  X,
  Zap,
} from 'lucide-react';
import type {CurrencyCode, Product, SortOption, ViewMode} from '../types';
import type {Translations} from '../i18n/translations';
import {formatCompactMoney, formatMoney, isStockTracked} from '../utils/format';
import {ProductImage} from './ProductImage';
import {StockLabel} from './StockLabel';

interface StorageViewProps {
  products: Product[];
  currency: CurrencyCode;
  viewMode: ViewMode;
  t: Translations;
  onViewModeChange: (mode: ViewMode) => void;
  onOpenAdd: () => void;
  onOpenEdit: (product: Product) => void;
  onDelete: (product: Product) => void;
  onQuickCheckout: (product: Product) => void;
  onOpenCheckoutTab: () => void;
}

export const StorageView: React.FC<StorageViewProps> = ({
  products,
  currency,
  viewMode,
  t,
  onViewModeChange,
  onOpenAdd,
  onOpenEdit,
  onDelete,
  onQuickCheckout,
  onOpenCheckoutTab,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('newest');

  const stats = useMemo(() => {
    const totalProducts = products.length;
    const trackedProducts = products.filter((p) => isStockTracked(p));
    const totalUnits = trackedProducts.reduce((sum, p) => sum + (Number(p.stock) || 0), 0);
    const totalValue = trackedProducts.reduce(
      (sum, p) => sum + (Number(p.cost) || 0) * (Number(p.stock) || 0),
      0
    );
    return {
      totalProducts,
      trackedCount: trackedProducts.length,
      totalUnits: Math.round(totalUnits * 100) / 100,
      totalValue,
    };
  }, [products]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = products.filter((p) => !q || p.name.toLowerCase().includes(q));
    if (sortBy === 'name') list.sort((a, b) => a.name.localeCompare(b.name));
    else if (sortBy === 'cost-desc') list.sort((a, b) => (Number(b.cost) || 0) - (Number(a.cost) || 0));
    else if (sortBy === 'cost-asc') list.sort((a, b) => (Number(a.cost) || 0) - (Number(b.cost) || 0));
    else if (sortBy === 'stock-asc') {
      list.sort((a, b) => {
        const at = isStockTracked(a) ? Number(a.stock) || 0 : Number.POSITIVE_INFINITY;
        const bt = isStockTracked(b) ? Number(b.stock) || 0 : Number.POSITIVE_INFINITY;
        return at - bt;
      });
    } else list.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
    return list;
  }, [products, searchQuery, sortBy]);

  return (
    <section className="space-y-4 sm:space-y-6 animate-in">
      {/* Header: ultra-compact on mobile, roomy on desktop */}
      <div className="flex items-end justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-ink">{t.storage.title}</h1>
          <p className="text-xs sm:text-sm text-muted mt-0.5 hidden sm:block">
            {t.storage.subtitle}
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenCheckoutTab}
          className="hidden sm:inline-flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 dark:bg-[#C99A45] dark:hover:bg-[#D9B36C] dark:text-[#0B1528] active:scale-[0.99] text-white text-sm font-semibold px-4 py-2.5 rounded-xl shadow-sm transition-all whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Zap className="w-4 h-4" />
          <span>{t.storage.openCheckout}</span>
        </button>
      </div>

      {/* Mobile Compact Summary Strip (1 sleek row instead of 3 giant stacked cards!) */}
      <div className="sm:hidden bg-surface border border-line rounded-2xl grid grid-cols-3 divide-x divide-line">
        <div className="py-3 px-2.5 text-center">
          <p className="text-[11px] font-medium text-muted">{t.storage.items}</p>
          <p className="text-base font-bold text-ink mt-0.5 tabular-nums">
            {stats.totalProducts}
          </p>
        </div>
        <div className="py-3 px-2.5 text-center">
          <p className="text-[11px] font-medium text-muted">{t.storage.trackedQty}</p>
          <p className="text-base font-bold text-ink mt-0.5 tabular-nums">
            {stats.trackedCount > 0 ? stats.totalUnits.toLocaleString('en-US') : '—'}
          </p>
        </div>
        <div className="py-3 px-2.5 text-center">
          <p className="text-[11px] font-medium text-muted">{t.storage.stockValue}</p>
          <p className="text-base font-bold text-ink mt-0.5 tabular-nums truncate">
            {stats.trackedCount > 0 ? formatCompactMoney(stats.totalValue, currency) : '—'}
          </p>
        </div>
      </div>

      {/* Desktop Summary Cards */}
      <div className="hidden sm:grid sm:grid-cols-3 gap-4">
        <div className="bg-surface border border-line rounded-2xl p-5 flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-muted">{t.storage.products}</p>
            <p className="text-2xl font-semibold text-ink mt-1 tabular-nums">
              {stats.totalProducts.toLocaleString('en-US')}
            </p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-600 dark:bg-[#192D52] dark:text-[#9CB3D6] flex items-center justify-center shrink-0">
            <Tag className="w-5 h-5" />
          </div>
        </div>
        <div className="bg-surface border border-line rounded-2xl p-5 flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-muted">{t.storage.trackedUnits}</p>
            <p className="text-2xl font-semibold text-ink mt-1 tabular-nums">
              {stats.trackedCount > 0 ? stats.totalUnits.toLocaleString('en-US') : '—'}
            </p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 dark:bg-[#1E3361] dark:text-[#93B4E8] flex items-center justify-center shrink-0">
            <Layers className="w-5 h-5" />
          </div>
        </div>
        <div className="bg-surface border border-line rounded-2xl p-5 flex items-center justify-between">
          <div className="min-w-0">
            <p className="text-xs font-medium text-muted">{t.storage.trackedStockValue}</p>
            <p className="text-2xl font-semibold text-ink mt-1 tabular-nums truncate">
              {stats.trackedCount > 0 ? formatMoney(stats.totalValue, currency) : '—'}
            </p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 dark:bg-[#2B261F] dark:text-[#E3C17B] flex items-center justify-center shrink-0">
            <Wallet className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Search & Controls */}
      <div className="flex flex-col sm:flex-row gap-2.5 sm:gap-3 items-stretch sm:items-center justify-between">
        <div className="relative flex-1 sm:max-w-md">
          <Search className="w-4 h-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t.storage.filterPlaceholder}
            className="w-full pl-10 pr-10 py-2.5 bg-surface border border-line rounded-xl text-base sm:text-sm text-ink placeholder:text-slate-400 dark:placeholder:text-[#6B82AA] focus:outline-none focus:ring-2 focus:ring-ink/10 dark:focus:ring-[#C99A45]/25 focus:border-slate-400 dark:focus:border-[#C99A45]/60 transition-all"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-slate-400 hover:text-ink rounded-lg cursor-pointer"
              aria-label={t.storage.clearSearch}
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <div className="flex items-center justify-between sm:justify-end gap-2">
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortOption)}
            aria-label={t.storage.sortNewest}
            className="flex-1 sm:flex-none bg-surface border border-line rounded-xl px-3 py-2.5 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-ink/10 cursor-pointer"
          >
            <option value="newest">{t.storage.sortNewest}</option>
            <option value="name">{t.storage.sortName}</option>
            <option value="cost-desc">{t.storage.sortCostDesc}</option>
            <option value="cost-asc">{t.storage.sortCostAsc}</option>
            <option value="stock-asc">{t.storage.sortStockAsc}</option>
          </select>

          <div className="flex bg-surface border border-line rounded-xl p-1 shrink-0">
            <button
              type="button"
              onClick={() => onViewModeChange('grid')}
              className={`min-w-[36px] min-h-[34px] flex items-center justify-center rounded-lg transition-colors cursor-pointer ${
                viewMode === 'grid' ? 'bg-canvas text-ink' : 'text-muted hover:text-ink'
              }`}
              title={t.storage.gridView}
              aria-label={t.storage.gridView}
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onViewModeChange('list')}
              className={`min-w-[36px] min-h-[34px] flex items-center justify-center rounded-lg transition-colors cursor-pointer ${
                viewMode === 'list' ? 'bg-canvas text-ink' : 'text-muted hover:text-ink'
              }`}
              title={t.storage.listView}
              aria-label={t.storage.listView}
            >
              <List className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Product Display */}
      {products.length === 0 ? (
        <div className="bg-surface border border-dashed border-slate-300 dark:border-white/15 rounded-2xl p-10 text-center">
          <div className="w-12 h-12 rounded-2xl bg-canvas text-slate-400 dark:text-[#6B82AA] mx-auto flex items-center justify-center mb-3">
            <PackagePlus className="w-6 h-6" />
          </div>
          <h3 className="text-base font-semibold text-ink">{t.storage.emptyTitle}</h3>
          <p className="text-sm text-muted mt-1 max-w-xs mx-auto">
            {t.storage.emptyBody}
          </p>
          <button
            type="button"
            onClick={onOpenAdd}
            className="mt-4 inline-flex items-center gap-1.5 bg-[#161618] hover:bg-slate-800 dark:bg-[#F2F5FA] dark:hover:bg-white dark:text-[#0B1528] text-white text-sm font-semibold px-5 py-3 rounded-xl transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>{t.nav.addProduct}</span>
          </button>
        </div>
      ) : filteredProducts.length === 0 ? (
        <div className="bg-surface border border-line rounded-2xl p-8 text-center">
          <p className="text-sm font-medium text-ink">{t.storage.noMatch(searchQuery)}</p>
          <p className="text-xs text-muted mt-1">{t.storage.noMatchBody}</p>
        </div>
      ) : viewMode === 'grid' ? (
        /* 2-column compact grid on phones, 3-4 columns on desktop */
        <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4">
          {filteredProducts.map((p) => {
            const tracked = isStockTracked(p);
            return (
              <div
                key={p.id}
                className="bg-surface border border-line rounded-2xl overflow-hidden group hover:border-slate-300 dark:hover:border-[#3A5A94] hover:shadow-md transition-all flex flex-col"
              >
                <div
                  onClick={() => onOpenEdit(p)}
                  className="relative aspect-[4/3] sm:aspect-square bg-slate-100 dark:bg-[#162848] overflow-hidden cursor-pointer"
                >
                  <ProductImage
                    src={p.photo}
                    alt={p.name}
                    className="w-full h-full group-hover:scale-[1.03] transition-transform duration-300"
                  />
                  {tracked && (
                    <div className="absolute top-2 left-2 sm:top-3 sm:left-3">
                      <StockLabel stock={p.stock} trackStock={tracked} unit={p.unit} overlay t={t} />
                    </div>
                  )}
                </div>

                <div className="p-2.5 sm:p-4 flex-1 flex flex-col">
                  <button
                    type="button"
                    onClick={() => onOpenEdit(p)}
                    className="text-left cursor-pointer"
                  >
                    <h3
                      className="text-xs sm:text-sm font-semibold text-ink line-clamp-1"
                      title={p.name}
                    >
                      {p.name}
                    </h3>
                    <p className="text-sm sm:text-lg font-bold text-ink mt-0.5 tabular-nums truncate">
                      {formatMoney(p.cost, currency)}
                    </p>
                  </button>

                  <div className="mt-2.5 sm:mt-4 pt-2 sm:pt-3 border-t border-line flex items-center gap-1.5 sm:gap-2">
                    <button
                      type="button"
                      onClick={() => onQuickCheckout(p)}
                      className="flex-1 min-h-[36px] inline-flex items-center justify-center gap-1 rounded-lg sm:rounded-xl bg-canvas hover:bg-emerald-50 hover:text-emerald-700 active:bg-emerald-100 dark:hover:bg-[#1D3560] dark:hover:text-[#E3C17B] dark:active:bg-[#234073] text-xs font-semibold text-ink transition-colors whitespace-nowrap cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5 shrink-0" />
                      <span>{t.storage.sell}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenEdit(p)}
                      className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg sm:rounded-xl text-slate-500 dark:text-[#8CA2C5] hover:text-ink hover:bg-canvas transition-colors cursor-pointer"
                      title={t.storage.edit}
                      aria-label={`${t.storage.edit} ${p.name}`}
                    >
                      <Pencil className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete(p)}
                      className="hidden sm:flex min-w-[36px] min-h-[36px] items-center justify-center rounded-xl text-slate-500 dark:text-[#8CA2C5] hover:text-rose-600 dark:hover:text-rose-300 hover:bg-rose-50 dark:hover:bg-rose-950/50 transition-colors cursor-pointer"
                      title={t.storage.delete}
                      aria-label={`${t.storage.delete} ${p.name}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <>
          {/* Mobile Native Tap List Rows */}
          <div className="sm:hidden bg-surface border border-line rounded-2xl overflow-hidden divide-y divide-line">
            {filteredProducts.map((p) => {
              const tracked = isStockTracked(p);
              return (
                <div key={p.id} className="p-3 flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => onOpenEdit(p)}
                    className="flex items-center gap-3 flex-1 min-w-0 text-left cursor-pointer"
                  >
                    <ProductImage
                      src={p.photo}
                      alt={p.name}
                      className="w-12 h-12 rounded-xl shrink-0"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-ink truncate">{p.name}</p>
                      <div className="flex items-center gap-1.5 mt-0.5 flex-wrap">
                        <span className="text-xs font-bold text-ink tabular-nums">
                          {formatMoney(p.cost, currency)}
                        </span>
                        <span aria-hidden="true" className="text-slate-300 dark:text-[#3A5076] text-xs">
                          ·
                        </span>
                        <StockLabel stock={p.stock} trackStock={tracked} unit={p.unit} t={t} />
                      </div>
                    </div>
                  </button>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => onQuickCheckout(p)}
                      className="min-w-[40px] min-h-[40px] rounded-xl bg-emerald-50 text-emerald-700 dark:bg-[#1D3560] dark:text-[#E3C17B] active:bg-emerald-100 dark:active:bg-[#234073] flex items-center justify-center cursor-pointer"
                      aria-label={`${t.storage.sell} ${p.name}`}
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenEdit(p)}
                      className="min-w-[40px] min-h-[40px] rounded-xl text-slate-500 dark:text-[#8CA2C5] active:bg-canvas flex items-center justify-center cursor-pointer"
                      aria-label={`${t.storage.edit} ${p.name}`}
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Desktop Table View */}
          <div className="hidden sm:block bg-surface border border-line rounded-2xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-line bg-canvas/60 text-xs font-medium text-muted">
                    <th className="py-3 px-4">{t.storage.colProduct}</th>
                    <th className="py-3 px-4">{t.storage.colCost}</th>
                    <th className="py-3 px-4">{t.storage.colStock}</th>
                    <th className="py-3 px-4">{t.storage.colStockValue}</th>
                    <th className="py-3 px-4 text-right">{t.storage.colActions}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {filteredProducts.map((p) => {
                    const tracked = isStockTracked(p);
                    return (
                      <tr key={p.id} className="hover:bg-canvas/40 transition-colors">
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-3 min-w-0">
                            <ProductImage
                              src={p.photo}
                              alt={p.name}
                              className="w-11 h-11 rounded-xl shrink-0"
                            />
                            <span className="font-medium text-ink truncate">{p.name}</span>
                          </div>
                        </td>
                        <td className="py-3 px-4 font-semibold text-ink tabular-nums whitespace-nowrap">
                          {formatMoney(p.cost, currency)}
                        </td>
                        <td className="py-3 px-4 whitespace-nowrap">
                          <StockLabel stock={p.stock} trackStock={tracked} unit={p.unit} t={t} />
                        </td>
                        <td className="py-3 px-4 text-muted tabular-nums whitespace-nowrap">
                          {tracked
                            ? formatMoney((Number(p.cost) || 0) * (Number(p.stock) || 0), currency)
                            : '—'}
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex items-center justify-end gap-1">
                            <button
                              type="button"
                              onClick={() => onQuickCheckout(p)}
                              className="px-2.5 py-1.5 rounded-lg bg-canvas hover:bg-emerald-50 hover:text-emerald-700 dark:hover:bg-[#1D3560] dark:hover:text-[#E3C17B] text-xs font-medium text-ink transition-colors whitespace-nowrap cursor-pointer"
                            >
                              {t.storage.addCart}
                            </button>
                            <button
                              type="button"
                              onClick={() => onOpenEdit(p)}
                              className="p-2 rounded-lg text-slate-500 dark:text-[#8CA2C5] hover:text-ink hover:bg-canvas transition-colors cursor-pointer"
                              title={t.storage.edit}
                              aria-label={`${t.storage.edit} ${p.name}`}
                            >
                              <Pencil className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => onDelete(p)}
                              className="p-2 rounded-lg text-slate-500 dark:text-[#8CA2C5] hover:text-rose-600 dark:hover:text-rose-300 hover:bg-rose-50 dark:hover:bg-rose-950/50 transition-colors cursor-pointer"
                              title={t.storage.delete}
                              aria-label={`${t.storage.delete} ${p.name}`}
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </section>
  );
};

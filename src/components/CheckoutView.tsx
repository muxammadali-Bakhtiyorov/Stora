import React, {useEffect, useMemo, useRef, useState} from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  CornerDownLeft,
  Minus,
  Plus,
  Receipt,
  Search,
  ShoppingBag,
  X,
} from 'lucide-react';
import type {CurrencyCode, Product} from '../types';
import {
  allowsDecimalUnit,
  formatMoney,
  formatQuantity,
  getHighlightParts,
  isStockTracked,
  smartSearchProducts,
} from '../utils/format';
import {ProductImage} from './ProductImage';
import {StockLabel} from './StockLabel';

interface CheckoutViewProps {
  products: Product[];
  currency: CurrencyCode;
  cart: Record<string, number>;
  discount: number;
  onAddToCart: (productId: string, qty: number) => void;
  onSetCartQty: (productId: string, qty: number) => void;
  onDiscountChange: (value: number) => void;
  onClearCart: () => void;
  onCompleteSale: () => void;
}

export const CheckoutView: React.FC<CheckoutViewProps> = ({
  products,
  currency,
  cart,
  discount,
  onAddToCart,
  onSetCartQty,
  onDiscountChange,
  onClearCart,
  onCompleteSale,
}) => {
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [mobileCartOpen, setMobileCartOpen] = useState(false);
  const [rowQtyMap, setRowQtyMap] = useState<Record<string, string>>({});
  const searchInputRef = useRef<HTMLInputElement>(null);
  const searchBoxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (searchBoxRef.current && !searchBoxRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const searchMatches = useMemo(() => smartSearchProducts(products, query), [products, query]);

  const cartEntries = useMemo(() => {
    return Object.entries(cart)
      .map(([pid, qty]) => ({
        product: products.find((p) => p.id === pid),
        qty: Number(qty) || 0,
      }))
      .filter((entry): entry is {product: Product; qty: number} =>
        Boolean(entry.product && entry.qty > 0)
      );
  }, [cart, products]);

  // Auto-close mobile drawer if cart becomes empty
  useEffect(() => {
    if (cartEntries.length === 0) setMobileCartOpen(false);
  }, [cartEntries.length]);

  const totals = useMemo(() => {
    const totalLines = cartEntries.length;
    const totalUnits = cartEntries.reduce((sum, e) => sum + e.qty, 0);
    const subtotal = cartEntries.reduce((sum, e) => sum + (Number(e.product.cost) || 0) * e.qty, 0);
    const safeDiscount = Math.max(0, Number(discount) || 0);
    const grandTotal = Math.max(0, subtotal - safeDiscount);
    return {totalLines, totalUnits: Math.round(totalUnits * 100) / 100, subtotal, grandTotal};
  }, [cartEntries, discount]);

  const getRowQty = (productId: string) => {
    const raw = rowQtyMap[productId];
    const parsed = parseFloat(raw ?? '1');
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 1;
  };

  const handleAddMatch = (productId: string) => {
    const qty = getRowQty(productId);
    onAddToCart(productId, qty);
    setRowQtyMap((prev) => ({...prev, [productId]: '1'}));
    setQuery('');
    setActiveIndex(0);
    setDropdownOpen(false);
  };

  const handleSearchKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Escape') {
      setQuery('');
      setDropdownOpen(false);
      return;
    }
    if (!searchMatches.length) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1) % searchMatches.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) => (prev - 1 + searchMatches.length) % searchMatches.length);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const target = searchMatches[Math.min(activeIndex, searchMatches.length - 1)];
      if (target) handleAddMatch(target.id);
    }
  };

  const renderCartBody = () => (
    <>
      <div className="divide-y divide-line overflow-y-auto flex-1">
        {cartEntries.length === 0 ? (
          <div className="py-12 px-6 text-center">
            <div className="w-12 h-12 rounded-full bg-canvas text-slate-400 mx-auto flex items-center justify-center mb-3">
              <ShoppingBag className="w-5 h-5" />
            </div>
            <p className="text-sm font-medium text-ink">Order is empty</p>
            <p className="text-xs text-muted mt-1">
              Search a product by name above or tap an item to add it here.
            </p>
          </div>
        ) : (
          cartEntries.map(({product, qty}) => {
            const tracked = isStockTracked(product);
            const allowDec = allowsDecimalUnit(product.unit);
            const step = allowDec ? 0.5 : 1;
            const lineTotal = (Number(product.cost) || 0) * qty;
            const overStock = tracked && qty > (Number(product.stock) || 0);
            return (
              <div key={product.id} className="p-4 flex gap-3 items-start">
                <ProductImage
                  src={product.photo}
                  alt={product.name}
                  className="w-12 h-12 rounded-xl shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-ink truncate">{product.name}</p>
                      <p className="text-xs text-muted tabular-nums">
                        {formatMoney(product.cost, currency)}
                        {product.unit?.trim() ? ` / ${product.unit.trim()}` : ' each'}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onSetCartQty(product.id, 0)}
                      className="p-1.5 -mr-1.5 text-slate-400 hover:text-rose-600 rounded-lg transition-colors cursor-pointer"
                      title="Remove"
                      aria-label={`Remove ${product.name}`}
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="mt-2.5 flex items-center justify-between gap-2">
                    <div className="inline-flex items-center bg-canvas border border-line rounded-xl p-0.5">
                      <button
                        type="button"
                        onClick={() => onSetCartQty(product.id, Math.round((qty - step) * 1000) / 1000)}
                        className="w-9 h-9 rounded-lg flex items-center justify-center text-slate-600 hover:bg-surface active:bg-surface hover:text-ink transition-colors cursor-pointer"
                        aria-label="Decrease quantity"
                      >
                        <Minus className="w-4 h-4" />
                      </button>
                      <input
                        type="number"
                        min={allowDec ? 0.01 : 1}
                        step="any"
                        value={qty}
                        onChange={(e) => {
                          const val = parseFloat(e.target.value);
                          if (!Number.isNaN(val)) {
                            onSetCartQty(product.id, val);
                          }
                        }}
                        aria-label={`Customer buying quantity for ${product.name}`}
                        className="w-14 bg-transparent text-center text-base sm:text-sm font-semibold text-ink tabular-nums focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => onSetCartQty(product.id, Math.round((qty + step) * 1000) / 1000)}
                        className="w-9 h-9 rounded-lg flex items-center justify-center text-slate-600 hover:bg-surface active:bg-surface hover:text-ink transition-colors cursor-pointer"
                        aria-label="Increase quantity"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>
                    <span className="text-sm font-bold text-ink tabular-nums">
                      {formatMoney(lineTotal, currency)}
                    </span>
                  </div>

                  {overStock && (
                    <p className="mt-1.5 text-[11px] font-medium text-amber-700 flex items-center gap-1">
                      <AlertTriangle className="w-3 h-3 shrink-0" />
                      <span>Only {formatQuantity(product.stock, product.unit)} in stock</span>
                    </p>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      <div className="p-4 sm:p-5 bg-canvas/80 border-t border-line space-y-3.5 shrink-0">
        <div className="space-y-2 text-sm">
          <div className="flex items-center justify-between text-muted">
            <span>Items</span>
            <span className="tabular-nums font-medium text-ink">{totals.totalUnits}</span>
          </div>
          <div className="flex items-center justify-between text-muted">
            <span>Subtotal</span>
            <span className="tabular-nums font-medium text-ink">
              {formatMoney(totals.subtotal, currency)}
            </span>
          </div>
          <div className="flex items-center justify-between text-muted gap-3">
            <label htmlFor="cartDiscountInput" className="shrink-0">
              Discount
            </label>
            <input
              id="cartDiscountInput"
              type="number"
              min={0}
              step="any"
              value={discount || 0}
              onChange={(e) => onDiscountChange(Math.max(0, parseFloat(e.target.value) || 0))}
              className="w-32 px-3 py-1.5 bg-surface border border-line rounded-lg text-right text-base sm:text-sm tabular-nums text-ink focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
            />
          </div>
          <div className="pt-2.5 border-t border-line flex items-center justify-between">
            <span className="text-base font-semibold text-ink">Total</span>
            <span className="text-xl font-bold text-ink tabular-nums">
              {formatMoney(totals.grandTotal, currency)}
            </span>
          </div>
        </div>

        <button
          type="button"
          disabled={cartEntries.length === 0}
          onClick={() => {
            setMobileCartOpen(false);
            onCompleteSale();
          }}
          className="w-full py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 active:scale-[0.99] disabled:bg-slate-200 disabled:text-slate-400 disabled:cursor-not-allowed text-white font-semibold text-sm shadow-sm transition-all flex items-center justify-center gap-2 cursor-pointer"
        >
          <CheckCircle2 className="w-4 h-4" />
          <span>Complete Sale</span>
        </button>
      </div>
    </>
  );

  return (
    <section
      className={`space-y-4 sm:space-y-6 animate-in ${
        cartEntries.length > 0 ? 'pb-20 lg:pb-0' : ''
      }`}
    >
      <div>
        <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-ink">Checkout</h1>
        <p className="text-xs sm:text-sm text-muted mt-0.5 hidden sm:block">
          Search any product by name, see its cost instantly, and enter how many the customer is buying.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-start">
        {/* Left: Smart Search & Quick Pick */}
        <div className="lg:col-span-7 space-y-4 sm:space-y-5">
          <div className="bg-surface border border-line rounded-2xl p-3.5 sm:p-5 shadow-sm">
            <label
              htmlFor="checkoutSearchInput"
              className="block text-xs font-semibold text-muted mb-2"
            >
              Smart product search
            </label>
            <div ref={searchBoxRef} className="relative">
              <Search className="w-5 h-5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                ref={searchInputRef}
                id="checkoutSearchInput"
                type="text"
                autoComplete="off"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setActiveIndex(0);
                  setDropdownOpen(true);
                }}
                onFocus={() => {
                  if (query.trim()) setDropdownOpen(true);
                }}
                onKeyDown={handleSearchKeyDown}
                placeholder="Type product name..."
                className="w-full pl-11 pr-10 py-3 bg-canvas border border-line rounded-xl text-base text-ink placeholder:text-slate-400 focus:bg-surface focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => {
                    setQuery('');
                    setDropdownOpen(false);
                    searchInputRef.current?.focus();
                  }}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 text-slate-400 hover:text-ink rounded-lg cursor-pointer"
                  aria-label="Clear search"
                >
                  <X className="w-4 h-4" />
                </button>
              )}

              {/* Live Dropdown */}
              {dropdownOpen && query.trim() && (
                <div className="absolute left-0 right-0 top-[calc(100%+8px)] z-30 bg-surface border border-line rounded-2xl shadow-xl overflow-hidden max-h-[340px] overflow-y-auto divide-y divide-line">
                  {searchMatches.length === 0 ? (
                    <div className="p-6 text-center">
                      <p className="text-sm font-medium text-ink">No matching product found</p>
                      <p className="text-xs text-muted mt-1">
                        Try another name or add it to Storage first.
                      </p>
                    </div>
                  ) : (
                    searchMatches.map((p, idx) => {
                      const isActive = idx === activeIndex;
                      const tracked = isStockTracked(p);
                      return (
                        <div
                          key={p.id}
                          onMouseEnter={() => setActiveIndex(idx)}
                          onClick={() => handleAddMatch(p.id)}
                          className={`flex items-center justify-between gap-2.5 p-3 cursor-pointer transition-colors ${
                            isActive ? 'bg-emerald-50/80' : 'hover:bg-canvas'
                          }`}
                        >
                          <div className="flex items-center gap-2.5 min-w-0 flex-1">
                            <ProductImage
                              src={p.photo}
                              alt={p.name}
                              className="w-11 h-11 rounded-xl shrink-0"
                            />
                            <div className="min-w-0 flex-1">
                              <p className="text-sm font-semibold text-ink truncate">
                                {getHighlightParts(p.name, query).map((part, i) =>
                                  part.match ? (
                                    <mark
                                      key={i}
                                      className="bg-emerald-100 text-emerald-900 rounded px-0.5 font-semibold"
                                    >
                                      {part.text}
                                    </mark>
                                  ) : (
                                    <React.Fragment key={i}>{part.text}</React.Fragment>
                                  )
                                )}
                              </p>
                              <div className="flex items-center gap-1.5 mt-0.5 flex-wrap">
                                <span className="text-xs sm:text-sm font-bold text-emerald-700 tabular-nums">
                                  {formatMoney(p.cost, currency)}
                                </span>
                                {tracked && (
                                  <>
                                    <span aria-hidden="true" className="text-slate-300 text-xs">
                                      ·
                                    </span>
                                    <StockLabel
                                      stock={p.stock}
                                      trackStock={tracked}
                                      unit={p.unit}
                                    />
                                  </>
                                )}
                              </div>
                            </div>
                          </div>

                          <div
                            className="flex items-center gap-1.5 shrink-0"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <input
                              type="number"
                              min={allowsDecimalUnit(p.unit) ? 0.01 : 1}
                              step="any"
                              value={rowQtyMap[p.id] ?? '1'}
                              onChange={(e) =>
                                setRowQtyMap((prev) => ({...prev, [p.id]: e.target.value}))
                              }
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                  e.preventDefault();
                                  handleAddMatch(p.id);
                                }
                              }}
                              aria-label={`Quantity for ${p.name}`}
                              className="w-14 px-1.5 py-2 bg-surface border border-line rounded-lg text-center text-base sm:text-sm font-medium tabular-nums focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                            />
                            <button
                              type="button"
                              onClick={() => handleAddMatch(p.id)}
                              className="px-3 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer min-h-[38px]"
                            >
                              Add
                            </button>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              )}
            </div>

            <p className="hidden sm:flex text-xs text-muted mt-2.5 items-center gap-1.5">
              <CornerDownLeft className="w-3.5 h-3.5 shrink-0" />
              <span>Type to match products, enter quantity, and press Enter or tap Add.</span>
            </p>
          </div>

          {/* Quick Pick Products */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-ink">Quick Tap Products</h2>
              <span className="text-xs text-muted tabular-nums">
                {products.length} {products.length === 1 ? 'item' : 'items'}
              </span>
            </div>

            {products.length === 0 ? (
              <div className="bg-surface border border-dashed border-slate-300 rounded-2xl p-8 text-center">
                <p className="text-sm font-medium text-ink">No products in storage yet</p>
                <p className="text-xs text-muted mt-1">
                  Tap &ldquo;Add&rdquo; at the top to add items first.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
                {products.map((p) => {
                  const inCart = Number(cart[p.id]) || 0;
                  const tracked = isStockTracked(p);
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => onAddToCart(p.id, 1)}
                      className={`text-left bg-surface border active:scale-[0.98] rounded-2xl p-2.5 sm:p-3 flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3 transition-all group cursor-pointer ${
                        inCart > 0
                          ? 'border-emerald-500 ring-1 ring-emerald-500/20'
                          : 'border-line hover:border-emerald-400'
                      }`}
                    >
                      <div className="relative w-full aspect-[16/10] sm:w-14 sm:h-14 sm:aspect-square shrink-0 rounded-xl overflow-hidden bg-slate-100">
                        <ProductImage src={p.photo} alt={p.name} className="w-full h-full" />
                        {inCart > 0 && (
                          <span className="absolute top-1.5 right-1.5 min-w-[22px] h-[22px] px-1.5 rounded-full bg-emerald-600 text-white text-[11px] font-bold flex items-center justify-center shadow tabular-nums">
                            {inCart}
                          </span>
                        )}
                      </div>
                      <div className="min-w-0 flex-1 w-full">
                        <p className="text-xs sm:text-sm font-semibold text-ink truncate group-hover:text-emerald-700 transition-colors">
                          {p.name}
                        </p>
                        <p className="text-sm font-bold text-ink mt-0.5 tabular-nums truncate">
                          {formatMoney(p.cost, currency)}
                        </p>
                        {tracked && (
                          <div className="mt-0.5 hidden sm:block">
                            <StockLabel stock={p.stock} trackStock={tracked} unit={p.unit} />
                          </div>
                        )}
                      </div>
                      <div className="hidden sm:flex w-8 h-8 rounded-full bg-canvas group-hover:bg-emerald-600 group-hover:text-white text-slate-500 items-center justify-center shrink-0 transition-colors">
                        <Plus className="w-4 h-4" />
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Desktop Right Cart Panel */}
        <div className="hidden lg:block lg:col-span-5 lg:sticky lg:top-24">
          <div className="bg-surface border border-line rounded-2xl shadow-sm overflow-hidden flex flex-col max-h-[calc(100vh-8rem)]">
            <div className="px-5 py-4 border-b border-line flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2">
                <Receipt className="w-4 h-4 text-ink" />
                <h2 className="text-base font-semibold text-ink">Current Order</h2>
              </div>
              {cartEntries.length > 0 && (
                <button
                  type="button"
                  onClick={onClearCart}
                  className="text-xs font-medium text-rose-600 hover:text-rose-700 transition-colors cursor-pointer"
                >
                  Clear all
                </button>
              )}
            </div>
            {renderCartBody()}
          </div>
        </div>
      </div>

      {/* Mobile Sticky Floating Order Bar (above bottom nav!) */}
      {cartEntries.length > 0 && !mobileCartOpen && (
        <div className="lg:hidden fixed left-3 right-3 bottom-[calc(4.25rem+env(safe-area-inset-bottom,0px))] z-20 animate-in">
          <button
            type="button"
            onClick={() => setMobileCartOpen(true)}
            className="w-full bg-ink text-white rounded-2xl px-4 py-3 shadow-xl flex items-center justify-between gap-3 active:scale-[0.99] transition-transform cursor-pointer"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="min-w-[26px] h-[26px] px-1.5 rounded-lg bg-emerald-500 text-white text-xs font-bold flex items-center justify-center tabular-nums">
                {totals.totalUnits}
              </span>
              <span className="text-sm font-semibold tabular-nums truncate">
                {formatMoney(totals.grandTotal, currency)}
              </span>
            </div>
            <span className="inline-flex items-center gap-1 text-sm font-semibold text-emerald-400 whitespace-nowrap shrink-0">
              <span>View Order</span>
              <ArrowRight className="w-4 h-4" />
            </span>
          </button>
        </div>
      )}

      {/* Mobile Cart Bottom Sheet Drawer */}
      {mobileCartOpen && (
        <div
          className="lg:hidden fixed inset-0 z-50 flex items-end bg-slate-900/45 backdrop-blur-sm"
          onClick={() => setMobileCartOpen(false)}
        >
          <div
            className="bg-surface w-full rounded-t-3xl shadow-2xl border-t border-line flex flex-col max-h-[88dvh] overflow-hidden animate-in pb-safe"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="pt-2.5 pb-1 flex justify-center shrink-0">
              <div className="w-10 h-1 rounded-full bg-slate-300" />
            </div>
            <div className="px-5 py-3 border-b border-line flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2">
                <Receipt className="w-4 h-4 text-ink" />
                <h2 className="text-base font-semibold text-ink">Current Order</h2>
              </div>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={onClearCart}
                  className="text-xs font-medium text-rose-600 cursor-pointer"
                >
                  Clear all
                </button>
                <button
                  type="button"
                  onClick={() => setMobileCartOpen(false)}
                  className="p-1.5 -mr-1.5 text-slate-400 hover:text-ink rounded-lg cursor-pointer"
                  aria-label="Close order drawer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>
            {renderCartBody()}
          </div>
        </div>
      )}
    </section>
  );
};

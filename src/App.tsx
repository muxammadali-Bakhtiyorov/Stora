import React, {useCallback, useEffect, useMemo, useState} from 'react';
import {MotionConfig} from 'framer-motion';
import {Boxes, Moon, Package, Plus, ShoppingBag, SlidersHorizontal, Sun} from 'lucide-react';
import {getStorageEstimate, loadAllData, saveAllData} from './db/storageDb';
import {getTranslations} from './i18n/translations';
import type {
  CurrencyCode,
  DeviceStorageEstimate,
  LanguageCode,
  NavTab,
  Product,
  SaleRecord,
  ThemeMode,
  ToastItem,
  ViewMode,
} from './types';
import {createSampleProducts, formatQuantity, isStockTracked} from './utils/format';
import {CheckoutView} from './components/CheckoutView';
import {LandingPage} from './components/LandingPage';
import {
  AndroidApkModal,
  ConfirmModal,
  ProductModal,
  ReceiptModal,
  ToastContainer,
} from './components/Modals';
import {OfflineIndicator} from './components/OfflineIndicator';
import {PWAInstallButton} from './components/PWAInstallButton';
import {SettingsView} from './components/SettingsView';
import {StorageView} from './components/StorageView';

interface ConfirmState {
  open: boolean;
  title: string;
  message: string;
  acceptLabel: string;
  onConfirm: (() => void) | null;
}

export default function App() {
  // Installed standalone PWA or native Capacitor APK launches straight into the app
  const [surface, setSurface] = useState<'landing' | 'app'>(() => {
    if (typeof window === 'undefined') return 'landing';
    const isStandalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as unknown as {standalone?: boolean}).standalone === true;
    const isCapacitorNative = Boolean(
      (window as unknown as {Capacitor?: {isNativePlatform?: () => boolean}})
        .Capacitor?.isNativePlatform?.()
    );
    return isStandalone || isCapacitorNative ? 'app' : 'landing';
  });
  const [landingApkOpen, setLandingApkOpen] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  const [activeTab, setActiveTab] = useState<NavTab>('storage');
  const [products, setProducts] = useState<Product[]>([]);
  const [sales, setSales] = useState<SaleRecord[]>([]);
  const [currency, setCurrency] = useState<CurrencyCode>('UZS');
  const [language, setLanguage] = useState<LanguageCode>('uz');
  const [theme, setTheme] = useState<ThemeMode>('dark');
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [defaultTrackStock, setDefaultTrackStock] = useState(true);
  const [cart, setCart] = useState<Record<string, number>>({});
  const [discount, setDiscount] = useState(0);
  const [selectedYear, setSelectedYear] = useState(() => new Date().getFullYear());
  const [storageEstimate, setStorageEstimate] = useState<DeviceStorageEstimate>({
    usage: 0,
    quota: 0,
    persisted: false,
  });

  const t = useMemo(() => getTranslations(language), [language]);

  // Keep <html lang="...">, .dark class, and browser theme-color synced
  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  useEffect(() => {
    const isDark = theme === 'dark';
    document.documentElement.classList.toggle('dark', isDark);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      const wantDarkBar = surface === 'landing' || isDark;
      meta.setAttribute('content', wantDarkBar ? '#0B1528' : '#FFFFFF');
    }
  }, [theme, surface]);

  // Modals & UI feedback
  const [productModalOpen, setProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [receiptSale, setReceiptSale] = useState<SaleRecord | null>(null);
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [confirmState, setConfirmState] = useState<ConfirmState>({
    open: false,
    title: '',
    message: '',
    acceptLabel: 'Delete',
    onConfirm: null,
  });

  const showToast = useCallback(
    (message: string, type: ToastItem['type'] = 'success') => {
      const id = `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev, {id, message, type}]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((item) => item.id !== id));
      }, 2600);
    },
    []
  );

  const refreshStorageEstimate = useCallback(async () => {
    const est = await getStorageEstimate();
    setStorageEstimate(est);
  }, []);

  // Load persisted data from IndexedDB on boot
  useEffect(() => {
    let active = true;
    loadAllData()
      .then((data) => {
        if (!active) return;
        setProducts(data.products);
        setSales(data.sales);
        setCurrency(data.preferences.currency);
        setLanguage(data.preferences.language ?? 'uz');
        setTheme(data.preferences.theme ?? 'dark');
        setViewMode(data.preferences.viewMode);
        setDefaultTrackStock(data.preferences.defaultTrackStock);
        setHydrated(true);
        void refreshStorageEstimate();
      })
      .catch(() => {
        if (!active) return;
        setProducts(createSampleProducts('uz'));
        setHydrated(true);
        showToast(getTranslations('uz').toasts.storageReadError, 'error');
      });
    return () => {
      active = false;
    };
  }, [refreshStorageEstimate, showToast]);

  const persistSnapshot = useCallback(
    async (next: {
      products?: Product[];
      sales?: SaleRecord[];
      currency?: CurrencyCode;
      language?: LanguageCode;
      theme?: ThemeMode;
      viewMode?: ViewMode;
      defaultTrackStock?: boolean;
    }) => {
      try {
        const prefsChanged =
          next.currency !== undefined ||
          next.language !== undefined ||
          next.theme !== undefined ||
          next.viewMode !== undefined ||
          next.defaultTrackStock !== undefined;
        await saveAllData({
          products: next.products,
          sales: next.sales,
          preferences: prefsChanged
            ? {
                currency: next.currency ?? currency,
                language: next.language ?? language,
                theme: next.theme ?? theme,
                viewMode: next.viewMode ?? viewMode,
                defaultTrackStock: next.defaultTrackStock ?? defaultTrackStock,
              }
            : undefined,
        });
        void refreshStorageEstimate();
      } catch {
        showToast(t.toasts.storageLimit, 'error');
      }
    },
    [currency, language, theme, viewMode, defaultTrackStock, refreshStorageEstimate, showToast, t.toasts.storageLimit]
  );

  const cartBadgeCount = useMemo(
    () =>
      Object.entries(cart).reduce((sum, [pid, qty]) => {
        if (!products.some((p) => p.id === pid)) return sum;
        return sum + (Number(qty) > 0 ? 1 : 0);
      }, 0),
    [cart, products]
  );

  // Confirm helper
  const openConfirm = (
    title: string,
    message: string,
    acceptLabel: string,
    onConfirm: () => void
  ) => {
    setConfirmState({open: true, title, message, acceptLabel, onConfirm});
  };

  const closeConfirm = () => {
    setConfirmState((prev) => ({...prev, open: false, onConfirm: null}));
  };

  // Product CRUD
  const handleSaveProduct = (payload: {
    id?: string;
    name: string;
    cost: number;
    trackStock: boolean;
    stock: number;
    unit: string;
    photo: string;
  }) => {
    let nextProducts: Product[];
    if (payload.id) {
      nextProducts = products.map((p) =>
        p.id === payload.id
          ? {
              ...p,
              name: payload.name,
              cost: payload.cost,
              trackStock: payload.trackStock,
              stock: payload.stock,
              unit: payload.unit,
              photo: payload.photo,
            }
          : p
      );
      showToast(t.toasts.updated(payload.name));
    } else {
      const created: Product = {
        id: `prod_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        name: payload.name,
        cost: payload.cost,
        trackStock: payload.trackStock,
        stock: payload.stock,
        unit: payload.unit,
        photo: payload.photo,
        createdAt: Date.now(),
      };
      nextProducts = [created, ...products];
      showToast(t.toasts.added(payload.name));
    }
    setProducts(nextProducts);
    setProductModalOpen(false);
    setEditingProduct(null);
    void persistSnapshot({products: nextProducts});
  };

  const handleDeleteProduct = (product: Product) => {
    openConfirm(
      t.modals.confirmDeleteTitle,
      t.modals.confirmDeleteMsg(product.name),
      t.modals.confirmDeleteBtn,
      () => {
        const nextProducts = products.filter((p) => p.id !== product.id);
        setProducts(nextProducts);
        setCart((prev) => {
          const copy = {...prev};
          delete copy[product.id];
          return copy;
        });
        void persistSnapshot({products: nextProducts});
        showToast(t.toasts.deleted(product.name));
      }
    );
  };

  // Cart & Checkout
  const handleAddToCart = (productId: string, qtyToAdd: number) => {
    const product = products.find((p) => p.id === productId);
    if (!product) return;
    const rawAdd = Number(qtyToAdd);
    const addAmount = Number.isFinite(rawAdd) && rawAdd > 0 ? rawAdd : 1;
    const current = Number(cart[productId]) || 0;
    const nextQty = Math.round((current + addAmount) * 1000) / 1000;
    setCart((prev) => ({...prev, [productId]: nextQty}));
    if (isStockTracked(product) && nextQty > (Number(product.stock) || 0)) {
      showToast(
        t.toasts.onlyLeftWarning(formatQuantity(product.stock, product.unit), product.name),
        'warning'
      );
    }
  };

  const handleSetCartQty = (productId: string, rawQty: number) => {
    const qty = Number(rawQty);
    setCart((prev) => {
      const copy = {...prev};
      if (!Number.isFinite(qty) || qty <= 0) {
        delete copy[productId];
      } else {
        copy[productId] = Math.round(qty * 1000) / 1000;
      }
      return copy;
    });
  };

  const handleQuickCheckoutFromStorage = (product: Product) => {
    handleAddToCart(product.id, 1);
    showToast(t.toasts.added(product.name));
    setActiveTab('checkout');
  };

  const handleCompleteSale = () => {
    const entries = Object.entries(cart)
      .map(([pid, qty]) => ({
        product: products.find((p) => p.id === pid),
        qty: Number(qty) || 0,
      }))
      .filter((e): e is {product: Product; qty: number} => Boolean(e.product && e.qty > 0));

    if (entries.length === 0) return;

    const deductions = new Map<string, number>();
    let subtotal = 0;
    const saleItems = entries.map(({product, qty}) => {
      const lineTotal = (Number(product.cost) || 0) * qty;
      subtotal += lineTotal;
      if (isStockTracked(product)) {
        deductions.set(product.id, qty);
      }
      return {
        productId: product.id,
        name: product.name,
        unitCost: Number(product.cost) || 0,
        qty,
        unit: product.unit?.trim() || undefined,
        lineTotal,
      };
    });

    const nextProducts = products.map((p) => {
      const sub = deductions.get(p.id);
      if (!sub || !isStockTracked(p)) return p;
      return {
        ...p,
        stock: Math.max(0, Math.round(((Number(p.stock) || 0) - sub) * 1000) / 1000),
      };
    });

    const safeDiscount = Math.min(subtotal, Math.max(0, Number(discount) || 0));
    const total = Math.max(0, subtotal - safeDiscount);

    const sale: SaleRecord = {
      id: `sale_${Date.now()}`,
      timestamp: Date.now(),
      items: saleItems,
      subtotal,
      discount: safeDiscount,
      total,
    };

    const nextSales = [sale, ...sales];
    setProducts(nextProducts);
    setSales(nextSales);
    setCart({});
    setDiscount(0);
    setReceiptSale(sale);
    void persistSnapshot({products: nextProducts, sales: nextSales});
  };

  const handleVoidSale = (sale: SaleRecord) => {
    openConfirm(
      t.modals.confirmVoidTitle,
      t.modals.confirmVoidMsg,
      t.modals.confirmDeleteBtn,
      () => {
        const restoreMap = new Map<string, number>();
        for (const it of sale.items || []) {
          restoreMap.set(it.productId, (restoreMap.get(it.productId) || 0) + (Number(it.qty) || 0));
        }
        const nextProducts = products.map((p) => {
          const addBack = restoreMap.get(p.id);
          if (!addBack || !isStockTracked(p)) return p;
          return {
            ...p,
            stock: Math.round(((Number(p.stock) || 0) + addBack) * 1000) / 1000,
          };
        });
        const nextSales = sales.filter((s) => s.id !== sale.id);
        setProducts(nextProducts);
        setSales(nextSales);
        void persistSnapshot({products: nextProducts, sales: nextSales});
        showToast(t.toasts.saleRemoved);
      }
    );
  };

  // Preferences & Backup
  const handleViewModeChange = (mode: ViewMode) => {
    setViewMode(mode);
    void persistSnapshot({viewMode: mode});
  };

  const handleCurrencyChange = (nextCurrency: CurrencyCode) => {
    setCurrency(nextCurrency);
    void persistSnapshot({currency: nextCurrency});
    showToast(t.toasts.currencySet(nextCurrency));
  };

  const handleLanguageChange = (nextLanguage: LanguageCode) => {
    setLanguage(nextLanguage);
    void persistSnapshot({language: nextLanguage});
    showToast(getTranslations(nextLanguage).toasts.languageUpdated);
  };

  const handleThemeChange = (nextTheme: ThemeMode) => {
    setTheme(nextTheme);
    void persistSnapshot({theme: nextTheme});
  };

  const handleDefaultTrackStockChange = (value: boolean) => {
    setDefaultTrackStock(value);
    void persistSnapshot({defaultTrackStock: value});
    showToast(value ? t.toasts.defaultTrackOn : t.toasts.defaultTrackOff);
  };

  const handleExportBackup = () => {
    const payload = JSON.stringify(
      {
        exportedAt: new Date().toISOString(),
        currency,
        language,
        theme,
        defaultTrackStock,
        products,
        sales,
      },
      null,
      2
    );
    const blob = new Blob([payload], {type: 'application/json'});
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `stora-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast(t.toasts.backupExported);
  };

  const handleImportBackup = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as {
          products?: Product[];
          sales?: SaleRecord[];
          currency?: CurrencyCode;
          language?: LanguageCode;
          defaultTrackStock?: boolean;
          theme?: ThemeMode;
        };
        if (!Array.isArray(parsed.products)) throw new Error('Invalid format');
        const nextProducts = parsed.products;
        const nextSales = Array.isArray(parsed.sales) ? parsed.sales : [];
        const nextCurrency: CurrencyCode =
          parsed.currency === 'UZS' || parsed.currency === 'USD' || parsed.currency === 'EUR'
            ? parsed.currency
            : currency;
        const nextLanguage: LanguageCode =
          parsed.language === 'en' || parsed.language === 'ru' || parsed.language === 'uz'
            ? parsed.language
            : language;
        const nextDefaultTrack =
          typeof parsed.defaultTrackStock === 'boolean'
            ? parsed.defaultTrackStock
            : defaultTrackStock;
        const nextTheme: ThemeMode =
          parsed.theme === 'light' || parsed.theme === 'dark' ? parsed.theme : theme;
        setProducts(nextProducts);
        setSales(nextSales);
        setCurrency(nextCurrency);
        setLanguage(nextLanguage);
        setDefaultTrackStock(nextDefaultTrack);
        setTheme(nextTheme);
        setCart({});
        void persistSnapshot({
          products: nextProducts,
          sales: nextSales,
          currency: nextCurrency,
          language: nextLanguage,
          defaultTrackStock: nextDefaultTrack,
          theme: nextTheme,
        });
        showToast(getTranslations(nextLanguage).toasts.backupImported);
      } catch {
        showToast(t.toasts.invalidBackup, 'error');
      }
    };
    reader.readAsText(file);
  };

  const handleRestoreSamples = () => {
    openConfirm(
      t.modals.confirmRestoreTitle,
      t.modals.confirmRestoreMsg,
      t.modals.confirmRestoreBtn,
      () => {
        const samples = createSampleProducts(language);
        setProducts(samples);
        setCart({});
        void persistSnapshot({products: samples});
        showToast(t.toasts.samplesRestored);
      }
    );
  };

  const handleClearAllData = () => {
    openConfirm(
      t.modals.confirmClearTitle,
      t.modals.confirmClearMsg,
      t.modals.confirmClearBtn,
      () => {
        setProducts([]);
        setSales([]);
        setCart({});
        setDiscount(0);
        void persistSnapshot({products: [], sales: []});
        showToast(t.toasts.dataCleared);
      }
    );
  };

  const navItems: Array<{id: NavTab; label: string; mobileLabel: string; icon: React.ReactNode}> = [
    {
      id: 'storage',
      label: t.nav.storage,
      mobileLabel: t.nav.storage,
      icon: <Boxes className="w-5 h-5 sm:w-4 sm:h-4" />,
    },
    {
      id: 'checkout',
      label: t.nav.checkout,
      mobileLabel: t.nav.checkout,
      icon: <ShoppingBag className="w-5 h-5 sm:w-4 sm:h-4" />,
    },
    {
      id: 'settings',
      label: t.nav.settingsLong,
      mobileLabel: t.nav.settings,
      icon: <SlidersHorizontal className="w-5 h-5 sm:w-4 sm:h-4" />,
    },
  ];

  if (surface === 'landing') {
    return (
      <MotionConfig reducedMotion="user">
        <LandingPage
          language={language}
          t={t}
          onLanguageChange={handleLanguageChange}
          onOpenApp={(tab = 'storage') => {
            setActiveTab(tab);
            setSurface('app');
            window.scrollTo({top: 0, behavior: 'instant' as ScrollBehavior});
          }}
          onOpenApkModal={() => setLandingApkOpen(true)}
        />
        <AndroidApkModal
          open={landingApkOpen}
          t={t}
          onClose={() => setLandingApkOpen(false)}
          onCopied={() => showToast(t.toasts.copied)}
        />
        <OfflineIndicator t={t} />
        <ToastContainer toasts={toasts} />
      </MotionConfig>
    );
  }

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-[100dvh] flex flex-col bg-canvas text-ink">
        {/* Top Header */}
        <header className="sticky top-0 z-30 bg-surface/95 backdrop-blur border-b border-line">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 sm:h-16 flex items-center justify-between gap-3">
            {/* Brand — returns to landing overview */}
            <button
              type="button"
              onClick={() => {
                setSurface('landing');
                window.scrollTo({top: 0, behavior: 'instant' as ScrollBehavior});
              }}
              className="flex items-center gap-2 shrink-0 focus:outline-none group cursor-pointer"
              title={t.nav.backToOverview}
            >
              <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-ink text-white dark:bg-[#1A315A] dark:border dark:border-white/15 dark:text-[#E3C17B] flex items-center justify-center shadow-sm group-hover:bg-slate-800 dark:group-hover:bg-[#213D70] transition-colors">
                <Package className="w-4 h-4 sm:w-5 sm:h-5" />
              </div>
              <span className="text-base sm:text-lg font-display font-bold tracking-tight text-ink whitespace-nowrap">
                Stora
              </span>
            </button>

            {/* Desktop Segmented Navigation */}
            <nav
              className="hidden sm:flex items-center bg-canvas border border-line rounded-xl p-1 gap-0.5"
              aria-label="Main navigation"
            >
              {navItems.map((item) => {
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveTab(item.id)}
                    className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-sm font-medium transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-surface text-ink shadow-sm dark:bg-[#1B3159] dark:text-[#F2F5FA]'
                        : 'text-muted hover:text-ink'
                    }`}
                  >
                    {item.icon}
                    <span>{item.label}</span>
                    {item.id === 'checkout' && cartBadgeCount > 0 && (
                      <span className="ml-0.5 min-w-[20px] h-5 px-1.5 rounded-full bg-emerald-600 dark:bg-[#C99A45] dark:text-[#0B1528] text-white text-[11px] font-semibold inline-flex items-center justify-center tabular-nums">
                        {cartBadgeCount}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>

            {/* Right Actions */}
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => handleThemeChange(theme === 'dark' ? 'light' : 'dark')}
                className="w-[38px] h-[38px] inline-flex items-center justify-center rounded-xl border border-line bg-canvas text-muted hover:text-ink dark:hover:text-[#E3C17B] transition-colors shrink-0 cursor-pointer"
                title={theme === 'dark' ? t.nav.switchToLight : t.nav.switchToDark}
                aria-label={theme === 'dark' ? t.nav.switchToLight : t.nav.switchToDark}
              >
                {theme === 'dark' ? (
                  <Sun className="w-4 h-4 text-[#E3C17B]" />
                ) : (
                  <Moon className="w-4 h-4" />
                )}
              </button>
              <PWAInstallButton variant="header" t={t} />
              <button
                type="button"
                onClick={() => {
                  setEditingProduct(null);
                  setProductModalOpen(true);
                }}
                className="inline-flex items-center gap-1.5 bg-[#161618] hover:bg-slate-800 dark:bg-[#F2F5FA] dark:hover:bg-white dark:text-[#0B1528] active:scale-[0.98] text-white text-sm font-semibold px-3.5 sm:px-4 min-h-[38px] sm:py-2 rounded-xl shadow-sm transition-all whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span className="hidden md:inline">{t.nav.addProduct}</span>
                <span className="md:hidden">{t.nav.add}</span>
              </button>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 max-w-7xl w-full mx-auto px-3.5 sm:px-6 lg:px-8 pt-4 sm:pt-8 pb-24 sm:pb-10">
          {!hydrated ? (
            <div className="py-20 text-center text-sm text-muted">{t.storage.loading}</div>
          ) : activeTab === 'storage' ? (
            <StorageView
              products={products}
              currency={currency}
              viewMode={viewMode}
              t={t}
              onViewModeChange={handleViewModeChange}
              onOpenAdd={() => {
                setEditingProduct(null);
                setProductModalOpen(true);
              }}
              onOpenEdit={(product) => {
                setEditingProduct(product);
                setProductModalOpen(true);
              }}
              onDelete={handleDeleteProduct}
              onQuickCheckout={handleQuickCheckoutFromStorage}
              onOpenCheckoutTab={() => setActiveTab('checkout')}
            />
          ) : activeTab === 'checkout' ? (
            <CheckoutView
              products={products}
              currency={currency}
              cart={cart}
              discount={discount}
              t={t}
              onAddToCart={handleAddToCart}
              onSetCartQty={handleSetCartQty}
              onDiscountChange={setDiscount}
              onClearCart={() => {
                setCart({});
                setDiscount(0);
              }}
              onCompleteSale={handleCompleteSale}
            />
          ) : (
            <SettingsView
              sales={sales}
              currency={currency}
              language={language}
              theme={theme}
              t={t}
              defaultTrackStock={defaultTrackStock}
              selectedYear={selectedYear}
              storageEstimate={storageEstimate}
              onYearChange={setSelectedYear}
              onCurrencyChange={handleCurrencyChange}
              onLanguageChange={handleLanguageChange}
              onThemeChange={handleThemeChange}
              onDefaultTrackStockChange={handleDefaultTrackStockChange}
              onVoidSale={handleVoidSale}
              onExportBackup={handleExportBackup}
              onImportBackup={handleImportBackup}
              onRestoreSamples={handleRestoreSamples}
              onClearAllData={handleClearAllData}
              onNotifySuccess={(msg) => showToast(msg)}
            />
          )}
        </main>

        {/* Mobile Bottom Tab Bar */}
        <nav
          className="sm:hidden fixed bottom-0 left-0 right-0 z-30 bg-surface/95 backdrop-blur-md border-t border-line pb-safe"
          aria-label="Mobile navigation"
        >
          <div className="grid grid-cols-3 h-[60px]">
            {navItems.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`relative flex flex-col items-center justify-center gap-1 text-[11px] font-medium transition-colors cursor-pointer ${
                    active ? 'text-ink' : 'text-muted'
                  }`}
                >
                  <span
                    className={`relative flex items-center justify-center w-12 h-7 rounded-full transition-colors ${
                      active ? 'bg-slate-100 text-ink dark:bg-[#1B3159] dark:text-[#E3C17B]' : ''
                    }`}
                  >
                    {item.icon}
                    {item.id === 'checkout' && cartBadgeCount > 0 && (
                      <span className="absolute -top-0.5 right-1 min-w-[16px] h-4 px-1 rounded-full bg-emerald-600 dark:bg-[#C99A45] dark:text-[#0B1528] text-white text-[10px] font-bold inline-flex items-center justify-center tabular-nums">
                        {cartBadgeCount}
                      </span>
                    )}
                  </span>
                  <span>{item.mobileLabel}</span>
                </button>
              );
            })}
          </div>
        </nav>

        {/* Modals & Status */}
        <ProductModal
          open={productModalOpen}
          editingProduct={editingProduct}
          defaultTrackStock={defaultTrackStock}
          language={language}
          t={t}
          onClose={() => {
            setProductModalOpen(false);
            setEditingProduct(null);
          }}
          onSave={handleSaveProduct}
          onDelete={handleDeleteProduct}
          onNotifyError={(msg) => showToast(msg, 'error')}
        />

        <ConfirmModal
          open={confirmState.open}
          title={confirmState.title}
          message={confirmState.message}
          acceptLabel={confirmState.acceptLabel}
          cancelLabel={t.modals.cancel}
          onCancel={closeConfirm}
          onConfirm={() => {
            const cb = confirmState.onConfirm;
            closeConfirm();
            cb?.();
          }}
        />

        <ReceiptModal
          sale={receiptSale}
          currency={currency}
          language={language}
          t={t}
          onClose={() => setReceiptSale(null)}
        />

        <OfflineIndicator t={t} />
        <ToastContainer toasts={toasts} />
      </div>
    </MotionConfig>
  );
}

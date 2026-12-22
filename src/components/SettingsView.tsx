import React, {useEffect, useMemo, useRef, useState} from 'react';
import {
  BarChart2,
  BarChart3,
  Download,
  HardDrive,
  PackageCheck,
  RotateCcw,
  ShoppingCart,
  Smartphone,
  Trash2,
  TrendingUp,
  Upload,
} from 'lucide-react';
import {
  BarController,
  BarElement,
  CategoryScale,
  Chart,
  LinearScale,
  Tooltip,
} from 'chart.js';
import type {CurrencyCode, DeviceStorageEstimate, SaleRecord} from '../types';
import {formatBytes, formatCompactMoney, formatMoney, formatQuantity} from '../utils/format';
import {AndroidApkModal} from './Modals';
import {PWAInstallButton} from './PWAInstallButton';

Chart.register(BarController, BarElement, CategoryScale, LinearScale, Tooltip);

const MONTH_LABELS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

interface SettingsViewProps {
  sales: SaleRecord[];
  currency: CurrencyCode;
  defaultTrackStock: boolean;
  selectedYear: number;
  storageEstimate: DeviceStorageEstimate;
  onYearChange: (year: number) => void;
  onCurrencyChange: (currency: CurrencyCode) => void;
  onDefaultTrackStockChange: (value: boolean) => void;
  onVoidSale: (sale: SaleRecord) => void;
  onExportBackup: () => void;
  onImportBackup: (file: File) => void;
  onRestoreSamples: () => void;
  onClearAllData: () => void;
  onNotifySuccess: (msg: string) => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  sales,
  currency,
  defaultTrackStock,
  selectedYear,
  storageEstimate,
  onYearChange,
  onCurrencyChange,
  onDefaultTrackStockChange,
  onVoidSale,
  onExportBackup,
  onImportBackup,
  onRestoreSamples,
  onClearAllData,
  onNotifySuccess,
}) => {
  const [apkModalOpen, setApkModalOpen] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const chartRef = useRef<Chart | null>(null);
  const currentYear = new Date().getFullYear();

  const availableYears = useMemo(() => {
    const years = new Set<number>([currentYear]);
    for (const s of sales) {
      const y = new Date(s.timestamp).getFullYear();
      if (!Number.isNaN(y)) years.add(y);
    }
    return Array.from(years).sort((a, b) => b - a);
  }, [sales, currentYear]);

  const activeYear = availableYears.includes(selectedYear) ? selectedYear : availableYears[0];

  const yearSummary = useMemo(() => {
    const yearSales = sales.filter((s) => new Date(s.timestamp).getFullYear() === activeYear);
    const annualTotal = yearSales.reduce((sum, s) => sum + (Number(s.total) || 0), 0);
    const orderCount = yearSales.length;
    const unitsSold = yearSales.reduce(
      (sum, s) => sum + (s.items || []).reduce((a, it) => a + (Number(it.qty) || 0), 0),
      0
    );
    const avgOrder = orderCount > 0 ? annualTotal / orderCount : 0;

    const monthlyTotals = new Array<number>(12).fill(0);
    for (const s of yearSales) {
      const m = new Date(s.timestamp).getMonth();
      if (m >= 0 && m < 12) monthlyTotals[m] += Number(s.total) || 0;
    }

    return {
      yearSales,
      annualTotal,
      orderCount,
      unitsSold: Math.round(unitsSold * 100) / 100,
      avgOrder,
      monthlyTotals,
    };
  }, [sales, activeYear]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    if (chartRef.current) {
      chartRef.current.destroy();
    }

    chartRef.current = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: MONTH_LABELS,
        datasets: [
          {
            label: 'Earnings',
            data: yearSummary.monthlyTotals,
            backgroundColor: yearSummary.monthlyTotals.map((v) =>
              v > 0 ? '#059669' : '#E5E7EB'
            ),
            borderRadius: 6,
            borderSkipped: false,
            maxBarThickness: 32,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {display: false},
          tooltip: {
            backgroundColor: '#111827',
            padding: 10,
            cornerRadius: 8,
            callbacks: {
              label(context) {
                return ` ${formatMoney(Number(context.parsed.y) || 0, currency)}`;
              },
            },
          },
        },
        scales: {
          x: {
            grid: {display: false},
            ticks: {color: '#6B7280', font: {family: 'Plus Jakarta Sans', size: 11}},
          },
          y: {
            beginAtZero: true,
            grid: {color: '#F1F5F9'},
            border: {display: false},
            ticks: {
              color: '#6B7280',
              font: {family: 'Plus Jakarta Sans', size: 10},
              callback(value) {
                const n = Number(value);
                if (n >= 1000000) return `${(n / 1000000).toFixed(1)}M`;
                if (n >= 1000) return `${(n / 1000).toFixed(0)}k`;
                return String(n);
              },
            },
          },
        },
      },
    });

    return () => {
      chartRef.current?.destroy();
      chartRef.current = null;
    };
  }, [yearSummary.monthlyTotals, currency]);

  const storagePercent =
    storageEstimate.quota > 0
      ? Math.min(100, (storageEstimate.usage / storageEstimate.quota) * 100)
      : 0;

  return (
    <section className="space-y-4 sm:space-y-6 animate-in">
      <div className="flex items-end justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-ink">Settings</h1>
          <p className="text-xs sm:text-sm text-muted mt-0.5 hidden sm:block">
            Track annual earnings, review completed checkouts, and manage phone storage & APK setup.
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <label htmlFor="earningsYearSelect" className="text-xs font-medium text-muted">
            Year
          </label>
          <select
            id="earningsYearSelect"
            value={activeYear}
            onChange={(e) => onYearChange(Number(e.target.value) || currentYear)}
            className="bg-surface border border-line rounded-xl px-3 py-2 text-sm font-medium text-ink focus:outline-none focus:ring-2 focus:ring-ink/10 cursor-pointer"
          >
            {availableYears.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Annual Earnings KPIs: 2x2 on phones, 4x1 on desktop */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4">
        <div className="bg-surface border border-line rounded-2xl p-3.5 sm:p-5">
          <div className="flex items-center justify-between gap-1.5">
            <p className="text-[11px] sm:text-xs font-medium text-muted truncate">Annual Earnings</p>
            <TrendingUp className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-emerald-600 shrink-0" />
          </div>
          <p className="text-lg sm:text-2xl font-bold text-ink mt-1.5 tabular-nums truncate">
            <span className="sm:hidden">{formatCompactMoney(yearSummary.annualTotal, currency)}</span>
            <span className="hidden sm:inline">{formatMoney(yearSummary.annualTotal, currency)}</span>
          </p>
          <p className="text-[11px] text-muted mt-0.5 hidden sm:block">Total revenue in {activeYear}</p>
        </div>

        <div className="bg-surface border border-line rounded-2xl p-3.5 sm:p-5">
          <div className="flex items-center justify-between gap-1.5">
            <p className="text-[11px] sm:text-xs font-medium text-muted truncate">Orders</p>
            <ShoppingCart className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-indigo-600 shrink-0" />
          </div>
          <p className="text-lg sm:text-2xl font-bold text-ink mt-1.5 tabular-nums">
            {yearSummary.orderCount.toLocaleString('en-US')}
          </p>
          <p className="text-[11px] text-muted mt-0.5 hidden sm:block">Successful checkouts</p>
        </div>

        <div className="bg-surface border border-line rounded-2xl p-3.5 sm:p-5">
          <div className="flex items-center justify-between gap-1.5">
            <p className="text-[11px] sm:text-xs font-medium text-muted truncate">Qty Sold</p>
            <PackageCheck className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-slate-600 shrink-0" />
          </div>
          <p className="text-lg sm:text-2xl font-bold text-ink mt-1.5 tabular-nums">
            {yearSummary.unitsSold.toLocaleString('en-US')}
          </p>
          <p className="text-[11px] text-muted mt-0.5 hidden sm:block">Across all items</p>
        </div>

        <div className="bg-surface border border-line rounded-2xl p-3.5 sm:p-5">
          <div className="flex items-center justify-between gap-1.5">
            <p className="text-[11px] sm:text-xs font-medium text-muted truncate">Avg. Order</p>
            <BarChart3 className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-600 shrink-0" />
          </div>
          <p className="text-lg sm:text-2xl font-bold text-ink mt-1.5 tabular-nums truncate">
            <span className="sm:hidden">{formatCompactMoney(yearSummary.avgOrder, currency)}</span>
            <span className="hidden sm:inline">{formatMoney(yearSummary.avgOrder, currency)}</span>
          </p>
          <p className="text-[11px] text-muted mt-0.5 hidden sm:block">Per checkout</p>
        </div>
      </div>

      {/* Monthly Earnings Chart */}
      <div className="bg-surface border border-line rounded-2xl p-4 sm:p-6">
        <div className="mb-4">
          <h2 className="text-sm sm:text-base font-semibold text-ink">Monthly Earnings</h2>
          <p className="text-xs text-muted mt-0.5">
            Updates automatically after every completed sale.
          </p>
        </div>
        <div className="relative h-52 sm:h-64">
          <canvas ref={canvasRef} />
          {yearSummary.orderCount === 0 && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-surface/85 rounded-xl text-center p-4">
              <div className="w-10 h-10 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mb-2">
                <BarChart2 className="w-5 h-5" />
              </div>
              <p className="text-sm font-medium text-ink">No earnings yet in {activeYear}</p>
              <p className="text-xs text-muted mt-0.5">
                Complete a sale in Checkout to see your chart here.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Preferences, APK, Storage, Sales History */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6 items-start">
        <div className="lg:col-span-5 lg:order-2 space-y-4">
          <div className="bg-surface border border-line rounded-2xl p-4 sm:p-5 space-y-4">
            <h2 className="text-base font-semibold text-ink">Preferences</h2>

            <div>
              <label
                htmlFor="currencySelect"
                className="block text-sm font-medium text-ink mb-1.5"
              >
                Display Currency
              </label>
              <select
                id="currencySelect"
                value={currency}
                onChange={(e) => onCurrencyChange(e.target.value as CurrencyCode)}
                className="w-full bg-canvas border border-line rounded-xl px-3.5 py-2.5 text-base sm:text-sm text-ink focus:bg-surface focus:outline-none focus:ring-2 focus:ring-ink/10 cursor-pointer"
              >
                <option value="UZS">UZS — Uzbek so&apos;m</option>
                <option value="USD">USD — US Dollar ($)</option>
                <option value="EUR">EUR — Euro (€)</option>
              </select>
            </div>

            <div className="flex items-center justify-between gap-3 pt-1">
              <div className="min-w-0">
                <p className="text-sm font-medium text-ink">Track stock by default</p>
                <p className="text-xs text-muted">
                  Turn off if you usually add unitless items.
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={defaultTrackStock}
                onClick={() => onDefaultTrackStockChange(!defaultTrackStock)}
                className={`relative w-12 h-7 rounded-full transition-colors shrink-0 cursor-pointer ${
                  defaultTrackStock ? 'bg-emerald-600' : 'bg-slate-300'
                }`}
              >
                <span
                  className={`block w-5 h-5 rounded-full bg-white shadow transition-transform ${
                    defaultTrackStock ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>

            <div className="pt-2 border-t border-line space-y-2.5">
              <PWAInstallButton variant="card" />
              <button
                type="button"
                onClick={() => setApkModalOpen(true)}
                className="w-full flex items-center justify-between gap-3 px-4 py-3 rounded-xl border border-line bg-canvas hover:bg-slate-200/60 text-ink text-sm font-medium transition-colors cursor-pointer"
              >
                <span className="flex items-center gap-2.5">
                  <Smartphone className="w-4 h-4 shrink-0 text-emerald-600" />
                  <span>Export as Android APK</span>
                </span>
                <Download className="w-4 h-4 shrink-0 text-muted" />
              </button>
            </div>
          </div>

          <div className="bg-surface border border-line rounded-2xl p-4 sm:p-5 space-y-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h2 className="text-base font-semibold text-ink">Phone Storage & Backup</h2>
                <p className="text-xs text-muted mt-0.5">
                  Products, photos, and sales stay saved offline on this device.
                </p>
              </div>
              <HardDrive className="w-4 h-4 text-slate-500 shrink-0 mt-1" />
            </div>

            {storageEstimate.quota > 0 && (
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs text-muted tabular-nums">
                  <span>{formatBytes(storageEstimate.usage)} used</span>
                  <span>{formatBytes(storageEstimate.quota)} available</span>
                </div>
                <div className="w-full h-2 rounded-full bg-canvas overflow-hidden">
                  <div
                    className="h-full bg-emerald-600 rounded-full transition-all"
                    style={{width: `${Math.max(storageEstimate.usage > 0 ? 2 : 0, storagePercent)}%`}}
                  />
                </div>
              </div>
            )}

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={onExportBackup}
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl border border-line bg-surface hover:bg-canvas text-sm font-medium text-ink transition-colors whitespace-nowrap cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span>Export</span>
              </button>
              <label className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl border border-line bg-surface hover:bg-canvas text-sm font-medium text-ink transition-colors cursor-pointer whitespace-nowrap">
                <Upload className="w-4 h-4" />
                <span>Import</span>
                <input
                  type="file"
                  accept=".json,application/json"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) onImportBackup(file);
                    e.target.value = '';
                  }}
                />
              </label>
            </div>

            <div className="pt-3 border-t border-line flex flex-wrap gap-2">
              <button
                type="button"
                onClick={onRestoreSamples}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Restore samples</span>
              </button>
              <button
                type="button"
                onClick={onClearAllData}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Clear all data</span>
              </button>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 lg:order-1 bg-surface border border-line rounded-2xl overflow-hidden">
          <div className="px-4 sm:px-5 py-3.5 sm:py-4 border-b border-line flex items-center justify-between">
            <h2 className="text-base font-semibold text-ink">Sales History</h2>
            <span className="text-xs text-muted tabular-nums">
              {yearSummary.orderCount} {yearSummary.orderCount === 1 ? 'sale' : 'sales'}
            </span>
          </div>
          <div className="divide-y divide-line max-h-[380px] overflow-y-auto">
            {yearSummary.yearSales.length === 0 ? (
              <div className="p-8 text-center">
                <p className="text-sm font-medium text-ink">No sales yet in {activeYear}</p>
                <p className="text-xs text-muted mt-1">
                  Completed orders from Checkout will appear here.
                </p>
              </div>
            ) : (
              yearSummary.yearSales.map((s) => {
                const dateLabel = new Date(s.timestamp).toLocaleString(undefined, {
                  dateStyle: 'medium',
                  timeStyle: 'short',
                });
                const summary = (s.items || [])
                  .map((it) => `${formatQuantity(it.qty, it.unit)} × ${it.name}`)
                  .join(', ');
                return (
                  <div
                    key={s.id}
                    className="px-4 sm:px-5 py-3.5 flex items-center justify-between gap-3 hover:bg-canvas/50 transition-colors"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-ink truncate">
                        {summary || 'Order'}
                      </p>
                      <p className="text-xs text-muted mt-0.5">{dateLabel}</p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-sm font-bold text-emerald-700 tabular-nums">
                        {formatMoney(s.total, currency)}
                      </span>
                      <button
                        type="button"
                        onClick={() => onVoidSale(s)}
                        className="p-2 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                        title="Delete sale record & restore stock"
                        aria-label="Delete sale record"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>

      <AndroidApkModal
        open={apkModalOpen}
        onClose={() => setApkModalOpen(false)}
        onCopied={() => onNotifySuccess('Copied to clipboard')}
      />
    </section>
  );
};

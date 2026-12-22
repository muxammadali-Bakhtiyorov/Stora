import React, {useEffect, useRef, useState} from 'react';
import {
  AlertCircle,
  AlertTriangle,
  Camera,
  Check,
  CheckCircle2,
  Copy,
  ImagePlus,
  Smartphone,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import type {CurrencyCode, LanguageCode, Product, SaleRecord, ToastItem} from '../types';
import type {Translations} from '../i18n/translations';
import {
  allowsDecimalUnit,
  compressImageToDataUrl,
  formatMoney,
  formatQuantity,
  isStockTracked,
} from '../utils/format';

const UNIT_PRESETS_BY_LANG: Record<LanguageCode, string[]> = {
  en: ['pcs', 'kg', 'g', 'L', 'box', 'pack', 'm'],
  ru: ['шт', 'кг', 'г', 'л', 'уп', 'кор', 'м'],
  uz: ['dona', 'kg', 'g', 'L', 'quti', 'paket', 'm'],
};

/* ---------- Add / Edit Product Modal (Mobile Bottom Sheet) ---------- */
interface ProductModalProps {
  open: boolean;
  editingProduct: Product | null;
  defaultTrackStock: boolean;
  language: LanguageCode;
  t: Translations;
  onClose: () => void;
  onSave: (payload: {
    id?: string;
    name: string;
    cost: number;
    trackStock: boolean;
    stock: number;
    unit: string;
    photo: string;
  }) => void;
  onDelete?: (product: Product) => void;
  onNotifyError: (message: string) => void;
}

export const ProductModal: React.FC<ProductModalProps> = ({
  open,
  editingProduct,
  defaultTrackStock,
  language,
  t,
  onClose,
  onSave,
  onDelete,
  onNotifyError,
}) => {
  const [name, setName] = useState('');
  const [cost, setCost] = useState('');
  const [trackStock, setTrackStock] = useState(true);
  const [stock, setStock] = useState('1');
  const [unit, setUnit] = useState('');
  const [photo, setPhoto] = useState('');
  const [error, setError] = useState('');
  const [processingPhoto, setProcessingPhoto] = useState(false);
  const nameRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    setError('');
    if (editingProduct) {
      setName(editingProduct.name);
      setCost(String(editingProduct.cost));
      setTrackStock(isStockTracked(editingProduct));
      setStock(String(editingProduct.stock ?? 0));
      setUnit(editingProduct.unit ?? '');
      setPhoto(editingProduct.photo || '');
    } else {
      setName('');
      setCost('');
      setTrackStock(defaultTrackStock);
      setStock('1');
      setUnit('');
      setPhoto('');
    }
    const timer = window.setTimeout(() => nameRef.current?.focus(), 80);
    return () => window.clearTimeout(timer);
  }, [open, editingProduct, defaultTrackStock]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      onNotifyError(t.modals.errImageType);
      return;
    }
    setProcessingPhoto(true);
    try {
      const dataUrl = await compressImageToDataUrl(file, 640, 0.82);
      setPhoto(dataUrl);
    } catch {
      onNotifyError(t.modals.errImageRead);
    } finally {
      setProcessingPhoto(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    const parsedCost = parseFloat(cost);
    const trimmedUnit = unit.trim();
    const rawStock = parseFloat(stock);
    const parsedStock = trackStock
      ? allowsDecimalUnit(trimmedUnit)
        ? Math.max(0, Number.isFinite(rawStock) ? rawStock : 0)
        : Math.max(0, Math.floor(Number.isFinite(rawStock) ? rawStock : 0))
      : 0;

    if (!trimmedName) {
      setError(t.modals.errName);
      return;
    }
    if (Number.isNaN(parsedCost) || parsedCost < 0) {
      setError(t.modals.errCost);
      return;
    }

    onSave({
      id: editingProduct?.id,
      name: trimmedName,
      cost: parsedCost,
      trackStock,
      stock: parsedStock,
      unit: trackStock ? trimmedUnit : '',
      photo,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-950/55 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="bg-surface w-full sm:max-w-md rounded-t-3xl sm:rounded-2xl shadow-2xl border border-line max-h-[92dvh] flex flex-col overflow-hidden animate-in"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drag handle on mobile */}
        <div className="sm:hidden pt-2.5 pb-1 flex justify-center shrink-0">
          <div className="w-10 h-1 rounded-full bg-slate-300 dark:bg-white/20" />
        </div>

        <div className="px-5 sm:px-6 py-3 sm:py-4 border-b border-line flex items-center justify-between shrink-0">
          <h2 className="text-lg font-semibold text-ink">
            {editingProduct ? t.modals.editProduct : t.modals.addProduct}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="p-2 -mr-2 text-slate-400 hover:text-ink hover:bg-canvas rounded-lg transition-colors cursor-pointer"
            aria-label={t.modals.cancel}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col flex-1 overflow-hidden">
          <div className="p-5 sm:p-6 space-y-4 overflow-y-auto flex-1">
            {/* Photo */}
            <div>
              <label className="block text-sm font-medium text-ink mb-1.5">{t.modals.productPhoto}</label>
              <div className="flex items-center gap-3.5">
                <div className="w-20 h-20 rounded-xl bg-canvas border border-dashed border-slate-300 dark:border-white/20 flex items-center justify-center overflow-hidden shrink-0">
                  {photo ? (
                    <img
                      src={photo}
                      alt={t.modals.productPhoto}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <ImagePlus className="w-6 h-6 text-slate-400 dark:text-[#6B82AA]" />
                  )}
                </div>
                <div className="flex-1 space-y-2">
                  <div className="flex flex-wrap gap-2">
                    <label className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-xl bg-canvas hover:bg-slate-200/70 dark:hover:bg-[#192D52] border border-line text-xs font-medium text-ink cursor-pointer transition-colors">
                      <Upload className="w-3.5 h-3.5" />
                      <span>{processingPhoto ? t.modals.savingPhoto : t.modals.gallery}</span>
                      <input type="file" accept="image/*" className="hidden" onChange={handleFile} />
                    </label>
                    <label className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-xl bg-canvas hover:bg-slate-200/70 dark:hover:bg-[#192D52] border border-line text-xs font-medium text-ink cursor-pointer transition-colors">
                      <Camera className="w-3.5 h-3.5" />
                      <span>{t.modals.camera}</span>
                      <input
                        type="file"
                        accept="image/*"
                        capture="environment"
                        className="hidden"
                        onChange={handleFile}
                      />
                    </label>
                    {photo && (
                      <button
                        type="button"
                        onClick={() => setPhoto('')}
                        className="inline-flex items-center px-2.5 py-2 rounded-xl text-xs font-medium text-rose-600 dark:text-rose-300 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors cursor-pointer"
                      >
                        {t.modals.remove}
                      </button>
                    )}
                  </div>
                  <p className="text-[11px] text-muted">{t.modals.savedOfflineNote}</p>
                </div>
              </div>
            </div>

            {/* Name */}
            <div>
              <label htmlFor="productNameInput" className="block text-sm font-medium text-ink mb-1.5">
                {t.modals.productName} <span className="text-rose-500">*</span>
              </label>
              <input
                ref={nameRef}
                id="productNameInput"
                type="text"
                required
                maxLength={80}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={t.modals.namePlaceholder}
                className="w-full px-3.5 py-3 sm:py-2.5 bg-canvas border border-line rounded-xl text-base sm:text-sm text-ink placeholder:text-slate-400 focus:bg-surface focus:outline-none focus:ring-2 focus:ring-ink/10 focus:border-slate-400 transition-all"
              />
            </div>

            {/* Cost */}
            <div>
              <label htmlFor="productCostInput" className="block text-sm font-medium text-ink mb-1.5">
                {t.modals.costPrice} <span className="text-rose-500">*</span>
              </label>
              <input
                id="productCostInput"
                type="number"
                required
                min={0}
                step="any"
                value={cost}
                onChange={(e) => setCost(e.target.value)}
                placeholder="0"
                className="w-full px-3.5 py-3 sm:py-2.5 bg-canvas border border-line rounded-xl text-base sm:text-sm text-ink tabular-nums placeholder:text-slate-400 focus:bg-surface focus:outline-none focus:ring-2 focus:ring-ink/10 focus:border-slate-400 transition-all"
              />
            </div>

            {/* Track stock / units toggle */}
            <div className="rounded-xl bg-canvas border border-line p-3.5 space-y-3">
              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-ink">{t.modals.trackStockUnits}</p>
                  <p className="text-xs text-muted">
                    {trackStock ? t.modals.trackStockOnDesc : t.modals.trackStockOffDesc}
                  </p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={trackStock}
                  onClick={() => setTrackStock((v) => !v)}
                  className={`relative w-12 h-7 rounded-full transition-colors shrink-0 cursor-pointer ${
                    trackStock ? 'bg-emerald-600 dark:bg-[#C99A45]' : 'bg-slate-300 dark:bg-[#233961]'
                  }`}
                >
                  <span
                    className={`block w-5 h-5 rounded-full bg-white shadow transition-transform ${
                      trackStock ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>

              {trackStock && (
                <div className="space-y-3 pt-2 border-t border-line">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label
                        htmlFor="productStockInput"
                        className="block text-xs font-medium text-muted mb-1"
                      >
                        {t.modals.qtyInStock}
                      </label>
                      <input
                        id="productStockInput"
                        type="number"
                        min={0}
                        step="any"
                        value={stock}
                        onChange={(e) => setStock(e.target.value)}
                        className="w-full px-3 py-2.5 bg-surface border border-line rounded-xl text-base sm:text-sm text-ink tabular-nums focus:outline-none focus:ring-2 focus:ring-ink/10 focus:border-slate-400"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="productUnitInput"
                        className="block text-xs font-medium text-muted mb-1"
                      >
                        {t.modals.unitOptional}
                      </label>
                      <input
                        id="productUnitInput"
                        type="text"
                        maxLength={12}
                        value={unit}
                        onChange={(e) => setUnit(e.target.value)}
                        placeholder={t.modals.unitPlaceholder}
                        className="w-full px-3 py-2.5 bg-surface border border-line rounded-xl text-base sm:text-sm text-ink placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-ink/10 focus:border-slate-400"
                      />
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    <button
                      type="button"
                      onClick={() => setUnit('')}
                      className={`px-2.5 py-1 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                        unit === ''
                          ? 'bg-[#161618] text-white border-[#161618] dark:bg-[#F2F5FA] dark:text-[#0B1528] dark:border-[#F2F5FA]'
                          : 'bg-surface text-muted border-line hover:text-ink'
                      }`}
                    >
                      {t.modals.noUnit}
                    </button>
                    {UNIT_PRESETS_BY_LANG[language].map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => setUnit(preset)}
                        className={`px-2.5 py-1 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                          unit === preset
                            ? 'bg-[#161618] text-white border-[#161618] dark:bg-[#F2F5FA] dark:text-[#0B1528] dark:border-[#F2F5FA]'
                            : 'bg-surface text-muted border-line hover:text-ink'
                        }`}
                      >
                        {preset}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {editingProduct && onDelete && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onDelete(editingProduct);
                }}
                className="w-full py-2.5 rounded-xl text-sm font-medium text-rose-600 hover:bg-rose-50 transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
                <span>{t.modals.deleteProduct}</span>
              </button>
            )}

            {error && <p className="text-xs text-rose-600 font-medium">{error}</p>}
          </div>

          {/* Sticky Footer */}
          <div className="px-5 sm:px-6 py-3.5 border-t border-line bg-surface flex items-center gap-2.5 shrink-0 pb-safe">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 sm:flex-none px-4 py-3 sm:py-2.5 rounded-xl text-sm font-medium text-muted hover:text-ink hover:bg-canvas transition-colors cursor-pointer"
            >
              {t.modals.cancel}
            </button>
            <button
              type="submit"
              disabled={processingPhoto}
              className="flex-1 px-5 py-3 sm:py-2.5 rounded-xl bg-[#161618] hover:bg-slate-800 dark:bg-[#F2F5FA] dark:hover:bg-white dark:text-[#0B1528] disabled:opacity-60 text-white text-sm font-semibold shadow-sm transition-all cursor-pointer"
            >
              {editingProduct ? t.modals.saveChanges : t.modals.saveProduct}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

/* ---------- Android APK Packaging Modal ---------- */
interface AndroidApkModalProps {
  open: boolean;
  t: Translations;
  onClose: () => void;
  onCopied: () => void;
}

export const AndroidApkModal: React.FC<AndroidApkModalProps> = ({open, t, onClose, onCopied}) => {
  if (!open) return null;

  const appUrl = typeof window !== 'undefined' ? window.location.origin : '';
  const copyText = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      onCopied();
    } catch {
      // Fallback ignored
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-950/55 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="bg-surface w-full sm:max-w-md rounded-t-3xl sm:rounded-2xl shadow-2xl border border-line max-h-[90dvh] flex flex-col overflow-hidden animate-in pb-safe"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sm:hidden pt-2.5 pb-1 flex justify-center shrink-0">
          <div className="w-10 h-1 rounded-full bg-slate-300 dark:bg-white/20" />
        </div>
        <div className="px-5 py-3.5 border-b border-line flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Smartphone className="w-4 h-4 text-emerald-600 dark:text-[#E3C17B]" />
            <h3 className="text-base font-semibold text-ink">{t.modals.apkTitle}</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 -mr-1.5 text-slate-400 hover:text-ink rounded-lg cursor-pointer"
            aria-label={t.modals.cancel}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-5 overflow-y-auto text-sm">
          <p className="text-muted text-xs leading-relaxed">
            {t.modals.apkIntro}
          </p>

          <div className="space-y-2.5">
            <h4 className="text-sm font-semibold text-ink">{t.modals.apkOpt1Title}</h4>
            <ol className="space-y-1.5 text-xs text-muted list-decimal list-inside leading-relaxed">
              <li>{t.modals.apkOpt1Step1}</li>
              <li>{t.modals.apkOpt1Step2}</li>
              <li>{t.modals.apkOpt1Step3}</li>
            </ol>
            {appUrl && (
              <div className="flex flex-col gap-2">
                <div className="flex items-center gap-2 bg-canvas border border-line rounded-xl px-3 py-2">
                  <span className="text-xs text-ink truncate flex-1">{appUrl}</span>
                  <button
                    type="button"
                    onClick={() => copyText(appUrl)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-surface border border-line text-xs font-medium text-ink shrink-0 cursor-pointer"
                  >
                    <Copy className="w-3 h-3" />
                    <span>{t.modals.copy}</span>
                  </button>
                </div>
                <a
                  href={`https://www.pwabuilder.com/reportcard?site=${encodeURIComponent(appUrl)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 dark:bg-[#C99A45] dark:hover:bg-[#D9B36C] dark:text-[#0B1528] text-white text-xs font-semibold text-center transition-colors"
                >
                  {t.modals.openPwaBuilder}
                </a>
              </div>
            )}
          </div>

          <div className="space-y-2 pt-3 border-t border-line">
            <h4 className="text-sm font-semibold text-ink">{t.modals.apkOpt2Title}</h4>
            <p className="text-xs text-muted">{t.modals.apkOpt2Body}</p>
            <div className="relative bg-[#0B1528] border border-white/10 text-slate-100 rounded-xl p-3 text-[11px] font-mono leading-relaxed overflow-x-auto">
              <pre>{`npm install
npm run build
npm i @capacitor/core @capacitor/cli @capacitor/android
npx cap add android
npx cap sync android
npx cap open android`}</pre>
            </div>
            <p className="text-xs text-muted">{t.modals.apkOpt2Footer}</p>
          </div>
        </div>

        <div className="px-5 py-3.5 border-t border-line">
          <button
            type="button"
            onClick={onClose}
            className="w-full py-3 rounded-xl bg-[#161618] hover:bg-slate-800 dark:bg-[#F2F5FA] dark:hover:bg-white dark:text-[#0B1528] text-white text-sm font-semibold transition-colors cursor-pointer"
          >
            {t.modals.done}
          </button>
        </div>
      </div>
    </div>
  );
};

/* ---------- Confirmation Modal ---------- */
interface ConfirmModalProps {
  open: boolean;
  title: string;
  message: string;
  acceptLabel: string;
  cancelLabel: string;
  onCancel: () => void;
  onConfirm: () => void;
}

export const ConfirmModal: React.FC<ConfirmModalProps> = ({
  open,
  title,
  message,
  acceptLabel,
  cancelLabel,
  onCancel,
  onConfirm,
}) => {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCancel();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onCancel]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/55 backdrop-blur-sm"
      onClick={onCancel}
    >
      <div
        className="bg-surface w-full max-w-sm rounded-2xl shadow-2xl border border-line p-6 space-y-4 animate-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="space-y-1.5">
          <h3 className="text-base font-semibold text-ink">{title}</h3>
          <p className="text-sm text-muted">{message}</p>
        </div>
        <div className="flex items-center justify-end gap-2 pt-1">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2.5 rounded-xl text-sm font-medium text-muted hover:text-ink hover:bg-canvas transition-colors cursor-pointer"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold transition-colors cursor-pointer"
          >
            {acceptLabel}
          </button>
        </div>
      </div>
    </div>
  );
};

/* ---------- Sale Receipt Modal ---------- */
interface ReceiptModalProps {
  sale: SaleRecord | null;
  currency: CurrencyCode;
  language: LanguageCode;
  t: Translations;
  onClose: () => void;
}

export const ReceiptModal: React.FC<ReceiptModalProps> = ({sale, currency, language, t, onClose}) => {
  useEffect(() => {
    if (!sale) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [sale, onClose]);

  if (!sale) return null;

  const dateLabel = new Date(sale.timestamp).toLocaleString(
    language === 'ru' ? 'ru-RU' : language === 'uz' ? 'uz-UZ' : undefined,
    {
      dateStyle: 'medium',
      timeStyle: 'short',
    }
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-950/55 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="bg-surface w-full sm:max-w-sm rounded-t-3xl sm:rounded-2xl shadow-2xl border border-line p-6 space-y-5 animate-in pb-safe"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-600 dark:bg-[#2B261F] dark:text-[#E3C17B] mx-auto flex items-center justify-center">
            <Check className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-semibold text-ink">{t.modals.saleCompleted}</h3>
          <p className="text-xs text-muted">{dateLabel}</p>
        </div>

        <div className="border-y border-line py-3 space-y-2 text-sm max-h-52 overflow-y-auto">
          {sale.items.map((it, idx) => (
            <div key={`${it.productId}_${idx}`} className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="font-medium text-ink truncate">{it.name}</p>
                <p className="text-xs text-muted tabular-nums">
                  {formatQuantity(it.qty, it.unit)} × {formatMoney(it.unitCost, currency)}
                </p>
              </div>
              <span className="font-semibold text-ink tabular-nums shrink-0">
                {formatMoney(it.lineTotal, currency)}
              </span>
            </div>
          ))}
        </div>

        <div className="space-y-1 text-sm">
          {sale.discount > 0 && (
            <div className="flex items-center justify-between text-muted">
              <span>{t.checkout.discount}</span>
              <span className="tabular-nums">−{formatMoney(sale.discount, currency)}</span>
            </div>
          )}
          <div className="flex items-center justify-between font-bold text-base text-ink pt-1">
            <span>{t.modals.totalPaid}</span>
            <span className="tabular-nums">{formatMoney(sale.total, currency)}</span>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="w-full py-3 rounded-xl bg-[#161618] hover:bg-slate-800 dark:bg-[#F2F5FA] dark:hover:bg-white dark:text-[#0B1528] text-white text-sm font-semibold transition-colors cursor-pointer"
        >
          {t.modals.done}
        </button>
      </div>
    </div>
  );
};

/* ---------- Toasts ---------- */
interface ToastContainerProps {
  toasts: ToastItem[];
}

export const ToastContainer: React.FC<ToastContainerProps> = ({toasts}) => (
  <div className="fixed top-16 sm:top-auto sm:bottom-5 left-4 right-4 sm:left-auto sm:right-5 z-50 flex flex-col items-center sm:items-end gap-2 pointer-events-none">
    {toasts.map((toast) => {
      const colorClass =
        toast.type === 'error'
          ? 'bg-rose-600 text-white'
          : toast.type === 'warning'
            ? 'bg-amber-600 text-white'
            : 'bg-[#161618] dark:bg-[#F2F5FA] dark:text-[#0B1528] text-white';
      const Icon =
        toast.type === 'error'
          ? AlertCircle
          : toast.type === 'warning'
            ? AlertTriangle
            : CheckCircle2;
      return (
        <div
          key={toast.id}
          className={`pointer-events-auto flex items-center gap-2 px-4 py-2.5 rounded-xl shadow-lg text-sm font-medium animate-in ${colorClass}`}
        >
          <Icon className="w-4 h-4 shrink-0" />
          <span>{toast.message}</span>
        </div>
      );
    })}
  </div>
);

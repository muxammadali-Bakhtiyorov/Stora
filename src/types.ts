export type CurrencyCode = 'UZS' | 'USD' | 'EUR';
export type LanguageCode = 'en' | 'ru' | 'uz';
export type ThemeMode = 'light' | 'dark';
export type ViewMode = 'grid' | 'list';
export type NavTab = 'storage' | 'checkout' | 'settings';
export type SortOption = 'newest' | 'name' | 'cost-desc' | 'cost-asc' | 'stock-asc';

export interface Product {
  id: string;
  name: string;
  cost: number;
  /** When false, product is unitless / untracked and always available at checkout. */
  trackStock?: boolean;
  stock: number;
  /** Optional unit label when tracking stock (e.g. "pcs", "kg", "box", "L"). Empty means plain number. */
  unit?: string;
  photo: string;
  createdAt: number;
}

export interface SaleItem {
  productId: string;
  name: string;
  unitCost: number;
  qty: number;
  unit?: string;
  lineTotal: number;
}

export interface SaleRecord {
  id: string;
  timestamp: number;
  items: SaleItem[];
  subtotal: number;
  discount: number;
  total: number;
}

export interface AppPreferences {
  currency: CurrencyCode;
  viewMode: ViewMode;
  defaultTrackStock: boolean;
  language: LanguageCode;
  theme: ThemeMode;
}

export interface DeviceStorageEstimate {
  usage: number;
  quota: number;
  persisted: boolean;
}

export interface ToastItem {
  id: string;
  message: string;
  type: 'success' | 'warning' | 'error';
}

import type {
  AppPreferences,
  CurrencyCode,
  DeviceStorageEstimate,
  LanguageCode,
  Product,
  SaleRecord,
  ThemeMode,
} from '../types';
import {
  SAMPLE_TSHIRT_PHOTO,
  SAMPLE_WALLET_PHOTO,
  createSampleProducts,
} from '../utils/format';

const DB_NAME = 'stora_device_db';
const DB_VERSION = 1;
const STORE_PRODUCTS = 'products';
const STORE_SALES = 'sales';
const STORE_META = 'meta';
const LEGACY_LS_KEY = 'stora_inventory_app_v1';

const DEFAULT_PREFS: AppPreferences = {
  currency: 'UZS',
  viewMode: 'grid',
  defaultTrackStock: true,
  language: 'uz',
  theme: 'dark',
};

export interface LoadedStore {
  products: Product[];
  sales: SaleRecord[];
  preferences: AppPreferences;
}

function isValidLang(value: unknown): value is LanguageCode {
  return value === 'en' || value === 'ru' || value === 'uz';
}

function isValidTheme(value: unknown): value is ThemeMode {
  return value === 'light' || value === 'dark';
}

function isIndexedDBAvailable(): boolean {
  return typeof window !== 'undefined' && typeof window.indexedDB !== 'undefined';
}

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = window.indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_PRODUCTS)) {
        db.createObjectStore(STORE_PRODUCTS, {keyPath: 'id'});
      }
      if (!db.objectStoreNames.contains(STORE_SALES)) {
        db.createObjectStore(STORE_SALES, {keyPath: 'id'});
      }
      if (!db.objectStoreNames.contains(STORE_META)) {
        db.createObjectStore(STORE_META, {keyPath: 'key'});
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error('Failed to open device storage'));
  });
}

function readAllFromStore<T>(db: IDBDatabase, storeName: string): Promise<T[]> {
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readonly');
    const req = tx.objectStore(storeName).getAll();
    req.onsuccess = () => resolve((req.result as T[]) ?? []);
    req.onerror = () => reject(req.error ?? new Error(`Failed reading ${storeName}`));
  });
}

function getMeta<T>(db: IDBDatabase, key: string): Promise<T | undefined> {
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_META, 'readonly');
    const req = tx.objectStore(STORE_META).get(key);
    req.onsuccess = () => resolve(req.result?.value as T | undefined);
    req.onerror = () => reject(req.error ?? new Error(`Failed reading meta ${key}`));
  });
}

function writeSnapshotToIndexedDB(
  db: IDBDatabase,
  data: {products?: Product[]; sales?: SaleRecord[]; preferences?: AppPreferences; seeded?: boolean}
): Promise<void> {
  return new Promise((resolve, reject) => {
    const storeNames: string[] = [];
    if (data.products) storeNames.push(STORE_PRODUCTS);
    if (data.sales) storeNames.push(STORE_SALES);
    if (data.preferences || data.seeded !== undefined) storeNames.push(STORE_META);
    if (storeNames.length === 0) {
      resolve();
      return;
    }

    const tx = db.transaction(storeNames, 'readwrite');
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error ?? new Error('Failed saving to device storage'));
    tx.onabort = () => reject(tx.error ?? new Error('Storage write aborted'));

    if (data.products) {
      const ps = tx.objectStore(STORE_PRODUCTS);
      ps.clear();
      for (const product of data.products) ps.put(product);
    }

    if (data.sales) {
      const ss = tx.objectStore(STORE_SALES);
      ss.clear();
      for (const sale of data.sales) ss.put(sale);
    }

    if (data.preferences) {
      tx.objectStore(STORE_META).put({key: 'preferences', value: data.preferences});
    }

    if (data.seeded !== undefined) {
      tx.objectStore(STORE_META).put({key: 'seeded', value: data.seeded});
    }
  });
}

function readLegacyLocalStorage(): LoadedStore | null {
  try {
    const raw = window.localStorage.getItem(LEGACY_LS_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<{
      products: Product[];
      sales: SaleRecord[];
      currency: CurrencyCode;
      viewMode: 'grid' | 'list';
      language: LanguageCode;
      theme: ThemeMode;
    }>;
    const currency: CurrencyCode =
      parsed.currency === 'USD' || parsed.currency === 'EUR' || parsed.currency === 'UZS'
        ? parsed.currency
        : 'UZS';
    return {
      products: Array.isArray(parsed.products) ? parsed.products : [],
      sales: Array.isArray(parsed.sales) ? parsed.sales : [],
      preferences: {
        currency,
        viewMode: parsed.viewMode === 'list' ? 'list' : 'grid',
        defaultTrackStock: true,
        language: isValidLang(parsed.language) ? parsed.language : 'uz',
        theme: isValidTheme(parsed.theme) ? parsed.theme : 'dark',
      },
    };
  } catch {
    return null;
  }
}

/** Upgrades unmodified legacy starter mug/bottle sample entries to the new realistic photos. */
function migrateLegacySamplePhotos(products: Product[]): {products: Product[]; changed: boolean} {
  let changed = false;
  const next = products.map((p) => {
    if (p.id === 'prod_mug' && p.photo === '/samples/mug.jpg') {
      changed = true;
      return {
        ...p,
        id: 'prod_tshirt',
        name: 'Cotton T-Shirt',
        cost: 145000,
        stock: 26,
        trackStock: true,
        unit: p.unit || 'pcs',
        photo: SAMPLE_TSHIRT_PHOTO,
      };
    }
    if (p.id === 'prod_bottle' && p.photo === '/samples/bottle.jpg') {
      changed = true;
      return {
        ...p,
        id: 'prod_wallet',
        name: 'Leather Wallet',
        cost: 185000,
        stock: 0,
        trackStock: false,
        unit: '',
        photo: SAMPLE_WALLET_PHOTO,
      };
    }
    return p;
  });
  return {products: next, changed};
}

export async function requestPersistentStorage(): Promise<boolean> {
  try {
    if (navigator.storage && typeof navigator.storage.persist === 'function') {
      const already = await navigator.storage.persisted();
      if (already) return true;
      return await navigator.storage.persist();
    }
  } catch {
    // Ignore unsupported browsers
  }
  return false;
}

export async function getStorageEstimate(): Promise<DeviceStorageEstimate> {
  try {
    if (navigator.storage && typeof navigator.storage.estimate === 'function') {
      const [est, persisted] = await Promise.all([
        navigator.storage.estimate(),
        typeof navigator.storage.persisted === 'function'
          ? navigator.storage.persisted()
          : Promise.resolve(false),
      ]);
      return {
        usage: est.usage ?? 0,
        quota: est.quota ?? 0,
        persisted,
      };
    }
  } catch {
    // Fallback below
  }
  return {usage: 0, quota: 0, persisted: false};
}

export async function loadAllData(): Promise<LoadedStore> {
  if (!isIndexedDBAvailable()) {
    const fallback = readLegacyLocalStorage();
    if (fallback) {
      const mig = migrateLegacySamplePhotos(fallback.products);
      return {...fallback, products: mig.products};
    }
    return {
      products: createSampleProducts('uz'),
      sales: [],
      preferences: DEFAULT_PREFS,
    };
  }

  const db = await openDatabase();
  const seeded = await getMeta<boolean>(db, 'seeded');

  if (!seeded) {
    const legacy = readLegacyLocalStorage();
    const initial: LoadedStore = legacy ?? {
      products: createSampleProducts('uz'),
      sales: [],
      preferences: DEFAULT_PREFS,
    };
    const mig = migrateLegacySamplePhotos(initial.products);
    const finalStore = {...initial, products: mig.products};
    await writeSnapshotToIndexedDB(db, {
      products: finalStore.products,
      sales: finalStore.sales,
      preferences: finalStore.preferences,
      seeded: true,
    });
    db.close();
    void requestPersistentStorage();
    return finalStore;
  }

  const [rawProducts, sales, preferences] = await Promise.all([
    readAllFromStore<Product>(db, STORE_PRODUCTS),
    readAllFromStore<SaleRecord>(db, STORE_SALES),
    getMeta<AppPreferences>(db, 'preferences'),
  ]);

  const mig = migrateLegacySamplePhotos(rawProducts);
  if (mig.changed) {
    await writeSnapshotToIndexedDB(db, {products: mig.products});
  }
  db.close();

  mig.products.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
  sales.sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0));

  return {
    products: mig.products,
    sales,
    preferences: {
      currency:
        preferences?.currency === 'USD' ||
        preferences?.currency === 'EUR' ||
        preferences?.currency === 'UZS'
          ? preferences.currency
          : 'UZS',
      viewMode: preferences?.viewMode === 'list' ? 'list' : 'grid',
      defaultTrackStock: preferences?.defaultTrackStock !== false,
      language: isValidLang(preferences?.language) ? preferences.language : 'uz',
      theme: isValidTheme(preferences?.theme) ? preferences.theme : 'dark',
    },
  };
}

export async function saveAllData(data: {
  products?: Product[];
  sales?: SaleRecord[];
  preferences?: AppPreferences;
}): Promise<void> {
  if (!isIndexedDBAvailable()) {
    const existing = readLegacyLocalStorage() ?? {
      products: [],
      sales: [],
      preferences: DEFAULT_PREFS,
    };
    const nextProducts = data.products ?? existing.products;
    const nextSales = data.sales ?? existing.sales;
    const nextPrefs = data.preferences ?? existing.preferences;
    window.localStorage.setItem(
      LEGACY_LS_KEY,
      JSON.stringify({
        products: nextProducts,
        sales: nextSales,
        currency: nextPrefs.currency,
        viewMode: nextPrefs.viewMode,
        language: nextPrefs.language,
        theme: nextPrefs.theme,
      })
    );
    return;
  }

  const db = await openDatabase();
  await writeSnapshotToIndexedDB(db, {...data, seeded: true});
  db.close();
}

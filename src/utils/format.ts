import type {CurrencyCode, LanguageCode, Product} from '../types';
import {getTranslations} from '../i18n/translations';

export const QUICK_UNITS = ['pcs', 'kg', 'g', 'L', 'box', 'pack', 'm'] as const;

export const SAMPLE_TSHIRT_PHOTO = '/src/assets/images/sample_cotton_tshirt_1797927288687.jpg';
export const SAMPLE_WALLET_PHOTO = '/src/assets/images/sample_leather_wallet_1797927289205.jpg';

export function isStockTracked(product: Pick<Product, 'trackStock'>): boolean {
  return product.trackStock !== false;
}

export function formatQuantity(qty: number, unit?: string): string {
  const num = Number(qty) || 0;
  const rounded = Math.round(num * 1000) / 1000;
  const label = rounded.toLocaleString('en-US', {maximumFractionDigits: 3});
  const trimmedUnit = unit?.trim();
  return trimmedUnit ? `${label} ${trimmedUnit}` : label;
}

export function allowsDecimalUnit(unit?: string): boolean {
  if (!unit) return false;
  const u = unit.trim().toLowerCase();
  return ['kg', 'g', 'l', 'ml', 'm', 'cm', 'oz', 'lb', 'кг', 'г', 'л', 'м'].includes(u);
}

export function createSampleProducts(language: LanguageCode = 'uz'): Product[] {
  const now = Date.now();
  const s = getTranslations(language).samples;
  const defaultUnit = language === 'ru' ? 'шт' : language === 'uz' ? 'dona' : 'pcs';
  return [
    {
      id: 'prod_headphones',
      name: s.headphones,
      cost: 420000,
      trackStock: true,
      stock: 14,
      unit: defaultUnit,
      photo: '/samples/headphones.jpg',
      createdAt: now - 400000,
    },
    {
      id: 'prod_tshirt',
      name: s.tshirt,
      cost: 145000,
      trackStock: true,
      stock: 26,
      unit: defaultUnit,
      photo: SAMPLE_TSHIRT_PHOTO,
      createdAt: now - 300000,
    },
    {
      id: 'prod_wallet',
      name: s.wallet,
      cost: 185000,
      trackStock: false,
      stock: 0,
      unit: '',
      photo: SAMPLE_WALLET_PHOTO,
      createdAt: now - 200000,
    },
    {
      id: 'prod_notebook',
      name: s.notebook,
      cost: 55000,
      trackStock: true,
      stock: 4,
      unit: defaultUnit,
      photo: '/samples/notebook.jpg',
      createdAt: now - 100000,
    },
  ];
}

export function formatMoney(amount: number, currency: CurrencyCode): string {
  const num = Number(amount) || 0;
  if (currency === 'UZS') {
    return `${Math.round(num).toLocaleString('en-US')} so'm`;
  }
  if (currency === 'EUR') {
    return `€${num.toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;
  }
  return `$${num.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function formatCompactMoney(amount: number, currency: CurrencyCode): string {
  const num = Number(amount) || 0;
  const abs = Math.abs(num);
  if (currency === 'UZS') {
    if (abs >= 1_000_000) return `${(num / 1_000_000).toFixed(1).replace(/\.0$/, '')}M`;
    if (abs >= 1_000) return `${Math.round(num / 1_000)}k`;
    return `${Math.round(num)}`;
  }
  const sym = currency === 'EUR' ? '€' : '$';
  if (abs >= 1_000_000) return `${sym}${(num / 1_000_000).toFixed(1).replace(/\.0$/, '')}M`;
  if (abs >= 10_000) return `${sym}${(num / 1_000).toFixed(1).replace(/\.0$/, '')}k`;
  return `${sym}${num.toLocaleString('en-US', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  })}`;
}

export function formatBytes(bytes: number): string {
  if (!bytes || bytes < 1024) return `${Math.max(0, Math.round(bytes || 0))} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} GB`;
}

export function smartSearchProducts(products: Product[], query: string): Product[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  const tokens = q.split(/\s+/).filter(Boolean);

  return products
    .map((product) => {
      const name = product.name.toLowerCase();
      let score = 0;
      if (name === q) score += 100;
      else if (name.startsWith(q)) score += 60;
      else if (name.includes(q)) score += 40;

      const allTokensMatch = tokens.every((t) => name.includes(t));
      if (allTokensMatch) {
        score += 25;
      } else {
        let qi = 0;
        for (let i = 0; i < name.length && qi < q.length; i++) {
          if (name[i] === q[qi]) qi++;
        }
        if (qi === q.length) score += 10;
      }
      return {product, score};
    })
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score || a.product.name.localeCompare(b.product.name))
    .map((item) => item.product);
}

export function compressImageToDataUrl(file: File, maxDim = 640, quality = 0.82): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        let w = img.width;
        let h = img.height;
        if (w > maxDim || h > maxDim) {
          if (w > h) {
            h = Math.round((h * maxDim) / w);
            w = maxDim;
          } else {
            w = Math.round((w * maxDim) / h);
            h = maxDim;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Could not create image canvas context'));
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.onerror = () => reject(new Error('Could not read that image.'));
      img.src = String(reader.result);
    };
    reader.onerror = () => reject(new Error('Could not read file.'));
    reader.readAsDataURL(file);
  });
}

export function getHighlightParts(text: string, query: string): Array<{text: string; match: boolean}> {
  const trimmed = query.trim();
  if (!trimmed) return [{text, match: false}];
  const escaped = trimmed.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const regex = new RegExp(`(${escaped})`, 'ig');
  const parts = text.split(regex);
  return parts
    .filter((part) => part.length > 0)
    .map((part) => ({
      text: part,
      match: part.toLowerCase() === trimmed.toLowerCase(),
    }));
}

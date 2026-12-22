# Stora — Storage & Checkout

An offline-first, mobile-friendly inventory and point-of-sale app built for small shops, market stalls, and independent sellers. No cloud account, no monthly subscription, and no dead screens when the internet drops.

## The Problem

Small sellers still lose hours every week juggling paper notebooks, calculator apps, and messy photo galleries just to answer two basic questions:

- *What is the price of this item right now?*
- *How much did I actually sell this month?*

Most POS systems demand constant connectivity, expensive hardware, and bloated setup flows that get in the way of serving the next customer.

## The Solution

**Stora** lives directly on your phone or browser. Products, photos, sales history, currency, language, and theme preferences are all saved locally in **IndexedDB** (`stora_device_db`), so everything stays available offline—even after closing the app and reopening it later.

## Features

- **Offline-first storage** — Products, sales receipts, and compressed product photos persist locally on-device with IndexedDB (plus legacy `localStorage` fallback).
- **Smart search checkout** — Type part of a product name to see its photo, price, and total instantly. Adjust quantities with decimal support, review the cart in a mobile bottom sheet, and log sales in seconds.
- **Optional stock & unit tracking** — Track exact counts (`pcs`, `kg`, `L`, `box`, etc.) or switch tracking off per item (or globally by default) when you just need fast pricing without counting inventory.
- **Annual earnings overview** — Monthly sales chart powered by Chart.js with support for **UZS**, **USD**, and **EUR**.
- **Automatic photo compression** — Attached product images are resized/compressed before storage to keep the local database fast and lightweight.
- **JSON backup & restore** — Export a complete snapshot (products, sales, currency, language, stock defaults, and theme) and restore it on any device.
- **Trilingual UI** — Full interface translations in **English**, **Russian**, and **Uzbek**.
- **Midnight Night UI & Light Mode** — Styled in a high-contrast midnight blue theme by default, with a one-tap Light/Night toggle in the app header and **Settings → Appearance**.
- **Installable PWA & Android packaging** — Install straight to your home screen via `vite-plugin-pwa`, or package as an Android APK using the included `capacitor.config.ts` or PWABuilder.

## Tech Stack

- **UI & State:** React 19, TypeScript, Tailwind CSS v4
- **Motion & Charts:** Framer Motion, Chart.js, Lucide Icons
- **Typography:** Unbounded, Manrope, JetBrains Mono
- **Persistence:** IndexedDB (`stora_device_db`)
- **Build & Packaging:** Vite 8, `vite-plugin-pwa`, Capacitor config (`app.stora.inventory`)

## Project Structure

```text
├── capacitor.config.ts          # Android packaging configuration
├── index.html                   # App entry point & theme metadata
├── public/                      # PWA assets and static media
└── src/
    ├── App.tsx                  # App shell, navigation, theme sync, backup I/O
    ├── db/storageDb.ts          # IndexedDB layer & storage estimation
    ├── i18n/translations.ts     # EN / RU / UZ dictionary
    ├── types.ts                 # Shared TypeScript interfaces
    ├── utils/format.ts          # Formatting, sample items, image helpers
    └── components/
        ├── LandingPage.tsx      # Midnight blue product showcase & interactive demos
        ├── StorageView.tsx      # Inventory catalog, filters, grid/list views
        ├── CheckoutView.tsx     # Smart-search checkout & mobile cart drawer
        ├── SettingsView.tsx     # Annual chart, appearance, currency, backup, history
        ├── Modals.tsx           # Product editor, APK guide, receipt, confirmations
        ├── PWAInstallButton.tsx # Install prompt & browser guide modal
        ├── LanguageSwitcher.tsx # EN / RU / UZ switcher
        ├── StockLabel.tsx       # Stock status badge
        ├── ProductImage.tsx     # Safe image renderer with fallback
        └── OfflineIndicator.tsx # Offline banner
```

## Getting Started

```bash
npm install
npm run dev
```

The dev server starts on port `3000`.

### Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start local Vite dev server on port 3000 |
| `npm run build` | Build production bundle into `dist/` |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run TypeScript type checking (`tsc --noEmit`) |

### Android APK Packaging

This repository includes a ready-to-use `capacitor.config.ts` (`appId: app.stora.inventory`, `webDir: dist`). After running `npm run build`, you can either:

1. Wrap the deployed HTTPS URL into a signed APK/AAB using **PWABuilder**, or
2. Sync `dist/` into a Capacitor Android project (`npx cap add android && npx cap sync android`) and build inside Android Studio.

## Privacy & Data Ownership

All inventory records, photos, and sales totals remain inside the user's browser or device storage. Use **Settings → Export JSON Backup** periodically if you switch phones or clear browser data.

## License

MIT

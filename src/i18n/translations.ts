import type {LanguageCode} from '../types';

export interface Translations {
  langLabel: string;
  months: string[];
  samples: {
    headphones: string;
    tshirt: string;
    wallet: string;
    notebook: string;
  };
  nav: {
    storage: string;
    checkout: string;
    settings: string;
    settingsLong: string;
    add: string;
    addProduct: string;
    install: string;
    openApp: string;
    backToOverview: string;
    switchToLight: string;
    switchToDark: string;
  };
  landing: {
    navCheckout: string;
    navUnits: string;
    navEarnings: string;
    navDownload: string;
    heroTitle: string;
    heroSub: string;
    useInSite: string;
    installOneClick: string;
    downloadApk: string;
    openInstalled: string;
    heroMeta: string;
    mockupCheckout: string;
    mockupUnitless: string;
    mockupLeft: (qty: number, unit: string) => string;
    mockupQty: (qty: number) => string;
    mockupComplete: string;
    checkoutTitle: string;
    checkoutBody: string;
    checkoutHint: string;
    checkoutPlaceholder: string;
    noLimit: string;
    customerQty: string;
    instantTotal: string;
    unitsTitle: string;
    unitsBody: string;
    stockTracking: string;
    noUnit: string;
    inStockPlain: (qty: number) => string;
    leftUnit: (qty: number, unit: string) => string;
    unitlessItem: string;
    trackedDesc: string;
    unitlessDesc: string;
    earningsTitle: string;
    earningsBody: string;
    sampleYearTotal: string;
    specOfflineTitle: string;
    specOfflineBody: string;
    specMobileTitle: string;
    specMobileBody: string;
    specBackupTitle: string;
    specBackupBody: string;
    ctaTitle: string;
    ctaBody: string;
    footerStorage: string;
  };
  stock: {
    outShort: string;
    outOfStock: string;
    left: (formatted: string) => string;
    inStock: (formatted: string) => string;
    noUnitLimit: string;
  };
  storage: {
    title: string;
    subtitle: string;
    openCheckout: string;
    items: string;
    trackedQty: string;
    stockValue: string;
    products: string;
    trackedUnits: string;
    trackedStockValue: string;
    filterPlaceholder: string;
    clearSearch: string;
    sortNewest: string;
    sortName: string;
    sortCostDesc: string;
    sortCostAsc: string;
    sortStockAsc: string;
    gridView: string;
    listView: string;
    emptyTitle: string;
    emptyBody: string;
    noMatch: (q: string) => string;
    noMatchBody: string;
    sell: string;
    addCart: string;
    colProduct: string;
    colCost: string;
    colStock: string;
    colStockValue: string;
    colActions: string;
    edit: string;
    delete: string;
    loading: string;
  };
  checkout: {
    title: string;
    subtitle: string;
    smartSearch: string;
    searchPlaceholder: string;
    noMatch: string;
    noMatchBody: string;
    add: string;
    searchHint: string;
    quickTap: string;
    itemCount: (n: number) => string;
    noProducts: string;
    noProductsBody: string;
    currentOrder: string;
    clearAll: string;
    emptyOrder: string;
    emptyOrderBody: string;
    each: string;
    onlyLeft: (formatted: string) => string;
    itemsLabel: string;
    subtotal: string;
    discount: string;
    total: string;
    completeSale: string;
    viewOrder: string;
  };
  settings: {
    title: string;
    subtitle: string;
    year: string;
    annualEarnings: string;
    totalRevenue: (year: number) => string;
    orders: string;
    successfulCheckouts: string;
    qtySold: string;
    acrossAllItems: string;
    avgOrder: string;
    perCheckout: string;
    monthlyEarnings: string;
    monthlySubtitle: string;
    noEarningsYear: (year: number) => string;
    noEarningsBody: string;
    preferences: string;
    appearance: string;
    themeLight: string;
    themeNight: string;
    language: string;
    displayCurrency: string;
    currencyUZS: string;
    currencyUSD: string;
    currencyEUR: string;
    trackDefaultTitle: string;
    trackDefaultDesc: string;
    exportApk: string;
    phoneStorageTitle: string;
    phoneStorageBody: string;
    used: (val: string) => string;
    available: (val: string) => string;
    exportBtn: string;
    importBtn: string;
    restoreSamples: string;
    clearAllData: string;
    salesHistory: string;
    salesCount: (n: number) => string;
    noSalesYear: (year: number) => string;
    noSalesBody: string;
    orderFallback: string;
  };
  modals: {
    addProduct: string;
    editProduct: string;
    productPhoto: string;
    savingPhoto: string;
    gallery: string;
    camera: string;
    remove: string;
    savedOfflineNote: string;
    productName: string;
    namePlaceholder: string;
    costPrice: string;
    trackStockUnits: string;
    trackStockOnDesc: string;
    trackStockOffDesc: string;
    qtyInStock: string;
    unitOptional: string;
    unitPlaceholder: string;
    noUnit: string;
    deleteProduct: string;
    cancel: string;
    saveProduct: string;
    saveChanges: string;
    errName: string;
    errCost: string;
    errImageType: string;
    errImageRead: string;
    confirmDeleteTitle: string;
    confirmDeleteMsg: (name: string) => string;
    confirmDeleteBtn: string;
    confirmVoidTitle: string;
    confirmVoidMsg: string;
    confirmRestoreTitle: string;
    confirmRestoreMsg: string;
    confirmRestoreBtn: string;
    confirmClearTitle: string;
    confirmClearMsg: string;
    confirmClearBtn: string;
    saleCompleted: string;
    totalPaid: string;
    done: string;
    apkTitle: string;
    apkIntro: string;
    apkOpt1Title: string;
    apkOpt1Step1: string;
    apkOpt1Step2: string;
    apkOpt1Step3: string;
    copy: string;
    openPwaBuilder: string;
    apkOpt2Title: string;
    apkOpt2Body: string;
    apkOpt2Footer: string;
    installCardNative: string;
    installCardGuide: string;
    iosInstallTitle: string;
    iosInstallSub: string;
    iosStep1: string;
    iosStep2: string;
    iosStep3: string;
    genInstallTitle: string;
    genStep1: string;
    genStep2: string;
    genStep3: string;
    gotIt: string;
  };
  toasts: {
    updated: (name: string) => string;
    added: (name: string) => string;
    deleted: (name: string) => string;
    onlyLeftWarning: (formatted: string, name: string) => string;
    saleRemoved: string;
    currencySet: (c: string) => string;
    defaultTrackOn: string;
    defaultTrackOff: string;
    backupExported: string;
    backupImported: string;
    invalidBackup: string;
    samplesRestored: string;
    dataCleared: string;
    copied: string;
    storageLimit: string;
    storageReadError: string;
    offlineBanner: string;
    languageUpdated: string;
  };
}

const EN: Translations = {
  langLabel: 'EN',
  months: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
  samples: {
    headphones: 'Wireless Headphones',
    tshirt: 'Cotton T-Shirt',
    wallet: 'Leather Wallet',
    notebook: 'Linen Hardcover Notebook',
  },
  nav: {
    storage: 'Storage',
    checkout: 'Checkout',
    settings: 'Settings',
    settingsLong: 'Advanced Settings',
    add: 'Add',
    addProduct: 'Add Product',
    install: 'Install',
    openApp: 'Open App',
    backToOverview: 'Back to overview',
    switchToLight: 'Switch to light mode',
    switchToDark: 'Switch to night mode',
  },
  landing: {
    navCheckout: 'Checkout',
    navUnits: 'Units',
    navEarnings: 'Earnings',
    navDownload: 'Download',
    heroTitle: 'Keep your entire shop inside your phone.',
    heroSub:
      'Record product names, prices, and photos offline. Search and ring up customers in seconds, then check annual earnings anytime.',
    useInSite: 'Use in Site',
    installOneClick: 'Install App',
    downloadApk: 'Download APK',
    openInstalled: 'Open App',
    heroMeta: 'Offline IndexedDB storage · No login · Free to install',
    mockupCheckout: 'Checkout',
    mockupUnitless: 'No unit limit',
    mockupLeft: (q, u) => `${q} ${u} left`,
    mockupQty: (q) => `Qty ${q}`,
    mockupComplete: 'Complete Sale',
    checkoutTitle: 'Search by name. Sell in two taps.',
    checkoutBody:
      'Start typing a product name and Stora surfaces the photo, cost, and stock immediately. Enter how many the customer wants and finish the sale.',
    checkoutHint: 'Live demo — try typing “shirt”, “wallet”, or “head”',
    checkoutPlaceholder: 'Type a product name...',
    noLimit: 'No limit',
    customerQty: 'Customer qty',
    instantTotal: 'Instant total',
    unitsTitle: 'Track every piece, or skip units completely.',
    unitsBody:
      'Some products need exact counts in pcs, kg, or boxes. Others just need a name, photo, and price. Flip the switch on any item whenever you want.',
    stockTracking: 'Stock tracking',
    noUnit: 'No unit',
    inStockPlain: (q) => `${q} in stock`,
    leftUnit: (q, u) => `${q} ${u} left`,
    unitlessItem: 'Unitless item',
    trackedDesc: 'Auto-deducts after each sale.',
    unitlessDesc: 'Always available at checkout.',
    earningsTitle: 'Every sale rolls into your annual earnings.',
    earningsBody:
      'Open Settings anytime to view your year-to-date total, average order value, and full sales history in UZS, USD, or EUR.',
    sampleYearTotal: 'Sample year total',
    specOfflineTitle: 'Offline by default',
    specOfflineBody:
      "Stored directly in your phone's IndexedDB database with automatic photo compression so everything opens without signal.",
    specMobileTitle: 'Built for thumbs',
    specMobileBody:
      '2-column mobile storage grid, bottom tab navigation, camera upload, and a floating checkout bar with a slide-up cart drawer.',
    specBackupTitle: 'Portable backups',
    specBackupBody:
      'Export your entire catalog and sales log to a single JSON file whenever you switch phones or want an extra copy.',
    ctaTitle: 'Start tracking right now, or put Stora on your phone.',
    ctaBody:
      'Use it straight in this browser with full local storage, install in one click on Android/Chrome, or export a signed Android APK via PWABuilder.',
    footerStorage: 'Local device storage',
  },
  stock: {
    outShort: 'Out',
    outOfStock: 'Out of stock',
    left: (f) => `${f} left`,
    inStock: (f) => `${f} in stock`,
    noUnitLimit: 'No unit limit',
  },
  storage: {
    title: 'Storage',
    subtitle: 'Manage product names, costs, photos, and optional stock units.',
    openCheckout: 'Open Checkout',
    items: 'Items',
    trackedQty: 'Tracked Qty',
    stockValue: 'Stock Value',
    products: 'Products',
    trackedUnits: 'Tracked Units',
    trackedStockValue: 'Tracked Stock Value',
    filterPlaceholder: 'Filter products...',
    clearSearch: 'Clear search',
    sortNewest: 'Newest first',
    sortName: 'Name (A–Z)',
    sortCostDesc: 'Cost (high → low)',
    sortCostAsc: 'Cost (low → high)',
    sortStockAsc: 'Low stock first',
    gridView: 'Grid view',
    listView: 'List view',
    emptyTitle: 'Your storage is empty',
    emptyBody: 'Add your first product with a name, cost, and optional photo.',
    noMatch: (q) => `No products match “${q}”`,
    noMatchBody: 'Try another keyword or add it as a new product.',
    sell: 'Sell',
    addCart: '+ Cart',
    colProduct: 'Product',
    colCost: 'Cost',
    colStock: 'Stock',
    colStockValue: 'Stock Value',
    colActions: 'Actions',
    edit: 'Edit',
    delete: 'Delete',
    loading: 'Loading device storage...',
  },
  checkout: {
    title: 'Checkout',
    subtitle:
      'Search any product by name, see its cost instantly, and enter how many the customer is buying.',
    smartSearch: 'Smart product search',
    searchPlaceholder: 'Type product name...',
    noMatch: 'No matching product found',
    noMatchBody: 'Try another name or add it to Storage first.',
    add: 'Add',
    searchHint: 'Type to match products, enter quantity, and press Enter or tap Add.',
    quickTap: 'Quick Tap Products',
    itemCount: (n) => `${n} ${n === 1 ? 'item' : 'items'}`,
    noProducts: 'No products in storage yet',
    noProductsBody: 'Tap “Add” at the top to add items first.',
    currentOrder: 'Current Order',
    clearAll: 'Clear all',
    emptyOrder: 'Order is empty',
    emptyOrderBody: 'Search a product by name above or tap an item to add it here.',
    each: 'each',
    onlyLeft: (f) => `Only ${f} in stock`,
    itemsLabel: 'Items',
    subtotal: 'Subtotal',
    discount: 'Discount',
    total: 'Total',
    completeSale: 'Complete Sale',
    viewOrder: 'View Order',
  },
  settings: {
    title: 'Settings',
    subtitle: 'Track annual earnings, review completed checkouts, and manage phone storage.',
    year: 'Year',
    annualEarnings: 'Annual Earnings',
    totalRevenue: (y) => `Total revenue in ${y}`,
    orders: 'Orders',
    successfulCheckouts: 'Successful checkouts',
    qtySold: 'Qty Sold',
    acrossAllItems: 'Across all items',
    avgOrder: 'Avg. Order',
    perCheckout: 'Per checkout',
    monthlyEarnings: 'Monthly Earnings',
    monthlySubtitle: 'Updates automatically after every completed sale.',
    noEarningsYear: (y) => `No earnings yet in ${y}`,
    noEarningsBody: 'Complete a sale in Checkout to see your chart here.',
    preferences: 'Preferences',
    appearance: 'Appearance',
    themeLight: 'Light',
    themeNight: 'Night',
    language: 'Language',
    displayCurrency: 'Display Currency',
    currencyUZS: "UZS — Uzbek so'm",
    currencyUSD: 'USD — US Dollar ($)',
    currencyEUR: 'EUR — Euro (€)',
    trackDefaultTitle: 'Track stock by default',
    trackDefaultDesc: 'Turn off if you usually add unitless items.',
    exportApk: 'Export as Android APK',
    phoneStorageTitle: 'Phone Storage & Backup',
    phoneStorageBody: 'Products, photos, and sales stay saved offline on this device.',
    used: (v) => `${v} used`,
    available: (v) => `${v} available`,
    exportBtn: 'Export',
    importBtn: 'Import',
    restoreSamples: 'Restore samples',
    clearAllData: 'Clear all data',
    salesHistory: 'Sales History',
    salesCount: (n) => `${n} ${n === 1 ? 'sale' : 'sales'}`,
    noSalesYear: (y) => `No sales yet in ${y}`,
    noSalesBody: 'Completed orders from Checkout will appear here.',
    orderFallback: 'Order',
  },
  modals: {
    addProduct: 'Add Product',
    editProduct: 'Edit Product',
    productPhoto: 'Product Photo',
    savingPhoto: 'Saving...',
    gallery: 'Gallery',
    camera: 'Camera',
    remove: 'Remove',
    savedOfflineNote: 'Saved offline on this device.',
    productName: 'Product Name',
    namePlaceholder: 'e.g. Wireless Headphones',
    costPrice: 'Cost / Price',
    trackStockUnits: 'Track stock & units',
    trackStockOnDesc: 'Count remaining quantity after each sale.',
    trackStockOffDesc: 'Unitless item — always available at checkout.',
    qtyInStock: 'Quantity in stock',
    unitOptional: 'Unit (optional)',
    unitPlaceholder: 'e.g. pcs, kg',
    noUnit: 'No unit',
    deleteProduct: 'Delete product',
    cancel: 'Cancel',
    saveProduct: 'Save Product',
    saveChanges: 'Save Changes',
    errName: 'Please enter a product name.',
    errCost: 'Please enter a valid cost.',
    errImageType: 'Please select a valid image file.',
    errImageRead: 'Could not read that image.',
    confirmDeleteTitle: 'Delete product?',
    confirmDeleteMsg: (n) => `“${n}” will be removed from your device storage.`,
    confirmDeleteBtn: 'Delete',
    confirmVoidTitle: 'Delete sale record?',
    confirmVoidMsg: 'Removes this sale from annual earnings and restores tracked stock quantities.',
    confirmRestoreTitle: 'Restore sample products?',
    confirmRestoreMsg: 'Replaces your current product list with the 4 starter items.',
    confirmRestoreBtn: 'Restore',
    confirmClearTitle: 'Clear all data?',
    confirmClearMsg: 'Permanently deletes all products and sales history on this device.',
    confirmClearBtn: 'Clear All',
    saleCompleted: 'Sale Completed',
    totalPaid: 'Total Paid',
    done: 'Done',
    apkTitle: 'Get Stora Android APK',
    apkIntro:
      'Stora is already packaged with Android icons, manifest, and offline storage. Turn it into an installable .apk using either option below:',
    apkOpt1Title: 'Option 1: PWABuilder (fastest, no coding)',
    apkOpt1Step1: 'Publish this app to get your public HTTPS URL.',
    apkOpt1Step2: 'Open pwabuilder.com and paste your app URL.',
    apkOpt1Step3: 'Choose Package for stores → Android → Generate and download the signed .apk.',
    copy: 'Copy',
    openPwaBuilder: 'Open PWABuilder with this URL →',
    apkOpt2Title: 'Option 2: Capacitor + Android Studio',
    apkOpt2Body: 'A ready capacitor.config.ts is included in this project. After exporting locally:',
    apkOpt2Footer: 'In Android Studio, choose Build → Generate APK.',
    installCardNative: 'Install Stora on this device',
    installCardGuide: 'How to install on phone',
    iosInstallTitle: 'Install on iPhone / iPad',
    iosInstallSub: 'Save Stora to your home screen for offline access.',
    iosStep1: 'Tap the Share button in Safari toolbar.',
    iosStep2: 'Scroll down and tap Add to Home Screen.',
    iosStep3: 'Tap Add. Your inventory stays saved directly on your phone.',
    genInstallTitle: 'Install Stora App',
    genStep1: 'Open this page in Chrome, Edge, or Safari on your phone or computer.',
    genStep2: 'Tap the browser menu and select Install app or Add to Home Screen.',
    genStep3: 'Stora opens standalone and keeps all product photos and sales on your device.',
    gotIt: 'Got it',
  },
  toasts: {
    updated: (n) => `Updated “${n}”`,
    added: (n) => `Added “${n}”`,
    deleted: (n) => `Deleted “${n}”`,
    onlyLeftWarning: (f, n) => `Only ${f} “${n}” left`,
    saleRemoved: 'Sale removed',
    currencySet: (c) => `Currency set to ${c}`,
    defaultTrackOn: 'New items track stock by default',
    defaultTrackOff: 'New items are unitless by default',
    backupExported: 'Backup exported',
    backupImported: 'Backup imported',
    invalidBackup: 'Invalid JSON backup file.',
    samplesRestored: 'Sample products restored',
    dataCleared: 'All data cleared',
    copied: 'Copied to clipboard',
    storageLimit: 'Storage limit reached. Try smaller product photos.',
    storageReadError: 'Could not read device storage. Starting fresh.',
    offlineBanner: 'Offline mode — using local device storage',
    languageUpdated: 'Language updated to English',
  },
};

const RU: Translations = {
  langLabel: 'RU',
  months: ['Янв', 'Фев', 'Мар', 'Апр', 'Май', 'Июн', 'Июл', 'Авг', 'Сен', 'Окт', 'Ноя', 'Дек'],
  samples: {
    headphones: 'Беспроводные наушники',
    tshirt: 'Хлопковая футболка',
    wallet: 'Кожаный кошелёк',
    notebook: 'Тканевый блокнот',
  },
  nav: {
    storage: 'Склад',
    checkout: 'Касса',
    settings: 'Настройки',
    settingsLong: 'Настройки',
    add: 'Добавить',
    addProduct: 'Добавить товар',
    install: 'Скачать',
    openApp: 'Открыть',
    backToOverview: 'На главную',
    switchToLight: 'Светлая тема',
    switchToDark: 'Ночная тема',
  },
  landing: {
    navCheckout: 'Касса',
    navUnits: 'Учёт',
    navEarnings: 'Доход',
    navDownload: 'Скачать',
    heroTitle: 'Весь ваш склад — прямо в телефоне.',
    heroSub:
      'Записывайте названия, цены и фото товаров без интернета. Находите товары за секунду на кассе и следите за годовым доходом.',
    useInSite: 'Открыть на сайте',
    installOneClick: 'Установить',
    downloadApk: 'Скачать APK',
    openInstalled: 'Открыть',
    heroMeta: 'Офлайн-память IndexedDB · Без входа · Бесплатно',
    mockupCheckout: 'Касса',
    mockupUnitless: 'Без учёта шт.',
    mockupLeft: (q, u) => `Осталось ${q} ${u}`,
    mockupQty: (q) => `Кол-во: ${q}`,
    mockupComplete: 'Завершить продажу',
    checkoutTitle: 'Поиск по названию. Продажа в два нажатия.',
    checkoutBody:
      'Начните вводить название товара — Stora сразу покажет фото, цену и остаток. Укажите количество и завершите чек.',
    checkoutHint: 'Живое демо — введите «футб», «кошел» или «науш»',
    checkoutPlaceholder: 'Введите название товара...',
    noLimit: 'Без лимита',
    customerQty: 'Кол-во клиента',
    instantTotal: 'Итого сразу',
    unitsTitle: 'Считайте остатки — или без единиц вообще.',
    unitsBody:
      'Для одних товаров нужен точный учёт в шт, кг или коробках. Для других — только название, фото и цена. Переключайте на любом товаре.',
    stockTracking: 'Учёт остатков',
    noUnit: 'Без ед.',
    inStockPlain: (q) => `В наличии: ${q}`,
    leftUnit: (q, u) => `Осталось ${q} ${u}`,
    unitlessItem: 'Без учёта единиц',
    trackedDesc: 'Списывается автоматически при продаже.',
    unitlessDesc: 'Всегда доступен на кассе.',
    earningsTitle: 'Каждая продажа попадает в годовой доход.',
    earningsBody:
      'Откройте настройки, чтобы увидеть выручку за год, средний чек и историю продаж в UZS, USD или EUR.',
    sampleYearTotal: 'Пример за год',
    specOfflineTitle: 'Работает офлайн',
    specOfflineBody:
      'Данные хранятся прямо в памяти телефона (IndexedDB) со сжатием фото — открывается даже без связи.',
    specMobileTitle: 'Создано для смартфона',
    specMobileBody:
      'Сетка в 2 колонки, нижняя навигация, загрузка фото с камеры и удобная шторка заказа на кассе.',
    specBackupTitle: 'Резервные копии',
    specBackupBody:
      'Выгрузите весь каталог и историю продаж в один файл JSON для переноса на другой телефон.',
    ctaTitle: 'Начните прямо сейчас или установите на телефон.',
    ctaBody:
      'Пользуйтесь прямо в браузере, установите в один клик на Android/Chrome или соберите Android APK через PWABuilder.',
    footerStorage: 'Локальная память устройства',
  },
  stock: {
    outShort: 'Нет',
    outOfStock: 'Нет в наличии',
    left: (f) => `Осталось ${f}`,
    inStock: (f) => `В наличии ${f}`,
    noUnitLimit: 'Без лимита',
  },
  storage: {
    title: 'Склад',
    subtitle: 'Управляйте названиями, ценами, фото и необязательными остатками.',
    openCheckout: 'Открыть кассу',
    items: 'Товары',
    trackedQty: 'Остаток',
    stockValue: 'Сумма',
    products: 'Товары',
    trackedUnits: 'Учитываемые ед.',
    trackedStockValue: 'Стоимость остатков',
    filterPlaceholder: 'Поиск по названию...',
    clearSearch: 'Очистить',
    sortNewest: 'Сначала новые',
    sortName: 'По имени (А–Я)',
    sortCostDesc: 'Сначала дорогие',
    sortCostAsc: 'Сначала дешёвые',
    sortStockAsc: 'Меньше остатка',
    gridView: 'Сетка',
    listView: 'Список',
    emptyTitle: 'Склад пока пуст',
    emptyBody: 'Добавьте первый товар с названием, ценой и фото.',
    noMatch: (q) => `Ничего не найдено по «${q}»`,
    noMatchBody: 'Попробуйте другое слово или добавьте новый товар.',
    sell: 'Продать',
    addCart: '+ В чек',
    colProduct: 'Товар',
    colCost: 'Цена',
    colStock: 'Остаток',
    colStockValue: 'Сумма',
    colActions: 'Действия',
    edit: 'Изменить',
    delete: 'Удалить',
    loading: 'Загрузка памяти устройства...',
  },
  checkout: {
    title: 'Касса',
    subtitle: 'Ищите товар по названию, сразу видите цену и указывайте количество.',
    smartSearch: 'Умный поиск товара',
    searchPlaceholder: 'Введите название товара...',
    noMatch: 'Товар не найден',
    noMatchBody: 'Попробуйте другое название или сначала добавьте его на склад.',
    add: 'Добавить',
    searchHint: 'Введите название, укажите количество и нажмите Enter или «Добавить».',
    quickTap: 'Быстрый выбор',
    itemCount: (n) => `${n} поз.`,
    noProducts: 'На складе пока нет товаров',
    noProductsBody: 'Нажмите «Добавить» сверху, чтобы внести товары.',
    currentOrder: 'Текущий заказ',
    clearAll: 'Очистить',
    emptyOrder: 'Заказ пуст',
    emptyOrderBody: 'Найдите товар выше или нажмите на карточку, чтобы добавить.',
    each: 'за ед.',
    onlyLeft: (f) => `На складе только ${f}`,
    itemsLabel: 'Позиций / кол-во',
    subtotal: 'Подытог',
    discount: 'Скидка',
    total: 'Итого',
    completeSale: 'Завершить продажу',
    viewOrder: 'Заказ',
  },
  settings: {
    title: 'Настройки',
    subtitle: 'Годовой доход, история продаж, язык и память устройства.',
    year: 'Год',
    annualEarnings: 'Годовой доход',
    totalRevenue: (y) => `Выручка за ${y} г.`,
    orders: 'Заказы',
    successfulCheckouts: 'Завершённые чеки',
    qtySold: 'Продано',
    acrossAllItems: 'По всем товарам',
    avgOrder: 'Средний чек',
    perCheckout: 'За одну продажу',
    monthlyEarnings: 'Доход по месяцам',
    monthlySubtitle: 'Обновляется автоматически после каждой продажи.',
    noEarningsYear: (y) => `За ${y} год продаж пока нет`,
    noEarningsBody: 'Завершите продажу в разделе «Касса», и график появится здесь.',
    preferences: 'Параметры',
    appearance: 'Оформление',
    themeLight: 'Светлая',
    themeNight: 'Ночная',
    language: 'Язык',
    displayCurrency: 'Валюта',
    currencyUZS: 'UZS — Узбекский сум',
    currencyUSD: 'USD — Доллар США ($)',
    currencyEUR: 'EUR — Евро (€)',
    trackDefaultTitle: 'Учитывать остаток по умолчанию',
    trackDefaultDesc: 'Отключите, если чаще добавляете товары без единиц.',
    exportApk: 'Скачать как Android APK',
    phoneStorageTitle: 'Память телефона и копия',
    phoneStorageBody: 'Товары, фото и продажи хранятся офлайн на этом устройстве.',
    used: (v) => `Занято: ${v}`,
    available: (v) => `Доступно: ${v}`,
    exportBtn: 'Экспорт',
    importBtn: 'Импорт',
    restoreSamples: 'Вернуть примеры',
    clearAllData: 'Удалить всё',
    salesHistory: 'История продаж',
    salesCount: (n) => `${n} чек.`,
    noSalesYear: (y) => `В ${y} году продаж нет`,
    noSalesBody: 'Здесь появятся завершённые продажи с кассы.',
    orderFallback: 'Заказ',
  },
  modals: {
    addProduct: 'Новый товар',
    editProduct: 'Редактировать товар',
    productPhoto: 'Фото товара',
    savingPhoto: 'Сохранение...',
    gallery: 'Галерея',
    camera: 'Камера',
    remove: 'Убрать',
    savedOfflineNote: 'Сохраняется офлайн на устройстве.',
    productName: 'Название товара',
    namePlaceholder: 'Например: Беспроводные наушники',
    costPrice: 'Цена',
    trackStockUnits: 'Учитывать остаток и единицы',
    trackStockOnDesc: 'Списывать количество после каждой продажи.',
    trackStockOffDesc: 'Без единиц — всегда доступен на кассе.',
    qtyInStock: 'Количество на складе',
    unitOptional: 'Единица (необязательно)',
    unitPlaceholder: 'напр. шт, кг',
    noUnit: 'Без ед.',
    deleteProduct: 'Удалить товар',
    cancel: 'Отмена',
    saveProduct: 'Сохранить',
    saveChanges: 'Сохранить изменения',
    errName: 'Введите название товара.',
    errCost: 'Введите корректную цену.',
    errImageType: 'Выберите файл изображения.',
    errImageRead: 'Не удалось прочитать изображение.',
    confirmDeleteTitle: 'Удалить товар?',
    confirmDeleteMsg: (n) => `«${n}» будет удалён из памяти устройства.`,
    confirmDeleteBtn: 'Удалить',
    confirmVoidTitle: 'Удалить запись продажи?',
    confirmVoidMsg: 'Удалит продажу из годового дохода и вернёт учитываемый остаток на склад.',
    confirmRestoreTitle: 'Вернуть примеры товаров?',
    confirmRestoreMsg: 'Заменит текущий список товаров на 4 стартовых примера.',
    confirmRestoreBtn: 'Восстановить',
    confirmClearTitle: 'Удалить все данные?',
    confirmClearMsg: 'Навсегда удалит все товары и историю продаж на этом устройстве.',
    confirmClearBtn: 'Удалить всё',
    saleCompleted: 'Продажа завершена',
    totalPaid: 'Оплачено',
    done: 'Готово',
    apkTitle: 'Получить Android APK',
    apkIntro:
      'Stora уже содержит иконки, манифест и офлайн-память. Собрать установочный файл .apk можно двумя способами:',
    apkOpt1Title: 'Вариант 1: PWABuilder (быстро, без кода)',
    apkOpt1Step1: 'Опубликуйте приложение, чтобы получить HTTPS-ссылку.',
    apkOpt1Step2: 'Откройте pwabuilder.com и вставьте ссылку.',
    apkOpt1Step3: 'Нажмите Package for stores → Android → Generate и скачайте .apk.',
    copy: 'Копировать',
    openPwaBuilder: 'Открыть PWABuilder с этой ссылкой →',
    apkOpt2Title: 'Вариант 2: Capacitor + Android Studio',
    apkOpt2Body: 'Готовый файл capacitor.config.ts уже добавлен в проект. После экспорта:',
    apkOpt2Footer: 'В Android Studio выберите Build → Generate APK.',
    installCardNative: 'Установить Stora на устройство',
    installCardGuide: 'Как установить на телефон',
    iosInstallTitle: 'Установка на iPhone / iPad',
    iosInstallSub: 'Сохраните Stora на экран «Домой» для работы без интернета.',
    iosStep1: 'Нажмите кнопку «Поделиться» в Safari.',
    iosStep2: 'Выберите «На экран „Домой“».',
    iosStep3: 'Нажмите «Добавить». Данные сохранятся в памяти телефона.',
    genInstallTitle: 'Установка Stora',
    genStep1: 'Откройте страницу в Chrome, Edge или Safari.',
    genStep2: 'В меню браузера выберите «Установить приложение» или «На экран „Домой“».',
    genStep3: 'Stora откроется как отдельное приложение и сохранит все данные офлайн.',
    gotIt: 'Понятно',
  },
  toasts: {
    updated: (n) => `Обновлено: «${n}»`,
    added: (n) => `Добавлено: «${n}»`,
    deleted: (n) => `Удалено: «${n}»`,
    onlyLeftWarning: (f, n) => `Осталось только ${f} «${n}»`,
    saleRemoved: 'Продажа удалена',
    currencySet: (c) => `Валюта изменена на ${c}`,
    defaultTrackOn: 'Учёт остатка включён по умолчанию',
    defaultTrackOff: 'Новые товары без единиц по умолчанию',
    backupExported: 'Копия экспортирована',
    backupImported: 'Копия импортирована',
    invalidBackup: 'Неверный файл резервной копии JSON.',
    samplesRestored: 'Примеры товаров восстановлены',
    dataCleared: 'Все данные очищены',
    copied: 'Скопировано',
    storageLimit: 'Память заполнена. Попробуйте фото поменьше.',
    storageReadError: 'Не удалось прочитать память устройства.',
    offlineBanner: 'Офлайн-режим — используется память телефона',
    languageUpdated: 'Язык изменён на русский',
  },
};

const UZ: Translations = {
  langLabel: 'UZ',
  months: ['Yan', 'Fev', 'Mar', 'Apr', 'May', 'Iyn', 'Iyl', 'Avg', 'Sen', 'Okt', 'Noy', 'Dek'],
  samples: {
    headphones: 'Simsiz quloqchin',
    tshirt: 'Paxtali futbolka',
    wallet: 'Charm hamyon',
    notebook: 'Mato muqovali daftar',
  },
  nav: {
    storage: 'Ombor',
    checkout: 'Kassa',
    settings: 'Sozlamalar',
    settingsLong: 'Sozlamalar',
    add: "Qo'shish",
    addProduct: "Mahsulot qo'shish",
    install: 'Yuklab olish',
    openApp: 'Ochish',
    backToOverview: 'Bosh sahifaga',
    switchToLight: "Yorug' rejimga o'tish",
    switchToDark: "Tungi rejimga o'tish",
  },
  landing: {
    navCheckout: 'Kassa',
    navUnits: 'Birlik',
    navEarnings: 'Daromad',
    navDownload: 'Yuklash',
    heroTitle: 'Butun do‘koningiz — telefoningiz ichida.',
    heroSub:
      'Mahsulot nomi, narxi va rasmini internetsiz saqlang. Kassada soniyalar ichida toping va yillik daromadni kuzating.',
    useInSite: 'Saytda ochish',
    installOneClick: "O'rnatish",
    downloadApk: 'APK yuklab olish',
    openInstalled: 'Ochish',
    heroMeta: 'Oflayn IndexedDB xotira · Kirishsiz · Bepul',
    mockupCheckout: 'Kassa',
    mockupUnitless: 'Birliksiz',
    mockupLeft: (q, u) => `${q} ${u} qoldi`,
    mockupQty: (q) => `Soni: ${q}`,
    mockupComplete: 'Savdoni yakunlash',
    checkoutTitle: 'Nom bilan qidiring. Ikki bosishda soting.',
    checkoutBody:
      'Mahsulot nomini yozishni boshlang — Stora darhol rasm, narx va qoldiqni ko‘rsatadi. Mijoz oladigan sonni kiriting va chekni yoping.',
    checkoutHint: 'Jonli sinov — “futb”, “hamy” yoki “quloq” deb yozing',
    checkoutPlaceholder: 'Mahsulot nomini yozing...',
    noLimit: 'Cheksiz',
    customerQty: 'Mijoz soni',
    instantTotal: 'Jami summa',
    unitsTitle: 'Qoldiqni sanang — yoki birliksiz ishlating.',
    unitsBody:
      'Ayrim mahsulotlar uchun dona, kg yoki quti hisobi kerak. Boshqalariga esa faqat nom, rasm va narx kifoya. Istalgan vaqtda almashtiring.',
    stockTracking: 'Qoldiq hisobi',
    noUnit: 'Birliksiz',
    inStockPlain: (q) => `Omborda: ${q}`,
    leftUnit: (q, u) => `${q} ${u} qoldi`,
    unitlessItem: 'Birliksiz mahsulot',
    trackedDesc: 'Har savdodan keyin avtomatik ayriladi.',
    unitlessDesc: 'Kassada doim mavjud.',
    earningsTitle: 'Har bir savdo yillik daromadga qo‘shiladi.',
    earningsBody:
      'Sozlamalarda yillik tushum, o‘rtacha chek va barcha savdolar tarixini UZS, USD yoki EUR da ko‘ring.',
    sampleYearTotal: 'Yillik namuna',
    specOfflineTitle: 'Oflayn ishlaydi',
    specOfflineBody:
      'Rasmlar avtomatik siqilib, telefoningizning IndexedDB xotirasida saqlanadi — internetsiz ham ochiladi.',
    specMobileTitle: 'Telefon uchun qulay',
    specMobileBody:
      '2 ustunli ombor, pastki menyu, kameradan rasm yuklash va kassada qulay pastdan chiqadigan savat.',
    specBackupTitle: 'Zaxira nusxasi',
    specBackupBody:
      'Telefon almashtirganda barcha mahsulot va savdolarni bitta JSON faylga saqlab oling.',
    ctaTitle: 'Hoziroq boshlang yoki telefonga o‘rnating.',
    ctaBody:
      'Brauzerda ishlating, Android/Chrome da bir bosishda o‘rnating yoki PWABuilder orqali Android APK tayyorlang.',
    footerStorage: 'Qurilmaning ichki xotirasi',
  },
  stock: {
    outShort: 'Yo‘q',
    outOfStock: 'Tugagan',
    left: (f) => `${f} qoldi`,
    inStock: (f) => `${f} bor`,
    noUnitLimit: 'Birliksiz',
  },
  storage: {
    title: 'Ombor',
    subtitle: 'Mahsulot nomi, narxi, rasmi va ixtiyoriy qoldiq birliklarini boshqaring.',
    openCheckout: 'Kassani ochish',
    items: 'Mahsulot',
    trackedQty: 'Qoldiq',
    stockValue: 'Qiymati',
    products: 'Mahsulotlar',
    trackedUnits: 'Hisobdagi birlik',
    trackedStockValue: 'Ombor qiymati',
    filterPlaceholder: 'Nom bo‘yicha qidirish...',
    clearSearch: 'Tozalash',
    sortNewest: 'Avval yangilari',
    sortName: 'Nomi (A–Z)',
    sortCostDesc: 'Qimmatroqlari',
    sortCostAsc: 'Arzonroqlari',
    sortStockAsc: 'Kam qolganlari',
    gridView: 'Katak',
    listView: 'Ro‘yxat',
    emptyTitle: 'Ombor bo‘sh',
    emptyBody: 'Nom, narx va rasm bilan birinchi mahsulotingizni qo‘shing.',
    noMatch: (q) => `«${q}» bo‘yicha mahsulot topilmadi`,
    noMatchBody: 'Boshqa so‘z yozing yoki yangi mahsulot sifatida qo‘shing.',
    sell: 'Sotish',
    addCart: '+ Savatga',
    colProduct: 'Mahsulot',
    colCost: 'Narxi',
    colStock: 'Qoldiq',
    colStockValue: 'Qiymati',
    colActions: 'Amallar',
    edit: 'Tahrirlash',
    delete: 'O‘chirish',
    loading: 'Qurilma xotirasi yuklanmoqda...',
  },
  checkout: {
    title: 'Kassa',
    subtitle: 'Mahsulotni nom bo‘yicha qidiring, narxini ko‘ring va sonini kiriting.',
    smartSearch: 'Aqlli qidiruv',
    searchPlaceholder: 'Mahsulot nomini yozing...',
    noMatch: 'Mahsulot topilmadi',
    noMatchBody: 'Boshqa nom bilan qidiring yoki avval omborga qo‘shing.',
    add: "Qo'shish",
    searchHint: 'Nomni yozing, sonini kiriting va Enter yoki Qo‘shish tugmasini bosing.',
    quickTap: 'Tez tanlash',
    itemCount: (n) => `${n} ta`,
    noProducts: 'Omborda mahsulot yo‘q',
    noProductsBody: 'Avval yuqoridagi «Qo‘shish» tugmasi orqali mahsulot kiriting.',
    currentOrder: 'Joriy buyurtma',
    clearAll: 'Tozalash',
    emptyOrder: 'Buyurtma bo‘sh',
    emptyOrderBody: 'Yuqoridan qidiring yoki kartochkani bosib qo‘shing.',
    each: 'dona',
    onlyLeft: (f) => `Omborda faqat ${f} bor`,
    itemsLabel: 'Soni',
    subtotal: 'Oraliq summa',
    discount: 'Chegirma',
    total: 'Jami',
    completeSale: 'Savdoni yakunlash',
    viewOrder: 'Savat',
  },
  settings: {
    title: 'Sozlamalar',
    subtitle: 'Yillik daromad, savdolar tarixi, til va telefon xotirasi.',
    year: 'Yil',
    annualEarnings: 'Yillik daromad',
    totalRevenue: (y) => `${y}-yil jami tushumi`,
    orders: 'Buyurtmalar',
    successfulCheckouts: 'Yakunlangan savdolar',
    qtySold: 'Sotilgan',
    acrossAllItems: 'Barcha mahsulotlar',
    avgOrder: 'O‘rtacha chek',
    perCheckout: 'Har bir savdo',
    monthlyEarnings: 'Oylik daromad',
    monthlySubtitle: 'Har bir savdodan keyin avtomatik yangilanadi.',
    noEarningsYear: (y) => `${y}-yilda hali daromad yo‘q`,
    noEarningsBody: 'Kassada savdo yakunlang, grafik shu yerda chiqadi.',
    preferences: 'Afzalliklar',
    appearance: "Ko'rinish",
    themeLight: "Yorug'",
    themeNight: 'Tungi',
    language: 'Til',
    displayCurrency: 'Valyuta',
    currencyUZS: "UZS — O'zbek so'mi",
    currencyUSD: 'USD — AQSH dollari ($)',
    currencyEUR: 'EUR — Yevro (€)',
    trackDefaultTitle: 'Standart qoldiq hisobi',
    trackDefaultDesc: 'Odatda birliksiz mahsulot qo‘shsangiz o‘chirib qo‘ying.',
    exportApk: 'Android APK olish',
    phoneStorageTitle: 'Telefon xotirasi va zaxira',
    phoneStorageBody: 'Mahsulot, rasm va savdolar ushbu qurilmada oflayn saqlanadi.',
    used: (v) => `${v} band`,
    available: (v) => `${v} bo‘sh`,
    exportBtn: 'Eksport',
    importBtn: 'Import',
    restoreSamples: 'Namunalarni tiklash',
    clearAllData: 'Hammasini o‘chirish',
    salesHistory: 'Savdolar tarixi',
    salesCount: (n) => `${n} ta`,
    noSalesYear: (y) => `${y}-yilda savdo yo‘q`,
    noSalesBody: 'Kassada yakunlangan savdolar shu yerda ko‘rinadi.',
    orderFallback: 'Buyurtma',
  },
  modals: {
    addProduct: 'Yangi mahsulot',
    editProduct: 'Mahsulotni tahrirlash',
    productPhoto: 'Mahsulot rasmi',
    savingPhoto: 'Saqlanmoqda...',
    gallery: 'Galereya',
    camera: 'Kamera',
    remove: 'Olib tashlash',
    savedOfflineNote: 'Qurilmada oflayn saqlanadi.',
    productName: 'Mahsulot nomi',
    namePlaceholder: 'Masalan: Simsiz quloqchin',
    costPrice: 'Narxi',
    trackStockUnits: 'Qoldiq va birlikni hisoblash',
    trackStockOnDesc: 'Har savdodan keyin qolgan sonni ayrish.',
    trackStockOffDesc: 'Birliksiz — kassada doim mavjud.',
    qtyInStock: 'Ombordagi soni',
    unitOptional: 'Birlik (ixtiyoriy)',
    unitPlaceholder: 'masalan: dona, kg',
    noUnit: 'Birliksiz',
    deleteProduct: 'Mahsulotni o‘chirish',
    cancel: 'Bekor qilish',
    saveProduct: 'Saqlash',
    saveChanges: 'O‘zgarishlarni saqlash',
    errName: 'Mahsulot nomini kiriting.',
    errCost: 'To‘g‘ri narx kiriting.',
    errImageType: 'Rasm faylini tanlang.',
    errImageRead: 'Rasmni o‘qib bo‘lmadi.',
    confirmDeleteTitle: 'Mahsulot o‘chirilsinmi?',
    confirmDeleteMsg: (n) => `«${n}» qurilma xotirasidan o‘chiriladi.`,
    confirmDeleteBtn: 'O‘chirish',
    confirmVoidTitle: 'Savdo yozuvi o‘chirilsinmi?',
    confirmVoidMsg: 'Yillik daromaddan olib tashlaydi va qoldiqni omborga qaytaradi.',
    confirmRestoreTitle: 'Namuna mahsulotlar tiklansinmi?',
    confirmRestoreMsg: 'Hozirgi ro‘yxat 4 ta boshlang‘ich mahsulot bilan almashtiriladi.',
    confirmRestoreBtn: 'Tiklash',
    confirmClearTitle: 'Barcha ma’lumotlar o‘chirilsinmi?',
    confirmClearMsg: 'Ushbu qurilmadagi barcha mahsulot va savdolar butunlay o‘chiriladi.',
    confirmClearBtn: 'O‘chirish',
    saleCompleted: 'Savdo yakunlandi',
    totalPaid: 'To‘langan summa',
    done: 'Tayyor',
    apkTitle: 'Android APK olish',
    apkIntro:
      'Stora Android ikonkasi, manifesti va oflayn xotirasi bilan tayyor. .apk faylini ikki usulda olish mumkin:',
    apkOpt1Title: '1-usul: PWABuilder (tez, kodsiz)',
    apkOpt1Step1: 'Ilovani nashr qilib HTTPS havola oling.',
    apkOpt1Step2: 'pwabuilder.com saytiga kirib havolani joylang.',
    apkOpt1Step3: 'Package for stores → Android → Generate bosing va .apk yuklab oling.',
    copy: 'Nusxa',
    openPwaBuilder: 'Ushbu havola bilan PWABuilder ochish →',
    apkOpt2Title: '2-usul: Capacitor + Android Studio',
    apkOpt2Body: 'Loyihada tayyor capacitor.config.ts bor. Yuklab olgach:',
    apkOpt2Footer: 'Android Studio da Build → Generate APK ni tanlang.',
    installCardNative: "Stora ni qurilmaga o'rnatish",
    installCardGuide: "Telefonga o'rnatish yo'riqnomasi",
    iosInstallTitle: 'iPhone / iPad ga o‘rnatish',
    iosInstallSub: 'Oflayn ishlash uchun Stora ni bosh ekranga qo‘shing.',
    iosStep1: 'Safari dagi Ulashish tugmasini bosing.',
    iosStep2: '«Bosh ekranga qo‘shish» bandini tanlang.',
    iosStep3: 'Qo‘shish tugmasini bosing. Ma’lumotlar telefonda saqlanadi.',
    genInstallTitle: 'Stora ni o‘rnatish',
    genStep1: 'Sahifani Chrome, Edge yoki Safari da oching.',
    genStep2: 'Brauzer menyusidan «Ilovani o‘rnatish» ni tanlang.',
    genStep3: 'Stora alohida ilova sifatida ochiladi va barcha ma’lumotlarni oflayn saqlaydi.',
    gotIt: 'Tushunarli',
  },
  toasts: {
    updated: (n) => `Yangilandi: «${n}»`,
    added: (n) => `Qo‘shildi: «${n}»`,
    deleted: (n) => `O‘chirildi: «${n}»`,
    onlyLeftWarning: (f, n) => `Faqat ${f} «${n}» qoldi`,
    saleRemoved: 'Savdo o‘chirildi',
    currencySet: (c) => `Valyuta: ${c}`,
    defaultTrackOn: 'Standart qoldiq hisobi yoqildi',
    defaultTrackOff: 'Yangi mahsulotlar birliksiz bo‘ladi',
    backupExported: 'Zaxira saqlandi',
    backupImported: 'Zaxira yuklandi',
    invalidBackup: 'Noto‘g‘ri JSON zaxira fayli.',
    samplesRestored: 'Namuna mahsulotlar tiklandi',
    dataCleared: 'Barcha ma’lumotlar tozalandi',
    copied: 'Nusxa olindi',
    storageLimit: 'Xotira to‘ldi. Kichikroq rasm tanlang.',
    storageReadError: 'Qurilma xotirasini o‘qib bo‘lmadi.',
    offlineBanner: 'Oflayn rejim — telefon xotirasi ishlatilmoqda',
    languageUpdated: 'Til o‘zbekchaga o‘zgartirildi',
  },
};

export const TRANSLATIONS: Record<LanguageCode, Translations> = {
  en: EN,
  ru: RU,
  uz: UZ,
};

export function getTranslations(lang: LanguageCode): Translations {
  return TRANSLATIONS[lang] ?? EN;
}

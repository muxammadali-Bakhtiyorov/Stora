import React, {useEffect, useMemo, useRef, useState} from 'react';
import {
  AnimatePresence,
  motion,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Download,
  Headphones,
  Minus,
  Package,
  Plus,
  Search,
  Shirt,
  Smartphone,
  Wallet,
  WifiOff,
} from 'lucide-react';
import type {LanguageCode} from '../types';
import type {Translations} from '../i18n/translations';
import {usePWAInstall} from '../hooks/usePWAInstall';
import {useApkDownload} from '../hooks/useApkDownload';
import {
  createSampleProducts,
  formatMoney,
  smartSearchProducts,
} from '../utils/format';
import {LanguageSwitcher} from './LanguageSwitcher';

interface LandingPageProps {
  language: LanguageCode;
  t: Translations;
  onLanguageChange: (lang: LanguageCode) => void;
  onOpenApp: (tab?: 'storage' | 'checkout' | 'settings') => void;
  onOpenApkModal: () => void;
}

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

const MONTHLY_VALUES = [
  4200000,
  5800000,
  5100000,
  7400000,
  6900000,
  9200000,
  8400000,
  10800000,
  9600000,
  12400000,
  11200000,
  13900000,
];

const HERO_QUERY_BY_LANG: Record<LanguageCode, Array<{query: string; id: string; qty: number}>> = {
  en: [
    {query: 'headphones', id: 'prod_headphones', qty: 1},
    {query: 'shirt', id: 'prod_tshirt', qty: 3},
    {query: 'wallet', id: 'prod_wallet', qty: 2},
  ],
  ru: [
    {query: 'наушники', id: 'prod_headphones', qty: 1},
    {query: 'футболка', id: 'prod_tshirt', qty: 3},
    {query: 'кошелёк', id: 'prod_wallet', qty: 2},
  ],
  uz: [
    {query: 'quloqchin', id: 'prod_headphones', qty: 1},
    {query: 'futbolka', id: 'prod_tshirt', qty: 3},
    {query: 'hamyon', id: 'prod_wallet', qty: 2},
  ],
};

const DEFAULT_DEMO_QUERY: Record<LanguageCode, string> = {
  en: 'shirt',
  ru: 'футб',
  uz: 'futb',
};

const UNIT_PRESETS_BY_LANG: Record<LanguageCode, string[]> = {
  en: ['pcs', 'kg', 'L', 'box'],
  ru: ['шт', 'кг', 'л', 'кор'],
  uz: ['dona', 'kg', 'L', 'quti'],
};

const ITEM_STYLE: Record<
  string,
  {bg: string; softBg: string; text: string; lightText: string; icon: React.ReactNode}
> = {
  prod_headphones: {
    bg: 'bg-[#1B3566]',
    softBg: 'bg-[#15284D]',
    text: 'text-[#1B3566]',
    lightText: 'text-[#93B4E8]',
    icon: <Headphones className="w-6 h-6 text-[#F5F7FA]" />,
  },
  prod_tshirt: {
    bg: 'bg-[#C99A45]',
    softBg: 'bg-[#21242D]',
    text: 'text-[#9E7324]',
    lightText: 'text-[#E3C17B]',
    icon: <Shirt className="w-6 h-6 text-[#0B1528]" />,
  },
  prod_wallet: {
    bg: 'bg-[#2C3E61]',
    softBg: 'bg-[#14233F]',
    text: 'text-[#0B1528]',
    lightText: 'text-[#B5C6E0]',
    icon: <Wallet className="w-6 h-6 text-[#F5F7FA]" />,
  },
  prod_notebook: {
    bg: 'bg-[#3C4673]',
    softBg: 'bg-[#172140]',
    text: 'text-[#3C4673]',
    lightText: 'text-[#B5BEE8]',
    icon: <BookOpen className="w-6 h-6 text-[#F5F7FA]" />,
  },
};

export const LandingPage: React.FC<LandingPageProps> = ({
  language,
  t,
  onLanguageChange,
  onOpenApp,
  onOpenApkModal,
}) => {
  const {isInstallable, isInstalled, install} = usePWAInstall();
  const {apkUrl} = useApkDownload();
  const demoProducts = useMemo(() => createSampleProducts(language), [language]);
  const heroDemo = HERO_QUERY_BY_LANG[language];
  const [heroIndex, setHeroIndex] = useState(0);

  // Interactive Smart Search state
  const [searchQuery, setSearchQuery] = useState(DEFAULT_DEMO_QUERY[language]);
  const [demoQty, setDemoQty] = useState(2);

  // Interactive Units state (empty string represents "no unit")
  const [unitTracked, setUnitTracked] = useState(true);
  const [selectedUnit, setSelectedUnit] = useState<string>(UNIT_PRESETS_BY_LANG[language][0]);

  // Interactive Chart hover state
  const [hoveredMonth, setHoveredMonth] = useState<number>(11);

  // Global scroll progress line
  const {scrollYProgress: pageProgress} = useScroll();
  const scaleX = useSpring(pageProgress, {stiffness: 240, damping: 32, restDelta: 0.001});

  // Hero scroll parallax
  const heroSectionRef = useRef<HTMLElement>(null);
  const {scrollYProgress: heroScroll} = useScroll({
    target: heroSectionRef,
    offset: ['start start', 'end start'],
  });
  const stageY = useTransform(heroScroll, [0, 1], [0, -44]);

  useEffect(() => {
    setSearchQuery(DEFAULT_DEMO_QUERY[language]);
    setSelectedUnit((prev) => (prev === '' ? '' : UNIT_PRESETS_BY_LANG[language][0]));
  }, [language]);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setHeroIndex((i) => (i + 1) % heroDemo.length);
    }, 3200);
    return () => window.clearInterval(timer);
  }, [heroDemo.length]);

  const currentHero = heroDemo[heroIndex % heroDemo.length];
  const currentHeroProduct =
    demoProducts.find((p) => p.id === currentHero.id) ?? demoProducts[0];
  const currentHeroStyle = ITEM_STYLE[currentHeroProduct.id] ?? ITEM_STYLE.prod_headphones;

  const searchMatches = useMemo(
    () =>
      searchQuery.trim()
        ? smartSearchProducts(demoProducts, searchQuery)
        : demoProducts,
    [demoProducts, searchQuery]
  );
  const activeMatch = searchMatches[0] ?? demoProducts[1];

  const monthlyData = useMemo(
    () =>
      MONTHLY_VALUES.map((value, idx) => ({
        month: t.months[idx],
        value,
      })),
    [t.months]
  );

  const maxRevenue = useMemo(() => Math.max(...MONTHLY_VALUES), []);
  const annualTotal = useMemo(() => MONTHLY_VALUES.reduce((sum, v) => sum + v, 0), []);

  // SVG trendline points normalized to 0..1000 x 0..200
  const trendPoints = useMemo(
    () =>
      monthlyData.map((d, idx) => {
        const x = (idx / (monthlyData.length - 1)) * 1000;
        const pct = Math.max(12, Math.round((d.value / maxRevenue) * 100));
        const y = 200 - pct * 1.72;
        return {x, y};
      }),
    [monthlyData, maxRevenue]
  );

  const trendPath = useMemo(
    () =>
      trendPoints
        .map((pt, idx) => `${idx === 0 ? 'M' : 'L'} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`)
        .join(' '),
    [trendPoints]
  );

  const activePoint = trendPoints[hoveredMonth] ?? trendPoints[trendPoints.length - 1];

  const marqueeItems = useMemo(
    () => [
      t.nav.storage,
      t.nav.checkout,
      t.landing.navUnits,
      t.landing.navEarnings,
      t.landing.specOfflineTitle,
      t.landing.specBackupTitle,
      'Android APK',
      'EN · RU · UZ',
    ],
    [t]
  );

  const handleDownloadClick = async () => {
    if (isInstallable) {
      const ok = await install();
      if (ok) return;
    }
    onOpenApkModal();
  };

  const downloadLabel = apkUrl
    ? t.landing.downloadApk
    : isInstalled
      ? t.landing.openInstalled
      : isInstallable
        ? t.landing.installOneClick
        : t.landing.downloadApk;

  const defaultUnitLabel = language === 'ru' ? 'шт' : language === 'uz' ? 'dona' : 'pcs';

  return (
    <div className="min-h-[100dvh] bg-white text-[#0B1528] overflow-x-clip selection:bg-[#D5E2F5] selection:text-[#0B1528]">
      {/* Rich Midnight Blue Header */}
      <header className="sticky top-0 z-40 bg-[#0B1528]/95 backdrop-blur-md border-b border-white/[0.08]">
        <div className="max-w-6xl mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-4 sm:gap-8">
          <a
            href="#top"
            className="flex items-center gap-2.5 font-display text-base font-bold tracking-tight text-[#F5F7FA] whitespace-nowrap shrink-0"
          >
            <span className="w-8 h-8 rounded-lg bg-[#1A315A] border border-white/15 text-[#E3C17B] flex items-center justify-center">
              <Package className="w-4 h-4" />
            </span>
            <span>Stora</span>
          </a>

          <nav
            className="hidden md:flex items-center gap-8 text-sm font-medium text-[#A6B6CF]"
            aria-label="Primary"
          >
            <a href="#checkout-demo" className="hover:text-[#F5F7FA] transition-colors whitespace-nowrap">
              {t.landing.navCheckout}
            </a>
            <a href="#units-demo" className="hover:text-[#F5F7FA] transition-colors whitespace-nowrap">
              {t.landing.navUnits}
            </a>
            <a href="#earnings-demo" className="hover:text-[#F5F7FA] transition-colors whitespace-nowrap">
              {t.landing.navEarnings}
            </a>
            <a href="#download" className="hover:text-[#F5F7FA] transition-colors whitespace-nowrap">
              {t.landing.navDownload}
            </a>
          </nav>

          <div className="flex items-center shrink-0">
            <LanguageSwitcher language={language} onChange={onLanguageChange} compact tone="dark" />
          </div>
        </div>

        {/* Hairline Satin Gold Scroll Progress */}
        <motion.div
          style={{scaleX, transformOrigin: '0% 50%'}}
          className="h-[2px] w-full bg-[#C99A45]"
        />
      </header>

      {/* BAND 1: Tailored Midnight Blue Hero */}
      <section
        id="top"
        ref={heroSectionRef}
        className="relative bg-[#0B1528] text-[#F5F7FA] overflow-hidden"
      >
        {/* Subtle depth vignette — rich midnight atmosphere, no grid or neon */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 70% 60% at 80% 45%, rgba(28, 56, 108, 0.45), transparent 72%)',
          }}
        />

        <div className="relative max-w-6xl mx-auto px-5 sm:px-8 py-16 sm:py-24 lg:py-28">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-14 lg:gap-12 items-center">
            {/* Left Copy */}
            <div className="lg:col-span-7 space-y-6 sm:space-y-8 text-center lg:text-left">
              <motion.h1
                initial={{opacity: 0, y: 18}}
                animate={{opacity: 1, y: 0}}
                transition={{duration: 0.6, ease: EASE}}
                className="font-display font-bold tracking-[-0.03em] leading-[1.09] text-[#F5F7FA] [text-wrap:balance]"
                style={{fontSize: 'clamp(2rem, 4.4vw, 3.6rem)'}}
              >
                {t.landing.heroTitle}
              </motion.h1>

              <motion.p
                initial={{opacity: 0, y: 12}}
                animate={{opacity: 1, y: 0}}
                transition={{duration: 0.52, delay: 0.08, ease: EASE}}
                className="text-base sm:text-lg text-[#A9B9D2] leading-relaxed max-w-xl mx-auto lg:mx-0"
              >
                {t.landing.heroSub}
              </motion.p>

              <motion.div
                initial={{opacity: 0, y: 12}}
                animate={{opacity: 1, y: 0}}
                transition={{duration: 0.5, delay: 0.16, ease: EASE}}
                className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 sm:gap-7 pt-2"
              >
                <button
                  type="button"
                  onClick={() => onOpenApp('storage')}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-lg bg-[#F5F7FA] hover:bg-white active:scale-[0.98] text-[#0B1528] text-sm sm:text-base font-bold transition-all whitespace-nowrap cursor-pointer"
                >
                  <span>{t.landing.useInSite}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                {apkUrl ? (
                  <a
                    href={apkUrl}
                    download="Stora.apk"
                    className="inline-flex items-center justify-center gap-2 text-sm font-semibold text-[#E3C17B] hover:text-[#F2D9A2] underline underline-offset-4 decoration-[#C99A45]/50 hover:decoration-[#F2D9A2] transition-colors whitespace-nowrap cursor-pointer py-2"
                  >
                    <Download className="w-4 h-4" />
                    <span>{downloadLabel}</span>
                  </a>
                ) : (
                  <button
                    type="button"
                    onClick={() =>
                      isInstalled ? onOpenApp('storage') : void handleDownloadClick()
                    }
                    className="inline-flex items-center justify-center gap-2 text-sm font-semibold text-[#E3C17B] hover:text-[#F2D9A2] underline underline-offset-4 decoration-[#C99A45]/50 hover:decoration-[#F2D9A2] transition-colors whitespace-nowrap cursor-pointer py-2"
                  >
                    <Download className="w-4 h-4" />
                    <span>{downloadLabel}</span>
                  </button>
                )}
              </motion.div>

              <p className="text-xs text-[#7D90AF] tracking-wide">
                {t.landing.heroMeta}
              </p>
            </div>

            {/* Right: Sleek Architectural Midnight Checkout Sheet */}
            <div className="lg:col-span-5 flex justify-center lg:justify-end">
              <motion.div
                style={{y: stageY}}
                initial={{opacity: 0, y: 22}}
                animate={{opacity: 1, y: 0}}
                transition={{duration: 0.65, delay: 0.12, ease: EASE}}
                className="w-full max-w-[368px] rounded-2xl bg-[#101E38] border border-white/[0.11] overflow-hidden"
              >
                {/* Header row */}
                <div className="px-6 py-4 flex items-center justify-between border-b border-white/[0.08]">
                  <span className="font-display text-xs font-bold text-[#F5F7FA] tracking-wide">
                    Stora
                  </span>
                  <span className="font-mono-num text-[11px] font-semibold text-[#E3C17B]">
                    {t.landing.mockupCheckout}
                  </span>
                </div>

                {/* Live body */}
                <div className="p-6 space-y-5">
                  {/* Search input row */}
                  <div className="flex items-center gap-2.5 pb-3 border-b border-white/15">
                    <Search className="w-4 h-4 text-[#8CAAD8] shrink-0" />
                    <AnimatePresence mode="wait">
                      <motion.span
                        key={`${language}-${currentHero.query}`}
                        initial={{opacity: 0, y: 4}}
                        animate={{opacity: 1, y: 0}}
                        exit={{opacity: 0, y: -4}}
                        transition={{duration: 0.22}}
                        className="text-sm font-semibold text-[#F5F7FA]"
                      >
                        {currentHero.query}
                      </motion.span>
                    </AnimatePresence>
                    <motion.span
                      animate={{opacity: [1, 0, 1]}}
                      transition={{duration: 0.95, repeat: Infinity}}
                      className="w-[1.5px] h-4 bg-[#C99A45]"
                    />
                  </div>

                  {/* Active item display */}
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={currentHeroProduct.id}
                      initial={{opacity: 0, y: 8}}
                      animate={{opacity: 1, y: 0}}
                      exit={{opacity: 0, y: -8}}
                      transition={{duration: 0.28, ease: EASE}}
                      className="flex items-center gap-4 py-2"
                    >
                      <div className={`w-14 h-14 rounded-xl ${currentHeroStyle.bg} flex items-center justify-center shrink-0`}>
                        {currentHeroStyle.icon}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-bold text-[#F5F7FA] truncate">
                          {currentHeroProduct.name}
                        </p>
                        <p className={`text-xs mt-0.5 font-mono-num ${currentHeroStyle.lightText}`}>
                          {currentHeroProduct.trackStock === false
                            ? t.landing.mockupUnitless
                            : t.landing.mockupLeft(
                                currentHeroProduct.stock,
                                currentHeroProduct.unit || defaultUnitLabel
                              )}
                        </p>
                      </div>
                    </motion.div>
                  </AnimatePresence>

                  {/* Ledger rows */}
                  <div className="space-y-2.5 pt-3 border-t border-white/[0.08] text-xs font-mono-num">
                    <div className="flex items-center justify-between text-[#8FA2C2]">
                      <span>{t.landing.mockupQty(currentHero.qty)}</span>
                      <span>× {formatMoney(currentHeroProduct.cost, 'UZS')}</span>
                    </div>
                    <div className="flex items-baseline justify-between pt-1">
                      <span className="font-sans text-xs font-medium text-[#A9B9D2]">
                        {t.landing.instantTotal}
                      </span>
                      <AnimatePresence mode="wait">
                        <motion.span
                          key={`${currentHeroProduct.id}-${currentHero.qty}`}
                          initial={{opacity: 0, y: 4}}
                          animate={{opacity: 1, y: 0}}
                          exit={{opacity: 0, y: -4}}
                          className="text-xl font-bold text-[#F5F7FA]"
                        >
                          {formatMoney(currentHeroProduct.cost * currentHero.qty, 'UZS')}
                        </motion.span>
                      </AnimatePresence>
                    </div>
                  </div>

                  {/* Subtle progress line */}
                  <div className="h-[2px] w-full bg-white/[0.08] overflow-hidden">
                    <motion.div
                      key={heroIndex}
                      initial={{scaleX: 0}}
                      animate={{scaleX: 1}}
                      transition={{duration: 3.2, ease: 'linear'}}
                      style={{transformOrigin: '0% 50%'}}
                      className="h-full bg-[#C99A45]"
                    />
                  </div>

                  <div className="w-full py-3 rounded-lg bg-[#1D396B] text-[#F5F7FA] text-xs font-display font-semibold tracking-tight text-center">
                    {t.landing.mockupComplete}
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </section>

      {/* KINETIC MARQUEE BAND — Deep Midnight Indigo */}
      <div className="bg-[#142544] text-[#DCE5F5] py-4 overflow-hidden border-y border-white/[0.08]">
        <div className="flex w-max animate-marquee">
          {[...marqueeItems, ...marqueeItems, ...marqueeItems, ...marqueeItems].map((word, idx) => (
            <span
              key={idx}
              className="flex items-center font-display text-xs sm:text-sm font-semibold tracking-wide whitespace-nowrap px-5"
            >
              <span>{word}</span>
              <span aria-hidden="true" className="ml-10 w-1.5 h-1.5 rounded-full bg-[#C99A45]" />
            </span>
          ))}
        </div>
      </div>

      {/* BAND 2: Crisp Alabaster Linen — Open-Canvas Smart Search */}
      <section
        id="checkout-demo"
        className="scroll-mt-16 bg-[#F6F7F9] border-b border-[#DCE2EC]"
      >
        <div className="max-w-6xl mx-auto px-5 sm:px-8 py-20 sm:py-28">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
            <motion.div
              initial={{opacity: 0, x: -16}}
              whileInView={{opacity: 1, x: 0}}
              viewport={{once: true, amount: 0.25}}
              transition={{duration: 0.52, ease: EASE}}
              className="lg:col-span-5 space-y-5"
            >
              <h2 className="font-display text-2xl sm:text-3xl lg:text-[2.1rem] font-bold tracking-[-0.025em] text-[#0B1528] leading-[1.15] [text-wrap:balance]">
                {t.landing.checkoutTitle}
              </h2>
              <p className="text-base text-[#4B5A73] leading-relaxed">
                {t.landing.checkoutBody}
              </p>
              <p className="text-xs font-semibold text-[#1B3566] pt-1">
                {t.landing.checkoutHint}
              </p>
            </motion.div>

            {/* Open-Canvas Interactive Lookup (no nested card box) */}
            <motion.div
              initial={{opacity: 0, y: 18}}
              whileInView={{opacity: 1, y: 0}}
              viewport={{once: true, amount: 0.2}}
              transition={{duration: 0.52, delay: 0.08, ease: EASE}}
              className="lg:col-span-7 space-y-6"
            >
              <div className="flex items-center gap-3.5 pb-3.5 border-b-2 border-[#0B1528]">
                <Search className="w-5 h-5 text-[#1B3566] shrink-0" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={t.landing.checkoutPlaceholder}
                  aria-label={t.landing.checkoutPlaceholder}
                  className="w-full bg-transparent text-lg sm:text-xl font-semibold text-[#0B1528] placeholder:text-[#8A97AD] focus:outline-none"
                />
              </div>

              <div className="divide-y divide-[#DCE2EC]">
                <AnimatePresence initial={false} mode="popLayout">
                  {searchMatches.slice(0, 3).map((item) => {
                    const selected = item.id === activeMatch.id;
                    const itemStyle = ITEM_STYLE[item.id] ?? ITEM_STYLE.prod_headphones;
                    return (
                      <motion.button
                        layout
                        key={item.id}
                        initial={{opacity: 0, y: 8}}
                        animate={{opacity: 1, y: 0}}
                        exit={{opacity: 0, y: -8}}
                        transition={{duration: 0.22, ease: EASE}}
                        type="button"
                        onClick={() => {
                          setSearchQuery(item.name.split(' ')[0].toLowerCase());
                        }}
                        className="w-full py-4 flex items-center justify-between gap-4 text-left group cursor-pointer"
                      >
                        <div className="flex items-center gap-4 min-w-0">
                          <div
                            className={`w-12 h-12 rounded-lg ${itemStyle.bg} flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:scale-105`}
                          >
                            {itemStyle.icon}
                          </div>
                          <div className="min-w-0">
                            <p
                              className={`text-base font-bold truncate ${
                                selected ? 'text-[#0B1528]' : 'text-[#4B5A73] group-hover:text-[#0B1528]'
                              }`}
                            >
                              {item.name}
                            </p>
                            <p className="text-sm font-mono-num text-[#64748B]">
                              {formatMoney(item.cost, 'UZS')}
                            </p>
                          </div>
                        </div>
                        <span
                          className={`text-xs font-mono-num font-bold whitespace-nowrap ${
                            selected ? 'text-[#1B3566]' : 'text-[#64748B]'
                          }`}
                        >
                          {item.trackStock === false
                            ? t.landing.noLimit
                            : `${item.stock} ${item.unit || defaultUnitLabel}`}
                        </span>
                      </motion.button>
                    );
                  })}
                </AnimatePresence>
              </div>

              <div className="pt-5 border-t border-[#DCE2EC] flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <span className="text-xs font-semibold text-[#4B5A73]">{t.landing.customerQty}</span>
                  <div className="inline-flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setDemoQty((q) => Math.max(1, q - 1))}
                      className="w-9 h-9 rounded-lg border border-[#C5CFE0] bg-white hover:border-[#0B1528] hover:text-[#0B1528] flex items-center justify-center text-[#0B1528] transition-colors cursor-pointer"
                      aria-label="-"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <span className="w-8 text-center text-base font-mono-num font-bold text-[#0B1528]">
                      {demoQty}
                    </span>
                    <button
                      type="button"
                      onClick={() => setDemoQty((q) => Math.min(99, q + 1))}
                      className="w-9 h-9 rounded-lg border border-[#C5CFE0] bg-white hover:border-[#0B1528] hover:text-[#0B1528] flex items-center justify-center text-[#0B1528] transition-colors cursor-pointer"
                      aria-label="+"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="text-right">
                  <p className="text-xs font-medium text-[#64748B]">{t.landing.instantTotal}</p>
                  <motion.p
                    key={`${activeMatch.id}-${demoQty}`}
                    initial={{scale: 1.05, color: '#1B3566'}}
                    animate={{scale: 1, color: '#0B1528'}}
                    transition={{duration: 0.25, ease: EASE}}
                    className="text-2xl sm:text-3xl font-mono-num font-bold tracking-tight"
                  >
                    {formatMoney(activeMatch.cost * demoQty, 'UZS')}
                  </motion.p>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* BAND 3: Deep Midnight Blue — Interactive Units vs Unitless Stage */}
      <section
        id="units-demo"
        className="scroll-mt-16 bg-[#0E1B33] text-[#F5F7FA]"
      >
        <div className="max-w-6xl mx-auto px-5 sm:px-8 py-20 sm:py-28">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
            <motion.div
              initial={{opacity: 0, y: 18}}
              whileInView={{opacity: 1, y: 0}}
              viewport={{once: true, amount: 0.25}}
              transition={{duration: 0.52, ease: EASE}}
              className="lg:col-span-6 lg:order-1 order-2"
            >
              <div className="flex flex-col sm:flex-row items-center gap-8 sm:gap-10">
                {/* Animated SVG Gauge */}
                <div className="relative w-44 h-44 sm:w-48 sm:h-48 shrink-0 flex items-center justify-center">
                  <svg viewBox="0 0 200 200" className="w-full h-full -rotate-90">
                    <circle
                      cx="100"
                      cy="100"
                      r="84"
                      fill="none"
                      stroke="rgba(255,255,255,0.1)"
                      strokeWidth="10"
                    />
                    <motion.circle
                      cx="100"
                      cy="100"
                      r="84"
                      fill="none"
                      strokeWidth="10"
                      strokeLinecap="round"
                      strokeDasharray={527.79}
                      initial={false}
                      animate={{
                        stroke: unitTracked ? '#7FA3E6' : '#D9B36C',
                        strokeDashoffset: unitTracked ? 527.79 * 0.28 : 0,
                      }}
                      transition={{duration: 0.65, ease: EASE}}
                    />
                  </svg>

                  <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-4">
                    <AnimatePresence mode="wait">
                      {unitTracked ? (
                        <motion.div
                          key={`tracked-${selectedUnit}-${language}`}
                          initial={{opacity: 0, scale: 0.9}}
                          animate={{opacity: 1, scale: 1}}
                          exit={{opacity: 0, scale: 0.9}}
                          transition={{duration: 0.22}}
                          className="space-y-0.5"
                        >
                          <p className="font-display text-4xl font-bold text-[#F5F7FA] tabular-nums">
                            18
                          </p>
                          <p className="text-xs font-mono-num font-bold text-[#93B4E8]">
                            {selectedUnit === '' ? t.landing.noUnit : selectedUnit}
                          </p>
                        </motion.div>
                      ) : (
                        <motion.div
                          key="unitless"
                          initial={{opacity: 0, scale: 0.9}}
                          animate={{opacity: 1, scale: 1}}
                          exit={{opacity: 0, scale: 0.9}}
                          transition={{duration: 0.22}}
                          className="space-y-1"
                        >
                          <p className="font-display text-5xl font-bold text-[#D9B36C] leading-none">
                            ∞
                          </p>
                          <p className="text-[11px] font-semibold text-[#E3C17B]">
                            {t.landing.noLimit}
                          </p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </div>

                {/* Controls */}
                <div className="space-y-6 flex-1 w-full">
                  <div className="flex items-center justify-between sm:block sm:space-y-2.5">
                    <p className="text-xs font-semibold text-[#99ABC8]">{t.landing.stockTracking}</p>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={unitTracked}
                      onClick={() => setUnitTracked((v) => !v)}
                      className={`relative w-14 h-8 rounded-full transition-colors cursor-pointer ${
                        unitTracked ? 'bg-[#2C4E8E]' : 'bg-[#C99A45]'
                      }`}
                    >
                      <motion.span
                        layout
                        transition={{type: 'spring', stiffness: 520, damping: 32}}
                        className={`block w-6 h-6 rounded-full bg-[#F5F7FA] shadow ${
                          unitTracked ? 'ml-7' : 'ml-1'
                        }`}
                      />
                    </button>
                  </div>

                  <div className="space-y-1.5 border-t border-white/10 pt-5">
                    <AnimatePresence mode="wait">
                      <motion.p
                        key={`${language}-${unitTracked}-${selectedUnit}`}
                        initial={{opacity: 0, y: 4}}
                        animate={{opacity: 1, y: 0}}
                        exit={{opacity: 0, y: -4}}
                        transition={{duration: 0.2}}
                        className={`font-display text-lg font-bold tabular-nums ${
                          unitTracked ? 'text-[#93B4E8]' : 'text-[#E3C17B]'
                        }`}
                      >
                        {unitTracked
                          ? selectedUnit === ''
                            ? t.landing.inStockPlain(18)
                            : t.landing.leftUnit(18, selectedUnit)
                          : t.landing.unitlessItem}
                      </motion.p>
                    </AnimatePresence>
                    <p className="text-sm text-[#99ABC8] leading-relaxed">
                      {unitTracked ? t.landing.trackedDesc : t.landing.unitlessDesc}
                    </p>
                  </div>

                  {unitTracked && (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {['', ...UNIT_PRESETS_BY_LANG[language]].map((u) => {
                        const active = selectedUnit === u;
                        return (
                          <button
                            key={u || 'none'}
                            type="button"
                            onClick={() => setSelectedUnit(u)}
                            className={`relative px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                              active ? 'text-[#0B1528]' : 'text-[#C2CEE0] hover:text-white'
                            }`}
                          >
                            {active && (
                              <motion.span
                                layoutId="landingUnitActive"
                                transition={{type: 'spring', stiffness: 460, damping: 32}}
                                className="absolute inset-0 rounded-lg bg-[#D9B36C]"
                              />
                            )}
                            <span className="relative z-10">{u === '' ? t.landing.noUnit : u}</span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            </motion.div>

            {/* Copy Right */}
            <motion.div
              initial={{opacity: 0, x: 16}}
              whileInView={{opacity: 1, x: 0}}
              viewport={{once: true, amount: 0.25}}
              transition={{duration: 0.52, delay: 0.08, ease: EASE}}
              className="lg:col-span-6 lg:order-2 order-1 space-y-5"
            >
              <h2 className="font-display text-2xl sm:text-3xl lg:text-[2.1rem] font-bold tracking-[-0.025em] text-[#F5F7FA] leading-[1.15] [text-wrap:balance]">
                {t.landing.unitsTitle}
              </h2>
              <p className="text-base text-[#A9B9D2] leading-relaxed max-w-lg">
                {t.landing.unitsBody}
              </p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* BAND 4: Clean White — Interactive Annual Earnings */}
      <section
        id="earnings-demo"
        className="scroll-mt-16 bg-white border-b border-[#DCE2EC]"
      >
        <div className="max-w-6xl mx-auto px-5 sm:px-8 py-20 sm:py-28 space-y-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-end">
            <motion.div
              initial={{opacity: 0, y: 16}}
              whileInView={{opacity: 1, y: 0}}
              viewport={{once: true, amount: 0.25}}
              transition={{duration: 0.52, ease: EASE}}
              className="lg:col-span-5 space-y-5"
            >
              <h2 className="font-display text-2xl sm:text-3xl lg:text-[2.1rem] font-bold tracking-[-0.025em] text-[#0B1528] leading-[1.15] [text-wrap:balance]">
                {t.landing.earningsTitle}
              </h2>
              <p className="text-base text-[#4B5A73] leading-relaxed">
                {t.landing.earningsBody}
              </p>

              <div className="pt-5 border-t border-[#DCE2EC] flex items-baseline justify-between gap-4">
                <div>
                  <p className="text-xs font-medium text-[#64748B]">{t.landing.sampleYearTotal}</p>
                  <p className="text-2xl sm:text-3xl font-mono-num font-bold text-[#0B1528] tracking-tight mt-0.5">
                    {formatMoney(annualTotal, 'UZS')}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-xs font-semibold text-[#1B3566]">
                    {monthlyData[hoveredMonth].month}
                  </p>
                  <p className="text-base font-mono-num font-bold text-[#9E7324]">
                    {formatMoney(monthlyData[hoveredMonth].value, 'UZS')}
                  </p>
                </div>
              </div>
            </motion.div>

            {/* Open-canvas Bar Chart + Satin Gold Trend Line */}
            <div className="lg:col-span-7">
              <div className="relative h-56 sm:h-64 flex items-end justify-between gap-2 sm:gap-3 pt-6 border-b border-[#0B1528]/20">
                <div className="pointer-events-none absolute inset-x-0 top-6 border-t border-dashed border-[#E3E8F0]" />
                <div className="pointer-events-none absolute inset-x-0 top-1/2 border-t border-dashed border-[#E3E8F0]" />

                <svg
                  viewBox="0 0 1000 200"
                  preserveAspectRatio="none"
                  className="pointer-events-none absolute inset-0 w-full h-full z-10 overflow-visible"
                >
                  <motion.path
                    d={trendPath}
                    fill="none"
                    stroke="#C99A45"
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    initial={{pathLength: 0, opacity: 0}}
                    whileInView={{pathLength: 1, opacity: 0.95}}
                    viewport={{once: true, amount: 0.2}}
                    transition={{duration: 1.15, ease: EASE}}
                  />
                </svg>
                {activePoint && (
                  <motion.div
                    initial={false}
                    animate={{
                      left: `${(activePoint.x / 1000) * 100}%`,
                      top: `${(activePoint.y / 200) * 100}%`,
                    }}
                    transition={{type: 'spring', stiffness: 420, damping: 32}}
                    aria-hidden="true"
                    className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-[#0B1528] ring-2 ring-white shadow-sm z-30"
                  />
                )}

                {monthlyData.map((d, idx) => {
                  const pct = Math.max(12, Math.round((d.value / maxRevenue) * 100));
                  const isActive = idx === hoveredMonth;
                  return (
                    <button
                      key={idx}
                      type="button"
                      onMouseEnter={() => setHoveredMonth(idx)}
                      onFocus={() => setHoveredMonth(idx)}
                      onClick={() => setHoveredMonth(idx)}
                      className="flex-1 h-full flex flex-col items-center justify-end group cursor-pointer focus:outline-none relative z-20"
                      aria-label={`${d.month}: ${formatMoney(d.value, 'UZS')}`}
                    >
                      <motion.div
                        initial={{scaleY: 0}}
                        whileInView={{scaleY: 1}}
                        viewport={{once: true, amount: 0.15}}
                        transition={{duration: 0.5, delay: idx * 0.03, ease: EASE}}
                        style={{height: `${pct}%`, transformOrigin: 'bottom'}}
                        className={`w-full max-w-[30px] rounded-t-sm transition-colors duration-150 ${
                          isActive
                            ? 'bg-[#0B1528]'
                            : 'bg-[#DCE3F0] group-hover:bg-[#A5B8D8]'
                        }`}
                      />
                    </button>
                  );
                })}
              </div>
              <div className="flex items-center justify-between gap-2 sm:gap-3 mt-2.5">
                {monthlyData.map((d, idx) => (
                  <span
                    key={idx}
                    className={`flex-1 text-center text-[10px] sm:text-xs font-mono-num ${
                      idx === hoveredMonth ? 'font-bold text-[#0B1528]' : 'text-[#64748B]'
                    }`}
                  >
                    {d.month}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="border-t border-[#DCE2EC] pt-12 grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-12">
            <div className="space-y-2.5">
              <div className="flex items-center gap-2.5 text-[#0B1528] font-display text-sm font-bold">
                <WifiOff className="w-4 h-4 text-[#1B3566] shrink-0" />
                <span>{t.landing.specOfflineTitle}</span>
              </div>
              <p className="text-sm text-[#4B5A73] leading-relaxed">
                {t.landing.specOfflineBody}
              </p>
            </div>
            <div className="space-y-2.5">
              <div className="flex items-center gap-2.5 text-[#0B1528] font-display text-sm font-bold">
                <Smartphone className="w-4 h-4 text-[#9E7324] shrink-0" />
                <span>{t.landing.specMobileTitle}</span>
              </div>
              <p className="text-sm text-[#4B5A73] leading-relaxed">
                {t.landing.specMobileBody}
              </p>
            </div>
            <div className="space-y-2.5">
              <div className="flex items-center gap-2.5 text-[#0B1528] font-display text-sm font-bold">
                <Download className="w-4 h-4 text-[#3C4673] shrink-0" />
                <span>{t.landing.specBackupTitle}</span>
              </div>
              <p className="text-sm text-[#4B5A73] leading-relaxed">
                {t.landing.specBackupBody}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* BAND 5: Bright Pale Ice-Blue Final Download CTA */}
      <section
        id="download"
        className="scroll-mt-16 bg-[#E8EEF7] text-[#0B1528]"
      >
        <div className="max-w-4xl mx-auto px-5 sm:px-8 py-24 sm:py-32 text-center space-y-6">
          <motion.h2
            initial={{opacity: 0, y: 16}}
            whileInView={{opacity: 1, y: 0}}
            viewport={{once: true, amount: 0.3}}
            transition={{duration: 0.52, ease: EASE}}
            className="font-display font-bold tracking-[-0.025em] leading-[1.12] text-[#0B1528] [text-wrap:balance]"
            style={{fontSize: 'clamp(1.7rem, 3.8vw, 2.9rem)'}}
          >
            {t.landing.ctaTitle}
          </motion.h2>
          <p className="text-base text-[#43526B] max-w-lg mx-auto leading-relaxed">
            {t.landing.ctaBody}
          </p>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3.5 pt-4">
            <button
              type="button"
              onClick={() => onOpenApp('storage')}
              className="inline-flex items-center justify-center gap-2.5 px-8 py-4 rounded-lg bg-[#0B1528] hover:bg-[#16294B] active:scale-[0.98] text-[#F5F7FA] text-sm sm:text-base font-bold transition-all whitespace-nowrap cursor-pointer"
            >
              <span>{t.landing.useInSite}</span>
              <ArrowUpRight className="w-4 h-4" />
            </button>
            {apkUrl ? (
              <a
                href={apkUrl}
                download="Stora.apk"
                className="inline-flex items-center justify-center gap-2.5 px-8 py-4 rounded-lg bg-[#D9B36C] hover:bg-[#E3C17B] active:scale-[0.98] text-[#0B1528] text-sm sm:text-base font-bold transition-all whitespace-nowrap cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span>{downloadLabel}</span>
              </a>
            ) : (
              <button
                type="button"
                onClick={() =>
                  isInstalled ? onOpenApp('storage') : void handleDownloadClick()
                }
                className="inline-flex items-center justify-center gap-2.5 px-8 py-4 rounded-lg bg-[#D9B36C] hover:bg-[#E3C17B] active:scale-[0.98] text-[#0B1528] text-sm sm:text-base font-bold transition-all whitespace-nowrap cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span>{downloadLabel}</span>
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Quiet Midnight Blue Footer */}
      <footer className="bg-[#0B1528] text-[#8FA2C2] py-8 border-t border-white/[0.08]">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
          <div className="flex items-center gap-2 font-display font-bold text-[#F5F7FA]">
            <Package className="w-4 h-4 text-[#E3C17B]" />
            <span>Stora</span>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-6">
            <a href="#checkout-demo" className="hover:text-[#F5F7FA] transition-colors">
              {t.landing.navCheckout}
            </a>
            <a href="#units-demo" className="hover:text-[#F5F7FA] transition-colors">
              {t.landing.navUnits}
            </a>
            <a href="#earnings-demo" className="hover:text-[#F5F7FA] transition-colors">
              {t.landing.navEarnings}
            </a>
          </div>
          <span>{t.landing.footerStorage}</span>
        </div>
      </footer>
    </div>
  );
};

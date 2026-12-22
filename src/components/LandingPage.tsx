import React, {useEffect, useMemo, useRef, useState} from 'react';
import {
  AnimatePresence,
  motion,
  useScroll,
  useTransform,
} from 'framer-motion';
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  CheckCircle2,
  Download,
  HardDrive,
  Package,
  Search,
  Smartphone,
  TrendingUp,
  WifiOff,
} from 'lucide-react';
import {usePWAInstall} from '../hooks/usePWAInstall';
import {createSampleProducts, formatMoney, smartSearchProducts} from '../utils/format';
import {ProductImage} from './ProductImage';

interface LandingPageProps {
  onOpenApp: (tab?: 'storage' | 'checkout' | 'settings') => void;
  onOpenApkModal: () => void;
}

const EASE_OUT: [number, number, number, number] = [0.16, 1, 0.3, 1];

const MONTHLY_BARS = [
  {m: 'Jan', h: 28},
  {m: 'Feb', h: 42},
  {m: 'Mar', h: 36},
  {m: 'Apr', h: 58},
  {m: 'May', h: 52},
  {m: 'Jun', h: 74},
  {m: 'Jul', h: 66},
  {m: 'Aug', h: 82},
  {m: 'Sep', h: 70},
  {m: 'Oct', h: 90},
  {m: 'Nov', h: 78},
  {m: 'Dec', h: 96},
];

const HERO_DEMO_STEPS = [
  {query: 'mug', productId: 'prod_mug', qty: 3},
  {query: 'head', productId: 'prod_headphones', qty: 1},
  {query: 'bottle', productId: 'prod_bottle', qty: 2},
];

const MARQUEE_ITEMS = [
  'Product Photos',
  'Smart Search Checkout',
  'Unitless or Tracked',
  'Annual Earnings Chart',
  'Offline IndexedDB',
  'Decimal Units (kg, L, m)',
  'JSON Backups',
  'Single-Click Install',
];

export const LandingPage: React.FC<LandingPageProps> = ({
  onOpenApp,
  onOpenApkModal,
}) => {
  const {isInstallable, isInstalled, install} = usePWAInstall();
  const demoProducts = useMemo(() => createSampleProducts(), []);
  const [heroStep, setHeroStep] = useState(0);
  const [searchDemoQuery, setSearchDemoQuery] = useState('mug');
  const [searchDemoQty, setSearchDemoQty] = useState(2);
  const [unitDemoTracked, setUnitDemoTracked] = useState(true);
  const heroRef = useRef<HTMLElement>(null);

  const {scrollYProgress} = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const phoneY = useTransform(scrollYProgress, [0, 1], [0, -48]);
  const phoneRotate = useTransform(scrollYProgress, [0, 1], [0, -2.5]);
  const floatCardY = useTransform(scrollYProgress, [0, 1], [0, -76]);

  useEffect(() => {
    const id = window.setInterval(() => {
      setHeroStep((prev) => (prev + 1) % HERO_DEMO_STEPS.length);
    }, 3200);
    return () => window.clearInterval(id);
  }, []);

  const activeHeroDemo = HERO_DEMO_STEPS[heroStep];
  const activeHeroProduct =
    demoProducts.find((p) => p.id === activeHeroDemo.productId) ?? demoProducts[0];

  const demoMatches = useMemo(
    () => smartSearchProducts(demoProducts, searchDemoQuery || ' '),
    [demoProducts, searchDemoQuery]
  );
  const featuredDemoMatch = searchDemoQuery.trim() ? demoMatches[0] : demoProducts[1];

  const handleDownloadClick = async () => {
    if (isInstallable) {
      const accepted = await install();
      if (accepted) return;
    }
    onOpenApkModal();
  };

  const downloadButtonLabel = isInstalled
    ? 'Open Installed App'
    : isInstallable
      ? 'Install App (1-Click)'
      : 'Download APK / App';

  return (
    <div className="min-h-[100dvh] bg-canvas text-ink overflow-x-clip">
      {/* Top Bar (Strict 3-zone contract) */}
      <header className="sticky top-0 z-40 bg-canvas/85 backdrop-blur-md border-b border-line/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          <a
            href="#top"
            className="text-lg font-bold tracking-tight text-ink whitespace-nowrap shrink-0 flex items-center gap-2"
          >
            <span className="w-8 h-8 rounded-xl bg-ink text-white flex items-center justify-center">
              <Package className="w-4 h-4" />
            </span>
            <span>Stora</span>
          </a>

          <nav
            className="hidden md:flex items-center gap-7 text-sm font-medium text-muted"
            aria-label="Landing navigation"
          >
            <a href="#features" className="hover:text-ink transition-colors whitespace-nowrap shrink-0">
              Features
            </a>
            <a href="#workflow" className="hover:text-ink transition-colors whitespace-nowrap shrink-0">
              Workflow
            </a>
            <a href="#offline" className="hover:text-ink transition-colors whitespace-nowrap shrink-0">
              Offline
            </a>
            <a href="#download" className="hover:text-ink transition-colors whitespace-nowrap shrink-0">
              Download
            </a>
          </nav>

          <button
            type="button"
            onClick={() => onOpenApp('storage')}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-ink hover:bg-slate-800 active:scale-[0.98] text-white text-sm font-medium transition-all whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>Open App</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </header>

      {/* Hero Section */}
      <section
        id="top"
        ref={heroRef}
        className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-16 sm:pt-16 sm:pb-24 lg:pt-20 lg:pb-28"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 right-0 w-[520px] h-[520px] rounded-full bg-emerald-500/[0.08] blur-3xl"
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center relative">
          {/* Left Copy */}
          <div className="lg:col-span-6 space-y-6 sm:space-y-7 text-center lg:text-left">
            <motion.p
              initial={{opacity: 0, y: 12}}
              animate={{opacity: 1, y: 0}}
              transition={{duration: 0.45, ease: EASE_OUT}}
              className="text-xs sm:text-sm font-medium text-muted tracking-wide"
            >
              Offline inventory · Smart checkout · Mobile first
            </motion.p>

            <motion.h1
              initial={{opacity: 0, y: 20}}
              animate={{opacity: 1, y: 0}}
              transition={{duration: 0.6, delay: 0.06, ease: EASE_OUT}}
              className="font-bold tracking-[-0.03em] leading-[1.04] text-ink [text-wrap:balance]"
              style={{fontSize: 'clamp(2.5rem, 5vw, 4.25rem)'}}
            >
              Your shop, stored right on your phone.
            </motion.h1>

            <motion.p
              initial={{opacity: 0, y: 16}}
              animate={{opacity: 1, y: 0}}
              transition={{duration: 0.55, delay: 0.14, ease: EASE_OUT}}
              className="text-base sm:text-lg text-muted leading-relaxed max-w-xl mx-auto lg:mx-0"
            >
              Save product names, costs, and photos directly on your device. Ring up customers with instant search and track annual earnings without cloud logins or subscriptions.
            </motion.p>

            <motion.div
              initial={{opacity: 0, y: 16}}
              animate={{opacity: 1, y: 0}}
              transition={{duration: 0.5, delay: 0.22, ease: EASE_OUT}}
              className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center lg:justify-start gap-3 pt-1"
            >
              <button
                type="button"
                onClick={() => onOpenApp('storage')}
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl bg-ink hover:bg-slate-800 active:scale-[0.98] text-white text-sm sm:text-base font-semibold shadow-lg shadow-ink/10 transition-all whitespace-nowrap cursor-pointer"
              >
                <span>Use in Browser</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => (isInstalled ? onOpenApp('storage') : void handleDownloadClick())}
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 active:scale-[0.98] text-white text-sm sm:text-base font-semibold shadow-lg shadow-emerald-600/20 transition-all whitespace-nowrap cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span>{downloadButtonLabel}</span>
              </button>
            </motion.div>

            <motion.div
              initial={{opacity: 0}}
              animate={{opacity: 1}}
              transition={{duration: 0.5, delay: 0.34}}
              className="flex flex-wrap items-center justify-center lg:justify-start gap-x-3 gap-y-1 text-xs text-muted pt-1"
            >
              <span>No account required</span>
              <span aria-hidden="true">·</span>
              <span>Works 100% offline</span>
              <span aria-hidden="true">·</span>
              <span>Units or unitless</span>
            </motion.div>
          </div>

          {/* Right: Kinetic Phone Showcase */}
          <div className="lg:col-span-6 flex justify-center lg:justify-end relative">
            <motion.div
              style={{y: phoneY, rotate: phoneRotate}}
              initial={{opacity: 0, y: 28, scale: 0.96}}
              animate={{opacity: 1, y: 0, scale: 1}}
              transition={{duration: 0.7, delay: 0.12, ease: EASE_OUT}}
              className="relative w-full max-w-[320px] sm:max-w-[340px]"
            >
              {/* Phone Frame */}
              <div className="bg-ink rounded-[2.6rem] p-2.5 shadow-2xl shadow-slate-900/20 border border-slate-800">
                <div className="bg-canvas rounded-[2rem] overflow-hidden">
                  {/* Minimal App Chrome */}
                  <div className="bg-surface px-4 py-3 border-b border-line flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="w-6 h-6 rounded-lg bg-ink text-white flex items-center justify-center">
                        <Package className="w-3.5 h-3.5" />
                      </span>
                      <span className="text-sm font-semibold text-ink">Stora</span>
                    </div>
                    <span className="text-[11px] font-medium text-emerald-700">Checkout</span>
                  </div>

                  {/* Animated Smart Search Inside Mockup */}
                  <div className="p-3.5 space-y-3">
                    <div className="bg-surface border border-emerald-500/40 rounded-xl px-3 py-2.5 flex items-center gap-2 shadow-sm">
                      <Search className="w-4 h-4 text-emerald-600 shrink-0" />
                      <AnimatePresence mode="wait">
                        <motion.span
                          key={activeHeroDemo.query}
                          initial={{opacity: 0, y: 4}}
                          animate={{opacity: 1, y: 0}}
                          exit={{opacity: 0, y: -4}}
                          transition={{duration: 0.25}}
                          className="text-sm font-medium text-ink"
                        >
                          {activeHeroDemo.query}
                        </motion.span>
                      </AnimatePresence>
                      <motion.span
                        animate={{opacity: [1, 0, 1]}}
                        transition={{duration: 1, repeat: Infinity}}
                        className="w-0.5 h-4 bg-emerald-600 rounded-full"
                      />
                    </div>

                    {/* Matched Product Card Animation */}
                    <AnimatePresence mode="wait">
                      <motion.div
                        key={activeHeroProduct.id}
                        initial={{opacity: 0, y: 10, scale: 0.98}}
                        animate={{opacity: 1, y: 0, scale: 1}}
                        exit={{opacity: 0, y: -8, scale: 0.98}}
                        transition={{duration: 0.35, ease: EASE_OUT}}
                        className="bg-surface border border-line rounded-2xl p-3 flex items-center gap-3 shadow-sm"
                      >
                        <ProductImage
                          src={activeHeroProduct.photo}
                          alt={activeHeroProduct.name}
                          className="w-14 h-14 rounded-xl shrink-0"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-semibold text-ink truncate">
                            {activeHeroProduct.name}
                          </p>
                          <p className="text-sm font-bold text-emerald-700 tabular-nums mt-0.5">
                            {formatMoney(activeHeroProduct.cost, 'UZS')}
                          </p>
                          <p className="text-[11px] text-muted tabular-nums">
                            {activeHeroProduct.trackStock === false
                              ? 'Unitless · Always ready'
                              : `${activeHeroProduct.stock} ${activeHeroProduct.unit || 'pcs'} in stock`}
                          </p>
                        </div>
                      </motion.div>
                    </AnimatePresence>

                    {/* Mini Product Grid Preview */}
                    <div className="grid grid-cols-2 gap-2">
                      {demoProducts.slice(0, 2).map((p) => (
                        <div
                          key={p.id}
                          className="bg-surface border border-line rounded-xl overflow-hidden"
                        >
                          <ProductImage
                            src={p.photo}
                            alt={p.name}
                            className="w-full aspect-[4/3]"
                          />
                          <div className="p-2">
                            <p className="text-[10px] font-semibold text-ink truncate">{p.name}</p>
                            <p className="text-[11px] font-bold text-ink tabular-nums">
                              {formatMoney(p.cost, 'UZS')}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Floating Total Bar */}
                    <div className="bg-ink text-white rounded-xl px-3.5 py-2.5 flex items-center justify-between">
                      <span className="text-xs text-slate-300 tabular-nums">
                        {activeHeroDemo.qty}× selected
                      </span>
                      <motion.span
                        key={`${activeHeroProduct.id}-${activeHeroDemo.qty}`}
                        initial={{opacity: 0, scale: 0.94}}
                        animate={{opacity: 1, scale: 1}}
                        className="text-sm font-bold text-emerald-400 tabular-nums"
                      >
                        {formatMoney(activeHeroProduct.cost * activeHeroDemo.qty, 'UZS')}
                      </motion.span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Floating Companion Card: Sale Completed */}
              <motion.div
                style={{y: floatCardY}}
                animate={{y: [0, -6, 0]}}
                transition={{duration: 4.2, repeat: Infinity, ease: 'easeInOut'}}
                className="hidden sm:flex absolute -left-14 bottom-24 bg-surface border border-line rounded-2xl px-3.5 py-2.5 shadow-xl items-center gap-2.5"
              >
                <span className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0">
                  <CheckCircle2 className="w-4 h-4" />
                </span>
                <div>
                  <p className="text-xs font-semibold text-ink">Sale saved offline</p>
                  <p className="text-[11px] text-muted tabular-nums">IndexedDB · instant sync</p>
                </div>
              </motion.div>

              {/* Floating Companion Card: Annual Spark */}
              <motion.div
                animate={{y: [0, 5, 0]}}
                transition={{duration: 4.8, repeat: Infinity, ease: 'easeInOut', delay: 0.6}}
                className="hidden sm:block absolute -right-10 top-14 bg-surface border border-line rounded-2xl p-3 shadow-xl w-36"
              >
                <div className="flex items-center justify-between text-[10px] font-medium text-muted mb-2">
                  <span>Annual</span>
                  <TrendingUp className="w-3.5 h-3.5 text-emerald-600" />
                </div>
                <div className="flex items-end gap-1 h-9">
                  {[35, 55, 42, 70, 62, 88, 95].map((height, idx) => (
                    <motion.span
                      key={idx}
                      initial={{scaleY: 0}}
                      animate={{scaleY: 1}}
                      transition={{duration: 0.5, delay: 0.3 + idx * 0.06, ease: EASE_OUT}}
                      style={{height: `${height}%`, transformOrigin: 'bottom'}}
                      className={`flex-1 rounded-sm ${idx >= 5 ? 'bg-emerald-600' : 'bg-slate-200'}`}
                    />
                  ))}
                </div>
              </motion.div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Subtle Kinetic Ticker */}
      <div className="border-y border-line bg-surface py-3.5 overflow-hidden">
        <motion.div
          animate={{x: ['0%', '-50%']}}
          transition={{duration: 28, repeat: Infinity, ease: 'linear'}}
          className="flex items-center gap-10 whitespace-nowrap w-max"
        >
          {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, i) => (
            <span
              key={`${item}-${i}`}
              className="text-xs sm:text-sm font-medium text-muted tracking-tight flex items-center gap-10"
            >
              <span>{item}</span>
              <span aria-hidden="true" className="text-slate-300">
                /
              </span>
            </span>
          ))}
        </motion.div>
      </div>

      {/* Bento Capabilities Showcase */}
      <section id="features" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 space-y-10 sm:space-y-12">
        <motion.div
          initial={{opacity: 0, y: 18}}
          whileInView={{opacity: 1, y: 0}}
          viewport={{once: true, amount: 0.3}}
          transition={{duration: 0.55, ease: EASE_OUT}}
          className="max-w-2xl space-y-2.5"
        >
          <p className="text-xs font-semibold text-emerald-700">Built for real shops</p>
          <h2 className="text-2xl sm:text-4xl font-bold tracking-tight text-ink [text-wrap:balance]">
            Everything you need to count, sell, and review in seconds.
          </h2>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Card 01: Interactive Smart Search */}
          <motion.div
            initial={{opacity: 0, y: 22}}
            whileInView={{opacity: 1, y: 0}}
            viewport={{once: true, amount: 0.2}}
            transition={{duration: 0.55, ease: EASE_OUT}}
            className="lg:col-span-7 bg-surface border border-line rounded-3xl p-6 sm:p-8 flex flex-col justify-between gap-6"
          >
            <div className="space-y-1.5">
              <p className="text-xs font-medium text-muted">01. Smart Search Checkout</p>
              <h3 className="text-xl sm:text-2xl font-semibold text-ink tracking-tight">
                Type a product name. See the cost immediately.
              </h3>
              <p className="text-sm text-muted">
                Try it right here—type &ldquo;mug&rdquo;, &ldquo;head&rdquo;, &ldquo;bottle&rdquo;, or &ldquo;note&rdquo; and change quantity.
              </p>
            </div>

            <div className="bg-canvas rounded-2xl p-4 space-y-3 border border-line">
              <div className="relative">
                <Search className="w-4 h-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchDemoQuery}
                  onChange={(e) => setSearchDemoQuery(e.target.value)}
                  placeholder="Try typing mug, bottle, headphones..."
                  aria-label="Interactive smart search demo"
                  className="w-full pl-10 pr-4 py-2.5 bg-surface border border-line rounded-xl text-base sm:text-sm text-ink focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                />
              </div>

              {featuredDemoMatch ? (
                <div className="bg-surface border border-line rounded-xl p-3 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <ProductImage
                      src={featuredDemoMatch.photo}
                      alt={featuredDemoMatch.name}
                      className="w-12 h-12 rounded-lg shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-ink truncate">
                        {featuredDemoMatch.name}
                      </p>
                      <p className="text-xs font-bold text-emerald-700 tabular-nums">
                        {formatMoney(featuredDemoMatch.cost, 'UZS')}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <input
                      type="number"
                      min={1}
                      max={99}
                      value={searchDemoQty}
                      onChange={(e) => setSearchDemoQty(Math.max(1, parseInt(e.target.value, 10) || 1))}
                      aria-label="Demo customer quantity"
                      className="w-14 px-2 py-1.5 bg-canvas border border-line rounded-lg text-center text-sm font-semibold tabular-nums"
                    />
                    <span className="hidden sm:inline text-sm font-bold text-ink tabular-nums min-w-[100px] text-right">
                      {formatMoney(featuredDemoMatch.cost * searchDemoQty, 'UZS')}
                    </span>
                  </div>
                </div>
              ) : (
                <p className="text-xs text-muted py-3 text-center">No demo match for &ldquo;{searchDemoQuery}&rdquo;</p>
              )}
            </div>
          </motion.div>

          {/* Card 02: Interactive Unitless / Units Toggle */}
          <motion.div
            initial={{opacity: 0, y: 22}}
            whileInView={{opacity: 1, y: 0}}
            viewport={{once: true, amount: 0.2}}
            transition={{duration: 0.55, delay: 0.08, ease: EASE_OUT}}
            className="lg:col-span-5 bg-surface border border-line rounded-3xl p-6 sm:p-8 flex flex-col justify-between gap-6"
          >
            <div className="space-y-1.5">
              <p className="text-xs font-medium text-muted">02. Flexible Inventory</p>
              <h3 className="text-xl sm:text-2xl font-semibold text-ink tracking-tight">
                Track units, or skip them completely.
              </h3>
              <p className="text-sm text-muted">
                Toggle stock tracking per product. Use pcs, kg, L, box—or keep items unitless.
              </p>
            </div>

            <div className="bg-canvas rounded-2xl p-4 border border-line space-y-4">
              <div className="flex items-center justify-between gap-3">
                <span className="text-sm font-medium text-ink">Track stock & units</span>
                <button
                  type="button"
                  role="switch"
                  aria-checked={unitDemoTracked}
                  onClick={() => setUnitDemoTracked((v) => !v)}
                  className={`relative w-12 h-7 rounded-full transition-colors cursor-pointer ${
                    unitDemoTracked ? 'bg-emerald-600' : 'bg-slate-300'
                  }`}
                >
                  <motion.span
                    layout
                    transition={{type: 'spring', stiffness: 500, damping: 32}}
                    className={`block w-5 h-5 rounded-full bg-white shadow ${
                      unitDemoTracked ? 'ml-6' : 'ml-1'
                    }`}
                  />
                </button>
              </div>

              <div className="bg-surface border border-line rounded-xl p-3 flex items-center justify-between">
                <div className="flex items-center gap-3 min-w-0">
                  <ProductImage
                    src="/samples/bottle.jpg"
                    alt="Frosted Glass Bottle"
                    className="w-11 h-11 rounded-lg shrink-0"
                  />
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-ink truncate">Frosted Glass Bottle</p>
                    <AnimatePresence mode="wait">
                      <motion.p
                        key={unitDemoTracked ? 'tracked' : 'unitless'}
                        initial={{opacity: 0, y: 4}}
                        animate={{opacity: 1, y: 0}}
                        exit={{opacity: 0, y: -4}}
                        transition={{duration: 0.2}}
                        className={`text-xs font-medium tabular-nums ${
                          unitDemoTracked ? 'text-emerald-700' : 'text-muted'
                        }`}
                      >
                        {unitDemoTracked ? '18 pcs in stock' : 'Unitless · Always available'}
                      </motion.p>
                    </AnimatePresence>
                  </div>
                </div>
                <Check className="w-4 h-4 text-emerald-600 shrink-0" />
              </div>
            </div>
          </motion.div>

          {/* Card 03: Offline Phone Storage */}
          <motion.div
            id="offline"
            initial={{opacity: 0, y: 22}}
            whileInView={{opacity: 1, y: 0}}
            viewport={{once: true, amount: 0.2}}
            transition={{duration: 0.55, ease: EASE_OUT}}
            className="lg:col-span-5 bg-surface border border-line rounded-3xl p-6 sm:p-8 flex flex-col justify-between gap-6"
          >
            <div className="space-y-1.5">
              <p className="text-xs font-medium text-muted">03. On-Device Storage</p>
              <h3 className="text-xl sm:text-2xl font-semibold text-ink tracking-tight">
                Saved offline on your phone.
              </h3>
              <p className="text-sm text-muted">
                Photos are compressed automatically and stored in local IndexedDB so you keep working even without signal.
              </p>
            </div>

            <div className="bg-canvas rounded-2xl p-4 border border-line space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-ink flex items-center gap-1.5">
                  <HardDrive className="w-3.5 h-3.5 text-emerald-600" />
                  <span>IndexedDB Device Vault</span>
                </span>
                <span className="text-muted flex items-center gap-1">
                  <WifiOff className="w-3.5 h-3.5" />
                  <span>Offline ready</span>
                </span>
              </div>
              <div className="h-2.5 rounded-full bg-slate-200 overflow-hidden">
                <motion.div
                  initial={{scaleX: 0}}
                  whileInView={{scaleX: 0.24}}
                  viewport={{once: true, amount: 0.5}}
                  transition={{duration: 0.9, ease: EASE_OUT}}
                  style={{transformOrigin: 'left'}}
                  className="h-full w-full bg-emerald-600 rounded-full"
                />
              </div>
              <p className="text-[11px] text-muted">
                Export or restore a full JSON backup anytime from Settings.
              </p>
            </div>
          </motion.div>

          {/* Card 04: Annual Earnings Chart */}
          <motion.div
            initial={{opacity: 0, y: 22}}
            whileInView={{opacity: 1, y: 0}}
            viewport={{once: true, amount: 0.2}}
            transition={{duration: 0.55, delay: 0.08, ease: EASE_OUT}}
            className="lg:col-span-7 bg-surface border border-line rounded-3xl p-6 sm:p-8 flex flex-col justify-between gap-6"
          >
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
              <div className="space-y-1.5">
                <p className="text-xs font-medium text-muted">04. Annual Earnings</p>
                <h3 className="text-xl sm:text-2xl font-semibold text-ink tracking-tight">
                  Watch every sale add up across the year.
                </h3>
              </div>
              <p className="text-xs text-muted tabular-nums whitespace-nowrap">
                UZS · USD · EUR
              </p>
            </div>

            <div className="bg-canvas rounded-2xl p-4 sm:p-5 border border-line">
              <div className="grid grid-cols-12 items-end gap-1.5 sm:gap-2.5 h-36 sm:h-44">
                {MONTHLY_BARS.map((bar, idx) => (
                  <div key={bar.m} className="flex flex-col items-center justify-end h-full gap-1.5">
                    <motion.div
                      initial={{scaleY: 0}}
                      whileInView={{scaleY: 1}}
                      viewport={{once: true, amount: 0.4}}
                      transition={{duration: 0.55, delay: idx * 0.04, ease: EASE_OUT}}
                      style={{height: `${bar.h}%`, transformOrigin: 'bottom'}}
                      className={`w-full rounded-t-md ${
                        idx >= 9 ? 'bg-emerald-600' : 'bg-slate-300 hover:bg-emerald-500 transition-colors'
                      }`}
                    />
                    <span className="text-[9px] sm:text-[11px] text-muted">{bar.m}</span>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Editorial 3-Step Workflow */}
      <section id="workflow" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="border-t border-line pt-12 grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-10">
          {[
            {
              step: '01. Add products',
              body: 'Snap a photo with your phone camera, type the name and cost, and choose tracked units or leave it unitless.',
            },
            {
              step: '02. Smart checkout',
              body: 'Search any product name, enter how many the customer is buying, and complete the sale with an instant receipt.',
            },
            {
              step: '03. Track earnings',
              body: 'Review monthly revenue bars, completed orders, currency totals, and local phone storage inside Settings.',
            },
          ].map((item, idx) => (
            <motion.div
              key={item.step}
              initial={{opacity: 0, y: 16}}
              whileInView={{opacity: 1, y: 0}}
              viewport={{once: true, amount: 0.4}}
              transition={{duration: 0.45, delay: idx * 0.08, ease: EASE_OUT}}
              className="space-y-2"
            >
              <h3 className="text-base font-semibold text-ink">{item.step}</h3>
              <p className="text-sm text-muted leading-relaxed">{item.body}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Final Conversion Band */}
      <section id="download" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-20">
        <motion.div
          initial={{opacity: 0, y: 24}}
          whileInView={{opacity: 1, y: 0}}
          viewport={{once: true, amount: 0.3}}
          transition={{duration: 0.6, ease: EASE_OUT}}
          className="relative overflow-hidden bg-ink text-white rounded-3xl px-6 py-12 sm:px-12 sm:py-16 text-center"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 -top-32 -translate-x-1/2 w-[540px] h-[360px] rounded-full bg-emerald-500/20 blur-3xl"
          />

          <div className="relative max-w-2xl mx-auto space-y-6">
            <h2
              className="font-bold tracking-[-0.025em] leading-tight [text-wrap:balance]"
              style={{fontSize: 'clamp(1.875rem, 4vw, 3rem)'}}
            >
              Open Stora right now or install it on your phone.
            </h2>
            <p className="text-sm sm:text-base text-slate-300 max-w-lg mx-auto leading-relaxed">
              Use it directly in your browser with saved local storage, install in one click on Android/Chrome, or package a signed Android APK in minutes.
            </p>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => onOpenApp('storage')}
                className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-2xl bg-white hover:bg-slate-100 active:scale-[0.98] text-ink text-sm sm:text-base font-semibold transition-all whitespace-nowrap cursor-pointer"
              >
                <span>Open in Site</span>
                <ArrowUpRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => (isInstalled ? onOpenApp('storage') : void handleDownloadClick())}
                className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-2xl bg-emerald-500 hover:bg-emerald-400 active:scale-[0.98] text-ink text-sm sm:text-base font-semibold transition-all whitespace-nowrap cursor-pointer"
              >
                <Smartphone className="w-4 h-4" />
                <span>{downloadButtonLabel}</span>
              </button>
            </div>
          </div>
        </motion.div>
      </section>

      {/* Quiet Footer */}
      <footer className="border-t border-line py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-muted">
          <div className="flex items-center gap-2 font-semibold text-ink">
            <Package className="w-4 h-4" />
            <span>Stora</span>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-5">
            <a href="#features" className="hover:text-ink transition-colors">
              Features
            </a>
            <a href="#workflow" className="hover:text-ink transition-colors">
              Workflow
            </a>
            <a href="#download" className="hover:text-ink transition-colors">
              Download
            </a>
            <button
              type="button"
              onClick={() => onOpenApp('storage')}
              className="hover:text-ink transition-colors cursor-pointer"
            >
              Open App
            </button>
          </div>
          <span>Stored locally on your device</span>
        </div>
      </footer>
    </div>
  );
};

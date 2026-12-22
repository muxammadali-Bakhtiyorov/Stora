import React, {useState} from 'react';
import {Download, Smartphone, X} from 'lucide-react';
import {usePWAInstall} from '../hooks/usePWAInstall';
import type {Translations} from '../i18n/translations';

interface PWAInstallButtonProps {
  variant?: 'header' | 'card';
  t: Translations;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({variant = 'header', t}) => {
  const {isInstallable, isInstalled, isIOS, install} = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      await install();
      return;
    }
    setShowGuide(true);
  };

  if (variant === 'card') {
    return (
      <>
        <button
          type="button"
          onClick={handleClick}
          className="w-full flex items-center justify-between gap-3 px-4 py-3 rounded-xl bg-[#161618] hover:bg-slate-800 dark:bg-[#F2F5FA] dark:hover:bg-white dark:text-[#0B1528] text-white text-sm font-semibold transition-colors cursor-pointer"
        >
          <span className="flex items-center gap-2.5">
            <Smartphone className="w-4 h-4 shrink-0" />
            <span>{isInstallable ? t.modals.installCardNative : t.modals.installCardGuide}</span>
          </span>
          <Download className="w-4 h-4 shrink-0" />
        </button>

        {showGuide && <InstallGuideModal isIOS={isIOS} t={t} onClose={() => setShowGuide(false)} />}
      </>
    );
  }

  // In header: show native prompt button whenever installable or on iOS
  if (!isInstallable && !isIOS) {
    return null;
  }

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-line bg-surface hover:bg-canvas text-ink text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        aria-label={t.nav.install}
      >
        <Download className="w-4 h-4 shrink-0" />
        <span className="hidden sm:inline">{t.nav.install}</span>
      </button>

      {showGuide && <InstallGuideModal isIOS={isIOS} t={t} onClose={() => setShowGuide(false)} />}
    </>
  );
};

interface InstallGuideModalProps {
  isIOS: boolean;
  t: Translations;
  onClose: () => void;
}

const InstallGuideModal: React.FC<InstallGuideModalProps> = ({isIOS, t, onClose}) => (
  <div
    className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-950/55 backdrop-blur-sm"
    onClick={onClose}
  >
    <div
      className="bg-surface w-full sm:max-w-sm rounded-t-3xl sm:rounded-2xl shadow-2xl border border-line p-6 space-y-4 animate-in pb-safe"
      onClick={(e) => e.stopPropagation()}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="text-lg font-semibold text-ink">
            {isIOS ? t.modals.iosInstallTitle : t.modals.genInstallTitle}
          </h3>
          <p className="text-xs text-muted mt-0.5">
            {t.modals.iosInstallSub}
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="p-2 -mr-2 -mt-1 text-slate-400 hover:text-ink hover:bg-canvas rounded-lg transition-colors cursor-pointer"
          aria-label={t.modals.cancel}
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {isIOS ? (
        <ol className="space-y-3 text-sm text-ink">
          <li className="flex items-start gap-3">
            <span className="w-6 h-6 rounded-full bg-canvas text-ink text-xs font-semibold flex items-center justify-center shrink-0 mt-0.5">
              1
            </span>
            <span>{t.modals.iosStep1}</span>
          </li>
          <li className="flex items-start gap-3">
            <span className="w-6 h-6 rounded-full bg-canvas text-ink text-xs font-semibold flex items-center justify-center shrink-0 mt-0.5">
              2
            </span>
            <span>{t.modals.iosStep2}</span>
          </li>
          <li className="flex items-start gap-3">
            <span className="w-6 h-6 rounded-full bg-canvas text-ink text-xs font-semibold flex items-center justify-center shrink-0 mt-0.5">
              3
            </span>
            <span>{t.modals.iosStep3}</span>
          </li>
        </ol>
      ) : (
        <ol className="space-y-3 text-sm text-ink">
          <li className="flex items-start gap-3">
            <span className="w-6 h-6 rounded-full bg-canvas text-ink text-xs font-semibold flex items-center justify-center shrink-0 mt-0.5">
              1
            </span>
            <span>{t.modals.genStep1}</span>
          </li>
          <li className="flex items-start gap-3">
            <span className="w-6 h-6 rounded-full bg-canvas text-ink text-xs font-semibold flex items-center justify-center shrink-0 mt-0.5">
              2
            </span>
            <span>{t.modals.genStep2}</span>
          </li>
          <li className="flex items-start gap-3">
            <span className="w-6 h-6 rounded-full bg-canvas text-ink text-xs font-semibold flex items-center justify-center shrink-0 mt-0.5">
              3
            </span>
            <span>{t.modals.genStep3}</span>
          </li>
        </ol>
      )}

      <button
        type="button"
        onClick={onClose}
        className="w-full py-3 rounded-xl bg-[#161618] hover:bg-slate-800 dark:bg-[#F2F5FA] dark:hover:bg-white dark:text-[#0B1528] text-white text-sm font-semibold transition-colors cursor-pointer"
      >
        {t.modals.gotIt}
      </button>
    </div>
  </div>
);

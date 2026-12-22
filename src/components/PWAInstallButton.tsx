import React, {useState} from 'react';
import {Download, Share, Smartphone, X} from 'lucide-react';
import {usePWAInstall} from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  variant?: 'header' | 'card';
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({variant = 'header'}) => {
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
          className="w-full flex items-center justify-between gap-3 px-4 py-3 rounded-xl bg-ink hover:bg-slate-800 text-white text-sm font-medium transition-colors cursor-pointer"
        >
          <span className="flex items-center gap-2.5">
            <Smartphone className="w-4 h-4 shrink-0" />
            <span>{isInstallable ? 'Install Stora on this device' : 'How to install on phone'}</span>
          </span>
          <Download className="w-4 h-4 shrink-0" />
        </button>

        {showGuide && <InstallGuideModal isIOS={isIOS} onClose={() => setShowGuide(false)} />}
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
        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-line bg-white hover:bg-canvas text-ink text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        aria-label="Install Stora app"
      >
        <Download className="w-4 h-4 shrink-0" />
        <span className="hidden sm:inline">Install</span>
      </button>

      {showGuide && <InstallGuideModal isIOS={isIOS} onClose={() => setShowGuide(false)} />}
    </>
  );
};

interface InstallGuideModalProps {
  isIOS: boolean;
  onClose: () => void;
}

const InstallGuideModal: React.FC<InstallGuideModalProps> = ({isIOS, onClose}) => (
  <div
    className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-900/40 backdrop-blur-sm"
    onClick={onClose}
  >
    <div
      className="bg-white w-full sm:max-w-sm rounded-t-3xl sm:rounded-2xl shadow-2xl border border-line p-6 space-y-4 animate-in pb-safe"
      onClick={(e) => e.stopPropagation()}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="text-lg font-semibold text-ink">
            {isIOS ? 'Install on iPhone / iPad' : 'Install Stora App'}
          </h3>
          <p className="text-xs text-muted mt-0.5">
            Save Stora to your home screen for offline access.
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="p-2 -mr-2 -mt-1 text-slate-400 hover:text-ink hover:bg-canvas rounded-lg transition-colors"
          aria-label="Close install instructions"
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
            <span>
              Tap the <strong className="inline-flex items-center gap-1">Share <Share className="w-3.5 h-3.5 inline" /></strong> button in Safari&apos;s toolbar.
            </span>
          </li>
          <li className="flex items-start gap-3">
            <span className="w-6 h-6 rounded-full bg-canvas text-ink text-xs font-semibold flex items-center justify-center shrink-0 mt-0.5">
              2
            </span>
            <span>
              Scroll down and tap <strong>Add to Home Screen</strong>.
            </span>
          </li>
          <li className="flex items-start gap-3">
            <span className="w-6 h-6 rounded-full bg-canvas text-ink text-xs font-semibold flex items-center justify-center shrink-0 mt-0.5">
              3
            </span>
            <span>
              Tap <strong>Add</strong>. Your inventory stays saved directly on your phone.
            </span>
          </li>
        </ol>
      ) : (
        <ol className="space-y-3 text-sm text-ink">
          <li className="flex items-start gap-3">
            <span className="w-6 h-6 rounded-full bg-canvas text-ink text-xs font-semibold flex items-center justify-center shrink-0 mt-0.5">
              1
            </span>
            <span>
              Open this page in Chrome, Edge, or Safari on your phone or computer.
            </span>
          </li>
          <li className="flex items-start gap-3">
            <span className="w-6 h-6 rounded-full bg-canvas text-ink text-xs font-semibold flex items-center justify-center shrink-0 mt-0.5">
              2
            </span>
            <span>
              Tap the browser menu and select <strong>Install app</strong> or <strong>Add to Home Screen</strong>.
            </span>
          </li>
          <li className="flex items-start gap-3">
            <span className="w-6 h-6 rounded-full bg-canvas text-ink text-xs font-semibold flex items-center justify-center shrink-0 mt-0.5">
              3
            </span>
            <span>
              Stora opens standalone and keeps all product photos and sales on your device.
            </span>
          </li>
        </ol>
      )}

      <button
        type="button"
        onClick={onClose}
        className="w-full py-3 rounded-xl bg-ink hover:bg-slate-800 text-white text-sm font-semibold transition-colors cursor-pointer"
      >
        Got it
      </button>
    </div>
  </div>
);

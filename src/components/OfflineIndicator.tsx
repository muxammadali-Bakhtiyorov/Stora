import React from 'react';
import {WifiOff} from 'lucide-react';
import {useOnlineStatus} from '../hooks/useOnlineStatus';
import type {Translations} from '../i18n/translations';

interface OfflineIndicatorProps {
  t: Translations;
}

export const OfflineIndicator: React.FC<OfflineIndicatorProps> = ({t}) => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div className="fixed bottom-20 sm:bottom-5 left-4 z-40 flex items-center gap-2 rounded-xl bg-amber-600 px-3.5 py-2 text-xs font-medium text-white shadow-lg">
      <WifiOff className="w-3.5 h-3.5 shrink-0" />
      <span>{t.toasts.offlineBanner}</span>
    </div>
  );
};

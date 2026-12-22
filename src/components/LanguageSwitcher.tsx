import React from 'react';
import type {LanguageCode} from '../types';

interface LanguageSwitcherProps {
  language: LanguageCode;
  onChange: (lang: LanguageCode) => void;
  compact?: boolean;
  tone?: 'light' | 'dark';
}

const OPTIONS: Array<{code: LanguageCode; label: string}> = [
  {code: 'en', label: 'EN'},
  {code: 'ru', label: 'RU'},
  {code: 'uz', label: 'UZ'},
];

export const LanguageSwitcher: React.FC<LanguageSwitcherProps> = ({
  language,
  onChange,
  compact = false,
  tone = 'light',
}) => {
  const isDark = tone === 'dark';
  return (
    <div
      role="group"
      aria-label="Language"
      className={`inline-flex items-center rounded-lg p-0.5 shrink-0 border ${
        isDark
          ? 'bg-white/10 border-white/15'
          : 'bg-canvas border-line'
      } ${compact ? '' : 'w-full grid grid-cols-3'}`}
    >
      {OPTIONS.map((opt) => {
        const active = language === opt.code;
        return (
          <button
            key={opt.code}
            type="button"
            onClick={() => onChange(opt.code)}
            className={`rounded-md font-semibold transition-colors whitespace-nowrap cursor-pointer ${
              compact ? 'px-2.5 py-1 text-[11px]' : 'py-2 text-xs'
            } ${
              active
                ? isDark
                  ? 'bg-white text-[#0B1528] shadow-sm'
                  : 'bg-surface text-ink shadow-sm dark:bg-[#1B3159] dark:text-[#F2F5FA]'
                : isDark
                  ? 'text-[#A6B6CF] hover:text-white'
                  : 'text-muted hover:text-ink'
            }`}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
};

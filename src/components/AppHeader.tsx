import React from 'react';
import {Settings} from 'lucide-react';
import {Language} from '../types/game';
import {TranslationDict} from '../constants/i18n';
import {AppLogoMark} from './OinkArt';

interface AppHeaderProps {
  language: Language;
  t: TranslationDict;
  onLogoClick: () => void;
  onToggleLanguage: () => void;
  onOpenSettings: () => void;
}

/**
 * Minimalist Top Bar strictly per user specification:
 * ONLY Logo (triggers Exit modal), Language Switch button, and Settings button.
 */
export const AppHeader: React.FC<AppHeaderProps> = ({
  language,
  t,
  onLogoClick,
  onToggleLanguage,
  onOpenSettings,
}) => {
  return (
    <header className="pt-safe shrink-0 z-30 border-b border-black/10 bg-[#FAFAFC]/95 dark:border-white/10 dark:bg-[#101014]/95 backdrop-blur-md theme-surface">
      <div className="mx-auto flex h-13 max-w-5xl items-center justify-between gap-4 px-4">
        {/* Zone 1: Logo button -> Exit confirmation modal */}
        <button
          type="button"
          onClick={onLogoClick}
          className="flex min-h-[44px] items-center gap-2.5 rounded-xl pr-2 text-left transition-transform active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E6007E]"
          aria-label={t.exitModalTitle}
        >
          <AppLogoMark size={34} className="shrink-0" />
          <span className="font-display text-sm font-bold tracking-tight text-[#141418] dark:text-[#F5F5F7] whitespace-nowrap shrink-0">
            {t.appName}
          </span>
        </button>

        {/* Zone 2: Language switch + Settings ONLY */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onToggleLanguage}
            className="flex h-10 min-w-[44px] items-center justify-center rounded-xl border-2 border-[#141418]/15 bg-white px-3 text-xs font-extrabold tracking-wide text-[#141418] transition-colors hover:border-[#141418]/40 active:scale-95 dark:border-white/15 dark:bg-[#1C1C24] dark:text-[#F5F5F7] dark:hover:border-white/35 whitespace-nowrap shrink-0"
            aria-label="Switch language"
          >
            {language === 'ru' ? 'RU' : 'EN'}
          </button>

          <button
            type="button"
            onClick={onOpenSettings}
            className="flex h-10 w-10 min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border-2 border-[#141418]/15 bg-white text-[#141418] transition-colors hover:border-[#141418]/40 active:scale-95 dark:border-white/15 dark:bg-[#1C1C24] dark:text-[#F5F5F7] dark:hover:border-white/35 shrink-0"
            aria-label={t.settingsTitle}
          >
            <Settings className="h-5 w-5" />
          </button>
        </div>
      </div>
    </header>
  );
};

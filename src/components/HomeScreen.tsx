import React from 'react';
import {Download, Play, RotateCcw, Trash2} from 'lucide-react';
import {GameState} from '../types/game';
import {TranslationDict} from '../constants/i18n';
import {AppLogoMark, CharacterAvatar} from './OinkArt';

interface HomeScreenProps {
  t: TranslationDict;
  savedGame: GameState | null;
  isInstallable: boolean;
  isInstalled: boolean;
  isIOS: boolean;
  onStartNew: () => void;
  onContinue: () => void;
  onRequestDeleteSaved: () => void;
  onInstallApp: () => void;
  onOpenIOSGuide: () => void;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({
  t,
  savedGame,
  isInstallable,
  isInstalled,
  isIOS,
  onStartNew,
  onContinue,
  onRequestDeleteSaved,
  onInstallApp,
  onOpenIOSGuide,
}) => {
  const savedRoundNum = savedGame?.round?.roundNumber ?? 1;
  const savedPlayersCount = savedGame?.players.length ?? 0;

  return (
    <div className="animate-screen-up flex h-full w-full flex-col justify-between px-4 py-4 pb-safe md:mx-auto md:max-w-4xl md:py-8">
      {/* Desktop 2-column balanced hero, Mobile single-screen zero-scroll stack */}
      <div className="flex flex-1 flex-col items-center justify-center gap-6 md:grid md:grid-cols-2 md:gap-10">
        {/* Iconic Oink Games Cover Art Banner */}
        <div className="oink-card relative w-full max-w-sm overflow-hidden rounded-3xl border-2 border-[#141418] bg-[#E6007E] text-white md:max-w-none dark:border-white/25">
          {/* Signature Electric Yellow Band from Page 1 */}
          <div className="absolute inset-x-0 top-1/2 h-11 -translate-y-1/2 bg-[#FFE600]" />

          <div className="relative z-10 flex flex-col items-center px-6 py-7 text-center sm:py-9">
            <div className="animate-float-gentle">
              <AppLogoMark size={86} />
            </div>

            <div className="mt-5 rounded-2xl border-2 border-[#141418] bg-[#FFE600] px-4 py-1.5 text-[#141418] shadow-[0_3px_0_#141418]">
              <h1 className="font-display text-lg font-extrabold tracking-tight sm:text-xl text-balance">
                {t.appName}
              </h1>
            </div>

            <p className="mt-2.5 font-display text-sm font-bold tracking-wide text-white drop-shadow-[0_1px_0_rgba(20,20,24,0.45)]">
              {t.appSubtitle}
            </p>

            {/* Minimalist Trio from the Rulebook */}
            <div className="mt-4 flex items-end justify-center gap-3">
              <CharacterAvatar role="artist" size={42} />
              <CharacterAvatar role="fake" size={50} mood="smirk" />
              <CharacterAvatar role="qm" size={42} />
            </div>
          </div>
        </div>

        {/* Action Zone */}
        <div className="flex w-full max-w-sm flex-col gap-3 md:max-w-none">
          <div className="hidden md:block mb-2">
            <p className="text-sm font-semibold text-[#5E5E70] dark:text-[#A4A4B5]">
              {t.appCompanion}
            </p>
          </div>

          {/* Continue Saved Match Card + Convenient Delete Button */}
          {savedGame && (
            <div className="oink-card flex items-stretch gap-2 rounded-2xl border-2 border-[#141418] bg-white p-2 dark:border-white/20 dark:bg-[#1B1B24]">
              <button
                type="button"
                onClick={onContinue}
                className="flex flex-1 min-h-[54px] items-center gap-3 rounded-xl px-3 py-2 text-left transition-colors hover:bg-black/5 active:scale-[0.99] dark:hover:bg-white/5"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#00AEEF] text-white border-2 border-[#141418]">
                  <RotateCcw className="h-5 w-5" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="font-display text-sm font-bold text-[#141418] dark:text-white truncate">
                    {t.continueGame}
                  </div>
                  <div className="mt-0.5 text-xs font-medium text-[#5E5E70] dark:text-[#A4A4B5] tabular-nums">
                    {t.savedGameMeta(savedRoundNum, savedPlayersCount)}
                  </div>
                </div>
              </button>

              <button
                type="button"
                onClick={onRequestDeleteSaved}
                className="flex min-h-[54px] min-w-[48px] items-center justify-center rounded-xl border border-transparent text-[#B91C4A] transition-colors hover:bg-[#E6007E]/10 active:scale-95 dark:text-[#FF5C93]"
                aria-label={t.deleteSavedGame}
                title={t.deleteSavedGame}
              >
                <Trash2 className="h-5 w-5" />
              </button>
            </div>
          )}

          {/* Primary CTA: Start New Game */}
          <button
            type="button"
            onClick={onStartNew}
            className="oink-btn-shadow flex w-full min-h-[58px] items-center justify-center gap-2.5 rounded-2xl border-2 border-[#141418] bg-[#E6007E] px-6 py-3.5 font-display text-base font-bold text-white hover:bg-[#D10072] dark:border-white/25"
          >
            <Play className="h-5 w-5 fill-current shrink-0" />
            <span className="whitespace-nowrap">{t.startNewGame}</span>
          </button>

          {/* In-App Offline PWA Install Button (hidden when already installed) */}
          {!isInstalled && (isInstallable || isIOS) && (
            <button
              type="button"
              onClick={isInstallable ? onInstallApp : onOpenIOSGuide}
              className="flex w-full min-h-[46px] items-center justify-center gap-2 rounded-2xl border-2 border-[#141418]/15 bg-white px-4 py-2.5 text-sm font-bold text-[#141418] transition-colors hover:border-[#141418]/40 active:scale-[0.98] dark:border-white/15 dark:bg-[#1B1B24] dark:text-[#F5F5F7]"
            >
              <Download className="h-4 w-4 text-[#E6007E] shrink-0" />
              <span className="whitespace-nowrap">{t.installApp}</span>
            </button>
          )}
        </div>
      </div>

      {/* Subtle footer note on mobile */}
      <p className="mt-2 text-center text-xs font-medium text-[#707082] dark:text-[#8A8A9C] md:hidden">
        {t.appCompanion}
      </p>
    </div>
  );
};

import React, {useState} from 'react';
import {ArrowRight, Check, X as XIcon} from 'lucide-react';
import {MatchPlayer} from '../types/game';
import {TranslationDict} from '../constants/i18n';
import {HoldRevealButton} from './HoldRevealButton';
import {CharacterAvatar} from './OinkArt';

interface RevealFakeScreenProps {
  t: TranslationDict;
  fakeArtist: MatchPlayer;
  fakeCaught: boolean;
  category: string;
  secretWord: string;
  onHoldStart: () => void;
  onResolveGuess: (guessedCorrectly: boolean) => void;
  onContinueEscaped: () => void;
}

export const RevealFakeScreen: React.FC<RevealFakeScreenProps> = ({
  t,
  fakeArtist,
  fakeCaught,
  category,
  secretWord,
  onHoldStart,
  onResolveGuess,
  onContinueEscaped,
}) => {
  const [peekWord, setPeekWord] = useState(false);

  return (
    <div className="animate-screen-enter flex h-full w-full flex-col justify-between px-4 pt-3 pb-safe md:mx-auto md:max-w-xl">
      <div className="shrink-0 text-center">
        <p className="text-xs font-bold text-[#606072] dark:text-[#A4A4B5]">
          {t.revealFakeTitle}
        </p>
      </div>

      {/* Main Dramatic Reveal Card */}
      <div className="my-2 flex flex-1 flex-col items-center justify-center gap-4">
        <div
          className={`oink-card flex w-full max-w-sm flex-col items-center rounded-3xl border-2 border-[#141418] px-6 py-6 text-center dark:border-white/25 ${
            fakeCaught
              ? 'bg-[#00AEEF] text-white'
              : 'bg-[#E6007E] text-white'
          }`}
        >
          <CharacterAvatar
            role="fake"
            size={80}
            mood={fakeCaught ? 'surprised' : 'smirk'}
          />

          <div className="mt-3 rounded-xl border-2 border-[#141418] bg-[#FFE600] px-3.5 py-1 font-display text-xs font-extrabold text-[#141418]">
            {fakeCaught ? t.fakeCaughtBadge : t.fakeEscapedBadge}
          </div>

          <h1 className="mt-3 font-display text-2xl font-extrabold tracking-tight text-balance">
            {fakeArtist.name}
          </h1>

          <p className="mt-2 max-w-[280px] text-xs font-medium leading-relaxed text-white/95">
            {fakeCaught ? t.fakeCaughtDesc : t.fakeEscapedDesc}
          </p>
        </div>

        {/* When caught, allow QM / table to hold-to-peek the secret word safely */}
        {fakeCaught && (
          <div className="w-full max-w-sm space-y-2">
            <div className="rounded-2xl border border-black/10 bg-white px-4 py-3 text-center dark:border-white/12 dark:bg-[#1B1B24]">
              <div className="text-[11px] font-bold text-[#666678] dark:text-[#9898AA]">
                {t.categoryShort}: {category}
              </div>
              <div className="mt-1 font-display text-lg font-extrabold text-[#E6007E]">
                {peekWord ? secretWord : '• • • • • •'}
              </div>
            </div>

            <HoldRevealButton
              idleLabel={t.holdToReveal}
              holdingLabel={t.keepHolding}
              revealedLabel={t.releaseToHide}
              holdDurationMs={450}
              onHoldStart={onHoldStart}
              onRevealStateChange={setPeekWord}
              className="min-h-[48px] text-xs"
            />
          </div>
        )}
      </div>

      {/* Bottom Resolution Controls */}
      <div className="shrink-0 pt-2">
        {fakeCaught ? (
          <div className="space-y-2">
            <p className="text-center text-xs font-extrabold text-[#444454] dark:text-[#CFCFDA]">
              {t.guessPrompt}
            </p>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => onResolveGuess(false)}
                className="oink-btn-shadow flex min-h-[54px] items-center justify-center gap-1.5 rounded-2xl border-2 border-[#141418] bg-[#00AEEF] px-3 py-3 text-xs font-extrabold text-white"
              >
                <XIcon className="h-4 w-4 stroke-[2.75] shrink-0" />
                <span className="leading-tight">{t.guessedNoBtn}</span>
              </button>

              <button
                type="button"
                onClick={() => onResolveGuess(true)}
                className="oink-btn-shadow flex min-h-[54px] items-center justify-center gap-1.5 rounded-2xl border-2 border-[#141418] bg-[#E6007E] px-3 py-3 text-xs font-extrabold text-white"
              >
                <Check className="h-4 w-4 stroke-[2.75] shrink-0" />
                <span className="leading-tight">{t.guessedYesBtn}</span>
              </button>
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={onContinueEscaped}
            className="oink-btn-shadow flex w-full min-h-[54px] items-center justify-center gap-2 rounded-2xl border-2 border-[#141418] bg-[#E6007E] px-6 py-3 font-display text-sm font-bold text-white dark:border-white/25"
          >
            <span>{t.toRoundSummary}</span>
            <ArrowRight className="h-5 w-5 shrink-0" />
          </button>
        )}
      </div>
    </div>
  );
};

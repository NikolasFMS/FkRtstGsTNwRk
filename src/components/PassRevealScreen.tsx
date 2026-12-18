import React from 'react';
import {ArrowRight, EyeOff, Lock} from 'lucide-react';
import {MatchPlayer} from '../types/game';
import {TranslationDict} from '../constants/i18n';
import {getMarkerById} from '../constants/markers';
import {HoldRevealButton} from './HoldRevealButton';
import {CharacterAvatar, MarkerIcon} from './OinkArt';

interface PassRevealScreenProps {
  t: TranslationDict;
  player: MatchPlayer;
  isFakeArtist: boolean;
  category: string;
  secretWord: string;
  currentIndex: number;
  totalArtists: number;
  isOpened: boolean;
  onHoldStart: () => void;
  onOpenCard: () => void;
  onNextPlayer: () => void;
}

/**
 * Split two-step Word Reveal flow:
 * Step A (isOpened = false): Sealed pass-phone screen with ONLY the Hold-to-Open button.
 * Step B (isOpened = true): Dedicated opened secret word/role page with ONLY the Hide & Next button.
 */
export const PassRevealScreen: React.FC<PassRevealScreenProps> = ({
  t,
  player,
  isFakeArtist,
  category,
  secretWord,
  currentIndex,
  totalArtists,
  isOpened,
  onHoldStart,
  onOpenCard,
  onNextPlayer,
}) => {
  const marker = getMarkerById(player.colorId);
  const isLast = currentIndex === totalArtists - 1;

  // STEP B: Dedicated Opened Secret Word Screen
  if (isOpened) {
    return (
      <div
        key={`${player.id}_opened`}
        className="animate-screen-up flex h-full w-full flex-col justify-between px-4 pt-3 pb-safe md:mx-auto md:max-w-xl"
      >
        {/* Top bar info */}
        <div className="shrink-0 flex items-center justify-between gap-2 text-xs font-bold text-[#606072] dark:text-[#A4A4B5]">
          <span className="truncate font-extrabold text-[#141418] dark:text-white">
            {player.name}
          </span>
          <span className="shrink-0 tabular-nums">
            {t.playerProgress(currentIndex + 1, totalArtists)}
          </span>
        </div>

        {/* Full-focus revealed secret card */}
        <div className="my-3 flex flex-1 flex-col items-center justify-center">
          <div
            className={`oink-card flex w-full max-w-sm flex-col items-center justify-center rounded-3xl border-2 border-[#141418] px-6 py-8 text-center text-white dark:border-white/25 ${
              isFakeArtist ? 'bg-[#00AEEF]' : 'bg-[#E6007E]'
            }`}
          >
            {isFakeArtist ? (
              <>
                <div className="flex items-center gap-3">
                  <CharacterAvatar role="fake" size={74} mood="smirk" />
                  <span className="font-display text-7xl font-extrabold leading-none text-[#FFE600] drop-shadow-[0_3px_0_#141418]">
                    X
                  </span>
                </div>

                <h1 className="mt-4 font-display text-xl font-extrabold tracking-tight text-balance">
                  {t.yourRoleFake}
                </h1>

                <p className="mt-2 text-xs font-bold text-white/90">
                  {t.categoryShort}: {category}
                </p>

                <p className="mt-3 max-w-[270px] text-xs font-medium leading-relaxed text-white/95">
                  {t.fakeHintText}
                </p>
              </>
            ) : (
              <>
                <CharacterAvatar role="artist" size={68} />

                <p className="mt-3 text-xs font-bold text-white/90">
                  {t.yourRoleArtist} · {t.categoryShort}: {category}
                </p>

                <div className="mt-3.5 w-full rounded-2xl border-2 border-[#141418] bg-[#FFE600] px-5 py-3.5 text-[#141418] shadow-[0_4px_0_#141418]">
                  <div className="text-[11px] font-extrabold uppercase tracking-wide text-[#141418]/65">
                    {t.secretWordLabel}
                  </div>
                  <h1 className="mt-0.5 font-display text-2xl font-extrabold tracking-tight break-words text-balance">
                    {secretWord}
                  </h1>
                </div>

                <p className="mt-4 max-w-[275px] text-xs font-medium leading-relaxed text-white/95">
                  {t.artistHintText}
                </p>
              </>
            )}
          </div>
        </div>

        {/* Single clear Next button to immediately hide and pass */}
        <div className="shrink-0 pt-2">
          <button
            type="button"
            onClick={onNextPlayer}
            className="oink-btn-shadow flex w-full min-h-[56px] items-center justify-center gap-2.5 rounded-2xl border-2 border-[#141418] bg-[#141418] px-5 py-3 font-display text-sm font-bold text-white dark:border-white/25 dark:bg-white dark:text-[#141418]"
          >
            <EyeOff className="h-4 w-4 shrink-0" />
            <span>{isLast ? t.lastCardReady : t.cardSeenReady}</span>
            <ArrowRight className="h-4 w-4 shrink-0" />
          </button>
        </div>
      </div>
    );
  }

  // STEP A: Sealed Pass-Phone Screen with Hold-to-Open Button ONLY
  return (
    <div
      key={`${player.id}_sealed`}
      className="animate-screen-enter flex h-full w-full flex-col justify-between px-4 pt-3 pb-safe md:mx-auto md:max-w-xl"
    >
      <div className="shrink-0 flex items-center justify-between gap-2 text-xs font-bold text-[#606072] dark:text-[#A4A4B5]">
        <span className="tabular-nums">
          {t.playerProgress(currentIndex + 1, totalArtists)}
        </span>
        <span className="truncate">
          {t.categoryShort}:{' '}
          <strong className="text-[#141418] dark:text-white">{category}</strong>
        </span>
      </div>

      <div className="my-3 flex flex-1 flex-col items-center justify-center">
        <div className="mb-2 flex items-center gap-2">
          <MarkerIcon colorHex={marker.hex} size={26} />
          <span className="text-xs font-bold text-[#666678] dark:text-[#A4A4B5]">
            {t.passPhoneTo}
          </span>
        </div>

        <h1 className="mb-5 font-display text-2xl font-extrabold tracking-tight text-center text-balance">
          {player.name}
        </h1>

        <div className="oink-card flex w-full max-w-sm flex-col items-center justify-center rounded-3xl border-2 border-[#141418] bg-white px-6 py-8 text-center dark:border-white/25 dark:bg-[#1B1B24]">
          <span
            style={{backgroundColor: marker.hex}}
            className="flex h-20 w-20 items-center justify-center rounded-3xl border-2 border-[#141418] text-white shadow-[0_4px_0_#141418]"
          >
            <Lock className="h-9 w-9" />
          </span>

          <p className="mt-5 font-display text-sm font-bold text-[#141418] dark:text-white">
            {t.makeSurePrivate}
          </p>
          <p className="mt-1.5 text-xs text-[#666678] dark:text-[#A4A4B5]">
            {t.categoryShort}: {category}
          </p>
        </div>
      </div>

      {/* Hold button opens the dedicated word page */}
      <div className="shrink-0 pt-2">
        <HoldRevealButton
          idleLabel={t.holdToOpenCard}
          holdingLabel={t.keepHolding}
          revealedLabel={t.cardOpenedLabel}
          holdDurationMs={550}
          onHoldStart={onHoldStart}
          onRevealStateChange={() => {}}
          onRevealedOnce={onOpenCard}
        />
      </div>
    </div>
  );
};

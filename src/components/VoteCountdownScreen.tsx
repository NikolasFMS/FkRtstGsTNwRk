import React, {useEffect, useState} from 'react';
import {ArrowRight, Image, Play, RotateCcw, X} from 'lucide-react';
import {DrawMode, DrawingStroke} from '../types/game';
import {TranslationDict} from '../constants/i18n';
import {DrawingCanvas} from './DrawingCanvas';
import {CharacterAvatar} from './OinkArt';

interface VoteCountdownScreenProps {
  t: TranslationDict;
  drawMode: DrawMode;
  category: string;
  strokes: DrawingStroke[];
  onCountdownTick: (final: boolean) => void;
  onProceedToTally: () => void;
}

/**
 * Dedicated Stage 1 of Voting: Synchronized "3, 2, 1... POINT!" countdown screen
 * separated cleanly from the Vote Tally screen.
 */
export const VoteCountdownScreen: React.FC<VoteCountdownScreenProps> = ({
  t,
  drawMode,
  category,
  strokes,
  onCountdownTick,
  onProceedToTally,
}) => {
  // null = idle ready state, 3/2/1 = counting down, 0 = POINT NOW!
  const [step, setStep] = useState<number | null>(null);
  const [hasCompletedOnce, setHasCompletedOnce] = useState(false);
  const [showCanvasPreview, setShowCanvasPreview] = useState(false);

  const isCounting = step !== null && step > 0;
  const isPointNow = step === 0;

  useEffect(() => {
    if (step === null || step === 0) return;

    const id = window.setTimeout(() => {
      const next = step - 1;
      onCountdownTick(next === 0);
      setStep(next);
      if (next === 0) {
        setHasCompletedOnce(true);
      }
    }, 900);

    return () => window.clearTimeout(id);
  }, [step, onCountdownTick]);

  const handleStartCountdown = () => {
    onCountdownTick(false);
    setStep(3);
  };

  return (
    <div className="animate-screen-enter flex h-full w-full flex-col justify-between px-4 pt-3 pb-safe md:mx-auto md:max-w-xl">
      {/* Top row */}
      <div className="shrink-0 flex items-center justify-between gap-2">
        <div className="min-w-0">
          <h1 className="font-display text-xl font-extrabold tracking-tight">
            {t.voteCountdownTitle}
          </h1>
          <p className="mt-0.5 text-xs font-bold text-[#E6007E] truncate">
            {t.categoryShort}: {category}
          </p>
        </div>

        {drawMode === 'phone' && strokes.length > 0 && (
          <button
            type="button"
            onClick={() => setShowCanvasPreview(true)}
            className="flex min-h-[40px] items-center gap-1.5 rounded-xl border-2 border-[#141418]/18 bg-white px-3 py-1.5 text-xs font-bold text-[#141418] transition-colors hover:border-[#E6007E] dark:border-white/18 dark:bg-[#1B1B24] dark:text-white whitespace-nowrap shrink-0"
          >
            <Image className="h-4 w-4 text-[#E6007E]" />
            <span>{t.viewCanvasBtn}</span>
          </button>
        )}
      </div>

      {/* Central Interactive Countdown Stage */}
      <div className="my-3 flex flex-1 flex-col items-center justify-center">
        <div
          className={`oink-card flex w-full max-w-sm flex-col items-center justify-center rounded-3xl border-2 border-[#141418] px-6 py-8 text-center transition-colors duration-200 dark:border-white/25 ${
            isPointNow
              ? 'bg-[#E6007E] text-white'
              : isCounting
              ? 'bg-[#FFE600] text-[#141418]'
              : 'bg-white text-[#141418] dark:bg-[#1B1B24] dark:text-[#F5F5F7]'
          }`}
        >
          {step === null ? (
            <>
              <div className="flex items-end justify-center gap-3">
                <CharacterAvatar role="artist" size={50} />
                <CharacterAvatar role="qm" size={62} />
                <CharacterAvatar role="fake" size={50} mood="smirk" />
              </div>

              <p className="mt-5 max-w-[270px] text-sm font-semibold leading-relaxed text-[#383846] dark:text-[#CFCFDA]">
                {t.voteCountdownSub}
              </p>

              <p className="mt-3 text-xs font-bold text-[#707082] dark:text-[#9898AA]">
                {t.voteCountdownReady}
              </p>
            </>
          ) : (
            <div
              key={step}
              className="animate-countdown-punch flex min-h-[168px] flex-col items-center justify-center"
            >
              {isPointNow ? (
                <div className="rounded-2xl border-4 border-[#141418] bg-[#FFE600] px-6 py-4 text-[#141418] shadow-[0_6px_0_#141418]">
                  <span className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight">
                    {t.pointNow}
                  </span>
                </div>
              ) : (
                <span className="font-display text-8xl font-extrabold leading-none tabular-nums">
                  {step}
                </span>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Bottom Controls */}
      <div className="shrink-0 space-y-2.5 pt-2">
        {!hasCompletedOnce ? (
          <>
            <button
              type="button"
              disabled={isCounting}
              onClick={handleStartCountdown}
              className="oink-btn-shadow flex w-full min-h-[56px] items-center justify-center gap-2.5 rounded-2xl border-2 border-[#141418] bg-[#FFE600] px-6 py-3 font-display text-sm font-extrabold text-[#141418] disabled:opacity-60"
            >
              <Play className="h-5 w-5 fill-current shrink-0" />
              <span>{t.startCountdownBtn}</span>
            </button>

            <button
              type="button"
              disabled={isCounting}
              onClick={onProceedToTally}
              className="flex w-full min-h-[42px] items-center justify-center gap-1.5 rounded-xl text-xs font-bold text-[#666678] transition-colors hover:text-[#E6007E] disabled:opacity-40 dark:text-[#9898AA] dark:hover:text-[#FF55AD]"
            >
              <span>{t.skipCountdownBtn}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </>
        ) : (
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={isCounting}
              onClick={handleStartCountdown}
              className="flex min-h-[54px] items-center justify-center gap-1.5 rounded-2xl border-2 border-[#141418]/20 bg-white px-4 text-xs font-extrabold text-[#141418] transition-transform active:scale-95 disabled:opacity-40 dark:border-white/20 dark:bg-[#1B1B24] dark:text-white whitespace-nowrap shrink-0"
              aria-label={t.voteCountdownAgain}
            >
              <RotateCcw className="h-4 w-4 shrink-0" />
              <span>3, 2, 1</span>
            </button>

            <button
              type="button"
              disabled={isCounting}
              onClick={onProceedToTally}
              className="oink-btn-shadow flex flex-1 min-h-[54px] items-center justify-center gap-2 rounded-2xl border-2 border-[#141418] bg-[#E6007E] px-5 py-3 font-display text-sm font-bold text-white disabled:opacity-50 dark:border-white/25 whitespace-nowrap"
            >
              <span>{t.toVoteTallyBtn}</span>
              <ArrowRight className="h-5 w-5 shrink-0" />
            </button>
          </div>
        )}
      </div>

      {/* Optional Artwork Preview Modal (Phone Mode) */}
      {showCanvasPreview && (
        <div
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/75 p-4 backdrop-blur-xs"
          onClick={() => setShowCanvasPreview(false)}
        >
          <div
            className="animate-modal-pop flex h-[70dvh] w-full max-w-lg flex-col gap-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between text-white">
              <span className="font-display text-sm font-bold">{category}</span>
              <button
                type="button"
                onClick={() => setShowCanvasPreview(false)}
                className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <DrawingCanvas
              strokes={strokes}
              pendingStroke={null}
              canDraw={false}
              activeColorHex="#141418"
              title={category}
              className="min-h-0 flex-1"
            />
          </div>
        </div>
      )}
    </div>
  );
};

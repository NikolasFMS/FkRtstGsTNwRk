import React, {useEffect, useState} from 'react';
import {ArrowRight, Clock, Eye, Undo2, X} from 'lucide-react';
import {
  DrawMode,
  DrawingStroke,
  Language,
  MatchPlayer,
  RoleMode,
  StrokePoint,
} from '../types/game';
import {TranslationDict} from '../constants/i18n';
import {getMarkerById} from '../constants/markers';
import {DrawingCanvas} from './DrawingCanvas';
import {HoldRevealButton} from './HoldRevealButton';
import {MarkerIcon} from './OinkArt';

interface DrawingScreenProps {
  t: TranslationDict;
  language: Language;
  drawMode: DrawMode;
  roleMode: RoleMode;
  strokeInkLimit: boolean;
  category: string;
  secretWord: string;
  fakeArtistName: string;
  drawOrderPlayers: MatchPlayer[];
  currentDrawRound: number;
  totalDrawRounds: number;
  currentTurnIndex: number;
  turnTimerSec: number;
  strokes: DrawingStroke[];
  onTimerWarn: () => void;
  onHoldStart: () => void;
  onCompleteTurn: (newStroke?: DrawingStroke) => void;
}

const MAX_NORMALIZED_INK_LENGTH = 1.15;

export const DrawingScreen: React.FC<DrawingScreenProps> = ({
  t,
  language,
  drawMode,
  roleMode,
  strokeInkLimit,
  category,
  secretWord,
  fakeArtistName,
  drawOrderPlayers,
  currentDrawRound,
  totalDrawRounds,
  currentTurnIndex,
  turnTimerSec,
  strokes,
  onTimerWarn,
  onHoldStart,
  onCompleteTurn,
}) => {
  const activePlayer = drawOrderPlayers[currentTurnIndex] ?? drawOrderPlayers[0];
  const activeMarker = getMarkerById(activePlayer.colorId);

  const [pendingStroke, setPendingStroke] = useState<DrawingStroke | null>(null);
  const [inkRatio, setInkRatio] = useState<number>(1);
  const [secondsLeft, setSecondsLeft] = useState<number>(turnTimerSec);
  const [showQmPeekModal, setShowQmPeekModal] = useState(false);
  const [qmRevealed, setQmRevealed] = useState(false);

  const isVeryLastTurn =
    currentDrawRound === totalDrawRounds &&
    currentTurnIndex === drawOrderPlayers.length - 1;

  // Reset per-turn local state when turn advances
  useEffect(() => {
    setPendingStroke(null);
    setInkRatio(1);
    setSecondsLeft(turnTimerSec);
  }, [currentDrawRound, currentTurnIndex, turnTimerSec]);

  // Optional turn countdown timer
  useEffect(() => {
    if (turnTimerSec <= 0) return;
    if (secondsLeft <= 0) return;

    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        const next = Math.max(0, prev - 1);
        if (next > 0 && next <= 5) {
          onTimerWarn();
        }
        return next;
      });
    }, 1000);

    return () => window.clearInterval(id);
  }, [turnTimerSec, secondsLeft, onTimerWarn]);

  const handleStrokeComplete = (points: StrokePoint[]) => {
    setPendingStroke({
      id: `s_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      playerId: activePlayer.id,
      colorHex: activeMarker.hex,
      round: currentDrawRound,
      points,
    });
  };

  const handleUndoPending = () => {
    setPendingStroke(null);
    setInkRatio(1);
  };

  const handleFinishTurn = () => {
    if (drawMode === 'phone') {
      if (!pendingStroke) return;
      onCompleteTurn(pendingStroke);
      setPendingStroke(null);
      setInkRatio(1);
    } else {
      onCompleteTurn();
    }
  };

  return (
    <div className="flex h-full w-full flex-col justify-between px-4 pt-2.5 pb-safe md:mx-auto md:max-w-3xl">
      {/* Compact top info strip */}
      <div className="shrink-0 flex items-center justify-between gap-2">
        <div className="min-w-0 flex items-center gap-1.5 text-xs font-bold text-[#606072] dark:text-[#A4A4B5]">
          <span className="text-[#E6007E] whitespace-nowrap shrink-0">
            {t.drawRoundInfo(currentDrawRound, totalDrawRounds)}
          </span>
          <span aria-hidden="true">·</span>
          <span className="truncate text-[#141418] dark:text-white">
            {category}
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {turnTimerSec > 0 && (
            <span
              className={`flex items-center gap-1 font-mono-num text-sm font-extrabold tabular-nums ${
                secondsLeft <= 5
                  ? 'text-[#D91656]'
                  : 'text-[#141418] dark:text-[#F5F5F7]'
              }`}
            >
              <Clock className="h-3.5 w-3.5" />
              {secondsLeft === 0 ? '0:00' : `0:${String(secondsLeft).padStart(2, '0')}`}
            </span>
          )}

          {roleMode === 'classic' && (
            <button
              type="button"
              onClick={() => {
                setQmRevealed(false);
                setShowQmPeekModal(true);
              }}
              className="flex min-h-[34px] items-center gap-1 rounded-xl border border-black/15 bg-white px-2.5 py-1 text-[11px] font-bold text-[#444454] transition-colors hover:border-[#E6007E] dark:border-white/15 dark:bg-[#1B1B24] dark:text-[#CFCFDA] whitespace-nowrap shrink-0"
            >
              <Eye className="h-3.5 w-3.5 shrink-0" />
              <span>{t.qmPeekBtn}</span>
            </button>
          )}
        </div>
      </div>

      {/* Turn progress bar dots */}
      <div className="mt-2 flex shrink-0 items-center gap-1.5">
        {drawOrderPlayers.map((p, idx) => {
          const m = getMarkerById(p.colorId);
          const done = idx < currentTurnIndex;
          const current = idx === currentTurnIndex;
          return (
            <div
              key={p.id}
              style={{
                backgroundColor: current || done ? m.hex : undefined,
                opacity: done ? 0.45 : 1,
              }}
              className={`h-2 flex-1 rounded-full transition-all ${
                current
                  ? 'ring-2 ring-[#141418] dark:ring-white'
                  : !done
                  ? 'bg-black/10 dark:bg-white/12'
                  : ''
              }`}
            />
          );
        })}
      </div>

      {/* MODE A: PAPER MODE */}
      {drawMode === 'paper' ? (
        <div
          key={`${currentDrawRound}_${activePlayer.id}`}
          className="animate-screen-enter my-3 flex flex-1 flex-col items-center justify-center"
        >
          <div className="oink-card flex w-full max-w-sm flex-col items-center rounded-3xl border-2 border-[#141418] bg-white px-6 py-7 text-center dark:border-white/25 dark:bg-[#1B1B24]">
            <span className="text-xs font-bold text-[#666678] dark:text-[#A4A4B5]">
              {t.turnOfPlayer}
            </span>

            <div className="mt-4 flex h-24 w-24 items-center justify-center rounded-3xl border-2 border-[#141418] bg-[#FAFAFC] shadow-[0_4px_0_#141418] dark:bg-[#242432]">
              <MarkerIcon colorHex={activeMarker.hex} size={64} />
            </div>

            <h1 className="mt-4 font-display text-2xl font-extrabold tracking-tight text-balance">
              {activePlayer.name}
            </h1>

            <div className="mt-2 flex items-center gap-2 text-xs font-extrabold">
              <span
                style={{backgroundColor: activeMarker.hex}}
                className="h-3.5 w-3.5 rounded-full border border-black/30"
              />
              <span>{activeMarker[language]}</span>
            </div>

            <p className="mt-4 max-w-[275px] text-xs font-medium leading-relaxed text-[#5E5E70] dark:text-[#A4A4B5]">
              {secondsLeft === 0 && turnTimerSec > 0
                ? t.timeUp
                : t.paperInstruction}
            </p>
          </div>
        </div>
      ) : (
        /* MODE B: PHONE TOUCH CANVAS MODE */
        <div className="my-2 flex min-h-0 flex-1 flex-col gap-2">
          {/* Active artist ribbon — full legible instruction without clipping */}
          <div className="shrink-0 rounded-2xl border border-black/10 bg-white px-3.5 py-2.5 dark:border-white/10 dark:bg-[#1B1B24]">
            <div className="flex items-center justify-between gap-2.5">
              <div className="flex items-start gap-2.5 min-w-0">
                <MarkerIcon
                  colorHex={activeMarker.hex}
                  size={24}
                  className="mt-0.5 shrink-0"
                />
                <div className="min-w-0">
                  <div className="font-display text-sm font-extrabold leading-tight">
                    {activePlayer.name}
                  </div>
                  <div className="mt-0.5 text-xs font-medium leading-snug text-[#5A5A6C] dark:text-[#B0B0C2]">
                    {pendingStroke
                      ? strokeInkLimit && inkRatio === 0
                        ? `${t.inkEmpty} · ${t.phoneStrokeDone}`
                        : t.phoneStrokeDone
                      : t.phoneInstruction}
                  </div>
                </div>
              </div>
              <span
                style={{backgroundColor: activeMarker.hex}}
                className="h-6 w-6 shrink-0 rounded-full border-2 border-[#141418]"
              />
            </div>

            {/* Optional live Stroke Ink Meter */}
            {strokeInkLimit && (
              <div className="mt-2 flex items-center gap-2">
                <span className="text-[11px] font-bold text-[#666678] dark:text-[#9898AA] whitespace-nowrap">
                  {t.inkRemaining}
                </span>
                <div className="h-2 flex-1 overflow-hidden rounded-full bg-black/10 dark:bg-white/12">
                  <div
                    style={{
                      transform: `scaleX(${inkRatio})`,
                      backgroundColor: inkRatio < 0.25 ? '#D91656' : activeMarker.hex,
                    }}
                    className="h-full w-full origin-left rounded-full transition-transform duration-75"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Interactive Oink Drawing Canvas */}
          <DrawingCanvas
            strokes={strokes}
            pendingStroke={pendingStroke}
            canDraw={!pendingStroke}
            activeColorHex={activeMarker.hex}
            title={category}
            maxInkLength={strokeInkLimit ? MAX_NORMALIZED_INK_LENGTH : null}
            onInkChange={setInkRatio}
            onStrokeComplete={handleStrokeComplete}
            className="min-h-0 flex-1"
          />
        </div>
      )}

      {/* Bottom Controls — cleanly sized so BOTH Undo and Primary CTA fit with zero truncation */}
      <div className="shrink-0 flex items-center gap-2 pt-2">
        {drawMode === 'phone' && (
          <button
            type="button"
            disabled={!pendingStroke}
            onClick={handleUndoPending}
            className="flex min-h-[54px] items-center justify-center gap-1.5 rounded-2xl border-2 border-[#141418]/20 bg-white px-3.5 text-xs font-extrabold text-[#141418] transition-transform active:scale-95 disabled:opacity-35 dark:border-white/20 dark:bg-[#1B1B24] dark:text-white whitespace-nowrap shrink-0"
          >
            <Undo2 className="h-4 w-4 shrink-0" />
            <span>{t.undoStroke}</span>
          </button>
        )}

        <button
          type="button"
          disabled={drawMode === 'phone' && !pendingStroke}
          onClick={handleFinishTurn}
          className="oink-btn-shadow flex flex-1 min-h-[54px] items-center justify-center gap-2 rounded-2xl border-2 border-[#141418] bg-[#E6007E] px-4 py-3 font-display text-xs sm:text-sm font-bold text-white disabled:opacity-40 dark:border-white/25 whitespace-nowrap"
        >
          <span>
            {isVeryLastTurn ? t.finishDrawingBtn : t.finishTurnBtn}
          </span>
          <ArrowRight className="h-4 w-4 sm:h-5 sm:w-5 shrink-0" />
        </button>
      </div>

      {/* Private Hold-to-Peek Modal for Question Master */}
      {showQmPeekModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
          onClick={() => setShowQmPeekModal(false)}
        >
          <div
            className="animate-modal-pop oink-card w-full max-w-sm rounded-3xl border-2 border-[#141418] bg-white p-5 text-[#141418] dark:border-white/25 dark:bg-[#1A1A22] dark:text-white"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-sm font-bold">{t.qmPeekBtn}</h3>
              <button
                type="button"
                onClick={() => setShowQmPeekModal(false)}
                className="flex h-9 w-9 items-center justify-center rounded-xl bg-black/6 dark:bg-white/10"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="my-4 flex min-h-[110px] flex-col items-center justify-center rounded-2xl border-2 border-dashed border-black/15 bg-black/[0.03] p-4 text-center dark:border-white/15 dark:bg-white/[0.03]">
              {qmRevealed ? (
                <div className="animate-modal-pop space-y-2">
                  <div>
                    <div className="text-[11px] font-bold text-[#666678] dark:text-[#A4A4B5]">
                      {t.secretWordLabel}
                    </div>
                    <div className="font-display text-xl font-extrabold text-[#E6007E]">
                      {secretWord}
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] font-bold text-[#666678] dark:text-[#A4A4B5]">
                      {t.qmPeekFakeIs}
                    </div>
                    <div className="font-display text-base font-extrabold text-[#00AEEF]">
                      {fakeArtistName}
                    </div>
                  </div>
                </div>
              ) : (
                <p className="text-xs font-semibold text-[#666678] dark:text-[#A4A4B5]">
                  {t.qmPeekHold}
                </p>
              )}
            </div>

            <HoldRevealButton
              idleLabel={t.holdToReveal}
              holdingLabel={t.keepHolding}
              revealedLabel={t.releaseToHide}
              onHoldStart={onHoldStart}
              onRevealStateChange={setQmRevealed}
            />
          </div>
        </div>
      )}
    </div>
  );
};

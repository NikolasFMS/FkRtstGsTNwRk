import React, {useState} from 'react';
import {ArrowRight, Check, Download, Flag, Trophy} from 'lucide-react';
import {DrawMode, DrawingStroke, MatchPlayer, RoleMode} from '../types/game';
import {TranslationDict} from '../constants/i18n';
import {getMarkerById} from '../constants/markers';
import {exportMasterpieceToPng} from './DrawingCanvas';
import {MarkerIcon, ScoreChip} from './OinkArt';

interface RoundSummaryScreenProps {
  t: TranslationDict;
  drawMode: DrawMode;
  roleMode: RoleMode;
  players: MatchPlayer[];
  qmPlayerId: string | null;
  fakeArtistId: string;
  category: string;
  secretWord: string;
  strokes: DrawingStroke[];
  roundAwarded: Record<string, number>;
  masterpieceTitle: string;
  targetScore: number;
  hasMatchWinner: boolean;
  onTitleChange: (title: string) => void;
  onNext: () => void;
  onRequestFinishEarly: () => void;
}

/**
 * Dedicated Round Scoring stage (separated from Final Artwork and Voting).
 */
export const RoundSummaryScreen: React.FC<RoundSummaryScreenProps> = ({
  t,
  drawMode,
  roleMode,
  players,
  qmPlayerId,
  fakeArtistId,
  category,
  secretWord,
  strokes,
  roundAwarded,
  masterpieceTitle,
  targetScore,
  hasMatchWinner,
  onTitleChange,
  onNext,
  onRequestFinishEarly,
}) => {
  const [savedPng, setSavedPng] = useState(false);

  const fakeWon = (roundAwarded[fakeArtistId] ?? 0) > 0;
  const sortedPlayers = [...players].sort((a, b) => b.score - a.score);

  const handleSaveArt = () => {
    exportMasterpieceToPng(strokes, masterpieceTitle || secretWord, category);
    setSavedPng(true);
    window.setTimeout(() => setSavedPng(false), 1800);
  };

  return (
    <div className="animate-screen-enter flex h-full w-full flex-col justify-between px-4 pt-3 pb-safe md:mx-auto md:max-w-2xl">
      {/* Scoring Header */}
      <div className="shrink-0 text-center">
        <p className="text-xs font-extrabold text-[#606072] dark:text-[#A4A4B5]">
          {t.summaryTitle}
        </p>
        <h1 className="mt-0.5 font-display text-xl font-extrabold tracking-tight text-[#E6007E] text-balance">
          {fakeWon
            ? roleMode === 'classic'
              ? t.winnersFakeQM
              : t.winnersFakeOnly
            : t.winnersArtists}
        </h1>
        <p className="mt-1 text-xs font-bold text-[#606072] dark:text-[#A4A4B5]">
          {t.secretWas}:{' '}
          <strong className="text-sm text-[#141418] dark:text-white">
            {secretWord}
          </strong>{' '}
          · {category}
        </p>
      </div>

      {/* Dedicated Scoreboard List */}
      <div className="thin-scroll my-3 flex-1 space-y-2 overflow-y-auto py-0.5">
        {sortedPlayers.map((p, idx) => {
          const marker = getMarkerById(p.colorId);
          const delta = roundAwarded[p.id] ?? 0;
          const reachedTarget = p.score >= targetScore;
          const roleTag =
            p.id === qmPlayerId
              ? t.rulesRoleQM
              : p.id === fakeArtistId
              ? 'X'
              : null;

          return (
            <div
              key={p.id}
              className={`flex items-center justify-between gap-2 rounded-2xl border-2 px-3.5 py-2.5 transition-colors ${
                reachedTarget
                  ? 'border-[#141418] bg-[#FFE600]/30 dark:border-[#FFE600]/65 dark:bg-[#FFE600]/12'
                  : delta > 0
                  ? 'border-[#E6007E]/30 bg-white dark:border-[#E6007E]/35 dark:bg-[#1B1B24]'
                  : 'border-black/8 bg-white dark:border-white/10 dark:bg-[#1B1B24]'
              }`}
            >
              <div className="flex min-w-0 items-center gap-2.5">
                <span className="w-4 font-mono-num text-xs font-extrabold text-[#88889A]">
                  {idx + 1}
                </span>
                <MarkerIcon colorHex={marker.hex} size={24} className="shrink-0" />
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="font-display text-sm font-bold truncate">
                      {p.name}
                    </span>
                    {roleTag && (
                      <span className="shrink-0 text-[11px] font-extrabold text-[#00AEEF]">
                        · {roleTag}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2.5 shrink-0">
                {delta > 0 && (
                  <ScoreChip
                    value={delta === 2 ? 2 : 1}
                    size={28}
                    className="animate-chip-pop"
                  />
                )}
                <span className="min-w-[46px] text-right font-mono-num text-base font-extrabold tabular-nums">
                  {p.score}
                  <span className="text-xs font-semibold text-[#88889A]">
                    /{targetScore}
                  </span>
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Optional compact Masterpiece Title input (Phone Mode, Page 8 rule) */}
      {drawMode === 'phone' && strokes.length > 0 && (
        <div className="shrink-0 mb-2.5 flex gap-2">
          <input
            type="text"
            value={masterpieceTitle}
            onChange={(e) => onTitleChange(e.target.value)}
            placeholder={t.nameMasterpiecePlaceholder}
            maxLength={28}
            className="min-h-[42px] flex-1 rounded-xl border-2 border-[#141418]/18 bg-white px-3 text-xs font-bold text-[#141418] placeholder:text-[#9090A4] focus:border-[#E6007E] focus:outline-none dark:border-white/18 dark:bg-[#1B1B24] dark:text-white"
          />
          <button
            type="button"
            onClick={handleSaveArt}
            className="flex min-h-[42px] items-center gap-1.5 rounded-xl border-2 border-[#141418] bg-[#FFE600] px-3 text-xs font-extrabold text-[#141418] transition-transform active:scale-95 whitespace-nowrap shrink-0"
          >
            {savedPng ? <Check className="h-3.5 w-3.5" /> : <Download className="h-3.5 w-3.5" />}
            <span>{savedPng ? t.artSaved : t.saveArtBtn}</span>
          </button>
        </div>
      )}

      {/* Bottom CTA + optional Finish Early to Victory Screen */}
      <div className="shrink-0 space-y-2 pt-1">
        <button
          type="button"
          onClick={onNext}
          className="oink-btn-shadow flex w-full min-h-[54px] items-center justify-center gap-2 rounded-2xl border-2 border-[#141418] bg-[#E6007E] px-6 py-3 font-display text-sm font-bold text-white dark:border-white/25"
        >
          {hasMatchWinner ? (
            <>
              <Trophy className="h-5 w-5 shrink-0 text-[#FFE600]" />
              <span>{t.toVictoryBtn}</span>
            </>
          ) : (
            <>
              <span>{t.nextRoundBtn}</span>
              <ArrowRight className="h-5 w-5 shrink-0" />
            </>
          )}
        </button>

        {!hasMatchWinner && (
          <button
            type="button"
            onClick={onRequestFinishEarly}
            className="flex w-full min-h-[38px] items-center justify-center gap-1.5 rounded-xl text-xs font-bold text-[#666678] transition-colors hover:text-[#E6007E] dark:text-[#9898AA] dark:hover:text-[#FF55AD]"
          >
            <Flag className="h-3.5 w-3.5" />
            <span>{t.finishEarlyBtn}</span>
          </button>
        )}
      </div>
    </div>
  );
};

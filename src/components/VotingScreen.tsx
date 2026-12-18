import React, {useMemo, useState} from 'react';
import {ArrowRight, Image, Minus, Plus, X} from 'lucide-react';
import {DrawMode, DrawingStroke, MatchPlayer} from '../types/game';
import {TranslationDict} from '../constants/i18n';
import {getMarkerById} from '../constants/markers';
import {DrawingCanvas} from './DrawingCanvas';
import {MarkerIcon} from './OinkArt';

interface VotingScreenProps {
  t: TranslationDict;
  drawMode: DrawMode;
  category: string;
  artists: MatchPlayer[];
  strokes: DrawingStroke[];
  initialVotes: Record<string, number>;
  onTapVote: () => void;
  onConfirmVotes: (votes: Record<string, number>) => void;
}

/**
 * Dedicated Stage 2 of Voting: Clean, spacious Vote Tally screen
 * (separated from the 3-2-1 Vote Countdown stage).
 */
export const VotingScreen: React.FC<VotingScreenProps> = ({
  t,
  drawMode,
  category,
  artists,
  strokes,
  initialVotes,
  onTapVote,
  onConfirmVotes,
}) => {
  const [votes, setVotes] = useState<Record<string, number>>(initialVotes);
  const [showCanvasPreview, setShowCanvasPreview] = useState(false);

  const totalVotes = useMemo(
    () => Object.values(votes).reduce((sum, n) => sum + n, 0),
    [votes]
  );

  // Determine live majority or tie
  const verdict = useMemo(() => {
    if (totalVotes === 0) return {type: 'none' as const, accused: null as MatchPlayer | null};
    let maxVotes = 0;
    let leaders: MatchPlayer[] = [];
    for (const a of artists) {
      const v = votes[a.id] ?? 0;
      if (v > maxVotes) {
        maxVotes = v;
        leaders = [a];
      } else if (v === maxVotes && v > 0) {
        leaders.push(a);
      }
    }
    if (leaders.length === 1) {
      return {type: 'majority' as const, accused: leaders[0]};
    }
    return {type: 'tie' as const, accused: null};
  }, [artists, totalVotes, votes]);

  const adjustVote = (artistId: string, delta: number) => {
    setVotes((prev) => {
      const curr = prev[artistId] ?? 0;
      const nextVal = Math.max(0, curr + delta);
      if (delta > 0 && totalVotes >= artists.length) return prev;
      onTapVote();
      return {...prev, [artistId]: nextVal};
    });
  };

  return (
    <div className="animate-screen-enter flex h-full w-full flex-col justify-between px-4 pt-3 pb-safe md:mx-auto md:max-w-2xl">
      {/* Header */}
      <div className="shrink-0 flex items-start justify-between gap-2">
        <div className="min-w-0">
          <h1 className="font-display text-xl font-extrabold tracking-tight">
            {t.votingTitle}
          </h1>
          <p className="mt-0.5 text-xs leading-snug text-[#606072] dark:text-[#A4A4B5]">
            {t.tallyHint}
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

      {/* Scrollable artist vote tally rows */}
      <div className="thin-scroll my-3 flex-1 space-y-2 overflow-y-auto py-0.5">
        {artists.map((artist) => {
          const marker = getMarkerById(artist.colorId);
          const count = votes[artist.id] ?? 0;
          const isLeader = verdict.type === 'majority' && verdict.accused?.id === artist.id;

          return (
            <div
              key={artist.id}
              className={`flex items-center justify-between gap-2 rounded-2xl border-2 px-3 py-2.5 transition-colors ${
                isLeader
                  ? 'border-[#E6007E] bg-[#E6007E]/8 dark:bg-[#E6007E]/15'
                  : 'border-black/10 bg-white dark:border-white/12 dark:bg-[#1B1B24]'
              }`}
            >
              <div className="flex min-w-0 items-center gap-2.5">
                <MarkerIcon colorHex={marker.hex} size={26} className="shrink-0" />
                <div className="min-w-0">
                  <div className="font-display text-sm font-bold truncate">
                    {artist.name}
                  </div>
                  <div className="text-[11px] font-semibold text-[#666678] dark:text-[#9898AA] tabular-nums">
                    {t.votesLabel(count)}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  disabled={count === 0}
                  onClick={() => adjustVote(artist.id, -1)}
                  className="flex h-10 w-10 min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-black/15 bg-[#F2F2F6] text-[#141418] transition-transform active:scale-90 disabled:opacity-30 dark:border-white/15 dark:bg-[#262634] dark:text-white"
                  aria-label="Decrease vote"
                >
                  <Minus className="h-4 w-4" />
                </button>

                <span className="w-7 text-center font-mono-num text-base font-extrabold tabular-nums">
                  {count}
                </span>

                <button
                  type="button"
                  disabled={totalVotes >= artists.length}
                  onClick={() => adjustVote(artist.id, 1)}
                  className="flex h-10 w-10 min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border-2 border-[#141418] bg-[#00AEEF] text-white transition-transform active:scale-90 disabled:opacity-30"
                  aria-label="Add vote"
                >
                  <Plus className="h-4 w-4 stroke-[2.75]" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Verdict + Confirm CTA */}
      <div className="shrink-0 space-y-2 pt-1">
        <p
          className={`text-center text-xs font-extrabold ${
            verdict.type === 'majority'
              ? 'text-[#E6007E]'
              : verdict.type === 'tie'
              ? 'text-[#0090C8] dark:text-[#1CC5FF]'
              : 'text-[#707082] dark:text-[#8E8EA0]'
          }`}
        >
          {verdict.type === 'majority' && verdict.accused
            ? t.verdictMajority(verdict.accused.name)
            : verdict.type === 'tie'
            ? t.verdictTie
            : t.verdictNone}
        </p>

        <button
          type="button"
          disabled={totalVotes === 0}
          onClick={() => onConfirmVotes(votes)}
          className="oink-btn-shadow flex w-full min-h-[54px] items-center justify-center gap-2 rounded-2xl border-2 border-[#141418] bg-[#E6007E] px-6 py-3 font-display text-sm font-bold text-white disabled:opacity-40 dark:border-white/25"
        >
          <span>{t.confirmVoteBtn}</span>
          <ArrowRight className="h-5 w-5 shrink-0" />
        </button>
      </div>

      {/* Fullscreen Masterpiece Inspection Overlay (Phone Mode) */}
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

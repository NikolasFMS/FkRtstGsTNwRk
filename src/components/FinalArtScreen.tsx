import React, {useState} from 'react';
import {ArrowRight, Check, Download, Frame} from 'lucide-react';
import {DrawMode, DrawingStroke, MatchPlayer} from '../types/game';
import {TranslationDict} from '../constants/i18n';
import {getMarkerById} from '../constants/markers';
import {DrawingCanvas, exportMasterpieceToPng} from './DrawingCanvas';
import {MarkerIcon} from './OinkArt';

interface FinalArtScreenProps {
  t: TranslationDict;
  drawMode: DrawMode;
  category: string;
  artists: MatchPlayer[];
  strokes: DrawingStroke[];
  onProceedToVoting: () => void;
}

/**
 * Dedicated Final Masterpiece stage between Drawing and Voting:
 * Lets the whole table admire the completed artwork and compare artist marker colors before voting.
 */
export const FinalArtScreen: React.FC<FinalArtScreenProps> = ({
  t,
  drawMode,
  category,
  artists,
  strokes,
  onProceedToVoting,
}) => {
  const [savedPng, setSavedPng] = useState(false);

  const handleSave = () => {
    exportMasterpieceToPng(strokes, category, category);
    setSavedPng(true);
    window.setTimeout(() => setSavedPng(false), 1800);
  };

  return (
    <div className="animate-screen-enter flex h-full w-full flex-col justify-between px-4 pt-3 pb-safe md:mx-auto md:max-w-3xl">
      {/* Header */}
      <div className="shrink-0 flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="flex items-center gap-2 text-xs font-extrabold text-[#E6007E]">
            <span>{t.finalArtTitle}</span>
            <span aria-hidden="true">·</span>
            <span className="text-[#141418] dark:text-white truncate">{category}</span>
          </div>
          <p className="mt-1 text-xs leading-snug text-[#606072] dark:text-[#A4A4B5]">
            {drawMode === 'phone' ? t.finalArtPhoneSub : t.finalArtPaperSub}
          </p>
        </div>

        {drawMode === 'phone' && strokes.length > 0 && (
          <button
            type="button"
            onClick={handleSave}
            className="flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-xl border-2 border-[#141418] bg-[#FFE600] px-3 py-1.5 text-xs font-extrabold text-[#141418] transition-transform active:scale-95 whitespace-nowrap"
          >
            {savedPng ? (
              <Check className="h-3.5 w-3.5" />
            ) : (
              <Download className="h-3.5 w-3.5" />
            )}
            <span>{savedPng ? t.artSaved : t.saveArtBtn}</span>
          </button>
        )}
      </div>

      {/* Center Stage: Full Canvas (Phone Mode) OR Paper Exhibition Card (Paper Mode) */}
      {drawMode === 'phone' ? (
        <div className="my-2.5 flex min-h-0 flex-1 flex-col gap-2.5">
          <DrawingCanvas
            strokes={strokes}
            pendingStroke={null}
            canDraw={false}
            activeColorHex="#141418"
            title={category}
            className="min-h-0 flex-1"
          />

          {/* Compact Artist Color Legend */}
          <div className="shrink-0">
            <div className="flex flex-wrap items-center justify-center gap-1.5">
              {artists.map((artist) => {
                const marker = getMarkerById(artist.colorId);
                return (
                  <div
                    key={artist.id}
                    className="flex items-center gap-1.5 rounded-xl border border-black/10 bg-white px-2.5 py-1 text-xs font-bold dark:border-white/12 dark:bg-[#1B1B24]"
                  >
                    <span
                      style={{backgroundColor: marker.hex}}
                      className="h-3 w-3 shrink-0 rounded-full border border-black/30"
                    />
                    <span className="max-w-[96px] truncate">{artist.name}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      ) : (
        <div className="my-3 flex flex-1 flex-col items-center justify-center gap-4">
          <div className="oink-card flex w-full max-w-md flex-col items-center rounded-3xl border-2 border-[#141418] bg-white px-5 py-6 text-center dark:border-white/25 dark:bg-[#1B1B24]">
            <span className="flex h-16 w-16 items-center justify-center rounded-2xl border-2 border-[#141418] bg-[#FFE600] text-[#141418] shadow-[0_3px_0_#141418]">
              <Frame className="h-8 w-8" />
            </span>

            <h1 className="mt-4 font-display text-xl font-extrabold tracking-tight">
              {t.finalArtTitle}
            </h1>
            <p className="mt-1 text-xs font-bold text-[#E6007E]">
              {t.categoryShort}: {category}
            </p>

            {/* Artist Marker Legend for Paper Mode */}
            <div className="mt-5 w-full">
              <p className="mb-2 text-[11px] font-bold text-[#666678] dark:text-[#9898AA]">
                {t.artistColorsLegend}
              </p>
              <div className="grid grid-cols-2 gap-2">
                {artists.map((artist) => {
                  const marker = getMarkerById(artist.colorId);
                  return (
                    <div
                      key={artist.id}
                      className="flex items-center gap-2 rounded-xl border border-black/10 bg-[#FAFAFC] px-2.5 py-2 text-left dark:border-white/10 dark:bg-[#232330]"
                    >
                      <MarkerIcon colorHex={marker.hex} size={22} className="shrink-0" />
                      <span className="text-xs font-bold truncate">{artist.name}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Bottom CTA -> Dedicated Voting Stage */}
      <div className="shrink-0 pt-2">
        <button
          type="button"
          onClick={onProceedToVoting}
          className="oink-btn-shadow flex w-full min-h-[54px] items-center justify-center gap-2 rounded-2xl border-2 border-[#141418] bg-[#E6007E] px-5 py-3 font-display text-sm font-bold text-white dark:border-white/25"
        >
          <span>{t.toVotingBtn}</span>
          <ArrowRight className="h-5 w-5 shrink-0" />
        </button>
      </div>
    </div>
  );
};

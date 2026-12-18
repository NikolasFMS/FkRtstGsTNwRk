import React, {useState} from 'react';
import {ArrowRight, Check} from 'lucide-react';
import {MatchPlayer} from '../types/game';
import {TranslationDict} from '../constants/i18n';
import {getMarkerById} from '../constants/markers';
import {MarkerIcon} from './OinkArt';

interface DrawOrderScreenProps {
  t: TranslationDict;
  artists: MatchPlayer[];
  category: string;
  onStartDrawing: (firstArtistId: string) => void;
}

export const DrawOrderScreen: React.FC<DrawOrderScreenProps> = ({
  t,
  artists,
  category,
  onStartDrawing,
}) => {
  const [selectedId, setSelectedId] = useState<string>(artists[0]?.id ?? '');

  return (
    <div className="animate-screen-enter flex h-full w-full flex-col justify-between px-4 pt-3 pb-safe md:mx-auto md:max-w-2xl">
      <div className="shrink-0">
        <p className="text-xs font-extrabold text-[#E6007E]">
          {t.categoryShort}: {category}
        </p>
        <h1 className="mt-1 font-display text-xl font-extrabold tracking-tight">
          {t.drawOrderTitle}
        </h1>
        <p className="mt-1 text-xs text-[#606072] dark:text-[#A4A4B5]">
          {t.drawOrderSub}
        </p>
      </div>

      <div className="thin-scroll my-3 flex-1 space-y-2 overflow-y-auto py-1">
        {artists.map((artist) => {
          const marker = getMarkerById(artist.colorId);
          const active = artist.id === selectedId;
          return (
            <button
              key={artist.id}
              type="button"
              onClick={() => setSelectedId(artist.id)}
              className={`flex w-full min-h-[58px] items-center justify-between gap-3 rounded-2xl border-2 px-4 py-3 text-left transition-all active:scale-[0.98] ${
                active
                  ? 'border-[#141418] bg-[#FFE600] text-[#141418] shadow-[0_3px_0_#141418]'
                  : 'border-black/12 bg-white text-[#141418] dark:border-white/15 dark:bg-[#1B1B24] dark:text-[#F5F5F7]'
              }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <MarkerIcon colorHex={marker.hex} size={28} className="shrink-0" />
                <span className="font-display text-sm font-bold truncate">
                  {artist.name}
                </span>
              </div>
              {active && (
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#141418] text-[#FFE600]">
                  <Check className="h-4 w-4 stroke-[3]" />
                </span>
              )}
            </button>
          );
        })}
      </div>

      <div className="shrink-0 pt-2">
        <button
          type="button"
          onClick={() => onStartDrawing(selectedId || artists[0].id)}
          className="oink-btn-shadow flex w-full min-h-[54px] items-center justify-center gap-2 rounded-2xl border-2 border-[#141418] bg-[#E6007E] px-6 py-3 font-display text-sm font-bold text-white dark:border-white/25"
        >
          <span>{t.startDrawingBtn}</span>
          <ArrowRight className="h-5 w-5 shrink-0" />
        </button>
      </div>
    </div>
  );
};

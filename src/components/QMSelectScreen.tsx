import React from 'react';
import {ArrowRight, Sparkles} from 'lucide-react';
import {MatchPlayer, RoleMode} from '../types/game';
import {TranslationDict} from '../constants/i18n';
import {getMarkerById} from '../constants/markers';
import {CharacterAvatar} from './OinkArt';

interface QMSelectScreenProps {
  t: TranslationDict;
  roundNumber: number;
  roleMode: RoleMode;
  players: MatchPlayer[];
  selectedQmId: string | null;
  targetScore: number;
  onSelectQm: (id: string) => void;
  onProceed: () => void;
}

export const QMSelectScreen: React.FC<QMSelectScreenProps> = ({
  t,
  roundNumber,
  roleMode,
  players,
  selectedQmId,
  targetScore,
  onSelectQm,
  onProceed,
}) => {
  const qmPlayer = players.find((p) => p.id === selectedQmId) ?? players[0];

  return (
    <div className="animate-screen-enter flex h-full w-full flex-col justify-between px-4 pt-3 pb-safe md:mx-auto md:max-w-2xl">
      {/* Round & Compact Score Strip */}
      <div className="shrink-0">
        <div className="flex items-center justify-between">
          <span className="font-display text-xs font-extrabold text-[#E6007E]">
            {t.roundBadge(roundNumber)}
          </span>
          <span className="text-xs font-bold text-[#666678] dark:text-[#A4A4B5] tabular-nums">
            {t.targetScoreLabel}: {targetScore}
          </span>
        </div>

        {/* Compact horizontal score bar (clean unboxed numbers) */}
        <div className="mt-2 flex items-center gap-2 overflow-x-auto pb-1 thin-scroll">
          {players.map((p) => {
            const marker = getMarkerById(p.colorId);
            return (
              <div
                key={p.id}
                className="flex shrink-0 items-center gap-1.5 rounded-xl border border-black/10 bg-white px-2.5 py-1.5 text-xs font-bold dark:border-white/10 dark:bg-[#1B1B24]"
              >
                <span
                  style={{backgroundColor: marker.hex}}
                  className="h-2.5 w-2.5 rounded-full border border-black/25"
                />
                <span className="max-w-[78px] truncate">{p.name}</span>
                <span className="font-mono-num text-[#E6007E] dark:text-[#FF55AD]">
                  {p.score}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Main Focal Card */}
      <div className="flex flex-1 flex-col items-center justify-center gap-4 py-2">
        {roleMode === 'classic' ? (
          <>
            <div className="oink-card flex w-full flex-col items-center rounded-3xl border-2 border-[#141418] bg-white px-5 py-6 text-center dark:border-white/20 dark:bg-[#1B1B24]">
              <CharacterAvatar role="qm" size={76} />
              <p className="mt-3 text-xs font-bold text-[#E6007E]">
                {t.qmSelectTitle}
              </p>
              <h1 className="mt-1 font-display text-2xl font-extrabold tracking-tight text-balance">
                {qmPlayer.name}
              </h1>
              <p className="mt-2 max-w-xs text-xs leading-relaxed text-[#5E5E70] dark:text-[#A4A4B5]">
                {t.qmSelectHint}
              </p>
            </div>

            {/* Quick tap selector to change QM if desired */}
            <div className="w-full">
              <p className="mb-2 text-center text-xs font-bold text-[#666678] dark:text-[#9898AA]">
                {t.qmPickOther}
              </p>
              <div className="flex flex-wrap items-center justify-center gap-2">
                {players.map((p) => {
                  const active = p.id === qmPlayer.id;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => onSelectQm(p.id)}
                      className={`min-h-[38px] rounded-xl border-2 px-3 py-1.5 text-xs font-bold transition-all active:scale-95 ${
                        active
                          ? 'border-[#141418] bg-[#E6007E] text-white'
                          : 'border-black/12 bg-white text-[#141418] dark:border-white/15 dark:bg-[#1B1B24] dark:text-[#F5F5F7]'
                      }`}
                    >
                      {p.name}
                    </button>
                  );
                })}
              </div>
            </div>
          </>
        ) : (
          <div className="oink-card flex w-full flex-col items-center rounded-3xl border-2 border-[#141418] bg-white px-6 py-8 text-center dark:border-white/20 dark:bg-[#1B1B24]">
            <span className="flex h-16 w-16 items-center justify-center rounded-2xl border-2 border-[#141418] bg-[#FFE600] text-[#141418]">
              <Sparkles className="h-8 w-8" />
            </span>
            <h1 className="mt-4 font-display text-xl font-extrabold tracking-tight text-balance">
              {t.autoRoundTitle}
            </h1>
            <p className="mt-2 max-w-xs text-sm leading-relaxed text-[#5E5E70] dark:text-[#A4A4B5]">
              {t.autoRoundHint}
            </p>
          </div>
        )}
      </div>

      {/* Bottom CTA */}
      <div className="shrink-0 pt-2">
        <button
          type="button"
          onClick={onProceed}
          className="oink-btn-shadow flex w-full min-h-[54px] items-center justify-center gap-2 rounded-2xl border-2 border-[#141418] bg-[#E6007E] px-6 py-3 font-display text-sm font-bold text-white dark:border-white/25"
        >
          <span>
            {roleMode === 'classic' ? t.proceedToWord : t.proceedToAutoCat}
          </span>
          <ArrowRight className="h-5 w-5 shrink-0" />
        </button>
      </div>
    </div>
  );
};

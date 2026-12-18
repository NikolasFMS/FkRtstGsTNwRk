import React from 'react';
import {ArrowLeft, FileEdit, Play, Smartphone, Sparkles, UserCheck} from 'lucide-react';
import {GameConfig} from '../types/game';
import {TranslationDict} from '../constants/i18n';

interface SetupRulesScreenProps {
  t: TranslationDict;
  config: GameConfig;
  activePlayersCount: number;
  onChangeConfig: (patch: Partial<GameConfig>) => void;
  onBack: () => void;
  onStartMatch: () => void;
}

const SCORE_OPTIONS = [3, 5, 7, 10, 15];
const TIMER_OPTIONS = [0, 15, 20, 30, 45, 60];

export const SetupRulesScreen: React.FC<SetupRulesScreenProps> = ({
  t,
  config,
  activePlayersCount,
  onChangeConfig,
  onBack,
  onStartMatch,
}) => {
  const classicDisabled = activePlayersCount < 4;

  return (
    <div className="animate-screen-enter flex h-full w-full flex-col justify-between px-4 pt-3 pb-safe md:mx-auto md:max-w-2xl">
      <div className="flex flex-1 flex-col justify-center gap-3.5 overflow-y-auto thin-scroll py-1">
        <h1 className="font-display text-xl font-extrabold tracking-tight">
          {t.setupRulesTitle}
        </h1>

        {/* 1. Drawing Mode: Paper vs Phone Canvas */}
        <div>
          <p className="mb-1.5 text-xs font-bold text-[#606072] dark:text-[#A4A4B5]">
            {t.drawModeLabel}
          </p>
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => onChangeConfig({drawMode: 'paper'})}
              className={`flex flex-col items-start gap-1 rounded-2xl border-2 p-3 text-left transition-all active:scale-[0.98] ${
                config.drawMode === 'paper'
                  ? 'border-[#141418] bg-[#FFE600] text-[#141418] shadow-[0_3px_0_#141418]'
                  : 'border-black/12 bg-white text-[#141418] dark:border-white/12 dark:bg-[#1B1B24] dark:text-[#F5F5F7]'
              }`}
            >
              <FileEdit className="h-5 w-5" />
              <span className="font-display text-xs font-bold leading-tight">
                {t.modePaper}
              </span>
              <span
                className={`text-[11px] font-medium ${
                  config.drawMode === 'paper'
                    ? 'text-[#141418]/75'
                    : 'text-[#666678] dark:text-[#9898AA]'
                }`}
              >
                {t.modePaperDesc}
              </span>
            </button>

            <button
              type="button"
              onClick={() => onChangeConfig({drawMode: 'phone'})}
              className={`flex flex-col items-start gap-1 rounded-2xl border-2 p-3 text-left transition-all active:scale-[0.98] ${
                config.drawMode === 'phone'
                  ? 'border-[#141418] bg-[#00AEEF] text-white shadow-[0_3px_0_#141418]'
                  : 'border-black/12 bg-white text-[#141418] dark:border-white/12 dark:bg-[#1B1B24] dark:text-[#F5F5F7]'
              }`}
            >
              <Smartphone className="h-5 w-5" />
              <span className="font-display text-xs font-bold leading-tight">
                {t.modePhone}
              </span>
              <span
                className={`text-[11px] font-medium ${
                  config.drawMode === 'phone'
                    ? 'text-white/85'
                    : 'text-[#666678] dark:text-[#9898AA]'
                }`}
              >
                {t.modePhoneDesc}
              </span>
            </button>
          </div>
        </div>

        {/* 2. Role Mode: Classic QM vs Auto-Word */}
        <div>
          <p className="mb-1.5 text-xs font-bold text-[#606072] dark:text-[#A4A4B5]">
            {t.roleModeLabel}
          </p>
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              disabled={classicDisabled}
              onClick={() => onChangeConfig({roleMode: 'classic'})}
              className={`flex flex-col items-start gap-1 rounded-2xl border-2 p-3 text-left transition-all active:scale-[0.98] disabled:opacity-40 ${
                config.roleMode === 'classic'
                  ? 'border-[#141418] bg-[#E6007E] text-white shadow-[0_3px_0_#141418]'
                  : 'border-black/12 bg-white text-[#141418] dark:border-white/12 dark:bg-[#1B1B24] dark:text-[#F5F5F7]'
              }`}
            >
              <UserCheck className="h-5 w-5" />
              <span className="font-display text-xs font-bold leading-tight">
                {t.modeClassic}
              </span>
              <span
                className={`text-[11px] font-medium ${
                  config.roleMode === 'classic'
                    ? 'text-white/85'
                    : 'text-[#666678] dark:text-[#9898AA]'
                }`}
              >
                {t.modeClassicDesc}
              </span>
            </button>

            <button
              type="button"
              onClick={() => onChangeConfig({roleMode: 'auto'})}
              className={`flex flex-col items-start gap-1 rounded-2xl border-2 p-3 text-left transition-all active:scale-[0.98] ${
                config.roleMode === 'auto'
                  ? 'border-[#141418] bg-[#E6007E] text-white shadow-[0_3px_0_#141418]'
                  : 'border-black/12 bg-white text-[#141418] dark:border-white/12 dark:bg-[#1B1B24] dark:text-[#F5F5F7]'
              }`}
            >
              <Sparkles className="h-5 w-5" />
              <span className="font-display text-xs font-bold leading-tight">
                {t.modeAuto}
              </span>
              <span
                className={`text-[11px] font-medium ${
                  config.roleMode === 'auto'
                    ? 'text-white/85'
                    : 'text-[#666678] dark:text-[#9898AA]'
                }`}
              >
                {t.modeAutoDesc}
              </span>
            </button>
          </div>
        </div>

        {/* 3. Target Score */}
        <div>
          <p className="mb-1.5 text-xs font-bold text-[#606072] dark:text-[#A4A4B5]">
            {t.targetScoreLabel}
          </p>
          <div className="grid grid-cols-5 gap-1.5">
            {SCORE_OPTIONS.map((val) => {
              const active = config.targetScore === val;
              return (
                <button
                  key={val}
                  type="button"
                  onClick={() => onChangeConfig({targetScore: val})}
                  className={`min-h-[42px] rounded-xl border-2 font-mono-num text-sm font-bold transition-all active:scale-95 ${
                    active
                      ? 'border-[#141418] bg-[#141418] text-[#FFE600] dark:border-[#FFE600] dark:bg-[#FFE600] dark:text-[#141418]'
                      : 'border-black/12 bg-white text-[#141418] dark:border-white/12 dark:bg-[#1B1B24] dark:text-[#F5F5F7]'
                  }`}
                >
                  {val}
                </button>
              );
            })}
          </div>
        </div>

        {/* 4. Turn Timer */}
        <div>
          <p className="mb-1.5 text-xs font-bold text-[#606072] dark:text-[#A4A4B5]">
            {t.timerLabel}
          </p>
          <div className="grid grid-cols-6 gap-1.5">
            {TIMER_OPTIONS.map((sec) => {
              const active = config.turnTimerSec === sec;
              return (
                <button
                  key={sec}
                  type="button"
                  onClick={() => onChangeConfig({turnTimerSec: sec})}
                  className={`min-h-[42px] rounded-xl border-2 px-1 text-xs font-bold transition-all active:scale-95 tabular-nums whitespace-nowrap ${
                    active
                      ? 'border-[#141418] bg-[#141418] text-white dark:border-white dark:bg-white dark:text-[#141418]'
                      : 'border-black/12 bg-white text-[#141418] dark:border-white/12 dark:bg-[#1B1B24] dark:text-[#F5F5F7]'
                  }`}
                >
                  {sec === 0 ? t.timerOff : `${sec}${t.secShort}`}
                </button>
              );
            })}
          </div>
        </div>

        {/* 5. Drawing Laps & Optional Phone Stroke Ink Limit */}
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2 rounded-2xl border border-black/10 bg-white px-3.5 py-2.5 dark:border-white/10 dark:bg-[#1B1B24]">
            <span className="text-xs font-bold text-[#606072] dark:text-[#A4A4B5]">
              {t.roundsLabel}
            </span>
            <div className="flex gap-1.5 shrink-0">
              {[2, 3].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => onChangeConfig({strokeRounds: n})}
                  className={`min-h-[36px] rounded-xl px-3 text-xs font-bold transition-colors whitespace-nowrap ${
                    config.strokeRounds === n
                      ? 'bg-[#E6007E] text-white'
                      : 'bg-black/6 text-[#505060] dark:bg-white/10 dark:text-[#B4B4C5]'
                  }`}
                >
                  {t.roundsCount(n)}
                </button>
              ))}
            </div>
          </div>

          {config.drawMode === 'phone' && (
            <div className="flex items-center justify-between gap-2 rounded-2xl border border-black/10 bg-white px-3.5 py-2.5 dark:border-white/10 dark:bg-[#1B1B24]">
              <span className="text-xs font-bold text-[#606072] dark:text-[#A4A4B5]">
                {t.inkLimitLabel}
              </span>
              <div className="flex gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => onChangeConfig({strokeInkLimit: false})}
                  className={`min-h-[36px] rounded-xl px-3 text-xs font-bold transition-colors whitespace-nowrap ${
                    !config.strokeInkLimit
                      ? 'bg-[#00AEEF] text-white'
                      : 'bg-black/6 text-[#505060] dark:bg-white/10 dark:text-[#B4B4C5]'
                  }`}
                >
                  {t.inkLimitOff}
                </button>
                <button
                  type="button"
                  onClick={() => onChangeConfig({strokeInkLimit: true})}
                  className={`min-h-[36px] rounded-xl px-3 text-xs font-bold transition-colors whitespace-nowrap ${
                    config.strokeInkLimit
                      ? 'bg-[#00AEEF] text-white'
                      : 'bg-black/6 text-[#505060] dark:bg-white/10 dark:text-[#B4B4C5]'
                  }`}
                >
                  {t.inkLimitOn}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Bottom Back + Start Match CTA */}
      <div className="shrink-0 flex items-center gap-2.5 pt-3">
        <button
          type="button"
          onClick={onBack}
          className="flex min-h-[54px] min-w-[54px] items-center justify-center rounded-2xl border-2 border-[#141418]/18 bg-white text-[#141418] transition-transform active:scale-95 dark:border-white/18 dark:bg-[#1B1B24] dark:text-white"
          aria-label={t.back}
        >
          <ArrowLeft className="h-5 w-5" />
        </button>

        <button
          type="button"
          onClick={onStartMatch}
          className="oink-btn-shadow flex flex-1 min-h-[54px] items-center justify-center gap-2 rounded-2xl border-2 border-[#141418] bg-[#E6007E] px-6 py-3 font-display text-sm font-bold text-white dark:border-white/25"
        >
          <Play className="h-4 w-4 fill-current shrink-0" />
          <span className="whitespace-nowrap">{t.startMatchBtn}</span>
        </button>
      </div>
    </div>
  );
};

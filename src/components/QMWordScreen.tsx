import React, {useState} from 'react';
import {ArrowRight, Shuffle} from 'lucide-react';
import {Language, RoleMode} from '../types/game';
import {TranslationDict} from '../constants/i18n';
import {
  TOTAL_WORDS_COUNT,
  WORD_CATEGORIES,
  getRandomWordSuggestion,
} from '../constants/dictionary';

interface QMWordScreenProps {
  t: TranslationDict;
  language: Language;
  roleMode: RoleMode;
  qmName: string | null;
  usedWords: string[];
  onConfirmWord: (category: string, secretWord: string) => void;
}

export const QMWordScreen: React.FC<QMWordScreenProps> = ({
  t,
  language,
  roleMode,
  qmName,
  usedWords,
  onConfirmWord,
}) => {
  const [category, setCategory] = useState('');
  const [word, setWord] = useState('');
  const [selectedAutoCatId, setSelectedAutoCatId] = useState<string>('any');

  const handleRandomPair = () => {
    const suggestion = getRandomWordSuggestion(language, undefined, usedWords);
    setCategory(suggestion.category);
    setWord(suggestion.word);
  };

  const handleSelectQuickCat = (catId: string) => {
    const suggestion = getRandomWordSuggestion(language, catId, usedWords);
    setCategory(suggestion.category);
    setWord(suggestion.word);
  };

  const handleSubmitClassic = (e: React.FormEvent) => {
    e.preventDefault();
    if (!category.trim() || !word.trim()) return;
    onConfirmWord(category.trim(), word.trim());
  };

  const handleSubmitAuto = () => {
    const suggestion = getRandomWordSuggestion(
      language,
      selectedAutoCatId === 'any' ? undefined : selectedAutoCatId,
      usedWords
    );
    onConfirmWord(suggestion.category, suggestion.word);
  };

  if (roleMode === 'auto') {
    return (
      <div className="animate-screen-enter flex h-full w-full flex-col justify-between px-4 pt-3 pb-safe md:mx-auto md:max-w-2xl">
        <div className="shrink-0">
          <div className="flex items-baseline justify-between gap-2">
            <h1 className="font-display text-xl font-extrabold tracking-tight">
              {t.autoPickCatTitle}
            </h1>
            <span className="text-xs font-bold text-[#E6007E] tabular-nums shrink-0">
              {t.allCategoriesHint(WORD_CATEGORIES.length, TOTAL_WORDS_COUNT)}
            </span>
          </div>
          <p className="mt-1 text-xs leading-snug text-[#606072] dark:text-[#A4A4B5]">
            {t.autoPickCatSub}
          </p>
        </div>

        {/* Scrollable 16-category grid inside single viewport */}
        <div className="thin-scroll my-3 grid min-h-0 flex-1 grid-cols-2 content-start gap-2 overflow-y-auto pr-0.5 pb-1">
          <button
            type="button"
            onClick={() => setSelectedAutoCatId('any')}
            className={`col-span-2 min-h-[48px] rounded-2xl border-2 px-4 py-2.5 font-display text-sm font-bold transition-all active:scale-[0.98] ${
              selectedAutoCatId === 'any'
                ? 'border-[#141418] bg-[#FFE600] text-[#141418] shadow-[0_3px_0_#141418]'
                : 'border-black/12 bg-white text-[#141418] dark:border-white/15 dark:bg-[#1B1B24] dark:text-white'
            }`}
          >
            {t.anyCategory}
          </button>

          {WORD_CATEGORIES.map((cat) => {
            const active = selectedAutoCatId === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedAutoCatId(cat.id)}
                className={`flex min-h-[48px] flex-col items-center justify-center rounded-2xl border-2 px-2.5 py-2 text-center transition-all active:scale-[0.98] ${
                  active
                    ? 'border-[#141418] bg-[#E6007E] text-white shadow-[0_3px_0_#141418]'
                    : 'border-black/12 bg-white text-[#141418] dark:border-white/15 dark:bg-[#1B1B24] dark:text-[#F5F5F7]'
                }`}
              >
                <span className="text-xs font-extrabold leading-tight">
                  {cat[language]}
                </span>
              </button>
            );
          })}
        </div>

        <div className="shrink-0 pt-2">
          <button
            type="button"
            onClick={handleSubmitAuto}
            className="oink-btn-shadow flex w-full min-h-[54px] items-center justify-center gap-2 rounded-2xl border-2 border-[#141418] bg-[#E6007E] px-6 py-3 font-display text-sm font-bold text-white dark:border-white/25"
          >
            <span>{t.dealCardsBtn}</span>
            <ArrowRight className="h-5 w-5 shrink-0" />
          </button>
        </div>
      </div>
    );
  }

  const canSubmit = Boolean(category.trim() && word.trim());

  return (
    <form
      onSubmit={handleSubmitClassic}
      className="animate-screen-enter flex h-full w-full flex-col justify-between px-4 pt-3 pb-safe md:mx-auto md:max-w-2xl"
    >
      <div className="flex min-h-0 flex-1 flex-col gap-3.5 overflow-y-auto thin-scroll py-1">
        <div className="shrink-0">
          <p className="text-xs font-extrabold text-[#E6007E]">
            {t.qmOnlyHint(qmName ?? '')}
          </p>
          <div className="mt-1.5 flex items-center justify-between gap-2">
            <h1 className="font-display text-xl font-extrabold tracking-tight">
              {t.proceedToWord}
            </h1>
            <button
              type="button"
              onClick={handleRandomPair}
              className="flex min-h-[40px] items-center gap-1.5 rounded-xl border-2 border-[#141418] bg-[#FFE600] px-3 py-1.5 text-xs font-extrabold text-[#141418] transition-transform active:scale-95 whitespace-nowrap shrink-0"
            >
              <Shuffle className="h-3.5 w-3.5" />
              <span>{t.randomWordBtn}</span>
            </button>
          </div>
        </div>

        {/* Category Input */}
        <div className="shrink-0">
          <label className="mb-1 block text-xs font-bold text-[#606072] dark:text-[#A4A4B5]">
            {t.categoryLabel}
          </label>
          <input
            type="text"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            placeholder={t.categoryPlaceholder}
            maxLength={32}
            className="min-h-[48px] w-full rounded-2xl border-2 border-[#141418]/20 bg-white px-4 text-base font-bold text-[#141418] placeholder:text-[#9898AA] focus:border-[#E6007E] focus:outline-none dark:border-white/18 dark:bg-[#1B1B24] dark:text-white"
          />
        </div>

        {/* Secret Word Input */}
        <div className="shrink-0">
          <label className="mb-1 block text-xs font-bold text-[#606072] dark:text-[#A4A4B5]">
            {t.wordLabel}
          </label>
          <input
            type="text"
            value={word}
            onChange={(e) => setWord(e.target.value)}
            placeholder={t.wordPlaceholder}
            maxLength={32}
            className="min-h-[48px] w-full rounded-2xl border-2 border-[#141418]/20 bg-white px-4 text-base font-bold text-[#141418] placeholder:text-[#9898AA] focus:border-[#E6007E] focus:outline-none dark:border-white/18 dark:bg-[#1B1B24] dark:text-white"
          />
        </div>

        {/* Quick tap 16-category inspirations */}
        <div className="flex flex-wrap gap-1.5 pb-1">
          {WORD_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => handleSelectQuickCat(cat.id)}
              className="min-h-[34px] rounded-xl border border-black/12 bg-white px-2.5 py-1 text-xs font-bold text-[#444454] transition-colors hover:border-[#E6007E] hover:text-[#E6007E] active:scale-95 dark:border-white/12 dark:bg-[#1B1B24] dark:text-[#C0C0D0]"
            >
              {cat[language]}
            </button>
          ))}
        </div>
      </div>

      <div className="shrink-0 pt-2">
        <button
          type="submit"
          disabled={!canSubmit}
          className="oink-btn-shadow flex w-full min-h-[54px] items-center justify-center gap-2 rounded-2xl border-2 border-[#141418] bg-[#E6007E] px-6 py-3 font-display text-sm font-bold text-white disabled:opacity-45 dark:border-white/25"
        >
          <span>{canSubmit ? t.dealCardsBtn : t.enterBothWarning}</span>
          {canSubmit && <ArrowRight className="h-5 w-5 shrink-0" />}
        </button>
      </div>
    </form>
  );
};

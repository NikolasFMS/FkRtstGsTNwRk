import React, {useState} from 'react';
import {ArrowRight, Check, Plus, Trash2} from 'lucide-react';
import {PlayerProfile} from '../types/game';
import {MARKER_COLORS, getMarkerById} from '../constants/markers';
import {TranslationDict} from '../constants/i18n';
import {MarkerIcon} from './OinkArt';

interface SetupPlayersScreenProps {
  t: TranslationDict;
  players: PlayerProfile[];
  minPlayers: number;
  onChangePlayers: (players: PlayerProfile[]) => void;
  onNext: () => void;
}

export const SetupPlayersScreen: React.FC<SetupPlayersScreenProps> = ({
  t,
  players,
  minPlayers,
  onChangePlayers,
  onNext,
}) => {
  const [newName, setNewName] = useState('');
  const [colorPickerForId, setColorPickerForId] = useState<string | null>(null);

  const activeCount = players.filter((p) => p.active).length;
  const canProceed = activeCount >= minPlayers;

  const handleAddPlayer = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newName.trim();
    if (!trimmed) return;
    const usedIds = new Set(players.map((p) => p.colorId));
    const nextColor =
      MARKER_COLORS.find((c) => !usedIds.has(c.id)) ??
      MARKER_COLORS[players.length % MARKER_COLORS.length];

    const created: PlayerProfile = {
      id: `p_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      name: trimmed.slice(0, 20),
      colorId: nextColor.id,
      active: true,
    };
    onChangePlayers([...players, created]);
    setNewName('');
  };

  const toggleActive = (id: string) => {
    onChangePlayers(
      players.map((p) => (p.id === id ? {...p, active: !p.active} : p))
    );
  };

  const renamePlayer = (id: string, name: string) => {
    onChangePlayers(
      players.map((p) => (p.id === id ? {...p, name: name.slice(0, 20)} : p))
    );
  };

  const pickColor = (id: string, colorId: string) => {
    onChangePlayers(
      players.map((p) => (p.id === id ? {...p, colorId} : p))
    );
    setColorPickerForId(null);
  };

  const removePlayer = (id: string) => {
    if (players.length <= 3) return;
    onChangePlayers(players.filter((p) => p.id !== id));
  };

  return (
    <div className="animate-screen-enter flex h-full w-full flex-col px-4 pt-3 pb-safe md:mx-auto md:max-w-2xl">
      {/* Compact Header info */}
      <div className="shrink-0">
        <div className="flex items-baseline justify-between gap-2">
          <h1 className="font-display text-xl font-extrabold tracking-tight">
            {t.setupPlayersTitle}
          </h1>
          <span className="text-xs font-bold text-[#666678] dark:text-[#A4A4B5] tabular-nums">
            {t.setupPlayersSub(activeCount, minPlayers)}
          </span>
        </div>
        <p className="mt-1 text-xs text-[#666678] dark:text-[#9898AA]">
          {t.playersSavedNote} · {t.tapColorHint}
        </p>

        {/* Add player bar */}
        <form onSubmit={handleAddPlayer} className="mt-3 flex gap-2">
          <input
            type="text"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder={t.addPlayerPlaceholder}
            maxLength={20}
            className="min-h-[46px] flex-1 rounded-2xl border-2 border-[#141418]/15 bg-white px-4 text-sm font-semibold text-[#141418] placeholder:text-[#8E8EA0] focus:border-[#E6007E] focus:outline-none dark:border-white/15 dark:bg-[#1B1B24] dark:text-white"
          />
          <button
            type="submit"
            disabled={!newName.trim() || players.length >= 12}
            className="flex min-h-[46px] items-center justify-center gap-1.5 rounded-2xl border-2 border-[#141418] bg-[#FFE600] px-4 text-sm font-extrabold text-[#141418] transition-transform active:scale-95 disabled:opacity-40 whitespace-nowrap shrink-0"
          >
            <Plus className="h-4 w-4 stroke-[2.75]" />
            <span>{t.addPlayerBtn}</span>
          </button>
        </form>
      </div>

      {/* Scrollable roster container (page itself never overflows 100dvh) */}
      <div className="thin-scroll mt-3 flex-1 space-y-2 overflow-y-auto pr-0.5 pb-2">
        {players.map((player) => {
          const marker = getMarkerById(player.colorId);
          const isPicking = colorPickerForId === player.id;

          return (
            <div
              key={player.id}
              className={`rounded-2xl border-2 transition-colors ${
                player.active
                  ? 'border-[#141418]/18 bg-white dark:border-white/18 dark:bg-[#1B1B24]'
                  : 'border-dashed border-black/10 bg-black/[0.02] opacity-60 dark:border-white/10 dark:bg-white/[0.02]'
              }`}
            >
              <div className="flex items-center gap-2.5 px-2.5 py-2">
                {/* Active toggle */}
                <button
                  type="button"
                  onClick={() => toggleActive(player.id)}
                  className={`flex h-9 w-9 min-h-[40px] min-w-[40px] shrink-0 items-center justify-center rounded-xl border-2 transition-colors ${
                    player.active
                      ? 'border-[#141418] bg-[#E6007E] text-white'
                      : 'border-[#141418]/25 bg-transparent text-transparent dark:border-white/25'
                  }`}
                  aria-label="Toggle player"
                >
                  <Check className="h-4 w-4 stroke-[3]" />
                </button>

                {/* Marker color selector */}
                <button
                  type="button"
                  onClick={() =>
                    setColorPickerForId(isPicking ? null : player.id)
                  }
                  className="flex h-10 w-10 min-h-[40px] min-w-[40px] shrink-0 items-center justify-center rounded-xl border border-black/10 bg-[#FAFAFC] transition-transform active:scale-90 dark:border-white/10 dark:bg-[#252532]"
                  title={marker.ru}
                >
                  <MarkerIcon colorHex={marker.hex} size={26} />
                </button>

                {/* Inline editable name */}
                <input
                  type="text"
                  value={player.name}
                  onChange={(e) => renamePlayer(player.id, e.target.value)}
                  maxLength={20}
                  className="min-w-0 flex-1 bg-transparent py-1.5 text-sm font-bold text-[#141418] focus:outline-none dark:text-[#F5F5F7]"
                />

                {/* Delete button */}
                {players.length > 3 && (
                  <button
                    type="button"
                    onClick={() => removePlayer(player.id)}
                    className="flex h-9 w-9 min-h-[40px] min-w-[40px] shrink-0 items-center justify-center rounded-xl text-[#8C8C9E] transition-colors hover:bg-black/5 hover:text-[#D91656] dark:hover:bg-white/10"
                    aria-label="Delete player"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </div>

              {/* Inline 12-marker color palette */}
              {isPicking && (
                <div className="grid grid-cols-6 gap-2 border-t border-black/8 px-3 py-2.5 dark:border-white/8">
                  {MARKER_COLORS.map((c) => {
                    const selected = c.id === player.colorId;
                    return (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => pickColor(player.id, c.id)}
                        style={{backgroundColor: c.hex}}
                        className={`flex h-9 items-center justify-center rounded-xl border-2 transition-transform active:scale-90 ${
                          selected
                            ? 'scale-105 border-[#141418] ring-2 ring-[#FFE600] dark:border-white'
                            : 'border-[#141418]/30'
                        }`}
                        aria-label={c.en}
                      >
                        {selected && (
                          <Check
                            className={`h-4 w-4 stroke-[3] ${
                              c.lightText ? 'text-white' : 'text-[#141418]'
                            }`}
                          />
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Bottom fixed thumb CTA */}
      <div className="shrink-0 pt-2">
        <button
          type="button"
          disabled={!canProceed}
          onClick={onNext}
          className="oink-btn-shadow flex w-full min-h-[54px] items-center justify-center gap-2 rounded-2xl border-2 border-[#141418] bg-[#E6007E] px-6 py-3 font-display text-sm font-bold text-white disabled:opacity-45 dark:border-white/25"
        >
          <span>{canProceed ? t.toGameSettings : t.needMorePlayers(minPlayers)}</span>
          {canProceed && <ArrowRight className="h-5 w-5 shrink-0" />}
        </button>
      </div>
    </div>
  );
};

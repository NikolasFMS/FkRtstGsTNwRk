import React, {useState} from 'react';
import {
  BookOpen,
  Download,
  Moon,
  RefreshCw,
  Sliders,
  Smartphone,
  Sun,
  Vibrate,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {AppSettings} from '../types/game';
import {TranslationDict} from '../constants/i18n';
import {CharacterAvatar, ScoreChip} from './OinkArt';

interface SettingsModalProps {
  open: boolean;
  t: TranslationDict;
  settings: AppSettings;
  wakeLockSupported: boolean;
  isInstallable: boolean;
  isInstalled: boolean;
  isIOS: boolean;
  onUpdateSettings: (patch: Partial<AppSettings>) => void;
  onInstallApp: () => void;
  onOpenIOSGuide: () => void;
  onRequestReinstall: () => void;
  onClose: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  open,
  t,
  settings,
  wakeLockSupported,
  isInstallable,
  isInstalled,
  isIOS,
  onUpdateSettings,
  onInstallApp,
  onOpenIOSGuide,
  onRequestReinstall,
  onClose,
}) => {
  const [tab, setTab] = useState<'settings' | 'rules'>('settings');

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/55 backdrop-blur-xs sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div
        className="animate-modal-pop flex max-h-[88dvh] w-full max-w-md flex-col rounded-t-3xl border-t-2 border-x-2 border-[#141418] bg-[#FAFAFC] text-[#141418] sm:rounded-3xl sm:border-2 dark:border-white/20 dark:bg-[#17171F] dark:text-[#F5F5F7]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top bar */}
        <div className="flex items-center justify-between border-b border-black/10 px-5 py-4 dark:border-white/10">
          <h2 className="font-display text-base font-bold tracking-tight">
            {t.settingsTitle}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="flex h-10 w-10 min-h-[44px] min-w-[44px] items-center justify-center rounded-xl bg-black/5 text-[#141418] transition-colors hover:bg-black/10 dark:bg-white/10 dark:text-[#F5F5F7]"
            aria-label={t.close}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Segmented tabs: Settings | Rules */}
        <div className="px-5 pt-3.5">
          <div className="grid grid-cols-2 gap-1.5 rounded-2xl bg-black/6 p-1 dark:bg-white/8">
            <button
              type="button"
              onClick={() => setTab('settings')}
              className={`flex min-h-[40px] items-center justify-center gap-2 rounded-xl text-sm font-bold transition-all whitespace-nowrap ${
                tab === 'settings'
                  ? 'bg-white text-[#141418] shadow-xs dark:bg-[#262633] dark:text-white'
                  : 'text-[#5C5C6B] hover:text-[#141418] dark:text-[#A4A4B5]'
              }`}
            >
              <Sliders className="h-4 w-4" />
              {t.tabSettings}
            </button>
            <button
              type="button"
              onClick={() => setTab('rules')}
              className={`flex min-h-[40px] items-center justify-center gap-2 rounded-xl text-sm font-bold transition-all whitespace-nowrap ${
                tab === 'rules'
                  ? 'bg-white text-[#141418] shadow-xs dark:bg-[#262633] dark:text-white'
                  : 'text-[#5C5C6B] hover:text-[#141418] dark:text-[#A4A4B5]'
              }`}
            >
              <BookOpen className="h-4 w-4" />
              {t.tabRules}
            </button>
          </div>
        </div>

        {/* Scrollable body */}
        <div className="thin-scroll flex-1 overflow-y-auto px-5 py-4 pb-safe">
          {tab === 'settings' ? (
            <div className="space-y-3">
              {/* Theme segmented toggle */}
              <div className="flex items-center justify-between gap-3 rounded-2xl border border-black/10 bg-white px-4 py-3 dark:border-white/10 dark:bg-[#1F1F29]">
                <div className="flex items-center gap-3">
                  {settings.theme === 'dark' ? (
                    <Moon className="h-5 w-5 text-[#FFE838]" />
                  ) : (
                    <Sun className="h-5 w-5 text-[#E6007E]" />
                  )}
                  <span className="text-sm font-bold">{t.themeLabel}</span>
                </div>
                <div className="flex items-center gap-1 rounded-xl bg-black/6 p-1 dark:bg-white/10">
                  <button
                    type="button"
                    onClick={() => onUpdateSettings({theme: 'light'})}
                    className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-all whitespace-nowrap ${
                      settings.theme === 'light'
                        ? 'bg-[#FFE600] text-[#141418] shadow-xs'
                        : 'text-[#646474] dark:text-[#A4A4B5]'
                    }`}
                  >
                    {t.themeLight}
                  </button>
                  <button
                    type="button"
                    onClick={() => onUpdateSettings({theme: 'dark'})}
                    className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-all whitespace-nowrap ${
                      settings.theme === 'dark'
                        ? 'bg-[#E6007E] text-white shadow-xs'
                        : 'text-[#646474] dark:text-[#A4A4B5]'
                    }`}
                  >
                    {t.themeDark}
                  </button>
                </div>
              </div>

              {/* Keep Screen Awake */}
              <ToggleRow
                icon={<Smartphone className="h-5 w-5 text-[#00AEEF]" />}
                title={t.keepAwakeLabel}
                subtitle={wakeLockSupported ? t.keepAwakeDesc : t.keepAwakeUnsupported}
                checked={settings.keepScreenAwake}
                disabled={!wakeLockSupported}
                onChange={(val) => onUpdateSettings({keepScreenAwake: val})}
              />

              {/* Sound */}
              <ToggleRow
                icon={
                  settings.soundEnabled ? (
                    <Volume2 className="h-5 w-5 text-[#E6007E]" />
                  ) : (
                    <VolumeX className="h-5 w-5 text-[#888898]" />
                  )
                }
                title={t.soundLabel}
                subtitle={t.soundDesc}
                checked={settings.soundEnabled}
                onChange={(val) => onUpdateSettings({soundEnabled: val})}
              />

              {/* Haptics */}
              <ToggleRow
                icon={<Vibrate className="h-5 w-5 text-[#FF7A00]" />}
                title={t.hapticsLabel}
                subtitle={t.hapticsDesc}
                checked={settings.hapticsEnabled}
                onChange={(val) => onUpdateSettings({hapticsEnabled: val})}
              />

              {/* PWA Install & Reinstall preserving saves */}
              <div className="pt-2">
                <p className="mb-2 text-xs font-bold text-[#666678] dark:text-[#9898AA]">
                  {t.pwaSectionTitle}
                </p>

                <div className="space-y-2.5">
                  {!isInstalled && (isInstallable || isIOS) && (
                    <button
                      type="button"
                      onClick={() => {
                        if (isInstallable) {
                          onInstallApp();
                        } else {
                          onOpenIOSGuide();
                        }
                      }}
                      className="oink-btn-shadow flex w-full min-h-[48px] items-center justify-center gap-2 rounded-2xl border-2 border-[#141418] bg-[#FFE600] px-4 py-3 text-sm font-extrabold text-[#141418]"
                    >
                      <Download className="h-4 w-4 shrink-0" />
                      <span>{t.installApp}</span>
                    </button>
                  )}

                  <div className="rounded-2xl border border-black/10 bg-white p-4 dark:border-white/10 dark:bg-[#1F1F29]">
                    <button
                      type="button"
                      onClick={onRequestReinstall}
                      className="flex w-full min-h-[44px] items-center justify-center gap-2 rounded-xl border-2 border-[#141418]/15 bg-[#F2F2F6] px-4 py-2.5 text-sm font-bold text-[#141418] transition-colors hover:border-[#E6007E] hover:text-[#E6007E] active:scale-[0.98] dark:border-white/15 dark:bg-[#2A2A38] dark:text-[#F5F5F7]"
                    >
                      <RefreshCw className="h-4 w-4 shrink-0" />
                      <span>{t.reinstallBtn}</span>
                    </button>
                    <p className="mt-2 text-xs leading-relaxed text-[#666678] dark:text-[#9898AA]">
                      {t.reinstallDesc}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <p className="text-sm font-medium leading-relaxed text-[#383846] dark:text-[#CFCFDA]">
                {t.rulesGoal}
              </p>

              {/* 3 Roles from Page 3 */}
              <div className="space-y-2.5">
                <div className="flex items-start gap-3 rounded-2xl border border-black/10 bg-white p-3.5 dark:border-white/10 dark:bg-[#1F1F29]">
                  <CharacterAvatar role="qm" size={48} className="shrink-0" />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-sm font-extrabold">{t.rulesRoleQM}</h3>
                      <ScoreChip value={2} size={26} />
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-[#585868] dark:text-[#A4A4B5]">
                      {t.rulesRoleQMDesc}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3 rounded-2xl border border-black/10 bg-white p-3.5 dark:border-white/10 dark:bg-[#1F1F29]">
                  <CharacterAvatar role="fake" size={48} mood="smirk" className="shrink-0" />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-sm font-extrabold">{t.rulesRoleFake}</h3>
                      <ScoreChip value={2} size={26} />
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-[#585868] dark:text-[#A4A4B5]">
                      {t.rulesRoleFakeDesc}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3 rounded-2xl border border-black/10 bg-white p-3.5 dark:border-white/10 dark:bg-[#1F1F29]">
                  <CharacterAvatar role="artist" size={48} className="shrink-0" />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-sm font-extrabold">{t.rulesRoleArtist}</h3>
                      <ScoreChip value={1} size={26} />
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-[#585868] dark:text-[#A4A4B5]">
                      {t.rulesRoleArtistDesc}
                    </p>
                  </div>
                </div>
              </div>

              {/* Official One-Mark Rule Clarification (English/Japanese Oink Games rules) */}
              <div className="rounded-2xl border-2 border-[#141418] bg-[#FFE600] p-4 text-[#141418]">
                <h3 className="font-display text-xs font-extrabold">
                  {t.rulesOneStrokeTitle}
                </h3>
                <p className="mt-1.5 text-xs font-medium leading-relaxed text-[#141418]/90">
                  {t.rulesOneStrokeDesc}
                </p>
              </div>

              {/* 4 steps */}
              <div className="rounded-2xl border border-black/10 bg-white p-4 dark:border-white/10 dark:bg-[#1F1F29]">
                <h3 className="font-display text-xs font-bold text-[#E6007E]">
                  {t.rulesStepsTitle}
                </h3>
                <ol className="mt-2.5 space-y-2 text-xs leading-relaxed text-[#383846] dark:text-[#CFCFDA]">
                  {t.rulesSteps.map((step, i) => (
                    <li key={i} className="flex gap-2.5">
                      <span className="font-mono-num font-bold text-[#E6007E]">
                        {i + 1}.
                      </span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

interface ToggleRowProps {
  icon: React.ReactNode;
  title: string;
  subtitle: string;
  checked: boolean;
  disabled?: boolean;
  onChange: (checked: boolean) => void;
}

const ToggleRow: React.FC<ToggleRowProps> = ({
  icon,
  title,
  subtitle,
  checked,
  disabled = false,
  onChange,
}) => (
  <button
    type="button"
    disabled={disabled}
    onClick={() => onChange(!checked)}
    className="flex w-full min-h-[58px] items-center justify-between gap-3 rounded-2xl border border-black/10 bg-white px-4 py-3 text-left transition-colors hover:border-black/20 disabled:opacity-50 dark:border-white/10 dark:bg-[#1F1F29] dark:hover:border-white/20"
  >
    <div className="flex items-center gap-3 min-w-0">
      <span className="shrink-0">{icon}</span>
      <div className="min-w-0">
        <div className="text-sm font-bold leading-tight">{title}</div>
        <div className="mt-0.5 text-xs leading-snug text-[#666678] dark:text-[#9898AA]">
          {subtitle}
        </div>
      </div>
    </div>
    <span
      role="switch"
      aria-checked={checked}
      className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full border-2 border-[#141418]/20 transition-colors dark:border-white/20 ${
        checked ? 'bg-[#E6007E]' : 'bg-black/12 dark:bg-white/15'
      }`}
    >
      <span
        className={`inline-block h-5 w-5 rounded-full bg-white shadow-sm transition-transform duration-200 ${
          checked ? 'translate-x-5.5' : 'translate-x-0.5'
        }`}
      />
    </span>
  </button>
);

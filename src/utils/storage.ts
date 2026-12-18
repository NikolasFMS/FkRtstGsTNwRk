import {AppSettings, GameConfig, GameState, PlayerProfile} from '../types/game';

/**
 * STRICT NAMESPACE ISOLATION FOR GITHUB PAGES:
 * Every key is prefixed with `fake_artist_ny_v1__` so this app NEVER collides with,
 * reads, overwrites, or deletes data belonging to other apps hosted on the same
 * `username.github.io` origin.
 */
const STORAGE_PREFIX = 'fake_artist_ny_v1__';
const KEY_GAME = `${STORAGE_PREFIX}game_state`;
const KEY_PLAYERS = `${STORAGE_PREFIX}saved_players`;
const KEY_SETTINGS = `${STORAGE_PREFIX}settings`;
const KEY_CONFIG = `${STORAGE_PREFIX}last_config`;

export const DEFAULT_SETTINGS: AppSettings = {
  theme: 'light',
  language: 'ru',
  soundEnabled: true,
  hapticsEnabled: true,
  keepScreenAwake: true,
};

export const DEFAULT_CONFIG: GameConfig = {
  drawMode: 'paper',
  roleMode: 'classic',
  targetScore: 5,
  turnTimerSec: 0,
  strokeRounds: 2,
  strokeInkLimit: false,
};

export const DEFAULT_PLAYERS: PlayerProfile[] = [
  {id: 'p1', name: 'Анна', colorId: 'red', active: true},
  {id: 'p2', name: 'Максим', colorId: 'cyan', active: true},
  {id: 'p3', name: 'Елена', colorId: 'orange', active: true},
  {id: 'p4', name: 'Дмитрий', colorId: 'emerald', active: true},
  {id: 'p5', name: 'София', colorId: 'purple', active: true},
];

function safeRead<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWrite<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Quota or private mode — fail gracefully without crashing
  }
}

export function loadSettings(): AppSettings {
  const stored = safeRead<Partial<AppSettings>>(KEY_SETTINGS, {});
  return {...DEFAULT_SETTINGS, ...stored};
}

export function saveSettings(settings: AppSettings): void {
  safeWrite(KEY_SETTINGS, settings);
}

export function loadSavedPlayers(): PlayerProfile[] {
  const list = safeRead<PlayerProfile[]>(KEY_PLAYERS, DEFAULT_PLAYERS);
  return Array.isArray(list) && list.length > 0 ? list : DEFAULT_PLAYERS;
}

export function savePlayers(players: PlayerProfile[]): void {
  safeWrite(KEY_PLAYERS, players);
}

export function loadLastConfig(): GameConfig {
  const stored = safeRead<Partial<GameConfig>>(KEY_CONFIG, {});
  return {...DEFAULT_CONFIG, ...stored};
}

export function saveLastConfig(config: GameConfig): void {
  safeWrite(KEY_CONFIG, config);
}

export function loadSavedGame(): GameState | null {
  const state = safeRead<GameState | null>(KEY_GAME, null);
  if (!state || !state.phase || state.phase === 'HOME') return null;
  return state;
}

export function saveGame(state: GameState | null): void {
  try {
    if (!state || state.phase === 'HOME') {
      window.localStorage.removeItem(KEY_GAME);
    } else {
      window.localStorage.setItem(KEY_GAME, JSON.stringify({...state, updatedAt: Date.now()}));
    }
  } catch {
    // Ignore storage quota issues
  }
}

export function clearSavedGameOnly(): void {
  try {
    window.localStorage.removeItem(KEY_GAME);
  } catch {
    // Ignore
  }
}

/**
 * Safely reinstalls/refreshes ONLY this app's Service Worker and caches on GitHub Pages
 * while preserving all saved game state, player roster, and settings — and NEVER touching
 * other apps hosted on the same `username.github.io` domain.
 */
export async function reinstallAppPreservingSaves(
  currentGame: GameState | null,
  currentPlayers: PlayerProfile[],
  currentSettings: AppSettings,
  currentConfig: GameConfig
): Promise<void> {
  // 1. Explicitly flush & lock all saves into isolated localStorage keys
  saveSettings(currentSettings);
  savePlayers(currentPlayers);
  saveLastConfig(currentConfig);
  if (currentGame && currentGame.phase !== 'HOME') {
    saveGame(currentGame);
  }

  // Compute this app's exact base URL scope (e.g. https://user.github.io/fake-artist-ny/)
  const appScopeUrl = new URL('./', window.location.href).href;

  // 2. Unregister ONLY Service Workers scoped to THIS app
  if ('serviceWorker' in navigator) {
    try {
      const registrations = await navigator.serviceWorker.getRegistrations();
      await Promise.all(
        registrations
          .filter((reg) => {
            const scope = reg.scope.endsWith('/') ? reg.scope : `${reg.scope}/`;
            return scope === appScopeUrl || scope.startsWith(appScopeUrl);
          })
          .map((reg) => reg.unregister())
      );
    } catch {
      // Ignore SW errors
    }
  }

  // 3. Delete ONLY CacheStorage buckets belonging to THIS app (matched by our cacheId or scope)
  if ('caches' in window) {
    try {
      const cacheNames = await window.caches.keys();
      await Promise.all(
        cacheNames
          .filter(
            (name) =>
              name.includes('fake-artist-ny') ||
              name.includes(window.location.pathname.replace(/\/+$/, '') || '__never__')
          )
          .map((name) => window.caches.delete(name))
      );
    } catch {
      // Ignore cache API errors
    }
  }

  // 4. Clean reload to fetch fresh assets & re-register fresh SW while restoring saved state
  window.location.reload();
}

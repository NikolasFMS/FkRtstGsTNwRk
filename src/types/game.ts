export type Language = 'ru' | 'en';
export type Theme = 'light' | 'dark';
export type DrawMode = 'paper' | 'phone';
export type RoleMode = 'classic' | 'auto';

export type GamePhase =
  | 'HOME'
  | 'SETUP_PLAYERS'
  | 'SETUP_RULES'
  | 'QM_SELECT'
  | 'QM_WORD'
  | 'PASS_REVEAL'
  | 'DRAW_ORDER'
  | 'DRAWING'
  | 'FINAL_ART'
  | 'VOTE_COUNTDOWN'
  | 'VOTING'
  | 'REVEAL_FAKE'
  | 'ROUND_SUMMARY'
  | 'VICTORY';

export interface PlayerProfile {
  id: string;
  name: string;
  colorId: string;
  active: boolean;
}

export interface MatchPlayer {
  id: string;
  name: string;
  colorId: string;
  score: number;
}

export interface StrokePoint {
  x: number; // Normalized 0..1 relative to canvas width
  y: number; // Normalized 0..1 relative to canvas height
}

export interface DrawingStroke {
  id: string;
  playerId: string;
  colorHex: string;
  round: number;
  points: StrokePoint[];
}

export interface Masterpiece {
  roundNumber: number;
  title: string;
  category: string;
  word: string;
  strokes: DrawingStroke[];
  fakeArtistName: string;
}

export interface GameConfig {
  drawMode: DrawMode;
  roleMode: RoleMode;
  targetScore: number;
  turnTimerSec: number; // 0 = off
  strokeRounds: number; // 2 (official) or 3
  strokeInkLimit: boolean; // Optional ink length cap per stroke in Phone Mode
}

export interface RoundState {
  roundNumber: number;
  qmPlayerId: string | null; // null in auto mode
  fakeArtistId: string;
  category: string;
  secretWord: string;
  artistOrder: string[]; // player IDs who participate in drawing
  revealIndex: number;
  revealOpened: boolean; // true after holding button to open the secret word screen
  drawOrder: string[]; // artist IDs rotated to start from QM's chosen first artist
  currentDrawRound: number; // 1..config.strokeRounds
  currentTurnIndex: number; // 0..drawOrder.length - 1
  strokes: DrawingStroke[];
  votes: Record<string, number>; // artistId -> vote count
  accusedPlayerId: string | null;
  isTie: boolean;
  fakeCaught: boolean;
  fakeGuessedCorrectly: boolean | null;
  roundAwarded: Record<string, number>;
  masterpieceTitle: string;
}

export interface GameState {
  phase: GamePhase;
  config: GameConfig;
  players: MatchPlayer[];
  qmRotationIndex: number;
  round: RoundState | null;
  masterpieces: Masterpiece[];
  usedWords?: string[];
  updatedAt: number;
}

export interface AppSettings {
  theme: Theme;
  language: Language;
  soundEnabled: boolean;
  hapticsEnabled: boolean;
  keepScreenAwake: boolean;
}

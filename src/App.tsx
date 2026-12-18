import {useCallback, useEffect, useState} from 'react';
import {
  AppSettings,
  DrawingStroke,
  GameConfig,
  GameState,
  MatchPlayer,
  PlayerProfile,
  RoundState,
} from './types/game';
import {TRANSLATIONS} from './constants/i18n';
import {
  clearSavedGameOnly,
  loadLastConfig,
  loadSavedGame,
  loadSavedPlayers,
  loadSettings,
  reinstallAppPreservingSaves,
  saveGame,
  saveLastConfig,
  savePlayers,
  saveSettings,
} from './utils/storage';
import {
  playCountdownTick,
  playHoldStart,
  playRevealSuccess,
  playScoreAward,
  playStrokeComplete,
  playTap,
  playTimerWarning,
  playVictoryFanfare,
} from './utils/feedback';
import {useWakeLock} from './hooks/useWakeLock';
import {usePWAInstall} from './hooks/usePWAInstall';
import {AppHeader} from './components/AppHeader';
import {ConfirmModal} from './components/ConfirmModal';
import {SettingsModal} from './components/SettingsModal';
import {HomeScreen} from './components/HomeScreen';
import {SetupPlayersScreen} from './components/SetupPlayersScreen';
import {SetupRulesScreen} from './components/SetupRulesScreen';
import {QMSelectScreen} from './components/QMSelectScreen';
import {QMWordScreen} from './components/QMWordScreen';
import {PassRevealScreen} from './components/PassRevealScreen';
import {DrawOrderScreen} from './components/DrawOrderScreen';
import {DrawingScreen} from './components/DrawingScreen';
import {FinalArtScreen} from './components/FinalArtScreen';
import {VoteCountdownScreen} from './components/VoteCountdownScreen';
import {VotingScreen} from './components/VotingScreen';
import {RevealFakeScreen} from './components/RevealFakeScreen';
import {RoundSummaryScreen} from './components/RoundSummaryScreen';
import {VictoryScreen} from './components/VictoryScreen';

function createInitialRound(
  roundNumber: number,
  players: MatchPlayer[],
  qmIndex: number,
  roleMode: GameConfig['roleMode']
): RoundState {
  const qmPlayerId =
    roleMode === 'classic' ? players[qmIndex % players.length].id : null;
  const artistOrder = players
    .filter((p) => p.id !== qmPlayerId)
    .map((p) => p.id);

  return {
    roundNumber,
    qmPlayerId,
    fakeArtistId: artistOrder[0] ?? players[0].id,
    category: '',
    secretWord: '',
    artistOrder,
    revealIndex: 0,
    revealOpened: false,
    drawOrder: artistOrder,
    currentDrawRound: 1,
    currentTurnIndex: 0,
    strokes: [],
    votes: {},
    accusedPlayerId: null,
    isTie: false,
    fakeCaught: false,
    fakeGuessedCorrectly: null,
    roundAwarded: {},
    masterpieceTitle: '',
  };
}

export default function App() {
  const [settings, setSettings] = useState<AppSettings>(() => loadSettings());
  const [savedPlayers, setSavedPlayers] = useState<PlayerProfile[]>(() =>
    loadSavedPlayers()
  );
  const [config, setConfig] = useState<GameConfig>(() => loadLastConfig());

  const [persistedGame, setPersistedGame] = useState<GameState | null>(() =>
    loadSavedGame()
  );
  const [activeGame, setActiveGame] = useState<GameState | null>(null);
  const [setupStep, setSetupStep] = useState<'NONE' | 'PLAYERS' | 'RULES'>('NONE');

  // Modals (strictly for confirmations, settings, and iOS install guide)
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [exitModalOpen, setExitModalOpen] = useState(false);
  const [aboutHomeModalOpen, setAboutHomeModalOpen] = useState(false);
  const [deleteSavedModalOpen, setDeleteSavedModalOpen] = useState(false);
  const [reinstallModalOpen, setReinstallModalOpen] = useState(false);
  const [finishEarlyModalOpen, setFinishEarlyModalOpen] = useState(false);
  const [reinstalling, setReinstalling] = useState(false);
  const [iosGuideOpen, setIosGuideOpen] = useState(false);

  const t = TRANSLATIONS[settings.language];
  const {isSupported: wakeLockSupported} = useWakeLock(settings.keepScreenAwake);
  const {isInstallable, isInstalled, isIOS, install} = usePWAInstall();

  // Apply Light / Dark theme class and iPhone dynamic status-bar color
  useEffect(() => {
    const root = document.documentElement;
    if (settings.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    const metaTheme = document.getElementById('meta-theme-color');
    if (metaTheme) {
      metaTheme.setAttribute(
        'content',
        settings.theme === 'dark' ? '#101014' : '#FAFAFC'
      );
    }
    saveSettings(settings);
  }, [settings]);

  useEffect(() => {
    savePlayers(savedPlayers);
  }, [savedPlayers]);

  useEffect(() => {
    saveLastConfig(config);
  }, [config]);

  const commitGame = useCallback((next: GameState | null) => {
    setActiveGame(next);
    if (next && next.phase !== 'HOME') {
      saveGame(next);
      setPersistedGame(next);
    }
  }, []);

  // Accidental reload / close protection whenever a match is live
  useEffect(() => {
    const isPlaying =
      activeGame !== null &&
      activeGame.phase !== 'HOME' &&
      activeGame.phase !== 'VICTORY';
    if (!isPlaying) return;

    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [activeGame]);

  const tapFeedback = useCallback(
    () => playTap(settings.soundEnabled, settings.hapticsEnabled),
    [settings.soundEnabled, settings.hapticsEnabled]
  );

  const handleUpdateSettings = (patch: Partial<AppSettings>) => {
    tapFeedback();
    setSettings((prev) => ({...prev, ...patch}));
  };

  const handleToggleLanguage = () => {
    tapFeedback();
    setSettings((prev) => ({
      ...prev,
      language: prev.language === 'ru' ? 'en' : 'ru',
    }));
  };

  const handleLogoClick = () => {
    tapFeedback();
    if (activeGame || setupStep !== 'NONE') {
      setExitModalOpen(true);
    } else {
      setAboutHomeModalOpen(true);
    }
  };

  const handleExitToHome = () => {
    tapFeedback();
    setExitModalOpen(false);
    setActiveGame(null);
    setSetupStep('NONE');
  };

  const handleStartNewFlow = () => {
    tapFeedback();
    setActiveGame(null);
    setSetupStep('PLAYERS');
  };

  const handleContinueSaved = () => {
    if (!persistedGame) return;
    tapFeedback();
    setSetupStep('NONE');
    // Safely normalize legacy saved games that might lack newly added fields
    const normalized: GameState = {
      ...persistedGame,
      config: {
        ...persistedGame.config,
        strokeInkLimit: Boolean(persistedGame.config.strokeInkLimit),
      },
      round: persistedGame.round
        ? {
            ...persistedGame.round,
            revealOpened: Boolean(persistedGame.round.revealOpened),
          }
        : null,
    };
    setActiveGame(normalized);
  };

  const handleConfirmDeleteSaved = () => {
    tapFeedback();
    clearSavedGameOnly();
    setPersistedGame(null);
    setDeleteSavedModalOpen(false);
  };

  const handleConfirmReinstall = async () => {
    setReinstalling(true);
    await reinstallAppPreservingSaves(
      activeGame ?? persistedGame,
      savedPlayers,
      settings,
      config
    );
  };

  const handleStartMatch = () => {
    const participating = savedPlayers.filter((p) => p.active);
    if (participating.length < 3) return;

    const effectiveConfig: GameConfig = {
      ...config,
      roleMode: participating.length < 4 ? 'auto' : config.roleMode,
    };

    const matchPlayers: MatchPlayer[] = participating.map((p) => ({
      id: p.id,
      name: p.name.trim() || 'Player',
      colorId: p.colorId,
      score: 0,
    }));

    const firstRound = createInitialRound(
      1,
      matchPlayers,
      0,
      effectiveConfig.roleMode
    );

    tapFeedback();
    setSetupStep('NONE');
    commitGame({
      phase: 'QM_SELECT',
      config: effectiveConfig,
      players: matchPlayers,
      qmRotationIndex: 0,
      round: firstRound,
      masterpieces: [],
      usedWords: [],
      updatedAt: Date.now(),
    });
  };

  const handleSelectQm = (qmId: string) => {
    if (!activeGame || !activeGame.round) return;
    tapFeedback();
    const qmIdx = activeGame.players.findIndex((p) => p.id === qmId);
    const artistOrder = activeGame.players
      .filter((p) => p.id !== qmId)
      .map((p) => p.id);

    commitGame({
      ...activeGame,
      qmRotationIndex: qmIdx >= 0 ? qmIdx : activeGame.qmRotationIndex,
      round: {
        ...activeGame.round,
        qmPlayerId: qmId,
        artistOrder,
        drawOrder: artistOrder,
      },
    });
  };

  const handleProceedToWord = () => {
    if (!activeGame) return;
    tapFeedback();
    commitGame({...activeGame, phase: 'QM_WORD'});
  };

  const handleConfirmWord = (category: string, secretWord: string) => {
    if (!activeGame || !activeGame.round) return;
    tapFeedback();
    const artists = activeGame.round.artistOrder;
    const fakeArtistId = artists[Math.floor(Math.random() * artists.length)];
    const prevUsed = activeGame.usedWords ?? [];
    const nextUsed = prevUsed.includes(secretWord)
      ? prevUsed
      : [...prevUsed, secretWord];

    commitGame({
      ...activeGame,
      phase: 'PASS_REVEAL',
      usedWords: nextUsed,
      round: {
        ...activeGame.round,
        category,
        secretWord,
        fakeArtistId,
        revealIndex: 0,
        revealOpened: false,
      },
    });
  };

  // Step 1A -> Step 1B: Hold button completes -> opens dedicated Secret Word Screen
  const handleOpenSecretCard = () => {
    if (!activeGame || !activeGame.round) return;
    playRevealSuccess(settings.soundEnabled, settings.hapticsEnabled);
    commitGame({
      ...activeGame,
      round: {...activeGame.round, revealOpened: true},
    });
  };

  // Step 1B -> Next player's Sealed Screen (or Draw Order)
  const handleNextRevealPlayer = () => {
    if (!activeGame || !activeGame.round) return;
    tapFeedback();
    const nextIndex = activeGame.round.revealIndex + 1;
    if (nextIndex < activeGame.round.artistOrder.length) {
      commitGame({
        ...activeGame,
        round: {
          ...activeGame.round,
          revealIndex: nextIndex,
          revealOpened: false,
        },
      });
    } else {
      commitGame({
        ...activeGame,
        phase: 'DRAW_ORDER',
        round: {
          ...activeGame.round,
          revealOpened: false,
        },
      });
    }
  };

  const handleStartDrawing = (firstArtistId: string) => {
    if (!activeGame || !activeGame.round) return;
    tapFeedback();
    const order = activeGame.round.artistOrder;
    const startIdx = Math.max(0, order.indexOf(firstArtistId));
    const rotated = [...order.slice(startIdx), ...order.slice(0, startIdx)];

    commitGame({
      ...activeGame,
      phase: 'DRAWING',
      round: {
        ...activeGame.round,
        drawOrder: rotated,
        currentDrawRound: 1,
        currentTurnIndex: 0,
        strokes: [],
      },
    });
  };

  // Drawing Turn Complete -> next artist, next lap, OR dedicated FINAL_ART screen
  const handleCompleteDrawingTurn = (newStroke?: DrawingStroke) => {
    if (!activeGame || !activeGame.round) return;
    playStrokeComplete(settings.soundEnabled, settings.hapticsEnabled);

    const round = activeGame.round;
    const nextStrokes = newStroke ? [...round.strokes, newStroke] : round.strokes;
    const nextTurnIdx = round.currentTurnIndex + 1;

    if (nextTurnIdx < round.drawOrder.length) {
      commitGame({
        ...activeGame,
        round: {
          ...round,
          strokes: nextStrokes,
          currentTurnIndex: nextTurnIdx,
        },
      });
      return;
    }

    if (round.currentDrawRound < activeGame.config.strokeRounds) {
      commitGame({
        ...activeGame,
        round: {
          ...round,
          strokes: nextStrokes,
          currentDrawRound: round.currentDrawRound + 1,
          currentTurnIndex: 0,
        },
      });
      return;
    }

    // All drawing laps done -> dedicated Final Masterpiece stage before Voting!
    commitGame({
      ...activeGame,
      phase: 'FINAL_ART',
      round: {
        ...round,
        strokes: nextStrokes,
      },
    });
  };

  const handleProceedFromFinalArtToCountdown = () => {
    if (!activeGame || !activeGame.round) return;
    tapFeedback();
    commitGame({
      ...activeGame,
      phase: 'VOTE_COUNTDOWN',
    });
  };

  const handleProceedFromCountdownToTally = () => {
    if (!activeGame || !activeGame.round) return;
    tapFeedback();
    commitGame({
      ...activeGame,
      phase: 'VOTING',
      round: {
        ...activeGame.round,
        votes: {},
      },
    });
  };

  const handleConfirmVotes = (votes: Record<string, number>) => {
    if (!activeGame || !activeGame.round) return;
    playRevealSuccess(settings.soundEnabled, settings.hapticsEnabled);

    const round = activeGame.round;
    let maxVotes = 0;
    let leaders: string[] = [];

    for (const artistId of round.artistOrder) {
      const v = votes[artistId] ?? 0;
      if (v > maxVotes) {
        maxVotes = v;
        leaders = [artistId];
      } else if (v === maxVotes && v > 0) {
        leaders.push(artistId);
      }
    }

    const isTie = leaders.length !== 1;
    const accusedPlayerId = !isTie ? leaders[0] : null;
    const fakeCaught = accusedPlayerId === round.fakeArtistId;

    commitGame({
      ...activeGame,
      phase: 'REVEAL_FAKE',
      round: {
        ...round,
        votes,
        accusedPlayerId,
        isTie,
        fakeCaught,
        fakeGuessedCorrectly: null,
      },
    });
  };

  const awardPointsAndSummarize = (fakeWins: boolean, guessedCorrectly: boolean | null) => {
    if (!activeGame || !activeGame.round) return;
    playScoreAward(settings.soundEnabled, settings.hapticsEnabled);

    const round = activeGame.round;
    const awarded: Record<string, number> = {};

    for (const p of activeGame.players) {
      if (fakeWins) {
        if (p.id === round.fakeArtistId || p.id === round.qmPlayerId) {
          awarded[p.id] = 2;
        } else {
          awarded[p.id] = 0;
        }
      } else {
        if (p.id !== round.fakeArtistId && p.id !== round.qmPlayerId) {
          awarded[p.id] = 1;
        } else {
          awarded[p.id] = 0;
        }
      }
    }

    const updatedPlayers = activeGame.players.map((p) => ({
      ...p,
      score: p.score + (awarded[p.id] ?? 0),
    }));

    commitGame({
      ...activeGame,
      phase: 'ROUND_SUMMARY',
      players: updatedPlayers,
      round: {
        ...round,
        fakeGuessedCorrectly: guessedCorrectly,
        roundAwarded: awarded,
      },
    });
  };

  const handleMasterpieceTitleChange = (title: string) => {
    if (!activeGame || !activeGame.round) return;
    commitGame({
      ...activeGame,
      round: {...activeGame.round, masterpieceTitle: title},
    });
  };

  const collectMasterpieces = (game: GameState) => {
    const round = game.round;
    if (!round || game.config.drawMode !== 'phone' || round.strokes.length === 0) {
      return game.masterpieces;
    }
    const alreadySaved = game.masterpieces.some(
      (m) => m.roundNumber === round.roundNumber
    );
    if (alreadySaved) return game.masterpieces;
    return [
      ...game.masterpieces,
      {
        roundNumber: round.roundNumber,
        title: round.masterpieceTitle.trim() || round.secretWord,
        category: round.category,
        word: round.secretWord,
        strokes: round.strokes,
        fakeArtistName:
          game.players.find((p) => p.id === round.fakeArtistId)?.name ?? '',
      },
    ];
  };

  const enterVictoryScreen = (game: GameState) => {
    playVictoryFanfare(settings.soundEnabled, settings.hapticsEnabled);
    const nextMasterpieces = collectMasterpieces(game);
    const victoryState: GameState = {
      ...game,
      phase: 'VICTORY',
      masterpieces: nextMasterpieces,
      updatedAt: Date.now(),
    };
    clearSavedGameOnly();
    setPersistedGame(null);
    setActiveGame(victoryState);
  };

  const handleAdvanceAfterSummary = () => {
    if (!activeGame || !activeGame.round) return;
    const round = activeGame.round;
    const hasWinner = activeGame.players.some(
      (p) => p.score >= activeGame.config.targetScore
    );

    if (hasWinner) {
      enterVictoryScreen(activeGame);
      return;
    }

    tapFeedback();
    const nextMasterpieces = collectMasterpieces(activeGame);
    const nextQmIndex = (activeGame.qmRotationIndex + 1) % activeGame.players.length;
    const nextRound = createInitialRound(
      round.roundNumber + 1,
      activeGame.players,
      nextQmIndex,
      activeGame.config.roleMode
    );

    commitGame({
      ...activeGame,
      phase: 'QM_SELECT',
      qmRotationIndex: nextQmIndex,
      round: nextRound,
      masterpieces: nextMasterpieces,
    });
  };

  const handleConfirmFinishEarly = () => {
    setFinishEarlyModalOpen(false);
    if (!activeGame) return;
    enterVictoryScreen(activeGame);
  };

  const handlePlayAgainSamePlayers = () => {
    if (!activeGame) return;
    tapFeedback();
    const resetPlayers = activeGame.players.map((p) => ({...p, score: 0}));
    const firstRound = createInitialRound(
      1,
      resetPlayers,
      0,
      activeGame.config.roleMode
    );
    commitGame({
      phase: 'QM_SELECT',
      config: activeGame.config,
      players: resetPlayers,
      qmRotationIndex: 0,
      round: firstRound,
      masterpieces: [],
      usedWords: activeGame.usedWords ?? [],
      updatedAt: Date.now(),
    });
  };

  const renderMainScreen = () => {
    if (!activeGame) {
      if (setupStep === 'PLAYERS') {
        return (
          <SetupPlayersScreen
            t={t}
            players={savedPlayers}
            minPlayers={3}
            onChangePlayers={(next) => {
              setSavedPlayers(next);
            }}
            onNext={() => {
              tapFeedback();
              const activeCount = savedPlayers.filter((p) => p.active).length;
              if (activeCount < 4 && config.roleMode === 'classic') {
                setConfig((prev) => ({...prev, roleMode: 'auto'}));
              }
              setSetupStep('RULES');
            }}
          />
        );
      }

      if (setupStep === 'RULES') {
        const activeCount = savedPlayers.filter((p) => p.active).length;
        return (
          <SetupRulesScreen
            t={t}
            config={config}
            activePlayersCount={activeCount}
            onChangeConfig={(patch) => {
              tapFeedback();
              setConfig((prev) => ({...prev, ...patch}));
            }}
            onBack={() => {
              tapFeedback();
              setSetupStep('PLAYERS');
            }}
            onStartMatch={handleStartMatch}
          />
        );
      }

      return (
        <HomeScreen
          t={t}
          savedGame={persistedGame}
          isInstallable={isInstallable}
          isInstalled={isInstalled}
          isIOS={isIOS}
          onStartNew={handleStartNewFlow}
          onContinue={handleContinueSaved}
          onRequestDeleteSaved={() => {
            tapFeedback();
            setDeleteSavedModalOpen(true);
          }}
          onInstallApp={() => {
            tapFeedback();
            install();
          }}
          onOpenIOSGuide={() => {
            tapFeedback();
            setIosGuideOpen(true);
          }}
        />
      );
    }

    const round = activeGame.round;
    const playerById = (id: string) =>
      activeGame.players.find((p) => p.id === id) ?? activeGame.players[0];

    switch (activeGame.phase) {
      case 'QM_SELECT':
        return (
          <QMSelectScreen
            t={t}
            roundNumber={round?.roundNumber ?? 1}
            roleMode={activeGame.config.roleMode}
            players={activeGame.players}
            selectedQmId={round?.qmPlayerId ?? null}
            targetScore={activeGame.config.targetScore}
            onSelectQm={handleSelectQm}
            onProceed={handleProceedToWord}
          />
        );

      case 'QM_WORD':
        return (
          <QMWordScreen
            t={t}
            language={settings.language}
            roleMode={activeGame.config.roleMode}
            qmName={round?.qmPlayerId ? playerById(round.qmPlayerId).name : null}
            usedWords={activeGame.usedWords ?? []}
            onConfirmWord={handleConfirmWord}
          />
        );

      case 'PASS_REVEAL': {
        if (!round) return null;
        const currArtistId =
          round.artistOrder[round.revealIndex] ?? round.artistOrder[0];
        const currArtist = playerById(currArtistId);
        return (
          <PassRevealScreen
            t={t}
            player={currArtist}
            isFakeArtist={currArtist.id === round.fakeArtistId}
            category={round.category}
            secretWord={round.secretWord}
            currentIndex={round.revealIndex}
            totalArtists={round.artistOrder.length}
            isOpened={round.revealOpened}
            onHoldStart={() =>
              playHoldStart(settings.soundEnabled, settings.hapticsEnabled)
            }
            onOpenCard={handleOpenSecretCard}
            onNextPlayer={handleNextRevealPlayer}
          />
        );
      }

      case 'DRAW_ORDER': {
        if (!round) return null;
        const artists = round.artistOrder.map(playerById);
        return (
          <DrawOrderScreen
            t={t}
            artists={artists}
            category={round.category}
            onStartDrawing={handleStartDrawing}
          />
        );
      }

      case 'DRAWING': {
        if (!round) return null;
        const drawOrderPlayers = round.drawOrder.map(playerById);
        const fakeArtist = playerById(round.fakeArtistId);
        return (
          <DrawingScreen
            t={t}
            language={settings.language}
            drawMode={activeGame.config.drawMode}
            roleMode={activeGame.config.roleMode}
            strokeInkLimit={Boolean(activeGame.config.strokeInkLimit)}
            category={round.category}
            secretWord={round.secretWord}
            fakeArtistName={fakeArtist.name}
            drawOrderPlayers={drawOrderPlayers}
            currentDrawRound={round.currentDrawRound}
            totalDrawRounds={activeGame.config.strokeRounds}
            currentTurnIndex={round.currentTurnIndex}
            turnTimerSec={activeGame.config.turnTimerSec}
            strokes={round.strokes}
            onTimerWarn={() =>
              playTimerWarning(settings.soundEnabled, settings.hapticsEnabled)
            }
            onHoldStart={() =>
              playHoldStart(settings.soundEnabled, settings.hapticsEnabled)
            }
            onCompleteTurn={handleCompleteDrawingTurn}
          />
        );
      }

      case 'FINAL_ART': {
        if (!round) return null;
        const artists = round.drawOrder.map(playerById);
        return (
          <FinalArtScreen
            t={t}
            drawMode={activeGame.config.drawMode}
            category={round.category}
            artists={artists}
            strokes={round.strokes}
            onProceedToVoting={handleProceedFromFinalArtToCountdown}
          />
        );
      }

      case 'VOTE_COUNTDOWN': {
        if (!round) return null;
        return (
          <VoteCountdownScreen
            t={t}
            drawMode={activeGame.config.drawMode}
            category={round.category}
            strokes={round.strokes}
            onCountdownTick={(final) =>
              playCountdownTick(settings.soundEnabled, settings.hapticsEnabled, final)
            }
            onProceedToTally={handleProceedFromCountdownToTally}
          />
        );
      }

      case 'VOTING': {
        if (!round) return null;
        const artists = round.drawOrder.map(playerById);
        return (
          <VotingScreen
            t={t}
            drawMode={activeGame.config.drawMode}
            category={round.category}
            artists={artists}
            strokes={round.strokes}
            initialVotes={round.votes}
            onTapVote={tapFeedback}
            onConfirmVotes={handleConfirmVotes}
          />
        );
      }

      case 'REVEAL_FAKE': {
        if (!round) return null;
        const fakeArtist = playerById(round.fakeArtistId);
        return (
          <RevealFakeScreen
            t={t}
            fakeArtist={fakeArtist}
            fakeCaught={round.fakeCaught}
            category={round.category}
            secretWord={round.secretWord}
            onHoldStart={() =>
              playHoldStart(settings.soundEnabled, settings.hapticsEnabled)
            }
            onResolveGuess={(guessed) => awardPointsAndSummarize(guessed, guessed)}
            onContinueEscaped={() => awardPointsAndSummarize(true, null)}
          />
        );
      }

      case 'ROUND_SUMMARY': {
        if (!round) return null;
        const hasMatchWinner = activeGame.players.some(
          (p) => p.score >= activeGame.config.targetScore
        );
        return (
          <RoundSummaryScreen
            t={t}
            drawMode={activeGame.config.drawMode}
            roleMode={activeGame.config.roleMode}
            players={activeGame.players}
            qmPlayerId={round.qmPlayerId}
            fakeArtistId={round.fakeArtistId}
            category={round.category}
            secretWord={round.secretWord}
            strokes={round.strokes}
            roundAwarded={round.roundAwarded}
            masterpieceTitle={round.masterpieceTitle}
            targetScore={activeGame.config.targetScore}
            hasMatchWinner={hasMatchWinner}
            onTitleChange={handleMasterpieceTitleChange}
            onNext={handleAdvanceAfterSummary}
            onRequestFinishEarly={() => {
              tapFeedback();
              setFinishEarlyModalOpen(true);
            }}
          />
        );
      }

      case 'VICTORY':
        return (
          <VictoryScreen
            t={t}
            players={activeGame.players}
            targetScore={activeGame.config.targetScore}
            masterpieces={activeGame.masterpieces}
            onPlayAgain={handlePlayAgainSamePlayers}
            onGoHome={handleExitToHome}
          />
        );

      default:
        return null;
    }
  };

  return (
    <div className="theme-surface flex h-[100dvh] w-full flex-col overflow-hidden bg-[#FAFAFC] text-[#141418] dark:bg-[#101014] dark:text-[#F5F5F7]">
      {/* Strictly Minimal Header: Logo (Exit modal), Language Switch, Settings */}
      <AppHeader
        language={settings.language}
        t={t}
        onLogoClick={handleLogoClick}
        onToggleLanguage={handleToggleLanguage}
        onOpenSettings={() => {
          tapFeedback();
          setSettingsOpen(true);
        }}
      />

      {/* Single-viewport sequential screen container */}
      <main className="relative min-h-0 flex-1 overflow-hidden">
        {renderMainScreen()}
      </main>

      {/* Settings & Illustrated Rules Sheet */}
      <SettingsModal
        open={settingsOpen}
        t={t}
        settings={settings}
        wakeLockSupported={wakeLockSupported}
        isInstallable={isInstallable}
        isInstalled={isInstalled}
        isIOS={isIOS}
        onUpdateSettings={handleUpdateSettings}
        onInstallApp={() => {
          tapFeedback();
          install();
        }}
        onOpenIOSGuide={() => {
          setSettingsOpen(false);
          setIosGuideOpen(true);
        }}
        onRequestReinstall={() => {
          tapFeedback();
          setSettingsOpen(false);
          setReinstallModalOpen(true);
        }}
        onClose={() => setSettingsOpen(false)}
      />

      {/* Exit to Main Menu Confirmation Modal (triggered by Logo) */}
      <ConfirmModal
        open={exitModalOpen}
        title={t.exitModalTitle}
        description={t.exitModalDesc}
        confirmLabel={t.exitToHome}
        cancelLabel={t.stayInGame}
        onConfirm={handleExitToHome}
        onCancel={() => setExitModalOpen(false)}
      />

      {/* Quick Info Modal when clicking Logo on Home Screen */}
      <ConfirmModal
        open={aboutHomeModalOpen}
        title={t.aboutHomeTitle}
        description={t.aboutHomeDesc}
        confirmLabel={t.close}
        cancelLabel={t.tabSettings}
        onConfirm={() => setAboutHomeModalOpen(false)}
        onCancel={() => {
          setAboutHomeModalOpen(false);
          setSettingsOpen(true);
        }}
      />

      {/* Delete Saved Match Confirmation Modal */}
      <ConfirmModal
        open={deleteSavedModalOpen}
        title={t.confirmDeleteTitle}
        description={t.confirmDeleteDesc}
        confirmLabel={t.deleteSavedGame}
        cancelLabel={t.cancel}
        destructive
        onConfirm={handleConfirmDeleteSaved}
        onCancel={() => setDeleteSavedModalOpen(false)}
      />

      {/* Finish Match Early -> Victory Screen Confirmation Modal */}
      <ConfirmModal
        open={finishEarlyModalOpen}
        title={t.finishEarlyTitle}
        description={t.finishEarlyDesc}
        confirmLabel={t.finishEarlyConfirm}
        cancelLabel={t.cancel}
        onConfirm={handleConfirmFinishEarly}
        onCancel={() => setFinishEarlyModalOpen(false)}
      />

      {/* Reinstall Preserving Saves Confirmation Modal */}
      <ConfirmModal
        open={reinstallModalOpen}
        title={t.reinstallConfirmTitle}
        description={t.reinstallConfirmDesc}
        confirmLabel={reinstalling ? t.reinstalling : t.reinstallAction}
        cancelLabel={t.cancel}
        loading={reinstalling}
        onConfirm={handleConfirmReinstall}
        onCancel={() => setReinstallModalOpen(false)}
      />

      {/* iOS Safari Install Guide Modal */}
      {iosGuideOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          onClick={() => setIosGuideOpen(false)}
        >
          <div
            className="animate-modal-pop oink-card w-full max-w-sm rounded-3xl border-2 border-[#141418] bg-white p-6 text-[#141418] dark:border-white/25 dark:bg-[#1A1A22] dark:text-[#F5F5F7]"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="font-display text-lg font-bold">{t.iosInstallTitle}</h2>
            <ol className="mt-4 space-y-2.5 text-sm leading-relaxed text-[#444454] dark:text-[#CFCFDA]">
              <li className="flex gap-2.5">
                <span className="font-mono-num font-bold text-[#E6007E]">1.</span>
                <span>{t.iosInstallStep1}</span>
              </li>
              <li className="flex gap-2.5">
                <span className="font-mono-num font-bold text-[#E6007E]">2.</span>
                <span>{t.iosInstallStep2}</span>
              </li>
              <li className="flex gap-2.5">
                <span className="font-mono-num font-bold text-[#E6007E]">3.</span>
                <span>{t.iosInstallStep3}</span>
              </li>
            </ol>
            <button
              type="button"
              onClick={() => setIosGuideOpen(false)}
              className="oink-btn-shadow mt-6 w-full min-h-[48px] rounded-2xl border-2 border-[#141418] bg-[#E6007E] py-3 font-display text-sm font-bold text-white"
            >
              {t.close}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

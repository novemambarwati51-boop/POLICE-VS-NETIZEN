/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { DashboardScreen } from './components/DashboardScreen';
import { GameCanvas3D, GameControllerHandle } from './components/GameCanvas3D';
import { GameplayHUD } from './components/GameplayHUD';
import { HowToPlayModal } from './components/HowToPlayModal';
import { ResultsScreen } from './components/ResultsScreen';
import { SettingsModal } from './components/SettingsModal';
import { TitleScreen } from './components/TitleScreen';
import {
  DifficultyLevel,
  GameResults,
  GameScreen,
  GameSettings,
  LiveHudState,
} from './types/game';
import { soundEngine } from './utils/soundEngine';

const BEST_SCORE_STORAGE_KEY = 'polisi_vs_netizen_best_score_v1';

const INITIAL_HUD: LiveHudState = {
  score: 0,
  elapsedSeconds: 0,
  targetSeconds: 90,
  playerSpeedKmh: 128,
  policeSpeedKmh: 104,
  policeDistanceM: 26,
  health: 3,
  maxHealth: 3,
  streak: 0,
  questionsAnswered: 0,
  questionsCorrect: 0,
  activeQuestion: null,
  boxQueued: false,
  lastFeedback: null,
  collisionFlash: 0,
  boostTimer: 0,
  isPaused: false,
};

export default function App() {
  const [screen, setScreen] = useState<GameScreen>('title');
  const [difficulty, setDifficulty] = useState<DifficultyLevel>('mudah');
  const [runId, setRunId] = useState<number>(0);
  const [hud, setHud] = useState<LiveHudState>(INITIAL_HUD);
  const [results, setResults] = useState<GameResults | null>(null);
  const [showHowToPlay, setShowHowToPlay] = useState(false);
  const [showSettings, setShowSettings] = useState(false);

  const [bestScore, setBestScore] = useState<number>(() => {
    try {
      const saved = localStorage.getItem(BEST_SCORE_STORAGE_KEY);
      const parsed = saved ? parseInt(saved, 10) : 0;
      return Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
    } catch {
      return 0;
    }
  });

  const [settings, setSettings] = useState<GameSettings>({
    soundEnabled: true,
    steerSensitivity: 'normal',
    cameraDynamic: true,
  });

  const controllerRef = useRef<GameControllerHandle | null>(null);

  useEffect(() => {
    soundEngine.setEnabled(settings.soundEnabled);
  }, [settings.soundEnabled]);

  const startNewRun = useCallback(() => {
    setResults(null);
    setRunId((id) => id + 1);
    setScreen('playing');
  }, []);

  const handleGameEnd = useCallback(
    (finalResults: GameResults) => {
      if (finalResults.score > bestScore) {
        setBestScore(finalResults.score);
        try {
          localStorage.setItem(BEST_SCORE_STORAGE_KEY, String(finalResults.score));
        } catch {
          // ignore storage failure
        }
      }
      setResults(finalResults);
      setScreen('results');
    },
    [bestScore]
  );

  const handleResetBestScore = useCallback(() => {
    setBestScore(0);
    try {
      localStorage.removeItem(BEST_SCORE_STORAGE_KEY);
    } catch {
      // ignore
    }
  }, []);

  return (
    <main className="relative w-full h-[100dvh] overflow-hidden bg-sky-950 select-none">
      {/* Persistent 3D WebGL Scene across all 4 Storyboard Screens */}
      <GameCanvas3D
        screen={screen}
        difficulty={difficulty}
        settings={settings}
        runId={runId}
        bestScore={bestScore}
        onHudUpdate={setHud}
        onGameEnd={handleGameEnd}
        controllerRef={controllerRef}
      />

      {/* Screen 1: Halaman Judul */}
      {screen === 'title' && (
        <TitleScreen
          bestScore={bestScore}
          onStart={() => setScreen('dashboard')}
          onOpenHowToPlay={() => setShowHowToPlay(true)}
        />
      )}

      {/* Screen 2: Halaman Dashboard (Pilih Level) */}
      {screen === 'dashboard' && (
        <DashboardScreen
          selectedLevel={difficulty}
          bestScore={bestScore}
          onSelectLevel={setDifficulty}
          onStartGame={startNewRun}
          onOpenSettings={() => setShowSettings(true)}
          onBackToTitle={() => setScreen('title')}
        />
      )}

      {/* Screen 3: Halaman Permainan (Live 3D Chase + Math HUD) */}
      {screen === 'playing' && (
        <GameplayHUD
          hud={hud}
          difficulty={difficulty}
          soundEnabled={settings.soundEnabled}
          onToggleSound={() =>
            setSettings((prev) => ({ ...prev, soundEnabled: !prev.soundEnabled }))
          }
          onSubmitAnswer={(idx) => controllerRef.current?.submitAnswer(idx)}
          onTogglePause={() => controllerRef.current?.togglePause()}
          onTouchSteer={(dir) => controllerRef.current?.setTouchSteer(dir)}
          onNudgeLane={(dir) => controllerRef.current?.nudgeLane(dir)}
          onQuitToMenu={() => setScreen('dashboard')}
        />
      )}

      {/* Screen 4: Halaman Hasil Permainan */}
      {screen === 'results' && results && (
        <ResultsScreen
          results={results}
          onPlayAgain={startNewRun}
          onMainMenu={() => setScreen('dashboard')}
        />
      )}

      {/* Modals */}
      {showHowToPlay && <HowToPlayModal onClose={() => setShowHowToPlay(false)} />}
      {showSettings && (
        <SettingsModal
          settings={settings}
          onUpdateSettings={setSettings}
          onResetBestScore={handleResetBestScore}
          onClose={() => setShowSettings(false)}
        />
      )}
    </main>
  );
}

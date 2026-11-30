import { useCallback, useEffect, useRef, useState } from 'react';
import { BossDialogueOverlay } from './components/BossDialogueOverlay';
import { BrazilMapScreen } from './components/BrazilMapScreen';
import { GameHud } from './components/GameHud';
import { SettingsModal } from './components/SettingsModal';
import { StatusModal } from './components/StatusModal';
import { TitleScreen } from './components/TitleScreen';
import { TrophiesModal } from './components/TrophiesModal';
import { TrophyToast } from './components/TrophyToast';
import type { DialogueTrigger } from './game/dialogues';
import { GameEngine, type ActiveDialogueState } from './game/engine';
import { buildHudSnapshot, createInitialWorld } from './game/physics';
import { ALL_STAGE_IDS, getActiveSlot, loadSaveStore } from './game/saveSystem';
import { loadSettings, type GameSettings } from './game/settings';
import { TROPHIES, type TrophyId } from './game/trophies';
import type { GamePhase, HudSnapshot, RunSummary, SaveStore, StageId } from './game/types';

export default function App() {
  const canvasHostRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<GameEngine | null>(null);

  const [phase, setPhase] = useState<GamePhase>('title');
  const [summary, setSummary] = useState<RunSummary | null>(null);
  const [saveStore, setSaveStore] = useState<SaveStore>(() => loadSaveStore());
  const [settings, setSettings] = useState<GameSettings>(() => loadSettings());
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [trophiesOpen, setTrophiesOpen] = useState(false);
  const [trophyToastQueue, setTrophyToastQueue] = useState<TrophyId[]>([]);
  const [gamepadName, setGamepadName] = useState<string | null>(null);
  const [activeDialogue, setActiveDialogue] = useState<ActiveDialogueState | null>(null);
  const [hud, setHud] = useState<HudSnapshot>(() =>
    buildHudSnapshot(createInitialWorld(0, 'title'), false)
  );

  useEffect(() => {
    const host = canvasHostRef.current;
    if (!host) return;

    const params = new URLSearchParams(window.location.search);
    const autoStart = params.get('autostart') === '1';
    const stageParam = params.get('stage') as StageId | null;
    const validStage: StageId =
      stageParam && ALL_STAGE_IDS.includes(stageParam) ? stageParam : 'rj';
    const dialogueParam = params.get('dialogue');
    const initialDialogue: DialogueTrigger | undefined =
      dialogueParam === 'boss_intro' || dialogueParam === 'zone4_intro'
        ? 'zone4_intro'
        : dialogueParam === 'boss_phase2'
          ? 'boss_phase2'
          : dialogueParam === 'boss_defeat'
            ? 'boss_defeat'
            : undefined;

    const engine = new GameEngine(
      host,
      {
        onHudChange: (snapshot) => {
          setHud(snapshot);
        },
        onPhaseChange: (nextPhase, runSummary) => {
          setPhase(nextPhase);
          setSummary(runSummary);
        },
        onSaveStoreChange: (nextStore) => {
          setSaveStore(nextStore);
        },
        onSettingsChange: (nextSettings) => {
          setSettings(nextSettings);
        },
        onGamepadChange: (name) => {
          setGamepadName(name);
        },
        onDialogueChange: (dialogue) => {
          setActiveDialogue(dialogue);
        },
        onTrophyUnlock: (ids) => {
          setTrophyToastQueue((prev) => [...prev, ...ids]);
        },
      },
      autoStart,
      validStage,
      initialDialogue
    );
    engineRef.current = engine;

    if (autoStart) {
      setPhase('playing');
    }

    return () => {
      engine.destroy();
      engineRef.current = null;
    };
  }, []);

  useEffect(() => {
    const anyModalOpen = settingsOpen || trophiesOpen;
    engineRef.current?.setSettingsOpen(anyModalOpen);
    if (!anyModalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Escape') {
        e.preventDefault();
        setSettingsOpen(false);
        setTrophiesOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [settingsOpen, trophiesOpen]);

  useEffect(() => {
    if (trophyToastQueue.length === 0) return;
    const timer = window.setTimeout(() => {
      setTrophyToastQueue((prev) => prev.slice(1));
    }, 3600);
    return () => window.clearTimeout(timer);
  }, [trophyToastQueue]);

  const activeSlot = getActiveSlot(saveStore);

  const handleOpenMap = useCallback(() => {
    engineRef.current?.openMap();
  }, []);

  const handleOpenSettings = useCallback(() => {
    setTrophiesOpen(false);
    setSettingsOpen(true);
  }, []);

  const handleCloseSettings = useCallback(() => {
    setSettingsOpen(false);
  }, []);

  const handleOpenTrophies = useCallback(() => {
    setSettingsOpen(false);
    setTrophiesOpen(true);
  }, []);

  const handleCloseTrophies = useCallback(() => {
    setTrophiesOpen(false);
  }, []);

  const handleChangeSettings = useCallback((next: GameSettings) => {
    setSettings(next);
    engineRef.current?.updateSettings(next);
  }, []);

  const handleAdvanceDialogue = useCallback(() => {
    engineRef.current?.advanceDialogue();
  }, []);

  const handleSkipDialogue = useCallback(() => {
    engineRef.current?.skipDialogue();
  }, []);

  const handleSelectStage = useCallback((stageId: StageId, useCheckpoint: boolean) => {
    engineRef.current?.startStage(stageId, useCheckpoint);
  }, []);

  const handleContinueCheckpoint = useCallback(() => {
    const cp = activeSlot.checkpoint;
    if (cp) {
      engineRef.current?.startStage(cp.stageId, true);
    } else {
      engineRef.current?.openMap();
    }
  }, [activeSlot.checkpoint]);

  const handleRestart = useCallback((fromCheckpoint = false) => {
    engineRef.current?.restartStage(fromCheckpoint);
  }, []);

  const handleManualSave = useCallback(() => {
    return engineRef.current?.manualSave() ?? false;
  }, []);

  const handlePause = useCallback(() => {
    engineRef.current?.pauseGame();
  }, []);

  const handleResume = useCallback(() => {
    engineRef.current?.resumeGame();
  }, []);

  const handleReturnTitle = useCallback(() => {
    engineRef.current?.returnToTitle();
  }, []);

  const handleToggleMute = useCallback(() => {
    engineRef.current?.toggleMute();
  }, []);

  const handleSelectSlot = useCallback((slotId: string) => {
    engineRef.current?.selectSlot(slotId);
  }, []);

  const handleResetSlot = useCallback((slotId: string) => {
    engineRef.current?.resetSlot(slotId);
  }, []);

  const handleImportSlot = useCallback((slotId: string, jsonText: string) => {
    return engineRef.current?.importSlot(slotId, jsonText) ?? false;
  }, []);

  const handleVirtualAction = useCallback((action: string, active: boolean) => {
    engineRef.current?.setVirtualAction(action, active);
  }, []);

  return (
    <main className="relative w-screen h-screen overflow-hidden bg-[#121620]">
      <div ref={canvasHostRef} className="w-full h-full" />

      {phase === 'title' && (
        <TitleScreen
          bestScore={activeSlot.totalScore}
          muted={hud.muted}
          activeSlotName={activeSlot.name}
          checkpoint={activeSlot.checkpoint}
          trophiesUnlocked={activeSlot.unlockedTrophies?.length ?? 0}
          totalTrophies={TROPHIES.length}
          language={settings.language}
          controlMode={settings.controlMode}
          onOpenMap={handleOpenMap}
          onOpenTrophies={handleOpenTrophies}
          onOpenSettings={handleOpenSettings}
          onContinueCheckpoint={handleContinueCheckpoint}
          onToggleMute={handleToggleMute}
        />
      )}

      {phase === 'map' && (
        <BrazilMapScreen
          saveStore={saveStore}
          initialStageId={hud.stageId}
          language={settings.language}
          controlMode={settings.controlMode}
          onSelectStage={handleSelectStage}
          onSelectSlot={handleSelectSlot}
          onResetSlot={handleResetSlot}
          onImportSlot={handleImportSlot}
          onOpenTrophies={handleOpenTrophies}
          onOpenSettings={handleOpenSettings}
          onBackTitle={handleReturnTitle}
        />
      )}

      {(phase === 'playing' || phase === 'paused' || phase === 'victory' || phase === 'gameover') && (
        <GameHud
          hud={hud}
          activeSlotName={activeSlot.name}
          language={settings.language}
          controlMode={settings.controlMode}
          onToggleMute={handleToggleMute}
          onPause={handlePause}
          onOpenMap={handleOpenMap}
          onOpenSettings={handleOpenSettings}
          onRestart={() => handleRestart(false)}
          onVirtualAction={handleVirtualAction}
        />
      )}

      {phase === 'playing' && activeDialogue && !settingsOpen && !trophiesOpen && (
        <BossDialogueOverlay
          sequence={activeDialogue.sequence}
          lineIndex={activeDialogue.lineIndex}
          language={settings.language}
          controlMode={settings.controlMode}
          onAdvance={handleAdvanceDialogue}
          onSkip={handleSkipDialogue}
        />
      )}

      {(phase === 'paused' || phase === 'victory' || phase === 'gameover') && (
        <StatusModal
          phase={phase}
          summary={summary}
          currentScore={hud.score}
          currentStageId={hud.stageId}
          currentStageName={hud.stageName}
          currentSectorName={hud.sectorName}
          activeSlotName={activeSlot.name}
          hasCheckpoint={hud.hasCheckpoint || activeSlot.checkpoint?.stageId === hud.stageId}
          language={settings.language}
          onResume={handleResume}
          onManualSave={handleManualSave}
          onOpenTrophies={handleOpenTrophies}
          onOpenSettings={handleOpenSettings}
          onRestart={handleRestart}
          onNextStage={(nextId) => handleSelectStage(nextId, false)}
          onOpenMap={handleOpenMap}
          onReturnTitle={handleReturnTitle}
        />
      )}

      {settingsOpen && (
        <SettingsModal
          settings={settings}
          gamepadName={gamepadName}
          onChange={handleChangeSettings}
          onClose={handleCloseSettings}
        />
      )}

      {trophiesOpen && (
        <TrophiesModal
          slot={activeSlot}
          language={settings.language}
          onClose={handleCloseTrophies}
        />
      )}

      <TrophyToast trophyId={trophyToastQueue[0] ?? null} language={settings.language} />
    </main>
  );
}

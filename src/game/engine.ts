import { ArcadeAudio } from './audio';
import { getDialogueSequence, type DialogueSequence, type DialogueTrigger } from './dialogues';
import { ParticlePool } from './particles';
import {
  buildCheckpointSnapshot,
  buildHudSnapshot,
  createEmptyInput,
  createStageWorld,
  stepWorld,
} from './physics';
import { renderWorld } from './renderer';
import {
  getActiveSlot,
  importSaveSlotJson,
  isStageUnlocked,
  loadSaveStore,
  persistSaveStore,
  recordCollectibleInStore,
  recordStageResultInStore,
  resetSaveSlotInStore,
  saveCheckpointInStore,
  selectSaveSlot,
  unlockTrophiesInStore,
} from './saveSystem';
import {
  createEmptyGamepadState,
  loadSettings,
  mergeInputFrames,
  normalizeSettings,
  persistSettings,
  sampleGamepadInput,
  type GamepadSampleState,
  type GameSettings,
} from './settings';
import {
  evaluateTrophies,
  getCollectibleById,
  type TrophyId,
} from './trophies';
import type {
  GamePhase,
  HudSnapshot,
  InputFrame,
  RunSummary,
  SaveStore,
  SimEvent,
  StageId,
  WorldState,
} from './types';

export interface ActiveDialogueState {
  sequence: DialogueSequence;
  lineIndex: number;
}

export interface EngineCallbacks {
  onHudChange: (snapshot: HudSnapshot) => void;
  onPhaseChange: (phase: GamePhase, summary: RunSummary | null) => void;
  onSaveStoreChange: (store: SaveStore) => void;
  onSettingsChange?: (settings: GameSettings) => void;
  onGamepadChange?: (gamepadName: string | null) => void;
  onDialogueChange?: (dialogue: ActiveDialogueState | null) => void;
  onTrophyUnlock?: (trophyIds: TrophyId[]) => void;
}

export class GameEngine {
  private host: HTMLElement;
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private callbacks: EngineCallbacks;

  private saveStore: SaveStore;
  private settings: GameSettings;
  private world: WorldState;
  private pool = new ParticlePool();
  private audio = new ArcadeAudio();

  private rafId: number | null = null;
  private lastTimestamp = 0;
  private hudThrottleAccum = 0;
  private lastEmittedPhase: GamePhase;

  private cssWidth = 1280;
  private cssHeight = 720;
  private resizeObserver: ResizeObserver | null = null;

  private keysHeld = new Set<string>();
  private keysJustPressed = new Set<string>();
  private keysJustReleased = new Set<string>();
  private mouseShootHeld = false;
  private mouseShootJustPressed = false;
  private mouseMeleeJustPressed = false;
  private touchHeld = new Set<string>();
  private touchJustPressed = new Set<string>();
  private touchJustReleased = new Set<string>();

  private gamepadState: GamepadSampleState = createEmptyGamepadState();
  private connectedGamepadName: string | null = null;
  private settingsOpen = false;

  private activeDialogue: DialogueSequence | null = null;
  private dialogueLineIndex = 0;
  private triggeredDialogueIds = new Set<string>();

  constructor(
    host: HTMLElement,
    callbacks: EngineCallbacks,
    autoStart = false,
    initialStage: StageId = 'rj',
    initialDialogueTrigger?: DialogueTrigger
  ) {
    this.host = host;
    this.callbacks = callbacks;

    this.canvas = document.createElement('canvas');
    this.canvas.className = 'block w-full h-full cursor-crosshair';
    this.canvas.style.imageRendering = 'pixelated';
    this.canvas.setAttribute('data-testid', 'game-canvas');
    this.canvas.tabIndex = 0;
    this.host.innerHTML = '';
    this.host.appendChild(this.canvas);

    const ctx = this.canvas.getContext('2d', { alpha: false });
    if (!ctx) {
      throw new Error('Could not initialize 2D canvas context');
    }
    this.ctx = ctx;
    this.ctx.imageSmoothingEnabled = false;

    this.saveStore = loadSaveStore();
    this.settings = loadSettings();
    const activeSlot = getActiveSlot(this.saveStore);
    const best = activeSlot.stages[initialStage].bestScore;
    const foundCollectibles = activeSlot.stages[initialStage].collectiblesFound ?? [];

    const initialPhase: GamePhase = autoStart ? 'playing' : 'title';
    this.world = createStageWorld(initialStage, best, initialPhase, null, foundCollectibles);
    this.audio.setStageTheme(initialStage);
    if (autoStart) {
      this.world.bannerText = `${this.world.stageCode} · ${this.world.stageName.toUpperCase()}`;
      this.world.bannerTimer = 2.4;
      if (initialDialogueTrigger) {
        this.openDialogue(initialDialogueTrigger, true);
      }
    }
    this.lastEmittedPhase = initialPhase;
    this.syncBodyState(initialPhase);

    this.updateCanvasSize();
    this.attachListeners();
    this.callbacks.onSaveStoreChange(this.saveStore);
    this.callbacks.onSettingsChange?.(this.settings);
    this.pollConnectedGamepad();
    this.emitHud(true);

    this.lastTimestamp = performance.now();
    this.rafId = window.requestAnimationFrame(this.loop);
  }

  private syncBodyState(phase: GamePhase): void {
    const bodyState = phase === 'victory' ? 'gameover' : phase;
    document.body.dataset.state = bodyState;
  }

  private updateSaveStore(next: SaveStore): void {
    this.saveStore = next;
    persistSaveStore(next);
    this.callbacks.onSaveStoreChange(next);
  }

  private evaluateAndUnlockTrophies(): void {
    const slot = getActiveSlot(this.saveStore);
    const newlyUnlocked = evaluateTrophies(slot, {
      stageId: this.world.stageId,
      maxCombo: this.world.maxCombo,
      doorsOpened: this.world.doors.filter((d) => d.open).length,
      meleeKillsThisRun: this.world.meleeKillsThisRun,
      hitDancingBoss: this.world.hitDancingBoss,
      reachedSummitCheckpoint: this.world.reachedSummitCheckpoint,
      relicCollected: this.world.relicCollected,
      stageCollectiblesCount: this.world.collectedCollectibles.length,
    });
    if (newlyUnlocked.length > 0) {
      this.updateSaveStore(unlockTrophiesInStore(this.saveStore, newlyUnlocked));
      this.audio.playTrophyFanfare();
      this.callbacks.onTrophyUnlock?.(newlyUnlocked);
    }
  }

  private updateCanvasSize(): void {
    const rect = this.host.getBoundingClientRect();
    const w = Math.max(320, Math.round(rect.width || window.innerWidth));
    const h = Math.max(240, Math.round(rect.height || window.innerHeight));

    const pixelHeight = 225;
    const pixelWidth = Math.max(320, Math.round(pixelHeight * (w / h)));

    this.cssWidth = w;
    this.cssHeight = h;
    this.canvas.width = pixelWidth;
    this.canvas.height = pixelHeight;
    this.ctx.setTransform(1, 0, 0, 1, 0, 0);
    this.ctx.imageSmoothingEnabled = false;
  }

  private clearAllInputs(): void {
    this.keysHeld.clear();
    this.keysJustPressed.clear();
    this.keysJustReleased.clear();
    this.mouseShootHeld = false;
    this.mouseShootJustPressed = false;
    this.mouseMeleeJustPressed = false;
    this.touchHeld.clear();
    this.touchJustPressed.clear();
    this.touchJustReleased.clear();
  }

  private handleKeyDown = (e: KeyboardEvent): void => {
    // Do not intercept typing inside modals/inputs
    if (
      e.target instanceof HTMLInputElement ||
      e.target instanceof HTMLTextAreaElement
    ) {
      return;
    }

    const code = e.code;

    // While Settings Modal is open, let Escape close it via React or ignore gameplay keys
    if (this.settingsOpen) {
      return;
    }

    if (
      code === 'Space' ||
      code === 'ArrowUp' ||
      code === 'ArrowDown' ||
      code === 'ArrowLeft' ||
      code === 'ArrowRight'
    ) {
      e.preventDefault();
    }

    this.audio.unlock();

    // Boss Dialogue keyboard controls
    if (this.activeDialogue && !e.repeat) {
      if (code === 'Space' || code === 'Enter' || code === 'KeyE') {
        this.advanceDialogue();
      } else if (code === 'Escape') {
        this.skipDialogue();
      }
      return;
    }

    if (this.world.phase === 'title' && (code === 'Enter' || code === 'Space')) {
      this.openMap();
      return;
    }

    if (code === 'KeyM' && !e.repeat) {
      this.toggleMute();
      return;
    }

    if ((code === 'Escape' || code === 'KeyP') && !e.repeat) {
      if (this.world.phase === 'playing') {
        this.pauseGame();
      } else if (this.world.phase === 'paused') {
        this.resumeGame();
      } else if (this.world.phase === 'map') {
        this.returnToTitle();
      }
      return;
    }

    if (code === 'KeyR' && !e.repeat && (this.world.phase === 'playing' || this.world.phase === 'paused')) {
      this.restartStage(false);
      return;
    }

    if (!this.keysHeld.has(code)) {
      this.keysJustPressed.add(code);
    }
    this.keysHeld.add(code);
  };

  private handleKeyUp = (e: KeyboardEvent): void => {
    const code = e.code;
    if (this.keysHeld.has(code)) {
      this.keysJustReleased.add(code);
    }
    this.keysHeld.delete(code);
  };

  private handleMouseDown = (e: MouseEvent): void => {
    if (this.world.phase !== 'playing') return;
    this.audio.unlock();

    const rect = this.canvas.getBoundingClientRect();
    const clickCssX = e.clientX - rect.left;
    const scale = this.cssHeight / this.world.worldHeight;
    const clickWorldX = this.world.cameraX + clickCssX / scale;
    if (Math.abs(clickWorldX - this.world.player.x) > 12 && this.world.player.rollTimer <= 0) {
      this.world.player.facing = clickWorldX >= this.world.player.x ? 1 : -1;
    }

    if (e.button === 0) {
      this.mouseShootHeld = true;
      this.mouseShootJustPressed = true;
    } else if (e.button === 2) {
      this.mouseMeleeJustPressed = true;
    }
  };

  private handleMouseUp = (e: MouseEvent): void => {
    if (e.button === 0) {
      this.mouseShootHeld = false;
    }
  };

  private handleContextMenu = (e: MouseEvent): void => {
    if (this.world.phase === 'playing') {
      e.preventDefault();
    }
  };

  private handleBlur = (): void => {
    this.clearAllInputs();
  };

  private handleVisibilityChange = (): void => {
    if (document.hidden) {
      this.clearAllInputs();
    }
  };

  private handleGamepadConnected = (e: GamepadEvent): void => {
    this.connectedGamepadName = e.gamepad?.id ?? 'Gamepad';
    this.callbacks.onGamepadChange?.(this.connectedGamepadName);
  };

  private handleGamepadDisconnected = (): void => {
    this.pollConnectedGamepad();
  };

  private getPrimaryGamepad(): Gamepad | null {
    if (typeof navigator === 'undefined' || typeof navigator.getGamepads !== 'function') {
      return null;
    }
    const pads = navigator.getGamepads();
    for (let i = 0; i < pads.length; i++) {
      const p = pads[i];
      if (p && p.connected) return p;
    }
    return null;
  }

  private pollConnectedGamepad(): Gamepad | null {
    const pad = this.getPrimaryGamepad();
    const nextName = pad ? pad.id || 'Gamepad' : null;
    if (nextName !== this.connectedGamepadName) {
      this.connectedGamepadName = nextName;
      this.callbacks.onGamepadChange?.(nextName);
    }
    return pad;
  }

  private triggerRumble(durationMs: number, weakMagnitude: number, strongMagnitude: number): void {
    if (!this.settings.gamepadVibration || this.settings.controlMode === 'keyboard') return;
    const pad = this.getPrimaryGamepad() as
      | (Gamepad & {
          vibrationActuator?: {
            playEffect?: (
              type: string,
              params: {
                startDelay: number;
                duration: number;
                weakMagnitude: number;
                strongMagnitude: number;
              }
            ) => Promise<void>;
          };
        })
      | null;
    try {
      pad?.vibrationActuator?.playEffect?.('dual-rumble', {
        startDelay: 0,
        duration: durationMs,
        weakMagnitude,
        strongMagnitude,
      });
    } catch {
      // Ignore browsers that do not support dual-rumble
    }
  }

  private attachListeners(): void {
    window.addEventListener('keydown', this.handleKeyDown, { passive: false });
    window.addEventListener('keyup', this.handleKeyUp);
    window.addEventListener('blur', this.handleBlur);
    window.addEventListener('gamepadconnected', this.handleGamepadConnected);
    window.addEventListener('gamepaddisconnected', this.handleGamepadDisconnected);
    document.addEventListener('visibilitychange', this.handleVisibilityChange);
    this.canvas.addEventListener('mousedown', this.handleMouseDown);
    window.addEventListener('mouseup', this.handleMouseUp);
    this.canvas.addEventListener('contextmenu', this.handleContextMenu);

    if (typeof ResizeObserver !== 'undefined') {
      this.resizeObserver = new ResizeObserver(() => this.updateCanvasSize());
      this.resizeObserver.observe(this.host);
    }
    window.addEventListener('resize', this.handleWindowResize);
  }

  private handleWindowResize = (): void => {
    this.updateCanvasSize();
  };

  public destroy(): void {
    if (this.rafId !== null) {
      window.cancelAnimationFrame(this.rafId);
      window.clearTimeout(this.rafId);
      this.rafId = null;
    }
    this.audio.destroy();
    window.removeEventListener('keydown', this.handleKeyDown);
    window.removeEventListener('keyup', this.handleKeyUp);
    window.removeEventListener('blur', this.handleBlur);
    window.removeEventListener('gamepadconnected', this.handleGamepadConnected);
    window.removeEventListener('gamepaddisconnected', this.handleGamepadDisconnected);
    document.removeEventListener('visibilitychange', this.handleVisibilityChange);
    this.canvas.removeEventListener('mousedown', this.handleMouseDown);
    window.removeEventListener('mouseup', this.handleMouseUp);
    this.canvas.removeEventListener('contextmenu', this.handleContextMenu);
    window.removeEventListener('resize', this.handleWindowResize);
    this.resizeObserver?.disconnect();
    this.resizeObserver = null;
  }

  public getSettings(): GameSettings {
    return this.settings;
  }

  public updateSettings(next: GameSettings): void {
    this.settings = normalizeSettings(next);
    persistSettings(this.settings);
    this.callbacks.onSettingsChange?.(this.settings);
  }

  public setSettingsOpen(open: boolean): void {
    this.settingsOpen = open;
    if (open) {
      this.clearAllInputs();
    }
  }

  private emitDialogue(): void {
    if (!this.activeDialogue) {
      this.callbacks.onDialogueChange?.(null);
    } else {
      this.callbacks.onDialogueChange?.({
        sequence: this.activeDialogue,
        lineIndex: this.dialogueLineIndex,
      });
    }
  }

  public openDialogue(trigger: DialogueTrigger, force = false): boolean {
    if (!force && !this.settings.bossDialogues) return false;
    const seq = getDialogueSequence(this.world.stageId, trigger);
    if (!seq) return false;
    if (!force && this.triggeredDialogueIds.has(seq.id)) return false;

    this.triggeredDialogueIds.add(seq.id);
    this.activeDialogue = seq;
    this.dialogueLineIndex = 0;
    this.clearAllInputs();
    this.emitDialogue();
    return true;
  }

  public advanceDialogue(): void {
    if (!this.activeDialogue) return;
    if (this.dialogueLineIndex < this.activeDialogue.lines.length - 1) {
      this.dialogueLineIndex += 1;
      this.emitDialogue();
    } else {
      this.activeDialogue = null;
      this.dialogueLineIndex = 0;
      this.clearAllInputs();
      this.emitDialogue();
      this.canvas.focus({ preventScroll: true });
    }
  }

  public skipDialogue(): void {
    if (!this.activeDialogue) return;
    this.activeDialogue = null;
    this.dialogueLineIndex = 0;
    this.clearAllInputs();
    this.emitDialogue();
    this.canvas.focus({ preventScroll: true });
  }

  public openMap(): void {
    this.audio.unlock();
    this.clearAllInputs();
    this.activeDialogue = null;
    this.emitDialogue();
    this.world.phase = 'map';
    this.audio.setMusicMode('map');
    this.syncBodyState('map');
    this.lastEmittedPhase = 'map';
    this.callbacks.onPhaseChange('map', null);
    this.emitHud(true);
  }

  public startStage(stageId: StageId, useCheckpoint = false, bypassLock = false): void {
    const activeSlot = getActiveSlot(this.saveStore);
    if (!bypassLock && !isStageUnlocked(activeSlot, stageId)) {
      return;
    }

    this.audio.unlock();
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    this.clearAllInputs();
    this.activeDialogue = null;
    this.dialogueLineIndex = 0;
    this.triggeredDialogueIds.clear();
    this.emitDialogue();

    const best = activeSlot.stages[stageId].bestScore;
    const foundCollectibles = activeSlot.stages[stageId].collectiblesFound ?? [];
    const cp = useCheckpoint && activeSlot.checkpoint?.stageId === stageId ? activeSlot.checkpoint : null;

    this.world = createStageWorld(stageId, best, 'playing', cp, foundCollectibles);
    this.audio.setStageTheme(stageId);
    this.world.bannerText = cp
      ? `${this.world.stageCode} · CHECKPOINT CARREGADO!`
      : `${this.world.stageCode} · ${this.world.stageName.toUpperCase()}`;
    this.world.bannerTimer = 2.6;
    this.pool.clear();
    this.syncMusicToWorld();
    this.syncBodyState('playing');
    this.lastEmittedPhase = 'playing';
    this.callbacks.onPhaseChange('playing', null);
    this.emitHud(true);
    this.canvas.focus({ preventScroll: true });
  }

  public startGame(): void {
    this.openMap();
  }

  public restartStage(fromCheckpoint = false): void {
    this.startStage(this.world.stageId, fromCheckpoint, true);
  }

  public restartGame(): void {
    this.restartStage(false);
  }

  public manualSave(): boolean {
    if (this.world.phase !== 'playing' && this.world.phase !== 'paused') return false;
    const snap = buildCheckpointSnapshot(this.world);
    this.updateSaveStore(saveCheckpointInStore(this.saveStore, snap));
    this.world.activeCheckpointX = snap.x;
    this.world.activeCheckpointY = snap.y ?? this.world.groundY;
    this.emitHud(true);
    return true;
  }

  public selectSlot(slotId: string): void {
    this.updateSaveStore(selectSaveSlot(this.saveStore, slotId));
  }

  public resetSlot(slotId: string): void {
    this.updateSaveStore(resetSaveSlotInStore(this.saveStore, slotId));
  }

  public importSlot(slotId: string, jsonText: string): boolean {
    const next = importSaveSlotJson(this.saveStore, slotId, jsonText);
    if (!next) return false;
    this.updateSaveStore(next);
    return true;
  }

  public pauseGame(): void {
    if (this.world.phase !== 'playing') return;
    this.clearAllInputs();
    this.world.phase = 'paused';
    this.audio.setMusicMode('none');
    this.syncBodyState('paused');
    this.lastEmittedPhase = 'paused';
    this.callbacks.onPhaseChange('paused', null);
    this.emitHud(true);
  }

  public resumeGame(): void {
    if (this.world.phase !== 'paused') return;
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    this.clearAllInputs();
    this.world.phase = 'playing';
    this.syncMusicToWorld();
    this.syncBodyState('playing');
    this.lastEmittedPhase = 'playing';
    this.callbacks.onPhaseChange('playing', null);
    this.emitHud(true);
    this.canvas.focus({ preventScroll: true });
  }

  public returnToTitle(): void {
    this.clearAllInputs();
    const activeSlot = getActiveSlot(this.saveStore);
    this.world = createStageWorld('rj', activeSlot.stages.rj.bestScore, 'title');
    this.pool.clear();
    this.audio.setMusicMode('none');
    this.syncBodyState('title');
    this.lastEmittedPhase = 'title';
    this.callbacks.onPhaseChange('title', null);
    this.emitHud(true);
  }

  private syncMusicToWorld(): void {
    if (this.world.phase === 'map') {
      this.audio.setMusicMode('map');
      return;
    }
    if (this.world.phase !== 'playing') {
      this.audio.setMusicMode('none');
      return;
    }
    this.audio.setStageTheme(this.world.stageId);
    const boss = this.world.enemies.find(
      (e) => e.type === 'tank_boss' && e.sector === this.world.currentSector && e.state !== 'ko'
    );
    if (boss) {
      this.audio.setMusicMode(boss.state === 'taktak_dance' ? 'taktak' : 'boss');
    } else {
      this.audio.setMusicMode('action');
    }
  }

  public toggleMute(): boolean {
    const next = this.audio.toggleMute();
    this.emitHud(true);
    return next;
  }

  public setVirtualAction(action: string, active: boolean): void {
    this.audio.unlock();
    if (active) {
      if (!this.touchHeld.has(action)) this.touchJustPressed.add(action);
      this.touchHeld.add(action);
    } else {
      if (this.touchHeld.has(action)) this.touchJustReleased.add(action);
      this.touchHeld.delete(action);
    }
  }

  private sampleCombinedInput(): {
    input: InputFrame;
    gamepadPauseJustPressed: boolean;
    gamepadConfirmJustPressed: boolean;
    gamepadCancelJustPressed: boolean;
  } {
    const kbInput = createEmptyInput();
    const held = (codes: string[]) => codes.some((c) => this.keysHeld.has(c));
    const pressed = (codes: string[]) => codes.some((c) => this.keysJustPressed.has(c));
    const released = (codes: string[]) => codes.some((c) => this.keysJustReleased.has(c));

    kbInput.left = held(['KeyA', 'ArrowLeft']);
    kbInput.right = held(['KeyD', 'ArrowRight']);
    kbInput.up = held(['ArrowUp']);
    kbInput.down = held(['KeyS', 'ArrowDown']);

    const jumpCodes = ['KeyW'];
    kbInput.jumpHeld = held(jumpCodes);
    kbInput.jumpJustPressed = pressed(jumpCodes);
    kbInput.jumpJustReleased = released(jumpCodes);

    const shootCodes = ['Space', 'KeyJ', 'KeyZ'];
    kbInput.shootHeld = held(shootCodes) || this.mouseShootHeld;
    kbInput.shootJustPressed = pressed(shootCodes) || this.mouseShootJustPressed;

    kbInput.meleeJustPressed = pressed(['KeyK', 'KeyX', 'KeyF']) || this.mouseMeleeJustPressed;
    kbInput.rollJustPressed = pressed(['ShiftLeft', 'ShiftRight', 'KeyL', 'KeyC']);
    kbInput.grenadeJustPressed = pressed(['KeyE', 'KeyQ', 'KeyG']);

    // Poll HTML5 Gamepad API
    const pad = this.pollConnectedGamepad();
    const gpResult = sampleGamepadInput(pad, this.gamepadState);
    this.gamepadState = gpResult.nextState;

    // Respect user's Control Mode ('auto' | 'keyboard' | 'gamepad')
    const merged = mergeInputFrames(kbInput, gpResult.input, this.settings.controlMode);

    // Always allow mobile on-screen touch controls alongside chosen mode
    merged.left = merged.left || this.touchHeld.has('left');
    merged.right = merged.right || this.touchHeld.has('right');
    merged.up = merged.up || this.touchHeld.has('up');
    merged.down = merged.down || this.touchHeld.has('down');
    merged.jumpHeld = merged.jumpHeld || this.touchHeld.has('jump');
    merged.jumpJustPressed = merged.jumpJustPressed || this.touchJustPressed.has('jump');
    merged.jumpJustReleased = merged.jumpJustReleased || this.touchJustReleased.has('jump');
    merged.shootHeld = merged.shootHeld || this.touchHeld.has('shoot');
    merged.shootJustPressed = merged.shootJustPressed || this.touchJustPressed.has('shoot');
    merged.meleeJustPressed = merged.meleeJustPressed || this.touchJustPressed.has('melee');
    merged.rollJustPressed = merged.rollJustPressed || this.touchJustPressed.has('roll');
    merged.grenadeJustPressed = merged.grenadeJustPressed || this.touchJustPressed.has('grenade');

    this.keysJustPressed.clear();
    this.keysJustReleased.clear();
    this.mouseShootJustPressed = false;
    this.mouseMeleeJustPressed = false;
    this.touchJustPressed.clear();
    this.touchJustReleased.clear();

    const gamepadEnabled = this.settings.controlMode !== 'keyboard';
    return {
      input: merged,
      gamepadPauseJustPressed: gamepadEnabled && gpResult.pauseJustPressed,
      gamepadConfirmJustPressed: gamepadEnabled && gpResult.confirmJustPressed,
      gamepadCancelJustPressed: gamepadEnabled && gpResult.cancelJustPressed,
    };
  }

  private handleEvents(events: SimEvent[]): void {
    for (const ev of events) {
      this.audio.playEvent(ev);

      switch (ev.type) {
        case 'jump':
        case 'land':
          this.pool.emitBurst(ev.x, ev.y, 5, ['#E7DEC8', '#CBD5E1'], 40, 120, -Math.PI * 0.5, Math.PI * 0.85, 3, 6, 0.18, 0.34, 320, 'circle');
          break;
        case 'double_jump':
          this.pool.emitBurst(ev.x, ev.y, 9, ['#FACC15', '#4ADE80', '#FFFFFF'], 60, 165, Math.PI * 0.5, Math.PI * 0.9, 3, 6, 0.2, 0.38, 140, 'circle');
          break;
        case 'roll':
          this.pool.emitBurst(ev.x, ev.y + 12, 8, ['#22C55E', '#FACC15', '#E7DEC8'], 50, 150, ev.dir && ev.dir > 0 ? Math.PI : 0, 0.9, 3, 6, 0.2, 0.35, 180);
          break;
        case 'shoot_pistol':
        case 'shoot_heavy':
          this.pool.emitShell(ev.x - (ev.dir ?? 1) * 14, ev.y + 2, ev.dir ?? 1);
          this.pool.emitBurst(ev.x, ev.y, ev.type === 'shoot_heavy' ? 6 : 4, ['#FEF08A', '#FB923C'], 90, 230, ev.dir && ev.dir < 0 ? Math.PI : 0, 0.7, 2.5, 5, 0.09, 0.18, 0, 'spark');
          if (ev.type === 'shoot_heavy') this.triggerRumble(65, 0.35, 0.25);
          break;
        case 'enemy_finger_shot':
          this.pool.emitBurst(ev.x, ev.y, ev.heavy ? 10 : 5, ['#EF4444', '#FACC15', '#F97316'], 70, 210, ev.dir && ev.dir < 0 ? Math.PI : 0, 0.85, 3, 6, 0.12, 0.24, 0, 'spark');
          break;
        case 'boss_dance':
          this.pool.emitBurst(ev.x, ev.y, 14, ['#EC4899', '#22D3EE', '#FDE047', '#FFFFFF'], 60, 190, -Math.PI * 0.5, Math.PI * 1.4, 3, 6, 0.25, 0.55, 90);
          this.pool.emitText(ev.x, ev.y - 14, 'GRAVANDO TAKTAK! ♪', '#EC4899', 1.1, 1.35);
          this.triggerRumble(140, 0.4, 0.5);
          break;
        case 'switch_hit':
          this.pool.emitBurst(ev.x, ev.y, 10, ['#22D3EE', '#4ADE80', '#FFFFFF'], 50, 180, -Math.PI * 0.5, Math.PI * 1.6, 3, 6, 0.2, 0.45, 140);
          if (ev.label) this.pool.emitText(ev.x, ev.y - 14, ev.label, '#4ADE80', 1.05, 0.9);
          break;
        case 'sequence_fail':
          this.pool.emitBurst(ev.x, ev.y, 8, ['#EF4444', '#F97316'], 50, 160, -Math.PI * 0.5, Math.PI * 1.4, 3, 5, 0.2, 0.4, 180);
          if (ev.label) this.pool.emitText(ev.x, ev.y - 16, ev.label, '#F87171', 1.05, 1.05);
          break;
        case 'door_open':
          this.pool.emitBurst(ev.x, ev.y, 16, ['#FACC15', '#22D3EE', '#FFFFFF'], 80, 240, -Math.PI * 0.5, Math.PI * 1.8, 3, 7, 0.28, 0.55, 220);
          if (ev.label) this.pool.emitText(ev.x, ev.y - 26, ev.label, '#FACC15', 1.1, 1.25);
          this.triggerRumble(120, 0.25, 0.45);
          this.evaluateAndUnlockTrophies();
          break;
        case 'keycard':
          this.pool.emitBurst(ev.x, ev.y, 14, ['#FACC15', '#FEF08A', '#FFFFFF'], 60, 190, -Math.PI * 0.5, Math.PI * 2, 3, 6, 0.25, 0.55, 120);
          if (ev.label) this.pool.emitText(ev.x, ev.y - 18, ev.label, '#FACC15', 1.15, 1.15);
          break;
        case 'relic':
          this.pool.emitBurst(ev.x, ev.y, 22, ['#FACC15', '#4ADE80', '#FFFFFF', '#38BDF8'], 90, 260, -Math.PI * 0.5, Math.PI * 2, 4, 8, 0.3, 0.65, 120);
          if (ev.label) this.pool.emitText(ev.x, ev.y - 22, ev.label, '#FDE047', 1.2, 1.4);
          this.evaluateAndUnlockTrophies();
          break;
        case 'collectible': {
          this.pool.emitBurst(ev.x, ev.y, 20, ['#34D399', '#22D3EE', '#FEF08A', '#FFFFFF'], 85, 240, -Math.PI * 0.5, Math.PI * 2, 3.5, 7, 0.28, 0.6, 110);
          const colId = ev.label;
          if (colId) {
            const def = getCollectibleById(colId);
            const localizedName = def?.name[this.settings.language] ?? colId;
            this.pool.emitText(ev.x, ev.y - 22, `◆ ${localizedName}`, '#34D399', 1.12, 1.35);
            this.updateSaveStore(recordCollectibleInStore(this.saveStore, this.world.stageId, colId));
          }
          this.triggerRumble(100, 0.3, 0.35);
          this.evaluateAndUnlockTrophies();
          break;
        }
        case 'checkpoint': {
          this.pool.emitBurst(ev.x, ev.y, 16, ['#4ADE80', '#FACC15', '#FFFFFF'], 70, 210, -Math.PI * 0.5, Math.PI * 1.6, 3, 6, 0.25, 0.55, 110);
          if (ev.label) this.pool.emitText(ev.x, ev.y - 18, ev.label, '#4ADE80', 1.15, 1.25);
          // Auto-save checkpoint into active Save Slot!
          const snap = buildCheckpointSnapshot(this.world);
          this.updateSaveStore(saveCheckpointInStore(this.saveStore, snap));
          this.evaluateAndUnlockTrophies();
          break;
        }
        case 'laser_zap':
          this.pool.emitBurst(ev.x, ev.y, 12, ['#EF4444', '#FEF08A', '#FFFFFF'], 80, 240, 0, Math.PI * 2, 2, 5, 0.14, 0.32, 0, 'spark');
          this.triggerRumble(160, 0.5, 0.7);
          break;
        case 'melee_hit':
        case 'enemy_hit':
          this.pool.emitBurst(ev.x, ev.y, ev.heavy ? 16 : 9, ['#84CC16', '#4D7C0F', '#FEF08A', '#FFFFFF'], 95, 290, ev.dir && ev.dir < 0 ? Math.PI : 0, 1.4, 3, 7, 0.2, 0.42, 520);
          if (ev.value) {
            this.pool.emitText(ev.x + (Math.random() - 0.5) * 16, ev.y - 16, `-${ev.value}`, ev.heavy ? '#FACC15' : '#FFFFFF', ev.heavy ? 1.25 : 0.95, 0.6);
          }
          if (this.world.maxCombo >= 10 || this.world.hitDancingBoss) {
            this.evaluateAndUnlockTrophies();
          }
          break;
        case 'enemy_kill':
          this.pool.emitBurst(ev.x, ev.y, 24, ['#84CC16', '#FACC15', '#15803D', '#EF4444', '#FFFFFF'], 120, 380, -Math.PI * 0.45, Math.PI * 1.5, 4, 9, 0.28, 0.62, 620);
          this.pool.emitText(ev.x, ev.y - 26, 'NOCAUTE!', '#FACC15', 1.2, 0.85);
          this.triggerRumble(90, 0.3, 0.45);
          this.evaluateAndUnlockTrophies();
          break;
        case 'crate_break':
          this.pool.emitBurst(ev.x, ev.y, 16, ['#C58A4A', '#9C6631', '#FACC15'], 90, 290, -Math.PI * 0.5, Math.PI * 1.3, 4, 8, 0.28, 0.55, 640);
          break;
        case 'explosion':
          this.pool.emitBurst(ev.x, ev.y, 28, ['#FEF08A', '#F97316', '#DC2626', '#475569'], 110, 420, -Math.PI * 0.5, Math.PI * 2, 6, 14, 0.28, 0.68, 320, 'circle');
          this.pool.emitBurst(ev.x, ev.y - 10, 10, ['#334155', '#64748B'], 40, 130, -Math.PI * 0.5, Math.PI, 10, 18, 0.4, 0.75, -90, 'smoke');
          this.triggerRumble(220, 0.65, 0.9);
          break;
        case 'player_hurt':
          this.pool.emitBurst(ev.x, ev.y, 16, ['#EF4444', '#FCA5A5', '#FACC15'], 110, 310, ev.dir && ev.dir < 0 ? Math.PI : 0, 1.6, 3.5, 7, 0.22, 0.46, 540);
          if (ev.value) this.pool.emitText(ev.x, ev.y - 22, `-${ev.value}`, '#F87171', 1.15, 0.72);
          this.triggerRumble(180, 0.55, 0.8);
          break;
        case 'pickup':
          this.pool.emitBurst(ev.x, ev.y, 10, ['#4ADE80', '#FACC15', '#38BDF8'], 60, 180, -Math.PI * 0.5, Math.PI * 2, 3, 6, 0.24, 0.48, 140, 'circle');
          if (ev.label) this.pool.emitText(ev.x, ev.y - 16, ev.label, '#4ADE80', 1.1, 0.9);
          break;
        case 'victory':
        case 'gameover': {
          const isVictory = ev.type === 'victory';
          const next = recordStageResultInStore(this.saveStore, {
            stageId: this.world.stageId,
            completed: isVictory,
            score: this.world.score,
            kills: this.world.kills,
            meleeKills: this.world.meleeKillsThisRun,
            relicFound: this.world.relicCollected,
            collectiblesFound: this.world.collectedCollectibles,
            doorsOpened: this.world.doors.filter((d) => d.open).length,
            elapsedSeconds: this.world.elapsedRunTime,
            clearCheckpointOnVictory: true,
          });
          this.updateSaveStore(next);
          this.evaluateAndUnlockTrophies();
          break;
        }
      }
    }
  }

  private lastHudKey = '';

  private emitHud(force = false): void {
    if (!force && this.hudThrottleAccum < 0.08) return;
    this.hudThrottleAccum = 0;
    const snap = buildHudSnapshot(this.world, this.audio.isMuted());
    const key = `${snap.phase}|${snap.stageId}|${snap.hp}|${snap.weapon}|${snap.heavyAmmo}|${snap.grenades}|${Math.round(snap.rollReadyRatio * 20)}|${snap.score}|${snap.combo}|${snap.sectorIndex}|${snap.sectorEnemiesLeft}|${snap.keysCount}|${snap.doorsOpened}|${snap.relicCollected}|${snap.collectiblesFound}|${snap.objectiveHint}|${snap.bossHp}|${snap.bossDancing}|${snap.muted}|${snap.bannerText ?? ''}`;
    if (!force && key === this.lastHudKey) return;
    this.lastHudKey = key;
    this.callbacks.onHudChange(snap);
  }

  private scheduleNextFrame(frameDurationMs: number): void {
    if (frameDurationMs > 9) {
      this.rafId = window.setTimeout(() => {
        this.rafId = window.requestAnimationFrame(this.loop);
      }, 18) as unknown as number;
    } else {
      this.rafId = window.requestAnimationFrame(this.loop);
    }
  }

  private checkDialogueTriggers(): void {
    if (this.world.phase !== 'playing' || this.activeDialogue || !this.settings.bossDialogues) {
      return;
    }

    // Zone 4 confrontation dialogue (Regional Commanders in RJ..AC, Mayor Olsob Oran in DF)
    if (this.world.currentSector === 3) {
      if (this.openDialogue('zone4_intro')) return;
    }

    // Brasília Final Boss mid-fight & defeat dialogues
    if (this.world.stageId === 'df') {
      const boss = this.world.enemies.find((e) => e.type === 'tank_boss');
      if (boss) {
        if (boss.state === 'ko') {
          this.openDialogue('boss_defeat');
        } else if (boss.hp <= boss.maxHp * 0.55) {
          this.openDialogue('boss_phase2');
        }
      }
    }
  }

  private loop = (timestamp: number): void => {
    const frameStart = performance.now();
    const rawDt = Math.max(0, (timestamp - this.lastTimestamp) / 1000);
    this.lastTimestamp = timestamp;
    const dt = Math.min(rawDt, 0.05);

    const scale = this.cssHeight / this.world.worldHeight;
    const viewportWorldWidth = this.cssWidth / Math.max(0.1, scale);

    const sampled = this.sampleCombinedInput();

    // Handle Gamepad navigation for Title, Pause, and Active Boss Dialogues
    if (!this.settingsOpen) {
      if (this.activeDialogue) {
        if (sampled.gamepadConfirmJustPressed) {
          this.advanceDialogue();
        } else if (sampled.gamepadCancelJustPressed) {
          this.skipDialogue();
        }
      } else if (this.world.phase === 'title' && sampled.gamepadConfirmJustPressed) {
        this.openMap();
      } else if (sampled.gamepadPauseJustPressed) {
        if (this.world.phase === 'playing') {
          this.pauseGame();
        } else if (this.world.phase === 'paused') {
          this.resumeGame();
        }
      }
    }

    // Freeze world simulation cleanly during Boss Dialogue or Settings Modal while playing
    const frozenForOverlay =
      this.world.phase === 'playing' && (Boolean(this.activeDialogue) || this.settingsOpen);

    if (!frozenForOverlay) {
      const events = stepWorld(this.world, sampled.input, dt, viewportWorldWidth);
      if (events.length > 0) {
        this.handleEvents(events);
      }
      this.checkDialogueTriggers();
    }

    this.syncMusicToWorld();

    if (
      !frozenForOverlay &&
      (this.world.phase === 'playing' || this.world.phase === 'title' || this.world.phase === 'map')
    ) {
      this.pool.update(dt, this.world.groundY);
    }

    if (this.world.phase !== this.lastEmittedPhase) {
      this.lastEmittedPhase = this.world.phase;
      this.syncBodyState(this.world.phase);
      this.callbacks.onPhaseChange(this.world.phase, this.world.summary);
      this.emitHud(true);
    } else {
      this.hudThrottleAccum += dt;
      this.emitHud(false);
    }

    renderWorld(this.ctx, this.world, this.pool, this.canvas.width, this.canvas.height);

    const elapsedMs = performance.now() - frameStart;
    this.scheduleNextFrame(elapsedMs);
  };
}

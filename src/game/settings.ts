import type { InputFrame } from './types';

export type Language = 'pt' | 'en' | 'es';
export type ControlMode = 'auto' | 'keyboard' | 'gamepad';

export interface GameSettings {
  language: Language;
  controlMode: ControlMode;
  bossDialogues: boolean;
  gamepadVibration: boolean;
}

export const SETTINGS_STORAGE_KEY = 'rio_dos_mortos_settings_v1';

export const SUPPORTED_LANGUAGES: Language[] = ['pt', 'en', 'es'];
export const SUPPORTED_CONTROL_MODES: ControlMode[] = ['auto', 'keyboard', 'gamepad'];

export function createDefaultSettings(): GameSettings {
  return {
    language: 'pt',
    controlMode: 'auto',
    bossDialogues: true,
    gamepadVibration: true,
  };
}

export function normalizeSettings(raw: Partial<GameSettings> | null | undefined): GameSettings {
  const base = createDefaultSettings();
  if (!raw || typeof raw !== 'object') return base;

  const language: Language =
    raw.language && SUPPORTED_LANGUAGES.includes(raw.language) ? raw.language : base.language;
  const controlMode: ControlMode =
    raw.controlMode && SUPPORTED_CONTROL_MODES.includes(raw.controlMode)
      ? raw.controlMode
      : base.controlMode;

  return {
    language,
    controlMode,
    bossDialogues: typeof raw.bossDialogues === 'boolean' ? raw.bossDialogues : base.bossDialogues,
    gamepadVibration:
      typeof raw.gamepadVibration === 'boolean' ? raw.gamepadVibration : base.gamepadVibration,
  };
}

export function loadSettings(storage?: Pick<Storage, 'getItem'>): GameSettings {
  try {
    const src = storage ?? (typeof window !== 'undefined' ? window.localStorage : undefined);
    const raw = src?.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) return createDefaultSettings();
    const parsed = JSON.parse(raw) as Partial<GameSettings>;
    return normalizeSettings(parsed);
  } catch {
    return createDefaultSettings();
  }
}

export function persistSettings(
  settings: GameSettings,
  storage?: Pick<Storage, 'setItem'>
): void {
  try {
    const dst = storage ?? (typeof window !== 'undefined' ? window.localStorage : undefined);
    dst?.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(normalizeSettings(settings)));
  } catch {
    // Ignore storage errors in private/restricted modes
  }
}

export interface GamepadButtonLike {
  pressed: boolean;
  value?: number;
}

export interface GamepadLike {
  id: string;
  connected?: boolean;
  axes: readonly number[];
  buttons: readonly GamepadButtonLike[];
}

export interface GamepadSampleState {
  buttons: boolean[];
  axisUp: boolean;
}

export interface GamepadSampleResult {
  input: InputFrame;
  pauseJustPressed: boolean;
  confirmJustPressed: boolean;
  cancelJustPressed: boolean;
  nextState: GamepadSampleState;
}

export function createEmptyGamepadState(): GamepadSampleState {
  return {
    buttons: new Array<boolean>(18).fill(false),
    axisUp: false,
  };
}

function isBtnDown(pad: GamepadLike, idx: number): boolean {
  const btn = pad.buttons[idx];
  if (!btn) return false;
  return Boolean(btn.pressed) || (typeof btn.value === 'number' && btn.value > 0.45);
}

/**
 * Pure standard Gamepad API mapper (Xbox / PlayStation / Nintendo / Generic USB-BT).
 * Standard layout:
 * - Left Stick (axes[0], axes[1]) & D-Pad (12=Up, 13=Down, 14=Left, 15=Right)
 * - 0 (A / Cross): Jump (also Confirm in dialogues/menus)
 * - 2 (X / Square) or 7 (RT / R2): Shoot
 * - 1 (B / Circle): Facão Melee (also Cancel/Skip in dialogues)
 * - 5 (RB / R1) or 4 (LB / L1): Dodge Roll
 * - 3 (Y / Triangle) or 6 (LT / L2): Grenade
 * - 9 (Start / Options): Pause
 */
export function sampleGamepadInput(
  pad: GamepadLike | null,
  prev: GamepadSampleState,
  deadzone = 0.26
): GamepadSampleResult {
  const emptyInput: InputFrame = {
    left: false,
    right: false,
    up: false,
    down: false,
    jumpHeld: false,
    jumpJustPressed: false,
    jumpJustReleased: false,
    shootHeld: false,
    shootJustPressed: false,
    meleeJustPressed: false,
    rollJustPressed: false,
    grenadeJustPressed: false,
  };

  if (!pad || pad.connected === false) {
    return {
      input: emptyInput,
      pauseJustPressed: false,
      confirmJustPressed: false,
      cancelJustPressed: false,
      nextState: createEmptyGamepadState(),
    };
  }

  const currButtons = new Array<boolean>(18).fill(false);
  for (let i = 0; i < currButtons.length; i++) {
    currButtons[i] = isBtnDown(pad, i);
  }

  const justPressed = (idx: number) => currButtons[idx] && !prev.buttons[idx];
  const justReleased = (idx: number) => !currButtons[idx] && prev.buttons[idx];

  const axisX = pad.axes[0] ?? 0;
  const axisY = pad.axes[1] ?? 0;
  const axisUp = axisY < -0.58;

  const left = axisX < -deadzone || currButtons[14];
  const right = axisX > deadzone || currButtons[15];
  const up = axisUp || currButtons[12];
  const down = axisY > 0.55 || currButtons[13];

  const jumpHeld = currButtons[0];
  const jumpJustPressed = justPressed(0);
  const jumpJustReleased = justReleased(0);

  const shootHeld = currButtons[2] || currButtons[7];
  const shootJustPressed = justPressed(2) || justPressed(7);

  const meleeJustPressed = justPressed(1);
  const rollJustPressed = justPressed(5) || justPressed(4);
  const grenadeJustPressed = justPressed(3) || justPressed(6);

  const pauseJustPressed = justPressed(9);
  const confirmJustPressed = justPressed(0) || justPressed(2);
  const cancelJustPressed = justPressed(1) || justPressed(9);

  return {
    input: {
      left,
      right,
      up,
      down,
      jumpHeld,
      jumpJustPressed,
      jumpJustReleased,
      shootHeld,
      shootJustPressed,
      meleeJustPressed,
      rollJustPressed,
      grenadeJustPressed,
    },
    pauseJustPressed,
    confirmJustPressed,
    cancelJustPressed,
    nextState: {
      buttons: currButtons,
      axisUp,
    },
  };
}

export function mergeInputFrames(
  kb: InputFrame,
  gp: InputFrame,
  mode: ControlMode
): InputFrame {
  if (mode === 'keyboard') return kb;
  if (mode === 'gamepad') return gp;
  return {
    left: kb.left || gp.left,
    right: kb.right || gp.right,
    up: kb.up || gp.up,
    down: kb.down || gp.down,
    jumpHeld: kb.jumpHeld || gp.jumpHeld,
    jumpJustPressed: kb.jumpJustPressed || gp.jumpJustPressed,
    jumpJustReleased: kb.jumpJustReleased || gp.jumpJustReleased,
    shootHeld: kb.shootHeld || gp.shootHeld,
    shootJustPressed: kb.shootJustPressed || gp.shootJustPressed,
    meleeJustPressed: kb.meleeJustPressed || gp.meleeJustPressed,
    rollJustPressed: kb.rollJustPressed || gp.rollJustPressed,
    grenadeJustPressed: kb.grenadeJustPressed || gp.grenadeJustPressed,
  };
}

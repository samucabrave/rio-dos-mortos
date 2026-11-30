import assert from 'node:assert/strict';
import test from 'node:test';
import { BOSS_DIALOGUES, getDialogueSequence } from './dialogues';
import { getControlBadges, getControlHintLine, STAGE_LOCALE, UI_STRINGS } from './i18n';
import { ALL_STAGE_IDS } from './saveSystem';
import {
  createDefaultSettings,
  createEmptyGamepadState,
  loadSettings,
  mergeInputFrames,
  persistSettings,
  sampleGamepadInput,
  SETTINGS_STORAGE_KEY,
  SUPPORTED_LANGUAGES,
  type GamepadLike,
} from './settings';
import { createEmptyInput } from './physics';

function createMemoryStorage() {
  const map = new Map<string, string>();
  return {
    getItem: (k: string) => map.get(k) ?? null,
    setItem: (k: string, v: string) => {
      map.set(k, v);
    },
  };
}

function makePad(
  axes: number[],
  pressedIndices: number[],
  connected = true
): GamepadLike {
  const buttons = Array.from({ length: 18 }, (_, i) => ({
    pressed: pressedIndices.includes(i),
    value: pressedIndices.includes(i) ? 1 : 0,
  }));
  return {
    id: 'Xbox Wireless Controller (STANDARD GAMEPAD)',
    connected,
    axes,
    buttons,
  };
}

test('settings persist and normalize language, control mode, dialogues, and rumble cleanly', () => {
  const mem = createMemoryStorage();
  const def = loadSettings(mem);
  assert.deepEqual(def, createDefaultSettings());
  assert.equal(def.language, 'pt');
  assert.equal(def.controlMode, 'auto');
  assert.equal(def.bossDialogues, true);

  persistSettings(
    {
      language: 'es',
      controlMode: 'gamepad',
      bossDialogues: false,
      gamepadVibration: false,
    },
    mem
  );

  const loaded = loadSettings(mem);
  assert.equal(loaded.language, 'es');
  assert.equal(loaded.controlMode, 'gamepad');
  assert.equal(loaded.bossDialogues, false);
  assert.equal(loaded.gamepadVibration, false);

  // Corrupted values fall back gracefully
  mem.setItem(
    SETTINGS_STORAGE_KEY,
    JSON.stringify({ language: 'fr', controlMode: 'touch_only', bossDialogues: 'yes' })
  );
  const safe = loadSettings(mem);
  assert.equal(safe.language, 'pt');
  assert.equal(safe.controlMode, 'auto');
  assert.equal(safe.bossDialogues, true);
});

test('Gamepad API sampler maps stick, deadzone, jump edges, shoot, melee, roll, grenade, and pause', () => {
  const s0 = createEmptyGamepadState();

  // Small stick drift inside deadzone must NOT trigger movement
  const driftRes = sampleGamepadInput(makePad([0.12, -0.1], []), s0);
  assert.equal(driftRes.input.left, false);
  assert.equal(driftRes.input.right, false);
  assert.equal(driftRes.input.up, false);

  // Press right stick + Jump (0) + Shoot (2) + Melee (1) + Roll (5) + Grenade (3) + Pause (9)
  const frame1 = sampleGamepadInput(makePad([0.85, 0], [0, 1, 2, 3, 5, 9]), driftRes.nextState);
  assert.equal(frame1.input.right, true);
  assert.equal(frame1.input.jumpHeld, true);
  assert.equal(frame1.input.jumpJustPressed, true);
  assert.equal(frame1.input.shootHeld, true);
  assert.equal(frame1.input.shootJustPressed, true);
  assert.equal(frame1.input.meleeJustPressed, true);
  assert.equal(frame1.input.rollJustPressed, true);
  assert.equal(frame1.input.grenadeJustPressed, true);
  assert.equal(frame1.pauseJustPressed, true);
  assert.equal(frame1.confirmJustPressed, true);

  // Holding the same buttons on frame 2 clears edge triggers
  const frame2 = sampleGamepadInput(makePad([0.85, 0], [0, 1, 2, 3, 5, 9]), frame1.nextState);
  assert.equal(frame2.input.jumpHeld, true);
  assert.equal(frame2.input.jumpJustPressed, false);
  assert.equal(frame2.input.shootHeld, true);
  assert.equal(frame2.input.shootJustPressed, false);
  assert.equal(frame2.pauseJustPressed, false);

  // Releasing Jump on frame 3 fires jumpJustReleased (variable jump cut!)
  const frame3 = sampleGamepadInput(makePad([0, 0], []), frame2.nextState);
  assert.equal(frame3.input.jumpHeld, false);
  assert.equal(frame3.input.jumpJustReleased, true);

  // Verify controlMode isolation in mergeInputFrames
  const kb = { ...createEmptyInput(), left: true, shootHeld: true };
  const gp = { ...createEmptyInput(), right: true, jumpJustPressed: true };
  assert.equal(mergeInputFrames(kb, gp, 'keyboard').right, false);
  assert.equal(mergeInputFrames(kb, gp, 'keyboard').left, true);
  assert.equal(mergeInputFrames(kb, gp, 'gamepad').left, false);
  assert.equal(mergeInputFrames(kb, gp, 'gamepad').right, true);
  assert.equal(mergeInputFrames(kb, gp, 'auto').left, true);
  assert.equal(mergeInputFrames(kb, gp, 'auto').right, true);
});

test('all 7 states have localized PT/EN/ES copy and boss/commander dialogues', () => {
  for (const lang of SUPPORTED_LANGUAGES) {
    assert.ok(UI_STRINGS[lang].settingsTitle.length > 0);
    assert.ok(getControlHintLine(lang, 'keyboard').length > 10);
    assert.ok(getControlHintLine(lang, 'gamepad').length > 10);
    assert.equal(getControlBadges(lang, 'gamepad').shoot, 'X/□');

    for (const sid of ALL_STAGE_IDS) {
      const loc = STAGE_LOCALE[lang][sid];
      assert.ok(loc.name.length > 0);
      assert.equal(loc.sectors.length, 4);
      const intro = getDialogueSequence(sid, 'zone4_intro');
      assert.ok(intro && intro.lines.length >= 2, `Missing zone4_intro dialogue for ${sid}`);
      for (const line of intro.lines) {
        assert.ok(line.text[lang].length > 10, `Missing ${lang} dialogue text in ${intro.id}`);
      }
    }
  }

  // Brasília (DF) has full 3-beat Final Boss dialogue arc
  assert.ok(getDialogueSequence('df', 'zone4_intro'));
  assert.ok(getDialogueSequence('df', 'boss_phase2'));
  assert.ok(getDialogueSequence('df', 'boss_defeat'));
  assert.ok(BOSS_DIALOGUES.length >= 9);
});

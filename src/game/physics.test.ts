import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildCheckpointSnapshot,
  createEmptyInput,
  createInitialWorld,
  createStageWorld,
  damageEnemy,
  damagePlayer,
  getActiveSectorEnemiesCount,
  stepWorld,
  triggerSwitch,
} from './physics';
import { ALL_STAGE_IDS } from './saveSystem';

test('all 7 Brazilian state stages (RJ..DF) build larger 5600px vertical maps and Rio survives 4s idle', () => {
  assert.equal(ALL_STAGE_IDS.length, 7);
  assert.equal(ALL_STAGE_IDS.includes('rs' as never), false);
  assert.equal(ALL_STAGE_IDS[ALL_STAGE_IDS.length - 1], 'df');

  for (const sid of ALL_STAGE_IDS) {
    const w = createStageWorld(sid, 0, 'playing');
    assert.equal(w.stageId, sid);
    assert.equal(w.worldWidth, 5600);
    assert.equal(w.sectors.length, 4);
    assert.equal(w.doors.length, 3);
    assert.ok(w.checkpoints.length >= 3);
    assert.ok(w.lasers.length >= 3);
    assert.ok(w.pickups.some((p) => p.kind === 'relic'));
    // Verify genuine vertical climb platforms reaching above y = -200!
    assert.ok(
      w.platforms.some((plat) => plat.y <= -200),
      `${sid} must have high vertical climb platforms`
    );
  }

  const world = createInitialWorld(0, 'playing');
  const startHp = world.player.hp;
  const input = createEmptyInput();
  for (let i = 0; i < 240; i++) {
    stepWorld(world, input, 1 / 60);
  }
  assert.equal(world.phase, 'playing');
  assert.equal(world.player.hp, startHp);
});

test('vertical climb tracks cameraY smoothly upward and elevated checkpoint restores player height', () => {
  const world = createStageWorld('ba', 0, 'playing');
  const summitCp = world.checkpoints.find((c) => c.y < 0);
  assert.ok(summitCp, 'Every stage must include a high-altitude summit checkpoint');

  // Place Marquin at the summit checkpoint and step simulation -> cameraY pans upward & saves Y!
  world.player.x = summitCp.x;
  world.player.y = summitCp.y;
  world.player.hp = 55;
  world.currentSector = 1;
  world.highestUnlockedX = world.sectors[1].lockX;

  const evs = stepWorld(world, createEmptyInput(), 1 / 60);
  assert.ok(evs.some((e) => e.type === 'checkpoint'));
  assert.equal(summitCp.activated, true);
  assert.equal(world.player.hp, 90);

  for (let i = 0; i < 30; i++) {
    stepWorld(world, createEmptyInput(), 1 / 60);
  }
  assert.ok(world.cameraY < -150, 'Camera must pan upward when Marquin climbs high terraces');

  const snap = buildCheckpointSnapshot(world);
  assert.equal(snap.y, summitCp.y);

  const restored = createStageWorld('ba', 0, 'playing', snap);
  assert.equal(restored.player.x, Math.round(summitCp.x));
  assert.equal(restored.player.y, summitCp.y);
  assert.ok(restored.cameraY < -150);
});

test('jump, variable jump cut, apex hang-time, and double jump somersault behave deterministically', () => {
  const world = createInitialWorld(0, 'playing');
  const jumpIn = createEmptyInput();
  jumpIn.jumpJustPressed = true;
  jumpIn.jumpHeld = true;
  const ev1 = stepWorld(world, jumpIn, 1 / 60);
  assert.ok(ev1.some((e) => e.type === 'jump'));
  assert.equal(world.player.onGround, false);
  assert.ok(world.player.vy < -500);

  const preCutVy = world.player.vy;
  const cutIn = createEmptyInput();
  cutIn.jumpJustReleased = true;
  stepWorld(world, cutIn, 1 / 60);
  assert.ok(world.player.vy > preCutVy * 0.65);

  const djIn = createEmptyInput();
  djIn.jumpJustPressed = true;
  djIn.jumpHeld = true;
  const ev2 = stepWorld(world, djIn, 1 / 60);
  assert.ok(ev2.some((e) => e.type === 'double_jump'));
  assert.equal(world.player.jumpsRemaining, 0);
  assert.ok(world.player.flipTimer > 0.25);
});

test('dodge roll grants invulnerability frames against enemy shots and lasers', () => {
  const world = createInitialWorld(0, 'playing');
  const rollIn = createEmptyInput();
  rollIn.rollJustPressed = true;
  stepWorld(world, rollIn, 1 / 60);

  assert.ok(world.player.rollTimer > 0);
  const events: ReturnType<typeof stepWorld> = [];
  const tookDamage = damagePlayer(world, 20, world.player.x + 80, events);
  assert.equal(tookDamage, false);
  assert.equal(world.player.hp, 100);
});

test('locked doors physically block Marquin until opened by keycard, shootable switch, or 1-2-3 sequence', () => {
  const world = createStageWorld('rj', 0, 'playing');
  const door1 = world.doors[0];
  assert.equal(door1.open, false);

  // Move Marquin up against closed Door 1 and push right -> must be blocked before door1.x
  world.player.x = door1.x - 25;
  world.player.y = world.groundY;
  const moveRight = createEmptyInput();
  moveRight.right = true;
  for (let i = 0; i < 30; i++) {
    stepWorld(world, moveRight, 1 / 60);
  }
  assert.ok(world.player.x < door1.x, 'Closed door must physically block player movement');

  // Collect golden keycard -> automatically opens Door 1!
  const keyPick = world.pickups.find((p) => p.kind === 'keycard');
  assert.ok(keyPick);
  world.player.x = keyPick.x;
  world.player.y = keyPick.y + 24;
  const idle = createEmptyInput();
  const keyEvs = stepWorld(world, idle, 1 / 60);
  assert.ok(keyEvs.some((e) => e.type === 'keycard'));
  assert.ok(keyEvs.some((e) => e.type === 'door_open'));
  assert.equal(door1.open, true);

  // Test 1->2->3 sequence puzzle for Door 3 (wrong order resets, right order unlocks!)
  const door3 = world.doors[2];
  const seqSwitches = world.switches
    .filter((s) => s.doorId === door3.id)
    .sort((a, b) => (a.sequenceOrder ?? 0) - (b.sequenceOrder ?? 0));
  assert.equal(seqSwitches.length, 3);

  const evs: ReturnType<typeof stepWorld> = [];
  assert.equal(triggerSwitch(world, seqSwitches[1], evs), false);
  assert.ok(evs.some((e) => e.type === 'sequence_fail'));
  assert.equal(door3.open, false);

  assert.equal(triggerSwitch(world, seqSwitches[0], evs), true);
  assert.equal(triggerSwitch(world, seqSwitches[1], evs), true);
  assert.equal(triggerSwitch(world, seqSwitches[2], evs), true);
  assert.equal(door3.open, true);
});

test('Brasilia (DF) hosts final boss Prefeito Olsob Oran with TakTak dance and triggers victory', () => {
  const world = createStageWorld('df', 0, 'playing');
  const boss = world.enemies.find((e) => e.type === 'tank_boss');
  assert.ok(boss, 'Boss Prefeito Olsob Oran must exist in Brasilia (DF)');
  assert.equal(boss.sector, 3);

  world.currentSector = boss.sector;
  world.highestUnlockedX = world.sectors[boss.sector].lockX;
  for (const d of world.doors) {
    d.open = true;
    d.openProgress = 1;
  }
  world.player.x = boss.x - 190;
  world.player.y = boss.y;
  boss.taktakCooldown = 0;
  boss.attackCooldown = 1.5;
  boss.state = 'approach';

  const idle = createEmptyInput();
  const danceEvents = stepWorld(world, idle, 1 / 60);
  assert.equal(boss.state, 'taktak_dance');
  assert.ok(danceEvents.some((e) => e.type === 'boss_dance'));

  const hpBefore = boss.hp;
  const hitEvs: ReturnType<typeof stepWorld> = [];
  damageEnemy(world, boss, 20, 0, 0, false, hitEvs);
  assert.equal(boss.hp, hpBefore - 25);

  for (let i = 0; i < 45; i++) stepWorld(world, idle, 1 / 60);
  assert.ok(world.projectiles.some((p) => p.owner === 'enemy' && p.kind === 'taktak_note'));

  for (const e of world.enemies.filter((x) => x.sector === boss.sector)) {
    damageEnemy(world, e, 9999, 200, -100, true, hitEvs);
  }
  for (let i = 0; i < 65; i++) stepWorld(world, idle, 1 / 60);

  assert.equal(getActiveSectorEnemiesCount(world, boss.sector), 0);
  assert.equal(world.phase, 'victory');
  assert.equal(world.summary?.outcome, 'victory');
  assert.equal(world.summary?.stageId, 'df');
});

test('player defeat reaches gameover cleanly without clamping HP to 1', () => {
  const world = createStageWorld('mg', 0, 'playing');
  const events: ReturnType<typeof stepWorld> = [];
  const hit = damagePlayer(world, 150, world.player.x + 100, events);
  assert.equal(hit, true);
  assert.equal(world.player.hp, 0);

  const idle = createEmptyInput();
  for (let i = 0; i < 45; i++) stepWorld(world, idle, 1 / 60);
  assert.equal(world.phase, 'gameover');
  assert.equal(world.summary?.outcome, 'gameover');
});

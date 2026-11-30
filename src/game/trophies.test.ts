import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { createEmptyInput, createStageWorld, stepWorld } from './physics';
import {
  ALL_STAGE_IDS,
  createDefaultSaveStore,
  getActiveSlot,
  recordCollectibleInStore,
  recordStageResultInStore,
  unlockTrophiesInStore,
} from './saveSystem';
import {
  ALL_TROPHY_IDS,
  countSlotCollectibles,
  evaluateTrophies,
  getStageCollectibles,
  STAGE_COLLECTIBLES,
  TOTAL_CAMPAIGN_COLLECTIBLES,
  TOTAL_COLLECTIBLES_PER_STAGE,
  TROPHIES,
} from './trophies';

test('Every one of the 7 states defines 3 unique localized hidden collectibles (21 total)', () => {
  const seenIds = new Set<string>();
  let total = 0;

  for (const stageId of ALL_STAGE_IDS) {
    const items = getStageCollectibles(stageId);
    assert.equal(items.length, TOTAL_COLLECTIBLES_PER_STAGE);
    for (const item of items) {
      assert.equal(seenIds.has(item.id), false);
      seenIds.add(item.id);
      assert.ok(item.name.pt.length > 2);
      assert.ok(item.name.en.length > 2);
      assert.ok(item.name.es.length > 2);
      total += 1;
    }

    const world = createStageWorld(stageId, 0, 'playing');
    const spawned = world.pickups.filter((pk) => pk.kind === 'collectible');
    assert.equal(spawned.length, 3);
  }

  assert.equal(total, TOTAL_CAMPAIGN_COLLECTIBLES);
  assert.equal(TROPHIES.length, 12);
});

test('Collecting a hidden collectible awards +350 score, emits collectible event, and persists across reloads', () => {
  const world = createStageWorld('rj', 0, 'playing');
  const target = world.pickups.find((pk) => pk.kind === 'collectible');
  assert.ok(target && target.collectibleId);

  // Move Marquin right onto the hidden collectible
  world.player.x = target.x;
  world.player.y = target.y + 32;
  const events = stepWorld(world, createEmptyInput(), 0.016, 960);

  assert.ok(events.some((e) => e.type === 'collectible' && e.label === target.collectibleId));
  assert.equal(world.collectedCollectibles.includes(target.collectibleId), true);
  assert.equal(world.score, 350);

  // Reloading the stage with alreadyFoundCollectibles removes collected items and keeps count
  const reloaded = createStageWorld('rj', 350, 'playing', null, [target.collectibleId]);
  assert.equal(reloaded.collectedCollectibles.length, 1);
  assert.equal(reloaded.pickups.filter((pk) => pk.kind === 'collectible').length, 2);
});

test('evaluateTrophies unlocks campaign, combat, collectible, and platinum trophies deterministically', () => {
  let store = createDefaultSaveStore();

  // Record 1 collectible -> unlocks first_collectible
  store = recordCollectibleInStore(store, 'rj', STAGE_COLLECTIBLES.rj[0].id);
  let newly = evaluateTrophies(getActiveSlot(store));
  assert.deepEqual(newly, ['first_collectible']);
  store = unlockTrophiesInStore(store, newly);

  // Complete RJ + 3 collectibles + relic + 3 doors + summit + combo 10x + 10 melee kills
  for (const col of STAGE_COLLECTIBLES.rj) {
    store = recordCollectibleInStore(store, 'rj', col.id);
  }
  store = recordStageResultInStore(store, {
    stageId: 'rj',
    completed: true,
    score: 5000,
    kills: 12,
    meleeKills: 10,
    relicFound: true,
    collectiblesFound: STAGE_COLLECTIBLES.rj.map((c) => c.id),
    doorsOpened: 3,
    elapsedSeconds: 120,
  });

  newly = evaluateTrophies(getActiveSlot(store), {
    stageId: 'rj',
    maxCombo: 10,
    doorsOpened: 3,
    reachedSummitCheckpoint: true,
    hitDancingBoss: true,
  });
  assert.ok(newly.includes('first_blood'));
  assert.ok(newly.includes('door_breaker'));
  assert.ok(newly.includes('sky_climber'));
  assert.ok(newly.includes('combo_master'));
  assert.ok(newly.includes('blade_dancer'));
  assert.ok(newly.includes('stage_collector'));
  assert.ok(newly.includes('taktak_hunter'));
  assert.equal(newly.includes('platinum_brasil'), false);
  store = unlockTrophiesInStore(store, newly);

  // Complete remaining states & collect all 21 hidden collectibles -> unlocks remaining + Platinum!
  for (const stageId of ALL_STAGE_IDS) {
    for (const col of STAGE_COLLECTIBLES[stageId]) {
      store = recordCollectibleInStore(store, stageId, col.id);
    }
    store = recordStageResultInStore(store, {
      stageId,
      completed: true,
      score: 6000,
      kills: 10,
      relicFound: true,
      collectiblesFound: STAGE_COLLECTIBLES[stageId].map((c) => c.id),
      doorsOpened: 3,
      elapsedSeconds: 110,
    });
  }

  assert.equal(countSlotCollectibles(getActiveSlot(store)), 21);
  newly = evaluateTrophies(getActiveSlot(store));
  assert.ok(newly.includes('halfway_hero'));
  assert.ok(newly.includes('brasilia_liberated'));
  assert.ok(newly.includes('all_collectibles'));
  assert.ok(newly.includes('platinum_brasil'));
  store = unlockTrophiesInStore(store, newly);
  assert.equal(getActiveSlot(store).unlockedTrophies.length, ALL_TROPHY_IDS.length);
});

test('Default Windows icon file electron/icon.ico has multi-size uncompressed BMP DIB frames for NSIS & Windows', () => {
  const icoPath = path.resolve(process.cwd(), 'electron', 'icon.ico');
  assert.equal(fs.existsSync(icoPath), true);
  const buf = fs.readFileSync(icoPath);
  assert.ok(buf.length > 1000);
  // Windows ICO magic header: 00 00 01 00
  assert.equal(buf.readUInt16LE(0), 0);
  assert.equal(buf.readUInt16LE(2), 1);
  const count = buf.readUInt16LE(4);
  assert.ok(count >= 4);

  let has256 = false;
  for (let i = 0; i < count; i++) {
    const base = 6 + i * 16;
    const width = buf[base] === 0 ? 256 : buf[base];
    const height = buf[base + 1] === 0 ? 256 : buf[base + 1];
    const offset = buf.readUInt32LE(base + 12);
    // Uncompressed BITMAPINFOHEADER (biSize=40, biCompression=0 BI_RGB) for full NSIS compatibility
    assert.equal(buf.readUInt32LE(offset), 40);
    assert.equal(buf.readUInt32LE(offset + 16), 0);
    if (width === 256 && height === 256) {
      has256 = true;
    }
  }
  assert.equal(has256, true);
});

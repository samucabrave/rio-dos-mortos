import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ALL_STAGE_IDS,
  countSlotCompletion,
  createDefaultSaveStore,
  exportSaveSlotJson,
  getActiveSlot,
  getHighestUnlockedStageId,
  getNextLockedStageIndex,
  getUnlockedStageIds,
  importSaveSlotJson,
  isStageUnlocked,
  loadSaveStore,
  persistSaveStore,
  recordStageResultInStore,
  resetSaveSlotInStore,
  saveCheckpointInStore,
  selectSaveSlot,
} from './saveSystem';

test('progressive campaign unlocking reveals only RJ initially and unlocks each next state sequentially to Brasilia DF', () => {
  let store = createDefaultSaveStore();
  let slot = getActiveSlot(store);

  // Fresh save: ONLY Stage 1 (RJ) is unlocked; all others hidden & locked!
  assert.deepEqual(getUnlockedStageIds(slot), ['rj']);
  assert.equal(isStageUnlocked(slot, 'rj'), true);
  assert.equal(isStageUnlocked(slot, 'sp'), false);
  assert.equal(isStageUnlocked(slot, 'df'), false);
  assert.equal(getHighestUnlockedStageId(slot), 'rj');
  assert.equal(getNextLockedStageIndex(slot), 1);

  // Complete RJ -> reveals SP, keeps MG..DF hidden!
  store = recordStageResultInStore(store, {
    stageId: 'rj',
    completed: true,
    score: 2600,
    kills: 14,
    relicFound: true,
    doorsOpened: 3,
    elapsedSeconds: 95,
  });
  slot = getActiveSlot(store);
  assert.deepEqual(getUnlockedStageIds(slot), ['rj', 'sp']);
  assert.equal(isStageUnlocked(slot, 'sp'), true);
  assert.equal(isStageUnlocked(slot, 'mg'), false);
  assert.equal(getNextLockedStageIndex(slot), 2);

  // Complete SP -> MG -> BA -> MA -> AC unlocks final boss Brasilia (DF)!
  for (const sid of ['sp', 'mg', 'ba', 'ma', 'ac'] as const) {
    store = recordStageResultInStore(store, {
      stageId: sid,
      completed: true,
      score: 2000,
      kills: 10,
      relicFound: false,
      doorsOpened: 3,
      elapsedSeconds: 100,
    });
  }
  slot = getActiveSlot(store);
  assert.deepEqual(getUnlockedStageIds(slot), ALL_STAGE_IDS);
  assert.equal(isStageUnlocked(slot, 'df'), true);
  assert.equal(getNextLockedStageIndex(slot), null);
});

test('multi-slot save store persists victories, relics, elevated checkpoints, and slot switching', () => {
  const mem = new Map<string, string>();
  const mockStorage = {
    getItem: (k: string) => mem.get(k) ?? null,
    setItem: (k: string, v: string) => {
      mem.set(k, v);
    },
  };

  let store = createDefaultSaveStore();
  assert.equal(store.slots.length, 3);
  assert.equal(getActiveSlot(store).id, 'slot-1');

  // Save a mid-stage elevated summit checkpoint in Rio on Slot 1
  store = saveCheckpointInStore(store, {
    stageId: 'rj',
    x: 2175,
    y: -235,
    hp: 90,
    heavyAmmo: 32,
    grenades: 3,
    score: 1450,
    kills: 5,
    sectorIndex: 1,
    openedDoorIds: ['rj-door-1'],
    activatedSwitchIds: ['rj-sw-z2-target'],
    collectedKeys: ['rj-key-gold'],
    relicCollected: false,
    savedAt: new Date().toISOString(),
  });
  assert.equal(getActiveSlot(store).checkpoint?.stageId, 'rj');
  assert.equal(getActiveSlot(store).checkpoint?.y, -235);

  // Complete Rio with relic collected -> clears RJ checkpoint & increments completion
  store = recordStageResultInStore(store, {
    stageId: 'rj',
    completed: true,
    score: 3800,
    kills: 14,
    relicFound: true,
    doorsOpened: 3,
    elapsedSeconds: 112,
  });

  persistSaveStore(store, mockStorage);
  const reloaded = loadSaveStore(mockStorage);
  const slot1 = getActiveSlot(reloaded);
  assert.equal(slot1.stages.rj.completed, true);
  assert.equal(slot1.stages.rj.relicFound, true);
  assert.equal(slot1.stages.rj.bestScore, 3800);
  assert.equal(slot1.checkpoint, null);
  assert.deepEqual(countSlotCompletion(slot1), {
    completedStages: 1,
    relicsFound: 1,
    collectiblesFound: 0,
    trophiesUnlocked: 0,
  });

  // Switch to Slot 2 -> independent clean state
  const onSlot2 = selectSaveSlot(reloaded, 'slot-2');
  assert.equal(getActiveSlot(onSlot2).id, 'slot-2');
  assert.equal(getActiveSlot(onSlot2).stages.rj.completed, false);
  assert.equal(isStageUnlocked(getActiveSlot(onSlot2), 'sp'), false);

  // Export Slot 1 JSON and import into Slot 3
  const json = exportSaveSlotJson(slot1);
  const imported = importSaveSlotJson(onSlot2, 'slot-3', json);
  assert.ok(imported);
  assert.equal(getActiveSlot(imported).id, 'slot-3');
  assert.equal(getActiveSlot(imported).stages.rj.bestScore, 3800);
  assert.equal(isStageUnlocked(getActiveSlot(imported), 'sp'), true);

  // Reset Slot 3 clears it cleanly
  const cleared = resetSaveSlotInStore(imported, 'slot-3');
  assert.equal(getActiveSlot(cleared).stages.rj.completed, false);
  assert.equal(getActiveSlot(cleared).totalScore, 0);
  assert.equal(isStageUnlocked(getActiveSlot(cleared), 'sp'), false);
});

import type {
  CheckpointSnapshot,
  SaveSlotData,
  SaveStore,
  StageId,
  StageProgressRecord,
} from './types';

export const SAVE_STORE_KEY = 'rio_dos_mortos_saves_v3';
export const ALL_STAGE_IDS: StageId[] = ['rj', 'sp', 'mg', 'ba', 'ma', 'ac', 'df'];

export function createEmptyStageProgress(): StageProgressRecord {
  return {
    completed: false,
    bestScore: 0,
    relicFound: false,
    doorsOpened: 0,
    bestTimeSeconds: null,
    collectiblesFound: [],
  };
}

export function createEmptySaveSlot(id: string, name: string): SaveSlotData {
  return {
    id,
    name,
    updatedAt: null,
    totalScore: 0,
    totalKills: 0,
    meleeKills: 0,
    unlockedTrophies: [],
    stages: {
      rj: createEmptyStageProgress(),
      sp: createEmptyStageProgress(),
      mg: createEmptyStageProgress(),
      ba: createEmptyStageProgress(),
      ma: createEmptyStageProgress(),
      ac: createEmptyStageProgress(),
      df: createEmptyStageProgress(),
    },
    checkpoint: null,
  };
}

export function createDefaultSaveStore(): SaveStore {
  return {
    activeSlotId: 'slot-1',
    slots: [
      createEmptySaveSlot('slot-1', 'Slot 1'),
      createEmptySaveSlot('slot-2', 'Slot 2'),
      createEmptySaveSlot('slot-3', 'Slot 3'),
    ],
  };
}

/**
 * Progressive Campaign Unlocking:
 * Stage 0 (RJ) is always unlocked. Every subsequent state remains hidden & locked
 * until the player completes the state immediately preceding it!
 */
export function isStageUnlocked(slot: SaveSlotData, stageId: StageId): boolean {
  const idx = ALL_STAGE_IDS.indexOf(stageId);
  if (idx <= 0) return idx === 0;
  if (slot.stages[stageId]?.completed) return true;
  const prevId = ALL_STAGE_IDS[idx - 1];
  return Boolean(slot.stages[prevId]?.completed);
}

export function getUnlockedStageIds(slot: SaveSlotData): StageId[] {
  return ALL_STAGE_IDS.filter((id) => isStageUnlocked(slot, id));
}

export function getHighestUnlockedStageId(slot: SaveSlotData): StageId {
  const unlocked = getUnlockedStageIds(slot);
  return unlocked[unlocked.length - 1] ?? ALL_STAGE_IDS[0];
}

export function getNextLockedStageIndex(slot: SaveSlotData): number | null {
  for (let i = 0; i < ALL_STAGE_IDS.length; i++) {
    if (!isStageUnlocked(slot, ALL_STAGE_IDS[i])) {
      return i;
    }
  }
  return null;
}

function normalizeSlot(
  raw: Partial<SaveSlotData> | null | undefined,
  fallbackId: string,
  fallbackName: string
): SaveSlotData {
  const base = createEmptySaveSlot(fallbackId, fallbackName);
  if (!raw || typeof raw !== 'object') return base;

  const stages = { ...base.stages };
  if (raw.stages && typeof raw.stages === 'object') {
    for (const sid of ALL_STAGE_IDS) {
      const s = raw.stages[sid];
      if (s && typeof s === 'object') {
        stages[sid] = {
          completed: Boolean(s.completed),
          bestScore:
            typeof s.bestScore === 'number' && Number.isFinite(s.bestScore)
              ? Math.max(0, Math.round(s.bestScore))
              : 0,
          relicFound: Boolean(s.relicFound),
          doorsOpened:
            typeof s.doorsOpened === 'number' && Number.isFinite(s.doorsOpened)
              ? Math.max(0, Math.round(s.doorsOpened))
              : 0,
          bestTimeSeconds:
            typeof s.bestTimeSeconds === 'number' && Number.isFinite(s.bestTimeSeconds)
              ? Math.max(0, Math.round(s.bestTimeSeconds))
              : null,
          collectiblesFound: Array.isArray(s.collectiblesFound)
            ? Array.from(
                new Set(s.collectiblesFound.filter((v): v is string => typeof v === 'string'))
              )
            : [],
        };
      }
    }
  }

  let checkpoint: CheckpointSnapshot | null = null;
  if (
    raw.checkpoint &&
    typeof raw.checkpoint === 'object' &&
    ALL_STAGE_IDS.includes(raw.checkpoint.stageId)
  ) {
    checkpoint = {
      stageId: raw.checkpoint.stageId,
      x:
        typeof raw.checkpoint.x === 'number' && Number.isFinite(raw.checkpoint.x)
          ? raw.checkpoint.x
          : 185,
      y:
        typeof raw.checkpoint.y === 'number' && Number.isFinite(raw.checkpoint.y)
          ? Math.max(-460, Math.min(516, raw.checkpoint.y))
          : 516,
      hp:
        typeof raw.checkpoint.hp === 'number' && Number.isFinite(raw.checkpoint.hp)
          ? Math.max(20, Math.min(100, Math.round(raw.checkpoint.hp)))
          : 100,
      heavyAmmo:
        typeof raw.checkpoint.heavyAmmo === 'number' && Number.isFinite(raw.checkpoint.heavyAmmo)
          ? Math.max(0, Math.round(raw.checkpoint.heavyAmmo))
          : 0,
      grenades:
        typeof raw.checkpoint.grenades === 'number' && Number.isFinite(raw.checkpoint.grenades)
          ? Math.max(0, Math.round(raw.checkpoint.grenades))
          : 3,
      score:
        typeof raw.checkpoint.score === 'number' && Number.isFinite(raw.checkpoint.score)
          ? Math.max(0, Math.round(raw.checkpoint.score))
          : 0,
      kills:
        typeof raw.checkpoint.kills === 'number' && Number.isFinite(raw.checkpoint.kills)
          ? Math.max(0, Math.round(raw.checkpoint.kills))
          : 0,
      sectorIndex:
        typeof raw.checkpoint.sectorIndex === 'number' && Number.isFinite(raw.checkpoint.sectorIndex)
          ? Math.max(0, Math.round(raw.checkpoint.sectorIndex))
          : 0,
      openedDoorIds: Array.isArray(raw.checkpoint.openedDoorIds)
        ? raw.checkpoint.openedDoorIds.filter((v): v is string => typeof v === 'string')
        : [],
      activatedSwitchIds: Array.isArray(raw.checkpoint.activatedSwitchIds)
        ? raw.checkpoint.activatedSwitchIds.filter((v): v is string => typeof v === 'string')
        : [],
      collectedKeys: Array.isArray(raw.checkpoint.collectedKeys)
        ? raw.checkpoint.collectedKeys.filter((v): v is string => typeof v === 'string')
        : [],
      collectedCollectibles: Array.isArray(raw.checkpoint.collectedCollectibles)
        ? Array.from(
            new Set(
              raw.checkpoint.collectedCollectibles.filter((v): v is string => typeof v === 'string')
            )
          )
        : [],
      relicCollected: Boolean(raw.checkpoint.relicCollected),
      savedAt:
        typeof raw.checkpoint.savedAt === 'string'
          ? raw.checkpoint.savedAt
          : new Date().toISOString(),
    };
  }

  return {
    id: fallbackId,
    name:
      typeof raw.name === 'string' && raw.name.trim().length > 0
        ? raw.name.trim().slice(0, 24)
        : fallbackName,
    updatedAt: typeof raw.updatedAt === 'string' ? raw.updatedAt : null,
    totalScore:
      typeof raw.totalScore === 'number' && Number.isFinite(raw.totalScore)
        ? Math.max(0, Math.round(raw.totalScore))
        : 0,
    totalKills:
      typeof raw.totalKills === 'number' && Number.isFinite(raw.totalKills)
        ? Math.max(0, Math.round(raw.totalKills))
        : 0,
    meleeKills:
      typeof raw.meleeKills === 'number' && Number.isFinite(raw.meleeKills)
        ? Math.max(0, Math.round(raw.meleeKills))
        : 0,
    unlockedTrophies: Array.isArray(raw.unlockedTrophies)
      ? Array.from(
          new Set(raw.unlockedTrophies.filter((v): v is string => typeof v === 'string'))
        )
      : [],
    stages,
    checkpoint,
  };
}

export function loadSaveStore(storage?: Pick<Storage, 'getItem'>): SaveStore {
  const store = createDefaultSaveStore();
  try {
    const src = storage ?? (typeof window !== 'undefined' ? window.localStorage : undefined);
    const raw = src?.getItem(SAVE_STORE_KEY);
    if (!raw) return store;
    const parsed = JSON.parse(raw) as Partial<SaveStore>;
    if (!parsed || typeof parsed !== 'object') return store;

    const slots = store.slots.map((def, i) => {
      const found = Array.isArray(parsed.slots)
        ? parsed.slots.find((s) => s?.id === def.id) ?? parsed.slots[i]
        : undefined;
      return normalizeSlot(found, def.id, def.name);
    });

    const activeSlotId =
      typeof parsed.activeSlotId === 'string' && slots.some((s) => s.id === parsed.activeSlotId)
        ? parsed.activeSlotId
        : slots[0].id;

    return { activeSlotId, slots };
  } catch {
    return store;
  }
}

export function persistSaveStore(store: SaveStore, storage?: Pick<Storage, 'setItem'>): void {
  try {
    const dst = storage ?? (typeof window !== 'undefined' ? window.localStorage : undefined);
    dst?.setItem(SAVE_STORE_KEY, JSON.stringify(store));
  } catch {
    // Ignore private mode / quota errors
  }
}

export function getActiveSlot(store: SaveStore): SaveSlotData {
  return store.slots.find((s) => s.id === store.activeSlotId) ?? store.slots[0];
}

export function selectSaveSlot(store: SaveStore, slotId: string): SaveStore {
  if (!store.slots.some((s) => s.id === slotId)) return store;
  return { ...store, activeSlotId: slotId };
}

export function countSlotCompletion(slot: SaveSlotData): {
  completedStages: number;
  relicsFound: number;
  collectiblesFound: number;
  trophiesUnlocked: number;
} {
  let completedStages = 0;
  let relicsFound = 0;
  let collectiblesFound = 0;
  for (const id of ALL_STAGE_IDS) {
    if (slot.stages[id].completed) completedStages += 1;
    if (slot.stages[id].relicFound) relicsFound += 1;
    collectiblesFound += slot.stages[id].collectiblesFound?.length ?? 0;
  }
  return {
    completedStages,
    relicsFound,
    collectiblesFound,
    trophiesUnlocked: slot.unlockedTrophies?.length ?? 0,
  };
}

export function recordCollectibleInStore(
  store: SaveStore,
  stageId: StageId,
  collectibleId: string
): SaveStore {
  const now = new Date().toISOString();
  return {
    ...store,
    slots: store.slots.map((slot) => {
      if (slot.id !== store.activeSlotId) return slot;
      const prev = slot.stages[stageId];
      if (prev.collectiblesFound.includes(collectibleId)) return slot;
      return {
        ...slot,
        updatedAt: now,
        stages: {
          ...slot.stages,
          [stageId]: {
            ...prev,
            collectiblesFound: [...prev.collectiblesFound, collectibleId],
          },
        },
      };
    }),
  };
}

export function unlockTrophiesInStore(store: SaveStore, trophyIds: string[]): SaveStore {
  if (trophyIds.length === 0) return store;
  const now = new Date().toISOString();
  return {
    ...store,
    slots: store.slots.map((slot) => {
      if (slot.id !== store.activeSlotId) return slot;
      const merged = Array.from(new Set([...(slot.unlockedTrophies ?? []), ...trophyIds]));
      if (merged.length === (slot.unlockedTrophies?.length ?? 0)) return slot;
      return {
        ...slot,
        updatedAt: now,
        unlockedTrophies: merged,
      };
    }),
  };
}

export function saveCheckpointInStore(
  store: SaveStore,
  checkpoint: CheckpointSnapshot
): SaveStore {
  const now = new Date().toISOString();
  return {
    ...store,
    slots: store.slots.map((slot) =>
      slot.id === store.activeSlotId
        ? {
            ...slot,
            updatedAt: now,
            checkpoint: { ...checkpoint, savedAt: now },
          }
        : slot
    ),
  };
}

export function recordStageResultInStore(
  store: SaveStore,
  params: {
    stageId: StageId;
    completed: boolean;
    score: number;
    kills: number;
    meleeKills?: number;
    relicFound: boolean;
    collectiblesFound?: string[];
    doorsOpened: number;
    elapsedSeconds: number;
    clearCheckpointOnVictory?: boolean;
  }
): SaveStore {
  const now = new Date().toISOString();
  return {
    ...store,
    slots: store.slots.map((slot) => {
      if (slot.id !== store.activeSlotId) return slot;
      const prev = slot.stages[params.stageId];
      const mergedCollectibles = Array.from(
        new Set([...(prev.collectiblesFound ?? []), ...(params.collectiblesFound ?? [])])
      );
      const nextStage: StageProgressRecord = {
        completed: prev.completed || params.completed,
        bestScore: Math.max(prev.bestScore, Math.round(params.score)),
        relicFound: prev.relicFound || params.relicFound,
        doorsOpened: Math.max(prev.doorsOpened, params.doorsOpened),
        bestTimeSeconds: params.completed
          ? prev.bestTimeSeconds === null
            ? Math.round(params.elapsedSeconds)
            : Math.min(prev.bestTimeSeconds, Math.round(params.elapsedSeconds))
          : prev.bestTimeSeconds,
        collectiblesFound: mergedCollectibles,
      };
      const nextStages = { ...slot.stages, [params.stageId]: nextStage };
      const totalScore = ALL_STAGE_IDS.reduce((acc, sid) => acc + nextStages[sid].bestScore, 0);
      const clearCp =
        params.completed &&
        params.clearCheckpointOnVictory !== false &&
        slot.checkpoint?.stageId === params.stageId;

      return {
        ...slot,
        updatedAt: now,
        totalScore,
        totalKills: slot.totalKills + Math.max(0, Math.round(params.kills)),
        meleeKills: (slot.meleeKills ?? 0) + Math.max(0, Math.round(params.meleeKills ?? 0)),
        stages: nextStages,
        checkpoint: clearCp ? null : slot.checkpoint,
      };
    }),
  };
}

export function resetSaveSlotInStore(store: SaveStore, slotId: string): SaveStore {
  return {
    ...store,
    slots: store.slots.map((slot) =>
      slot.id === slotId ? createEmptySaveSlot(slot.id, slot.name) : slot
    ),
  };
}

export function exportSaveSlotJson(slot: SaveSlotData): string {
  return JSON.stringify(slot, null, 2);
}

export function importSaveSlotJson(
  store: SaveStore,
  slotId: string,
  jsonText: string
): SaveStore | null {
  try {
    const parsed = JSON.parse(jsonText) as Partial<SaveSlotData>;
    if (!parsed || typeof parsed !== 'object' || !parsed.stages) return null;
    const target = store.slots.find((s) => s.id === slotId);
    if (!target) return null;
    const normalized = normalizeSlot(parsed, target.id, target.name);
    normalized.updatedAt = new Date().toISOString();
    return {
      ...store,
      activeSlotId: slotId,
      slots: store.slots.map((s) => (s.id === slotId ? normalized : s)),
    };
  } catch {
    return null;
  }
}

import { buildStageBlueprint, GROUND_Y, WORLD_HEIGHT } from './stages';
import type {
  CheckpointSnapshot,
  Door,
  Enemy,
  GamePhase,
  HudSnapshot,
  InputFrame,
  PickupKind,
  Platform,
  Player,
  PuzzleSwitch,
  RunSummary,
  SimEvent,
  StageId,
  WorldState,
} from './types';

export const GRAVITY = 1520;
export const APEX_GRAVITY_MULT = 0.56;
export const FALL_GRAVITY_MULT = 1.18;
export const APEX_VY_THRESHOLD = 98;
export const MAX_FALL_SPEED = 840;
export const PLAYER_RUN_SPEED = 345;
export const PLAYER_JUMP_SPEED = 630;
export const PLAYER_DOUBLE_JUMP_SPEED = 575;
export const PLAYER_ROLL_SPEED = 550;
export const PLAYER_ROLL_DURATION = 0.27;
export const PLAYER_ROLL_COOLDOWN = 0.52;
export const COYOTE_TIME = 0.12;
export const JUMP_BUFFER_TIME = 0.14;
export const COMBO_DECAY_TIME = 4.2;

export function createEmptyInput(): InputFrame {
  return {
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
}

export function createInitialPlayer(startX = 185, startY = GROUND_Y): Player {
  return {
    x: startX,
    y: startY,
    vx: 0,
    vy: 0,
    w: 34,
    h: 60,
    facing: 1,
    onGround: true,
    coyoteTimer: COYOTE_TIME,
    jumpBufferTimer: 0,
    jumpsRemaining: 2,
    dropThroughTimer: 0,
    hp: 100,
    maxHp: 100,
    invulnTimer: 0,
    hitFlashTimer: 0,
    rollTimer: 0,
    rollCooldown: 0,
    rollBufferTimer: 0,
    rollDir: 1,
    meleeTimer: 0,
    meleeDuration: 0.2,
    meleeCooldown: 0,
    meleeBufferTimer: 0,
    meleeStep: 0,
    meleeComboWindow: 0,
    meleeHitIds: new Set<string>(),
    weapon: 'pistol',
    heavyAmmo: 0,
    shootCooldown: 0,
    muzzleFlashTimer: 0,
    recoilOffset: 0,
    aimY: 0,
    grenades: 3,
    maxGrenades: 5,
    grenadeCooldown: 0,
    walkDistance: 0,
    scaleX: 1,
    scaleY: 1,
    flipTimer: 0,
    leanAngle: 0,
    ribbonNodes: Array.from({ length: 5 }, (_, i) => ({
      x: startX - i * 6,
      y: startY - 56,
    })),
    afterimages: [],
  };
}

export function createStageWorld(
  stageId: StageId,
  bestScore = 0,
  phase: GamePhase = 'title',
  checkpoint: CheckpointSnapshot | null = null,
  alreadyFoundCollectibles: string[] = []
): WorldState {
  const bp = buildStageBlueprint(stageId);
  const useCp = checkpoint && checkpoint.stageId === stageId ? checkpoint : null;
  const startX = useCp ? useCp.x : 185;
  const startY = useCp && typeof useCp.y === 'number' ? useCp.y : GROUND_Y;
  const player = createInitialPlayer(startX, startY);

  if (useCp) {
    player.hp = Math.max(45, Math.min(player.maxHp, useCp.hp));
    player.heavyAmmo = useCp.heavyAmmo;
    player.weapon = useCp.heavyAmmo > 0 ? 'heavy' : 'pistol';
    player.grenades = Math.max(2, Math.min(player.maxGrenades, useCp.grenades));
  }

  const initialCollectibles = Array.from(
    new Set([
      ...alreadyFoundCollectibles,
      ...(useCp?.collectedCollectibles ?? []),
    ])
  );

  const world: WorldState = {
    phase,
    stageId: bp.meta.id,
    stageCode: bp.meta.code,
    stageName: bp.meta.name,
    stageCity: bp.meta.city,
    stageLandmarks: bp.meta.landmarks,
    backdropPrimary: bp.meta.backdropPrimary,
    backdropSecondary: bp.meta.backdropSecondary,
    weather: bp.meta.weather,
    hasBoss: bp.meta.hasBoss,
    time: 0,
    elapsedRunTime: 0,
    hitstopTimer: 0,
    defeatDelayTimer: 0,
    victoryDelayTimer: 0,
    trauma: 0,
    cameraX: useCp ? Math.max(0, useCp.x - 240) : 0,
    cameraY: useCp ? Math.max(-500, Math.min(0, startY - 430)) : 0,
    worldWidth: bp.worldWidth,
    worldHeight: WORLD_HEIGHT,
    groundY: GROUND_Y,
    player,
    platforms: bp.platforms,
    doors: bp.doors,
    switches: bp.switches,
    lasers: bp.lasers,
    checkpoints: bp.checkpoints,
    enemies: bp.enemies,
    projectiles: [],
    props: bp.props,
    pickups: bp.pickups,
    collectedKeys: useCp ? [...useCp.collectedKeys] : [],
    collectedCollectibles: initialCollectibles,
    relicCollected: useCp ? useCp.relicCollected : false,
    relicName: bp.meta.relicName,
    activeCheckpointX: useCp ? useCp.x : null,
    activeCheckpointY: useCp ? startY : null,
    sectors: bp.sectors,
    currentSector: useCp ? Math.min(bp.sectors.length - 1, useCp.sectorIndex) : 0,
    highestUnlockedX: bp.sectors[useCp ? Math.min(bp.sectors.length - 1, useCp.sectorIndex) : 0].lockX,
    score: useCp ? useCp.score : 0,
    bestScore,
    combo: 0,
    maxCombo: 0,
    comboTimer: 0,
    kills: useCp ? useCp.kills : 0,
    meleeKillsThisRun: 0,
    hitDancingBoss: false,
    reachedSummitCheckpoint: false,
    bannerText: null,
    bannerTimer: 0,
    nextEntityId: 200,
    summary: null,
  };

  // Filter out collectibles already collected in this save slot
  if (initialCollectibles.length > 0) {
    world.pickups = world.pickups.filter(
      (pk) => !(pk.kind === 'collectible' && pk.collectibleId && initialCollectibles.includes(pk.collectibleId))
    );
  }

  if (useCp) {
    for (const door of world.doors) {
      if (useCp.openedDoorIds.includes(door.id)) {
        door.open = true;
        door.openProgress = 1;
      }
    }
    for (const sw of world.switches) {
      if (useCp.activatedSwitchIds.includes(sw.id)) {
        sw.activated = true;
      }
    }
    // Remove already collected keys/relic & defeated earlier sector enemies
    world.pickups = world.pickups.filter((pk) => {
      if (pk.kind === 'keycard' && pk.keyId && world.collectedKeys.includes(pk.keyId)) return false;
      if (pk.kind === 'relic' && world.relicCollected) return false;
      return true;
    });
    world.enemies = world.enemies.filter((e) => e.sector >= world.currentSector);
    for (const cp of world.checkpoints) {
      if (cp.x <= useCp.x + 24) cp.activated = true;
    }
  }

  return world;
}

export function createInitialWorld(bestScore = 0, phase: GamePhase = 'title'): WorldState {
  return createStageWorld('rj', bestScore, phase);
}

export function buildCheckpointSnapshot(world: WorldState): CheckpointSnapshot {
  return {
    stageId: world.stageId,
    x: Math.round(world.activeCheckpointX ?? world.player.x),
    y: Math.round(world.activeCheckpointY ?? world.player.y),
    hp: Math.max(40, Math.round(world.player.hp)),
    heavyAmmo: Math.round(world.player.heavyAmmo),
    grenades: world.player.grenades,
    score: Math.round(world.score),
    kills: world.kills,
    sectorIndex: world.currentSector,
    openedDoorIds: world.doors.filter((d) => d.open).map((d) => d.id),
    activatedSwitchIds: world.switches.filter((s) => s.activated).map((s) => s.id),
    collectedKeys: [...world.collectedKeys],
    collectedCollectibles: [...world.collectedCollectibles],
    relicCollected: world.relicCollected,
    savedAt: new Date().toISOString(),
  };
}

function nextId(world: WorldState, prefix: string): string {
  world.nextEntityId += 1;
  return `${prefix}-${world.nextEntityId}`;
}

export function aabbOverlap(
  ax: number,
  ay: number,
  aw: number,
  ah: number,
  bx: number,
  by: number,
  bw: number,
  bh: number
): boolean {
  return ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by;
}

function damp(current: number, target: number, lambda: number, dt: number): number {
  return target + (current - target) * Math.exp(-lambda * dt);
}

export function getActiveSectorEnemiesCount(world: WorldState, sectorIdx: number): number {
  let count = 0;
  for (const e of world.enemies) {
    if (e.sector === sectorIdx && e.state !== 'ko' && e.hp > 0) {
      count += 1;
    }
  }
  return count;
}

function getMaxAttackTokens(sectorIdx: number): number {
  return sectorIdx === 0 ? 2 : sectorIdx === 1 ? 3 : 4;
}

function countActiveAttackTokens(world: WorldState): number {
  let count = 0;
  for (const e of world.enemies) {
    if (e.hasAttackToken && e.state !== 'ko') count += 1;
  }
  return count;
}

function releaseAttackToken(enemy: Enemy): void {
  enemy.hasAttackToken = false;
}

export function computeObjectiveHint(world: WorldState): string {
  const sector = world.sectors[world.currentSector] ?? world.sectors[0];
  const boss = world.enemies.find(
    (e) => e.type === 'tank_boss' && e.sector === world.currentSector && e.state !== 'ko'
  );
  if (boss) {
    return boss.state === 'taktak_dance'
      ? 'Olsob Oran está gravando TakTak! Ataque agora (+25% dano)!'
      : 'Derrote o Prefeito Olsob Oran!';
  }

  // Find the first locked door in the current sector
  const lockedDoor = world.doors.find(
    (d) => !d.open && d.x >= sector.startX - 40 && d.x <= sector.endX + 40
  );
  if (lockedDoor) {
    if (lockedDoor.lockType === 'keycard') {
      return `Suba até o mirante e pegue a Chave Dourada para abrir ${lockedDoor.label}`;
    }
    if (lockedDoor.lockType === 'sequence') {
      const done = world.switches.filter(
        (s) => s.doorId === lockedDoor.id && s.activated
      ).length;
      return `Escale e atire nos códigos na ordem 1→2→3 (${done}/3) para abrir ${lockedDoor.label}`;
    }
    const sw = world.switches.find((s) => s.doorId === lockedDoor.id && !s.activated);
    if (sw?.kind === 'plate') {
      return `Suba até o topo e pise na ${sw.label} para abrir ${lockedDoor.label}`;
    }
    return `Escale até o alto e atire no ${sw?.label ?? 'Circuito Ciano'} para abrir ${lockedDoor.label}`;
  }

  const remaining = getActiveSectorEnemiesCount(world, world.currentSector);
  if (remaining > 0) {
    return `Elimine os zumbis da zona (${remaining} ${remaining === 1 ? 'restante' : 'restantes'})`;
  }
  if (world.currentSector < world.sectors.length - 1) {
    return `Zona liberada! Avance para ${world.sectors[world.currentSector + 1].name} →`;
  }
  return 'Avance para concluir o estado!';
}

export function buildRunSummary(world: WorldState, outcome: 'victory' | 'gameover'): RunSummary {
  const sector = world.sectors[world.currentSector] ?? world.sectors[0];
  const boss = world.enemies.find((e) => e.type === 'tank_boss');
  const bossHpPercent =
    boss && boss.hp > 0 ? Math.max(0, Math.round((boss.hp / boss.maxHp) * 100)) : boss ? 0 : null;
  const bestScore = Math.max(world.bestScore, world.score);
  const doorsOpened = world.doors.filter((d) => d.open).length;
  return {
    outcome,
    stageId: world.stageId,
    stageCode: world.stageCode,
    stageName: world.stageName,
    stageLandmarks: world.stageLandmarks,
    score: Math.round(world.score),
    bestScore: Math.round(bestScore),
    kills: world.kills,
    maxCombo: world.maxCombo,
    sectorReached: world.currentSector + 1,
    totalSectors: world.sectors.length,
    sectorName: sector.name,
    elapsedSeconds: Math.round(world.elapsedRunTime),
    bossHpPercent,
    relicCollected: world.relicCollected,
    relicName: world.relicName,
    collectiblesFound: world.collectedCollectibles.length,
    totalCollectibles: 3,
    doorsOpened,
    totalDoors: world.doors.length,
    hasCheckpoint: world.activeCheckpointX !== null,
  };
}

export function buildHudSnapshot(world: WorldState, muted: boolean): HudSnapshot {
  const sector = world.sectors[world.currentSector] ?? world.sectors[0];
  const sectorEnemiesLeft = getActiveSectorEnemiesCount(world, world.currentSector);
  const doorBlockingSector = world.doors.some(
    (d) => !d.open && d.x >= sector.startX && d.x <= sector.endX
  );
  const advancePrompt =
    sectorEnemiesLeft === 0 &&
    !doorBlockingSector &&
    world.currentSector < world.sectors.length - 1;

  const boss = world.enemies.find(
    (e) => e.type === 'tank_boss' && e.sector === world.currentSector && e.state !== 'ko'
  );

  return {
    phase: world.phase,
    stageId: world.stageId,
    stageCode: world.stageCode,
    stageName: world.stageName,
    stageLandmarks: world.stageLandmarks,
    hp: Math.max(0, Math.round(world.player.hp)),
    maxHp: world.player.maxHp,
    weapon: world.player.weapon,
    heavyAmmo: Math.round(world.player.heavyAmmo),
    grenades: world.player.grenades,
    maxGrenades: world.player.maxGrenades,
    rollReadyRatio:
      world.player.rollCooldown <= 0
        ? 1
        : Math.max(0, 1 - world.player.rollCooldown / PLAYER_ROLL_COOLDOWN),
    score: Math.round(world.score),
    bestScore: Math.round(Math.max(world.bestScore, world.score)),
    combo: world.combo,
    comboTimerRatio: Math.max(0, Math.min(1, world.comboTimer / COMBO_DECAY_TIME)),
    kills: world.kills,
    sectorIndex: world.currentSector + 1,
    totalSectors: world.sectors.length,
    sectorName: sector.name,
    sectorEnemiesLeft,
    advancePrompt,
    keysCount: world.collectedKeys.length,
    doorsOpened: world.doors.filter((d) => d.open).length,
    totalDoors: world.doors.length,
    relicCollected: world.relicCollected,
    relicName: world.relicName,
    collectiblesFound: world.collectedCollectibles.length,
    totalCollectibles: 3,
    objectiveHint: computeObjectiveHint(world),
    hasCheckpoint: world.activeCheckpointX !== null,
    bossName: boss ? 'Prefeito Olsob Oran' : null,
    bossHp: boss ? Math.max(0, Math.round(boss.hp)) : 0,
    bossMaxHp: boss ? boss.maxHp : 0,
    bossDancing: boss ? boss.state === 'taktak_dance' : false,
    muted,
    bannerText: world.bannerTimer > 0 ? world.bannerText : null,
  };
}

function addScore(world: WorldState, basePoints: number): void {
  const mult = 1 + Math.min(world.combo, 20) * 0.1;
  world.score += Math.round(basePoints * mult);
  if (world.score > world.bestScore) {
    world.bestScore = world.score;
  }
}

function registerComboHit(world: WorldState): void {
  world.combo += 1;
  world.comboTimer = COMBO_DECAY_TIME;
  if (world.combo > world.maxCombo) {
    world.maxCombo = world.combo;
  }
}

function spawnPickup(world: WorldState, kind: PickupKind, x: number, y: number): void {
  world.pickups.push({
    id: nextId(world, 'pick'),
    kind,
    x,
    y,
    vx: (Math.random() - 0.5) * 120,
    vy: -240 - Math.random() * 80,
    life: 16,
    bobPhase: Math.random() * Math.PI * 2,
    collected: false,
  });
}

export function openDoor(world: WorldState, door: Door, events: SimEvent[]): void {
  if (door.open) return;
  door.open = true;
  world.trauma = Math.min(1, world.trauma + 0.35);
  addScore(world, 250);
  world.bannerText = `PORTA DESTRANCADA · ${door.label.toUpperCase()}`;
  world.bannerTimer = 2.4;
  events.push({
    type: 'door_open',
    x: door.x + door.w * 0.5,
    y: world.groundY - 70,
    label: `${door.label.toUpperCase()} ABERTA!`,
  });
}

export function triggerSwitch(
  world: WorldState,
  sw: PuzzleSwitch,
  events: SimEvent[]
): boolean {
  if (sw.activated) return false;

  if (sw.kind === 'sequence') {
    const group = world.switches
      .filter((s) => s.doorId === sw.doorId && s.kind === 'sequence')
      .sort((a, b) => (a.sequenceOrder ?? 0) - (b.sequenceOrder ?? 0));
    const expected = group.find((s) => !s.activated);
    if (expected && expected.id !== sw.id) {
      // Wrong order! Reset sequence cleanly with feedback
      for (const s of group) {
        s.activated = false;
        s.flashTimer = 0.25;
      }
      sw.flashTimer = 0.25;
      events.push({
        type: 'sequence_fail',
        x: sw.x + sw.w * 0.5,
        y: sw.y,
        label: 'ORDEM 1→2→3!',
      });
      return false;
    }
  }

  sw.activated = true;
  sw.flashTimer = 0.25;
  addScore(world, 120);
  events.push({
    type: 'switch_hit',
    x: sw.x + sw.w * 0.5,
    y: sw.y,
    label: `${sw.label} OK!`,
  });

  // Check if linked door now has all required switches active
  const door = world.doors.find((d) => d.id === sw.doorId);
  if (door && !door.open && door.requiredSwitchIds && door.requiredSwitchIds.length > 0) {
    const allActive = door.requiredSwitchIds.every(
      (reqId) => world.switches.find((s) => s.id === reqId)?.activated === true
    );
    if (allActive) {
      openDoor(world, door, events);
    }
  }
  return true;
}

function applyExplosion(
  world: WorldState,
  cx: number,
  cy: number,
  radius: number,
  damage: number,
  events: SimEvent[]
): void {
  world.trauma = Math.min(1, world.trauma + 0.65);
  world.hitstopTimer = Math.max(world.hitstopTimer, 0.055);
  events.push({ type: 'explosion', x: cx, y: cy, heavy: true });

  for (const enemy of world.enemies) {
    if (enemy.state === 'ko') continue;
    const ex = enemy.x;
    const ey = enemy.y - enemy.h * 0.5;
    const dist = Math.hypot(ex - cx, ey - cy);
    if (dist <= radius + enemy.w * 0.5) {
      const dir = ex >= cx ? 1 : -1;
      damageEnemy(world, enemy, damage, dir * 320, -240, true, events);
    }
  }

  for (const prop of world.props) {
    if (prop.destroyed) continue;
    const px = prop.x + prop.w * 0.5;
    const py = prop.y + prop.h * 0.5;
    if (Math.hypot(px - cx, py - cy) <= radius + 24) {
      damageProp(world, prop, damage, events);
    }
  }

  for (const sw of world.switches) {
    if (sw.activated || sw.kind === 'plate') continue;
    const sx = sw.x + sw.w * 0.5;
    const sy = sw.y + sw.h * 0.5;
    if (Math.hypot(sx - cx, sy - cy) <= radius + 24) {
      triggerSwitch(world, sw, events);
    }
  }
}

export function damageEnemy(
  world: WorldState,
  enemy: Enemy,
  amount: number,
  knockVx: number,
  knockVy: number,
  heavy: boolean,
  events: SimEvent[],
  fromMelee = false
): void {
  if (enemy.state === 'ko') return;
  const hitWhileDancing = enemy.type === 'tank_boss' && enemy.state === 'taktak_dance';
  if (hitWhileDancing) {
    world.hitDancingBoss = true;
  }
  const finalAmount = hitWhileDancing ? Math.round(amount * 1.25) : amount;
  enemy.hp -= finalAmount;
  enemy.hitFlashTimer = 0.065;
  enemy.scaleX = 0.84;
  enemy.scaleY = 1.18;
  registerComboHit(world);

  const knockScale = enemy.type === 'tank_boss' ? 0.25 : 1;
  enemy.vx = knockVx * knockScale;
  if (enemy.onGround && knockVy < 0 && enemy.type !== 'tank_boss') {
    enemy.vy = knockVy * 0.7;
    enemy.onGround = false;
  }

  if (enemy.hp <= 0) {
    enemy.hp = 0;
    enemy.state = 'ko';
    enemy.koTimer = 0.48;
    enemy.koRotation = 0;
    enemy.koSpin = (knockVx >= 0 ? 1 : -1) * 9.5;
    enemy.vx = (knockVx >= 0 ? 1 : -1) * 240;
    enemy.vy = -290;
    enemy.onGround = false;
    releaseAttackToken(enemy);
    world.kills += 1;
    if (fromMelee) {
      world.meleeKillsThisRun += 1;
    }
    addScore(world, enemy.scoreValue);
    world.hitstopTimer = Math.max(world.hitstopTimer, enemy.type === 'tank_boss' ? 0.08 : 0.045);
    world.trauma = Math.min(1, world.trauma + (enemy.type === 'tank_boss' ? 0.75 : 0.34));
    events.push({
      type: 'enemy_kill',
      x: enemy.x,
      y: enemy.y - enemy.h * 0.55,
      dir: knockVx >= 0 ? 1 : -1,
      heavy: true,
      value: finalAmount,
    });

    const orbCount = enemy.type === 'tank_boss' ? 5 : 2;
    for (let i = 0; i < orbCount; i++) {
      spawnPickup(world, 'cell', enemy.x, enemy.y - enemy.h * 0.6);
    }
    if (enemy.type === 'burst_zombie' || enemy.type === 'tank_boss') {
      spawnPickup(world, 'acai', enemy.x, enemy.y - enemy.h * 0.7);
    }
  } else {
    if (heavy) {
      world.hitstopTimer = Math.max(world.hitstopTimer, 0.036);
      world.trauma = Math.min(1, world.trauma + 0.18);
    }
    events.push({
      type: 'enemy_hit',
      x: enemy.x,
      y: enemy.y - enemy.h * 0.55,
      dir: knockVx >= 0 ? 1 : -1,
      heavy,
      value: finalAmount,
    });
  }
}

export function damageProp(
  world: WorldState,
  prop: {
    id: string;
    kind: 'crate' | 'barrel';
    x: number;
    y: number;
    w: number;
    h: number;
    hp: number;
    hitFlashTimer: number;
    destroyed: boolean;
    dropKind?: PickupKind;
  },
  amount: number,
  events: SimEvent[]
): void {
  if (prop.destroyed) return;
  prop.hp -= amount;
  prop.hitFlashTimer = 0.06;
  if (prop.hp <= 0) {
    prop.destroyed = true;
    const cx = prop.x + prop.w * 0.5;
    const cy = prop.y + prop.h * 0.5;
    if (prop.kind === 'barrel') {
      applyExplosion(world, cx, cy, 165, 95, events);
    } else {
      events.push({ type: 'crate_break', x: cx, y: cy });
      addScore(world, 60);
      if (prop.dropKind) {
        spawnPickup(world, prop.dropKind, cx, cy - 8);
      }
    }
  }
}

export function damagePlayer(
  world: WorldState,
  amount: number,
  sourceX: number,
  events: SimEvent[]
): boolean {
  const p = world.player;
  if (p.invulnTimer > 0 || p.rollTimer > 0 || p.hp <= 0 || world.defeatDelayTimer > 0) {
    return false;
  }

  p.hp = Math.max(0, p.hp - amount);
  p.invulnTimer = 0.85;
  p.hitFlashTimer = 0.09;
  p.scaleX = 1.24;
  p.scaleY = 0.78;
  const knockDir = p.x >= sourceX ? 1 : -1;
  p.vx = knockDir * 250;
  p.vy = -240;
  p.onGround = false;
  world.combo = 0;
  world.comboTimer = 0;
  world.hitstopTimer = Math.max(world.hitstopTimer, 0.05);
  world.trauma = Math.min(1, world.trauma + 0.45);
  events.push({
    type: 'player_hurt',
    x: p.x,
    y: p.y - p.h * 0.55,
    dir: knockDir,
    heavy: true,
    value: amount,
  });

  if (p.hp <= 0) {
    world.defeatDelayTimer = 0.55;
  }
  return true;
}

function updateMovingPlatforms(world: WorldState): void {
  const p = world.player;
  for (const plat of world.platforms) {
    if (!plat.moveAxis || !plat.moveRange || !plat.moveSpeed) continue;
    const ox = plat.originX ?? plat.x;
    const oy = plat.originY ?? plat.y;
    const prevX = plat.x;
    const prevY = plat.y;
    plat.prevX = prevX;
    plat.prevY = prevY;

    const offset = Math.sin(world.time * plat.moveSpeed + (plat.movePhase ?? 0)) * plat.moveRange;
    if (plat.moveAxis === 'x') {
      plat.x = ox + offset;
    } else {
      plat.y = oy + offset;
    }

    // Smoothly carry player when standing on this moving platform!
    if (
      p.onGround &&
      Math.abs(p.y - prevY) <= 4 &&
      p.x + p.w * 0.45 > prevX &&
      p.x - p.w * 0.45 < prevX + plat.w
    ) {
      p.x += plat.x - prevX;
      p.y += plat.y - prevY;
    }
  }
}

function updateDoorsLasersCheckpoints(world: WorldState, dt: number, events: SimEvent[]): void {
  const p = world.player;

  // Animate opened doors smoothly upward
  for (const door of world.doors) {
    if (door.open && door.openProgress < 1) {
      door.openProgress = Math.min(1, door.openProgress + dt * 2.4);
    }
  }

  // Switch flash timers + Pressure Plates stepped on by Marquin
  for (const sw of world.switches) {
    if (sw.flashTimer > 0) sw.flashTimer = Math.max(0, sw.flashTimer - dt);
    if (sw.kind === 'plate' && !sw.activated && p.onGround) {
      if (
        aabbOverlap(
          p.x - p.w * 0.45,
          p.y - 12,
          p.w * 0.9,
          14,
          sw.x,
          sw.y - 4,
          sw.w,
          sw.h + 8
        )
      ) {
        triggerSwitch(world, sw, events);
      }
    }
  }

  // Rhythmic Laser Security Gates
  for (const laser of world.lasers) {
    if (laser.disabledBySwitchId) {
      const sw = world.switches.find((s) => s.id === laser.disabledBySwitchId);
      if (sw?.activated) {
        laser.active = false;
        continue;
      }
    }
    const phase = ((world.time + laser.phaseOffset) % laser.period) / laser.period;
    laser.active = phase < laser.activeRatio;

    if (
      laser.active &&
      aabbOverlap(
        p.x - p.w * 0.4,
        p.y - p.h + 6,
        p.w * 0.8,
        p.h - 6,
        laser.x,
        laser.y,
        laser.w,
        laser.h
      )
    ) {
      if (damagePlayer(world, 16, laser.x + laser.w * 0.5, events)) {
        events.push({ type: 'laser_zap', x: p.x, y: p.y - 30 });
      }
    }
  }

  // Mid-stage Save Checkpoints (supports ground & elevated summits!)
  for (const cp of world.checkpoints) {
    if (cp.activated) continue;
    if (Math.abs(p.x - cp.x) < 44 && Math.abs(p.y - cp.y) < 74) {
      cp.activated = true;
      world.activeCheckpointX = cp.x;
      world.activeCheckpointY = cp.y;
      if (cp.y <= -100) {
        world.reachedSummitCheckpoint = true;
      }
      p.hp = Math.min(p.maxHp, p.hp + 35);
      addScore(world, 200);
      world.bannerText = 'CHECKPOINT SALVO! (+35 HP)';
      world.bannerTimer = 2.6;
      events.push({
        type: 'checkpoint',
        x: cp.x,
        y: cp.y - 44,
        label: 'SAVE ATIVADO!',
      });
    }
  }
}

function resolveDoorBlockingX(
  entity: { x: number; y: number; vx: number; w: number; h: number },
  prevX: number,
  doors: Door[]
): void {
  const halfW = entity.w * 0.45;
  for (const door of doors) {
    if (door.open && door.openProgress > 0.65) continue;
    if (entity.y <= door.y || entity.y - entity.h >= door.y + door.h) continue;
    // Closed door acts as an armored solid blast barrier across the corridor
    if (prevX + halfW <= door.x + 2 && entity.x + halfW > door.x) {
      entity.x = door.x - halfW;
      entity.vx = 0;
    } else if (prevX - halfW >= door.x + door.w - 2 && entity.x - halfW < door.x + door.w) {
      entity.x = door.x + door.w + halfW;
      entity.vx = 0;
    }
  }
}

function stepEntityVertical(
  entity: {
    x: number;
    y: number;
    vx: number;
    vy: number;
    w: number;
    h: number;
    onGround: boolean;
  },
  platforms: Platform[],
  dt: number,
  allowOneWayDrop: boolean,
  useApexCurve = false
): boolean {
  const prevY = entity.y;
  let gravMult = 1;
  if (useApexCurve && !entity.onGround) {
    if (Math.abs(entity.vy) < APEX_VY_THRESHOLD) {
      gravMult = APEX_GRAVITY_MULT;
    } else if (entity.vy > APEX_VY_THRESHOLD) {
      gravMult = FALL_GRAVITY_MULT;
    }
  }
  entity.vy = Math.min(MAX_FALL_SPEED, entity.vy + GRAVITY * gravMult * dt);
  entity.y += entity.vy * dt;
  const wasOnGround = entity.onGround;
  entity.onGround = false;

  const halfW = entity.w * 0.45;
  for (const plat of platforms) {
    if (entity.x + halfW <= plat.x || entity.x - halfW >= plat.x + plat.w) {
      continue;
    }
    if (plat.oneWay && allowOneWayDrop) {
      continue;
    }
    if (entity.vy >= 0 && prevY <= plat.y + 10 && entity.y >= plat.y) {
      entity.y = plat.y;
      entity.vy = 0;
      entity.onGround = true;
      break;
    }
  }

  return !wasOnGround && entity.onGround;
}

function updatePlayerRibbon(p: Player, time: number, dt: number): void {
  const anchorX = p.x - p.facing * 9;
  const anchorY = p.y - (p.rollTimer > 0 ? 28 : 57);
  if (p.ribbonNodes.length === 0) return;

  p.ribbonNodes[0].x = anchorX;
  p.ribbonNodes[0].y = anchorY;

  const windX = -p.facing * 42 - p.vx * 0.14;
  const segLen = 5.5;
  for (let i = 1; i < p.ribbonNodes.length; i++) {
    const prev = p.ribbonNodes[i - 1];
    const cur = p.ribbonNodes[i];
    const waveY = Math.sin(time * 9.5 - i * 0.9) * 14;
    cur.x += windX * dt;
    cur.y += (waveY - p.vy * 0.08) * dt;

    const dx = cur.x - prev.x;
    const dy = cur.y - prev.y;
    const dist = Math.hypot(dx, dy) || 0.001;
    if (dist > segLen) {
      cur.x = prev.x + (dx / dist) * segLen;
      cur.y = prev.y + (dy / dist) * segLen;
    }
  }
}

export function getMeleeHitbox(p: Player): { x: number; y: number; w: number; h: number } {
  const reach = p.meleeStep === 2 ? 78 : 64;
  const height = p.meleeStep === 2 ? 64 : 52;
  const x = p.facing === 1 ? p.x + 4 : p.x - 4 - reach;
  const y = p.y - p.h + 4;
  return { x, y, w: reach, h: height };
}

function updatePlayer(
  world: WorldState,
  input: InputFrame,
  dt: number,
  events: SimEvent[]
): void {
  const p = world.player;

  if (p.invulnTimer > 0) p.invulnTimer = Math.max(0, p.invulnTimer - dt);
  if (p.rollCooldown > 0) p.rollCooldown = Math.max(0, p.rollCooldown - dt);
  if (p.shootCooldown > 0) p.shootCooldown = Math.max(0, p.shootCooldown - dt);
  if (p.meleeCooldown > 0) p.meleeCooldown = Math.max(0, p.meleeCooldown - dt);
  if (p.meleeComboWindow > 0) {
    p.meleeComboWindow = Math.max(0, p.meleeComboWindow - dt);
    if (p.meleeComboWindow === 0) p.meleeStep = 0;
  }
  if (p.grenadeCooldown > 0) p.grenadeCooldown = Math.max(0, p.grenadeCooldown - dt);
  if (p.dropThroughTimer > 0) p.dropThroughTimer = Math.max(0, p.dropThroughTimer - dt);
  if (p.muzzleFlashTimer > 0) p.muzzleFlashTimer = Math.max(0, p.muzzleFlashTimer - dt);
  p.recoilOffset = damp(p.recoilOffset, 0, 22, dt);

  if (input.jumpJustPressed) p.jumpBufferTimer = JUMP_BUFFER_TIME;
  else p.jumpBufferTimer = Math.max(0, p.jumpBufferTimer - dt);

  if (input.rollJustPressed) p.rollBufferTimer = 0.12;
  else p.rollBufferTimer = Math.max(0, p.rollBufferTimer - dt);

  if (input.meleeJustPressed) p.meleeBufferTimer = 0.12;
  else p.meleeBufferTimer = Math.max(0, p.meleeBufferTimer - dt);

  for (let i = p.afterimages.length - 1; i >= 0; i--) {
    p.afterimages[i].alpha -= dt * 3.8;
    if (p.afterimages[i].alpha <= 0) {
      p.afterimages.splice(i, 1);
    }
  }

  const moveDir = (input.right ? 1 : 0) - (input.left ? 1 : 0);
  if (moveDir !== 0 && p.rollTimer <= 0) {
    p.facing = moveDir > 0 ? 1 : -1;
  }
  p.aimY = input.up ? -1 : input.down && !p.onGround ? 1 : 0;

  if (p.rollBufferTimer > 0 && p.rollTimer <= 0 && p.rollCooldown <= 0) {
    p.rollBufferTimer = 0;
    p.rollTimer = PLAYER_ROLL_DURATION;
    p.rollCooldown = PLAYER_ROLL_COOLDOWN;
    p.rollDir = moveDir !== 0 ? (moveDir > 0 ? 1 : -1) : p.facing;
    p.facing = p.rollDir;
    p.invulnTimer = Math.max(p.invulnTimer, PLAYER_ROLL_DURATION + 0.05);
    p.meleeTimer = 0;
    p.scaleX = 1.24;
    p.scaleY = 0.78;
    events.push({ type: 'roll', x: p.x, y: p.y - 20, dir: p.rollDir });
  }

  if (p.flipTimer > 0) p.flipTimer = Math.max(0, p.flipTimer - dt);

  if (p.rollTimer > 0) {
    p.rollTimer = Math.max(0, p.rollTimer - dt);
    p.vx = p.rollDir * PLAYER_ROLL_SPEED;
    if (
      Math.floor((PLAYER_ROLL_DURATION - p.rollTimer) / 0.05) !==
      Math.floor((PLAYER_ROLL_DURATION - (p.rollTimer + dt)) / 0.05)
    ) {
      p.afterimages.push({
        x: p.x,
        y: p.y,
        facing: p.facing,
        alpha: 0.62,
        rolling: true,
      });
    }
  } else {
    const accel = p.onGround ? 3300 : 2400;
    const targetVx = moveDir * PLAYER_RUN_SPEED;
    if (p.vx < targetVx) {
      p.vx = Math.min(targetVx, p.vx + accel * dt);
    } else if (p.vx > targetVx) {
      p.vx = Math.max(targetVx, p.vx - accel * dt);
    }
  }

  const targetLean = p.onGround
    ? (p.vx / PLAYER_RUN_SPEED) * 0.16
    : (p.vx / PLAYER_RUN_SPEED) * 0.12 + Math.max(-0.12, Math.min(0.14, p.vy * 0.0002));
  p.leanAngle = damp(p.leanAngle, targetLean, 14, dt);

  if (p.onGround) {
    p.coyoteTimer = COYOTE_TIME;
    p.jumpsRemaining = 2;
    p.flipTimer = 0;
  } else {
    p.coyoteTimer = Math.max(0, p.coyoteTimer - dt);
  }

  if (p.jumpBufferTimer > 0) {
    if (input.down && p.onGround && p.y < world.groundY - 4) {
      p.dropThroughTimer = 0.22;
      p.onGround = false;
      p.y += 6;
      p.vy = 95;
      p.jumpBufferTimer = 0;
      p.coyoteTimer = 0;
    } else if (p.coyoteTimer > 0) {
      p.vy = -PLAYER_JUMP_SPEED;
      p.onGround = false;
      p.coyoteTimer = 0;
      p.jumpsRemaining = 1;
      p.jumpBufferTimer = 0;
      p.scaleX = 0.82;
      p.scaleY = 1.22;
      events.push({ type: 'jump', x: p.x, y: p.y });
    } else if (p.jumpsRemaining > 0) {
      p.vy = -PLAYER_DOUBLE_JUMP_SPEED;
      p.jumpsRemaining -= 1;
      p.jumpBufferTimer = 0;
      p.flipTimer = 0.34;
      p.scaleX = 0.8;
      p.scaleY = 1.24;
      events.push({ type: 'double_jump', x: p.x, y: p.y });
    }
  }

  if (input.jumpJustReleased && p.vy < -140) {
    p.vy *= 0.48;
  }

  const prevX = p.x;
  p.x += p.vx * dt;
  const minX = 28;
  const maxX = Math.min(world.worldWidth - 28, world.highestUnlockedX - 24);
  if (p.x < minX) {
    p.x = minX;
    p.vx = 0;
  }
  if (p.x > maxX) {
    p.x = maxX;
    p.vx = 0;
  }

  // Locked security doors physically block Marquin until opened!
  resolveDoorBlockingX(p, prevX, world.doors);

  if (p.onGround && p.rollTimer <= 0) {
    p.walkDistance += Math.abs(p.x - prevX);
  }

  const landed = stepEntityVertical(p, world.platforms, dt, p.dropThroughTimer > 0, true);
  if (landed) {
    p.flipTimer = 0;
    p.scaleX = 1.24;
    p.scaleY = 0.76;
    events.push({ type: 'land', x: p.x, y: p.y });
  }

  updatePlayerRibbon(p, world.time, dt);

  // Dead Cells 3-hit Melee Slash (Facão)
  if (p.meleeBufferTimer > 0 && p.meleeCooldown <= 0 && p.rollTimer <= 0) {
    p.meleeBufferTimer = 0;
    const step = p.meleeComboWindow > 0 ? (((p.meleeStep + 1) % 3) as 0 | 1 | 2) : 0;
    p.meleeStep = step;
    p.meleeDuration = step === 2 ? 0.25 : 0.18;
    p.meleeTimer = p.meleeDuration;
    p.meleeCooldown = step === 2 ? 0.34 : 0.21;
    p.meleeComboWindow = 0.72;
    p.meleeHitIds.clear();
    p.vx += p.facing * (step === 2 ? 150 : 75);
    p.scaleX = 1.15;
    p.scaleY = 0.9;
    events.push({
      type: 'melee_swing',
      x: p.x + p.facing * 26,
      y: p.y - 32,
      dir: p.facing,
      comboStep: step,
    });
  }

  if (p.meleeTimer > 0) {
    p.meleeTimer = Math.max(0, p.meleeTimer - dt);
    const activePhase =
      p.meleeTimer <= p.meleeDuration * 0.78 && p.meleeTimer >= p.meleeDuration * 0.18;
    if (activePhase) {
      const box = getMeleeHitbox(p);
      const dmg = p.meleeStep === 2 ? 42 : p.meleeStep === 1 ? 26 : 22;
      const heavy = p.meleeStep === 2;

      for (const enemy of world.enemies) {
        if (enemy.state === 'ko' || p.meleeHitIds.has(enemy.id)) continue;
        if (
          aabbOverlap(
            box.x,
            box.y,
            box.w,
            box.h,
            enemy.x - enemy.w * 0.5,
            enemy.y - enemy.h,
            enemy.w,
            enemy.h
          )
        ) {
          p.meleeHitIds.add(enemy.id);
          damageEnemy(
            world,
            enemy,
            dmg,
            p.facing * (heavy ? 320 : 180),
            heavy ? -200 : -90,
            heavy,
            events,
            true
          );
          events.push({
            type: 'melee_hit',
            x: enemy.x,
            y: enemy.y - enemy.h * 0.55,
            dir: p.facing,
            heavy,
            value: dmg,
          });
        }
      }

      for (const prop of world.props) {
        if (prop.destroyed || p.meleeHitIds.has(prop.id)) continue;
        if (aabbOverlap(box.x, box.y, box.w, box.h, prop.x, prop.y, prop.w, prop.h)) {
          p.meleeHitIds.add(prop.id);
          damageProp(world, prop, dmg, events);
        }
      }

      // Facão can also smack puzzle switches!
      for (const sw of world.switches) {
        if (sw.activated || sw.kind === 'plate' || p.meleeHitIds.has(sw.id)) continue;
        if (aabbOverlap(box.x, box.y, box.w, box.h, sw.x, sw.y, sw.w, sw.h)) {
          p.meleeHitIds.add(sw.id);
          triggerSwitch(world, sw, events);
        }
      }

      for (let i = world.projectiles.length - 1; i >= 0; i--) {
        const proj = world.projectiles[i];
        if (proj.owner !== 'enemy' || proj.kind === 'enemy_lob') continue;
        if (
          aabbOverlap(
            box.x,
            box.y,
            box.w,
            box.h,
            proj.x - proj.radius,
            proj.y - proj.radius,
            proj.radius * 2,
            proj.radius * 2
          )
        ) {
          world.projectiles.splice(i, 1);
          events.push({ type: 'melee_hit', x: proj.x, y: proj.y, dir: p.facing, heavy: false });
        }
      }
    }
  }

  // Metal Slug Ranged Shooting
  const wantsShoot =
    p.weapon === 'heavy' ? input.shootHeld : input.shootJustPressed || input.shootHeld;
  if (wantsShoot && p.shootCooldown <= 0 && p.rollTimer <= 0 && p.meleeTimer <= 0.04) {
    const isHeavy = p.weapon === 'heavy' && p.heavyAmmo > 0;
    p.shootCooldown = isHeavy ? 0.095 : 0.2;
    p.muzzleFlashTimer = 0.065;
    p.recoilOffset = isHeavy ? 6.5 : 4.5;

    let aimDx: number = p.facing;
    let aimDy = 0;
    if (input.up && moveDir === 0) {
      aimDx = 0;
      aimDy = -1;
    } else if (input.up) {
      aimDx = p.facing * 0.76;
      aimDy = -0.65;
    }

    const spread = isHeavy ? (Math.random() - 0.5) * 0.09 : 0;
    const angle = Math.atan2(aimDy, aimDx) + spread;
    const speed = isHeavy ? 780 : 690;
    const muzzleX = p.x + Math.cos(angle) * 24;
    const muzzleY = p.y - 36 + Math.sin(angle) * 18;

    world.projectiles.push({
      id: nextId(world, 'proj'),
      owner: 'player',
      kind: isHeavy ? 'heavy_bullet' : 'bullet',
      x: muzzleX,
      y: muzzleY,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      radius: isHeavy ? 6 : 5,
      damage: isHeavy ? 18 : 16,
      life: 1.15,
      gravity: 0,
      bouncesLeft: 0,
      color: isHeavy ? '#FDE047' : '#FEF08A',
    });

    if (isHeavy) {
      p.heavyAmmo -= 1;
      if (p.heavyAmmo <= 0) {
        p.weapon = 'pistol';
      }
      world.trauma = Math.min(1, world.trauma + 0.06);
      events.push({ type: 'shoot_heavy', x: muzzleX, y: muzzleY, dir: p.facing });
    } else {
      events.push({ type: 'shoot_pistol', x: muzzleX, y: muzzleY, dir: p.facing });
    }
  }

  // Grenade Toss
  if (input.grenadeJustPressed && p.grenades > 0 && p.grenadeCooldown <= 0 && p.rollTimer <= 0) {
    p.grenades -= 1;
    p.grenadeCooldown = 0.5;
    world.projectiles.push({
      id: nextId(world, 'gren'),
      owner: 'player',
      kind: 'grenade',
      x: p.x + p.facing * 16,
      y: p.y - 42,
      vx: p.facing * 355 + p.vx * 0.25,
      vy: -395,
      radius: 7,
      damage: 85,
      life: 1.5,
      gravity: 1120,
      bouncesLeft: 1,
      color: '#22C55E',
    });
    events.push({ type: 'jump', x: p.x, y: p.y - 40 });
  }
}

function fireEnemyFingerShot(
  world: WorldState,
  enemy: Enemy,
  targetX: number,
  targetY: number,
  speed: number,
  damage: number,
  spreadAngle: number,
  kind: 'finger_shot' | 'finger_cannon',
  events: SimEvent[]
): void {
  const handX = enemy.x + enemy.facing * (enemy.w * 0.62);
  const handY = enemy.y - enemy.h * 0.62;
  const dx = targetX - handX;
  const dy = targetY - handY;
  const baseAngle =
    Math.abs(dx) < 12 ? (enemy.facing === 1 ? 0 : Math.PI) : Math.atan2(dy * 0.35, dx);
  const finalAngle = baseAngle + spreadAngle;

  enemy.muzzleFlashTimer = 0.09;
  enemy.recoilOffset = kind === 'finger_cannon' ? 9 : 6;

  world.projectiles.push({
    id: nextId(world, 'eshot'),
    owner: 'enemy',
    kind,
    x: handX,
    y: handY,
    vx: Math.cos(finalAngle) * speed,
    vy: Math.sin(finalAngle) * speed,
    radius: kind === 'finger_cannon' ? 11 : 6,
    damage,
    life: 2.1,
    gravity: 0,
    bouncesLeft: 0,
    color: kind === 'finger_cannon' ? '#FB923C' : '#FACC15',
  });

  events.push({
    type: 'enemy_finger_shot',
    x: handX,
    y: handY,
    dir: enemy.facing,
    heavy: kind === 'finger_cannon',
  });
}

function updateEnemies(world: WorldState, dt: number, events: SimEvent[]): void {
  const p = world.player;
  const maxTokens = getMaxAttackTokens(world.currentSector);

  for (let i = world.enemies.length - 1; i >= 0; i--) {
    const e = world.enemies[i];
    if (e.muzzleFlashTimer > 0) e.muzzleFlashTimer = Math.max(0, e.muzzleFlashTimer - dt);
    e.recoilOffset = damp(e.recoilOffset, 0, 18, dt);

    if (e.state === 'ko') {
      e.koTimer -= dt;
      e.vy = Math.min(MAX_FALL_SPEED, e.vy + GRAVITY * dt);
      e.x += e.vx * dt;
      e.y += e.vy * dt;
      e.koRotation += e.koSpin * dt;
      if (e.y > world.groundY) {
        e.y = world.groundY;
        e.vy *= -0.3;
        e.vx *= 0.65;
      }
      if (e.koTimer <= 0) {
        world.enemies.splice(i, 1);
      }
      continue;
    }

    if (e.sector > world.currentSector) {
      stepEntityVertical(e, world.platforms, dt, false);
      continue;
    }

    // Do not aggro through a closed steel security door separating enemy and player!
    const doorBetween = world.doors.some(
      (d) =>
        !d.open &&
        ((p.x < d.x && e.x > d.x + d.w) || (e.x < d.x && p.x > d.x + d.w))
    );

    if (e.attackCooldown > 0) e.attackCooldown = Math.max(0, e.attackCooldown - dt);

    const dx = p.x - e.x;
    const dy = p.y - e.y;
    const absDx = Math.abs(dx);
    const dirToPlayer: 1 | -1 = dx >= 0 ? 1 : -1;
    const prevX = e.x;
    const aggroDist = e.type === 'tank_boss' ? 700 : 475;

    if (doorBetween) {
      e.state = 'patrol';
    }

    if (e.state === 'patrol') {
      const speed = e.type === 'tank_boss' ? 42 : 52;
      e.vx = e.patrolDir * speed;
      e.facing = e.patrolDir;
      if (Math.abs(e.x - e.patrolAnchorX) > 65) {
        e.patrolDir = e.x > e.patrolAnchorX ? -1 : 1;
      }
      if (!doorBetween && absDx < aggroDist && Math.abs(dy) < 340) {
        e.state = 'approach';
      }
    } else if (e.state === 'approach') {
      e.facing = dirToPlayer;

      if (e.type === 'pistol_zombie') {
        if (absDx > 370) e.vx = dirToPlayer * 105;
        else if (absDx < 175) e.vx = -dirToPlayer * 95;
        else e.vx = damp(e.vx, 0, 12, dt);

        if (
          absDx <= 460 &&
          Math.abs(dy) < 170 &&
          e.attackCooldown <= 0 &&
          countActiveAttackTokens(world) < maxTokens
        ) {
          e.hasAttackToken = true;
          e.state = 'telegraph';
          e.stateTimer = e.telegraphDuration;
          e.vx = 0;
          events.push({ type: 'enemy_telegraph', x: e.x, y: e.y - e.h * 0.7 });
        }
      } else if (e.type === 'burst_zombie') {
        if (absDx > 430) e.vx = dirToPlayer * 90;
        else if (absDx < 200) e.vx = -dirToPlayer * 80;
        else e.vx = damp(e.vx, 0, 14, dt);

        if (
          absDx <= 510 &&
          Math.abs(dy) < 200 &&
          e.attackCooldown <= 0 &&
          countActiveAttackTokens(world) < maxTokens
        ) {
          e.hasAttackToken = true;
          e.state = 'telegraph';
          e.stateTimer = e.telegraphDuration;
          e.burstShotsLeft = 3;
          e.burstShotTimer = 0;
          e.vx = 0;
          events.push({ type: 'enemy_telegraph', x: e.x, y: e.y - e.h * 0.7 });
        }
      } else if (e.type === 'charger_zombie') {
        e.vx = dirToPlayer * 165;
        if (
          absDx <= 215 &&
          Math.abs(dy) < 95 &&
          e.attackCooldown <= 0 &&
          countActiveAttackTokens(world) < maxTokens
        ) {
          e.hasAttackToken = true;
          e.state = 'telegraph';
          e.stateTimer = e.telegraphDuration;
          e.damagedPlayerThisSwing = false;
          e.vx = 0;
          e.scaleX = 1.18;
          e.scaleY = 0.82;
          events.push({ type: 'enemy_telegraph', x: e.x, y: e.y - e.h * 0.8 });
        }
      } else if (e.type === 'tank_boss') {
        e.taktakCooldown = Math.max(0, e.taktakCooldown - dt);
        if (absDx > 310) e.vx = dirToPlayer * 86;
        else if (absDx < 145) e.vx = -dirToPlayer * 62;
        else e.vx = damp(e.vx, 0, 10, dt);

        if (absDx <= 660 && e.taktakCooldown <= 0) {
          e.hasAttackToken = true;
          e.state = 'taktak_dance';
          e.stateTimer = 2.45;
          e.burstShotTimer = 0.25;
          e.taktakCooldown = 6.8;
          e.vx = 0;
          events.push({ type: 'boss_dance', x: e.x, y: e.y - e.h });
        } else if (absDx <= 620 && e.attackCooldown <= 0) {
          e.hasAttackToken = true;
          e.state = 'telegraph';
          e.stateTimer = e.telegraphDuration;
          e.burstShotsLeft = e.hp < e.maxHp * 0.5 ? 2 : 1;
          e.burstShotTimer = 0;
          e.vx = 0;
          events.push({ type: 'enemy_telegraph', x: e.x, y: e.y - e.h * 0.75 });
        }
      }
    } else if (e.state === 'telegraph') {
      e.facing = dirToPlayer;
      e.vx = damp(e.vx, 0, 16, dt);
      e.stateTimer -= dt;
      if (e.stateTimer <= 0) {
        e.state = 'attack';
        if (e.type === 'charger_zombie') {
          e.stateTimer = 0.34;
          e.vx = e.facing * 415;
          e.scaleX = 1.24;
          e.scaleY = 0.84;
        } else if (e.type === 'burst_zombie') {
          e.stateTimer = 0.55;
          e.burstShotTimer = 0;
        } else if (e.type === 'tank_boss') {
          e.stateTimer = 0.65;
          e.burstShotTimer = 0;
        } else {
          e.stateTimer = 0.16;
          fireEnemyFingerShot(world, e, p.x, p.y - 34, 375, 14, 0, 'finger_shot', events);
        }
      }
    } else if (e.state === 'attack') {
      e.stateTimer -= dt;
      if (e.type === 'burst_zombie') {
        e.vx = damp(e.vx, 0, 16, dt);
        e.burstShotTimer -= dt;
        if (e.burstShotsLeft > 0 && e.burstShotTimer <= 0) {
          const spread = (2 - e.burstShotsLeft) * 0.08;
          fireEnemyFingerShot(world, e, p.x, p.y - 34, 390, 12, spread, 'finger_shot', events);
          e.burstShotsLeft -= 1;
          e.burstShotTimer = 0.14;
        }
      } else if (e.type === 'tank_boss') {
        e.vx = damp(e.vx, 0, 14, dt);
        e.burstShotTimer -= dt;
        if (e.burstShotsLeft > 0 && e.burstShotTimer <= 0) {
          fireEnemyFingerShot(world, e, p.x, p.y - 32, 420, 20, 0, 'finger_cannon', events);
          world.projectiles.push({
            id: nextId(world, 'elob'),
            owner: 'enemy',
            kind: 'enemy_lob',
            x: e.x + e.facing * 32,
            y: e.y - e.h * 0.72,
            vx: e.facing * (220 + Math.min(absDx * 0.35, 160)),
            vy: -410,
            radius: 9,
            damage: 18,
            life: 2.3,
            gravity: 980,
            bouncesLeft: 1,
            color: '#F97316',
          });
          e.burstShotsLeft -= 1;
          e.burstShotTimer = 0.28;
        }
      } else if (e.type === 'charger_zombie') {
        if (
          !e.damagedPlayerThisSwing &&
          aabbOverlap(
            e.x - e.w * 0.5,
            e.y - e.h,
            e.w,
            e.h,
            p.x - p.w * 0.5,
            p.y - p.h,
            p.w,
            p.h
          )
        ) {
          if (damagePlayer(world, 18, e.x, events)) {
            e.damagedPlayerThisSwing = true;
          }
        }
      }

      if (e.stateTimer <= 0) {
        releaseAttackToken(e);
        e.state = 'recover';
        e.stateTimer = e.type === 'burst_zombie' ? 0.65 : e.type === 'tank_boss' ? 0.85 : 0.44;
        e.attackCooldown =
          e.type === 'tank_boss'
            ? 1.15
            : e.type === 'burst_zombie'
              ? 1.55
              : e.type === 'charger_zombie'
                ? 1.1
                : 1.25;
      }
    } else if (e.state === 'taktak_dance') {
      e.facing = dirToPlayer;
      e.stateTimer -= dt;
      e.burstShotTimer -= dt;
      e.vx = Math.sin(world.time * 9) * 58;

      if (e.burstShotTimer <= 0) {
        e.burstShotTimer = 0.52;
        const noteAngle =
          Math.atan2(p.y - 34 - (e.y - e.h * 0.65), p.x - e.x) + Math.sin(world.time * 7) * 0.18;
        const noteSpeed = 310;
        world.projectiles.push({
          id: nextId(world, 'taktak'),
          owner: 'enemy',
          kind: 'taktak_note',
          x: e.x + e.facing * 18,
          y: e.y - e.h * 0.68,
          vx: Math.cos(noteAngle) * noteSpeed,
          vy: Math.sin(noteAngle) * noteSpeed,
          radius: 9,
          damage: 13,
          life: 2.6,
          gravity: 0,
          bouncesLeft: 0,
          color: Math.floor(world.time * 4) % 2 === 0 ? '#EC4899' : '#22D3EE',
        });
        events.push({ type: 'enemy_finger_shot', x: e.x, y: e.y - e.h * 0.7, dir: e.facing });
      }

      if (e.stateTimer <= 0) {
        releaseAttackToken(e);
        e.state = 'recover';
        e.stateTimer = 0.55;
        e.attackCooldown = 1.05;
      }
    } else if (e.state === 'recover') {
      e.vx = damp(e.vx, 0, 12, dt);
      e.stateTimer -= dt;
      if (e.stateTimer <= 0) {
        e.state = 'approach';
      }
    }

    // Find supporting elevated one-way platform (if standing on one) so zombies stay firmly on ledges
    const supportPlat = e.onGround
      ? world.platforms.find(
          (pl) =>
            pl.oneWay &&
            Math.abs(e.y - pl.y) <= 4 &&
            prevX >= pl.x - 4 &&
            prevX <= pl.x + pl.w + 4
        )
      : undefined;

    e.x += e.vx * dt;
    resolveDoorBlockingX(e, prevX, world.doors);

    if (supportPlat && supportPlat.w >= 48) {
      const margin = Math.min(20, supportPlat.w * 0.25);
      const minPlatX = supportPlat.x + margin;
      const maxPlatX = supportPlat.x + supportPlat.w - margin;
      if (e.x < minPlatX) {
        e.x = minPlatX;
        e.vx = 0;
        if (e.state === 'patrol') e.patrolDir = 1;
      } else if (e.x > maxPlatX) {
        e.x = maxPlatX;
        e.vx = 0;
        if (e.state === 'patrol') e.patrolDir = -1;
      }
    }

    const sec = world.sectors[e.sector] ?? world.sectors[0];
    const minSecX = Math.max(40, sec.startX + 24);
    const maxSecX = Math.min(world.worldWidth - 40, sec.endX - 24);
    if (e.x < minSecX) {
      e.x = minSecX;
      e.vx = 0;
    }
    if (e.x > maxSecX) {
      e.x = maxSecX;
      e.vx = 0;
    }

    if (e.onGround) {
      e.walkDistance += Math.abs(e.x - prevX);
    }
    stepEntityVertical(e, world.platforms, dt, false);
  }
}

function updateProjectiles(world: WorldState, dt: number, events: SimEvent[]): void {
  const p = world.player;

  for (let i = world.projectiles.length - 1; i >= 0; i--) {
    const proj = world.projectiles[i];
    proj.life -= dt;
    if (proj.life <= 0) {
      if (proj.kind === 'grenade') {
        applyExplosion(world, proj.x, proj.y, 145, proj.damage, events);
      }
      world.projectiles.splice(i, 1);
      continue;
    }

    if (proj.gravity > 0) {
      proj.vy += proj.gravity * dt;
    }
    proj.x += proj.vx * dt;
    proj.y += proj.vy * dt;

    // Closed doors block all projectiles
    const hitClosedDoor = world.doors.some(
      (d) =>
        !(d.open && d.openProgress > 0.65) &&
        aabbOverlap(
          proj.x - proj.radius,
          proj.y - proj.radius,
          proj.radius * 2,
          proj.radius * 2,
          d.x,
          d.y,
          d.w,
          d.h
        )
    );
    if (hitClosedDoor) {
      if (proj.kind === 'grenade') {
        applyExplosion(world, proj.x, proj.y, 145, proj.damage, events);
      }
      world.projectiles.splice(i, 1);
      continue;
    }

    if (proj.y >= world.groundY - proj.radius) {
      if (proj.bouncesLeft > 0) {
        proj.y = world.groundY - proj.radius;
        proj.vy = -Math.abs(proj.vy) * 0.52;
        proj.vx *= 0.78;
        proj.bouncesLeft -= 1;
      } else {
        if (proj.kind === 'grenade') {
          applyExplosion(world, proj.x, world.groundY - 10, 145, proj.damage, events);
        } else if (proj.kind === 'enemy_lob') {
          events.push({ type: 'explosion', x: proj.x, y: world.groundY - 8, heavy: false });
          if (Math.hypot(p.x - proj.x, p.y - 26 - world.groundY) < 62) {
            damagePlayer(world, proj.damage, proj.x, events);
          }
        }
        world.projectiles.splice(i, 1);
        continue;
      }
    }

    if (proj.x < -80 || proj.x > world.worldWidth + 80 || proj.y < -620) {
      world.projectiles.splice(i, 1);
      continue;
    }

    if (proj.owner === 'player') {
      let consumed = false;

      // Shootable puzzle switches & sequence nodes!
      for (const sw of world.switches) {
        if (sw.activated || sw.kind === 'plate') continue;
        if (
          aabbOverlap(
            proj.x - proj.radius,
            proj.y - proj.radius,
            proj.radius * 2,
            proj.radius * 2,
            sw.x - 4,
            sw.y - 4,
            sw.w + 8,
            sw.h + 8
          )
        ) {
          triggerSwitch(world, sw, events);
          consumed = true;
          break;
        }
      }

      if (!consumed) {
        for (const enemy of world.enemies) {
          if (enemy.state === 'ko') continue;
          if (
            aabbOverlap(
              proj.x - proj.radius,
              proj.y - proj.radius,
              proj.radius * 2,
              proj.radius * 2,
              enemy.x - enemy.w * 0.5,
              enemy.y - enemy.h,
              enemy.w,
              enemy.h
            )
          ) {
            if (proj.kind === 'grenade') {
              applyExplosion(world, proj.x, proj.y, 145, proj.damage, events);
            } else {
              const dir = proj.vx >= 0 ? 1 : -1;
              damageEnemy(
                world,
                enemy,
                proj.damage,
                dir * (proj.kind === 'heavy_bullet' ? 120 : 85),
                -40,
                proj.kind === 'heavy_bullet',
                events
              );
            }
            consumed = true;
            break;
          }
        }
      }

      if (!consumed) {
        for (const prop of world.props) {
          if (prop.destroyed) continue;
          if (
            aabbOverlap(
              proj.x - proj.radius,
              proj.y - proj.radius,
              proj.radius * 2,
              proj.radius * 2,
              prop.x,
              prop.y,
              prop.w,
              prop.h
            )
          ) {
            if (proj.kind === 'grenade') {
              applyExplosion(world, proj.x, proj.y, 145, proj.damage, events);
            } else {
              damageProp(world, prop, proj.damage, events);
            }
            consumed = true;
            break;
          }
        }
      }

      if (consumed) {
        world.projectiles.splice(i, 1);
      }
    } else {
      if (
        aabbOverlap(
          proj.x - proj.radius,
          proj.y - proj.radius,
          proj.radius * 2,
          proj.radius * 2,
          p.x - p.w * 0.45,
          p.y - p.h + 6,
          p.w * 0.9,
          p.h - 6
        )
      ) {
        const hit = damagePlayer(world, proj.damage, proj.x, events);
        if (hit) {
          world.projectiles.splice(i, 1);
        }
      }
    }
  }
}

function updatePickups(world: WorldState, dt: number, events: SimEvent[]): void {
  const p = world.player;

  for (let i = world.pickups.length - 1; i >= 0; i--) {
    const pick = world.pickups[i];
    if (!pick.floating) {
      pick.life -= dt;
      if (pick.life <= 0) {
        world.pickups.splice(i, 1);
        continue;
      }
    }
    pick.bobPhase += dt * 4.5;

    const dx = p.x - pick.x;
    const dy = p.y - 32 - pick.y;
    const dist = Math.hypot(dx, dy);

    if (!pick.floating) {
      if (pick.kind === 'cell' && dist < 170) {
        pick.vx = damp(pick.vx, (dx / Math.max(1, dist)) * 460, 12, dt);
        pick.vy = damp(pick.vy, (dy / Math.max(1, dist)) * 460, 12, dt);
        pick.x += pick.vx * dt;
        pick.y += pick.vy * dt;
      } else {
        const prevY = pick.y;
        pick.vy += 980 * dt;
        pick.x += pick.vx * dt;
        pick.y += pick.vy * dt;
        // Land on any elevated platform beneath the pickup so rooftop crates keep loot accessible!
        let landedOnPlat = false;
        if (pick.vy >= 0) {
          for (const plat of world.platforms) {
            if (pick.x >= plat.x + 6 && pick.x <= plat.x + plat.w - 6) {
              const targetY = plat.y - 14;
              if (prevY <= targetY + 10 && pick.y >= targetY) {
                pick.y = targetY;
                pick.vy = 0;
                pick.vx *= 0.72;
                landedOnPlat = true;
                break;
              }
            }
          }
        }
        if (!landedOnPlat && pick.y >= world.groundY - 14) {
          pick.y = world.groundY - 14;
          pick.vy = 0;
          pick.vx *= 0.78;
        }
      }
    }

    if (dist < 42) {
      if (pick.kind === 'acai') {
        p.hp = Math.min(p.maxHp, p.hp + 30);
        events.push({ type: 'pickup', x: pick.x, y: pick.y, label: '+30 HP AÇAÍ' });
      } else if (pick.kind === 'heavy_ammo') {
        p.weapon = 'heavy';
        p.heavyAmmo = Math.min(99, p.heavyAmmo + 55);
        events.push({ type: 'pickup', x: pick.x, y: pick.y, label: 'RAJADA 8-BIT!' });
      } else if (pick.kind === 'grenade') {
        p.grenades = Math.min(p.maxGrenades, p.grenades + 2);
        events.push({ type: 'pickup', x: pick.x, y: pick.y, label: '+2 GRANADAS' });
      } else if (pick.kind === 'keycard' && pick.keyId) {
        if (!world.collectedKeys.includes(pick.keyId)) {
          world.collectedKeys.push(pick.keyId);
        }
        addScore(world, 250);
        events.push({
          type: 'keycard',
          x: pick.x,
          y: pick.y,
          label: pick.label ?? 'CHAVE COLETADA!',
        });
        // Auto-unlock matching keycard door!
        const matchingDoor = world.doors.find((d) => d.requiredKeyId === pick.keyId);
        if (matchingDoor) {
          openDoor(world, matchingDoor, events);
        }
      } else if (pick.kind === 'relic') {
        world.relicCollected = true;
        addScore(world, 1000);
        world.bannerText = `RELÍQUIA ENCONTRADA · ${world.relicName.toUpperCase()} (+1000)`;
        world.bannerTimer = 3.2;
        events.push({
          type: 'relic',
          x: pick.x,
          y: pick.y,
          label: `★ ${world.relicName.toUpperCase()}`,
        });
      } else if (pick.kind === 'collectible' && pick.collectibleId) {
        if (!world.collectedCollectibles.includes(pick.collectibleId)) {
          world.collectedCollectibles.push(pick.collectibleId);
        }
        addScore(world, 350);
        const count = world.collectedCollectibles.length;
        world.bannerText = `COLECIONÁVEL (${count}/3) · ${(pick.label ?? 'ITEM SECRETO').toUpperCase()} (+350)`;
        world.bannerTimer = 2.8;
        events.push({
          type: 'collectible',
          x: pick.x,
          y: pick.y,
          value: count,
          label: pick.collectibleId,
        });
      } else {
        addScore(world, 50);
        events.push({ type: 'pickup', x: pick.x, y: pick.y, label: '+50' });
      }
      world.pickups.splice(i, 1);
    }
  }
}

function updateSectorProgression(world: WorldState, events: SimEvent[]): void {
  const cur = world.currentSector;
  const remaining = getActiveSectorEnemiesCount(world, cur);

  if (remaining === 0) {
    if (cur < world.sectors.length - 1) {
      const nextSector = world.sectors[cur + 1];
      if (world.highestUnlockedX < nextSector.lockX) {
        world.highestUnlockedX = nextSector.lockX;
        world.bannerText = `ZONA LIBERADA · AVANCE PARA ${nextSector.name.toUpperCase()}`;
        world.bannerTimer = 3.0;
        events.push({ type: 'sector_clear', x: world.player.x, y: world.player.y - 60 });
      }
      if (world.player.x >= nextSector.startX - 40) {
        world.currentSector = cur + 1;
        world.player.hp = Math.min(world.player.maxHp, world.player.hp + 15);
        world.bannerText = `${world.stageCode} · ${nextSector.name.toUpperCase()}`;
        world.bannerTimer = 2.6;
      }
    } else if (world.victoryDelayTimer <= 0 && world.phase === 'playing') {
      world.victoryDelayTimer = 0.65;
      world.bannerText = world.hasBoss
        ? 'OLSOB ORAN DESMASCARADO! BRASIL LIBERTADO!'
        : `${world.stageName.toUpperCase()} LIBERTADO!`;
      world.bannerTimer = 3.2;
    }
  }
}

export function stepWorld(
  world: WorldState,
  input: InputFrame,
  rawDt: number,
  viewportWorldWidth = 1000
): SimEvent[] {
  const dt = Math.min(Math.max(rawDt, 0), 0.05);
  const events: SimEvent[] = [];

  world.time += dt;
  world.trauma = Math.max(0, world.trauma - dt * 1.9);
  if (world.bannerTimer > 0) world.bannerTimer = Math.max(0, world.bannerTimer - dt);

  world.player.scaleX = damp(world.player.scaleX, 1, 16, dt);
  world.player.scaleY = damp(world.player.scaleY, 1, 16, dt);
  if (world.player.hitFlashTimer > 0) {
    world.player.hitFlashTimer = Math.max(0, world.player.hitFlashTimer - dt);
  }
  for (const e of world.enemies) {
    e.scaleX = damp(e.scaleX, 1, 16, dt);
    e.scaleY = damp(e.scaleY, 1, 16, dt);
    if (e.hitFlashTimer > 0) e.hitFlashTimer = Math.max(0, e.hitFlashTimer - dt);
  }
  for (const pr of world.props) {
    if (pr.hitFlashTimer > 0) pr.hitFlashTimer = Math.max(0, pr.hitFlashTimer - dt);
  }

  // Title & Map ambient live Rio panorama behind menus
  if (world.phase === 'title' || world.phase === 'map') {
    const targetCamX = Math.max(0, 60 + Math.sin(world.time * 0.25) * 42);
    world.cameraX = damp(world.cameraX, targetCamX, 3.5, dt);
    world.cameraY = 0;
    updatePlayerRibbon(world.player, world.time, dt);
    for (const e of world.enemies) {
      if (e.sector === 0) {
        e.x += e.patrolDir * 34 * dt;
        e.walkDistance += 34 * dt;
        e.facing = e.patrolDir;
        if (Math.abs(e.x - e.patrolAnchorX) > 55) {
          e.patrolDir = e.x > e.patrolAnchorX ? -1 : 1;
        }
      }
    }
    return events;
  }

  if (world.phase !== 'playing') {
    return events;
  }

  if (world.defeatDelayTimer > 0) {
    world.defeatDelayTimer -= dt;
    if (world.defeatDelayTimer <= 0) {
      world.phase = 'gameover';
      world.summary = buildRunSummary(world, 'gameover');
      events.push({ type: 'gameover', x: world.player.x, y: world.player.y });
    }
    return events;
  }

  if (world.victoryDelayTimer > 0) {
    world.victoryDelayTimer -= dt;
    if (world.victoryDelayTimer <= 0) {
      world.phase = 'victory';
      world.summary = buildRunSummary(world, 'victory');
      events.push({ type: 'victory', x: world.player.x, y: world.player.y });
    }
    return events;
  }

  if (world.hitstopTimer > 0) {
    world.hitstopTimer = Math.max(0, world.hitstopTimer - dt);
    return events;
  }

  world.elapsedRunTime += dt;

  if (world.comboTimer > 0) {
    world.comboTimer = Math.max(0, world.comboTimer - dt);
    if (world.comboTimer === 0) {
      world.combo = 0;
    }
  }

  updateMovingPlatforms(world);
  updatePlayer(world, input, dt, events);
  updateDoorsLasersCheckpoints(world, dt, events);
  updateEnemies(world, dt, events);
  updateProjectiles(world, dt, events);
  updatePickups(world, dt, events);
  updateSectorProgression(world, events);

  const lookAhead = world.player.facing * 95;
  const maxCamX = Math.max(0, world.highestUnlockedX - viewportWorldWidth);
  const desiredCamX = Math.max(
    0,
    Math.min(maxCamX, world.player.x + lookAhead - viewportWorldWidth * 0.42)
  );
  // Smooth vertical camera tracking up to y = -500 for tall climbs ("subidas de mapa")!
  const desiredCamY = Math.max(-500, Math.min(0, world.player.y - 430));
  world.cameraX = damp(world.cameraX, desiredCamX, 8.2, dt);
  world.cameraY = damp(world.cameraY, desiredCamY, 7.2, dt);

  return events;
}

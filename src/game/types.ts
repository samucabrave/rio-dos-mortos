export type StageId = 'rj' | 'sp' | 'mg' | 'ba' | 'ma' | 'ac' | 'df';

export type BackdropKey =
  | 'morro'
  | 'lapa'
  | 'sp_paulista'
  | 'mg_ouropreto'
  | 'ba_salvador'
  | 'ma_lencois'
  | 'ac_amazonia'
  | 'df_brasilia'
  | 'palacio';

export type StageWeather =
  | 'birds'
  | 'rain'
  | 'gold_dust'
  | 'breeze'
  | 'sand'
  | 'fireflies'
  | 'embers';

export type GamePhase = 'title' | 'map' | 'playing' | 'paused' | 'victory' | 'gameover';

export type WeaponKind = 'pistol' | 'heavy';

export type PuzzleColor = 'gold' | 'cyan' | 'magenta';

export type EnemyType =
  | 'pistol_zombie'
  | 'burst_zombie'
  | 'charger_zombie'
  | 'tank_boss';

export type EnemyState =
  | 'patrol'
  | 'approach'
  | 'telegraph'
  | 'attack'
  | 'taktak_dance'
  | 'recover'
  | 'ko';

export type PropKind = 'crate' | 'barrel';

export type PickupKind =
  | 'acai'
  | 'heavy_ammo'
  | 'grenade'
  | 'cell'
  | 'keycard'
  | 'relic'
  | 'collectible';

export interface StageMeta {
  id: StageId;
  order: number;
  code: string;
  name: string;
  city: string;
  landmarks: string;
  subtitle: string;
  challengeHint: string;
  relicName: string;
  accentColor: string;
  previewImage: string;
  backdropPrimary: BackdropKey;
  backdropSecondary: BackdropKey;
  weather: StageWeather;
  mapX: number;
  mapY: number;
  hasBoss: boolean;
}

export interface Platform {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  oneWay: boolean;
  style: 'calcadao' | 'brick' | 'awning' | 'lapa_bridge' | 'pier' | 'viaduct' | 'palace_marble';
  // Optional moving platform motion
  moveAxis?: 'x' | 'y';
  moveRange?: number;
  moveSpeed?: number;
  movePhase?: number;
  originX?: number;
  originY?: number;
  prevX?: number;
  prevY?: number;
}

export interface Door {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  color: PuzzleColor;
  lockType: 'keycard' | 'switch' | 'sequence';
  requiredKeyId?: string;
  requiredSwitchIds?: string[];
  label: string;
  open: boolean;
  openProgress: number;
}

export interface PuzzleSwitch {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  kind: 'target' | 'plate' | 'sequence';
  color: PuzzleColor;
  sequenceOrder?: number;
  doorId: string;
  activated: boolean;
  flashTimer: number;
  label: string;
}

export interface LaserHazard {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  period: number;
  activeRatio: number;
  phaseOffset: number;
  active: boolean;
  disabledBySwitchId?: string;
}

export interface Checkpoint {
  id: string;
  x: number;
  y: number;
  activated: boolean;
  label: string;
}

export interface PlayerAfterimage {
  x: number;
  y: number;
  facing: 1 | -1;
  alpha: number;
  rolling: boolean;
}

export interface Player {
  x: number;
  y: number;
  vx: number;
  vy: number;
  w: number;
  h: number;
  facing: 1 | -1;
  onGround: boolean;
  coyoteTimer: number;
  jumpBufferTimer: number;
  jumpsRemaining: number;
  dropThroughTimer: number;
  hp: number;
  maxHp: number;
  invulnTimer: number;
  hitFlashTimer: number;
  // Dodge roll (Dead Cells)
  rollTimer: number;
  rollCooldown: number;
  rollBufferTimer: number;
  rollDir: 1 | -1;
  // Melee 3-hit combo (Dead Cells)
  meleeTimer: number;
  meleeDuration: number;
  meleeCooldown: number;
  meleeBufferTimer: number;
  meleeStep: 0 | 1 | 2;
  meleeComboWindow: number;
  meleeHitIds: Set<string>;
  // Ranged weapon (Metal Slug)
  weapon: WeaponKind;
  heavyAmmo: number;
  shootCooldown: number;
  muzzleFlashTimer: number;
  recoilOffset: number;
  aimY: -1 | 0 | 1;
  // Grenades
  grenades: number;
  maxGrenades: number;
  grenadeCooldown: number;
  // Animation & feel
  walkDistance: number;
  scaleX: number;
  scaleY: number;
  flipTimer: number;
  leanAngle: number;
  ribbonNodes: Array<{ x: number; y: number }>;
  afterimages: PlayerAfterimage[];
}

export interface Enemy {
  id: string;
  type: EnemyType;
  sector: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  w: number;
  h: number;
  facing: 1 | -1;
  onGround: boolean;
  hp: number;
  maxHp: number;
  state: EnemyState;
  stateTimer: number;
  telegraphDuration: number;
  attackCooldown: number;
  burstShotsLeft: number;
  burstShotTimer: number;
  hasAttackToken: boolean;
  hitFlashTimer: number;
  muzzleFlashTimer: number;
  recoilOffset: number;
  walkDistance: number;
  scaleX: number;
  scaleY: number;
  jerseyNumber: number;
  jerseyVariant: 'yellow' | 'blue' | 'torn_green' | 'boss_gold';
  koTimer: number;
  koRotation: number;
  koSpin: number;
  scoreValue: number;
  patrolAnchorX: number;
  patrolDir: 1 | -1;
  damagedPlayerThisSwing: boolean;
  taktakCooldown: number;
}

export interface Projectile {
  id: string;
  owner: 'player' | 'enemy';
  kind:
    | 'bullet'
    | 'heavy_bullet'
    | 'finger_shot'
    | 'finger_cannon'
    | 'taktak_note'
    | 'grenade'
    | 'enemy_lob';
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  damage: number;
  life: number;
  gravity: number;
  bouncesLeft: number;
  color: string;
}

export interface Prop {
  id: string;
  kind: PropKind;
  x: number;
  y: number;
  w: number;
  h: number;
  hp: number;
  maxHp: number;
  hitFlashTimer: number;
  destroyed: boolean;
  dropKind?: PickupKind;
}

export interface Pickup {
  id: string;
  kind: PickupKind;
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  bobPhase: number;
  collected: boolean;
  floating?: boolean;
  keyId?: string;
  keyColor?: PuzzleColor;
  collectibleId?: string;
  collectibleColor?: string;
  label?: string;
}

export interface SectorConfig {
  index: number;
  name: string;
  startX: number;
  endX: number;
  lockX: number;
  bossSector?: boolean;
}

export interface InputFrame {
  left: boolean;
  right: boolean;
  up: boolean;
  down: boolean;
  jumpHeld: boolean;
  jumpJustPressed: boolean;
  jumpJustReleased: boolean;
  shootHeld: boolean;
  shootJustPressed: boolean;
  meleeJustPressed: boolean;
  rollJustPressed: boolean;
  grenadeJustPressed: boolean;
}

export interface SimEvent {
  type:
    | 'jump'
    | 'double_jump'
    | 'land'
    | 'roll'
    | 'shoot_pistol'
    | 'shoot_heavy'
    | 'melee_swing'
    | 'melee_hit'
    | 'enemy_telegraph'
    | 'enemy_finger_shot'
    | 'boss_dance'
    | 'enemy_hit'
    | 'enemy_kill'
    | 'player_hurt'
    | 'explosion'
    | 'pickup'
    | 'keycard'
    | 'relic'
    | 'collectible'
    | 'switch_hit'
    | 'sequence_fail'
    | 'door_open'
    | 'checkpoint'
    | 'laser_zap'
    | 'crate_break'
    | 'sector_clear'
    | 'victory'
    | 'gameover';
  x: number;
  y: number;
  dir?: number;
  heavy?: boolean;
  comboStep?: number;
  value?: number;
  label?: string;
}

export interface StageProgressRecord {
  completed: boolean;
  bestScore: number;
  relicFound: boolean;
  doorsOpened: number;
  bestTimeSeconds: number | null;
  collectiblesFound: string[];
}

export interface CheckpointSnapshot {
  stageId: StageId;
  x: number;
  y?: number;
  hp: number;
  heavyAmmo: number;
  grenades: number;
  score: number;
  kills: number;
  sectorIndex: number;
  openedDoorIds: string[];
  activatedSwitchIds: string[];
  collectedKeys: string[];
  collectedCollectibles?: string[];
  relicCollected: boolean;
  savedAt: string;
}

export interface SaveSlotData {
  id: string;
  name: string;
  updatedAt: string | null;
  totalScore: number;
  totalKills: number;
  meleeKills: number;
  unlockedTrophies: string[];
  stages: Record<StageId, StageProgressRecord>;
  checkpoint: CheckpointSnapshot | null;
}

export interface SaveStore {
  activeSlotId: string;
  slots: SaveSlotData[];
}

export interface RunSummary {
  outcome: 'victory' | 'gameover';
  stageId: StageId;
  stageCode: string;
  stageName: string;
  stageLandmarks: string;
  score: number;
  bestScore: number;
  kills: number;
  maxCombo: number;
  sectorReached: number;
  totalSectors: number;
  sectorName: string;
  elapsedSeconds: number;
  bossHpPercent: number | null;
  relicCollected: boolean;
  relicName: string;
  collectiblesFound: number;
  totalCollectibles: number;
  doorsOpened: number;
  totalDoors: number;
  hasCheckpoint: boolean;
}

export interface HudSnapshot {
  phase: GamePhase;
  stageId: StageId;
  stageCode: string;
  stageName: string;
  stageLandmarks: string;
  hp: number;
  maxHp: number;
  weapon: WeaponKind;
  heavyAmmo: number;
  grenades: number;
  maxGrenades: number;
  rollReadyRatio: number;
  score: number;
  bestScore: number;
  combo: number;
  comboTimerRatio: number;
  kills: number;
  sectorIndex: number;
  totalSectors: number;
  sectorName: string;
  sectorEnemiesLeft: number;
  advancePrompt: boolean;
  keysCount: number;
  doorsOpened: number;
  totalDoors: number;
  relicCollected: boolean;
  relicName: string;
  collectiblesFound: number;
  totalCollectibles: number;
  objectiveHint: string;
  hasCheckpoint: boolean;
  bossName: string | null;
  bossHp: number;
  bossMaxHp: number;
  bossDancing: boolean;
  muted: boolean;
  bannerText: string | null;
}

export interface WorldState {
  phase: GamePhase;
  stageId: StageId;
  stageCode: string;
  stageName: string;
  stageCity: string;
  stageLandmarks: string;
  backdropPrimary: BackdropKey;
  backdropSecondary: BackdropKey;
  weather: StageWeather;
  hasBoss: boolean;
  time: number;
  elapsedRunTime: number;
  hitstopTimer: number;
  defeatDelayTimer: number;
  victoryDelayTimer: number;
  trauma: number;
  cameraX: number;
  cameraY: number;
  worldWidth: number;
  worldHeight: number;
  groundY: number;
  player: Player;
  platforms: Platform[];
  doors: Door[];
  switches: PuzzleSwitch[];
  lasers: LaserHazard[];
  checkpoints: Checkpoint[];
  enemies: Enemy[];
  projectiles: Projectile[];
  props: Prop[];
  pickups: Pickup[];
  collectedKeys: string[];
  collectedCollectibles: string[];
  relicCollected: boolean;
  relicName: string;
  activeCheckpointX: number | null;
  activeCheckpointY: number | null;
  sectors: SectorConfig[];
  currentSector: number;
  highestUnlockedX: number;
  score: number;
  bestScore: number;
  combo: number;
  maxCombo: number;
  comboTimer: number;
  kills: number;
  meleeKillsThisRun: number;
  hitDancingBoss: boolean;
  reachedSummitCheckpoint: boolean;
  bannerText: string | null;
  bannerTimer: number;
  nextEntityId: number;
  summary: RunSummary | null;
}

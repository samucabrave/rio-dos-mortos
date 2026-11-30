import type {
  Checkpoint,
  Door,
  Enemy,
  EnemyType,
  LaserHazard,
  Pickup,
  Platform,
  Prop,
  PuzzleSwitch,
  SectorConfig,
  StageId,
  StageMeta,
} from './types';
import { getStageCollectibles } from './trophies';

export const WORLD_WIDTH = 5600;
export const WORLD_HEIGHT = 620;
export const GROUND_Y = 516;

export const STAGES: StageMeta[] = [
  {
    id: 'rj',
    order: 1,
    code: 'RJ',
    name: 'Rio de Janeiro',
    city: 'Rio de Janeiro',
    landmarks: 'Cristo Redentor · Morro · Arcos da Lapa',
    subtitle: 'Ladeira do Morro à Escalada dos Arcos',
    challengeHint: 'Subida no Morro, Chave Dourada, Torre dos Arcos e Código 1→2→3',
    relicName: 'Pandeiro de Ouro',
    accentColor: '#FACC15',
    previewImage: '/src/assets/images/rio_bg_morro_pixel_1795801488573.jpg',
    backdropPrimary: 'morro',
    backdropSecondary: 'lapa',
    weather: 'birds',
    mapX: 73,
    mapY: 75,
    hasBoss: false,
  },
  {
    id: 'sp',
    order: 2,
    code: 'SP',
    name: 'São Paulo',
    city: 'São Paulo',
    landmarks: 'Avenida Paulista · MASP · Ponte Estaiada',
    subtitle: 'Vão do MASP ao Topo da Ponte Estaiada',
    challengeHint: 'Escalada da Torre Estaiada, Lasers do Metrô e Código 1→2→3',
    relicName: 'Vinil da Paulista',
    accentColor: '#FB7185',
    previewImage: '/src/assets/images/sp_bg_paulista_pixel_1795918491295.jpg',
    backdropPrimary: 'sp_paulista',
    backdropSecondary: 'sp_paulista',
    weather: 'rain',
    mapX: 58,
    mapY: 78,
    hasBoss: false,
  },
  {
    id: 'mg',
    order: 3,
    code: 'MG',
    name: 'Minas Gerais',
    city: 'Ouro Preto',
    landmarks: 'Igreja São Francisco · Ladeiras de Ouro Preto · Serra do Curral',
    subtitle: 'Ladeiras Barrocas ao Mirante da Serra',
    challengeHint: 'Subida Íngreme Colonial, Sino de Bronze, Placa e Código 1→2→3',
    relicName: 'Sineta Barroca de Ouro',
    accentColor: '#F59E0B',
    previewImage: '/src/assets/images/mg_bg_ouropreto_pixel_1795921153460.jpg',
    backdropPrimary: 'mg_ouropreto',
    backdropSecondary: 'mg_ouropreto',
    weather: 'gold_dust',
    mapX: 68,
    mapY: 63,
    hasBoss: false,
  },
  {
    id: 'ba',
    order: 4,
    code: 'BA',
    name: 'Bahia',
    city: 'Salvador',
    landmarks: 'Pelourinho · Elevador Lacerda · Baía de Todos-os-Santos',
    subtitle: 'Cidade Baixa ao Topo do Elevador Lacerda',
    challengeHint: 'Ascensão no Elevador Lacerda, Passarela do Pelô e Código 1→2→3',
    relicName: 'Berimbau de Mestre',
    accentColor: '#38BDF8',
    previewImage: '/src/assets/images/ba_bg_salvador_pixel_1795921155614.jpg',
    backdropPrimary: 'ba_salvador',
    backdropSecondary: 'ba_salvador',
    weather: 'breeze',
    mapX: 78,
    mapY: 46,
    hasBoss: false,
  },
  {
    id: 'ma',
    order: 5,
    code: 'MA',
    name: 'Maranhão',
    city: 'São Luís & Barreirinhas',
    landmarks: 'Centro Histórico de Azulejos · Lençóis Maranhenses',
    subtitle: 'Casarões de São Luís às Dunas Altas dos Lençóis',
    challengeHint: 'Placa Colonial, Escalada nas Dunas, Balsas e Código 1→2→3',
    relicName: 'Bumba-Meu-Boi Dourado',
    accentColor: '#22D3EE',
    previewImage: '/src/assets/images/ma_bg_lencois_pixel_1795918494221.jpg',
    backdropPrimary: 'ma_lencois',
    backdropSecondary: 'ma_lencois',
    weather: 'sand',
    mapX: 64,
    mapY: 27,
    hasBoss: false,
  },
  {
    id: 'ac',
    order: 6,
    code: 'AC',
    name: 'Acre',
    city: 'Rio Branco',
    landmarks: 'Floresta Amazônica · Ponte Metálica · Terra Jurássica',
    subtitle: 'Copa da Sumaúma à Ponte Metálica',
    challengeHint: 'Elevadores de Cipó até as Copas, Lasers e Ruínas 1→2→3',
    relicName: 'Âmbar Jurássico',
    accentColor: '#4ADE80',
    previewImage: '/src/assets/images/ac_bg_amazonia_pixel_1795918495472.jpg',
    backdropPrimary: 'ac_amazonia',
    backdropSecondary: 'ac_amazonia',
    weather: 'fireflies',
    mapX: 21,
    mapY: 42,
    hasBoss: false,
  },
  {
    id: 'df',
    order: 7,
    code: 'DF',
    name: 'Brasília',
    city: 'Brasília · Distrito Federal',
    landmarks: 'Congresso Nacional · Catedral · Esplanada dos Ministérios',
    subtitle: 'Esplanada dos Ministérios ao Gabinete do TakTak',
    challengeHint: 'Escalada das Torres do Congresso, Lasers e Chefe Final Olsob Oran',
    relicName: 'Faixa Presidencial Dourada',
    accentColor: '#F43F5E',
    previewImage: '/src/assets/images/df_bg_brasilia_pixel_1795921155585.jpg',
    backdropPrimary: 'df_brasilia',
    backdropSecondary: 'palacio',
    weather: 'embers',
    mapX: 54,
    mapY: 54,
    hasBoss: true,
  },
];

export function getStageMeta(stageId: StageId): StageMeta {
  return STAGES.find((s) => s.id === stageId) ?? STAGES[0];
}

export function getNextStageId(stageId: StageId): StageId | null {
  const idx = STAGES.findIndex((s) => s.id === stageId);
  if (idx < 0 || idx >= STAGES.length - 1) return null;
  return STAGES[idx + 1].id;
}

export interface EnemySpawnSpec {
  type: EnemyType;
  sector: number;
  x: number;
  y: number;
  jerseyNumber: number;
}

export interface StageBlueprint {
  meta: StageMeta;
  worldWidth: number;
  sectors: SectorConfig[];
  platforms: Platform[];
  doors: Door[];
  switches: PuzzleSwitch[];
  lasers: LaserHazard[];
  checkpoints: Checkpoint[];
  props: Prop[];
  pickups: Pickup[];
  enemies: Enemy[];
}

export function createEnemyFromSpec(spec: EnemySpawnSpec, idNum: number): Enemy {
  const isBoss = spec.type === 'tank_boss';
  const isBurst = spec.type === 'burst_zombie';
  const isCharger = spec.type === 'charger_zombie';

  const maxHp = isBoss ? 480 : isBurst ? 78 : isCharger ? 56 : 60;
  const w = isBoss ? 58 : 36;
  const h = isBoss ? 82 : 62;
  const jerseyVariant = isBoss
    ? 'boss_gold'
    : isBurst
      ? 'blue'
      : isCharger
        ? 'torn_green'
        : 'yellow';

  return {
    id: `enemy-${idNum}`,
    type: spec.type,
    sector: spec.sector,
    x: spec.x,
    y: spec.y,
    vx: 0,
    vy: 0,
    w,
    h,
    facing: -1,
    onGround: true,
    hp: maxHp,
    maxHp,
    state: 'patrol',
    stateTimer: 0.4 + (idNum % 4) * 0.2,
    telegraphDuration: isBoss ? 0.62 : isBurst ? 0.56 : isCharger ? 0.4 : 0.48,
    attackCooldown: 0.8 + (idNum % 3) * 0.35,
    burstShotsLeft: 0,
    burstShotTimer: 0,
    hasAttackToken: false,
    hitFlashTimer: 0,
    muzzleFlashTimer: 0,
    recoilOffset: 0,
    walkDistance: 0,
    scaleX: 1,
    scaleY: 1,
    jerseyNumber: spec.jerseyNumber,
    jerseyVariant,
    koTimer: 0,
    koRotation: 0,
    koSpin: 0,
    scoreValue: isBoss ? 3500 : isBurst ? 260 : isCharger ? 180 : 160,
    patrolAnchorX: spec.x,
    patrolDir: idNum % 2 === 0 ? -1 : 1,
    damagedPlayerThisSwing: false,
    taktakCooldown: 4.5,
  };
}

function makeCrate(id: string, x: number, platY: number, dropKind: Prop['dropKind']): Prop {
  return {
    id,
    kind: 'crate',
    x,
    y: platY - 44,
    w: 44,
    h: 44,
    hp: 30,
    maxHp: 30,
    hitFlashTimer: 0,
    destroyed: false,
    dropKind,
  };
}

function makeBarrel(id: string, x: number, platY = GROUND_Y): Prop {
  return {
    id,
    kind: 'barrel',
    x,
    y: platY - 52,
    w: 38,
    h: 52,
    hp: 24,
    maxHp: 24,
    hitFlashTimer: 0,
    destroyed: false,
  };
}

function makeDoor(
  id: string,
  x: number,
  color: Door['color'],
  lockType: Door['lockType'],
  label: string,
  opts: { requiredKeyId?: string; requiredSwitchIds?: string[]; topY?: number }
): Door {
  const topY = opts.topY ?? -440;
  return {
    id,
    x,
    y: topY,
    w: 36,
    h: GROUND_Y - topY,
    color,
    lockType,
    requiredKeyId: opts.requiredKeyId,
    requiredSwitchIds: opts.requiredSwitchIds,
    label,
    open: false,
    openProgress: 0,
  };
}

function makeKeyPickup(
  id: string,
  x: number,
  y: number,
  keyId: string,
  keyColor: Door['color'],
  label: string
): Pickup {
  return {
    id,
    kind: 'keycard',
    x,
    y,
    vx: 0,
    vy: 0,
    life: 9999,
    bobPhase: 0.4,
    collected: false,
    floating: true,
    keyId,
    keyColor,
    label,
  };
}

function makeRelicPickup(id: string, x: number, y: number, relicName: string): Pickup {
  return {
    id,
    kind: 'relic',
    x,
    y,
    vx: 0,
    vy: 0,
    life: 9999,
    bobPhase: 1.2,
    collected: false,
    floating: true,
    label: relicName,
  };
}

function makeCollectiblePickup(
  id: string,
  x: number,
  y: number,
  collectibleId: string,
  color: string,
  label: string
): Pickup {
  return {
    id,
    kind: 'collectible',
    x,
    y,
    vx: 0,
    vy: 0,
    life: 9999,
    bobPhase: 0.7,
    collected: false,
    floating: true,
    collectibleId,
    collectibleColor: color,
    label,
  };
}

function buildStageSectors(names: [string, string, string, string], bossInFourth = false): SectorConfig[] {
  return [
    { index: 0, name: names[0], startX: 0, endX: 1400, lockX: 1400 },
    { index: 1, name: names[1], startX: 1400, endX: 2800, lockX: 2800 },
    { index: 2, name: names[2], startX: 2800, endX: 4200, lockX: 4200 },
    {
      index: 3,
      name: names[3],
      startX: 4200,
      endX: WORLD_WIDTH,
      lockX: WORLD_WIDTH,
      bossSector: bossInFourth,
    },
  ];
}

export function buildStageBlueprint(stageId: StageId): StageBlueprint {
  const meta = getStageMeta(stageId);

  const groundStyle: Platform['style'] =
    stageId === 'rj'
      ? 'calcadao'
      : stageId === 'sp'
        ? 'viaduct'
        : stageId === 'mg'
          ? 'brick'
          : stageId === 'ba'
            ? 'calcadao'
            : stageId === 'ma'
              ? 'lapa_bridge'
              : stageId === 'ac'
                ? 'pier'
                : 'palace_marble';

  const midStyle: Platform['style'] =
    stageId === 'rj'
      ? 'awning'
      : stageId === 'sp'
        ? 'viaduct'
        : stageId === 'mg'
          ? 'lapa_bridge'
          : stageId === 'ba'
            ? 'awning'
            : stageId === 'ma'
              ? 'lapa_bridge'
              : stageId === 'ac'
                ? 'pier'
                : 'viaduct';

  const highStyle: Platform['style'] =
    stageId === 'rj'
      ? 'brick'
      : stageId === 'sp'
        ? 'viaduct'
        : stageId === 'mg'
          ? 'brick'
          : stageId === 'ba'
            ? 'lapa_bridge'
            : stageId === 'ma'
              ? 'awning'
              : stageId === 'ac'
                ? 'pier'
                : 'palace_marble';

  const sectorNamesByStage: Record<StageId, [string, string, string, string]> = {
    rj: ['Ladeira do Morro', 'Escalada dos Arcos', 'Telhados de Santa Teresa', 'Mirante do Corcovado'],
    sp: ['Vão Livre do MASP', 'Torre da Paulista', 'Passarela do Metrô', 'Topo da Ponte Estaiada'],
    mg: ['Rua Direita Colonial', 'Subida de São Francisco', 'Passarela das Minas', 'Mirante da Serra do Curral'],
    ba: ['Cidade Baixa', 'Subida do Elevador Lacerda', 'Ladeiras do Pelourinho', 'Mirante da Baía'],
    ma: ['Casarões de Azulejos', 'Escalada das Dunas Altas', 'Passarela das Lagoas', 'Santuário do Bumba-Meu-Boi'],
    ac: ['Trilha da Sumaúma', 'Ascensão às Copas', 'Ponte Metálica Suspensa', 'Ruínas Jurássicas'],
    df: ['Esplanada dos Ministérios', 'Escalada das Torres do Congresso', 'Arcos da Catedral', 'Gabinete Secreto do TakTak'],
  };

  const doorLabelsByStage: Record<StageId, [string, string, string]> = {
    rj: ['Portão da Lapa', 'Comporta do Bonde', 'Cofre do Corcovado'],
    sp: ['Catraca do MASP', 'Bloqueio da Paulista', 'Torre da Estaiada'],
    mg: ['Portão Barroco', 'Trava da Mina', 'Sino da Serra'],
    ba: ['Portão da Cidade Baixa', 'Cancela do Lacerda', 'Portal do Pelô'],
    ma: ['Portão dos Azulejos', 'Eclusa das Dunas', 'Cofre do Boi Dourado'],
    ac: ['Guarita da Selva', 'Trava da Sumaúma', 'Templo Jurássico'],
    df: ['Barreira da Esplanada', 'Comporta do Congresso', 'Porta do Gabinete'],
  };

  const [d1Label, d2Label, d3Label] = doorLabelsByStage[stageId];
  const sectors = buildStageSectors(sectorNamesByStage[stageId], meta.hasBoss);

  // Larger 5600px multi-tiered vertical maps with genuine climbs ("subidas de mapa") up to y = -235!
  // Every vertical step is 98-115px so single jump works effortlessly and double jump lets players soar!
  const platforms: Platform[] = [
    // Continuous base street floor
    {
      id: `${stageId}-ground`,
      x: -120,
      y: GROUND_Y,
      w: WORLD_WIDTH + 240,
      h: 140,
      oneWay: false,
      style: groundStyle,
    },

    // =========================================================================
    // ZONA 1 (0..1400): Subida inicial de terraços até o mirante (y = 95) -> Chave/Placa -> Porta 1
    // =========================================================================
    { id: `${stageId}-z1-p1`, x: 320, y: 412, w: 195, h: 22, oneWay: true, style: midStyle },
    { id: `${stageId}-z1-p2`, x: 560, y: 308, w: 215, h: 24, oneWay: true, style: highStyle },
    { id: `${stageId}-z1-p3`, x: 830, y: 204, w: 205, h: 24, oneWay: true, style: midStyle },
    { id: `${stageId}-z1-p4`, x: 1030, y: 98, w: 230, h: 24, oneWay: true, style: highStyle },
    { id: `${stageId}-z1-low`, x: 930, y: 410, w: 190, h: 22, oneWay: true, style: midStyle },

    // =========================================================================
    // ZONA 2 (1400..2800): A GRANDE ESCALADA VERTICAL! Sobe de y=516 até y=-235!
    // =========================================================================
    { id: `${stageId}-z2-step1`, x: 1580, y: 412, w: 190, h: 22, oneWay: true, style: midStyle },
    { id: `${stageId}-z2-step2`, x: 1810, y: 304, w: 185, h: 24, oneWay: true, style: highStyle },
    // Vertical elevator lift climbing up the shaft (y = 225 <-> y = 85)!
    {
      id: `${stageId}-z2-elev1`,
      x: 2030,
      y: 155,
      w: 150,
      h: 22,
      oneWay: true,
      style: highStyle,
      moveAxis: 'y',
      moveRange: 74,
      moveSpeed: 1.65,
      movePhase: 0,
      originX: 2030,
      originY: 155,
      prevX: 2030,
      prevY: 155,
    },
    { id: `${stageId}-z2-step3`, x: 1790, y: 45, w: 210, h: 24, oneWay: true, style: midStyle },
    { id: `${stageId}-z2-step4`, x: 1550, y: -62, w: 210, h: 24, oneWay: true, style: highStyle },
    { id: `${stageId}-z2-step5`, x: 1810, y: -168, w: 235, h: 24, oneWay: true, style: midStyle },
    // Sky Summit Platform (y = -235) with Circuito Ciano Switch & High Save Totem!
    { id: `${stageId}-z2-summit`, x: 2095, y: -235, w: 280, h: 26, oneWay: true, style: highStyle },
    // Skybridge Descent towards Door 2 (x = 2720)
    { id: `${stageId}-z2-desc1`, x: 2410, y: -120, w: 185, h: 22, oneWay: true, style: midStyle },
    { id: `${stageId}-z2-desc2`, x: 2240, y: 20, w: 195, h: 22, oneWay: true, style: highStyle },
    { id: `${stageId}-z2-desc3`, x: 2430, y: 175, w: 205, h: 22, oneWay: true, style: midStyle },
    { id: `${stageId}-z2-desc4`, x: 2450, y: 345, w: 205, h: 22, oneWay: true, style: highStyle },

    // =========================================================================
    // ZONA 3 (2800..4200): Passarela em Altura + Quebra-Cabeça 1 -> 2 -> 3 Vertical!
    // =========================================================================
    { id: `${stageId}-z3-p1`, x: 2970, y: 408, w: 210, h: 22, oneWay: true, style: midStyle },
    { id: `${stageId}-z3-p2`, x: 3215, y: 300, w: 185, h: 22, oneWay: true, style: highStyle },
    {
      id: `${stageId}-z3-move1`,
      x: 3440,
      y: 202,
      w: 155,
      h: 22,
      oneWay: true,
      style: highStyle,
      moveAxis: 'x',
      moveRange: 80,
      moveSpeed: 1.7,
      movePhase: 0.4,
      originX: 3440,
      originY: 202,
      prevX: 3440,
      prevY: 202,
    },
    { id: `${stageId}-z3-p3`, x: 3200, y: 98, w: 235, h: 24, oneWay: true, style: midStyle },
    { id: `${stageId}-z3-p4`, x: 3495, y: -6, w: 215, h: 24, oneWay: true, style: highStyle },
    // High Code 3 Peak (y = -108)
    { id: `${stageId}-z3-peak`, x: 3735, y: -108, w: 245, h: 24, oneWay: true, style: highStyle },
    { id: `${stageId}-z3-mid`, x: 3775, y: 260, w: 210, h: 22, oneWay: true, style: midStyle },
    { id: `${stageId}-z3-low`, x: 3790, y: 402, w: 200, h: 22, oneWay: true, style: midStyle },

    // =========================================================================
    // ZONA 4 (4200..5600): Relic Shrine + Arena Vertical Final (ou Esplanada / Boss em DF!)
    // =========================================================================
    { id: `${stageId}-z4-shrine`, x: 4160, y: 360, w: 195, h: 24, oneWay: true, style: highStyle },
    { id: `${stageId}-z4-p1`, x: 4440, y: 405, w: 205, h: 22, oneWay: true, style: midStyle },
    {
      id: `${stageId}-z4-move`,
      x: 4725,
      y: 285,
      w: 165,
      h: 22,
      oneWay: true,
      style: highStyle,
      moveAxis: stageId === 'df' || stageId === 'ba' ? 'y' : 'x',
      moveRange: stageId === 'df' || stageId === 'ba' ? 68 : 85,
      moveSpeed: 1.85,
      movePhase: 1.0,
      originX: 4725,
      originY: 285,
      prevX: 4725,
      prevY: 285,
    },
    { id: `${stageId}-z4-high1`, x: 4950, y: 175, w: 230, h: 24, oneWay: true, style: highStyle },
    { id: `${stageId}-z4-balc`, x: 5190, y: 345, w: 235, h: 24, oneWay: true, style: midStyle },
  ];

  // 3 Distinct Doors & Puzzles per State (full-height barriers so players solve each climb!)
  const keyId1 = `${stageId}-key-gold`;
  const switchId1 = `${stageId}-sw-z1`;
  const switchId2 = `${stageId}-sw-z2-target`;
  const seq1 = `${stageId}-seq-1`;
  const seq2 = `${stageId}-seq-2`;
  const seq3 = `${stageId}-seq-3`;

  const usesPlateInZ1 = stageId === 'ma' || stageId === 'mg';
  const usesTargetInZ1 = stageId === 'sp' || stageId === 'df';

  const doors: Door[] = [
    usesPlateInZ1 || usesTargetInZ1
      ? makeDoor(`${stageId}-door-1`, 1320, 'cyan', 'switch', d1Label, {
          requiredSwitchIds: [switchId1],
        })
      : makeDoor(`${stageId}-door-1`, 1320, 'gold', 'keycard', d1Label, {
          requiredKeyId: keyId1,
        }),
    makeDoor(`${stageId}-door-2`, 2720, 'cyan', 'switch', d2Label, {
      requiredSwitchIds: [switchId2],
    }),
    makeDoor(`${stageId}-door-3`, 4080, 'magenta', 'sequence', d3Label, {
      requiredSwitchIds: [seq1, seq2, seq3],
    }),
  ];

  const switches: PuzzleSwitch[] = [
    ...(usesPlateInZ1 || usesTargetInZ1
      ? [
          {
            id: switchId1,
            x: 1125,
            y: usesPlateInZ1 ? 98 - 18 : 98 - 38,
            w: usesPlateInZ1 ? 46 : 28,
            h: usesPlateInZ1 ? 18 : 38,
            kind: usesPlateInZ1 ? ('plate' as const) : ('target' as const),
            color: 'cyan' as const,
            doorId: `${stageId}-door-1`,
            activated: false,
            flashTimer: 0,
            label: usesPlateInZ1 ? 'PLACA DO MIRANTE' : 'ALVO DO ALTO',
          },
        ]
      : []),
    // Zone 2 Sky-Summit Switch (y = -235) — rewards climbing the vertical tower!
    {
      id: switchId2,
      x: 2295,
      y: -235 - 38,
      w: 28,
      h: 38,
      kind: 'target',
      color: 'cyan',
      doorId: `${stageId}-door-2`,
      activated: false,
      flashTimer: 0,
      label: 'CIRCUITO DO TOPO',
    },
    // Zone 3 Vertical Ordered 1 -> 2 -> 3 Sequence Code Puzzle!
    {
      id: seq1,
      x: 3060,
      y: 408 - 36,
      w: 28,
      h: 36,
      kind: 'sequence',
      color: 'magenta',
      sequenceOrder: 1,
      doorId: `${stageId}-door-3`,
      activated: false,
      flashTimer: 0,
      label: 'CÓDIGO 1',
    },
    {
      id: seq2,
      x: 3305,
      y: 98 - 36,
      w: 28,
      h: 36,
      kind: 'sequence',
      color: 'magenta',
      sequenceOrder: 2,
      doorId: `${stageId}-door-3`,
      activated: false,
      flashTimer: 0,
      label: 'CÓDIGO 2',
    },
    {
      id: seq3,
      x: 3845,
      y: -108 - 38,
      w: 28,
      h: 38,
      kind: 'sequence',
      color: 'magenta',
      sequenceOrder: 3,
      doorId: `${stageId}-door-3`,
      activated: false,
      flashTimer: 0,
      label: 'CÓDIGO 3',
    },
  ];

  // Rhythmic Laser Security Gates across ground & elevated walkways!
  const lasers: LaserHazard[] = [
    {
      id: `${stageId}-laser-1`,
      x: 1895,
      y: 45 - 102,
      w: 16,
      h: 102,
      period: 2.6,
      activeRatio: 0.44,
      phaseOffset: 0,
      active: false,
    },
    {
      id: `${stageId}-laser-2`,
      x: 2560,
      y: GROUND_Y - 126,
      w: 16,
      h: 126,
      period: 2.4,
      activeRatio: 0.5,
      phaseOffset: 1.1,
      active: false,
      disabledBySwitchId: switchId2,
    },
    {
      id: `${stageId}-laser-3`,
      x: 3600,
      y: -6 - 100,
      w: 16,
      h: 100,
      period: 2.5,
      activeRatio: 0.45,
      phaseOffset: 0.6,
      active: false,
    },
  ];

  // 3 Mid-stage Save Checkpoints (including one at the top of the vertical climb!)
  const checkpoints: Checkpoint[] = [
    {
      id: `${stageId}-cp-1`,
      x: 1490,
      y: GROUND_Y,
      activated: false,
      label: 'TOTEM DE SAVE · ESCALADA',
    },
    {
      id: `${stageId}-cp-2`,
      x: 2175,
      y: -235,
      activated: false,
      label: 'TOTEM DE SAVE · TOPO',
    },
    {
      id: `${stageId}-cp-3`,
      x: 4265,
      y: GROUND_Y,
      activated: false,
      label: 'TOTEM DE SAVE · ZONA FINAL',
    },
  ];

  // Keycards (on the high overlook!), Secret State Relic & 3 Hidden Cultural Collectibles per state!
  const hiddenCollectibles = getStageCollectibles(stageId).map((c) =>
    makeCollectiblePickup(`pk-${c.id}`, c.x, c.y, c.id, c.color, c.name.pt)
  );
  const pickups: Pickup[] = [
    ...(!usesPlateInZ1 && !usesTargetInZ1
      ? [makeKeyPickup(`${stageId}-pk-key1`, 1140, 56, keyId1, 'gold', 'CHAVE DOURADA')]
      : []),
    makeRelicPickup(`${stageId}-pk-relic`, 4255, 316, meta.relicName),
    ...hiddenCollectibles,
  ];

  // Supply crates & explosive barrels across ground & high ledges
  const props: Prop[] = [
    makeCrate(`${stageId}-pr-1`, 390, 412, 'heavy_ammo'),
    makeBarrel(`${stageId}-pr-2`, 780),
    makeCrate(`${stageId}-pr-3`, 895, 204, 'acai'),
    makeBarrel(`${stageId}-pr-4`, 1715),
    makeCrate(`${stageId}-pr-5`, 1620, -62, 'heavy_ammo'),
    makeCrate(`${stageId}-pr-6`, 2490, 345, 'grenade'),
    makeBarrel(`${stageId}-pr-7`, 3160),
    makeCrate(`${stageId}-pr-8`, 3240, 98, 'acai'),
    makeCrate(`${stageId}-pr-9`, 3800, -108, 'heavy_ammo'),
    makeCrate(`${stageId}-pr-10`, 4510, 405, 'acai'),
    makeCrate(`${stageId}-pr-11`, 5020, 175, 'heavy_ammo'),
    makeBarrel(`${stageId}-pr-12`, 4980),
  ];

  // Distinct state-scaled enemy squads across all 4 zones & elevated ledges!
  // First enemy stays at x >= 790 for a fair 4s idle opening.
  const baseSquad: EnemySpawnSpec[] = [
    // Zona 1
    { type: 'pistol_zombie', sector: 0, x: 795, y: GROUND_Y, jerseyNumber: 9 },
    { type: 'pistol_zombie', sector: 0, x: 675, y: 308, jerseyNumber: 7 },
    { type: 'charger_zombie', sector: 0, x: 1050, y: GROUND_Y, jerseyNumber: 11 },
    // Zona 2 (Vertical climb defenders!)
    { type: 'pistol_zombie', sector: 1, x: 1690, y: 412, jerseyNumber: 10 },
    { type: 'burst_zombie', sector: 1, x: 1875, y: 45, jerseyNumber: 8 },
    { type: 'pistol_zombie', sector: 1, x: 1930, y: -168, jerseyNumber: 14 },
    { type: 'charger_zombie', sector: 1, x: 2440, y: GROUND_Y, jerseyNumber: 4 },
    // Zona 3 (Vertical 1->2->3 puzzle defenders!)
    { type: 'burst_zombie', sector: 2, x: 3090, y: GROUND_Y, jerseyNumber: 6 },
    { type: 'pistol_zombie', sector: 2, x: 3325, y: 98, jerseyNumber: 15 },
    { type: 'burst_zombie', sector: 2, x: 3890, y: -108, jerseyNumber: 17 },
    { type: 'charger_zombie', sector: 2, x: 3890, y: GROUND_Y, jerseyNumber: 13 },
  ];

  const zone4Squad: EnemySpawnSpec[] =
    stageId === 'df'
      ? // BRASÍLIA FINAL BOSS: Prefeito Olsob Oran + Esplanada Guard!
        [
          { type: 'pistol_zombie', sector: 3, x: 4620, y: GROUND_Y, jerseyNumber: 17 },
          { type: 'burst_zombie', sector: 3, x: 5060, y: 175, jerseyNumber: 22 },
          { type: 'tank_boss', sector: 3, x: 5340, y: GROUND_Y, jerseyNumber: 10 },
        ]
      : stageId === 'rj'
        ? [
            { type: 'pistol_zombie', sector: 3, x: 4640, y: GROUND_Y, jerseyNumber: 12 },
            { type: 'charger_zombie', sector: 3, x: 5040, y: GROUND_Y, jerseyNumber: 5 },
            { type: 'burst_zombie', sector: 3, x: 5280, y: 345, jerseyNumber: 20 },
          ]
        : stageId === 'sp' || stageId === 'mg'
          ? [
              { type: 'burst_zombie', sector: 3, x: 4660, y: GROUND_Y, jerseyNumber: 18 },
              { type: 'charger_zombie', sector: 3, x: 5010, y: GROUND_Y, jerseyNumber: 3 },
              { type: 'burst_zombie', sector: 3, x: 5065, y: 175, jerseyNumber: 21 },
              { type: 'pistol_zombie', sector: 3, x: 5340, y: GROUND_Y, jerseyNumber: 9 },
            ]
          : [
              { type: 'burst_zombie', sector: 3, x: 4640, y: GROUND_Y, jerseyNumber: 16 },
              { type: 'charger_zombie', sector: 3, x: 4990, y: GROUND_Y, jerseyNumber: 2 },
              { type: 'burst_zombie', sector: 3, x: 5070, y: 175, jerseyNumber: 19 },
              { type: 'burst_zombie', sector: 3, x: 5330, y: 345, jerseyNumber: 24 },
            ];

  const enemySpecs = [...baseSquad, ...zone4Squad];

  return {
    meta,
    worldWidth: WORLD_WIDTH,
    sectors,
    platforms,
    doors,
    switches,
    lasers,
    checkpoints,
    props,
    pickups,
    enemies: enemySpecs.map((spec, idx) => createEnemyFromSpec(spec, idx + 1)),
  };
}

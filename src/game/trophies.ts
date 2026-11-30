import type { Language } from './settings';
import type { SaveSlotData, StageId } from './types';

export type TrophyId =
  | 'first_blood'
  | 'first_collectible'
  | 'stage_collector'
  | 'combo_master'
  | 'blade_dancer'
  | 'door_breaker'
  | 'sky_climber'
  | 'halfway_hero'
  | 'taktak_hunter'
  | 'brasilia_liberated'
  | 'all_collectibles'
  | 'platinum_brasil';

export type TrophyTier = 'bronze' | 'silver' | 'gold' | 'platinum';

export interface TrophyDef {
  id: TrophyId;
  tier: TrophyTier;
  icon: string;
  title: Record<Language, string>;
  description: Record<Language, string>;
}

export interface CollectibleDef {
  id: string;
  stageId: StageId;
  index: 1 | 2 | 3;
  x: number;
  y: number;
  color: string;
  name: Record<Language, string>;
}

export interface TrophyRunContext {
  stageId?: StageId;
  maxCombo?: number;
  doorsOpened?: number;
  meleeKillsThisRun?: number;
  hitDancingBoss?: boolean;
  reachedSummitCheckpoint?: boolean;
  relicCollected?: boolean;
  stageCollectiblesCount?: number;
}

export const TOTAL_COLLECTIBLES_PER_STAGE = 3;
export const TOTAL_CAMPAIGN_COLLECTIBLES = 7 * TOTAL_COLLECTIBLES_PER_STAGE;

export const STAGE_COLLECTIBLES: Record<StageId, CollectibleDef[]> = {
  rj: [
    {
      id: 'rj-col-1',
      stageId: 'rj',
      index: 1,
      x: 468,
      y: 372,
      color: '#34D399',
      name: {
        pt: 'Guia de Exu do Morro',
        en: 'Hillside Exu Beads',
        es: 'Collar de Exu del Morro',
      },
    },
    {
      id: 'rj-col-2',
      stageId: 'rj',
      index: 2,
      x: 1595,
      y: -102,
      color: '#22D3EE',
      name: {
        pt: 'Bilhete do Bonde da Lapa',
        en: 'Lapa Tram Ticket',
        es: 'Boleto del Tranvía de Lapa',
      },
    },
    {
      id: 'rj-col-3',
      stageId: 'rj',
      index: 3,
      x: 5130,
      y: 135,
      color: '#F472B6',
      name: {
        pt: 'Chapéu do Zé Pelintra',
        en: 'Zé Pelintra Hat',
        es: 'Sombrero de Zé Pelintra',
      },
    },
  ],
  sp: [
    {
      id: 'sp-col-1',
      stageId: 'sp',
      index: 1,
      x: 615,
      y: 268,
      color: '#34D399',
      name: {
        pt: 'Fita K7 da Galeria do Rock',
        en: 'Rock Gallery Cassette',
        es: 'Casete de Galería del Rock',
      },
    },
    {
      id: 'sp-col-2',
      stageId: 'sp',
      index: 2,
      x: 1595,
      y: -102,
      color: '#22D3EE',
      name: {
        pt: 'Ingresso Raro do MASP',
        en: 'Rare MASP Ticket',
        es: 'Entrada Rara del MASP',
      },
    },
    {
      id: 'sp-col-3',
      stageId: 'sp',
      index: 3,
      x: 5130,
      y: 135,
      color: '#F472B6',
      name: {
        pt: 'Cabo de Luz da Estaiada',
        en: 'Cable-Bridge Light Core',
        es: 'Núcleo de Luz del Puente',
      },
    },
  ],
  mg: [
    {
      id: 'mg-col-1',
      stageId: 'mg',
      index: 1,
      x: 620,
      y: 268,
      color: '#34D399',
      name: {
        pt: 'Pão de Queijo Dourado',
        en: 'Golden Cheese Bread',
        es: 'Pan de Queso Dorado',
      },
    },
    {
      id: 'mg-col-2',
      stageId: 'mg',
      index: 2,
      x: 1595,
      y: -102,
      color: '#22D3EE',
      name: {
        pt: 'Pedra-Sabão de Aleijadinho',
        en: 'Aleijadinho Soapstone',
        es: 'Esteatita de Aleijadinho',
      },
    },
    {
      id: 'mg-col-3',
      stageId: 'mg',
      index: 3,
      x: 5130,
      y: 135,
      color: '#F472B6',
      name: {
        pt: 'Lanterna das Minas Antigas',
        en: 'Old Mine Lantern',
        es: 'Linterna de las Minas',
      },
    },
  ],
  ba: [
    {
      id: 'ba-col-1',
      stageId: 'ba',
      index: 1,
      x: 615,
      y: 268,
      color: '#34D399',
      name: {
        pt: 'Fita do Senhor do Bonfim',
        en: 'Bonfim Wish Ribbon',
        es: 'Cinta del Bonfim',
      },
    },
    {
      id: 'ba-col-2',
      stageId: 'ba',
      index: 2,
      x: 1595,
      y: -102,
      color: '#22D3EE',
      name: {
        pt: 'Engrenagem do Elevador Lacerda',
        en: 'Lacerda Lift Gear',
        es: 'Engranaje del Elevador Lacerda',
      },
    },
    {
      id: 'ba-col-3',
      stageId: 'ba',
      index: 3,
      x: 5130,
      y: 135,
      color: '#F472B6',
      name: {
        pt: 'Acarajé Quentinho da Baiana',
        en: 'Spicy Baiana Acarajé',
        es: 'Acarajé de la Bahiana',
      },
    },
  ],
  ma: [
    {
      id: 'ma-col-1',
      stageId: 'ma',
      index: 1,
      x: 615,
      y: 268,
      color: '#34D399',
      name: {
        pt: 'Garrafa de Guaraná Jesus',
        en: 'Guaraná Jesus Bottle',
        es: 'Botella de Guaraná Jesus',
      },
    },
    {
      id: 'ma-col-2',
      stageId: 'ma',
      index: 2,
      x: 1595,
      y: -102,
      color: '#22D3EE',
      name: {
        pt: 'Cristal das Lagoas dos Lençóis',
        en: 'Lençóis Lagoon Crystal',
        es: 'Cristal de las Lagunas',
      },
    },
    {
      id: 'ma-col-3',
      stageId: 'ma',
      index: 3,
      x: 5130,
      y: 135,
      color: '#F472B6',
      name: {
        pt: 'Matraca do Bumba-Meu-Boi',
        en: 'Bumba-Meu-Boi Clapper',
        es: 'Matraca de Bumba-Meu-Boi',
      },
    },
  ],
  ac: [
    {
      id: 'ac-col-1',
      stageId: 'ac',
      index: 1,
      x: 615,
      y: 268,
      color: '#34D399',
      name: {
        pt: 'Âmbar da Sumaúma',
        en: 'Kapok Tree Amber',
        es: 'Ámbar de la Sumaúma',
      },
    },
    {
      id: 'ac-col-2',
      stageId: 'ac',
      index: 2,
      x: 1595,
      y: -102,
      color: '#22D3EE',
      name: {
        pt: 'Mapa Perdido do Seringal',
        en: 'Lost Rubber-Tapper Map',
        es: 'Mapa Perdido de la Selva',
      },
    },
    {
      id: 'ac-col-3',
      stageId: 'ac',
      index: 3,
      x: 5130,
      y: 135,
      color: '#F472B6',
      name: {
        pt: 'Ovo Fóssil do Acre',
        en: 'Acre Fossil Egg',
        es: 'Huevo Fósil de Acre',
      },
    },
  ],
  df: [
    {
      id: 'df-col-1',
      stageId: 'df',
      index: 1,
      x: 615,
      y: 268,
      color: '#34D399',
      name: {
        pt: 'Pen-Drive das Dancinhas Secretas',
        en: 'Secret Dance USB Drive',
        es: 'USB de los Bailes Secretos',
      },
    },
    {
      id: 'df-col-2',
      stageId: 'df',
      index: 2,
      x: 1595,
      y: -102,
      color: '#22D3EE',
      name: {
        pt: 'Vitral Secreto da Catedral',
        en: 'Secret Cathedral Stained Glass',
        es: 'Vitral Secreto de la Catedral',
      },
    },
    {
      id: 'df-col-3',
      stageId: 'df',
      index: 3,
      x: 5130,
      y: 135,
      color: '#F472B6',
      name: {
        pt: 'Ring Light Dourada do Prefeito',
        en: "Mayor's Golden Ring Light",
        es: 'Aro de Luz Dorado del Alcalde',
      },
    },
  ],
};

export const TROPHIES: TrophyDef[] = [
  {
    id: 'first_blood',
    tier: 'bronze',
    icon: '🏴',
    title: {
      pt: 'Cria do Morro',
      en: 'Son of the Hill',
      es: 'Hijo del Morro',
    },
    description: {
      pt: 'Liberte o Rio de Janeiro (Fase 1).',
      en: 'Liberate Rio de Janeiro (Stage 1).',
      es: 'Libera Río de Janeiro (Fase 1).',
    },
  },
  {
    id: 'first_collectible',
    tier: 'bronze',
    icon: '💎',
    title: {
      pt: 'Olho de Malandro',
      en: 'Sharp Eye',
      es: 'Ojo de Lince',
    },
    description: {
      pt: 'Encontre seu 1º item colecionável escondido.',
      en: 'Find your 1st hidden collectible item.',
      es: 'Encuentra tu 1.er objeto coleccionable oculto.',
    },
  },
  {
    id: 'door_breaker',
    tier: 'bronze',
    icon: '🔓',
    title: {
      pt: 'Quebra-Trancas',
      en: 'Lockbreaker',
      es: 'Rompecerraduras',
    },
    description: {
      pt: 'Abra todas as 3 portas de quebra-cabeça em uma fase.',
      en: 'Open all 3 puzzle doors in a single stage.',
      es: 'Abre las 3 puertas de acertijos en una fase.',
    },
  },
  {
    id: 'sky_climber',
    tier: 'bronze',
    icon: '⛰️',
    title: {
      pt: 'Alpinista Urbano',
      en: 'Urban Climber',
      es: 'Escalador Urbano',
    },
    description: {
      pt: 'Ative o Totem de Save no cume da escalada vertical.',
      en: 'Activate the Save Totem at the vertical climb summit.',
      es: 'Activa el Tótem de Guardado en la cima vertical.',
    },
  },
  {
    id: 'combo_master',
    tier: 'silver',
    icon: '🔥',
    title: {
      pt: 'Ritmo de Bateria',
      en: 'Drumline Combo',
      es: 'Ritmo Imparable',
    },
    description: {
      pt: 'Alcance um combo de 10x em combate.',
      en: 'Reach a 10x combat combo.',
      es: 'Alcanza un combo de 10x en combate.',
    },
  },
  {
    id: 'blade_dancer',
    tier: 'silver',
    icon: '⚔️',
    title: {
      pt: 'Lâmina da Lapa',
      en: 'Lapa Blade',
      es: 'Filo de Lapa',
    },
    description: {
      pt: 'Derrote 10 zumbis com o Facão ou chegue a 25 nocautes totais.',
      en: 'Defeat 10 zombies with the Machete or reach 25 total KOs.',
      es: 'Derrota a 10 zombis con el Machete o llega a 25 KOs.',
    },
  },
  {
    id: 'stage_collector',
    tier: 'silver',
    icon: '🧭',
    title: {
      pt: 'Caçador de Relíquias',
      en: 'Relic Hunter',
      es: 'Cazador de Reliquias',
    },
    description: {
      pt: 'Pegue os 3 colecionáveis escondidos e a Relíquia de um estado.',
      en: 'Collect all 3 hidden items and the Relic in any state.',
      es: 'Recoge los 3 coleccionables ocultos y la Reliquia de un estado.',
    },
  },
  {
    id: 'halfway_hero',
    tier: 'silver',
    icon: '🗺️',
    title: {
      pt: 'Caravana da Liberdade',
      en: 'Freedom Caravan',
      es: 'Caravana de la Libertad',
    },
    description: {
      pt: 'Liberte 4 estados na campanha do Brasil.',
      en: 'Liberate 4 states in the Brazil campaign.',
      es: 'Libera 4 estados en la campaña de Brasil.',
    },
  },
  {
    id: 'taktak_hunter',
    tier: 'gold',
    icon: '📱',
    title: {
      pt: 'Flagra no TakTak',
      en: 'Caught on TakTak',
      es: 'Atrapado en TakTak',
    },
    description: {
      pt: 'Acerte o Prefeito Olsob Oran enquanto ele grava dancinha.',
      en: 'Hit Mayor Olsob Oran while he is filming a TakTak dance.',
      es: 'Golpea al Alcalde Olsob Oran mientras graba su baile.',
    },
  },
  {
    id: 'brasilia_liberated',
    tier: 'gold',
    icon: '🏛️',
    title: {
      pt: 'Fim da Ditadura',
      en: 'End of the Regime',
      es: 'Fin de la Dictadura',
    },
    description: {
      pt: 'Derrote o Prefeito Olsob Oran em Brasília (DF).',
      en: 'Defeat Mayor Olsob Oran in Brasília (DF).',
      es: 'Derrota al Alcalde Olsob Oran en Brasilia (DF).',
    },
  },
  {
    id: 'all_collectibles',
    tier: 'gold',
    icon: '👑',
    title: {
      pt: 'Museu do Brasil',
      en: 'Museum of Brazil',
      es: 'Museo de Brasil',
    },
    description: {
      pt: 'Encontre todos os 21 colecionáveis escondidos nos 7 estados.',
      en: 'Find all 21 hidden collectibles across all 7 states.',
      es: 'Encuentra los 21 coleccionables ocultos en los 7 estados.',
    },
  },
  {
    id: 'platinum_brasil',
    tier: 'platinum',
    icon: '🏆',
    title: {
      pt: 'Lenda de Rio dos Mortos',
      en: 'Legend of Rio dos Mortos',
      es: 'Leyenda de Rio dos Mortos',
    },
    description: {
      pt: 'Platina: desbloqueie todos os outros 11 troféus!',
      en: 'Platinum: unlock all 11 other trophies!',
      es: 'Platino: ¡desbloquea los otros 11 trofeos!',
    },
  },
];

export const ALL_TROPHY_IDS: TrophyId[] = TROPHIES.map((t) => t.id);

export function getTrophyDef(id: TrophyId): TrophyDef {
  return TROPHIES.find((t) => t.id === id) ?? TROPHIES[0];
}

export function getStageCollectibles(stageId: StageId): CollectibleDef[] {
  return STAGE_COLLECTIBLES[stageId] ?? [];
}

export function getCollectibleById(collectibleId: string): CollectibleDef | null {
  for (const list of Object.values(STAGE_COLLECTIBLES)) {
    const found = list.find((c) => c.id === collectibleId);
    if (found) return found;
  }
  return null;
}

export function countSlotCollectibles(slot: SaveSlotData): number {
  let total = 0;
  for (const stage of Object.values(slot.stages)) {
    total += stage.collectiblesFound?.length ?? 0;
  }
  return total;
}

/**
 * Pure deterministic trophy evaluator.
 * Returns the list of newly unlocked TrophyIds not yet present in `slot.unlockedTrophies`.
 */
export function evaluateTrophies(slot: SaveSlotData, runCtx?: TrophyRunContext): TrophyId[] {
  const already = new Set<string>(slot.unlockedTrophies ?? []);
  const newlyUnlocked: TrophyId[] = [];

  const grant = (id: TrophyId) => {
    if (!already.has(id)) {
      already.add(id);
      newlyUnlocked.push(id);
    }
  };

  const stageValues = Object.values(slot.stages);
  const completedStages = stageValues.filter((s) => s.completed).length;
  const totalCollectibles = countSlotCollectibles(slot);
  const totalMeleeKills = (slot.meleeKills ?? 0) + (runCtx?.meleeKillsThisRun ?? 0);

  if (slot.stages.rj?.completed) {
    grant('first_blood');
  }

  if (totalCollectibles >= 1 || (runCtx?.stageCollectiblesCount ?? 0) >= 1) {
    grant('first_collectible');
  }

  if (
    stageValues.some((s) => s.doorsOpened >= 3) ||
    (runCtx?.doorsOpened ?? 0) >= 3
  ) {
    grant('door_breaker');
  }

  if (runCtx?.reachedSummitCheckpoint) {
    grant('sky_climber');
  }

  if ((runCtx?.maxCombo ?? 0) >= 10) {
    grant('combo_master');
  }

  if (totalMeleeKills >= 10 || slot.totalKills >= 25) {
    grant('blade_dancer');
  }

  const anyStage100 = stageValues.some(
    (s) => s.relicFound && (s.collectiblesFound?.length ?? 0) >= TOTAL_COLLECTIBLES_PER_STAGE
  );
  const liveStage100 =
    Boolean(runCtx?.relicCollected) &&
    (runCtx?.stageCollectiblesCount ?? 0) >= TOTAL_COLLECTIBLES_PER_STAGE;
  if (anyStage100 || liveStage100) {
    grant('stage_collector');
  }

  if (completedStages >= 4) {
    grant('halfway_hero');
  }

  if (runCtx?.hitDancingBoss) {
    grant('taktak_hunter');
  }

  if (slot.stages.df?.completed) {
    grant('brasilia_liberated');
  }

  if (totalCollectibles >= TOTAL_CAMPAIGN_COLLECTIBLES) {
    grant('all_collectibles');
  }

  // Platinum unlocks automatically once all 11 other trophies are earned
  const nonPlatinum = ALL_TROPHY_IDS.filter((id) => id !== 'platinum_brasil');
  if (nonPlatinum.every((id) => already.has(id))) {
    grant('platinum_brasil');
  }

  return newlyUnlocked;
}

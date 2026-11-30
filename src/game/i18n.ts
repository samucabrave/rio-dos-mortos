import type { ControlMode, Language } from './settings';
import type { StageId } from './types';

export interface StageLocaleCopy {
  name: string;
  landmarks: string;
  challengeHint: string;
  relicName: string;
  sectors: [string, string, string, string];
}

export interface UiLocaleStrings {
  // Title
  titleSubtitle: string;
  mapAndSaves: string;
  settings: string;
  continueBtn: string;
  totalLabel: string;
  muteLabel: string;
  unmuteLabel: string;

  // Map
  backHome: string;
  mapTitle: string;
  statesLiberated: string;
  relicsLabel: string;
  pointsLabel: string;
  manageSave: string;
  closeSaves: string;
  checkpointIn: string;
  noActiveCheckpoint: string;
  exportBackup: string;
  eraseSlot: string;
  importPlaceholder: string;
  importSave: string;
  backupCopied: string;
  backupShownBelow: string;
  saveImported: string;
  invalidSaveJson: string;
  slotCleared: string;
  liberationRoute: string;
  destinationsRevealed: string;
  beatCurrentToReveal: string;
  hiddenLabel: string;
  stageWord: string;
  liberatedShort: string;
  finalBossBadge: string;
  verticalChallengesTitle: string;
  bestScoreLabel: string;
  relicWord: string;
  collectedStar: string;
  hiddenFemale: string;
  doorsWord: string;
  continueCheckpoint: string;
  restartStatePrefix: string;
  playStatePrefix: string;

  // HUD
  weaponHeavy: string;
  weaponPistol: string;
  zoneWord: string;
  zombieSingle: string;
  zombiePlural: string;
  mapShort: string;
  bossRecTag: string;
  pauseAria: string;
  restartAria: string;
  openMapAria: string;
  settingsAria: string;
  touchRoll: string;
  touchMelee: string;
  touchShoot: string;

  // Status Modal
  pausedTitle: string;
  bossDefeatedTitle: string;
  stageLiberatedSuffix: string;
  gameOverTitle: string;
  stateLabel: string;
  currentScoreLabel: string;
  checkpointSavedMsg: string;
  scoreLabel: string;
  bestShort: string;
  doorsAndRelic: string;
  relicNotCollected: string;
  zombiesDefeated: string;
  maxCombo: string;
  timeLabel: string;
  savedInSlot: string;
  resumeBtn: string;
  saveGameBtn: string;
  brazilMapBtn: string;
  restartStageBtn: string;
  mainMenuBtn: string;
  newDestinationUnlocked: string;
  advanceTo: string;
  playAgainBtn: string;
  loadCheckpointBtn: string;

  // Settings Modal
  settingsTitle: string;
  settingsSubtitle: string;
  languageSection: string;
  controlModeSection: string;
  modeAutoTitle: string;
  modeAutoDesc: string;
  modeKeyboardTitle: string;
  modeKeyboardDesc: string;
  modeGamepadTitle: string;
  modeGamepadDesc: string;
  gamepadStatusSection: string;
  gamepadConnected: string;
  gamepadWaiting: string;
  gamepadMapTitle: string;
  gpMove: string;
  gpJump: string;
  gpShoot: string;
  gpMelee: string;
  gpRoll: string;
  gpGrenade: string;
  gpPause: string;
  optionsSection: string;
  bossDialoguesLabel: string;
  bossDialoguesDesc: string;
  rumbleLabel: string;
  rumbleDesc: string;
  onLabel: string;
  offLabel: string;
  closeAndApply: string;

  // Dialogue Overlay
  dialogueAdvance: string;
  dialogueFinish: string;
  dialogueSkip: string;

  // Trophies & Collectibles
  trophiesBtn: string;
  trophiesAria: string;
  trophiesTitle: string;
  trophiesSubtitle: string;
  trophiesTab: string;
  collectiblesTab: string;
  trophyUnlockedBanner: string;
  trophyUnlockedBadge: string;
  trophyLockedBadge: string;
  tierBronze: string;
  tierSilver: string;
  tierGold: string;
  tierPlatinum: string;
  collectiblesWord: string;
  collectibleHiddenHint: string;
  stateLockedHint: string;
  closeModalBtn: string;
  closeIconAria: string;
}

export const STAGE_LOCALE: Record<Language, Record<StageId, StageLocaleCopy>> = {
  pt: {
    rj: {
      name: 'Rio de Janeiro',
      landmarks: 'Cristo Redentor · Morro · Arcos da Lapa',
      challengeHint: 'Subida no Morro, Chave Dourada, Torre dos Arcos e Código 1→2→3',
      relicName: 'Pandeiro de Ouro',
      sectors: ['Ladeira do Morro', 'Escalada dos Arcos', 'Telhados de Santa Teresa', 'Mirante do Corcovado'],
    },
    sp: {
      name: 'São Paulo',
      landmarks: 'Av. Paulista · MASP · Ponte Estaiada',
      challengeHint: 'Escalada da Paulista, Alvo no Topo, Elevador e Código 1→2→3',
      relicName: 'Vinil do Viaduto',
      sectors: ['Vão Livre do MASP', 'Torre da Paulista', 'Passarela do Metrô', 'Topo da Ponte Estaiada'],
    },
    mg: {
      name: 'Minas Gerais',
      landmarks: 'Ouro Preto · Igreja São Francisco · Serra do Curral',
      challengeHint: 'Ladeiras Coloniais, Placa de Pressão, Elevador da Mina e Código 1→2→3',
      relicName: 'Sino de Ouro Preto',
      sectors: ['Rua Direita Colonial', 'Subida de São Francisco', 'Passarela das Minas', 'Mirante da Serra do Curral'],
    },
    ba: {
      name: 'Bahia',
      landmarks: 'Salvador · Pelourinho · Elevador Lacerda',
      challengeHint: 'Subida do Elevador Lacerda, Chave da Cidade Alta e Código 1→2→3',
      relicName: 'Berimbau Sagrado',
      sectors: ['Cidade Baixa', 'Subida do Elevador Lacerda', 'Ladeiras do Pelourinho', 'Mirante da Baía'],
    },
    ma: {
      name: 'Maranhão',
      landmarks: 'São Luís · Lençóis Maranhenses',
      challengeHint: 'Placas nas Dunas Altas, Elevador de Areia e Código 1→2→3',
      relicName: 'Azulejo Real',
      sectors: ['Casarões de Azulejos', 'Escalada das Dunas Altas', 'Passarela das Lagoas', 'Santuário do Bumba-Meu-Boi'],
    },
    ac: {
      name: 'Acre',
      landmarks: 'Floresta Amazônica · Ponte Metálica · Terra Jurássica',
      challengeHint: 'Escalada nas Copas da Selva, Chave Fóssil e Código 1→2→3',
      relicName: 'Garra Jurássica',
      sectors: ['Trilha da Sumaúma', 'Ascensão às Copas', 'Ponte Metálica Suspensa', 'Ruínas Jurássicas'],
    },
    df: {
      name: 'Brasília',
      landmarks: 'Congresso Nacional · Catedral · Esplanada dos Ministérios',
      challengeHint: 'Escalada das Torres do Congresso, Lasers e Chefe Final Olsob Oran',
      relicName: 'Faixa Presidencial Dourada',
      sectors: ['Esplanada dos Ministérios', 'Escalada das Torres do Congresso', 'Arcos da Catedral', 'Gabinete Secreto do TakTak'],
    },
  },
  en: {
    rj: {
      name: 'Rio de Janeiro',
      landmarks: 'Christ the Redeemer · Favela Hills · Lapa Arches',
      challengeHint: 'Hillside Climb, Golden Keycard, Lapa Tower & 1→2→3 Code',
      relicName: 'Golden Pandeiro',
      sectors: ['Morro Slopes', 'Lapa Arches Ascent', 'Santa Teresa Rooftops', 'Corcovado Overlook'],
    },
    sp: {
      name: 'São Paulo',
      landmarks: 'Paulista Ave · MASP · Cable-Stayed Bridge',
      challengeHint: 'Paulista Vertical Climb, High Target, Lift & 1→2→3 Code',
      relicName: 'Viaduct Vinyl',
      sectors: ['MASP Plaza', 'Paulista Tower', 'Metro Skywalk', 'Cable-Bridge Summit'],
    },
    mg: {
      name: 'Minas Gerais',
      landmarks: 'Ouro Preto · St. Francis Church · Serra do Curral',
      challengeHint: 'Colonial Hills, Pressure Plate, Mine Lift & 1→2→3 Code',
      relicName: 'Ouro Preto Bell',
      sectors: ['Colonial High Street', 'St. Francis Ascent', 'Mine Catwalk', 'Curral Ridge Overlook'],
    },
    ba: {
      name: 'Bahia',
      landmarks: 'Salvador · Pelourinho · Lacerda Elevator',
      challengeHint: 'Lacerda Elevator Shaft, Upper-City Key & 1→2→3 Code',
      relicName: 'Sacred Berimbau',
      sectors: ['Lower City', 'Lacerda Lift Climb', 'Pelourinho Hills', 'All Saints Overlook'],
    },
    ma: {
      name: 'Maranhão',
      landmarks: 'São Luís · Lençóis Maranhenses Dunes',
      challengeHint: 'High Dune Plates, Sand Lift & 1→2→3 Code',
      relicName: 'Royal Tile',
      sectors: ['Tiled Mansions', 'High Dune Ascent', 'Lagoon Bridges', 'Bumba-Meu-Boi Shrine'],
    },
    ac: {
      name: 'Acre',
      landmarks: 'Amazon Rainforest · Iron Bridge · Jurassic Land',
      challengeHint: 'Canopy Climb, Fossil Keycard & 1→2→3 Code',
      relicName: 'Jurassic Claw',
      sectors: ['Kapok Trail', 'Canopy Ascent', 'Suspended Iron Bridge', 'Jurassic Ruins'],
    },
    df: {
      name: 'Brasília',
      landmarks: 'National Congress · Cathedral · Ministries Esplanade',
      challengeHint: 'Congress Towers Climb, Lasers & Final Boss Olsob Oran',
      relicName: 'Golden Presidential Sash',
      sectors: ['Ministries Esplanade', 'Congress Towers Climb', 'Cathedral Arches', 'Secret TakTak Office'],
    },
  },
  es: {
    rj: {
      name: 'Río de Janeiro',
      landmarks: 'Cristo Redentor · Morro · Arcos de Lapa',
      challengeHint: 'Subida del Morro, Llave Dorada, Torre de Lapa y Código 1→2→3',
      relicName: 'Pandereta de Oro',
      sectors: ['Ladera del Morro', 'Ascenso de los Arcos', 'Techos de Santa Teresa', 'Mirador del Corcovado'],
    },
    sp: {
      name: 'São Paulo',
      landmarks: 'Av. Paulista · MASP · Puente Atirantado',
      challengeHint: 'Escalada Paulista, Blanco en lo Alto, Elevador y Código 1→2→3',
      relicName: 'Vinilo del Viaducto',
      sectors: ['Explanada del MASP', 'Torre Paulista', 'Pasarela del Metro', 'Cima del Puente'],
    },
    mg: {
      name: 'Minas Gerais',
      landmarks: 'Ouro Preto · Iglesia San Francisco · Sierra del Curral',
      challengeHint: 'Laderas Coloniales, Placa de Presión, Elevador y Código 1→2→3',
      relicName: 'Campana de Ouro Preto',
      sectors: ['Calle Colonial', 'Subida San Francisco', 'Pasarela de Minas', 'Mirador de la Sierra'],
    },
    ba: {
      name: 'Bahía',
      landmarks: 'Salvador · Pelourinho · Elevador Lacerda',
      challengeHint: 'Subida del Elevador Lacerda, Llave Alta y Código 1→2→3',
      relicName: 'Berimbau Sagrado',
      sectors: ['Ciudad Baja', 'Subida Elevador Lacerda', 'Laderas del Pelourinho', 'Mirador de la Bahía'],
    },
    ma: {
      name: 'Maranhão',
      landmarks: 'São Luís · Dunas Lençóis Maranhenses',
      challengeHint: 'Placas en Dunas Altas, Elevador de Arena y Código 1→2→3',
      relicName: 'Azulejo Real',
      sectors: ['Casonas de Azulejos', 'Escalada de Dunas', 'Pasarela de Lagunas', 'Santuario Bumba-Meu-Boi'],
    },
    ac: {
      name: 'Acre',
      landmarks: 'Selva Amazónica · Puente Metálico · Tierra Jurásica',
      challengeHint: 'Escalada en las Copas, Llave Fósil y Código 1→2→3',
      relicName: 'Garra Jurásica',
      sectors: ['Sendero Sumaúma', 'Ascenso a las Copas', 'Puente Metálico', 'Ruinas Jurásicas'],
    },
    df: {
      name: 'Brasilia',
      landmarks: 'Congreso Nacional · Catedral · Explanada de Ministerios',
      challengeHint: 'Escalada de Torres del Congreso, Láseres y Jefe Final Olsob Oran',
      relicName: 'Banda Presidencial Dorada',
      sectors: ['Explanada de Ministerios', 'Escalada del Congreso', 'Arcos de la Catedral', 'Gabinete Secreto de TakTak'],
    },
  },
};

export const UI_STRINGS: Record<Language, UiLocaleStrings> = {
  pt: {
    titleSubtitle: 'Marquin pelo Brasil · Da Ladeira do Rio até Brasília',
    mapAndSaves: 'Mapa & Saves',
    settings: 'Configurações',
    continueBtn: 'Continuar',
    totalLabel: 'Total',
    muteLabel: 'Silenciar som',
    unmuteLabel: 'Ativar som',

    backHome: '← Início',
    mapTitle: 'Mapa do Brasil · Campanha',
    statesLiberated: 'Estados Libertados',
    relicsLabel: 'Relíquias',
    pointsLabel: 'Pontos',
    manageSave: 'Gerenciar Save',
    closeSaves: 'Fechar Saves',
    checkpointIn: 'Checkpoint salvo em',
    noActiveCheckpoint: 'Sem checkpoint ativo no meio de fase',
    exportBackup: 'Exportar Backup JSON',
    eraseSlot: 'Apagar',
    importPlaceholder: 'Cole aqui o JSON de backup para restaurar neste slot...',
    importSave: 'Importar Save',
    backupCopied: 'Backup copiado!',
    backupShownBelow: 'Backup exibido abaixo para copiar.',
    saveImported: 'Save importado!',
    invalidSaveJson: 'JSON de save inválido.',
    slotCleared: 'Slot zerado.',
    liberationRoute: 'Rota de Libertação',
    destinationsRevealed: 'destinos revelados',
    beatCurrentToReveal: 'Vença o estado atual para revelar o próximo',
    hiddenLabel: 'Oculto',
    stageWord: 'Fase',
    liberatedShort: 'Livre ✓',
    finalBossBadge: 'Chefe Final: Olsob Oran',
    verticalChallengesTitle: 'Mapa Vertical & Desafios:',
    bestScoreLabel: 'Recorde',
    relicWord: 'Relíquia',
    collectedStar: '★ Coletada',
    hiddenFemale: 'Oculta',
    doorsWord: 'Portas',
    continueCheckpoint: 'Continuar Checkpoint Salvo',
    restartStatePrefix: 'Recomeçar',
    playStatePrefix: 'Jogar',

    weaponHeavy: 'Rajada [H]',
    weaponPistol: 'Pistola',
    zoneWord: 'Zona',
    zombieSingle: 'zumbi',
    zombiePlural: 'zumbis',
    mapShort: 'Mapa',
    bossRecTag: '● REC TAKTAK · +25% DANO',
    pauseAria: 'Pausar jogo',
    restartAria: 'Reiniciar fase',
    openMapAria: 'Abrir mapa do Brasil',
    settingsAria: 'Abrir configurações',
    touchRoll: 'Rolar',
    touchMelee: 'Facão',
    touchShoot: 'Atirar',

    pausedTitle: 'Jogo Pausado',
    bossDefeatedTitle: 'Olsob Oran Desmascarado!',
    stageLiberatedSuffix: 'Libertado!',
    gameOverTitle: 'Fim de Jogo',
    stateLabel: 'Estado',
    currentScoreLabel: 'Pontuação atual',
    checkpointSavedMsg: 'Checkpoint salvo! Você pode continuar daqui depois.',
    scoreLabel: 'Pontuação',
    bestShort: 'Recorde',
    doorsAndRelic: 'Portas & Relíquia',
    relicNotCollected: 'Relíquia não coletada',
    zombiesDefeated: 'Zumbis Derrotados',
    maxCombo: 'Combo máx',
    timeLabel: 'Tempo',
    savedInSlot: 'Salvo no',
    resumeBtn: 'Continuar',
    saveGameBtn: 'Salvar Jogo',
    brazilMapBtn: 'Mapa do Brasil',
    restartStageBtn: 'Reiniciar Fase',
    mainMenuBtn: 'Menu Principal',
    newDestinationUnlocked: '★ Novo destino revelado no Mapa do Brasil:',
    advanceTo: 'Avançar para',
    playAgainBtn: 'Jogar Fase Novamente',
    loadCheckpointBtn: 'Voltar ao Checkpoint',

    settingsTitle: 'Configurações',
    settingsSubtitle: 'Idioma, controles (Teclado ou Controle/Gamepad) e diálogos',
    languageSection: 'Idioma / Language / Idioma',
    controlModeSection: 'Como você quer jogar?',
    modeAutoTitle: 'Teclado + Controle',
    modeAutoDesc: 'Aceita os dois ao mesmo tempo',
    modeKeyboardTitle: 'Teclado',
    modeKeyboardDesc: 'WASD, Espaço e dicas de teclas',
    modeGamepadTitle: 'Controle (Gamepad)',
    modeGamepadDesc: 'Xbox / PlayStation / USB + ícones',
    gamepadStatusSection: 'Status do Controle (Gamepad API)',
    gamepadConnected: 'Controle conectado:',
    gamepadWaiting: 'Nenhum controle detectado — conecte via USB/Bluetooth e aperte qualquer botão.',
    gamepadMapTitle: 'Mapeamento do Controle',
    gpMove: 'Analógico Esq. / D-Pad · Mover',
    gpJump: 'A / ✕ · Pular (2x)',
    gpShoot: 'X / □ / RT · Atirar',
    gpMelee: 'B / ○ · Facão',
    gpRoll: 'RB / R1 · Rolar (Lasers)',
    gpGrenade: 'Y / △ / LT · Granada',
    gpPause: 'Start / Options · Pausar',
    optionsSection: 'Experiência de Campanha',
    bossDialoguesLabel: 'Diálogos dos Chefões',
    bossDialoguesDesc: 'Cenas de confronto com comandantes e o Prefeito Olsob Oran',
    rumbleLabel: 'Vibração do Controle',
    rumbleDesc: 'Feedback tátil em tiros pesados, explosões e dano',
    onLabel: 'Ligado',
    offLabel: 'Desligado',
    closeAndApply: 'Salvar & Fechar',

    dialogueAdvance: 'Avançar',
    dialogueFinish: 'Lutar!',
    dialogueSkip: 'Pular',

    trophiesBtn: 'Troféus',
    trophiesAria: 'Abrir sala de troféus',
    trophiesTitle: 'Sala de Troféus',
    trophiesSubtitle: 'Conquistas da campanha e 21 itens colecionáveis escondidos pelo Brasil',
    trophiesTab: 'Troféus',
    collectiblesTab: 'Colecionáveis',
    trophyUnlockedBanner: 'Troféu Desbloqueado!',
    trophyUnlockedBadge: 'Conquistado',
    trophyLockedBadge: 'Bloqueado',
    tierBronze: 'Bronze',
    tierSilver: 'Prata',
    tierGold: 'Ouro',
    tierPlatinum: 'Platina',
    collectiblesWord: 'Colecionáveis',
    collectibleHiddenHint: 'Escondido em plataformas altas da fase',
    stateLockedHint: 'Liberte o estado anterior para revelar',
    closeModalBtn: 'Fechar',
    closeIconAria: 'Fechar janela de troféus',
  },

  en: {
    titleSubtitle: 'Marquin Across Brazil · From Rio Hills to Brasília',
    mapAndSaves: 'Map & Saves',
    settings: 'Settings',
    continueBtn: 'Continue',
    totalLabel: 'Total',
    muteLabel: 'Mute audio',
    unmuteLabel: 'Unmute audio',

    backHome: '← Home',
    mapTitle: 'Brazil Map · Campaign',
    statesLiberated: 'States Liberated',
    relicsLabel: 'Relics',
    pointsLabel: 'Score',
    manageSave: 'Manage Save',
    closeSaves: 'Close Saves',
    checkpointIn: 'Saved checkpoint in',
    noActiveCheckpoint: 'No active mid-stage checkpoint',
    exportBackup: 'Export JSON Backup',
    eraseSlot: 'Erase',
    importPlaceholder: 'Paste your JSON backup here to restore this slot...',
    importSave: 'Import Save',
    backupCopied: 'Backup copied!',
    backupShownBelow: 'Backup displayed below to copy.',
    saveImported: 'Save imported!',
    invalidSaveJson: 'Invalid save JSON.',
    slotCleared: 'Slot cleared.',
    liberationRoute: 'Liberation Route',
    destinationsRevealed: 'destinations revealed',
    beatCurrentToReveal: 'Clear the current state to reveal the next',
    hiddenLabel: 'Hidden',
    stageWord: 'Stage',
    liberatedShort: 'Clear ✓',
    finalBossBadge: 'Final Boss: Olsob Oran',
    verticalChallengesTitle: 'Vertical Map & Challenges:',
    bestScoreLabel: 'Best',
    relicWord: 'Relic',
    collectedStar: '★ Collected',
    hiddenFemale: 'Hidden',
    doorsWord: 'Doors',
    continueCheckpoint: 'Continue Saved Checkpoint',
    restartStatePrefix: 'Restart',
    playStatePrefix: 'Play',

    weaponHeavy: 'Heavy [H]',
    weaponPistol: 'Pistol',
    zoneWord: 'Zone',
    zombieSingle: 'zombie',
    zombiePlural: 'zombies',
    mapShort: 'Map',
    bossRecTag: '● REC TAKTAK · +25% DMG',
    pauseAria: 'Pause game',
    restartAria: 'Restart stage',
    openMapAria: 'Open Brazil map',
    settingsAria: 'Open settings',
    touchRoll: 'Roll',
    touchMelee: 'Blade',
    touchShoot: 'Shoot',

    pausedTitle: 'Game Paused',
    bossDefeatedTitle: 'Olsob Oran Exposed!',
    stageLiberatedSuffix: 'Liberated!',
    gameOverTitle: 'Game Over',
    stateLabel: 'State',
    currentScoreLabel: 'Current score',
    checkpointSavedMsg: 'Checkpoint saved! You can resume from here anytime.',
    scoreLabel: 'Score',
    bestShort: 'Best',
    doorsAndRelic: 'Doors & Relic',
    relicNotCollected: 'Relic not found',
    zombiesDefeated: 'Zombies Defeated',
    maxCombo: 'Max combo',
    timeLabel: 'Time',
    savedInSlot: 'Saved in',
    resumeBtn: 'Resume',
    saveGameBtn: 'Save Game',
    brazilMapBtn: 'Brazil Map',
    restartStageBtn: 'Restart Stage',
    mainMenuBtn: 'Main Menu',
    newDestinationUnlocked: '★ New destination unlocked on Brazil Map:',
    advanceTo: 'Advance to',
    playAgainBtn: 'Replay Stage',
    loadCheckpointBtn: 'Load Checkpoint',

    settingsTitle: 'Settings',
    settingsSubtitle: 'Language, controls (Keyboard or Gamepad) & boss dialogues',
    languageSection: 'Language / Idioma',
    controlModeSection: 'Choose how to play',
    modeAutoTitle: 'Keyboard + Gamepad',
    modeAutoDesc: 'Both active simultaneously',
    modeKeyboardTitle: 'Keyboard',
    modeKeyboardDesc: 'WASD, Space & keyboard prompts',
    modeGamepadTitle: 'Gamepad Controller',
    modeGamepadDesc: 'Xbox / PlayStation / USB + prompts',
    gamepadStatusSection: 'Controller Status (Gamepad API)',
    gamepadConnected: 'Controller connected:',
    gamepadWaiting: 'No controller detected — plug in USB/Bluetooth and press any button.',
    gamepadMapTitle: 'Controller Mapping',
    gpMove: 'Left Stick / D-Pad · Move',
    gpJump: 'A / ✕ · Jump (2x)',
    gpShoot: 'X / □ / RT · Shoot',
    gpMelee: 'B / ○ · Machete',
    gpRoll: 'RB / R1 · Dodge Roll (Lasers)',
    gpGrenade: 'Y / △ / LT · Grenade',
    gpPause: 'Start / Options · Pause',
    optionsSection: 'Campaign Options',
    bossDialoguesLabel: 'Boss Dialogues',
    bossDialoguesDesc: 'Confrontation cutscenes with commanders & Mayor Olsob Oran',
    rumbleLabel: 'Controller Vibration',
    rumbleDesc: 'Haptic rumble on heavy shots, explosions & hits',
    onLabel: 'On',
    offLabel: 'Off',
    closeAndApply: 'Save & Close',

    dialogueAdvance: 'Next',
    dialogueFinish: 'Fight!',
    dialogueSkip: 'Skip',

    trophiesBtn: 'Trophies',
    trophiesAria: 'Open trophy room',
    trophiesTitle: 'Trophy Room',
    trophiesSubtitle: 'Campaign achievements & 21 hidden collectibles across Brazil',
    trophiesTab: 'Trophies',
    collectiblesTab: 'Collectibles',
    trophyUnlockedBanner: 'Trophy Unlocked!',
    trophyUnlockedBadge: 'Unlocked',
    trophyLockedBadge: 'Locked',
    tierBronze: 'Bronze',
    tierSilver: 'Silver',
    tierGold: 'Gold',
    tierPlatinum: 'Platinum',
    collectiblesWord: 'Collectibles',
    collectibleHiddenHint: 'Hidden on high ledges across this stage',
    stateLockedHint: 'Liberate the previous state to reveal',
    closeModalBtn: 'Close',
    closeIconAria: 'Close trophy window',
  },

  es: {
    titleSubtitle: 'Marquin por Brasil · Del Morro de Río hasta Brasilia',
    mapAndSaves: 'Mapa y Partidas',
    settings: 'Configuración',
    continueBtn: 'Continuar',
    totalLabel: 'Total',
    muteLabel: 'Silenciar audio',
    unmuteLabel: 'Activar audio',

    backHome: '← Inicio',
    mapTitle: 'Mapa de Brasil · Campaña',
    statesLiberated: 'Estados Liberados',
    relicsLabel: 'Reliquias',
    pointsLabel: 'Puntos',
    manageSave: 'Gestionar Partida',
    closeSaves: 'Cerrar Partidas',
    checkpointIn: 'Punto de control en',
    noActiveCheckpoint: 'Sin punto de control activo',
    exportBackup: 'Exportar Copia JSON',
    eraseSlot: 'Borrar',
    importPlaceholder: 'Pega aquí tu JSON de respaldo para restaurar este espacio...',
    importSave: 'Importar Partida',
    backupCopied: '¡Respaldo copiado!',
    backupShownBelow: 'Respaldo mostrado abajo para copiar.',
    saveImported: '¡Partida importada!',
    invalidSaveJson: 'JSON de partida inválido.',
    slotCleared: 'Espacio borrado.',
    liberationRoute: 'Ruta de Liberación',
    destinationsRevealed: 'destinos revelados',
    beatCurrentToReveal: 'Supera el estado actual para revelar el siguiente',
    hiddenLabel: 'Oculto',
    stageWord: 'Fase',
    liberatedShort: 'Libre ✓',
    finalBossBadge: 'Jefe Final: Olsob Oran',
    verticalChallengesTitle: 'Mapa Vertical y Desafíos:',
    bestScoreLabel: 'Récord',
    relicWord: 'Reliquia',
    collectedStar: '★ Obtenida',
    hiddenFemale: 'Oculta',
    doorsWord: 'Puertas',
    continueCheckpoint: 'Continuar Punto de Control',
    restartStatePrefix: 'Reiniciar',
    playStatePrefix: 'Jugar',

    weaponHeavy: 'Ráfaga [H]',
    weaponPistol: 'Pistola',
    zoneWord: 'Zona',
    zombieSingle: 'zombi',
    zombiePlural: 'zombis',
    mapShort: 'Mapa',
    bossRecTag: '● REC TAKTAK · +25% DAÑO',
    pauseAria: 'Pausar juego',
    restartAria: 'Reiniciar fase',
    openMapAria: 'Abrir mapa de Brasil',
    settingsAria: 'Abrir configuración',
    touchRoll: 'Rodar',
    touchMelee: 'Machete',
    touchShoot: 'Disparar',

    pausedTitle: 'Juego Pausado',
    bossDefeatedTitle: '¡Olsob Oran Desenmascarado!',
    stageLiberatedSuffix: '¡Liberado!',
    gameOverTitle: 'Fin del Juego',
    stateLabel: 'Estado',
    currentScoreLabel: 'Puntuación actual',
    checkpointSavedMsg: '¡Punto de control guardado! Puedes continuar desde aquí luego.',
    scoreLabel: 'Puntuación',
    bestShort: 'Récord',
    doorsAndRelic: 'Puertas y Reliquia',
    relicNotCollected: 'Reliquia no encontrada',
    zombiesDefeated: 'Zombis Derrotados',
    maxCombo: 'Combo máx',
    timeLabel: 'Tiempo',
    savedInSlot: 'Guardado en',
    resumeBtn: 'Continuar',
    saveGameBtn: 'Guardar Partida',
    brazilMapBtn: 'Mapa de Brasil',
    restartStageBtn: 'Reiniciar Fase',
    mainMenuBtn: 'Menú Principal',
    newDestinationUnlocked: '★ Nuevo destino revelado en el Mapa de Brasil:',
    advanceTo: 'Avanzar a',
    playAgainBtn: 'Jugar de Nuevo',
    loadCheckpointBtn: 'Cargar Punto de Control',

    settingsTitle: 'Configuración',
    settingsSubtitle: 'Idioma, controles (Teclado o Mando/Gamepad) y diálogos',
    languageSection: 'Idioma / Language',
    controlModeSection: '¿Cómo quieres jugar?',
    modeAutoTitle: 'Teclado + Mando',
    modeAutoDesc: 'Ambos activos a la vez',
    modeKeyboardTitle: 'Teclado',
    modeKeyboardDesc: 'WASD, Espacio y guías de teclado',
    modeGamepadTitle: 'Mando (Gamepad)',
    modeGamepadDesc: 'Xbox / PlayStation / USB + iconos',
    gamepadStatusSection: 'Estado del Mando (Gamepad API)',
    gamepadConnected: 'Mando conectado:',
    gamepadWaiting: 'Ningún mando detectado — conecta por USB/Bluetooth y pulsa un botón.',
    gamepadMapTitle: 'Controles del Mando',
    gpMove: 'Stick Izq. / Cruceta · Mover',
    gpJump: 'A / ✕ · Saltar (2x)',
    gpShoot: 'X / □ / RT · Disparar',
    gpMelee: 'B / ○ · Machete',
    gpRoll: 'RB / R1 · Rodar (Láseres)',
    gpGrenade: 'Y / △ / LT · Granada',
    gpPause: 'Start / Options · Pausar',
    optionsSection: 'Opciones de Campaña',
    bossDialoguesLabel: 'Diálogos de Jefes',
    bossDialoguesDesc: 'Escenas con comandantes y el Alcalde Olsob Oran',
    rumbleLabel: 'Vibración del Mando',
    rumbleDesc: 'Vibración en disparos pesados, explosiones y daño',
    onLabel: 'Activado',
    offLabel: 'Desactivado',
    closeAndApply: 'Guardar y Cerrar',

    dialogueAdvance: 'Siguiente',
    dialogueFinish: '¡A luchar!',
    dialogueSkip: 'Omitir',

    trophiesBtn: 'Trofeos',
    trophiesAria: 'Abrir sala de trofeos',
    trophiesTitle: 'Sala de Trofeos',
    trophiesSubtitle: 'Logros de campaña y 21 coleccionables ocultos por Brasil',
    trophiesTab: 'Trofeos',
    collectiblesTab: 'Coleccionables',
    trophyUnlockedBanner: '¡Trofeo Desbloqueado!',
    trophyUnlockedBadge: 'Conseguido',
    trophyLockedBadge: 'Bloqueado',
    tierBronze: 'Bronce',
    tierSilver: 'Plata',
    tierGold: 'Oro',
    tierPlatinum: 'Platino',
    collectiblesWord: 'Coleccionables',
    collectibleHiddenHint: 'Oculto en plataformas altas de la fase',
    stateLockedHint: 'Libera el estado anterior para revelar',
    closeModalBtn: 'Cerrar',
    closeIconAria: 'Cerrar ventana de trofeos',
  },
};

export interface ControlPromptBadges {
  shoot: string;
  grenade: string;
  confirm: string;
  skip: string;
}

export function getControlBadges(lang: Language, mode: ControlMode): ControlPromptBadges {
  if (mode === 'gamepad') {
    return {
      shoot: 'X/□',
      grenade: 'Y/△',
      confirm: 'A / ✕',
      skip: 'B / ○',
    };
  }
  const spaceWord = lang === 'pt' ? 'Espaço' : lang === 'en' ? 'Space' : 'Espacio';
  if (mode === 'auto') {
    return {
      shoot: spaceWord,
      grenade: 'E',
      confirm: `${spaceWord} / A`,
      skip: 'Esc / B',
    };
  }
  return {
    shoot: spaceWord,
    grenade: 'E',
    confirm: spaceWord,
    skip: 'Esc',
  };
}

export function getControlHintLine(lang: Language, mode: ControlMode): string {
  if (mode === 'gamepad') {
    if (lang === 'en') {
      return 'Stick/D-Pad Move · A/✕ Jump (2x) · X/□/RT Shoot · B/○ Blade · RB Roll (Lasers!) · Y/△ Grenade · Start Pause';
    }
    if (lang === 'es') {
      return 'Stick/D-Pad Mover · A/✕ Saltar (2x) · X/□/RT Disparar · B/○ Machete · RB Rodar (¡Láseres!) · Y/△ Granada · Start Pausar';
    }
    return 'Analógico/D-Pad Mover · A/✕ Pular (2x) · X/□/RT Atirar · B/○ Facão · RB Rolar (Lasers!) · Y/△ Granada · Start Pausar';
  }
  if (lang === 'en') {
    return 'A/D Move · W Jump (2x) · Space Shoot (8-Bit) · K Blade · Shift Roll (Lasers!) · E Grenade · Esc Pause & Save';
  }
  if (lang === 'es') {
    return 'A/D Mover · W Saltar (2x) · Espacio Disparar (8-Bit) · K Machete · Shift Rodar (¡Láseres!) · E Granada · Esc Pausar';
  }
  return 'A/D Mover · W Pular (2x) · Espaço Atirar (8-Bit) · K Facão · Shift Rolar (passa lasers!) · E Granada · Esc Pausar & Salvar';
}

import type { Language } from './settings';
import type { StageId } from './types';

export type DialogueSpeaker =
  | 'marquin'
  | 'olsob_oran'
  | 'commander_rj'
  | 'commander_sp'
  | 'commander_mg'
  | 'commander_ba'
  | 'commander_ma'
  | 'commander_ac';

export type DialogueTrigger = 'zone4_intro' | 'boss_phase2' | 'boss_defeat';

export type DialogueMood = 'confident' | 'angry' | 'smug' | 'panicked' | 'dance';

export interface DialogueLine {
  speaker: DialogueSpeaker;
  name: Record<Language, string>;
  role: Record<Language, string>;
  text: Record<Language, string>;
  mood: DialogueMood;
}

export interface DialogueSequence {
  id: string;
  stageId: StageId;
  trigger: DialogueTrigger;
  lines: DialogueLine[];
}

const MARQUIN_NAME: Record<Language, string> = {
  pt: 'Marquin',
  en: 'Marquin',
  es: 'Marquin',
};

const MARQUIN_ROLE: Record<Language, string> = {
  pt: 'Resistência das Ruas',
  en: 'Street Resistance',
  es: 'Resistencia Callejera',
};

const OLSOB_NAME: Record<Language, string> = {
  pt: 'Prefeito Olsob Oran',
  en: 'Mayor Olsob Oran',
  es: 'Alcalde Olsob Oran',
};

const OLSOB_ROLE: Record<Language, string> = {
  pt: 'Ditador & Dançarino Secreto do TakTak',
  en: 'Dictator & Secret TakTak Dancer',
  es: 'Dictador y Bailarín Secreto de TakTak',
};

export const BOSS_DIALOGUES: DialogueSequence[] = [
  // 1. RIO DE JANEIRO — Zone 4 Commander
  {
    id: 'rj-zone4',
    stageId: 'rj',
    trigger: 'zone4_intro',
    lines: [
      {
        speaker: 'commander_rj',
        name: {
          pt: 'Capitão do Mirante',
          en: 'Overlook Captain',
          es: 'Capitán del Mirador',
        },
        role: {
          pt: 'Tropa do Prefeito · RJ',
          en: "Mayor's Squad · RJ",
          es: 'Tropa del Alcalde · RJ',
        },
        mood: 'smug',
        text: {
          pt: 'Parado aí, Marquin! O Prefeito Olsob Oran mandou fechar o Corcovado e ninguém sobe com guia de candomblé no pescoço!',
          en: "Freeze right there, Marquin! Mayor Olsob Oran locked down Corcovado—nobody gets past our finger-gun barricade!",
          es: '¡Quieto ahí, Marquin! El Alcalde Olsob Oran cerró el Corcovado y nadie pasa nuestra barricada!',
        },
      },
      {
        speaker: 'marquin',
        name: MARQUIN_NAME,
        role: MARQUIN_ROLE,
        mood: 'confident',
        text: {
          pt: 'O morro é do povo, parceiro! Avisa pro seu chefe que todo mundo já viu a dancinha escondida dele no TakTak — tô indo buscar ele!',
          en: "This hill belongs to the people! Tell your boss everyone already saw his secret TakTak dance—I'm coming for him!",
          es: '¡El morro es del pueblo, compa! Avísale a tu jefe que todos ya vieron su baile secreto en TakTak: ¡voy tras él!',
        },
      },
    ],
  },

  // 2. SÃO PAULO — Zone 4 Commander
  {
    id: 'sp-zone4',
    stageId: 'sp',
    trigger: 'zone4_intro',
    lines: [
      {
        speaker: 'commander_sp',
        name: {
          pt: 'Barão da Estaiada',
          en: 'Cable-Bridge Baron',
          es: 'Barón del Puente',
        },
        role: {
          pt: 'Operador de Bots · SP',
          en: 'Bot-Farm Boss · SP',
          es: 'Jefe de Bots · SP',
        },
        mood: 'angry',
        text: {
          pt: 'Você derrubou nossos servidores na Paulista?! Sem meus bots, o vídeo secreto do Prefeito não pega nem dez curtidas!',
          en: "You trashed our Paulista servers?! Without my bot farm, the Mayor's secret dance clip won't even break ten likes!",
          es: '¡¿Destruiste nuestros servidores en Paulista?! ¡Sin mis bots, el video secreto del Alcalde ni llega a diez me gusta!',
        },
      },
      {
        speaker: 'marquin',
        name: MARQUIN_NAME,
        role: MARQUIN_ROLE,
        mood: 'confident',
        text: {
          pt: 'Curte esse facão então! Vou desligar essa fábrica de mentira e seguir viagem pelo Brasil!',
          en: "Then drop a like on this machete! I'm shutting this fake-news factory down and moving on!",
          es: '¡Entonces dale me gusta a este machete! ¡Voy a apagar esta fábrica de mentiras y seguir adelante!',
        },
      },
    ],
  },

  // 3. MINAS GERAIS — Zone 4 Commander
  {
    id: 'mg-zone4',
    stageId: 'mg',
    trigger: 'zone4_intro',
    lines: [
      {
        speaker: 'commander_mg',
        name: {
          pt: 'Coronel do Ouro',
          en: 'Gold Colonel',
          es: 'Coronel del Oro',
        },
        role: {
          pt: 'Guarda da Serra · MG',
          en: 'Highland Guard · MG',
          es: 'Guardia de la Sierra · MG',
        },
        mood: 'smug',
        text: {
          pt: 'Uai, chegou até o Mirante da Serra? Esse ouro das minas já tá todo reservado pra comprar ring-light importada pro Olsob Oran!',
          en: 'Made it up to the mountain overlook? All this mine gold is already earmarked for imported ring-lights for Olsob Oran!',
          es: '¿Llegaste hasta el mirador de la sierra? ¡Todo este oro ya está reservado para comprar aros de luz importados para Olsob Oran!',
        },
      },
      {
        speaker: 'marquin',
        name: MARQUIN_NAME,
        role: MARQUIN_ROLE,
        mood: 'confident',
        text: {
          pt: 'Minas não se vende pra ditador de telinha! Hora de devolver a Serra do Curral pra quem trabalha de verdade!',
          en: "Minas isn't for sale to a screen-addict tyrant! Time to give these hills back to the people!",
          es: '¡Minas no se vende a un dictador de pantallita! ¡Hora de devolver la sierra a la gente!',
        },
      },
    ],
  },

  // 4. BAHIA — Zone 4 Commander
  {
    id: 'ba-zone4',
    stageId: 'ba',
    trigger: 'zone4_intro',
    lines: [
      {
        speaker: 'commander_ba',
        name: {
          pt: 'Chefe do Elevador',
          en: 'Lacerda Warden',
          es: 'Jefe del Elevador',
        },
        role: {
          pt: 'Patrulha da Baía · BA',
          en: 'Bay Patrol · BA',
          es: 'Patrulla de la Bahía · BA',
        },
        mood: 'angry',
        text: {
          pt: 'O Prefeito proibiu tambor, proibiu axé e proibiu liberdade no Pelourinho! Você não vai estragar nossa ordem!',
          en: 'The Mayor banned drums, banned axé, and banned freedom in Pelourinho! You are not ruining our crackdown!',
          es: '¡El Alcalde prohibió los tambores, el axé y la libertad en el Pelourinho! ¡No arruinarás nuestro control!',
        },
      },
      {
        speaker: 'marquin',
        name: MARQUIN_NAME,
        role: MARQUIN_ROLE,
        mood: 'confident',
        text: {
          pt: 'Ninguém cala o tambor da Bahia! Com a força das minhas guias e do povo de Salvador, vocês caem agora!',
          en: "Nobody silences Bahia's drums! With the strength of my beads and Salvador's people, you're going down!",
          es: '¡Nadie calla los tambores de Bahía! ¡Con la fuerza de mis guías y del pueblo de Salvador, caerán ahora!',
        },
      },
    ],
  },

  // 5. MARANHÃO — Zone 4 Commander
  {
    id: 'ma-zone4',
    stageId: 'ma',
    trigger: 'zone4_intro',
    lines: [
      {
        speaker: 'commander_ma',
        name: {
          pt: 'Coronel das Dunas',
          en: 'Dune Colonel',
          es: 'Coronel de las Dunas',
        },
        role: {
          pt: 'Bloqueio dos Lençóis · MA',
          en: 'Lagoon Blockade · MA',
          es: 'Bloqueo de las Dunas · MA',
        },
        mood: 'smug',
        text: {
          pt: 'Achou que ia atravessar os Lençóis e chegar perto do norte? O Prefeito mandou enterrar a verdade debaixo dessa areia!',
          en: "Thought you'd cross the white dunes and push north? The Mayor ordered us to bury the truth beneath this sand!",
          es: '¿Creíste que cruzarías las dunas hacia el norte? ¡El Alcalde mandó enterrar la verdad bajo esta arena!',
        },
      },
      {
        speaker: 'marquin',
        name: MARQUIN_NAME,
        role: MARQUIN_ROLE,
        mood: 'confident',
        text: {
          pt: 'A areia voa e a verdade aparece! Sai da frente que o próximo destino já tá no meu radar!',
          en: "Sand blows away and the truth shines through! Step aside—the next state is already on my radar!",
          es: '¡La arena vuela y la verdad sale a la luz! ¡Quítate que el próximo destino ya está en mi radar!',
        },
      },
    ],
  },

  // 6. ACRE — Zone 4 Commander
  {
    id: 'ac-zone4',
    stageId: 'ac',
    trigger: 'zone4_intro',
    lines: [
      {
        speaker: 'commander_ac',
        name: {
          pt: 'Comandante Jurássico',
          en: 'Jurassic Commander',
          es: 'Comandante Jurásico',
        },
        role: {
          pt: 'Última Barreira · AC',
          en: 'Final Outpost · AC',
          es: 'Última Barrera · AC',
        },
        mood: 'panicked',
        text: {
          pt: 'Espera! Se você passar pela Floresta do Acre, vai descobrir as coordenadas diretas do Gabinete do Prefeito em Brasília!',
          en: "Hold on! If you break through Acre's jungle, you'll unlock the direct coordinates to the Mayor's bunker in Brasília!",
          es: '¡Espera! ¡Si cruzas la selva de Acre, descubrirás las coordenadas directas del gabinete del Alcalde en Brasilia!',
        },
      },
      {
        speaker: 'marquin',
        name: MARQUIN_NAME,
        role: MARQUIN_ROLE,
        mood: 'confident',
        text: {
          pt: 'Valeu pela confirmação! Brasília, prepara o palco que o show do Olsob Oran vai acabar hoje!',
          en: "Thanks for confirming! Brasília, clear the stage—Olsob Oran's show ends tonight!",
          es: '¡Gracias por confirmarlo! ¡Brasilia, prepara el escenario que el show de Olsob Oran termina hoy!',
        },
      },
    ],
  },

  // 7. BRASÍLIA (DF) — FINAL BOSS INTRO
  {
    id: 'df-boss-intro',
    stageId: 'df',
    trigger: 'zone4_intro',
    lines: [
      {
        speaker: 'olsob_oran',
        name: OLSOB_NAME,
        role: OLSOB_ROLE,
        mood: 'panicked',
        text: {
          pt: 'EI! QUEM DEIXOU A PORTA DO GABINETE ABERTA?! DESLIGA ESSA RING-LIGHT! EU NÃO TAVA DANÇANDO PRO TAKTAK, ERA... TREINO TÁTICO!',
          en: 'HEY! WHO LEFT THE OFFICE DOOR OPEN?! KILL THAT RING-LIGHT! I WAS NOT FILMING A TAKTAK DANCE, IT WAS... TACTICAL CARDIO!',
          es: '¡EY! ¡¿QUIÉN DEJÓ LA PUERTA DEL GABINETE ABIERTA?! ¡APAGA ESE ARO DE LUZ! ¡NO ESTABA BAILANDO PARA TAKTAK, ERA... CARDIO TÁCTICO!',
        },
      },
      {
        speaker: 'marquin',
        name: MARQUIN_NAME,
        role: MARQUIN_ROLE,
        mood: 'confident',
        text: {
          pt: 'Fala aí, Prefeito Olsob Oran! Atravessei seis estados derrubando seus zumbis pra mostrar pro Brasil inteiro quem você é de verdade!',
          en: "What's up, Mayor Olsob Oran! I fought across six states through your finger-gun zombies to expose who you really are!",
          es: '¡Qué tal, Alcalde Olsob Oran! ¡Crucé seis estados derribando a tus zombis para mostrarle a todo Brasil quién eres en realidad!',
        },
      },
      {
        speaker: 'olsob_oran',
        name: OLSOB_NAME,
        role: OLSOB_ROLE,
        mood: 'angry',
        text: {
          pt: 'CALA A BOCA! EU MANDO EM BRASÍLIA! NINGUÉM OUSA QUESTIONAR O PREFEITO! VOU TE APAGAR ANTES QUE ESSE VÍDEO VAZE!',
          en: 'SHUT UP! I RULE BRASÍLIA! NOBODY DARES QUESTION THE MAYOR! I WILL WIPE YOU OUT BEFORE THIS CLIP LEAKS!',
          es: '¡CÁLLATE! ¡YO MANDO EN BRASILIA! ¡NADIE SE ATREVE A CUESTIONAR AL ALCALDE! ¡TE ELIMINARÉ ANTES DE QUE SE FILTRE ESTE VIDEO!',
        },
      },
      {
        speaker: 'marquin',
        name: MARQUIN_NAME,
        role: MARQUIN_ROLE,
        mood: 'confident',
        text: {
          pt: 'Tarde demais, ditador! A live já tá no ar — segura o balanço de Brasília!',
          en: 'Too late, dictator! The livestream is already rolling—time to bring down the house!',
          es: '¡Demasiado tarde, dictador! ¡La transmisión ya está en vivo: prepárate!',
        },
      },
    ],
  },

  // 8. BRASÍLIA (DF) — FINAL BOSS PHASE 2 (50% HP)
  {
    id: 'df-boss-phase2',
    stageId: 'df',
    trigger: 'boss_phase2',
    lines: [
      {
        speaker: 'olsob_oran',
        name: OLSOB_NAME,
        role: OLSOB_ROLE,
        mood: 'dance',
        text: {
          pt: 'GRRR! NÃO CONSIGO SEGURAR O PASSINHO! SE O TAKTAK QUER SHOW, VAI TER DANCINHA TURBO COM CANHÃO DE DEDO!',
          en: "GRRR! I CAN'T HOLD THE CHOREOGRAPHY BACK! IF TAKTAK WANTS A SHOW, HAVE MY TURBO DANCE AND FINGER-CANNON!",
          es: '¡GRRR! ¡NO PUEDO CONTENER LOS PASOS! ¡SI TAKTAK QUIERE SHOW, TOMA MI BAILE TURBO CON CAÑÓN DE DEDO!',
        },
      },
      {
        speaker: 'marquin',
        name: MARQUIN_NAME,
        role: MARQUIN_ROLE,
        mood: 'confident',
        text: {
          pt: 'Atenção galera: quando ele abrir a live dançando, fica com a guarda aberta e toma +25% de dano! Bora finalizar!',
          en: "Heads up: whenever he breaks into that dance, his guard drops and he takes +25% damage! Let's finish him!",
          es: '¡Ojo! Cuando empieza a bailar baja la guardia y recibe +25% de daño. ¡Vamos a rematarlo!',
        },
      },
    ],
  },

  // 9. BRASÍLIA (DF) — FINAL BOSS DEFEAT
  {
    id: 'df-boss-defeat',
    stageId: 'df',
    trigger: 'boss_defeat',
    lines: [
      {
        speaker: 'olsob_oran',
        name: OLSOB_NAME,
        role: OLSOB_ROLE,
        mood: 'panicked',
        text: {
          pt: 'NÃÃÃO! MEU TRIPÉ QUEBROU! O VÍDEO DA DANCINHA BATEU 50 MILHÕES DE VIEWS NO PAÍS INTEIRO! APAGA! APAGA TUDO!',
          en: 'NOOO! MY TRIPOD SNAPPED! THE SECRET DANCE CLIP JUST HIT 50 MILLION VIEWS NATIONWIDE! DELETE IT! DELETE EVERYTHING!',
          es: '¡NOOO! ¡SE ROMPIÓ MI TRÍPODE! ¡EL VIDEO DEL BAILE LLEGÓ A 50 MILLONES DE VISTAS EN TODO EL PAÍS! ¡BÓRRENLO TODO!',
        },
      },
      {
        speaker: 'marquin',
        name: MARQUIN_NAME,
        role: MARQUIN_ROLE,
        mood: 'confident',
        text: {
          pt: 'Acabou o teatro, Olsob Oran! Do Rio até Brasília, o Brasil voltou a ser do povo!',
          en: "Curtain call, Olsob Oran! From Rio to Brasília, Brazil belongs to its people again!",
          es: '¡Se acabó el teatro, Olsob Oran! ¡De Río a Brasilia, Brasil vuelve a ser del pueblo!',
        },
      },
    ],
  },
];

export function getDialogueSequence(
  stageId: StageId,
  trigger: DialogueTrigger
): DialogueSequence | null {
  return BOSS_DIALOGUES.find((d) => d.stageId === stageId && d.trigger === trigger) ?? null;
}

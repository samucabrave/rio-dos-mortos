/**
 * Authentic 16-bit SNK Metal Slug × Dead Cells Pixel-Art Sprite Atlas.
 * Features Marquin (Black Brazilian hero with rasta dreadlocks, green-and-yellow shirt,
 * Candomblé guias of Exu & Malandros, beige cargo shorts), blood-stained green-and-yellow
 * finger-gun zombies, and Dictator Mayor Prefeito Olsob Oran with his secret TakTak dance!
 */

export interface BakedSprite {
  w: number;
  h: number;
  ax: number; // horizontal anchor (center/feet X)
  ay: number; // vertical anchor (feet Y)
  right: HTMLCanvasElement;
  left: HTMLCanvasElement;
  rightFlash: HTMLCanvasElement;
  leftFlash: HTMLCanvasElement;
}

export interface SimpleTile {
  w: number;
  h: number;
  canvas: HTMLCanvasElement;
}

type Palette = Record<string, string>;

interface GridLayer {
  rows: string[];
  ox: number;
  oy: number;
  palette: Palette;
}

const OUTLINE_INK = '#130D1B';
const FLASH_COLOR = '#FFFDF5';

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;
  return [c, ctx];
}

function buildBuffer(
  w: number,
  h: number,
  layers: GridLayer[],
  addOuterOutline: boolean
): (string | null)[] {
  const buf: (string | null)[] = new Array(w * h).fill(null);

  for (const layer of layers) {
    const { rows, ox, oy, palette } = layer;
    for (let ry = 0; ry < rows.length; ry++) {
      const row = rows[ry];
      const py = oy + ry;
      if (py < 0 || py >= h) continue;
      for (let rx = 0; rx < row.length; rx++) {
        const ch = row[rx];
        if (ch === '.' || ch === ' ') continue;
        const col = palette[ch];
        if (!col) continue;
        const px = ox + rx;
        if (px < 0 || px >= w) continue;
        buf[py * w + px] = col;
      }
    }
  }

  if (addOuterOutline) {
    const outlineMask: boolean[] = new Array(w * h).fill(false);
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        if (buf[y * w + x] !== null) continue;
        const hasNeighbor =
          (x > 0 && buf[y * w + (x - 1)] !== null) ||
          (x < w - 1 && buf[y * w + (x + 1)] !== null) ||
          (y > 0 && buf[(y - 1) * w + x] !== null) ||
          (y < h - 1 && buf[(y + 1) * w + x] !== null);
        if (hasNeighbor) {
          outlineMask[y * w + x] = true;
        }
      }
    }
    for (let i = 0; i < buf.length; i++) {
      if (outlineMask[i]) {
        buf[i] = OUTLINE_INK;
      }
    }
  }

  return buf;
}

function bakeSprite(
  w: number,
  h: number,
  ax: number,
  ay: number,
  layers: GridLayer[],
  addOuterOutline = true
): BakedSprite {
  const buf = buildBuffer(w, h, layers, addOuterOutline);

  const [right, rCtx] = makeCanvas(w, h);
  const [left, lCtx] = makeCanvas(w, h);
  const [rightFlash, rfCtx] = makeCanvas(w, h);
  const [leftFlash, lfCtx] = makeCanvas(w, h);

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const col = buf[y * w + x];
      if (!col) continue;
      const mx = w - 1 - x;

      rCtx.fillStyle = col;
      rCtx.fillRect(x, y, 1, 1);

      lCtx.fillStyle = col;
      lCtx.fillRect(mx, y, 1, 1);

      const fCol = col === OUTLINE_INK ? OUTLINE_INK : FLASH_COLOR;
      rfCtx.fillStyle = fCol;
      rfCtx.fillRect(x, y, 1, 1);

      lfCtx.fillStyle = fCol;
      lfCtx.fillRect(mx, y, 1, 1);
    }
  }

  return { w, h, ax, ay, right, left, rightFlash, leftFlash };
}

// ============================================================================
// COLOR PALETTES — Rich 16-bit Hue-Shifted SNK Metal Slug / Dead Cells Ramps
// ============================================================================

const MARQUIN_PAL: Palette = {
  k: '#130D1B', // dark ink & black beads (Guia de Exu)
  // Rich Black Brazilian skin 5-tone warm ramp (Marquin)
  '1': '#241009', // deep shadow
  '2': '#492112', // warm contour shadow
  '3': '#723820', // rich dark brown base
  '4': '#975234', // sunlit highlight
  '5': '#BF7854', // golden-hour rim light
  // Rasta dreadlocks (chunky dark locs + warm highlight + rasta cuff)
  h: '#15101C',
  H: '#2B2238',
  i: '#483B5A',
  // Camiseta Verde e Amarela (vivid Brazil green + golden yellow)
  g: '#0B4D26',
  G: '#16A34A',
  L: '#4ADE80',
  y: '#9A5D08',
  Y: '#EAB308',
  Z: '#FDE047',
  W: '#FEF9C3',
  // Short Cargo Bege (warm sand/khaki beige + stitched cargo pocket!)
  p: '#5E4B35', // pocket seam shadow
  s: '#866E51', // beige shadow
  S: '#B69C7A', // cargo beige midtone
  B: '#DAC6A7', // sunlit cargo beige highlight
  // Guias de Candomblé (Exu: red+black, Malandros: red+white) + sneakers + steel
  r: '#EF4444', // vivid red beads (Exu & Malandros)
  R: '#F97316',
  w: '#94A3B8',
  F: '#F8FAFC', // crisp white beads (Malandros) & sneakers
  m: '#334155',
  M: '#64748B',
  c: '#CBD5E1',
  o: '#78350F',
  O: '#B45309',
  b: '#1D4ED8',
};

function makeZombiePalette(variant: 'yellow' | 'blue' | 'torn_green'): Palette {
  const base: Palette = {
    k: '#130D1B',
    // Necrotic olive-teal zombie skin 5-tone ramp
    '1': '#1A2D22',
    '2': '#31543A',
    '3': '#5C8B4B',
    '4': '#8EC060',
    '5': '#CBE98E',
    // Hair / eyes / crimson blood splatters on green-yellow shirts!
    h: '#1A1624',
    H: '#322B42',
    e: '#EF4444',
    E: '#FDE047',
    d: '#6E1418', // deep dried bloodstain
    r: '#B91C1C', // crimson blood splatter
    R: '#EF4444', // fresh bright blood highlight
    w: '#94A3B8',
    F: '#E2E8F0',
    g: '#0B4624',
    G: '#15803D',
    L: '#4ADE80',
    b: '#1D4ED8',
  };

  if (variant === 'blue') {
    // Seguidor Rajada: Green-and-yellow bloodstained jersey + crimson bandana + dark cargo/jeans
    return {
      ...base,
      j: '#8F5808',
      J: '#EAB308',
      K: '#FDE047',
      Q: '#FEF9C3',
      t: '#0B4A24',
      T: '#16A34A',
      s: '#1E293B',
      S: '#334155',
      B: '#64748B',
      x: '#7F1D1D',
      X: '#DC2626',
    };
  }

  if (variant === 'torn_green') {
    // Fanático Corredor: Heavily bloodstained Green-dominant Brazil jersey with yellow stripes!
    return {
      ...base,
      j: '#0C4623',
      J: '#15803D',
      K: '#22C55E',
      Q: '#86EFAC',
      t: '#9A5D08',
      T: '#FACC15',
      s: '#1E293B',
      S: '#475569',
      B: '#94A3B8',
      x: '#991B1B',
      X: '#EF4444',
    };
  }

  // Seguidor Pistoleiro: Classic Yellow-and-Green Brazil shirt splattered with blood!
  return {
    ...base,
    j: '#8F5808',
    J: '#EAB308',
    K: '#FDE047',
    Q: '#FEF9C3',
    t: '#0D4E27',
    T: '#16A34A',
    s: '#14265E',
    S: '#1E40AF',
    B: '#60A5FA',
    x: '#16A34A',
    X: '#4ADE80',
  };
}

// Prefeito Olsob Oran — Corrupt Dictator Mayor in Suit + Green-Yellow Sash + Secret TakTak Star!
const OLSOB_PAL: Palette = {
  k: '#130D1B',
  // Pompous flushed dictator skin ramp
  '1': '#7C4532',
  '2': '#A8644D',
  '3': '#D49074',
  '4': '#F0B699',
  '5': '#FFD8C2',
  // Swept-back graying dictator hair
  h: '#33394A',
  H: '#647087',
  i: '#CBD5E1',
  // Sharp dark charcoal-navy dictator suit (terno)
  u: '#141826',
  U: '#232B42',
  V: '#394669',
  // Crisp dress shirt + crimson dictator tie
  F: '#F8FAFC',
  w: '#CBD5E1',
  r: '#991B1B',
  R: '#EF4444',
  // Diagonal Green & Yellow Mayoral Sash (Faixa de Prefeito)
  g: '#0C5228',
  G: '#16A34A',
  y: '#A16207',
  Y: '#FACC15',
  Z: '#FEF08A',
  // Glowing TakTak pink/cyan accents
  p: '#EC4899',
  c: '#22D3EE',
  e: '#1E293B',
  E: '#FDE047',
};

// ============================================================================
// MARQUIN PIXEL PARTS — Black Hero, Rasta Locs, Green/Yellow Shirt,
// Guias de Exu (Red/Black) & Malandros (Red/White), Beige Cargo Shorts!
// ============================================================================

const MARQUIN_HEAD: string[] = [
  '..hHihHih...',
  '.hHiHHHiHh..',
  'hHihHHiHHHh.',
  'hH23344543h.',
  'hH2344k4k4..',
  'hH2344F4k4..',
  'hH12344443..',
  'hY.123332...',
  'hr..1232....',
];

// Sheathed curved facão blade peeking behind back
const HERO_BACK_MACHETE: string[] = [
  'cF......',
  '.mcF....',
  '..mcF...',
  '...oO...',
  '....oO..',
];

// Green-and-Yellow T-Shirt + Guias de Exu (r/k) & Malandros (r/F) + Beige Cargo Shorts!
const MARQUIN_TORSO_UPRIGHT: string[] = [
  '..gGGrkrGg..', // Green shoulders + Guia de Exu (red-black) at neck
  '.gGGrFrFrGg.', // Short green sleeves + Guia de Malandros (red-white)
  '.gGykrrFkyG.', // Crossed guias hanging over yellow chest!
  '..yYZZrFZY..', // Hanging guia tips + sunny yellow shirt
  '..yYYZGGZY..', // Green Brazil band detail
  '..yyYYZZYy..',
  '..ggGGGGgg..', // Green bottom hem trim
  '...pSSSSB...', // Beige cargo shorts waistband
  '..sSSpSSSB..', // Stitched side cargo pocket!
  '..sSSpBSSB..',
  '..ssSS.SSs..',
];

const MARQUIN_TORSO_LEAN: string[] = [
  '...gGGrkrGg.',
  '..gGGrFrFrGg',
  '..gGykrrFkyG',
  '..yYZZrFZY..',
  '..yYYZGGZY..',
  '..yyYYZZYy..',
  '..ggGGGGgg..',
  '..pSSSSB....',
  '.sSSpSSSB...',
  '.sSSpBSSB...',
  '.ssSS.SSs...',
];

// 6-frame fluid athletic bent-knee legs (deep brown skin + sneakers)
const HERO_LEGS_IDLE_0: string[] = [
  '....23...34....',
  '...233...344...',
  '...123...234...',
  '...123...234...',
  '...12....234...',
  '..wwFw...FFGF..',
  '..wFFGF..wFFGF.',
  '..kkkkk..kkkkk.',
];

const HERO_LEGS_IDLE_1: string[] = [
  '....23...34....',
  '...233...344...',
  '...123...234...',
  '...12....234...',
  '..wwFw...FFGF..',
  '..wFFGF..wFFGF.',
  '..kkkkk..kkkkk.',
];

const HERO_LEGS_RUN_0: string[] = [
  '.....23.344....',
  '....233..344...',
  '...123....344..',
  '..123.....234..',
  '.wwFw......FFG.',
  '.wFFGF.....wFFG',
  '.kkkk......kkkk',
];

const HERO_LEGS_RUN_1: string[] = [
  '......2334.....',
  '.....233344....',
  '....123..344...',
  '...123....FFG..',
  '...wwFw...wFFG.',
  '...wFFGF..kkkk.',
  '...kkkk........',
];

const HERO_LEGS_RUN_2: string[] = [
  '......2344.....',
  '.....233444....',
  '.....123.34....',
  '.....123..34...',
  '....wwFw..FFG..',
  '....wFFG..wFFG.',
  '....kkkk..kkkk.',
];

const HERO_LEGS_RUN_3: string[] = [
  '....233..34....',
  '...233...344...',
  '..123.....344..',
  '..wwFw....234..',
  '..wFFG.....FFG.',
  '..kkkk.....wFFG',
  '...........kkkk',
];

const HERO_LEGS_RUN_4: string[] = [
  '....233.344....',
  '...233...344...',
  '..123.....34...',
  '.123.....FFG...',
  '.wwFw....wFFG..',
  '.wFFG....kkkk..',
  '.kkkk..........',
];

const HERO_LEGS_RUN_5: string[] = [
  '.....23344.....',
  '....233344.....',
  '....123.234....',
  '....12...234...',
  '...wwFw..FFG...',
  '...wFFG..wFFG..',
  '...kkkk..kkkk..',
];

const HERO_LEGS_JUMP_RISE: string[] = [
  '.....23..3444..',
  '....233...3444.',
  '...123.....234.',
  '..123......FFGF',
  '..123.....wFFGF',
  '.wwFw.....kkkk.',
  '.wFFG..........',
  '.kkkk..........',
];

const HERO_LEGS_JUMP_APEX: string[] = [
  '....23...344...',
  '...233....344..',
  '..123.....234..',
  '..wwFw....FFGF.',
  '..wFFG...wFFGF.',
  '..kkkk...kkkk..',
];

const HERO_LEGS_JUMP_FALL: string[] = [
  '....23...34....',
  '...233...344...',
  '..123....234...',
  '..123.....234..',
  '..wwFw....FFGF.',
  '..wFFGF...wFFGF',
  '..kkkk....kkkk.',
];

// 4-frame crisp tucked mid-air somersault / dodge roll (with rasta + beige cargo + guias!)
const HERO_FLIP_0: string[] = [
  '.....GGGGLL.....',
  '...GGYYYYZZGG...',
  '..GYYYrFrGZZYG..',
  '.GYYhHH4454ZZYG.',
  '.GYhHH344k43SSG.',
  '.Gyy2334433SSBG.',
  '..GysSSSS344SG..',
  '...GysSSFFGFG...',
  '....GGGGGGGG....',
];

const HERO_FLIP_1: string[] = [
  '.....LLLLGG.....',
  '...GGSSSsYYGG...',
  '..GSSSB344YYYG..',
  '.GFFGF234YrFrGG.',
  '.GFFG123YYZGYZG.',
  '.Gys234454hHHGG.',
  '..Gy34k44hHHhG..',
  '...GG3443HHGG...',
  '....GGGGGGGG....',
];

const HERO_FLIP_2: string[] = [
  '.....GGGGLL.....',
  '...GGFFGFssGG...',
  '..GFFG344SSSsG..',
  '.Gy234SSSpSSBG..',
  '.GyyYYYYrFrGYG..',
  '.GYYZZZY234hHG..',
  '..GYYZZ34k4hHG..',
  '...GG4443HHGG...',
  '....GGGGGGGG....',
];

const HERO_FLIP_3: string[] = [
  '.....LLLLGG.....',
  '...GGhHHhYYGG...',
  '..GhH44k4YYZZG..',
  '.Gh34454YrFrZGG.',
  '.G23344YYZGYZGG.',
  '.GysSSSS234FFGG.',
  '..GySSSB34FFGF..',
  '...GGSSssGGGG...',
  '....GGGGGGGG....',
];

// Muscular Marquin Arms + Green T-Shirt Sleeve + Weapons
const ARM_PISTOL: string[] = [
  '......mmccFc',
  'gG4443mmMMcc',
  'gG454334mm..',
  '.g23332m....',
];

const ARM_PISTOL_UP: string[] = [
  '..cF.',
  '..mc.',
  '..mM.',
  '..mm.',
  '.344.',
  '.234.',
  '.gG3.',
  '..gG.',
];

const ARM_HEAVY_MG: string[] = [
  '.....mmGGmmmccFcc',
  'gG44mmGGMMmmMMccc',
  'gG453mmYYYmmmm...',
  '.g233.yYyyY.m....',
];

const ARM_MELEE: string[] = [
  '..........ccFF',
  '........ccFFc.',
  '......cmFFc...',
  'gG44.oOmc.....',
  'gG453oO.......',
  '.g2332........',
];

// Spiky 16-bit Metal Slug pixel muzzle flashes!
const MUZZLE_PISTOL_ROWS: string[] = [
  '....R...',
  '..RRYR..',
  '.RYWWZR.',
  'RYWWWWZR',
  '.RYWWZR.',
  '..RRYR..',
  '....R...',
];

const MUZZLE_HEAVY_ROWS: string[] = [
  '......R....',
  '...R..RR...',
  '..RRYRRYR..',
  '.RYWWZZYYR.',
  'RYWWWWWWZZR',
  '.RYWWZZYYR.',
  '..RRYRRYR..',
  '...R..RR...',
  '......R....',
];

// Sweeping Dead Cells curved pixel crescent slash!
const SLASH_PAL: Palette = {
  c: '#0284C7',
  C: '#38BDF8',
  W: '#F0F9FF',
  Y: '#FDE047',
};

const SLASH_ARC_0: string[] = [
  '......ccCCWW....',
  '....ccCCWWWWY...',
  '...cCCWWWWWWYY..',
  '..cCWWWWccWWYY..',
  '..cCWWc....WWY..',
  '...cCc.....WWY..',
  '...........WWY..',
  '..........CWWY..',
  '.........CCWW...',
  '........cCWW....',
  '.......cCWW.....',
  '.....ccCWW......',
  '...ccCCW........',
  '..cCC...........',
];

const SLASH_ARC_1: string[] = [
  '....ccCCWWY.....',
  '..ccCCWWWWYY....',
  '.cCCWWWWWWYYY...',
  'cCWWWWc..WWYYY..',
  'cCWWc.....WWYY..',
  '.cc.......WWYY..',
  '..........WWYY..',
  '.........CWWYY..',
  '........CCWWY...',
  '.......cCWWY....',
  '.....ccCWW......',
  '...ccCCWW.......',
  '.ccCCW..........',
  'cCC.............',
];

// ============================================================================
// FANATIC ZOMBIES — Blood-Stained Green & Yellow Shirts + Finger-Gun (👉)!
// ============================================================================

const ZOMBIE_HEAD: string[] = [
  '...hHHhh...',
  '..hH343Hh..',
  '.h2345432h.',
  '.123eE3432.',
  '.12333dr32.',
  '..1232FdF..',
  '...122d2...',
];

const ZOMBIE_HEAD_BANDANA: string[] = [
  '...hHHhh...',
  '..hH343Hh..',
  '.xXXXXXXxx.',
  '.123eE3432.',
  '.12333dr32.',
  '..1232FdF..',
  '...122d2...',
];

// Hunched Green-and-Yellow shirt VISIBLY SPLATTERED WITH CRIMSON BLOODSTAINS (d, r, R)!
const ZOMBIE_TORSO_BLOODY: string[] = [
  '..tttTTttt..',
  '.tTJKdRKJTt.',
  '.tTJrRGrKJT.',
  '.ttJdrRGGJt.',
  '..jJJKdRKJ..',
  '..jdrJ2dJJ..',
  '..jRdJrRJj..',
  '..d.jJ.r.j..',
  '...sSSSSB...',
  '..sSSSTSSB..',
  '..ssSS.SSs..',
];

const ZOMBIE_LEGS_0: string[] = [
  '...123...234...',
  '..123....234...',
  '..12.....23....',
  '.12......23....',
  '.kkww...kkFF...',
  '.kkkk...kkkk...',
];

const ZOMBIE_LEGS_1: string[] = [
  '....123.234....',
  '...123..234....',
  '...12....23....',
  '...12....23....',
  '..kkww..kkFF...',
  '..kkkk..kkkk...',
];

const ZOMBIE_LEGS_2: string[] = [
  '....234.123....',
  '...234...123...',
  '..23......12...',
  '..23......12...',
  '.kkFF....kkww..',
  '.kkkk....kkkk..',
];

const ZOMBIE_LEGS_3: string[] = [
  '...234...123...',
  '...234...123...',
  '....23...12....',
  '....23...12....',
  '...kkFF.kkww...',
  '...kkkk.kkkk...',
];

// Finger-Gun Arm with bloodstained sleeve cuff!
const FINGER_GUN_ARM_AIM: string[] = [
  '..........45....',
  '..........34....',
  '.........345....',
  '.tTr44333445555.',
  'tTd2345443444445',
  '.11233322343222.',
  '........23432...',
  '........12321...',
  '.........122....',
];

const FINGER_GUN_ARM_FIRE: string[] = [
  '...........4555.',
  '.........4544445',
  '........3443222.',
  '..tTr433432.....',
  '.tTd2345322.....',
  '..12332.........',
];

const FINGER_GUN_ARM_SHAMBLE: string[] = [
  '........45...',
  '.......34....',
  '.tTr4334555..',
  'tTd234534445.',
  '.1233223432..',
  '.......1232..',
];

const ZOMBIE_KO_ROWS: string[] = [
  '......hHHh........',
  '.....h3432h...45..',
  '....12eE342..3455.',
  '...tTTdR22..34444.',
  '..jJdrRGGJj2332...',
  '..jRdJKQKKJj12....',
  '.sSSSTSSBs........',
  '123..234..........',
  'kkw..kkF..........',
];

// ============================================================================
// FINAL BOSS — PREFEITO OLSOB ORAN (Dictator Suit + Sash + Secret TakTak Dance!)
// ============================================================================

const OLSOB_HEAD_ANGRY: string[] = [
  '...hHHHHiii....',
  '..hHHiHHHHHh...',
  '.hH34455432h...',
  '.123e333e321...',
  '.12344444321...',
  '..123kFk321....',
  '..122333221....',
  '...1122211.....',
];

const OLSOB_HEAD_TAKTAK_WINK: string[] = [
  '...hHHHHiii....',
  '..hHHiHHHHHh...',
  '.hH34455432h...',
  '.123e333kk21...', // Goofy wink while recording TakTak!
  '.12344444321...',
  '..123FFFF32....', // Big cheesy influencer grin!
  '..122333221....',
  '...1122211.....',
];

// Dictator Navy Suit + White Shirt + Red Tie + Green-and-Yellow Mayoral Sash!
const OLSOB_TORSO: string[] = [
  '...uuuFFRFFuuu....',
  '..uUUVGFRFFVUUu...',
  '.uUUVGGYFFRVUUUu..',
  '.uUUVVGYZFRVUUUu..',
  '.uUUVVVGYZRVUUUu..',
  '.uUUVVVVGYZVUUUu..',
  '.uUUVVVVVGYZUUUu..',
  '..uUUVVVVVGYUUu...',
  '..uuUUVVVVVGUuu...',
  '...uuUUUUUUUuu....',
  '...uuUUUUUUUuu....',
  '..uuUUU..UUUuu....',
  '..uuUUU..UUUuu....',
];

const OLSOB_LEGS_0: string[] = [
  '...uuUU....UUuu...',
  '..uuUU.....UUuu...',
  '..uUU......UUu....',
  '..uUU......UUu....',
  '.uUU.......UUu....',
  '.kkkkk....kkkkk...',
  '.kwwwk....kwwwk...',
];

const OLSOB_LEGS_1: string[] = [
  '....uuUU..UUuu....',
  '...uuUU...UUuu....',
  '...uUU.....UUu....',
  '...uUU.....UUu....',
  '..uUU......UUu....',
  '..kkkkk...kkkkk...',
  '..kwwwk...kwwwk...',
];

const OLSOB_FINGER_CANNON_AIM: string[] = [
  '.............455..',
  '............3455..',
  '...........3445...',
  '.uUUFF443334455555',
  'uUUVFF455443444445',
  'uUU123444333443322',
  '..1123332234432...',
  '.........234321...',
  '.........12321....',
];

const OLSOB_FINGER_CANNON_FIRE: string[] = [
  '.............45555',
  '...........4544445',
  '..........34433222',
  '.uUUFF43334432....',
  'uUUVFF45533221....',
  '..1234432.........',
];

// Hilarious Secret TakTak Viral Dance Arm Poses!
const OLSOB_DANCE_ARMS_0: string[] = [
  '45..................45',
  '345................345',
  '.uU3..............3Uu.',
  '..uUV............VUu..',
  '...uUV..........VUu...',
];

const OLSOB_DANCE_ARMS_1: string[] = [
  '.......45....45.......',
  '......345....345......',
  '....uUV........VUu....',
  '..uUV............VUu..',
  '45..................45',
];

const OLSOB_DANCE_LEGS_0: string[] = [
  '..uuUU......UUuu..',
  '.uuUU........UUuu.',
  '..uUU.......UUu...',
  '...uUU.....UUu....',
  '..kkkkk...kkkkk...',
  '..kwwwk...kwwwk...',
];

const OLSOB_DANCE_LEGS_1: string[] = [
  '....uuUU..UUuu....',
  '.....uuUU.UUuu....',
  '....uUU....UUu....',
  '...uUU......UUu...',
  '..kkkkk....kkkkk..',
  '..kwwwk....kwwwk..',
];

// Glowing TakTak Studio Ring-Light + Smartphone Tripod Prop!
const RINGLIGHT_PAL: Palette = {
  k: '#130D1B',
  m: '#334155',
  M: '#64748B',
  c: '#CBD5E1',
  W: '#FFFFFF',
  C: '#22D3EE', // TakTak cyan glow
  P: '#EC4899', // TakTak magenta glow
  R: '#EF4444', // LIVE recording dot
  b: '#0F172A',
};

const RINGLIGHT_ROWS: string[] = [
  '.....CCWWPP.....',
  '...CCWWWWWWPP...',
  '..CWWkkbbkkWWP..',
  '.CWWk..bb..kWWP.',
  '.CWWk.bRRb.kWWP.',
  '.CWWk.bbbb.kWWP.',
  '.CWWk..bb..kWWP.',
  '..CWWkkmmkkWWP..',
  '...CCWWmmWWPP...',
  '.....CCmmPP.....',
  '.......mm.......',
  '.......mM.......',
  '.......mm.......',
  '.......mM.......',
  '.......mm.......',
  '......mmmm......',
  '.....mm..mm.....',
  '....mm.mm.mm....',
  '...mm..mm..mm...',
  '..mm...mm...mm..',
  '.mm....mm....mm.',
];

// ============================================================================
// PROPS, PICKUPS & RIO / CITY PLATFORM TILES
// ============================================================================

const PROP_PAL: Palette = {
  k: '#130D1B',
  a: '#5A3214',
  A: '#8B5424',
  b: '#B97A3E',
  B: '#DF9F59',
  y: '#A16207',
  Y: '#EAB308',
  Z: '#FDE047',
  W: '#FEF9C3',
  r: '#7F1D1D',
  R: '#DC2626',
  q: '#EF4444',
  Q: '#FCA5A5',
  m: '#334155',
  M: '#64748B',
  c: '#CBD5E1',
  F: '#F8FAFC',
  g: '#0F512A',
  G: '#16A34A',
  L: '#4ADE80',
  p: '#3B0764',
  P: '#6B21A8',
  v: '#9333EA',
  V: '#C084FC',
  u: '#0369A1',
  U: '#0EA5E9',
  x: '#38BDF8',
  X: '#E0F2FE',
};

const CRATE_HEAVY_ROWS: string[] = [
  'BBBBBBBBBBBBBBBBBBBB',
  'BbbbbbbbbbbbbbbbbbbA',
  'BbaaaaaaaaaaaaaaaabA',
  'BbaBbbbbbbbbbbbbAabA',
  'BbaBbaAAbbbbAAabAabA',
  'BbaBbAaAAbbAAaAbAabA',
  'BbaBbbAaZbbZaAbBAabA',
  'BbaBbbbAZbbZAbbBAabA',
  'BbaBbbbAZZZZAbbBAabA',
  'BbaBbbbAZbbZAbbBAabA',
  'BbaBbbAaZbbZaAbBAabA',
  'BbaBbAaAAbbAAaAbAabA',
  'BbaBbaAAbbbbAAabAabA',
  'BbaBbbbbbbbbbbbbAabA',
  'BbaaaaaaaaaaaaaaaabA',
  'BbbbbbbbbbbbbbbbbbbA',
  'AAAAAAAAAAAAAAAAAAAA',
];

const CRATE_MED_ROWS: string[] = [
  'BBBBBBBBBBBBBBBBBBBB',
  'BbbbbbbbbbbbbbbbbbbA',
  'BbaaaaaaaaaaaaaaaabA',
  'BbaBbbbbbbbbbbbbAabA',
  'BbaBbaAAbbbbAAabAabA',
  'BbaBbAaAAbbAAaAbAabA',
  'BbaBbbAaLbbLaAbBAabA',
  'BbaBbbbALLLLAbbBAabA',
  'BbaBbbbALLLLAbbBAabA',
  'BbaBbbAaLbbLaAbBAabA',
  'BbaBbAaAAbbAAaAbAabA',
  'BbaBbaAAbbbbAAabAabA',
  'BbaBbbbbbbbbbbbbAabA',
  'BbaaaaaaaaaaaaaaaabA',
  'BbbbbbbbbbbbbbbbbbbA',
  'AAAAAAAAAAAAAAAAAAAA',
];

const BARREL_ROWS: string[] = [
  '..mmMMMcccMMMmm..',
  '.mMMccccccccMMMm.',
  '.rRRqqQQqRRRRRRr.',
  'rRRRqqQQqRRRRRRRr',
  'rRRRqqQqRRRRRRRRr',
  'mMMMcMMMMMMMcMMMm',
  'rRRRqqQqRRRRRRRRr',
  'rRRRqqQqRRRRRRRRr',
  'yYYYZZWWZZYYYYYYy',
  'yYYYZZkkZZYYYYYYy',
  'yYYYZkkkkZYYYYYYy',
  'yYYYkkkkkkYYYYYYy',
  'yYYYZZWWZZYYYYYYy',
  'rRRRqqQqRRRRRRRRr',
  'rRRRqqQqRRRRRRRRr',
  'mMMMcMMMMMMMcMMMm',
  'rRRRqqQqRRRRRRRRr',
  'rRRRqqQqRRRRRRRRr',
  'rRRRqqQqRRRRRRRRr',
  '.rRRRRRRRRRRRRRr.',
  '..mmmmmmmmmmmmm..',
];

const PICKUP_ACAI_ROWS: string[] = [
  '....pPvVp...',
  '..pPVvZPVpp.',
  '.pPVZPvPVZpp',
  '.pPPvPPvPPpp',
  'FFccccccFFFF',
  '.FccccccccF.',
  '..FccccccF..',
  '...cccccc...',
];

const PICKUP_HEAVY_ROWS: string[] = [
  '.YYYYZZZZYYYY.',
  'YYGGGGGGGGGGYY',
  'YGGgGGGGGGgGGY',
  'YGGWWGGGGWWGGY',
  'YGGWWGGGGWWGGY',
  'YGGWWWWWWWWGGY',
  'YGGWWGGGGWWGGY',
  'YGGWWGGGGWWGGY',
  'YGGgGGGGGGgGGY',
  'YYGGGGGGGGGGYY',
  '.yyyyYYYYyyyy.',
];

const PICKUP_GRENADE_ROWS: string[] = [
  '....mmF...',
  '...mMMm...',
  '....mm....',
  '..gGLLGg..',
  '.gGLggLGg.',
  '.gGgGGgGg.',
  '.gGLggLGg.',
  '..gGGGGg..',
  '...gggg...',
];

const PICKUP_CELL_ROWS: string[] = [
  '...uUxUu...',
  '..uUxXXxu..',
  '.uUxXFFXxu.',
  '.uUxXFFXxu.',
  '..uUxXXxu..',
  '...uUxxu...',
  '....uuu....',
];

// ============================================================================
// TILE BAKERS (Copacabana, Awning, Brick, Lapa, Pier, Viaduct, Palace Marble!)
// ============================================================================

function bakeCalcadaoTile(): SimpleTile {
  const w = 32;
  const h = 54;
  const [canvas, ctx] = makeCanvas(w, h);

  ctx.fillStyle = '#130D1B';
  ctx.fillRect(0, 0, w, 1);
  ctx.fillStyle = '#FFFDF5';
  ctx.fillRect(0, 1, w, 2);
  ctx.fillStyle = '#E6DEC9';
  ctx.fillRect(0, 3, w, 2);

  for (let y = 5; y < 25; y++) {
    for (let x = 0; x < w; x++) {
      const waveCenter = 15 + Math.sin((x / w) * Math.PI * 2) * 5.2;
      const dist = Math.abs(y - waveCenter);
      const isBlackWave = dist < 3.1;
      const cobbleHash = (x * 7 + y * 13) % 5;

      if (isBlackWave) {
        ctx.fillStyle = cobbleHash === 0 ? '#2E2B3B' : cobbleHash === 1 ? '#1E1B29' : '#14111D';
      } else {
        ctx.fillStyle = cobbleHash === 0 ? '#F9F5EB' : cobbleHash === 1 ? '#EDE5D2' : '#DFD5BE';
      }
      ctx.fillRect(x, y, 1, 1);
    }
  }

  ctx.fillStyle = '#130D1B';
  ctx.fillRect(0, 25, w, 1);
  ctx.fillStyle = '#B8AE99';
  ctx.fillRect(0, 26, w, 3);
  ctx.fillStyle = '#7D7466';
  ctx.fillRect(0, 29, w, 2);
  ctx.fillStyle = '#130D1B';
  ctx.fillRect(0, 31, w, 1);

  for (let y = 32; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const n = (x * 11 + y * 17) % 11;
      ctx.fillStyle = y < 35 ? '#1B1D29' : n === 0 ? '#34384A' : n === 4 ? '#222533' : '#282C3B';
      ctx.fillRect(x, y, 1, 1);
    }
  }
  ctx.fillStyle = '#CA8A04';
  ctx.fillRect(4, 41, 14, 2);
  ctx.fillStyle = '#FACC15';
  ctx.fillRect(5, 41, 12, 1);

  return { w, h, canvas };
}

function bakeAwningTile(): SimpleTile {
  const w = 16;
  const h = 13;
  const [canvas, ctx] = makeCanvas(w, h);

  for (let x = 0; x < w; x++) {
    const isGreen = x < 8;
    const localX = x % 8;
    const scallopDrop = localX === 0 || localX === 7 ? 9 : localX === 1 || localX === 6 ? 11 : 12;

    for (let y = 0; y < scallopDrop; y++) {
      let col: string;
      if (y === 0 || y === scallopDrop - 1 || localX === 0) {
        col = '#130D1B';
      } else if (isGreen) {
        col = y === 1 ? '#4ADE80' : y < 5 ? '#16A34A' : y < 9 ? '#15803D' : '#0E5A2B';
      } else {
        col = y === 1 ? '#FEF9C3' : y < 5 ? '#FDE047' : y < 9 ? '#EAB308' : '#B47B09';
      }
      ctx.fillStyle = col;
      ctx.fillRect(x, y, 1, 1);
    }
  }
  return { w, h, canvas };
}

function bakeBrickTile(): SimpleTile {
  const w = 16;
  const h = 12;
  const [canvas, ctx] = makeCanvas(w, h);

  ctx.fillStyle = '#130D1B';
  ctx.fillRect(0, 0, w, 1);
  ctx.fillStyle = '#F3E8D6';
  ctx.fillRect(0, 1, w, 2);
  ctx.fillStyle = '#C9B79C';
  ctx.fillRect(0, 3, w, 1);
  ctx.fillStyle = '#130D1B';
  ctx.fillRect(0, 4, w, 1);

  for (let row = 0; row < 2; row++) {
    const y0 = 5 + row * 3;
    const offset = row * 4;
    for (let x = 0; x < w; x++) {
      const mortar = (x + offset) % 8 === 0;
      ctx.fillStyle = mortar ? '#57281B' : '#C95B34';
      ctx.fillRect(x, y0, 1, 1);
      ctx.fillStyle = mortar ? '#57281B' : '#A64626';
      ctx.fillRect(x, y0 + 1, 1, 1);
      ctx.fillStyle = '#57281B';
      ctx.fillRect(x, y0 + 2, 1, 1);
    }
  }
  ctx.fillStyle = '#130D1B';
  ctx.fillRect(0, 11, w, 1);
  return { w, h, canvas };
}

function bakeLapaTile(): SimpleTile {
  const w = 16;
  const h = 12;
  const [canvas, ctx] = makeCanvas(w, h);

  ctx.fillStyle = '#130D1B';
  ctx.fillRect(0, 0, w, 1);
  ctx.fillStyle = '#FFF9EC';
  ctx.fillRect(0, 1, w, 2);
  ctx.fillStyle = '#EAE0CC';
  ctx.fillRect(0, 3, w, 4);
  ctx.fillStyle = '#C7BAA0';
  ctx.fillRect(0, 7, w, 3);
  ctx.fillStyle = '#8F826A';
  ctx.fillRect(0, 10, w, 1);
  ctx.fillStyle = '#130D1B';
  ctx.fillRect(0, 11, w, 1);

  ctx.fillStyle = '#A89B82';
  ctx.fillRect(7, 3, 1, 7);
  ctx.fillRect(15, 3, 1, 7);
  ctx.fillStyle = '#4D7C0F';
  ctx.fillRect(2, 2, 2, 1);
  return { w, h, canvas };
}

function bakePierTile(): SimpleTile {
  const w = 16;
  const h = 11;
  const [canvas, ctx] = makeCanvas(w, h);

  ctx.fillStyle = '#130D1B';
  ctx.fillRect(0, 0, w, 1);
  ctx.fillStyle = '#C78E59';
  ctx.fillRect(0, 1, w, 2);
  ctx.fillStyle = '#9A6337';
  ctx.fillRect(0, 3, w, 3);
  ctx.fillStyle = '#6B4020';
  ctx.fillRect(0, 6, w, 4);
  ctx.fillStyle = '#130D1B';
  ctx.fillRect(0, 10, w, 1);

  ctx.fillStyle = '#3B200E';
  ctx.fillRect(7, 1, 1, 9);
  ctx.fillRect(15, 1, 1, 9);
  ctx.fillStyle = '#CBD5E1';
  ctx.fillRect(2, 2, 1, 1);
  ctx.fillRect(10, 2, 1, 1);
  return { w, h, canvas };
}

function bakeViaductTile(): SimpleTile {
  const w = 16;
  const h = 12;
  const [canvas, ctx] = makeCanvas(w, h);

  ctx.fillStyle = '#130D1B';
  ctx.fillRect(0, 0, w, 1);
  ctx.fillStyle = '#94A3B8';
  ctx.fillRect(0, 1, w, 2);
  ctx.fillStyle = '#475569';
  ctx.fillRect(0, 3, w, 3);
  // Diagonal dictator hazard yellow/black stripe
  for (let x = 0; x < w; x++) {
    ctx.fillStyle = ((x >> 2) & 1) === 0 ? '#EAB308' : '#1E293B';
    ctx.fillRect(x, 6, 1, 2);
  }
  ctx.fillStyle = '#334155';
  ctx.fillRect(0, 8, w, 3);
  ctx.fillStyle = '#130D1B';
  ctx.fillRect(0, 11, w, 1);
  return { w, h, canvas };
}

function bakePalaceMarbleTile(): SimpleTile {
  const w = 16;
  const h = 12;
  const [canvas, ctx] = makeCanvas(w, h);

  ctx.fillStyle = '#130D1B';
  ctx.fillRect(0, 0, w, 1);
  // Crimson velvet palace runner on top
  ctx.fillStyle = '#DC2626';
  ctx.fillRect(0, 1, w, 2);
  // Gilded gold molding
  ctx.fillStyle = '#FACC15';
  ctx.fillRect(0, 3, w, 1);
  ctx.fillStyle = '#A16207';
  ctx.fillRect(0, 4, w, 1);
  // Cream fluted marble body
  ctx.fillStyle = '#F5EFE2';
  ctx.fillRect(0, 5, w, 4);
  ctx.fillStyle = '#CFC3AE';
  ctx.fillRect(0, 9, w, 2);
  ctx.fillStyle = '#9E927E';
  ctx.fillRect(4, 5, 1, 6);
  ctx.fillRect(12, 5, 1, 6);
  ctx.fillStyle = '#130D1B';
  ctx.fillRect(0, 11, w, 1);
  return { w, h, canvas };
}

// ============================================================================
// FULL ATLAS BUILDER (Cached Singleton)
// ============================================================================

export interface ZombieSpriteSet {
  walk: BakedSprite[];
  aim: BakedSprite;
  fire: BakedSprite;
  ko: BakedSprite;
  dance?: BakedSprite[];
}

export interface PixelSpriteAtlas {
  hero: {
    idle: BakedSprite[];
    run: BakedSprite[];
    jumpRise: BakedSprite;
    jumpApex: BakedSprite;
    jumpFall: BakedSprite;
    flip: BakedSprite[];
    melee: BakedSprite[];
    armPistol: BakedSprite;
    armPistolUp: BakedSprite;
    armHeavy: BakedSprite;
    armMelee: BakedSprite;
  };
  zombies: Record<'yellow' | 'blue' | 'torn_green', ZombieSpriteSet>;
  boss: ZombieSpriteSet;
  ringLight: BakedSprite;
  muzzlePistol: BakedSprite;
  muzzleHeavy: BakedSprite;
  slashArcs: BakedSprite[];
  crateHeavy: BakedSprite;
  crateMed: BakedSprite;
  barrel: BakedSprite;
  pickupAcai: BakedSprite;
  pickupHeavy: BakedSprite;
  pickupGrenade: BakedSprite;
  pickupCell: BakedSprite;
  tiles: {
    calcadao: SimpleTile;
    awning: SimpleTile;
    brick: SimpleTile;
    lapa: SimpleTile;
    pier: SimpleTile;
    viaduct: SimpleTile;
    palaceMarble: SimpleTile;
  };
}

let cachedAtlas: PixelSpriteAtlas | null = null;

function buildHeroFrame(
  headOx: number,
  headOy: number,
  torso: string[],
  torsoOx: number,
  torsoOy: number,
  legs: string[],
  legsOx: number,
  legsOy: number,
  showMachete = true
): BakedSprite {
  const layers: GridLayer[] = [];
  if (showMachete) {
    layers.push({ rows: HERO_BACK_MACHETE, ox: torsoOx - 4, oy: torsoOy - 3, palette: MARQUIN_PAL });
  }
  layers.push({ rows: legs, ox: legsOx, oy: legsOy, palette: MARQUIN_PAL });
  layers.push({ rows: torso, ox: torsoOx, oy: torsoOy, palette: MARQUIN_PAL });
  layers.push({ rows: MARQUIN_HEAD, ox: headOx, oy: headOy, palette: MARQUIN_PAL });
  return bakeSprite(30, 36, 15, 34, layers, true);
}

function buildZombieSet(variant: 'yellow' | 'blue' | 'torn_green'): ZombieSpriteSet {
  const pal = makeZombiePalette(variant);
  const head = variant === 'blue' ? ZOMBIE_HEAD_BANDANA : ZOMBIE_HEAD;
  const walkLegs = [ZOMBIE_LEGS_0, ZOMBIE_LEGS_1, ZOMBIE_LEGS_2, ZOMBIE_LEGS_3];
  const headBobs = [0, 1, 0, 1];

  const walk = walkLegs.map((legs, i) =>
    bakeSprite(
      36,
      34,
      15,
      32,
      [
        { rows: legs, ox: 7, oy: 26, palette: pal },
        { rows: ZOMBIE_TORSO_BLOODY, ox: 9, oy: 16 + headBobs[i], palette: pal },
        { rows: head, ox: 11, oy: 9 + headBobs[i], palette: pal },
        { rows: FINGER_GUN_ARM_SHAMBLE, ox: 15, oy: 16 + headBobs[i], palette: pal },
      ],
      true
    )
  );

  const aim = bakeSprite(
    36,
    34,
    15,
    32,
    [
      { rows: ZOMBIE_LEGS_2, ox: 7, oy: 26, palette: pal },
      { rows: ZOMBIE_TORSO_BLOODY, ox: 10, oy: 16, palette: pal },
      { rows: head, ox: 12, oy: 9, palette: pal },
      { rows: FINGER_GUN_ARM_AIM, ox: 15, oy: 14, palette: pal },
    ],
    true
  );

  const fire = bakeSprite(
    36,
    34,
    15,
    32,
    [
      { rows: ZOMBIE_LEGS_2, ox: 7, oy: 26, palette: pal },
      { rows: ZOMBIE_TORSO_BLOODY, ox: 9, oy: 16, palette: pal },
      { rows: head, ox: 10, oy: 9, palette: pal },
      { rows: FINGER_GUN_ARM_FIRE, ox: 15, oy: 13, palette: pal },
    ],
    true
  );

  const ko = bakeSprite(
    30,
    24,
    15,
    16,
    [{ rows: ZOMBIE_KO_ROWS, ox: 6, oy: 7, palette: pal }],
    true
  );

  return { walk, aim, fire, ko };
}

function buildOlsobBossSet(): ZombieSpriteSet {
  const pal = OLSOB_PAL;

  const walk0 = bakeSprite(
    50,
    46,
    22,
    44,
    [
      { rows: OLSOB_LEGS_0, ox: 12, oy: 37, palette: pal },
      { rows: OLSOB_TORSO, ox: 12, oy: 24, palette: pal },
      { rows: OLSOB_HEAD_ANGRY, ox: 15, oy: 16, palette: pal },
      { rows: OLSOB_FINGER_CANNON_AIM, ox: 25, oy: 23, palette: pal },
    ],
    true
  );

  const walk1 = bakeSprite(
    50,
    46,
    22,
    44,
    [
      { rows: OLSOB_LEGS_1, ox: 12, oy: 37, palette: pal },
      { rows: OLSOB_TORSO, ox: 12, oy: 25, palette: pal },
      { rows: OLSOB_HEAD_ANGRY, ox: 15, oy: 17, palette: pal },
      { rows: OLSOB_FINGER_CANNON_AIM, ox: 25, oy: 24, palette: pal },
    ],
    true
  );

  const aim = bakeSprite(
    50,
    46,
    22,
    44,
    [
      { rows: OLSOB_LEGS_0, ox: 12, oy: 37, palette: pal },
      { rows: OLSOB_TORSO, ox: 13, oy: 24, palette: pal },
      { rows: OLSOB_HEAD_ANGRY, ox: 17, oy: 16, palette: pal },
      { rows: OLSOB_FINGER_CANNON_AIM, ox: 27, oy: 22, palette: pal },
    ],
    true
  );

  const fire = bakeSprite(
    50,
    46,
    22,
    44,
    [
      { rows: OLSOB_LEGS_0, ox: 12, oy: 37, palette: pal },
      { rows: OLSOB_TORSO, ox: 11, oy: 24, palette: pal },
      { rows: OLSOB_HEAD_ANGRY, ox: 14, oy: 16, palette: pal },
      { rows: OLSOB_FINGER_CANNON_FIRE, ox: 26, oy: 20, palette: pal },
    ],
    true
  );

  // Hilarious Secret TakTak Dance frames!
  const dance0 = bakeSprite(
    50,
    46,
    22,
    44,
    [
      { rows: OLSOB_DANCE_LEGS_0, ox: 12, oy: 37, palette: pal },
      { rows: OLSOB_TORSO, ox: 13, oy: 24, palette: pal },
      { rows: OLSOB_DANCE_ARMS_0, ox: 10, oy: 19, palette: pal },
      { rows: OLSOB_HEAD_TAKTAK_WINK, ox: 16, oy: 15, palette: pal },
    ],
    true
  );

  const dance1 = bakeSprite(
    50,
    46,
    22,
    44,
    [
      { rows: OLSOB_DANCE_LEGS_1, ox: 12, oy: 37, palette: pal },
      { rows: OLSOB_TORSO, ox: 11, oy: 25, palette: pal },
      { rows: OLSOB_DANCE_ARMS_1, ox: 10, oy: 20, palette: pal },
      { rows: OLSOB_HEAD_TAKTAK_WINK, ox: 14, oy: 16, palette: pal },
    ],
    true
  );

  const ko = bakeSprite(
    30,
    24,
    15,
    16,
    [{ rows: ZOMBIE_KO_ROWS, ox: 6, oy: 7, palette: makeZombiePalette('yellow') }],
    true
  );

  return { walk: [walk0, walk1, walk0, walk1], aim, fire, ko, dance: [dance0, dance1] };
}

export function getPixelAtlas(): PixelSpriteAtlas {
  if (cachedAtlas) return cachedAtlas;

  const heroIdle0 = buildHeroFrame(9, 7, MARQUIN_TORSO_UPRIGHT, 9, 16, HERO_LEGS_IDLE_0, 7, 26);
  const heroIdle1 = buildHeroFrame(9, 8, MARQUIN_TORSO_UPRIGHT, 9, 17, HERO_LEGS_IDLE_1, 7, 27);

  const runLegs = [
    HERO_LEGS_RUN_0,
    HERO_LEGS_RUN_1,
    HERO_LEGS_RUN_2,
    HERO_LEGS_RUN_3,
    HERO_LEGS_RUN_4,
    HERO_LEGS_RUN_5,
  ];
  const runBobs = [0, 1, 1, 0, 1, 1];
  const heroRun = runLegs.map((legs, i) =>
    buildHeroFrame(
      10,
      7 + runBobs[i],
      MARQUIN_TORSO_LEAN,
      9,
      16 + runBobs[i],
      legs,
      7,
      26 + runBobs[i]
    )
  );

  const heroJumpRise = buildHeroFrame(10, 6, MARQUIN_TORSO_LEAN, 9, 15, HERO_LEGS_JUMP_RISE, 7, 25);
  const heroJumpApex = buildHeroFrame(
    10,
    7,
    MARQUIN_TORSO_UPRIGHT,
    9,
    16,
    HERO_LEGS_JUMP_APEX,
    7,
    26
  );
  const heroJumpFall = buildHeroFrame(
    9,
    7,
    MARQUIN_TORSO_UPRIGHT,
    9,
    16,
    HERO_LEGS_JUMP_FALL,
    7,
    26
  );

  const flipGrids = [HERO_FLIP_0, HERO_FLIP_1, HERO_FLIP_2, HERO_FLIP_3];
  const heroFlip = flipGrids.map((g) =>
    bakeSprite(22, 22, 11, 20, [{ rows: g, ox: 3, oy: 6, palette: MARQUIN_PAL }], true)
  );

  const heroMelee0 = buildHeroFrame(
    11,
    7,
    MARQUIN_TORSO_LEAN,
    10,
    16,
    HERO_LEGS_RUN_0,
    7,
    26,
    false
  );
  const heroMelee1 = buildHeroFrame(
    12,
    8,
    MARQUIN_TORSO_LEAN,
    11,
    17,
    HERO_LEGS_RUN_3,
    7,
    26,
    false
  );

  const armPistol = bakeSprite(
    18,
    10,
    3,
    5,
    [{ rows: ARM_PISTOL, ox: 3, oy: 3, palette: MARQUIN_PAL }],
    true
  );
  const armPistolUp = bakeSprite(
    11,
    14,
    5,
    11,
    [{ rows: ARM_PISTOL_UP, ox: 3, oy: 3, palette: MARQUIN_PAL }],
    true
  );
  const armHeavy = bakeSprite(
    23,
    10,
    3,
    5,
    [{ rows: ARM_HEAVY_MG, ox: 3, oy: 3, palette: MARQUIN_PAL }],
    true
  );
  const armMelee = bakeSprite(
    20,
    12,
    3,
    8,
    [{ rows: ARM_MELEE, ox: 3, oy: 3, palette: MARQUIN_PAL }],
    true
  );

  const muzzlePistol = bakeSprite(
    10,
    9,
    1,
    4,
    [{ rows: MUZZLE_PISTOL_ROWS, ox: 1, oy: 1, palette: MARQUIN_PAL }],
    false
  );
  const muzzleHeavy = bakeSprite(
    13,
    11,
    1,
    5,
    [{ rows: MUZZLE_HEAVY_ROWS, ox: 1, oy: 1, palette: MARQUIN_PAL }],
    false
  );

  const slashArcs = [SLASH_ARC_0, SLASH_ARC_1].map((rows) =>
    bakeSprite(18, 16, 2, 8, [{ rows, ox: 1, oy: 1, palette: SLASH_PAL }], false)
  );

  const ringLight = bakeSprite(
    20,
    24,
    10,
    23,
    [{ rows: RINGLIGHT_ROWS, ox: 2, oy: 2, palette: RINGLIGHT_PAL }],
    true
  );

  const crateHeavy = bakeSprite(
    22,
    19,
    11,
    18,
    [{ rows: CRATE_HEAVY_ROWS, ox: 1, oy: 1, palette: PROP_PAL }],
    true
  );
  const crateMed = bakeSprite(
    22,
    18,
    11,
    17,
    [{ rows: CRATE_MED_ROWS, ox: 1, oy: 1, palette: PROP_PAL }],
    true
  );
  const barrel = bakeSprite(
    19,
    23,
    9,
    22,
    [{ rows: BARREL_ROWS, ox: 1, oy: 1, palette: PROP_PAL }],
    true
  );

  const pickupAcai = bakeSprite(
    14,
    10,
    7,
    6,
    [{ rows: PICKUP_ACAI_ROWS, ox: 1, oy: 1, palette: PROP_PAL }],
    true
  );
  const pickupHeavy = bakeSprite(
    16,
    13,
    8,
    7,
    [{ rows: PICKUP_HEAVY_ROWS, ox: 1, oy: 1, palette: PROP_PAL }],
    true
  );
  const pickupGrenade = bakeSprite(
    12,
    11,
    6,
    6,
    [{ rows: PICKUP_GRENADE_ROWS, ox: 1, oy: 1, palette: PROP_PAL }],
    true
  );
  const pickupCell = bakeSprite(
    13,
    9,
    6,
    5,
    [{ rows: PICKUP_CELL_ROWS, ox: 1, oy: 1, palette: PROP_PAL }],
    true
  );

  cachedAtlas = {
    hero: {
      idle: [heroIdle0, heroIdle1],
      run: heroRun,
      jumpRise: heroJumpRise,
      jumpApex: heroJumpApex,
      jumpFall: heroJumpFall,
      flip: heroFlip,
      melee: [heroMelee0, heroMelee1],
      armPistol,
      armPistolUp,
      armHeavy,
      armMelee,
    },
    zombies: {
      yellow: buildZombieSet('yellow'),
      blue: buildZombieSet('blue'),
      torn_green: buildZombieSet('torn_green'),
    },
    boss: buildOlsobBossSet(),
    ringLight,
    muzzlePistol,
    muzzleHeavy,
    slashArcs,
    crateHeavy,
    crateMed,
    barrel,
    pickupAcai,
    pickupHeavy,
    pickupGrenade,
    pickupCell,
    tiles: {
      calcadao: bakeCalcadaoTile(),
      awning: bakeAwningTile(),
      brick: bakeBrickTile(),
      lapa: bakeLapaTile(),
      pier: bakePierTile(),
      viaduct: bakeViaductTile(),
      palaceMarble: bakePalaceMarbleTile(),
    },
  };

  return cachedAtlas;
}

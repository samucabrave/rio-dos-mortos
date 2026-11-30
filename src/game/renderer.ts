import type { ParticlePool } from './particles';
import { getPixelAtlas, type BakedSprite, type SimpleTile } from './pixelSprites';
import type {
  BackdropKey,
  Checkpoint,
  Door,
  Enemy,
  LaserHazard,
  Pickup,
  Platform,
  Player,
  Projectile,
  Prop,
  PuzzleColor,
  PuzzleSwitch,
  WorldState,
} from './types';

const INK = '#130D1B';

const BACKDROP_URLS: Record<BackdropKey, string> = {
  morro: '/src/assets/images/rio_bg_morro_pixel_1795801488573.jpg',
  lapa: '/src/assets/images/rio_bg_lapa_pixel_1795801488529.jpg',
  sp_paulista: '/src/assets/images/sp_bg_paulista_pixel_1795918491295.jpg',
  mg_ouropreto: '/src/assets/images/mg_bg_ouropreto_pixel_1795921153460.jpg',
  ba_salvador: '/src/assets/images/ba_bg_salvador_pixel_1795921155614.jpg',
  ma_lencois: '/src/assets/images/ma_bg_lencois_pixel_1795918494221.jpg',
  ac_amazonia: '/src/assets/images/ac_bg_amazonia_pixel_1795918495472.jpg',
  df_brasilia: '/src/assets/images/df_bg_brasilia_pixel_1795921155585.jpg',
  palacio: '/src/assets/images/rio_bg_palacio_pixel_1795917601306.jpg',
};

interface PixelBackdrop {
  canvas: HTMLCanvasElement | null;
  loading: boolean;
  failed: boolean;
}

const backdrops: Record<BackdropKey, PixelBackdrop> = {
  morro: { canvas: null, loading: false, failed: false },
  lapa: { canvas: null, loading: false, failed: false },
  sp_paulista: { canvas: null, loading: false, failed: false },
  mg_ouropreto: { canvas: null, loading: false, failed: false },
  ba_salvador: { canvas: null, loading: false, failed: false },
  ma_lencois: { canvas: null, loading: false, failed: false },
  ac_amazonia: { canvas: null, loading: false, failed: false },
  df_brasilia: { canvas: null, loading: false, failed: false },
  palacio: { canvas: null, loading: false, failed: false },
};

function ensureBackdropLoaded(key: BackdropKey): HTMLCanvasElement | null {
  const entry = backdrops[key];
  if (entry.canvas) return entry.canvas;
  if (entry.loading || entry.failed || typeof Image === 'undefined') return null;

  entry.loading = true;
  const img = new Image();
  img.decoding = 'async';
  img.onload = () => {
    const targetW = 432;
    const targetH = Math.round((targetW * img.naturalHeight) / Math.max(1, img.naturalWidth));
    const off = document.createElement('canvas');
    off.width = targetW;
    off.height = targetH;
    const octx = off.getContext('2d');
    if (octx) {
      octx.imageSmoothingEnabled = false;
      octx.drawImage(img, 0, 0, targetW, targetH);
      entry.canvas = off;
    }
    entry.loading = false;
  };
  img.onerror = () => {
    entry.loading = false;
    entry.failed = true;
  };
  img.src = BACKDROP_URLS[key];
  return null;
}

function puzzlePalette(color: PuzzleColor): { main: string; hi: string; dark: string } {
  if (color === 'gold') return { main: '#FACC15', hi: '#FEF08A', dark: '#A16207' };
  if (color === 'cyan') return { main: '#22D3EE', hi: '#CFFAFE', dark: '#0E7490' };
  return { main: '#EC4899', hi: '#FBCFE8', dark: '#9D174D' };
}

function drawPixelLine(
  ctx: CanvasRenderingContext2D,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  color: string,
  thickness = 1
): void {
  let ix0 = Math.round(x0);
  let iy0 = Math.round(y0);
  const ix1 = Math.round(x1);
  const iy1 = Math.round(y1);

  const dx = Math.abs(ix1 - ix0);
  const dy = Math.abs(iy1 - iy0);
  const sx = ix0 < ix1 ? 1 : -1;
  const sy = iy0 < iy1 ? 1 : -1;
  let err = dx - dy;

  ctx.fillStyle = color;
  const half = Math.floor(thickness / 2);
  let guard = 0;

  while (guard++ < 260) {
    ctx.fillRect(ix0 - half, iy0 - half, thickness, thickness);
    if (ix0 === ix1 && iy0 === iy1) break;
    const e2 = err * 2;
    if (e2 > -dy) {
      err -= dy;
      ix0 += sx;
    }
    if (e2 < dx) {
      err += dx;
      iy0 += sy;
    }
  }
}

function blitSprite(
  ctx: CanvasRenderingContext2D,
  sprite: BakedSprite,
  footX: number,
  footY: number,
  facing: 1 | -1,
  flash = false
): void {
  const img =
    facing === 1
      ? flash
        ? sprite.rightFlash
        : sprite.right
      : flash
        ? sprite.leftFlash
        : sprite.left;
  const ax = facing === 1 ? sprite.ax : sprite.w - sprite.ax;
  const dx = Math.round(footX - ax);
  const dy = Math.round(footY - sprite.ay);
  ctx.drawImage(img, dx, dy);
}

function drawPixelDigit(
  ctx: CanvasRenderingContext2D,
  digit: number,
  x: number,
  y: number,
  color: string
): void {
  const patterns: Record<number, string[]> = {
    1: ['.#.', '##.', '.#.', '.#.', '###'],
    2: ['###', '..#', '###', '#..', '###'],
    3: ['###', '..#', '###', '..#', '###'],
  };
  const pat = patterns[digit] ?? patterns[1];
  ctx.fillStyle = color;
  for (let r = 0; r < pat.length; r++) {
    for (let c = 0; c < pat[r].length; c++) {
      if (pat[r][c] === '#') {
        ctx.fillRect(x + c, y + r, 1, 1);
      }
    }
  }
}

function drawSkyGradient(
  ctx: CanvasRenderingContext2D,
  cw: number,
  ch: number,
  stageId: WorldState['stageId']
): void {
  const bands =
    stageId === 'sp'
      ? ['#131033', '#1E1B4B', '#312E81', '#4C1D95', '#7E22CE', '#C2410C']
      : stageId === 'mg'
        ? ['#451A03', '#78350F', '#B45309', '#D97706', '#F59E0B', '#FDE68A']
        : stageId === 'ba'
          ? ['#0369A1', '#0284C7', '#0EA5E9', '#38BDF8', '#7DD3FC', '#FEF08A']
          : stageId === 'ma'
            ? ['#0C4A6E', '#0284C7', '#38BDF8', '#7DD3FC', '#BAE6FD', '#FEF3C7']
            : stageId === 'ac'
              ? ['#022C22', '#064E3B', '#065F46', '#047857', '#10B981', '#A7F3D0']
              : stageId === 'df'
                ? ['#0B0A1F', '#1E1B4B', '#451A2B', '#9A3412', '#EA580C', '#FACC15']
                : ['#14345C', '#1D4C7A', '#316C94', '#728B94', '#D48A4E', '#FCE09B'];

  const bandH = Math.ceil(ch / bands.length);
  for (let i = 0; i < bands.length; i++) {
    ctx.fillStyle = bands[i];
    ctx.fillRect(0, i * bandH, cw, bandH + 1);
  }
}

function drawStageBackdrop(
  ctx: CanvasRenderingContext2D,
  world: WorldState,
  cw: number,
  ch: number,
  camY: number,
  scale: number,
  groundPxY: number
): void {
  // Always paint upper sky gradient first so tall vertical climbs reveal rich sky & clouds!
  drawSkyGradient(ctx, cw, ch, world.stageId);

  const primary = ensureBackdropLoaded(world.backdropPrimary);
  const secondary =
    world.backdropSecondary !== world.backdropPrimary
      ? ensureBackdropLoaded(world.backdropSecondary)
      : null;

  const progress = Math.max(0, Math.min(1, world.cameraX / Math.max(1, world.worldWidth - 950)));
  // Vertical climb parallax: as Marquin climbs higher (camY < 0), horizon lowers gently!
  const climbParallaxY = Math.round(Math.max(0, -camY * scale * 0.34));

  const drawPanorama = (img: HTMLCanvasElement, alpha: number, baseShiftY: number, panRatio: number) => {
    if (alpha <= 0.01) return;
    const drawW = Math.max(cw, img.width);
    const drawH = Math.round((drawW * img.height) / img.width);
    const maxPan = Math.max(0, drawW - cw);
    const panX = Math.round(Math.max(0, Math.min(1, panRatio)) * maxPan);
    const floorRef = Math.min(ch + 80, Math.max(ch, groundPxY));
    const offsetY = Math.min(ch - 36, Math.max(floorRef + 4 - drawH, baseShiftY) + climbParallaxY);

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.imageSmoothingEnabled = false;
    if (drawW === img.width && drawH === img.height) {
      ctx.drawImage(img, -panX, offsetY);
    } else {
      ctx.drawImage(img, -panX, offsetY, drawW, drawH);
    }
    ctx.restore();
  };

  // Crossfade secondary backdrop cleanly in late zones (RJ Lapa or DF Gabinete do TakTak)
  const blendStart = world.stageId === 'df' ? 4050 : 1900;
  const secondaryBlend = secondary
    ? Math.max(0, Math.min(1, (world.cameraX - blendStart) / 480))
    : 0;

  if (primary && secondaryBlend < 1) {
    drawPanorama(primary, 1, -10, progress * 0.92);
  }
  if (secondary && secondaryBlend > 0) {
    drawPanorama(secondary, secondaryBlend, -18, progress);
  }

  // Soft pixel drifting clouds visible high up during vertical climbs!
  const t = world.time;
  if (climbParallaxY > 8) {
    ctx.fillStyle =
      world.stageId === 'df'
        ? 'rgba(251, 146, 60, 0.24)'
        : world.stageId === 'sp'
          ? 'rgba(148, 163, 184, 0.2)'
          : 'rgba(255, 248, 231, 0.25)';
    for (let i = 0; i < 6; i++) {
      const cx = Math.round((((i * 83 - t * (5 + (i % 3) * 2)) % (cw + 70)) + cw + 70) % (cw + 70)) - 50;
      const cy = Math.round(10 + (i % 3) * 18);
      ctx.fillRect(cx, cy, 34 + (i % 2) * 12, 4);
      ctx.fillRect(cx + 6, cy - 2, 18, 2);
    }
  }

  // State-specific 1px ambient weather!
  const weatherFloor = Math.min(ch, Math.max(40, groundPxY));
  if (world.weather === 'rain') {
    ctx.fillStyle = 'rgba(186, 230, 253, 0.38)';
    for (let i = 0; i < 30; i++) {
      const rx = Math.round((((i * 47 - t * 88) % cw) + cw) % cw);
      const ry = Math.round(((i * 31 + t * 175) % Math.max(1, weatherFloor - 4)));
      ctx.fillRect(rx, ry, 1, 3);
      ctx.fillRect(rx - 1, ry + 3, 1, 2);
    }
  } else if (world.weather === 'sand') {
    ctx.fillStyle = 'rgba(254, 243, 199, 0.55)';
    for (let i = 0; i < 22; i++) {
      const sx = Math.round((((i * 53 + t * 48) % cw) + cw) % cw);
      const sy = Math.round(((i * 23 + Math.sin(t * 2.5 + i) * 14) % Math.max(24, weatherFloor - 8)) + 8);
      ctx.fillRect(sx, sy, 2, 1);
    }
  } else if (world.weather === 'gold_dust') {
    // Minas Gerais sunlit golden colonial dust motes
    for (let i = 0; i < 18; i++) {
      const gx = Math.round((((i * 59 + t * 14 + Math.sin(t + i) * 12) % cw) + cw) % cw);
      const gy = Math.round(((i * 37 - t * 8) % Math.max(24, weatherFloor) + weatherFloor) % weatherFloor);
      ctx.fillStyle = i % 2 === 0 ? 'rgba(253, 224, 71, 0.65)' : 'rgba(254, 243, 199, 0.45)';
      ctx.fillRect(gx, gy, 1, 1);
    }
  } else if (world.weather === 'breeze') {
    // Bahia colorful Pelourinho breeze sparkles & sea birds
    ctx.fillStyle = '#0F172A';
    for (let i = 0; i < 3; i++) {
      const bx = Math.round(((i * 120 + t * 14) % (cw + 28)) - 14);
      const by = Math.round(18 + i * 16 + Math.sin(t * 2.6 + i) * 3);
      const up = Math.sin(t * 7 + i) > 0;
      ctx.fillRect(bx, by, 1, 1);
      ctx.fillRect(bx - 1, up ? by - 1 : by + 1, 1, 1);
      ctx.fillRect(bx + 1, up ? by - 1 : by + 1, 1, 1);
    }
    for (let i = 0; i < 14; i++) {
      const px = Math.round((((i * 67 + t * 34) % cw) + cw) % cw);
      const py = Math.round(((i * 29 + Math.sin(t * 3 + i) * 8) % Math.max(24, weatherFloor - 12)) + 6);
      ctx.fillStyle = i % 3 === 0 ? '#38BDF8' : i % 3 === 1 ? '#FACC15' : '#FFF8E7';
      ctx.fillRect(px, py, 2, 1);
    }
  } else if (world.weather === 'fireflies') {
    for (let i = 0; i < 16; i++) {
      const fx = Math.round((((i * 61 + Math.sin(t * 0.8 + i) * 24) % cw) + cw) % cw);
      const fy = Math.round(24 + ((i * 29) % Math.max(20, weatherFloor - 34)) + Math.cos(t * 1.9 + i) * 5);
      const bright = Math.sin(t * 5 + i * 2) > 0;
      ctx.fillStyle = bright ? '#BEF264' : '#4ADE80';
      ctx.fillRect(fx, fy, bright ? 2 : 1, bright ? 2 : 1);
    }
  } else if (world.weather === 'embers') {
    // Brasília dramatic crimson-gold dusk embers rising!
    for (let i = 0; i < 20; i++) {
      const ex = Math.round((((i * 53 + Math.sin(t * 1.4 + i) * 18) % cw) + cw) % cw);
      const ey = Math.round((((i * 37 - t * 24) % Math.max(24, ch)) + ch) % ch);
      ctx.fillStyle = i % 2 === 0 ? '#FACC15' : '#FB923C';
      ctx.fillRect(ex, ey, i % 3 === 0 ? 2 : 1, 1);
    }
  } else {
    // Rio frigatebirds
    ctx.fillStyle = '#1E1A2E';
    for (let i = 0; i < 4; i++) {
      const bx = Math.round(((i * 97 + t * (11 + (i % 2) * 4)) % (cw + 30)) - 15);
      const by = Math.round(22 + (i % 3) * 16 + Math.sin(t * 2.4 + i) * 3);
      const wingUp = Math.sin(t * 7.5 + i * 1.9) > 0;
      ctx.fillRect(bx, by, 1, 1);
      ctx.fillRect(bx - 1, wingUp ? by - 1 : by + 1, 1, 1);
      ctx.fillRect(bx + 1, wingUp ? by - 1 : by + 1, 1, 1);
      ctx.fillRect(bx - 2, wingUp ? by - 1 : by, 1, 1);
      ctx.fillRect(bx + 2, wingUp ? by - 1 : by, 1, 1);
    }
  }

  // Subtle dark grounding band right above floor when floor is on-screen
  if (groundPxY < ch + 30) {
    const depthBands = [
      { y: groundPxY - 44, h: 11, a: 0.08 },
      { y: groundPxY - 33, h: 11, a: 0.14 },
      { y: groundPxY - 22, h: 11, a: 0.21 },
      { y: groundPxY - 11, h: 11, a: 0.28 },
    ];
    for (const b of depthBands) {
      ctx.fillStyle = `rgba(18, 12, 26, ${b.a})`;
      ctx.fillRect(0, b.y, cw, b.h);
    }
  }
}

function drawTakTakStudioRig(
  ctx: CanvasRenderingContext2D,
  world: WorldState,
  camX: number,
  camY: number,
  scale: number,
  cw: number
): void {
  if (!world.hasBoss) return;
  const rigWorldX = 5495;
  const sx = Math.round((rigWorldX - camX) * scale);
  const sy = Math.round((world.groundY - camY) * scale);
  if (sx < -40 || sx > cw + 40) return;

  const boss = world.enemies.find((e) => e.type === 'tank_boss' && e.state !== 'ko');
  const isDancing = boss?.state === 'taktak_dance';

  if (isDancing) {
    const pulse = 0.22 + 0.12 * Math.sin(world.time * 12);
    ctx.fillStyle = `rgba(236, 72, 153, ${pulse.toFixed(3)})`;
    ctx.fillRect(sx - 68, sy - 42, 62, 42);
    ctx.fillStyle = `rgba(34, 211, 238, ${(pulse * 0.85).toFixed(3)})`;
    ctx.fillRect(sx - 56, sy - 34, 48, 34);
  }

  const atlas = getPixelAtlas();
  blitSprite(ctx, atlas.ringLight, sx, sy, 1, false);

  if (Math.floor(world.time * 3.5) % 2 === 0 || isDancing) {
    ctx.fillStyle = INK;
    ctx.fillRect(sx - 9, sy - 30, 18, 7);
    ctx.fillStyle = '#DC2626';
    ctx.fillRect(sx - 8, sy - 29, 3, 5);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(sx - 4, sy - 28, 1, 3);
    ctx.fillRect(sx - 2, sy - 28, 2, 1);
    ctx.fillRect(sx - 2, sy - 26, 2, 1);
    ctx.fillRect(sx + 1, sy - 28, 2, 3);
    ctx.fillRect(sx + 4, sy - 28, 3, 1);
    ctx.fillRect(sx + 5, sy - 27, 1, 2);
  }
}

function drawDoors(
  ctx: CanvasRenderingContext2D,
  doors: Door[],
  camX: number,
  camY: number,
  scale: number,
  cw: number,
  time: number
): void {
  for (const door of doors) {
    const sx = Math.round((door.x - camX) * scale);
    const sw = Math.max(10, Math.round(door.w * scale));
    if (sx + sw < -24 || sx > cw + 24) continue;

    const topY = Math.round((door.y - camY) * scale);
    const fullH = Math.round(door.h * scale);
    const visibleH = Math.max(0, Math.round(fullH * (1 - door.openProgress)));
    const pal = puzzlePalette(door.color);

    // Top armored emitter header frame (always visible)
    ctx.fillStyle = INK;
    ctx.fillRect(sx - 3, topY - 6, sw + 6, 9);
    ctx.fillStyle = '#334155';
    ctx.fillRect(sx - 2, topY - 5, sw + 4, 7);
    ctx.fillStyle = door.open ? '#4ADE80' : pal.main;
    ctx.fillRect(sx + 2, topY - 3, sw - 4, 3);

    if (visibleH <= 2) continue;

    // Heavy armored blast shutter
    ctx.fillStyle = INK;
    ctx.fillRect(sx - 1, topY + 2, sw + 2, visibleH);
    ctx.fillStyle = '#1E293B';
    ctx.fillRect(sx, topY + 3, sw, visibleH - 2);
    ctx.fillStyle = '#334155';
    ctx.fillRect(sx + 1, topY + 3, 2, visibleH - 2);
    ctx.fillStyle = '#0F172A';
    ctx.fillRect(sx + sw - 2, topY + 3, 2, visibleH - 2);

    // Hazard ribs & glowing energy seal stripe
    const blink = Math.sin(time * 6) > 0;
    for (let ry = topY + 8; ry < topY + visibleH - 6; ry += 10) {
      ctx.fillStyle = '#0F172A';
      ctx.fillRect(sx + 1, ry, sw - 2, 2);
      ctx.fillStyle = blink ? pal.main : pal.dark;
      ctx.fillRect(sx + Math.floor(sw / 2) - 1, ry + 3, 2, 4);
    }

    // Center padlock / key / code emblem near lower eye-level on the blast shutter
    if (visibleH >= 32) {
      const bottomY = topY + visibleH;
      const cy = bottomY - 26;
      const cx = sx + Math.floor(sw / 2);
      ctx.fillStyle = INK;
      ctx.fillRect(cx - 5, cy - 6, 10, 12);
      ctx.fillStyle = pal.main;
      ctx.fillRect(cx - 4, cy - 5, 8, 10);
      ctx.fillStyle = INK;
      ctx.fillRect(cx - 1, cy - 1, 2, 4);
      ctx.fillStyle = pal.hi;
      ctx.fillRect(cx - 3, cy - 4, 6, 2);
    }
  }
}

function drawSwitches(
  ctx: CanvasRenderingContext2D,
  switches: PuzzleSwitch[],
  camX: number,
  camY: number,
  scale: number,
  cw: number,
  time: number
): void {
  for (const sw of switches) {
    const sx = Math.round((sw.x - camX) * scale);
    const sy = Math.round((sw.y - camY) * scale);
    const swW = Math.max(8, Math.round(sw.w * scale));
    const swH = Math.max(6, Math.round(sw.h * scale));
    if (sx + swW < -20 || sx > cw + 20) continue;

    const pal = puzzlePalette(sw.color);
    const pulse = Math.sin(time * 7) > 0;
    const activeColor = sw.activated ? '#4ADE80' : sw.flashTimer > 0 ? '#FFFFFF' : pal.main;

    if (sw.kind === 'plate') {
      // Floor pressure plate
      const h = sw.activated ? 3 : 5;
      ctx.fillStyle = INK;
      ctx.fillRect(sx - 1, sy + swH - h - 1, swW + 2, h + 2);
      ctx.fillStyle = activeColor;
      ctx.fillRect(sx, sy + swH - h, swW, h);
      ctx.fillStyle = sw.activated ? '#DCFCE7' : pal.hi;
      ctx.fillRect(sx + 2, sy + swH - h, swW - 4, 1);
    } else {
      // Shootable target or numbered sequence terminal!
      ctx.fillStyle = INK;
      ctx.fillRect(sx - 1, sy - 1, swW + 2, swH + 2);
      ctx.fillStyle = '#1E293B';
      ctx.fillRect(sx, sy, swW, swH);
      ctx.fillStyle = activeColor;
      ctx.fillRect(sx + 1, sy + 1, swW - 2, swH - 3);
      ctx.fillStyle = INK;
      ctx.fillRect(sx + 2, sy + 2, swW - 4, swH - 5);

      if (sw.kind === 'sequence' && sw.sequenceOrder) {
        drawPixelDigit(
          ctx,
          sw.sequenceOrder,
          sx + Math.floor((swW - 3) / 2),
          sy + Math.max(2, Math.floor((swH - 6) / 2)),
          sw.activated ? '#4ADE80' : pulse ? '#FFFFFF' : pal.hi
        );
      } else {
        // Bullseye target core
        const cx = sx + Math.floor(swW / 2);
        const cy = sy + Math.floor(swH / 2) - 1;
        ctx.fillStyle = activeColor;
        ctx.fillRect(cx - 2, cy - 2, 4, 4);
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(cx - 1, cy - 1, 2, 2);
      }
    }
  }
}

function drawLasers(
  ctx: CanvasRenderingContext2D,
  lasers: LaserHazard[],
  camX: number,
  camY: number,
  scale: number,
  cw: number,
  time: number
): void {
  for (const laser of lasers) {
    const sx = Math.round((laser.x - camX) * scale);
    const sy = Math.round((laser.y - camY) * scale);
    const lw = Math.max(4, Math.round(laser.w * scale));
    const lh = Math.round(laser.h * scale);
    if (sx + lw < -16 || sx > cw + 16) continue;

    // Top & bottom metal laser emitters
    ctx.fillStyle = INK;
    ctx.fillRect(sx - 2, sy - 3, lw + 4, 5);
    ctx.fillRect(sx - 2, sy + lh - 2, lw + 4, 4);
    ctx.fillStyle = '#475569';
    ctx.fillRect(sx - 1, sy - 2, lw + 2, 3);
    ctx.fillRect(sx - 1, sy + lh - 1, lw + 2, 2);

    const cx = sx + Math.floor(lw / 2);
    const phase = ((time + laser.phaseOffset) % laser.period) / laser.period;
    const warning = !laser.active && phase > 0.86;

    if (laser.active) {
      ctx.fillStyle = 'rgba(239, 68, 68, 0.45)';
      ctx.fillRect(cx - 3, sy + 2, 6, lh - 4);
      ctx.fillStyle = '#EF4444';
      ctx.fillRect(cx - 2, sy + 2, 4, lh - 4);
      ctx.fillStyle = Math.floor(time * 24) % 2 === 0 ? '#FFFFFF' : '#FEF08A';
      ctx.fillRect(cx - 1, sy + 2, 2, lh - 4);
    } else if (warning) {
      // Crisp dotted telegraph warning right before beam fires!
      ctx.fillStyle = '#FACC15';
      for (let y = sy + 4; y < sy + lh - 4; y += 5) {
        ctx.fillRect(cx, y, 1, 2);
      }
    }
  }
}

function drawCheckpoints(
  ctx: CanvasRenderingContext2D,
  checkpoints: Checkpoint[],
  camX: number,
  camY: number,
  scale: number,
  cw: number,
  time: number
): void {
  for (const cp of checkpoints) {
    const sx = Math.round((cp.x - camX) * scale);
    const sy = Math.round((cp.y - camY) * scale);
    if (sx < -20 || sx > cw + 20) continue;

    // Grounded arcade save lantern post
    ctx.fillStyle = INK;
    ctx.fillRect(sx - 5, sy - 3, 10, 3);
    ctx.fillRect(sx - 2, sy - 22, 4, 20);
    ctx.fillStyle = '#64748B';
    ctx.fillRect(sx - 1, sy - 21, 2, 18);

    // Lantern housing
    ctx.fillStyle = INK;
    ctx.fillRect(sx - 5, sy - 30, 10, 10);
    ctx.fillStyle = cp.activated ? '#15803D' : '#334155';
    ctx.fillRect(sx - 4, sy - 29, 8, 8);

    const pulse = Math.sin(time * 8) > 0;
    ctx.fillStyle = cp.activated ? (pulse ? '#FEF08A' : '#4ADE80') : '#94A3B8';
    ctx.fillRect(sx - 2, sy - 27, 4, 4);
    if (cp.activated) {
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(sx - 1, sy - 26, 2, 2);
    }
  }
}

function drawTiledStrip(
  ctx: CanvasRenderingContext2D,
  tile: SimpleTile,
  x: number,
  y: number,
  w: number,
  scrollOffset = 0
): void {
  const startX = Math.round(x);
  const startY = Math.round(y);
  const width = Math.max(1, Math.round(w));

  ctx.save();
  ctx.beginPath();
  ctx.rect(startX, startY, width, tile.h);
  ctx.clip();

  const phase = ((Math.round(scrollOffset) % tile.w) + tile.w) % tile.w;
  for (let tx = startX - phase; tx < startX + width; tx += tile.w) {
    ctx.drawImage(tile.canvas, tx, startY);
  }
  ctx.restore();
}

function drawPlatforms(
  ctx: CanvasRenderingContext2D,
  platforms: Platform[],
  camX: number,
  camY: number,
  scale: number,
  cw: number,
  ch: number
): void {
  const atlas = getPixelAtlas();

  for (const plat of platforms) {
    const sx = Math.round((plat.x - camX) * scale);
    const sy = Math.round((plat.y - camY) * scale);
    const sw = Math.max(8, Math.round(plat.w * scale));

    if (sx + sw < -16 || sx > cw + 16) continue;

    if (!plat.oneWay) {
      // Ground layer tailored to each Brazilian state!
      const tile =
        plat.style === 'calcadao'
          ? atlas.tiles.calcadao
          : plat.style === 'viaduct'
            ? atlas.tiles.viaduct
            : plat.style === 'lapa_bridge'
              ? atlas.tiles.lapa
              : plat.style === 'pier'
                ? atlas.tiles.pier
                : atlas.tiles.palaceMarble;

      const scrollPx = Math.round(camX * scale);
      const visStart = Math.max(0, sx);
      const visEnd = Math.min(cw, sx + sw);
      const phase = ((scrollPx % tile.w) + tile.w) % tile.w;
      for (let tx = visStart - phase - tile.w; tx < visEnd + tile.w; tx += tile.w) {
        ctx.drawImage(tile.canvas, tx, sy);
      }
      if (sy + tile.h < ch) {
        ctx.fillStyle =
          plat.style === 'pier'
            ? '#2A1D15'
            : plat.style === 'lapa_bridge'
              ? '#5C4328'
              : '#1F2433';
        ctx.fillRect(0, sy + tile.h, cw, ch - (sy + tile.h));
      }
      continue;
    }

    if (plat.style === 'awning') {
      drawTiledStrip(ctx, atlas.tiles.awning, sx, sy, sw);
      ctx.fillStyle = INK;
      ctx.fillRect(sx, sy, 1, 10);
      ctx.fillRect(sx + sw - 1, sy, 1, 10);
    } else if (plat.style === 'lapa_bridge') {
      drawTiledStrip(ctx, atlas.tiles.lapa, sx, sy, sw);
      ctx.fillStyle = INK;
      ctx.fillRect(sx, sy, 1, atlas.tiles.lapa.h);
      ctx.fillRect(sx + sw - 1, sy, 1, atlas.tiles.lapa.h);
    } else if (plat.style === 'viaduct') {
      drawTiledStrip(ctx, atlas.tiles.viaduct, sx, sy, sw);
      ctx.fillStyle = INK;
      ctx.fillRect(sx, sy, 1, atlas.tiles.viaduct.h);
      ctx.fillRect(sx + sw - 1, sy, 1, atlas.tiles.viaduct.h);
    } else if (plat.style === 'palace_marble') {
      drawTiledStrip(ctx, atlas.tiles.palaceMarble, sx, sy, sw);
      ctx.fillStyle = INK;
      ctx.fillRect(sx, sy, 1, atlas.tiles.palaceMarble.h);
      ctx.fillRect(sx + sw - 1, sy, 1, atlas.tiles.palaceMarble.h);
    } else if (plat.style === 'pier') {
      drawTiledStrip(ctx, atlas.tiles.pier, sx, sy, sw);
      ctx.fillStyle = INK;
      ctx.fillRect(sx, sy, 1, atlas.tiles.pier.h);
      ctx.fillRect(sx + sw - 1, sy, 1, atlas.tiles.pier.h);
    } else {
      drawTiledStrip(ctx, atlas.tiles.brick, sx, sy, sw);
      ctx.fillStyle = INK;
      ctx.fillRect(sx, sy, 1, atlas.tiles.brick.h);
      ctx.fillRect(sx + sw - 1, sy, 1, atlas.tiles.brick.h);
    }

    // Subtle thruster glow dots on moving platforms so players instantly recognize them!
    if (plat.moveAxis) {
      ctx.fillStyle = '#38BDF8';
      ctx.fillRect(sx + 3, sy + 10, 3, 2);
      ctx.fillRect(sx + sw - 6, sy + 10, 3, 2);
    }
  }
}

function drawProps(
  ctx: CanvasRenderingContext2D,
  props: Prop[],
  camX: number,
  camY: number,
  scale: number,
  cw: number
): void {
  const atlas = getPixelAtlas();

  for (const prop of props) {
    if (prop.destroyed) continue;
    const cx = Math.round((prop.x + prop.w * 0.5 - camX) * scale);
    const by = Math.round((prop.y + prop.h - camY) * scale);
    if (cx < -24 || cx > cw + 24) continue;

    ctx.fillStyle = 'rgba(14, 10, 22, 0.42)';
    ctx.fillRect(cx - 8, by - 1, 16, 2);

    const flash = prop.hitFlashTimer > 0;
    if (prop.kind === 'crate') {
      const sp = prop.dropKind === 'heavy_ammo' ? atlas.crateHeavy : atlas.crateMed;
      blitSprite(ctx, sp, cx, by, 1, flash);
    } else {
      blitSprite(ctx, atlas.barrel, cx, by, 1, flash);
    }
  }
}

function drawPickups(
  ctx: CanvasRenderingContext2D,
  pickups: Pickup[],
  camX: number,
  camY: number,
  scale: number,
  cw: number
): void {
  const atlas = getPixelAtlas();

  for (const p of pickups) {
    const sx = Math.round((p.x - camX) * scale);
    if (sx < -20 || sx > cw + 20) continue;
    const sy = Math.round((p.y + Math.sin(p.bobPhase) * 5 - camY) * scale);

    if (p.kind === 'keycard') {
      // Crisp golden pixel keycard!
      ctx.fillStyle = 'rgba(250, 204, 21, 0.36)';
      ctx.fillRect(sx - 6, sy - 4, 12, 9);
      ctx.fillStyle = INK;
      ctx.fillRect(sx - 6, sy - 4, 12, 8);
      ctx.fillStyle = '#FACC15';
      ctx.fillRect(sx - 5, sy - 3, 10, 6);
      ctx.fillStyle = '#FEF08A';
      ctx.fillRect(sx - 4, sy - 2, 4, 2);
      ctx.fillStyle = '#1E293B';
      ctx.fillRect(sx + 1, sy - 1, 3, 2);
      continue;
    }

    if (p.kind === 'relic') {
      // Sparkling golden Brazilian cultural relic star/trophy!
      ctx.fillStyle = 'rgba(250, 204, 21, 0.42)';
      ctx.fillRect(sx - 7, sy - 7, 14, 14);
      ctx.fillStyle = INK;
      ctx.fillRect(sx - 5, sy - 6, 10, 12);
      ctx.fillStyle = '#FACC15';
      ctx.fillRect(sx - 4, sy - 5, 8, 8);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(sx - 2, sy - 4, 3, 2);
      ctx.fillStyle = '#15803D';
      ctx.fillRect(sx - 2, sy - 1, 4, 3);
      ctx.fillStyle = '#D97706';
      ctx.fillRect(sx - 3, sy + 3, 6, 2);
      continue;
    }

    if (p.kind === 'collectible') {
      // Sparkling hidden Brazilian cultural gem / secret collectible!
      const c = p.collectibleColor ?? '#34D399';
      const pulse = Math.sin(p.bobPhase * 1.4) > 0;
      ctx.fillStyle = pulse ? 'rgba(52, 211, 153, 0.36)' : 'rgba(56, 189, 248, 0.28)';
      ctx.fillRect(sx - 7, sy - 7, 14, 14);
      // Diamond silhouette with dark crisp pixel ink outline
      ctx.fillStyle = INK;
      ctx.fillRect(sx - 2, sy - 6, 4, 12);
      ctx.fillRect(sx - 4, sy - 4, 8, 8);
      ctx.fillRect(sx - 6, sy - 2, 12, 4);
      // Colored gem body
      ctx.fillStyle = c;
      ctx.fillRect(sx - 1, sy - 5, 2, 10);
      ctx.fillRect(sx - 3, sy - 3, 6, 6);
      ctx.fillRect(sx - 5, sy - 1, 10, 2);
      // Bright facet glint
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(sx - 2, sy - 3, 2, 2);
      ctx.fillRect(sx - 1, sy - 4, 1, 1);
      // Tiny orbiting sparkle pixel
      if (pulse) {
        ctx.fillStyle = '#FEF08A';
        ctx.fillRect(sx + 5, sy - 6, 2, 2);
        ctx.fillRect(sx - 7, sy + 4, 2, 2);
      }
      continue;
    }

    ctx.fillStyle =
      p.kind === 'heavy_ammo'
        ? 'rgba(250, 204, 21, 0.3)'
        : p.kind === 'cell'
          ? 'rgba(56, 189, 248, 0.32)'
          : 'rgba(74, 222, 128, 0.25)';
    ctx.fillRect(sx - 5, sy + 5, 10, 2);

    const sp =
      p.kind === 'acai'
        ? atlas.pickupAcai
        : p.kind === 'heavy_ammo'
          ? atlas.pickupHeavy
          : p.kind === 'grenade'
            ? atlas.pickupGrenade
            : atlas.pickupCell;
    blitSprite(ctx, sp, sx, sy, 1, false);
  }
}

function drawMarquinRasta(
  ctx: CanvasRenderingContext2D,
  p: Player,
  camX: number,
  camY: number,
  scale: number
): void {
  if (p.ribbonNodes.length < 2) return;

  const strands = [
    { dy: -1, core: '#2B2238', bead: '#FACC15' },
    { dy: 2, core: '#1B1426', bead: '#EF4444' },
  ];

  for (const s of strands) {
    for (let i = 1; i < p.ribbonNodes.length; i++) {
      const a = p.ribbonNodes[i - 1];
      const b = p.ribbonNodes[i];
      const ax = (a.x - camX) * scale;
      const ay = (a.y - camY) * scale + s.dy;
      const bx = (b.x - camX) * scale;
      const by = (b.y - camY) * scale + s.dy;
      drawPixelLine(ctx, ax, ay, bx, by, INK, 2);
      drawPixelLine(ctx, ax, ay, bx, by, s.core, 1);
    }
    const tip = p.ribbonNodes[p.ribbonNodes.length - 1];
    const tx = Math.round((tip.x - camX) * scale);
    const ty = Math.round((tip.y - camY) * scale + s.dy);
    ctx.fillStyle = s.bead;
    ctx.fillRect(tx, ty, 1, 1);
  }
}

function drawPlayer(
  ctx: CanvasRenderingContext2D,
  p: Player,
  camX: number,
  camY: number,
  scale: number,
  time: number
): void {
  const atlas = getPixelAtlas();
  const sx = Math.round((p.x - camX) * scale);
  const sy = Math.round((p.y - camY) * scale);

  for (const ghost of p.afterimages) {
    const gx = Math.round((ghost.x - camX) * scale);
    const gy = Math.round((ghost.y - camY) * scale);
    ctx.save();
    ctx.globalAlpha = ghost.alpha * 0.42;
    const ghostFrame = p.flipTimer > 0 || p.rollTimer > 0 ? atlas.hero.flip[0] : atlas.hero.jumpRise;
    blitSprite(ctx, ghostFrame, gx, gy, ghost.facing, true);
    ctx.restore();
  }

  if (p.rollTimer <= 0 && p.flipTimer <= 0) {
    drawMarquinRasta(ctx, p, camX, camY, scale);
  }

  if (p.onGround) {
    ctx.fillStyle = 'rgba(14, 10, 22, 0.44)';
    ctx.fillRect(sx - 7, sy - 1, 14, 2);
  }

  const blinkHide = p.invulnTimer > 0 && p.rollTimer <= 0 && Math.floor(time * 22) % 2 === 0;
  if (blinkHide) return;

  const flash = p.hitFlashTimer > 0;

  if (p.rollTimer > 0 || p.flipTimer > 0) {
    const isRoll = p.rollTimer > 0;
    const progress = isRoll ? 1 - p.rollTimer / 0.27 : 1 - p.flipTimer / 0.34;
    const fIdx = Math.floor(progress * 8) % atlas.hero.flip.length;
    blitSprite(ctx, atlas.hero.flip[fIdx], sx, sy - 4, p.facing, flash);
    return;
  }

  let bodyFrame: BakedSprite;
  let shoulderOffY = -15;

  if (p.meleeTimer > 0) {
    bodyFrame = p.meleeTimer > 0.1 ? atlas.hero.melee[0] : atlas.hero.melee[1];
    shoulderOffY = -15;
  } else if (!p.onGround) {
    if (p.vy < -75) {
      bodyFrame = atlas.hero.jumpRise;
      shoulderOffY = -16;
    } else if (p.vy > 75) {
      bodyFrame = atlas.hero.jumpFall;
      shoulderOffY = -15;
    } else {
      bodyFrame = atlas.hero.jumpApex;
      shoulderOffY = -15;
    }
  } else if (Math.abs(p.vx) > 22) {
    const runIdx = Math.floor(p.walkDistance * 0.055) % atlas.hero.run.length;
    bodyFrame = atlas.hero.run[runIdx];
    shoulderOffY = runIdx % 3 === 0 ? -15 : -14;
  } else {
    const idleIdx = Math.floor(time * 3.2) % 2;
    bodyFrame = atlas.hero.idle[idleIdx];
    shoulderOffY = idleIdx === 0 ? -15 : -14;
  }

  const landDip = p.scaleY < 0.9 ? 1 : 0;
  blitSprite(ctx, bodyFrame, sx, sy + landDip, p.facing, flash);

  const recoilPx = Math.round(p.recoilOffset * 0.22);
  const armAnchorX = sx + p.facing * (2 - recoilPx);
  const armAnchorY = sy + shoulderOffY + landDip;

  if (p.meleeTimer > 0) {
    blitSprite(ctx, atlas.hero.armMelee, armAnchorX, armAnchorY, p.facing, flash);
    const slashIdx = p.meleeStep % atlas.slashArcs.length;
    blitSprite(ctx, atlas.slashArcs[slashIdx], sx + p.facing * 12, sy - 14, p.facing, false);
  } else if (p.aimY === -1) {
    blitSprite(ctx, atlas.hero.armPistolUp, sx + p.facing * 3, armAnchorY + 2, p.facing, flash);
    if (p.muzzleFlashTimer > 0) {
      blitSprite(
        ctx,
        p.weapon === 'heavy' ? atlas.muzzleHeavy : atlas.muzzlePistol,
        sx + p.facing * 4,
        armAnchorY - 11,
        p.facing,
        false
      );
    }
  } else if (p.weapon === 'heavy') {
    blitSprite(ctx, atlas.hero.armHeavy, armAnchorX, armAnchorY, p.facing, flash);
    if (p.muzzleFlashTimer > 0) {
      blitSprite(ctx, atlas.muzzleHeavy, armAnchorX + p.facing * 17, armAnchorY - 1, p.facing, false);
    }
  } else {
    blitSprite(ctx, atlas.hero.armPistol, armAnchorX, armAnchorY, p.facing, flash);
    if (p.muzzleFlashTimer > 0) {
      blitSprite(ctx, atlas.muzzlePistol, armAnchorX + p.facing * 13, armAnchorY - 1, p.facing, false);
    }
  }
}

function drawEnemy(
  ctx: CanvasRenderingContext2D,
  e: Enemy,
  camX: number,
  camY: number,
  scale: number,
  cw: number,
  time: number
): void {
  const sx = Math.round((e.x - camX) * scale);
  const sy = Math.round((e.y - camY) * scale);
  if (sx < -42 || sx > cw + 42) return;

  const atlas = getPixelAtlas();
  const isBoss = e.type === 'tank_boss';
  const set = isBoss
    ? atlas.boss
    : e.jerseyVariant === 'blue'
      ? atlas.zombies.blue
      : e.jerseyVariant === 'torn_green'
        ? atlas.zombies.torn_green
        : atlas.zombies.yellow;

  const flash = e.hitFlashTimer > 0;

  if (e.state === 'ko') {
    ctx.save();
    ctx.globalAlpha = Math.max(0.25, Math.min(1, e.koTimer * 2.5));
    blitSprite(ctx, set.ko, sx, sy - 6, e.facing, flash);
    ctx.restore();
    return;
  }

  const shadowHalf = isBoss ? 12 : 7;
  ctx.fillStyle = 'rgba(14, 10, 22, 0.44)';
  ctx.fillRect(sx - shadowHalf, sy - 1, shadowHalf * 2, 2);

  let frame: BakedSprite;
  if (isBoss && e.state === 'taktak_dance' && set.dance && set.dance.length >= 2) {
    const beat = Math.floor(time * 7.5) % set.dance.length;
    frame = set.dance[beat];

    ctx.fillStyle = beat === 0 ? '#EC4899' : '#22D3EE';
    ctx.fillRect(sx - 15, sy - 33 + beat * 2, 2, 2);
    ctx.fillRect(sx + 13, sy - 31 - beat * 2, 2, 2);
    ctx.fillStyle = '#FDE047';
    ctx.fillRect(sx - 12, sy - 38, 1, 3);
    ctx.fillRect(sx - 13, sy - 37, 3, 1);
  } else if (e.muzzleFlashTimer > 0) {
    frame = set.fire;
  } else if (e.state === 'telegraph' || e.state === 'attack') {
    frame = set.aim;
  } else {
    const idx = Math.floor(e.walkDistance * 0.045) % set.walk.length;
    frame = set.walk[idx];
  }

  blitSprite(ctx, frame, sx, sy, e.facing, flash);

  const tipX = sx + e.facing * (isBoss ? 22 : 16);
  const tipY = sy - (isBoss ? 18 : 14);

  if (e.state === 'telegraph' && e.type !== 'charger_zombie') {
    const ratio = Math.max(0, Math.min(1, 1 - e.stateTimer / Math.max(0.05, e.telegraphDuration)));
    const laserLen = isBoss ? 110 : 72;
    ctx.fillStyle = ratio > 0.65 ? '#FDE047' : '#EF4444';
    for (let d = 3; d < laserLen; d += 5) {
      ctx.fillRect(tipX + e.facing * d, tipY, 2, 1);
    }

    const pulse = Math.floor(ratio * 10) % 2 === 0;
    const arm = pulse ? 4 : 2;
    ctx.fillStyle = '#DC2626';
    ctx.fillRect(tipX - arm, tipY, arm * 2 + 1, 1);
    ctx.fillRect(tipX, tipY - arm, 1, arm * 2 + 1);
    ctx.fillStyle = '#FEF08A';
    ctx.fillRect(tipX - 1, tipY - 1, 3, 3);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(tipX, tipY, 1, 1);
  }

  if (e.state === 'telegraph' && e.type === 'charger_zombie') {
    const ex = sx;
    const ey = sy - 30;
    ctx.fillStyle = INK;
    ctx.fillRect(ex - 2, ey - 6, 5, 9);
    ctx.fillStyle = '#FACC15';
    ctx.fillRect(ex - 1, ey - 5, 3, 4);
    ctx.fillRect(ex - 1, ey, 3, 2);
  }

  if (e.muzzleFlashTimer > 0 && e.state !== 'taktak_dance') {
    blitSprite(
      ctx,
      isBoss ? atlas.muzzleHeavy : atlas.muzzlePistol,
      tipX,
      tipY - 2,
      e.facing,
      false
    );
  }

  if (!isBoss && e.hp < e.maxHp) {
    const bw = 18;
    const bx = sx - 9;
    const by = sy - 29;
    const fillW = Math.max(1, Math.round(bw * Math.max(0, e.hp / e.maxHp)));
    ctx.fillStyle = INK;
    ctx.fillRect(bx - 1, by - 1, bw + 2, 4);
    ctx.fillStyle = '#2A1824';
    ctx.fillRect(bx, by, bw, 2);
    ctx.fillStyle = '#EF4444';
    ctx.fillRect(bx, by, fillW, 2);
    ctx.fillStyle = '#FCA5A5';
    ctx.fillRect(bx, by, fillW, 1);
  }
}

function drawProjectiles(
  ctx: CanvasRenderingContext2D,
  projectiles: Projectile[],
  camX: number,
  camY: number,
  scale: number,
  cw: number
): void {
  for (const proj of projectiles) {
    const sx = Math.round((proj.x - camX) * scale);
    const sy = Math.round((proj.y - camY) * scale);
    if (sx < -20 || sx > cw + 20) continue;

    if (proj.kind === 'grenade') {
      ctx.fillStyle = INK;
      ctx.fillRect(sx - 3, sy - 3, 6, 6);
      ctx.fillStyle = '#15803D';
      ctx.fillRect(sx - 2, sy - 2, 4, 4);
      ctx.fillStyle = '#4ADE80';
      ctx.fillRect(sx - 1, sy - 2, 2, 1);
      ctx.fillStyle = '#FEF08A';
      ctx.fillRect(sx, sy - 4, 2, 2);
    } else if (proj.kind === 'taktak_note') {
      ctx.fillStyle = INK;
      ctx.fillRect(sx - 4, sy - 4, 8, 8);
      ctx.fillStyle = proj.color;
      ctx.fillRect(sx - 3, sy + 1, 3, 2);
      ctx.fillRect(sx - 1, sy - 3, 2, 6);
      ctx.fillRect(sx + 1, sy - 3, 2, 2);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(sx - 2, sy + 1, 1, 1);
      ctx.fillRect(sx, sy - 3, 1, 1);
    } else if (proj.kind === 'bullet' || proj.kind === 'heavy_bullet') {
      const isHeavy = proj.kind === 'heavy_bullet';
      const horiz = Math.abs(proj.vx) >= Math.abs(proj.vy);
      if (horiz) {
        const w = isHeavy ? 9 : 6;
        const h = isHeavy ? 3 : 2;
        const x0 = proj.vx >= 0 ? sx - w + 2 : sx - 2;
        ctx.fillStyle = INK;
        ctx.fillRect(x0 - 1, sy - 1, w + 2, h + 2);
        ctx.fillStyle = isHeavy ? '#F97316' : '#EAB308';
        ctx.fillRect(x0, sy, w, h);
        ctx.fillStyle = '#FEF9C3';
        ctx.fillRect(proj.vx >= 0 ? x0 + 2 : x0, sy, Math.max(2, w - 2), 1);
      } else {
        const h = isHeavy ? 8 : 6;
        ctx.fillStyle = INK;
        ctx.fillRect(sx - 2, sy - 2, 4, h + 2);
        ctx.fillStyle = '#FACC15';
        ctx.fillRect(sx - 1, sy - 1, 2, h);
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(sx - 1, sy - 1, 1, h - 1);
      }
    } else {
      const isHeavy = proj.kind === 'finger_cannon' || proj.kind === 'enemy_lob';
      const r = isHeavy ? 3 : 2;
      const tailDir = proj.vx >= 0 ? -1 : 1;
      ctx.fillStyle = '#F97316';
      ctx.fillRect(sx + tailDir * 3, sy - 1, 3, 2);
      ctx.fillStyle = '#EF4444';
      ctx.fillRect(sx + tailDir * 6, sy, 2, 1);
      ctx.fillStyle = INK;
      ctx.fillRect(sx - r - 1, sy - r, r * 2 + 2, r * 2);
      ctx.fillRect(sx - r, sy - r - 1, r * 2, r * 2 + 2);
      ctx.fillStyle = '#EF4444';
      ctx.fillRect(sx - r, sy - r, r * 2, r * 2);
      ctx.fillStyle = '#FEF08A';
      ctx.fillRect(sx - r + 1, sy - r + 1, Math.max(1, r * 2 - 2), Math.max(1, r * 2 - 2));
    }
  }
}

function drawParticlesAndTexts(
  ctx: CanvasRenderingContext2D,
  pool: ParticlePool,
  camX: number,
  camY: number,
  scale: number,
  cw: number
): void {
  for (const s of pool.shells) {
    if (!s.active) continue;
    const sx = Math.round((s.x - camX) * scale);
    const sy = Math.round((s.y - camY) * scale);
    if (sx < -10 || sx > cw + 10) continue;
    ctx.fillStyle = INK;
    ctx.fillRect(sx - 1, sy - 1, 4, 3);
    ctx.fillStyle = '#FACC15';
    ctx.fillRect(sx, sy, 2, 1);
  }

  for (const pt of pool.particles) {
    if (!pt.active) continue;
    const sx = Math.round((pt.x - camX) * scale);
    const sy = Math.round((pt.y - camY) * scale);
    if (sx < -16 || sx > cw + 16) continue;
    const alpha = Math.max(0, Math.min(1, pt.life / pt.maxLife));
    const sz = Math.max(1, Math.round(pt.size * scale * 0.95));

    ctx.save();
    ctx.globalAlpha = pt.shape === 'smoke' ? alpha * 0.55 : alpha;
    ctx.fillStyle = pt.color;

    if (pt.shape === 'spark') {
      ctx.fillRect(sx, sy, Math.max(2, sz + 1), 1);
    } else if (sz >= 3) {
      ctx.fillRect(sx - sz + 1, sy - sz, sz * 2 - 2, sz * 2);
      ctx.fillRect(sx - sz, sy - sz + 1, sz * 2, sz * 2 - 2);
    } else {
      ctx.fillRect(sx, sy, sz, sz);
    }
    ctx.restore();
  }

  for (const ft of pool.texts) {
    if (!ft.active) continue;
    const sx = Math.round((ft.x - camX) * scale);
    const sy = Math.round((ft.y - camY) * scale);
    if (sx < -30 || sx > cw + 30) continue;
    const alpha = Math.max(0, Math.min(1, ft.life / Math.min(0.35, ft.maxLife)));

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.font = `900 ${Math.max(8, Math.round(9 * ft.scale))}px "JetBrains Mono", monospace`;
    ctx.textAlign = 'center';
    ctx.fillStyle = INK;
    ctx.fillText(ft.text, sx + 1, sy + 1);
    ctx.fillText(ft.text, sx - 1, sy);
    ctx.fillText(ft.text, sx + 1, sy);
    ctx.fillText(ft.text, sx, sy - 1);
    ctx.fillStyle = ft.color;
    ctx.fillText(ft.text, sx, sy);
    ctx.restore();
  }
}

function drawSectorAdvanceSign(
  ctx: CanvasRenderingContext2D,
  world: WorldState,
  cw: number,
  ch: number
): void {
  const sec = world.sectors[world.currentSector];
  const doorClosed = world.doors.some((d) => !d.open && d.x >= sec.startX && d.x <= sec.endX);
  const sectorCleared =
    !doorClosed &&
    world.currentSector < world.sectors.length - 1 &&
    !world.enemies.some((e) => e.sector === world.currentSector && e.state !== 'ko');
  if (!sectorCleared || world.phase !== 'playing') return;

  const pulse = Math.floor(world.time * 4) % 2 === 0;
  const x = cw - 52 + (pulse ? 2 : 0);
  const y = Math.round(ch * 0.44);

  ctx.fillStyle = INK;
  ctx.fillRect(x - 14, y - 9, 32, 18);
  ctx.fillStyle = '#FACC15';
  ctx.fillRect(x - 13, y - 8, 30, 16);
  ctx.fillStyle = '#15803D';
  ctx.fillRect(x - 12, y - 7, 28, 14);

  ctx.fillStyle = '#FEF08A';
  ctx.fillRect(x - 8, y - 2, 12, 4);
  ctx.fillRect(x + 4, y - 5, 2, 10);
  ctx.fillRect(x + 6, y - 3, 2, 6);
  ctx.fillRect(x + 8, y - 1, 2, 2);
}

export function renderWorld(
  ctx: CanvasRenderingContext2D,
  world: WorldState,
  pool: ParticlePool,
  canvasWidth: number,
  canvasHeight: number
): void {
  ctx.imageSmoothingEnabled = false;

  const scale = canvasHeight / world.worldHeight;
  const shakeMag = world.trauma * world.trauma * 5.5;
  const shakePxX = shakeMag > 0.2 ? Math.round((Math.random() * 2 - 1) * shakeMag) : 0;
  const shakePxY = shakeMag > 0.2 ? Math.round((Math.random() * 2 - 1) * shakeMag * 0.75) : 0;

  const camX = world.cameraX - shakePxX / scale;
  const camY = world.cameraY - shakePxY / scale;
  const groundPxY = Math.round((world.groundY - camY) * scale);

  // 1. State-specific 16-bit pixel tourist landmarks panorama, high-altitude sky & weather
  drawStageBackdrop(ctx, world, canvasWidth, canvasHeight, camY, scale, groundPxY);

  // 2. State-styled ground, ledges & moving platforms
  drawPlatforms(ctx, world.platforms, camX, camY, scale, canvasWidth, canvasHeight);

  // 3. Mid-stage Save Checkpoints, Puzzle Switches, Laser Gates & Armored Doors
  drawCheckpoints(ctx, world.checkpoints, camX, camY, scale, canvasWidth, world.time);
  drawSwitches(ctx, world.switches, camX, camY, scale, canvasWidth, world.time);
  drawLasers(ctx, world.lasers, camX, camY, scale, canvasWidth, world.time);
  drawDoors(ctx, world.doors, camX, camY, scale, canvasWidth, world.time);

  // 4. RS Final Boss TakTak Ring Light Tripod
  drawTakTakStudioRig(ctx, world, camX, camY, scale, canvasWidth);

  // 5. Supply crates & explosive barrels
  drawProps(ctx, world.props, camX, camY, scale, canvasWidth);

  // 6. Keycards, Cultural Relics, Açaí & Weapon Pickups
  drawPickups(ctx, world.pickups, camX, camY, scale, canvasWidth);

  // 7. Bloodstained Zombies & Prefeito Olsob Oran
  for (const enemy of world.enemies) {
    drawEnemy(ctx, enemy, camX, camY, scale, canvasWidth, world.time);
  }

  // 8. Marquin
  drawPlayer(ctx, world.player, camX, camY, scale, world.time);

  // 9. Projectiles, particles & floating arcade callouts
  drawProjectiles(ctx, world.projectiles, camX, camY, scale, canvasWidth);
  drawParticlesAndTexts(ctx, pool, camX, camY, scale, canvasWidth);

  // 10. Zone advance arrow
  drawSectorAdvanceSign(ctx, world, canvasWidth, canvasHeight);

  // 11. Low-HP subtle peripheral pixel vignette
  if (world.phase === 'playing' && world.player.hp <= 30) {
    const pulse = 0.16 + 0.1 * Math.sin(world.time * 7);
    ctx.fillStyle = `rgba(185, 28, 28, ${pulse.toFixed(3)})`;
    ctx.fillRect(0, 0, canvasWidth, 5);
    ctx.fillRect(0, canvasHeight - 5, canvasWidth, 5);
    ctx.fillRect(0, 0, 5, canvasHeight);
    ctx.fillRect(canvasWidth - 5, 0, 5, canvasHeight);
  }
}

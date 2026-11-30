export interface PooledParticle {
  active: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  life: number;
  maxLife: number;
  gravity: number;
  drag: number;
  color: string;
  shape: 'square' | 'circle' | 'spark' | 'smoke';
}

export interface PooledShell {
  active: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  rot: number;
  spin: number;
  life: number;
  maxLife: number;
}

export interface PooledFloatingText {
  active: boolean;
  x: number;
  y: number;
  vy: number;
  text: string;
  color: string;
  scale: number;
  life: number;
  maxLife: number;
}

const MAX_PARTICLES = 260;
const MAX_SHELLS = 64;
const MAX_TEXTS = 36;

export class ParticlePool {
  readonly particles: PooledParticle[];
  readonly shells: PooledShell[];
  readonly texts: PooledFloatingText[];
  private particleCursor = 0;
  private shellCursor = 0;
  private textCursor = 0;

  constructor() {
    this.particles = Array.from({ length: MAX_PARTICLES }, () => ({
      active: false,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      size: 4,
      life: 0,
      maxLife: 1,
      gravity: 0,
      drag: 0.96,
      color: '#ffffff',
      shape: 'square',
    }));

    this.shells = Array.from({ length: MAX_SHELLS }, () => ({
      active: false,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      rot: 0,
      spin: 0,
      life: 0,
      maxLife: 1,
    }));

    this.texts = Array.from({ length: MAX_TEXTS }, () => ({
      active: false,
      x: 0,
      y: 0,
      vy: 0,
      text: '',
      color: '#ffffff',
      scale: 1,
      life: 0,
      maxLife: 1,
    }));
  }

  clear(): void {
    for (let i = 0; i < MAX_PARTICLES; i++) this.particles[i].active = false;
    for (let i = 0; i < MAX_SHELLS; i++) this.shells[i].active = false;
    for (let i = 0; i < MAX_TEXTS; i++) this.texts[i].active = false;
  }

  emit(
    x: number,
    y: number,
    vx: number,
    vy: number,
    color: string,
    size: number,
    life: number,
    gravity = 520,
    shape: PooledParticle['shape'] = 'square',
    drag = 0.96
  ): void {
    const p = this.particles[this.particleCursor];
    this.particleCursor = (this.particleCursor + 1) % MAX_PARTICLES;
    p.active = true;
    p.x = x;
    p.y = y;
    p.vx = vx;
    p.vy = vy;
    p.size = size;
    p.life = life;
    p.maxLife = life;
    p.gravity = gravity;
    p.drag = drag;
    p.color = color;
    p.shape = shape;
  }

  emitBurst(
    x: number,
    y: number,
    count: number,
    colors: string[],
    speedMin: number,
    speedMax: number,
    dirAngle = 0,
    spread = Math.PI * 2,
    sizeMin = 3,
    sizeMax = 7,
    lifeMin = 0.22,
    lifeMax = 0.55,
    gravity = 560,
    shape: PooledParticle['shape'] = 'square'
  ): void {
    for (let i = 0; i < count; i++) {
      const a = dirAngle + (Math.random() - 0.5) * spread;
      const spd = speedMin + Math.random() * (speedMax - speedMin);
      const sz = sizeMin + Math.random() * (sizeMax - sizeMin);
      const lf = lifeMin + Math.random() * (lifeMax - lifeMin);
      const col = colors[i % colors.length];
      this.emit(x, y, Math.cos(a) * spd, Math.sin(a) * spd, col, sz, lf, gravity, shape);
    }
  }

  emitShell(x: number, y: number, facing: number): void {
    const s = this.shells[this.shellCursor];
    this.shellCursor = (this.shellCursor + 1) % MAX_SHELLS;
    s.active = true;
    s.x = x;
    s.y = y;
    s.vx = -facing * (65 + Math.random() * 55);
    s.vy = -(130 + Math.random() * 80);
    s.rot = Math.random() * Math.PI;
    s.spin = -facing * (9 + Math.random() * 8);
    s.life = 0.9;
    s.maxLife = 0.9;
  }

  emitText(x: number, y: number, text: string, color: string, scale = 1, life = 0.75): void {
    const t = this.texts[this.textCursor];
    this.textCursor = (this.textCursor + 1) % MAX_TEXTS;
    t.active = true;
    t.x = x;
    t.y = y;
    t.vy = -58;
    t.text = text;
    t.color = color;
    t.scale = scale;
    t.life = life;
    t.maxLife = life;
  }

  update(dt: number, groundY: number): void {
    for (let i = 0; i < MAX_PARTICLES; i++) {
      const p = this.particles[i];
      if (!p.active) continue;
      p.life -= dt;
      if (p.life <= 0) {
        p.active = false;
        continue;
      }
      p.vy += p.gravity * dt;
      const damping = Math.pow(p.drag, dt * 60);
      p.vx *= damping;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.y > groundY && p.gravity > 0) {
        p.y = groundY;
        p.vy *= -0.35;
        p.vx *= 0.72;
      }
    }

    for (let i = 0; i < MAX_SHELLS; i++) {
      const s = this.shells[i];
      if (!s.active) continue;
      s.life -= dt;
      if (s.life <= 0) {
        s.active = false;
        continue;
      }
      s.vy += 860 * dt;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.rot += s.spin * dt;
      if (s.y > groundY - 2) {
        s.y = groundY - 2;
        s.vy *= -0.42;
        s.vx *= 0.65;
        s.spin *= 0.5;
      }
    }

    for (let i = 0; i < MAX_TEXTS; i++) {
      const t = this.texts[i];
      if (!t.active) continue;
      t.life -= dt;
      if (t.life <= 0) {
        t.active = false;
        continue;
      }
      t.y += t.vy * dt;
      t.vy *= Math.pow(0.92, dt * 60);
    }
  }
}

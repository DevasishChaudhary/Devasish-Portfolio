/* ------------------------------------------------------------------
   PROXIMITY — particle field engine
   A typed-array spring system rendered on a single 2D canvas.
   Every point owns a home; forces bend it, springs restore it.
------------------------------------------------------------------- */

export type FieldMode = "repel" | "attract" | "vortex";

export const CONFIG = {
  influence: 150, // px — cursor radius of influence
  spring: 0.02, // Hooke constant pulling points home
  damping: 0.9, // velocity decay per frame
  pointerLerp: 0.16, // cursor smoothing factor
  maxSpeed: 18, // px/frame velocity clamp
  baseRadius: 1.15, // resting dot radius (css px)
  radiusBoost: 1.9, // extra radius at full influence
  baseAlpha: 0.3, // resting dot opacity
  strength: {
    repel: 1.5,
    attract: 0.62,
    vortex: 1.15,
  },
  pulseSpeed: 13, // px/frame shockwave expansion
  pulseWidth: 90, // shockwave band thickness
  targetParticles: 2400, // desktop budget
  targetParticlesMobile: 850,
} as const;

let INK: [number, number, number] = [24, 23, 18]; // warm black; overridden from the --ink css var
const ACCENT: [number, number, number] = [232, 84, 47]; // burnt signal orange

const PALETTE_STEPS = 24;
const LINE_STEPS = 14;

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp = (v: number, lo: number, hi: number) => (v < lo ? lo : v > hi ? hi : v);
const smooth = (t: number) => t * t * (3 - 2 * t);

interface Pulse {
  x: number;
  y: number;
  r: number;
  life: number;
}

export class ParticleField {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;

  // viewport
  w = 0;
  h = 0;
  private dpr = 1;

  // lattice
  spacing = 30;
  cols = 0;
  rows = 0;
  count = 0;

  // simulation state (struct-of-arrays for cache-friendly iteration)
  private ox = new Float32Array(0); // origin x
  private oy = new Float32Array(0); // origin y
  private px = new Float32Array(0); // current x
  private py = new Float32Array(0); // current y
  private vx = new Float32Array(0); // velocity x
  private vy = new Float32Array(0); // velocity y
  private dis = new Float32Array(0); // displacement magnitude (for render)

  // pointer (smoothed via lerp)
  mouse = { x: -9999, y: -9999, tx: -9999, ty: -9999, active: false, speed: 0 };

  mode: FieldMode = "repel";
  private pulses: Pulse[] = [];

  // telemetry
  fps = 60;
  energy = 0;
  degraded = false;

  // render caches
  private dotPalette: string[] = [];
  private linePalette: string[] = [];
  private glowSprite: HTMLCanvasElement;
  private time = 0;
  private frameCount = 0;
  private lastTs = -1;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) throw new Error("2d context unavailable");
    this.ctx = ctx;
    this.syncTheme();
    this.glowSprite = this.makeGlowSprite();
  }

  /* ---------------- setup ---------------- */

  /** re-read --ink (set by the light/dark theme) and rebuild the colour caches */
  syncTheme() {
    const v = getComputedStyle(document.documentElement).getPropertyValue("--ink").trim().split(/\s+/).map(Number);
    if (v.length === 3 && v.every((n) => !Number.isNaN(n))) INK = v as [number, number, number];
    this.buildPalettes();
  }

  private buildPalettes() {
    this.dotPalette = [];
    for (let i = 0; i < PALETTE_STEPS; i++) {
      const t = i / (PALETTE_STEPS - 1);
      const r = Math.round(lerp(INK[0], ACCENT[0], t));
      const g = Math.round(lerp(INK[1], ACCENT[1], t));
      const b = Math.round(lerp(INK[2], ACCENT[2], t));
      const a = lerp(CONFIG.baseAlpha, 0.96, Math.pow(t, 1.4));
      this.dotPalette.push(`rgba(${r},${g},${b},${a.toFixed(3)})`);
    }
    this.linePalette = [];
    for (let i = 0; i < LINE_STEPS; i++) {
      const a = (i / (LINE_STEPS - 1)) * 0.3;
      this.linePalette.push(`rgba(${INK[0]},${INK[1]},${INK[2]},${a.toFixed(3)})`);
    }
  }

  /** pre-rendered radial glow, drawn with drawImage (fast, no per-frame gradient alloc) */
  private makeGlowSprite(): HTMLCanvasElement {
    const s = 256;
    const c = document.createElement("canvas");
    c.width = s;
    c.height = s;
    const g = c.getContext("2d")!;
    const grad = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
    grad.addColorStop(0, "rgba(232,84,47,0.14)");
    grad.addColorStop(0.45, "rgba(232,84,47,0.05)");
    grad.addColorStop(1, "rgba(232,84,47,0)");
    g.fillStyle = grad;
    g.fillRect(0, 0, s, s);
    return c;
  }

  private lastW = 0;
  private lastH = 0;

  resize() {
    const first = this.count === 0;
    this.w = window.innerWidth;
    this.h = window.innerHeight;
    this.dpr = clamp(window.devicePixelRatio || 1, 1, 2);

    this.canvas.width = Math.round(this.w * this.dpr);
    this.canvas.height = Math.round(this.h * this.dpr);
    this.canvas.style.width = `${this.w}px`;
    this.canvas.style.height = `${this.h}px`;
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);

    // mobile url-bar breathing changes height only — keep the lattice intact
    const widthChanged = Math.abs(this.w - this.lastW) > 1;
    const bigHeightShift = Math.abs(this.h - this.lastH) > 140;
    if (first || widthChanged || bigHeightShift) {
      this.buildLattice(!first);
      this.lastW = this.w;
      this.lastH = this.h;
    }
  }

  /** (re)create the grid; particles scatter on first build for the intro bloom */
  private buildLattice(settleInstantly: boolean) {
    const mobile = Math.min(this.w, this.h) < 640;
    const target = mobile ? CONFIG.targetParticlesMobile : CONFIG.targetParticles;
    this.spacing = clamp(Math.sqrt((this.w * this.h) / target), 24, 46);

    this.cols = Math.ceil(this.w / this.spacing) + 1;
    this.rows = Math.ceil(this.h / this.spacing) + 1;
    this.count = this.cols * this.rows;

    this.ox = new Float32Array(this.count);
    this.oy = new Float32Array(this.count);
    this.px = new Float32Array(this.count);
    this.py = new Float32Array(this.count);
    this.vx = new Float32Array(this.count);
    this.vy = new Float32Array(this.count);
    this.dis = new Float32Array(this.count);

    const dw = (this.cols - 1) * this.spacing;
    const dh = (this.rows - 1) * this.spacing;
    const mx = (this.w - dw) / 2;
    const my = (this.h - dh) / 2;

    let i = 0;
    for (let r = 0; r < this.rows; r++) {
      for (let c = 0; c < this.cols; c++, i++) {
        // hairline organic jitter, deterministic per index
        const jx = (Math.sin(i * 12.9898) * 43758.5453) % 1;
        const jy = (Math.sin(i * 78.233) * 12543.1234) % 1;
        const x = mx + c * this.spacing + jx * 2.4;
        const y = my + r * this.spacing + jy * 2.4;
        this.ox[i] = x;
        this.oy[i] = y;
        if (settleInstantly) {
          this.px[i] = x;
          this.py[i] = y;
        } else {
          // intro: materialize from chaos
          this.px[i] = Math.random() * this.w;
          this.py[i] = Math.random() * this.h;
          this.vx[i] = (Math.random() - 0.5) * 4;
          this.vy[i] = (Math.random() - 0.5) * 4;
        }
      }
    }
  }

  /* ---------------- interaction api ---------------- */

  setPointer(x: number, y: number) {
    if (!this.mouse.active) {
      // snap on first contact so the lerp doesn't streak across the viewport
      this.mouse.x = x;
      this.mouse.y = y;
      this.mouse.active = true;
    }
    this.mouse.tx = x;
    this.mouse.ty = y;
  }

  releasePointer() {
    this.mouse.active = false;
    this.mouse.tx = -9999;
    this.mouse.ty = -9999;
  }

  setMode(mode: FieldMode) {
    this.mode = mode;
  }

  pulse(x: number, y: number) {
    if (this.pulses.length > 5) this.pulses.shift();
    this.pulses.push({ x, y, r: 8, life: 1 });
  }

  /* ---------------- simulation ---------------- */

  /** advance one frame. `ms` = real elapsed milliseconds since previous frame */
  frame(ms: number) {
    // normalize to 60fps units; clamp tab-switch spikes
    const dt = clamp(ms / 16.666, 0.4, 2.6);
    this.time += ms;
    this.frameCount++;

    // fps telemetry (EMA)
    if (this.lastTs >= 0 && ms > 0) {
      const inst = 1000 / ms;
      this.fps = lerp(this.fps, clamp(inst, 1, 240), 0.05);
    }
    this.lastTs = ms;

    this.step(dt);
    this.render();

    // adaptive degradation: if the device can't hold the budget, thin the grid
    if (this.frameCount > 240 && this.frameCount % 120 === 0 && this.fps < 44 && this.spacing < 46) {
      this.degraded = true;
      this.spacing = Math.min(this.spacing + 8, 46);
      this.rebuildKeepingSpacing();
    }
  }

  private rebuildKeepingSpacing() {
    const cols = Math.ceil(this.w / this.spacing) + 1;
    const rows = Math.ceil(this.h / this.spacing) + 1;
    this.cols = cols;
    this.rows = rows;
    this.count = cols * rows;

    this.ox = new Float32Array(this.count);
    this.oy = new Float32Array(this.count);
    this.px = new Float32Array(this.count);
    this.py = new Float32Array(this.count);
    this.vx = new Float32Array(this.count);
    this.vy = new Float32Array(this.count);
    this.dis = new Float32Array(this.count);

    const mx = (this.w - (cols - 1) * this.spacing) / 2;
    const my = (this.h - (rows - 1) * this.spacing) / 2;
    let i = 0;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++, i++) {
        const x = mx + c * this.spacing;
        const y = my + r * this.spacing;
        this.ox[i] = this.px[i] = x;
        this.oy[i] = this.py[i] = y;
      }
    }
  }

  private step(dt: number) {
    const { influence, spring, damping, maxSpeed, strength } = CONFIG;
    const R2 = influence * influence;
    const dampF = Math.pow(damping, dt);
    const sp2 = maxSpeed * maxSpeed;

    // lerp the cursor itself — the field only ever chases a smoothed ghost
    const m = this.mouse;
    if (m.active) {
      const f = 1 - Math.pow(1 - CONFIG.pointerLerp, dt);
      const nx = lerp(m.x, m.tx, f);
      const ny = lerp(m.y, m.ty, f);
      m.speed = Math.hypot(nx - m.x, ny - m.y) / dt;
      m.x = nx;
      m.y = ny;
    }

    const mx = m.x;
    const my = m.y;
    const mode = this.mode;
    const str = strength[mode];

    // advance shockwaves
    const pulses = this.pulses;
    for (let p = pulses.length - 1; p >= 0; p--) {
      const pu = pulses[p];
      pu.r += CONFIG.pulseSpeed * dt;
      pu.life -= 0.014 * dt;
      if (pu.life <= 0) pulses.splice(p, 1);
    }

    let totalDis = 0;
    const ox = this.ox,
      oy = this.oy,
      px = this.px,
      py = this.py,
      vx = this.vx,
      vy = this.vy,
      dis = this.dis;
    const n = this.count;
    const pulseBand = CONFIG.pulseWidth;

    for (let i = 0; i < n; i++) {
      let ax = (ox[i] - px[i]) * spring;
      let ay = (oy[i] - py[i]) * spring;

      // --- cursor field ---
      const dx = px[i] - mx;
      const dy = py[i] - my;
      const d2 = dx * dx + dy * dy;
      if (d2 < R2 && d2 > 0.01) {
        const d = Math.sqrt(d2);
        const t = smooth(1 - d / influence);
        const ux = dx / d;
        const uy = dy / d;
        if (mode === "repel") {
          ax += ux * t * str;
          ay += uy * t * str;
        } else if (mode === "attract") {
          // ease off near the core so points orbit into a ring, never collapse
          const core = clamp(d / 46, 0, 1);
          ax -= ux * t * str * core;
          ay -= uy * t * str * core;
          ax += -uy * t * str * core * 0.34; // whisper of curl
          ay += ux * t * str * core * 0.34;
        } else {
          // vortex — tangential swirl with a faint out-breath
          ax += (-uy * t * str + ux * t * str * 0.16);
          ay += (ux * t * str + uy * t * str * 0.16);
        }
      }

      // --- shockwaves ---
      for (let p = 0; p < pulses.length; p++) {
        const pu = pulses[p];
        const pdx = px[i] - pu.x;
        const pdy = py[i] - pu.y;
        const pd = Math.sqrt(pdx * pdx + pdy * pdy) || 0.0001;
        const band = Math.abs(pd - pu.r);
        if (band < pulseBand) {
          const f = (1 - band / pulseBand) * pu.life * 3.2;
          ax += (pdx / pd) * f;
          ay += (pdy / pd) * f;
        }
      }

      // --- integrate ---
      let nvx = (vx[i] + ax * dt) * dampF;
      let nvy = (vy[i] + ay * dt) * dampF;
      const v2 = nvx * nvx + nvy * nvy;
      if (v2 > sp2) {
        const s = maxSpeed / Math.sqrt(v2);
        nvx *= s;
        nvy *= s;
      }
      const npx = px[i] + nvx * dt;
      const npy = py[i] + nvy * dt;
      vx[i] = nvx;
      vy[i] = nvy;
      px[i] = npx;
      py[i] = npy;

      const ddx = npx - ox[i];
      const ddy = npy - oy[i];
      const d = Math.sqrt(ddx * ddx + ddy * ddy);
      dis[i] = d;
      totalDis += d;
    }

    this.energy = clamp(totalDis / (n * 26), 0, 1);
  }

  /* ---------------- render ---------------- */

  private render() {
    const ctx = this.ctx;
    const { influence, baseRadius, radiusBoost } = CONFIG;
    const w = this.w;
    const h = this.h;
    const cols = this.cols;
    const n = this.count;
    const px = this.px,
      py = this.py,
      dis = this.dis;
    const m = this.mouse;

    ctx.clearRect(0, 0, w, h);

    // cursor aura — a breath of warm light beneath the lattice
    if (m.active) {
      const breathe = 1 + Math.sin(this.time * 0.0022) * 0.06;
      const gr = influence * 2.4 * breathe * clamp(1 + m.speed * 0.02, 1, 1.5);
      ctx.drawImage(this.glowSprite, m.x - gr, m.y - gr, gr * 2, gr * 2);
    }

    // tension lines — the lattice made visible where it is stretched
    ctx.lineWidth = 1;
    const linePal = this.linePalette;
    const lineMax = LINE_STEPS - 1;
    let lastLine = -1;
    for (let i = 0; i < n; i++) {
      const c = i % cols;
      // right neighbour
      if (c < cols - 1) {
        const j = i + 1;
        const s = dis[i] + dis[j];
        if (s > 7) {
          const b = Math.min(lineMax, ((s - 7) * 0.22) | 0);
          if (b !== lastLine) {
            ctx.strokeStyle = linePal[b];
            lastLine = b;
          }
          ctx.beginPath();
          ctx.moveTo(px[i], py[i]);
          ctx.lineTo(px[j], py[j]);
          ctx.stroke();
        }
      }
      // bottom neighbour
      const j = i + cols;
      if (j < n) {
        const s = dis[i] + dis[j];
        if (s > 7) {
          const b = Math.min(lineMax, ((s - 7) * 0.22) | 0);
          if (b !== lastLine) {
            ctx.strokeStyle = linePal[b];
            lastLine = b;
          }
          ctx.beginPath();
          ctx.moveTo(px[i], py[i]);
          ctx.lineTo(px[j], py[j]);
          ctx.stroke();
        }
      }
    }

    // the points themselves
    const R = influence;
    const dotPal = this.dotPalette;
    const palMax = PALETTE_STEPS - 1;
    const tNow = this.time * 0.0011;
    let lastFill = -1;

    for (let i = 0; i < n; i++) {
      const x = px[i];
      const y = py[i];

      // proximity to the smoothed cursor
      let prox = 0;
      if (m.active) {
        const dx = x - m.x;
        const dy = y - m.y;
        const d2 = dx * dx + dy * dy;
        if (d2 < R * R) prox = smooth(1 - Math.sqrt(d2) / R);
      }
      // displacement heat
      const heat = clamp(dis[i] / 22, 0, 1);
      const intensity = prox > heat ? prox : heat;

      const b = (intensity * palMax) | 0;
      if (b !== lastFill) {
        ctx.fillStyle = dotPal[b];
        lastFill = b;
      }

      const idle = 1 + Math.sin(tNow + i * 0.617) * 0.1; // faint living shimmer
      const r = (baseRadius + radiusBoost * intensity) * idle;

      ctx.beginPath();
      ctx.arc(x, y, r, 0, 6.283185307);
      ctx.fill();
    }

    // shockwave rings
    const pulses = this.pulses;
    if (pulses.length) {
      for (const pu of pulses) {
        ctx.strokeStyle = `rgba(232,84,47,${(pu.life * 0.34).toFixed(3)})`;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(pu.x, pu.y, pu.r, 0, 6.283185307);
        ctx.stroke();
      }
      ctx.lineWidth = 1;
    }
  }

  /** one static render pass (used under prefers-reduced-motion) */
  renderStatic() {
    for (let i = 0; i < this.count; i++) {
      this.px[i] = this.ox[i];
      this.py[i] = this.oy[i];
      this.dis[i] = 0;
    }
    this.render();
  }
}


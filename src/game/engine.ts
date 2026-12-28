import { assetLoader } from './assets';
import { audio } from './audio';
import {
  BARREL_BLAST_RADIUS,
  BARREL_DEFAULT_RADIUS,
  BULLET_RADIUS,
  BULLET_SPEED,
  FLOOR_Y,
  GRAVITY,
  MAX_BOUNCES,
  PLAYER_MUZZLE_LENGTH,
  PLAYER_SHOULDER_OFFSET_Y,
  SAW_RADIUS,
  SAW_SPEED,
  TOTAL_LEVELS,
  VIRTUAL_HEIGHT,
  VIRTUAL_WIDTH,
  WALL_PAD,
  ZOMBIE_DEFAULT_RADIUS,
  getChapterById,
} from './constants';
import type {
  BarrelState,
  CrateState,
  DoorState,
  GlassState,
  Particle,
  PlatformState,
  PreviewPath,
  Projectile,
  SwitchState,
  ZombieState,
} from './engineTypes';
import {
  circleIntersectsAABB,
  clamp,
  degToRad,
  normalize,
  reflect,
  segmentVsAABB,
  segmentVsCapsule,
  segmentVsCircle,
  segmentVsSegment,
} from './geometry';
import type { RayHit } from './geometry';
import { getLevelById } from './levels';
import { renderWorld } from './renderer';
import { getTotalStars, loadProgress, recordLevelClear } from './storage';
import type {
  AmmoType,
  GamePhase,
  HudSnapshot,
  LevelDef,
  PortalDef,
  ProgressState,
  RampDef,
  Vec2,
  WallDef,
} from './types';

export class RicochetGameEngine {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private onHudUpdate: (snap: HudSnapshot) => void;

  private rafId: number | null = null;
  private lastTs = 0;
  private time = 0;
  private hitstopTimer = 0;
  private settleTimer = 0;

  private phase: GamePhase = 'TITLE';
  private progress: ProgressState = loadProgress();
  private currentLevelDef: LevelDef = getLevelById(this.progress.unlockedLevel);

  private ammoLeft = 4;
  private ammoMax = 4;
  private ammoType: AmmoType = 'bullet';
  private hintActive = false;
  private starsEarned = 0;
  private nextProjId = 1;

  // Player & aiming
  private player: Vec2 = { x: 150, y: FLOOR_Y - 24 };
  private aimAngleRad = 0;
  private recoil = 0;
  private muzzleFlash = 0;
  private isAiming = false;
  private showHoverAim = false;
  private activePointerId: number | null = null;
  private pointerWorld: Vec2 | null = null;

  // Screen shake
  private shakeMag = 0;
  private shakeX = 0;
  private shakeY = 0;

  // World entities
  private walls: WallDef[] = [];
  private ramps: RampDef[] = [];
  private glass: GlassState[] = [];
  private crates: CrateState[] = [];
  private barrels: BarrelState[] = [];
  private zombies: ZombieState[] = [];
  private platforms: PlatformState[] = [];
  private switches: SwitchState[] = [];
  private doors: DoorState[] = [];
  private portals: PortalDef[] = [];
  private projectiles: Projectile[] = [];
  private particles: Particle[] = [];

  // Cached previews
  private previewPath: PreviewPath = { points: [], bounced: false };
  private hintPath: PreviewPath = { points: [], bounced: false };

  constructor(canvas: HTMLCanvasElement, onHudUpdate: (snap: HudSnapshot) => void) {
    this.canvas = canvas;
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Could not initialize 2D canvas context');
    this.ctx = context;
    this.onHudUpdate = onHudUpdate;

    this.canvas.width = VIRTUAL_WIDTH;
    this.canvas.height = VIRTUAL_HEIGHT;

    assetLoader.init();
    this.loadLevel(this.progress.unlockedLevel, false);
    this.bindEvents();
    this.emitHud();
    this.startLoop();
  }

  private bindEvents(): void {
    this.canvas.addEventListener('pointerdown', this.handlePointerDown);
    window.addEventListener('pointermove', this.handlePointerMove);
    window.addEventListener('pointerup', this.handlePointerUp);
    window.addEventListener('pointercancel', this.handlePointerCancel);
    window.addEventListener('blur', this.handleWindowBlur);
    window.addEventListener('keydown', this.handleKeyDown);
  }

  destroy(): void {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    this.canvas.removeEventListener('pointerdown', this.handlePointerDown);
    window.removeEventListener('pointermove', this.handlePointerMove);
    window.removeEventListener('pointerup', this.handlePointerUp);
    window.removeEventListener('pointercancel', this.handlePointerCancel);
    window.removeEventListener('blur', this.handleWindowBlur);
    window.removeEventListener('keydown', this.handleKeyDown);
  }

  private clientToWorld(clientX: number, clientY: number): Vec2 {
    const rect = this.canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return { x: VIRTUAL_WIDTH / 2, y: VIRTUAL_HEIGHT / 2 };
    return {
      x: ((clientX - rect.left) / rect.width) * VIRTUAL_WIDTH,
      y: ((clientY - rect.top) / rect.height) * VIRTUAL_HEIGHT,
    };
  }

  private getShoulderPos(): Vec2 {
    return { x: this.player.x, y: this.player.y + PLAYER_SHOULDER_OFFSET_Y };
  }

  private getMuzzlePos(angleRad: number): Vec2 {
    const s = this.getShoulderPos();
    return {
      x: s.x + Math.cos(angleRad) * PLAYER_MUZZLE_LENGTH,
      y: s.y + Math.sin(angleRad) * PLAYER_MUZZLE_LENGTH,
    };
  }

  private handlePointerDown = (e: PointerEvent): void => {
    if (this.phase !== 'PLAYING') return;
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    audio.unlock();

    this.activePointerId = e.pointerId;
    this.isAiming = true;
    const pt = this.clientToWorld(e.clientX, e.clientY);
    this.pointerWorld = pt;
    this.updateAimFromPoint(pt);
    e.preventDefault();
  };

  private handlePointerMove = (e: PointerEvent): void => {
    if (this.phase !== 'PLAYING') return;
    const pt = this.clientToWorld(e.clientX, e.clientY);
    if (this.isAiming && e.pointerId === this.activePointerId) {
      this.pointerWorld = pt;
      this.updateAimFromPoint(pt);
    } else if (e.pointerType === 'mouse') {
      this.showHoverAim = true;
      this.updateAimFromPoint(pt);
    }
  };

  private handlePointerUp = (e: PointerEvent): void => {
    if (!this.isAiming || e.pointerId !== this.activePointerId) return;
    const pt = this.clientToWorld(e.clientX, e.clientY);
    this.updateAimFromPoint(pt);
    this.isAiming = false;
    this.activePointerId = null;
    this.pointerWorld = null;
    this.fireShot();
  };

  private handlePointerCancel = (): void => {
    this.isAiming = false;
    this.activePointerId = null;
    this.pointerWorld = null;
  };

  private handleWindowBlur = (): void => {
    this.isAiming = false;
    this.activePointerId = null;
    this.pointerWorld = null;
  };

  private handleKeyDown = (e: KeyboardEvent): void => {
    if (e.repeat) return;
    if (e.key === 'Escape' || e.key === 'p' || e.key === 'P') {
      if (this.phase === 'PLAYING') this.setPhase('PAUSED');
      else if (this.phase === 'PAUSED') this.setPhase('PLAYING');
      else if (this.phase === 'LEVEL_SELECT') this.setPhase('TITLE');
    } else if ((e.key === 'r' || e.key === 'R') && (this.phase === 'PLAYING' || this.phase === 'PAUSED' || this.phase === 'GAME_OVER' || this.phase === 'VICTORY')) {
      this.retryLevel();
    } else if ((e.key === 'h' || e.key === 'H') && this.phase === 'PLAYING') {
      this.toggleHint();
    } else if (e.key === 'Enter' || e.key === ' ') {
      if (this.phase === 'TITLE') {
        e.preventDefault();
        this.startPlay(this.progress.unlockedLevel);
      } else if (this.phase === 'VICTORY' && this.currentLevelDef.id < TOTAL_LEVELS) {
        e.preventDefault();
        this.nextLevel();
      } else if (this.phase === 'GAME_OVER') {
        e.preventDefault();
        this.retryLevel();
      }
    }
  };

  private updateAimFromPoint(pt: Vec2): void {
    const s = this.getShoulderPos();
    const dx = pt.x - s.x;
    const dy = pt.y - s.y;
    if (Math.hypot(dx, dy) > 10) {
      this.aimAngleRad = Math.atan2(dy, dx);
    }
  }

  // ---- Public UI Control API ----

  setPhase(next: GamePhase): void {
    this.phase = next;
    this.isAiming = false;
    this.activePointerId = null;
    this.pointerWorld = null;
    this.emitHud();
  }

  startPlay(levelId?: number): boolean {
    audio.unlock();
    audio.playClick();
    const target = levelId ?? this.progress.unlockedLevel;
    // Strictly enforce sequential lock
    if (target > this.progress.unlockedLevel || target < 1 || target > TOTAL_LEVELS) {
      return false;
    }
    this.loadLevel(target, true);
    this.phase = 'PLAYING';
    this.emitHud();
    return true;
  }

  openLevelSelect(): void {
    audio.unlock();
    audio.playClick();
    this.phase = 'LEVEL_SELECT';
    this.isAiming = false;
    this.emitHud();
  }

  retryLevel(keepHint = false): void {
    audio.unlock();
    audio.playClick();
    this.loadLevel(this.currentLevelDef.id, !keepHint);
    if (keepHint) this.hintActive = true;
    this.phase = 'PLAYING';
    this.emitHud();
  }

  nextLevel(): void {
    // Strictly prevent skipping unless unlocked (current cleared)
    const nextId = this.currentLevelDef.id + 1;
    if (nextId > TOTAL_LEVELS || nextId > this.progress.unlockedLevel) return;
    audio.playClick();
    this.loadLevel(nextId, true);
    this.phase = 'PLAYING';
    this.emitHud();
  }

  toggleHint(): void {
    audio.unlock();
    audio.playClick();
    this.hintActive = !this.hintActive;
    this.emitHud();
  }

  toggleMute(): void {
    audio.toggleMute();
    this.emitHud();
  }

  private loadLevel(levelId: number, resetHint: boolean): void {
    const def = getLevelById(levelId);
    this.currentLevelDef = def;
    this.ammoMax = def.ammo;
    this.ammoLeft = def.ammo;
    this.ammoType = def.ammoType ?? 'bullet';
    this.player = { x: def.player.x, y: def.player.y };
    this.aimAngleRad = degToRad(clamp(def.hintAngle, -82, 82) * 0.25);
    this.recoil = 0;
    this.muzzleFlash = 0;
    this.shakeMag = 0;
    this.hitstopTimer = 0;
    this.settleTimer = 0;
    this.starsEarned = 0;
    if (resetHint) this.hintActive = false;

    this.walls = def.walls.map((w) => ({ ...w }));
    this.ramps = def.ramps.map((r) => ({ ...r }));
    this.glass = def.glass.map((g) => ({
      x: g.x,
      y: g.y,
      w: g.w,
      h: g.h,
      alive: true,
      hp: g.hp ?? 1,
    }));
    this.crates = def.crates.map((c) => ({
      x: c.x,
      y: c.y,
      w: c.w,
      h: c.h,
      vy: 0,
      hanging: Boolean(c.hanging),
      ropeTopY: c.ropeTopY ?? WALL_PAD,
      falling: !c.hanging,
      landed: false,
      squash: 0,
    }));
    this.barrels = def.barrels.map((b) => ({
      x: b.x,
      y: b.y,
      r: b.r ?? BARREL_DEFAULT_RADIUS,
      alive: true,
      detonateTimer: 0,
    }));
    this.zombies = def.zombies.map((z, idx) => ({
      x: z.x,
      y: z.y,
      r: z.r ?? ZOMBIE_DEFAULT_RADIUS,
      alive: true,
      shielded: Boolean(z.shielded),
      shieldDir: z.shieldDir ?? 'left',
      variant: z.variant ?? ((idx % 3) as 0 | 1 | 2),
      bobPhase: idx * 1.7,
      hitFlash: 0,
    }));
    this.platforms = (def.movingPlatforms ?? []).map((mp) => ({
      ...mp,
      currX: mp.x,
      currY: mp.y,
      dir: mp.phase ?? 0,
    }));
    this.switches = (def.switches ?? []).map((sw) => ({
      ...sw,
      r: sw.r ?? 22,
      triggered: false,
    }));
    this.doors = (def.doors ?? []).map((d) => ({
      ...d,
      openProgress: 0,
      targetOpen: false,
      currX: d.x,
      currY: d.y,
    }));
    this.portals = (def.portals ?? []).map((p) => ({ ...p }));
    this.projectiles = [];
    this.particles = [];

    this.recomputePreviews();
  }

  private fireShot(): void {
    if (this.phase !== 'PLAYING' || this.ammoLeft <= 0) return;

    this.ammoLeft -= 1;
    const isSaw = this.ammoType === 'saw';
    const speed = isSaw ? SAW_SPEED : BULLET_SPEED;
    const radius = isSaw ? SAW_RADIUS : BULLET_RADIUS;
    const muzzle = this.getMuzzlePos(this.aimAngleRad);

    this.projectiles.push({
      id: this.nextProjId++,
      x: muzzle.x,
      y: muzzle.y,
      vx: Math.cos(this.aimAngleRad) * speed,
      vy: Math.sin(this.aimAngleRad) * speed,
      radius,
      bounces: 0,
      maxBounces: MAX_BOUNCES,
      type: this.ammoType,
      alive: true,
      trail: [{ x: muzzle.x, y: muzzle.y }],
      rotation: 0,
      portalCooldown: 0,
      hitZombieIds: new Set<number>(),
    });

    this.recoil = 1;
    this.muzzleFlash = 1;
    this.shakeMag = Math.max(this.shakeMag, isSaw ? 6 : 4.5);
    this.settleTimer = 0.25;
    audio.playShot(isSaw);

    // Eject brass shell casing for regular bullets
    if (!isSaw) {
      this.particles.push({
        x: this.player.x + 8,
        y: this.player.y + PLAYER_SHOULDER_OFFSET_Y - 4,
        vx: -85 - Math.random() * 60,
        vy: -190 - Math.random() * 70,
        size: 4,
        color: '#facc15',
        alpha: 1,
        life: 0,
        maxLife: 0.7,
        gravity: 780,
        shape: 'casing',
        rotation: Math.random() * Math.PI,
        vRot: -12,
      });
    }

    this.spawnBurst(muzzle.x, muzzle.y, 7, '#fef08a', 170, 0.22);
    this.emitHud();
  }

  private emitHud(): void {
    const chapter = getChapterById(this.currentLevelDef.chapter);
    const zombiesLeft = this.zombies.reduce((acc, z) => acc + (z.alive ? 1 : 0), 0);
    this.onHudUpdate({
      phase: this.phase,
      levelId: this.currentLevelDef.id,
      chapterId: chapter.id,
      chapterName: chapter.name,
      levelName: this.currentLevelDef.name ?? `Level ${this.currentLevelDef.id}`,
      ammoLeft: this.ammoLeft,
      ammoMax: this.ammoMax,
      ammoType: this.ammoType,
      zombiesLeft,
      zombiesTotal: this.zombies.length,
      hintActive: this.hintActive,
      starsEarned: this.starsEarned,
      unlockedLevel: this.progress.unlockedLevel,
      totalStars: getTotalStars(this.progress.starsByLevel),
      isMuted: audio.isMuted(),
      starsByLevel: this.progress.starsByLevel,
      canNext: this.currentLevelDef.id < TOTAL_LEVELS && this.currentLevelDef.id + 1 <= this.progress.unlockedLevel,
    });
  }

  // ---- Main Simulation Loop ----

  private startLoop(): void {
    this.lastTs = performance.now();
    const tick = (now: number) => {
      const rawDt = (now - this.lastTs) / 1000;
      this.lastTs = now;
      const dt = Math.min(Math.max(rawDt, 0.001), 0.05);

      this.update(dt);
      this.render();
      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  private update(dt: number): void {
    this.time += dt;

    // Decaying recoil, muzzle flash & screen shake
    this.recoil = Math.max(0, this.recoil - dt * 6.5);
    this.muzzleFlash = Math.max(0, this.muzzleFlash - dt * 11);
    if (this.shakeMag > 0.1) {
      this.shakeX = (Math.random() - 0.5) * this.shakeMag * 2;
      this.shakeY = (Math.random() - 0.5) * this.shakeMag * 2;
      this.shakeMag *= Math.pow(0.04, dt);
    } else {
      this.shakeMag = 0;
      this.shakeX = 0;
      this.shakeY = 0;
    }

    if (this.phase === 'PAUSED' || this.phase === 'LEVEL_SELECT' || this.phase === 'TITLE') {
      // Gentle living background animations while idle
      this.updateParticles(dt * 0.6);
      this.recomputePreviews();
      return;
    }

    // Brief hitstop freeze frame on heavy kills & explosions
    if (this.hitstopTimer > 0) {
      this.hitstopTimer -= dt;
      this.updateParticles(dt * 0.25);
      return;
    }

    this.updatePlatforms(dt);
    this.updateDoors(dt);
    this.updateProjectiles(dt);
    this.updateBarrels(dt);
    this.updateCrates(dt);
    this.updateParticles(dt);

    for (const z of this.zombies) {
      if (z.hitFlash > 0) z.hitFlash -= dt;
    }

    this.recomputePreviews();

    if (this.phase === 'PLAYING') {
      this.checkWinLose(dt);
    }
  }

  private updatePlatforms(dt: number): void {
    for (const p of this.platforms) {
      const dist = Math.hypot(p.bx - p.ax, p.by - p.ay);
      if (dist < 1) continue;
      p.dir += (p.speed / dist) * dt;
      const t = 0.5 + 0.5 * Math.sin(p.dir);
      p.currX = p.ax + (p.bx - p.ax) * t;
      p.currY = p.ay + (p.by - p.ay) * t;
    }
  }

  private updateDoors(dt: number): void {
    for (const d of this.doors) {
      const target = d.targetOpen ? 1 : 0;
      if (Math.abs(d.openProgress - target) > 0.005) {
        d.openProgress += Math.sign(target - d.openProgress) * Math.min(Math.abs(target - d.openProgress), dt * 2.4);
      }
      d.currX = d.x + (d.openOffsetX ?? 0) * d.openProgress;
      d.currY = d.y + (d.openOffsetY ?? -d.h) * d.openProgress;
    }
  }

  private findSolidHit(p0: Vec2, p1: Vec2, radius: number): { hit: RayHit; metallic: boolean } | null {
    let best: RayHit | null = null;
    let metallic = false;

    const consider = (h: RayHit | null, isMetal: boolean) => {
      if (h && h.t >= 0 && (!best || h.t < best.t)) {
        best = h;
        metallic = isMetal;
      }
    };

    // Arena outer boundary box (inner faces)
    consider(segmentVsSegment(p0.x, p0.y, p1.x, p1.y, WALL_PAD + radius, WALL_PAD, WALL_PAD + radius, FLOOR_Y) ?
      (() => {
        const res = segmentVsSegment(p0.x, p0.y, p1.x, p1.y, WALL_PAD + radius, WALL_PAD, WALL_PAD + radius, FLOOR_Y);
        return res ? { t: res.t, point: res.point, normal: { x: 1, y: 0 } } : null;
      })() : null, true);
    consider((() => {
      const res = segmentVsSegment(p0.x, p0.y, p1.x, p1.y, VIRTUAL_WIDTH - WALL_PAD - radius, WALL_PAD, VIRTUAL_WIDTH - WALL_PAD - radius, FLOOR_Y);
      return res ? { t: res.t, point: res.point, normal: { x: -1, y: 0 } } : null;
    })(), true);
    consider((() => {
      const res = segmentVsSegment(p0.x, p0.y, p1.x, p1.y, WALL_PAD, WALL_PAD + radius, VIRTUAL_WIDTH - WALL_PAD, WALL_PAD + radius);
      return res ? { t: res.t, point: res.point, normal: { x: 0, y: 1 } } : null;
    })(), true);
    consider((() => {
      const res = segmentVsSegment(p0.x, p0.y, p1.x, p1.y, WALL_PAD, FLOOR_Y - radius, VIRTUAL_WIDTH - WALL_PAD, FLOOR_Y - radius);
      return res ? { t: res.t, point: res.point, normal: { x: 0, y: -1 } } : null;
    })(), false);

    // Static walls
    for (const w of this.walls) {
      const isMetal = w.kind === 'steel' || w.kind === 'pipe' || w.kind === 'bulkhead';
      consider(segmentVsAABB(p0, p1, w.x, w.y, w.w, w.h, radius), isMetal);
    }

    // Moving platforms
    for (const p of this.platforms) {
      consider(segmentVsAABB(p0, p1, p.currX, p.currY, p.w, p.h, radius), true);
    }

    // Sliding doors
    for (const d of this.doors) {
      consider(segmentVsAABB(p0, p1, d.currX, d.currY, d.w, d.h, radius), true);
    }

    // Angled steel ramps
    for (const r of this.ramps) {
      consider(segmentVsCapsule(p0, p1, r.x1, r.y1, r.x2, r.y2, (r.thickness ?? 18) * 0.5 + radius), true);
    }

    return best ? { hit: best, metallic } : null;
  }

  private tracePreview(angleRad: number): PreviewPath {
    const start = this.getMuzzlePos(angleRad);
    const dir = { x: Math.cos(angleRad), y: Math.sin(angleRad) };
    const maxLen = 1700;
    const end1 = { x: start.x + dir.x * maxLen, y: start.y + dir.y * maxLen };

    const solid1 = this.findSolidHit(start, end1, BULLET_RADIUS);
    if (!solid1) {
      return { points: [start, end1], bounced: false };
    }

    const hit1 = solid1.hit.point;
    const reflDir = normalize(reflect(dir, solid1.hit.normal));
    const bounceStart = { x: hit1.x + solid1.hit.normal.x * 2, y: hit1.y + solid1.hit.normal.y * 2 };
    const end2 = { x: bounceStart.x + reflDir.x * 950, y: bounceStart.y + reflDir.y * 950 };
    const solid2 = this.findSolidHit(bounceStart, end2, BULLET_RADIUS);

    return {
      points: [start, hit1, solid2 ? solid2.hit.point : end2],
      hitNormal: solid1.hit.normal,
      bounced: true,
    };
  }

  private recomputePreviews(): void {
    this.previewPath = this.tracePreview(this.aimAngleRad);
    this.hintPath = this.tracePreview(degToRad(this.currentLevelDef.hintAngle));
  }

  /**
   * Swept segment/circle raycast projectile advancement.
   * Handles up to 8 bounces per bullet with zero wall tunneling.
   */
  private updateProjectiles(dt: number): void {
    for (const proj of this.projectiles) {
      if (!proj.alive) continue;
      proj.rotation += dt * 18;
      if (proj.portalCooldown > 0) proj.portalCooldown -= dt;

      let remaining = dt;
      let guard = 0;

      while (remaining > 1e-5 && proj.alive && guard < 12) {
        guard++;
        const p0 = { x: proj.x, y: proj.y };
        const p1 = { x: proj.x + proj.vx * remaining, y: proj.y + proj.vy * remaining };

        // Check earliest solid surface reflection
        const solidRes = this.findSolidHit(p0, p1, proj.radius);
        const solidT = solidRes ? solidRes.hit.t : 2;

        // Check shielded zombie front shield deflection before piercing checks
        let shieldHit: { t: number; point: Vec2; normal: Vec2 } | null = null;
        for (const z of this.zombies) {
          if (!z.alive || !z.shielded) continue;
          const shieldX = z.shieldDir === 'left' ? z.x - z.r - 4 : z.x + z.r - 4;
          const sh = segmentVsAABB(p0, p1, shieldX, z.y - 28, 10, 52, proj.radius);
          if (sh && sh.t < solidT) {
            const incomingDot = proj.vx * sh.normal.x + proj.vy * sh.normal.y;
            if (incomingDot < 0 && (!shieldHit || sh.t < shieldHit.t)) {
              shieldHit = sh;
            }
          }
        }

        const bounceT = Math.min(solidT, shieldHit ? shieldHit.t : 2);
        const segEnd =
          bounceT <= 1
            ? { x: p0.x + (p1.x - p0.x) * bounceT, y: p0.y + (p1.y - p0.y) * bounceT }
            : p1;

        // 1. Glass shattering (passes cleanly through!)
        for (const g of this.glass) {
          if (!g.alive) continue;
          if (segmentVsAABB(p0, segEnd, g.x, g.y, g.w, g.h, proj.radius)) {
            g.hp -= 1;
            if (g.hp <= 0) {
              g.alive = false;
              audio.playGlassShatter();
              this.shakeMag = Math.max(this.shakeMag, 4.5);
              this.spawnGlassShards(g.x + g.w / 2, g.y + g.h / 2, g.h);
            }
          }
        }

        // 2. Rope cutting for hanging crates
        for (const c of this.crates) {
          if (!c.hanging) continue;
          const midX = c.x + c.w / 2;
          const cut = segmentVsSegment(p0.x, p0.y, segEnd.x, segEnd.y, midX, c.ropeTopY, midX, c.y);
          if (cut) {
            c.hanging = false;
            c.falling = true;
            c.vy = 45;
            audio.playCrateSmash();
            this.spawnBurst(cut.point.x, cut.point.y, 10, '#fde68a', 150, 0.35);
          }
        }

        // 3. Door switches
        for (const sw of this.switches) {
          if (sw.triggered) continue;
          if (segmentVsCircle(p0, segEnd, sw.x, sw.y, sw.r + proj.radius)) {
            sw.triggered = true;
            audio.playSwitch();
            this.spawnRing(sw.x, sw.y, '#34d399', 48);
            const door = this.doors.find((d) => d.id === sw.doorId);
            if (door) door.targetOpen = true;
          }
        }

        // 4. Explosive barrels
        for (const b of this.barrels) {
          if (!b.alive) continue;
          if (segmentVsCircle(p0, segEnd, b.x, b.y, b.r + proj.radius)) {
            this.explodeBarrel(b);
          }
        }

        // 5. Zombies (piercing shot slices right through!)
        let killedAny = false;
        this.zombies.forEach((z, idx) => {
          if (!z.alive || proj.hitZombieIds.has(idx)) return;
          if (segmentVsCircle(p0, segEnd, z.x, z.y, z.r + proj.radius)) {
            proj.hitZombieIds.add(idx);
            this.killZombie(z);
            killedAny = true;
          }
        });
        if (killedAny) this.emitHud();

        // 6. Teleporter portals (preserves velocity direction & speed)
        if (proj.portalCooldown <= 0) {
          let warped = false;
          for (const pt of this.portals) {
            const pr = pt.r ?? 28;
            if (segmentVsCircle(p0, segEnd, pt.x, pt.y, pr)) {
              const pair = this.portals.find((o) => o.id === pt.pairId);
              if (pair) {
                proj.x = pair.x;
                proj.y = pair.y;
                proj.trail = [{ x: pair.x, y: pair.y }];
                proj.portalCooldown = 0.24;
                audio.playPortal();
                this.spawnRing(pt.x, pt.y, pt.color === 'teal' ? '#2dd4bf' : '#fb923c', 52);
                this.spawnRing(pair.x, pair.y, pair.color === 'teal' ? '#2dd4bf' : '#fb923c', 56);
                remaining *= Math.max(0, 1 - 0.15);
                warped = true;
                break;
              }
            }
          }
          if (warped) continue;
        }

        // Move to impact or end of segment
        proj.x = segEnd.x;
        proj.y = segEnd.y;
        proj.trail.push({ x: proj.x, y: proj.y });
        if (proj.trail.length > (proj.type === 'saw' ? 14 : 18)) proj.trail.shift();

        if (bounceT <= 1) {
          const hit = shieldHit && shieldHit.t < solidT ? shieldHit : solidRes!.hit;
          const isMetallic = shieldHit ? true : solidRes!.metallic;
          const v = { x: proj.vx, y: proj.vy };
          const refl = reflect(v, hit.normal);
          proj.vx = refl.x;
          proj.vy = refl.y;
          // Nudge out along surface normal to eliminate double-collision
          proj.x = hit.point.x + hit.normal.x * 1.5;
          proj.y = hit.point.y + hit.normal.y * 1.5;
          proj.bounces += 1;

          audio.playRicochet(proj.bounces, isMetallic);
          this.spawnBurst(hit.point.x, hit.point.y, 6, isMetallic ? '#fef08a' : '#cbd5e1', 210, 0.22);
          this.spawnRing(hit.point.x, hit.point.y, '#fef08a', 20);

          if (proj.bounces >= proj.maxBounces) {
            proj.alive = false;
            this.spawnBurst(proj.x, proj.y, 9, '#f59e0b', 180, 0.25);
          }
          remaining *= Math.max(0, 1 - bounceT);
        } else {
          remaining = 0;
        }
      }
    }

    this.projectiles = this.projectiles.filter((p) => p.alive);
  }

  private updateBarrels(dt: number): void {
    for (const b of this.barrels) {
      if (!b.alive) continue;
      if (b.detonateTimer > 0) {
        b.detonateTimer -= dt;
        if (b.detonateTimer <= 0) {
          this.explodeBarrel(b);
        }
      }
    }
  }

  private explodeBarrel(b: BarrelState): void {
    if (!b.alive) return;
    b.alive = false;
    b.detonateTimer = 0;

    audio.playExplosion();
    this.shakeMag = Math.max(this.shakeMag, 14);
    this.hitstopTimer = Math.max(this.hitstopTimer, 0.048);

    // Fiery shockwave ring + layered explosion particles
    this.spawnRing(b.x, b.y, '#fde047', BARREL_BLAST_RADIUS * 0.96);
    this.spawnBurst(b.x, b.y, 26, '#f97316', 360, 0.55);
    this.spawnBurst(b.x, b.y, 16, '#fef08a', 250, 0.36);
    this.spawnSmoke(b.x, b.y, 12);

    // Kill zombies within blast radius (even shielded ones!)
    let killed = false;
    for (const z of this.zombies) {
      if (!z.alive) continue;
      if (Math.hypot(z.x - b.x, z.y - b.y) <= BARREL_BLAST_RADIUS + z.r * 0.5) {
        this.killZombie(z);
        killed = true;
      }
    }
    if (killed) this.emitHud();

    // Shatter nearby glass
    for (const g of this.glass) {
      if (!g.alive) continue;
      if (circleIntersectsAABB(b.x, b.y, BARREL_BLAST_RADIUS, g.x, g.y, g.w, g.h)) {
        g.alive = false;
        audio.playGlassShatter();
        this.spawnGlassShards(g.x + g.w / 2, g.y + g.h / 2, g.h);
      }
    }

    // Cut nearby hanging crate ropes
    for (const c of this.crates) {
      if (c.hanging && Math.hypot(c.x + c.w / 2 - b.x, c.y + c.h / 2 - b.y) <= BARREL_BLAST_RADIUS * 1.1) {
        c.hanging = false;
        c.falling = true;
        c.vy = 20;
      }
    }

    // Chain-reaction nearby barrels with juicy 90ms stagger!
    for (const other of this.barrels) {
      if (!other.alive || other === b || other.detonateTimer > 0) continue;
      if (Math.hypot(other.x - b.x, other.y - b.y) <= BARREL_BLAST_RADIUS + other.r) {
        other.detonateTimer = 0.095;
      }
    }
  }

  private updateCrates(dt: number): void {
    for (const c of this.crates) {
      if (c.squash > 0) c.squash = Math.max(0, c.squash - dt * 5);
      if (c.hanging || c.landed) continue;

      c.vy += GRAVITY * dt;
      const nextY = c.y + c.vy * dt;

      // Check zombies crushed beneath falling crate
      let killed = false;
      for (const z of this.zombies) {
        if (!z.alive) continue;
        if (circleIntersectsAABB(z.x, z.y, z.r * 0.9, c.x, nextY, c.w, c.h)) {
          this.killZombie(z);
          killed = true;
        }
      }
      if (killed) this.emitHud();

      // Smash barrels beneath falling crate
      for (const b of this.barrels) {
        if (!b.alive) continue;
        if (c.vy > 180 && circleIntersectsAABB(b.x, b.y, b.r * 0.85, c.x, nextY, c.w, c.h)) {
          this.explodeBarrel(b);
        }
      }

      // Check landing on floor or walls
      let floorLimit = FLOOR_Y;
      for (const w of this.walls) {
        if (c.x + c.w > w.x + 2 && c.x < w.x + w.w - 2 && w.y >= c.y + c.h - 6) {
          floorLimit = Math.min(floorLimit, w.y);
        }
      }

      if (nextY + c.h >= floorLimit) {
        c.y = floorLimit - c.h;
        if (c.vy > 160) {
          audio.playCrateSmash();
          this.shakeMag = Math.max(this.shakeMag, 8);
          this.hitstopTimer = Math.max(this.hitstopTimer, 0.032);
          c.squash = 1;
          this.spawnBurst(c.x + c.w / 2, floorLimit, 12, '#d9934c', 170, 0.35);
        }
        c.vy = 0;
        c.falling = false;
        c.landed = true;
      } else {
        c.y = nextY;
      }
    }
  }

  private killZombie(z: ZombieState): void {
    if (!z.alive) return;
    z.alive = false;
    audio.playZombieKill();
    this.hitstopTimer = Math.max(this.hitstopTimer, 0.028);
    this.shakeMag = Math.max(this.shakeMag, 5);
    this.spawnBurst(z.x, z.y - 6, 18, '#84cc16', 240, 0.48);
    this.spawnBurst(z.x, z.y - 6, 8, '#4d7c0f', 150, 0.42);
  }

  private checkWinLose(dt: number): void {
    const aliveZombies = this.zombies.some((z) => z.alive);
    if (!aliveZombies) {
      // Wait briefly so final explosion/splat plays out cleanly before Victory modal
      this.settleTimer += dt;
      if (this.settleTimer >= 0.62) {
        // Award 1-3 stars strictly based on remaining bullets
        const stars = this.ammoLeft >= Math.max(2, this.ammoMax - 1) ? 3 : this.ammoLeft >= 1 ? 2 : 1;
        this.starsEarned = stars;
        this.progress = recordLevelClear(this.progress, this.currentLevelDef.id, stars);
        this.phase = 'VICTORY';
        audio.playWin();
        this.emitHud();
      }
      return;
    }

    const activeAction =
      this.projectiles.length > 0 ||
      this.barrels.some((b) => b.alive && b.detonateTimer > 0) ||
      this.crates.some((c) => !c.hanging && !c.landed && Math.abs(c.vy) > 5);

    if (this.ammoLeft <= 0 && !activeAction) {
      this.settleTimer += dt;
      if (this.settleTimer >= 0.72) {
        this.phase = 'GAME_OVER';
        audio.playLose();
        this.emitHud();
      }
    } else {
      this.settleTimer = 0;
    }
  }

  // ---- Pooled Particle Helpers ----

  private spawnBurst(x: number, y: number, count: number, color: string, speed: number, maxLife: number): void {
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = (0.28 + Math.random() * 0.72) * speed;
      this.particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 40,
        size: 3 + Math.random() * 5.5,
        color,
        alpha: 1,
        life: 0,
        maxLife: maxLife * (0.65 + Math.random() * 0.55),
        gravity: 420,
        shape: Math.random() > 0.35 ? 'circle' : 'rect',
        rotation: Math.random() * Math.PI,
        vRot: (Math.random() - 0.5) * 14,
      });
    }
  }

  private spawnSmoke(x: number, y: number, count: number): void {
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 30 + Math.random() * 110;
      this.particles.push({
        x: x + (Math.random() - 0.5) * 28,
        y: y + (Math.random() - 0.5) * 28,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 55,
        size: 16 + Math.random() * 20,
        color: '#334155',
        alpha: 0.75,
        life: 0,
        maxLife: 0.7 + Math.random() * 0.45,
        gravity: -40,
        shape: 'circle',
        rotation: 0,
        vRot: 0,
      });
    }
  }

  private spawnGlassShards(x: number, y: number, spanH: number): void {
    for (let i = 0; i < 20; i++) {
      this.particles.push({
        x: x + (Math.random() - 0.5) * 16,
        y: y + (Math.random() - 0.5) * Math.min(spanH, 160),
        vx: (Math.random() - 0.2) * 320,
        vy: -140 + Math.random() * 220,
        size: 5 + Math.random() * 7,
        color: i % 2 === 0 ? '#bae6fd' : '#e0f2fe',
        alpha: 0.92,
        life: 0,
        maxLife: 0.55 + Math.random() * 0.35,
        gravity: 680,
        shape: 'shard',
        rotation: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 18,
      });
    }
  }

  private spawnRing(x: number, y: number, color: string, targetRadius: number): void {
    this.particles.push({
      x,
      y,
      vx: targetRadius * 4.5, // borrow vx to encode expansion speed
      vy: 0,
      size: 10,
      color,
      alpha: 0.95,
      life: 0,
      maxLife: 0.24,
      gravity: 0,
      shape: 'ring',
      rotation: 0,
      vRot: 0,
    });
  }

  private updateParticles(dt: number): void {
    for (const pt of this.particles) {
      pt.life += dt;
      const ratio = pt.life / pt.maxLife;
      pt.alpha = Math.max(0, 1 - ratio);

      if (pt.shape === 'ring') {
        pt.size += pt.vx * dt;
      } else {
        pt.vy += pt.gravity * dt;
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
        pt.rotation += pt.vRot * dt;
        if (pt.y > FLOOR_Y - pt.size && pt.gravity > 0) {
          pt.y = FLOOR_Y - pt.size;
          pt.vy *= -0.35;
          pt.vx *= 0.72;
        }
      }
    }
    this.particles = this.particles.filter((p) => p.life < p.maxLife);
  }

  private render(): void {
    renderWorld(this.ctx, {
      time: this.time,
      chapter: getChapterById(this.currentLevelDef.chapter),
      levelId: this.currentLevelDef.id,
      player: this.player,
      aimAngleRad: this.aimAngleRad,
      recoil: this.recoil,
      muzzleFlash: this.muzzleFlash,
      isAiming: this.phase === 'PLAYING' && this.isAiming,
      showHoverAim: this.phase === 'PLAYING' && this.showHoverAim && !this.isAiming,
      pointerWorld: this.pointerWorld,
      hintActive: this.hintActive,
      hintAngleRad: degToRad(this.currentLevelDef.hintAngle),
      previewPath: this.previewPath,
      hintPath: this.hintPath,
      walls: this.walls,
      ramps: this.ramps,
      glass: this.glass,
      crates: this.crates,
      barrels: this.barrels,
      zombies: this.zombies,
      platforms: this.platforms,
      switches: this.switches,
      doors: this.doors,
      portals: this.portals,
      projectiles: this.projectiles,
      particles: this.particles,
      shakeX: this.shakeX,
      shakeY: this.shakeY,
    });
  }
}

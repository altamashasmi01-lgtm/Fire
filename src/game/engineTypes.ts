import type {
  AmmoType,
  ChapterMeta,
  DoorDef,
  MovingPlatformDef,
  PortalDef,
  RampDef,
  SwitchDef,
  Vec2,
  WallDef,
} from './types';

export interface GlassState {
  x: number;
  y: number;
  w: number;
  h: number;
  alive: boolean;
  hp: number;
}

export interface CrateState {
  x: number;
  y: number;
  w: number;
  h: number;
  vy: number;
  hanging: boolean;
  ropeTopY: number;
  falling: boolean;
  landed: boolean;
  squash: number;
}

export interface BarrelState {
  x: number;
  y: number;
  r: number;
  alive: boolean;
  detonateTimer: number; // >0 means primed for staggered chain reaction
}

export interface ZombieState {
  x: number;
  y: number;
  r: number;
  alive: boolean;
  shielded: boolean;
  shieldDir: 'left' | 'right';
  variant: 0 | 1 | 2;
  bobPhase: number;
  hitFlash: number;
}

export interface PlatformState extends MovingPlatformDef {
  currX: number;
  currY: number;
  dir: number; // 0..1 oscillation phase
}

export interface SwitchState extends SwitchDef {
  r: number;
  triggered: boolean;
}

export interface DoorState extends DoorDef {
  openProgress: number; // 0..1
  targetOpen: boolean;
  currX: number;
  currY: number;
}

export interface Projectile {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  bounces: number;
  maxBounces: number;
  type: AmmoType;
  alive: boolean;
  trail: Vec2[];
  rotation: number;
  portalCooldown: number;
  hitZombieIds: Set<number>;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  alpha: number;
  life: number;
  maxLife: number;
  gravity: number;
  shape: 'circle' | 'rect' | 'shard' | 'ring' | 'casing';
  rotation: number;
  vRot: number;
}

export interface PreviewPath {
  points: Vec2[]; // [muzzle, hit1, end2]
  hitNormal?: Vec2;
  bounced: boolean;
}

export interface RenderWorldState {
  time: number;
  chapter: ChapterMeta;
  levelId: number;
  player: Vec2;
  aimAngleRad: number;
  recoil: number;
  muzzleFlash: number;
  isAiming: boolean;
  showHoverAim: boolean;
  pointerWorld: Vec2 | null;
  hintActive: boolean;
  hintAngleRad: number;
  previewPath: PreviewPath;
  hintPath: PreviewPath;
  walls: WallDef[];
  ramps: RampDef[];
  glass: GlassState[];
  crates: CrateState[];
  barrels: BarrelState[];
  zombies: ZombieState[];
  platforms: PlatformState[];
  switches: SwitchState[];
  doors: DoorState[];
  portals: PortalDef[];
  projectiles: Projectile[];
  particles: Particle[];
  shakeX: number;
  shakeY: number;
}

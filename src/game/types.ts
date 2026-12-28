export type GamePhase =
  | 'TITLE'
  | 'LEVEL_SELECT'
  | 'PLAYING'
  | 'PAUSED'
  | 'VICTORY'
  | 'GAME_OVER';

export type ChapterId = 1 | 2 | 3 | 4 | 5 | 6;

export type AmmoType = 'bullet' | 'saw';

export interface Vec2 {
  x: number;
  y: number;
}

export interface WallDef {
  x: number;
  y: number;
  w: number;
  h: number;
  kind?: 'brick' | 'concrete' | 'steel' | 'stone' | 'pipe' | 'bulkhead';
}

export interface RampDef {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  thickness?: number;
}

export interface GlassDef {
  x: number;
  y: number;
  w: number;
  h: number;
  hp?: number;
}

export interface CrateDef {
  x: number;
  y: number;
  w: number;
  h: number;
  hanging?: boolean;
  ropeTopY?: number;
}

export interface BarrelDef {
  x: number;
  y: number;
  r?: number;
}

export interface ZombieDef {
  x: number;
  y: number;
  r?: number;
  shielded?: boolean;
  shieldDir?: 'left' | 'right';
  variant?: 0 | 1 | 2;
}

export interface MovingPlatformDef {
  x: number;
  y: number;
  w: number;
  h: number;
  ax: number;
  ay: number;
  bx: number;
  by: number;
  speed: number;
  phase?: number;
}

export interface SwitchDef {
  id: string;
  x: number;
  y: number;
  r?: number;
  doorId: string;
}

export interface DoorDef {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  openOffsetX?: number;
  openOffsetY?: number;
}

export interface PortalDef {
  id: string;
  x: number;
  y: number;
  r?: number;
  pairId: string;
  color: 'teal' | 'amber';
}

/**
 * Clean JSON-serializable level format so starter levels and generated levels
 * share an identical schema and can be replaced batch by batch.
 */
export interface LevelDef {
  id: number;
  chapter: ChapterId;
  name?: string;
  ammo: number;
  ammoType?: AmmoType;
  player: Vec2;
  walls: WallDef[];
  ramps: RampDef[];
  glass: GlassDef[];
  crates: CrateDef[];
  barrels: BarrelDef[];
  zombies: ZombieDef[];
  hintAngle: number; // Degrees: 0 = right, -90 = up, 90 = down
  movingPlatforms?: MovingPlatformDef[];
  switches?: SwitchDef[];
  doors?: DoorDef[];
  portals?: PortalDef[];
}

export interface ChapterMeta {
  id: ChapterId;
  name: string;
  startLevel: number;
  endLevel: number;
  mechanics: string;
  accent: string;
  skyTop: string;
  skyBottom: string;
  horizonGlow: string;
  wallFill: string;
  wallEdge: string;
  floorFill: string;
  bgKey: string;
}

export interface ProgressState {
  unlockedLevel: number;
  starsByLevel: Record<number, number>;
}

export interface HudSnapshot {
  phase: GamePhase;
  levelId: number;
  chapterId: ChapterId;
  chapterName: string;
  levelName: string;
  ammoLeft: number;
  ammoMax: number;
  ammoType: AmmoType;
  zombiesLeft: number;
  zombiesTotal: number;
  hintActive: boolean;
  starsEarned: number;
  unlockedLevel: number;
  totalStars: number;
  isMuted: boolean;
  starsByLevel: Record<number, number>;
  canNext: boolean;
}

import type { ChapterId, ChapterMeta } from './types';

export const VIRTUAL_WIDTH = 1280;
export const VIRTUAL_HEIGHT = 720;

export const TOTAL_LEVELS = 300;
export const LEVELS_PER_CHAPTER = 50;
export const MAX_BOUNCES = 8;

export const BULLET_SPEED = 1180;
export const BULLET_RADIUS = 5;
export const SAW_SPEED = 860;
export const SAW_RADIUS = 13;

export const GRAVITY = 960;
export const BARREL_DEFAULT_RADIUS = 22;
export const BARREL_BLAST_RADIUS = 138;
export const ZOMBIE_DEFAULT_RADIUS = 24;
export const PLAYER_SHOULDER_OFFSET_Y = -20;
export const PLAYER_MUZZLE_LENGTH = 36;

export const FLOOR_Y = 668;
export const WALL_PAD = 28;

export const STORAGE_KEYS = {
  unlockedLevel: 'unlockedLevel',
  starsByLevel: 'starsByLevel',
  muted: 'ricochetDeadMuted',
} as const;

export const CHAPTERS: ChapterMeta[] = [
  {
    id: 1,
    name: 'City Street',
    startLevel: 1,
    endLevel: 50,
    mechanics: 'Walls & explosive barrels',
    accent: '#f59e0b',
    skyTop: '#161b33',
    skyBottom: '#3c2a3e',
    horizonGlow: '#d97736',
    wallFill: '#4a3531',
    wallEdge: '#271a18',
    floorFill: '#2f2930',
    bgKey: 'city_street',
  },
  {
    id: 2,
    name: 'Factory',
    startLevel: 51,
    endLevel: 100,
    mechanics: 'Steel ramps & falling crates',
    accent: '#fb923c',
    skyTop: '#1c1d24',
    skyBottom: '#3b2d26',
    horizonGlow: '#c2612b',
    wallFill: '#42464f',
    wallEdge: '#1e2128',
    floorFill: '#2a2d33',
    bgKey: 'factory',
  },
  {
    id: 3,
    name: 'Graveyard',
    startLevel: 101,
    endLevel: 150,
    mechanics: 'Breakable glass & shielded zombies',
    accent: '#34d399',
    skyTop: '#0d1b24',
    skyBottom: '#1d3738',
    horizonGlow: '#3d7068',
    wallFill: '#3b4846',
    wallEdge: '#1c2524',
    floorFill: '#222d29',
    bgKey: 'graveyard',
  },
  {
    id: 4,
    name: 'Subway',
    startLevel: 151,
    endLevel: 200,
    mechanics: 'Moving platforms & door switches',
    accent: '#eab308',
    skyTop: '#141b22',
    skyBottom: '#242e38',
    horizonGlow: '#6b7280',
    wallFill: '#3f4b56',
    wallEdge: '#1b222a',
    floorFill: '#262b30',
    bgKey: 'subway',
  },
  {
    id: 5,
    name: 'Rooftops',
    startLevel: 201,
    endLevel: 250,
    mechanics: 'Bouncing saw blades & special ammo',
    accent: '#f43f5e',
    skyTop: '#1e1938',
    skyBottom: '#5a3142',
    horizonGlow: '#e17055',
    wallFill: '#453e4f',
    wallEdge: '#201b28',
    floorFill: '#2b2833',
    bgKey: 'rooftops',
  },
  {
    id: 6,
    name: 'Secret Lab',
    startLevel: 251,
    endLevel: 300,
    mechanics: 'Teleporter portals & all hazards',
    accent: '#2dd4bf',
    skyTop: '#0b1824',
    skyBottom: '#163547',
    horizonGlow: '#1f7a8c',
    wallFill: '#334857',
    wallEdge: '#15222c',
    floorFill: '#1f2e3a',
    bgKey: 'secret_lab',
  },
];

export function getChapterForLevel(levelId: number): ChapterMeta {
  const idx = Math.max(0, Math.min(CHAPTERS.length - 1, Math.floor((levelId - 1) / LEVELS_PER_CHAPTER)));
  return CHAPTERS[idx];
}

export function getChapterById(id: ChapterId): ChapterMeta {
  return CHAPTERS[Math.max(0, Math.min(CHAPTERS.length - 1, id - 1))];
}

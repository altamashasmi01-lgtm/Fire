import {
  BARREL_DEFAULT_RADIUS,
  FLOOR_Y,
  TOTAL_LEVELS,
  ZOMBIE_DEFAULT_RADIUS,
  getChapterForLevel,
} from './constants';
import { createRng, radToDeg } from './geometry';
import type {
  BarrelDef,
  ChapterId,
  CrateDef,
  DoorDef,
  GlassDef,
  LevelDef,
  MovingPlatformDef,
  PortalDef,
  RampDef,
  SwitchDef,
  WallDef,
  ZombieDef,
} from './types';

/**
 * 10 handcrafted, mathematically verified starter levels (JSON-compatible schema).
 * Replace any generated level (11-300) batch by batch by adding entries here.
 */
export const STARTER_LEVELS: LevelDef[] = [
  // Level 1: Warm-up direct shot into explosive barrel between two zombies
  {
    id: 1,
    chapter: 1,
    name: 'First Contact',
    ammo: 4,
    player: { x: 150, y: FLOOR_Y - 24 },
    walls: [
      { x: 650, y: 500, w: 300, h: 24, kind: 'concrete' },
    ],
    ramps: [],
    glass: [],
    crates: [],
    barrels: [
      { x: 845, y: FLOOR_Y - BARREL_DEFAULT_RADIUS },
    ],
    zombies: [
      { x: 760, y: FLOOR_Y - ZOMBIE_DEFAULT_RADIUS, variant: 0 },
      { x: 930, y: FLOOR_Y - ZOMBIE_DEFAULT_RADIUS, variant: 1 },
    ],
    hintAngle: 1.8,
  },

  // Level 2: Classic overhead beam bank shot over a brick bunker wall
  {
    id: 2,
    chapter: 1,
    name: 'Bank Shot',
    ammo: 4,
    player: { x: 150, y: FLOOR_Y - 24 },
    walls: [
      { x: 520, y: 458, w: 40, h: 210, kind: 'brick' },
      { x: 460, y: 320, w: 300, h: 32, kind: 'steel' },
    ],
    ramps: [],
    glass: [],
    crates: [],
    barrels: [
      { x: 1042, y: FLOOR_Y - BARREL_DEFAULT_RADIUS },
    ],
    zombies: [
      { x: 992, y: FLOOR_Y - ZOMBIE_DEFAULT_RADIUS, variant: 0 },
      { x: 1092, y: FLOOR_Y - ZOMBIE_DEFAULT_RADIUS, variant: 2 },
    ],
    hintAngle: -32.3,
  },

  // Level 3: Chain-reaction barrel domino alley
  {
    id: 3,
    chapter: 1,
    name: 'Domino Alley',
    ammo: 4,
    player: { x: 130, y: FLOOR_Y - 24 },
    walls: [
      { x: 420, y: 510, w: 120, h: 26, kind: 'brick' },
      { x: 860, y: 480, w: 220, h: 26, kind: 'concrete' },
    ],
    ramps: [],
    glass: [],
    crates: [],
    barrels: [
      { x: 580, y: FLOOR_Y - BARREL_DEFAULT_RADIUS },
      { x: 695, y: FLOOR_Y - BARREL_DEFAULT_RADIUS },
      { x: 810, y: FLOOR_Y - BARREL_DEFAULT_RADIUS },
      { x: 925, y: FLOOR_Y - BARREL_DEFAULT_RADIUS },
    ],
    zombies: [
      { x: 638, y: FLOOR_Y - ZOMBIE_DEFAULT_RADIUS, variant: 0 },
      { x: 752, y: FLOOR_Y - ZOMBIE_DEFAULT_RADIUS, variant: 1 },
      { x: 868, y: FLOOR_Y - ZOMBIE_DEFAULT_RADIUS, variant: 2 },
      { x: 985, y: FLOOR_Y - ZOMBIE_DEFAULT_RADIUS, variant: 0 },
    ],
    hintAngle: 2.8,
  },

  // Level 4: 45-degree angled steel ramp vertical drop
  {
    id: 4,
    chapter: 1,
    name: 'Corner Office',
    ammo: 4,
    player: { x: 170, y: 236 },
    walls: [
      { x: 96, y: 260, w: 160, h: 32, kind: 'steel' },
      { x: 540, y: 310, w: 40, h: 358, kind: 'brick' },
    ],
    ramps: [
      { x1: 840, y1: 146, x2: 980, y2: 286, thickness: 18 },
    ],
    glass: [
      { x: 840, y: 440, w: 140, h: 18, hp: 1 },
    ],
    crates: [],
    barrels: [
      { x: 910, y: FLOOR_Y - BARREL_DEFAULT_RADIUS },
    ],
    zombies: [
      { x: 910, y: 416, variant: 1 },
      { x: 840, y: FLOOR_Y - ZOMBIE_DEFAULT_RADIUS, variant: 0 },
      { x: 980, y: FLOOR_Y - ZOMBIE_DEFAULT_RADIUS, variant: 2 },
    ],
    hintAngle: 0,
  },

  // Level 5: Rope-cut falling crate crushing zombies behind a bunker wall
  {
    id: 5,
    chapter: 1,
    name: 'Dead Drop',
    ammo: 4,
    player: { x: 140, y: FLOOR_Y - 24 },
    walls: [
      { x: 640, y: 548, w: 38, h: 120, kind: 'concrete' },
      { x: 582, y: 352, w: 72, h: 22, kind: 'steel' },
    ],
    ramps: [],
    glass: [],
    crates: [
      { x: 758, y: 254, w: 80, h: 58, hanging: true, ropeTopY: 28 },
    ],
    barrels: [],
    zombies: [
      { x: 618, y: 328, variant: 2 },
      { x: 774, y: FLOOR_Y - ZOMBIE_DEFAULT_RADIUS, variant: 0 },
      { x: 826, y: FLOOR_Y - ZOMBIE_DEFAULT_RADIUS, variant: 1 },
    ],
    hintAngle: -32.8,
  },

  // Level 6: Shatter through double breakable glass walls
  {
    id: 6,
    chapter: 1,
    name: 'Shatter Alley',
    ammo: 4,
    player: { x: 140, y: FLOOR_Y - 24 },
    walls: [
      { x: 530, y: 380, w: 40, h: 74, kind: 'brick' },
      { x: 940, y: 380, w: 40, h: 74, kind: 'brick' },
    ],
    ramps: [],
    glass: [
      { x: 540, y: 454, w: 20, h: 214, hp: 1 },
      { x: 950, y: 454, w: 20, h: 214, hp: 1 },
    ],
    crates: [],
    barrels: [
      { x: 790, y: FLOOR_Y - BARREL_DEFAULT_RADIUS },
    ],
    zombies: [
      { x: 710, y: FLOOR_Y - ZOMBIE_DEFAULT_RADIUS, variant: 0 },
      { x: 865, y: FLOOR_Y - ZOMBIE_DEFAULT_RADIUS, variant: 1 },
      { x: 1085, y: FLOOR_Y - ZOMBIE_DEFAULT_RADIUS, variant: 2 },
    ],
    hintAngle: 1.5,
  },

  // Level 7: Ceiling + right wall double bank shot behind a shielded zombie
  {
    id: 7,
    chapter: 1,
    name: 'Back Alley Ambush',
    ammo: 5,
    player: { x: 140, y: FLOOR_Y - 24 },
    walls: [
      { x: 460, y: 420, w: 180, h: 26, kind: 'concrete' },
    ],
    ramps: [],
    glass: [],
    crates: [],
    barrels: [
      { x: 810, y: FLOOR_Y - BARREL_DEFAULT_RADIUS },
    ],
    zombies: [
      { x: 720, y: FLOOR_Y - ZOMBIE_DEFAULT_RADIUS, shielded: true, shieldDir: 'left', variant: 1 },
      { x: 890, y: FLOOR_Y - ZOMBIE_DEFAULT_RADIUS, variant: 0 },
    ],
    hintAngle: -38,
  },

  // Level 8: Double 45-degree steel ramp Z-bounce to high catwalk
  {
    id: 8,
    chapter: 1,
    name: 'Steel Canyon',
    ammo: 4,
    player: { x: 140, y: 600 },
    walls: [
      { x: 84, y: 624, w: 120, h: 44, kind: 'concrete' },
      { x: 660, y: 340, w: 40, h: 328, kind: 'steel' },
      { x: 740, y: 254, w: 340, h: 28, kind: 'steel' },
    ],
    ramps: [
      { x1: 500, y1: 660, x2: 640, y2: 520, thickness: 18 },
      { x1: 480, y1: 280, x2: 640, y2: 120, thickness: 18 },
    ],
    glass: [],
    crates: [],
    barrels: [
      { x: 910, y: 232 },
    ],
    zombies: [
      { x: 815, y: 230, variant: 0 },
      { x: 1005, y: 230, variant: 2 },
    ],
    hintAngle: 0,
  },

  // Level 9: Beam bank shot piercing ledge zombie + shattering glass into barrel
  {
    id: 9,
    chapter: 1,
    name: 'Glass Ricochet',
    ammo: 5,
    player: { x: 140, y: FLOOR_Y - 24 },
    walls: [
      { x: 345, y: 462, w: 96, h: 22, kind: 'concrete' },
      { x: 380, y: 250, w: 440, h: 30, kind: 'steel' },
      { x: 670, y: 510, w: 36, h: 158, kind: 'brick' },
    ],
    ramps: [],
    glass: [
      { x: 810, y: 360, w: 20, h: 308, hp: 1 },
    ],
    crates: [],
    barrels: [
      { x: 984, y: FLOOR_Y - BARREL_DEFAULT_RADIUS },
    ],
    zombies: [
      { x: 393, y: 438, variant: 1 },
      { x: 920, y: FLOOR_Y - ZOMBIE_DEFAULT_RADIUS, variant: 0 },
      { x: 1045, y: FLOOR_Y - ZOMBIE_DEFAULT_RADIUS, variant: 2 },
    ],
    hintAngle: -40,
  },

  // Level 10: Starter finale combining glass, crate drop, shield, ramp & barrel
  {
    id: 10,
    chapter: 1,
    name: 'Warehouse Finale',
    ammo: 5,
    player: { x: 130, y: 236 },
    walls: [
      { x: 60, y: 260, w: 150, h: 30, kind: 'steel' },
      { x: 374, y: 28, w: 32, h: 102, kind: 'concrete' },
      { x: 374, y: 310, w: 32, h: 358, kind: 'concrete' },
      { x: 760, y: 420, w: 190, h: 24, kind: 'steel' },
    ],
    ramps: [
      { x1: 960, y1: 136, x2: 1120, y2: 296, thickness: 18 },
    ],
    glass: [
      { x: 380, y: 130, w: 20, h: 180, hp: 1 },
      { x: 950, y: 422, w: 180, h: 18, hp: 1 },
    ],
    crates: [
      { x: 522, y: 280, w: 78, h: 58, hanging: true, ropeTopY: 28 },
    ],
    barrels: [
      { x: 1040, y: FLOOR_Y - BARREL_DEFAULT_RADIUS },
    ],
    zombies: [
      { x: 560, y: FLOOR_Y - ZOMBIE_DEFAULT_RADIUS, shielded: true, shieldDir: 'left', variant: 1 },
      { x: 968, y: FLOOR_Y - ZOMBIE_DEFAULT_RADIUS, variant: 0 },
      { x: 1112, y: FLOOR_Y - ZOMBIE_DEFAULT_RADIUS, variant: 2 },
    ],
    hintAngle: 0,
  },
];

const STARTER_MAP = new Map<number, LevelDef>();
for (const lvl of STARTER_LEVELS) {
  STARTER_MAP.set(lvl.id, lvl);
}

const CHAPTER_LABELS: Record<ChapterId, string[]> = {
  1: ['Alley', 'Crossfire', 'Corner', 'Overpass', 'Depot'],
  2: ['Foundry', 'Conveyor', 'Boiler', 'Press', 'Assembly'],
  3: ['Crypt', 'Belfry', 'Vault', 'Mausoleum', 'Hollow'],
  4: ['Platform', 'Tunnel', 'Turnstile', 'Junction', 'Concourse'],
  5: ['Skyline', 'Antenna', 'Helipad', 'Penthouse', 'Spire'],
  6: ['Airlock', 'Chamber', 'Core', 'Reactor', 'Bunker'],
};

function aimAngleDeg(fromX: number, fromY: number, toX: number, toY: number): number {
  return Number(radToDeg(Math.atan2(toY - fromY, toX - fromX)).toFixed(1));
}

function generateLevel(id: number): LevelDef {
  const chapterMeta = getChapterForLevel(id);
  const chapter = chapterMeta.id;
  const idxInChapter = (id - 1) % 50; // 0..49
  const rng = createRng(id * 7919 + chapter * 104729);
  const tier = Math.floor(idxInChapter / 10); // 0..4 difficulty ramp

  const walls: WallDef[] = [];
  const ramps: RampDef[] = [];
  const glass: GlassDef[] = [];
  const crates: CrateDef[] = [];
  const barrels: BarrelDef[] = [];
  const zombies: ZombieDef[] = [];
  const movingPlatforms: MovingPlatformDef[] = [];
  const switches: SwitchDef[] = [];
  const doors: DoorDef[] = [];
  const portals: PortalDef[] = [];

  const names = CHAPTER_LABELS[chapter];
  const levelName = `${names[idxInChapter % names.length]} ${idxInChapter + 1}`;

  // Player elevation varies smoothly for visual variety
  const elevatedPlayer = idxInChapter % 4 === 1 || (chapter === 5 && idxInChapter % 2 === 0);
  const playerY = elevatedPlayer ? 250 + Math.round(rng() * 140) : FLOOR_Y - 24;
  const playerX = 120 + Math.round(rng() * 45);
  const shoulderX = playerX;
  const shoulderY = playerY - 20;

  if (elevatedPlayer) {
    walls.push({
      x: playerX - 64,
      y: playerY + 24,
      w: 146,
      h: 28,
      kind: chapter === 3 ? 'stone' : 'steel',
    });
  }

  let hintAngle = 0;
  let ammo = Math.min(7, 4 + Math.floor(tier / 2) + (idxInChapter % 3 === 0 ? 1 : 0));
  const ammoType = chapter === 5 ? 'saw' : 'bullet';

  const wallKind: WallDef['kind'] =
    chapter === 1 ? 'brick' :
    chapter === 2 ? 'steel' :
    chapter === 3 ? 'stone' :
    chapter === 4 ? 'concrete' :
    chapter === 5 ? 'pipe' : 'bulkhead';

  if (chapter === 1) {
    // City Street: walls & explosive barrel chains
    const pattern = idxInChapter % 3;
    if (pattern === 0) {
      // Overhead beam ricochet into barrel + zombies behind low wall
      const wallX = 480 + Math.round(rng() * 110);
      const wallH = 160 + Math.round(rng() * 75);
      walls.push({ x: wallX, y: FLOOR_Y - wallH, w: 38, h: wallH, kind: wallKind });
      const beamY = 230 + Math.round(rng() * 90);
      const beamX = wallX - 90;
      const beamW = 280 + Math.round(rng() * 80);
      walls.push({ x: beamX, y: beamY, w: beamW, h: 30, kind: 'steel' });

      const hitX = beamX + beamW * 0.45;
      const hitY = beamY + 30;
      hintAngle = aimAngleDeg(shoulderX, shoulderY, hitX, hitY);
      const slope = (hitY - shoulderY) / Math.max(1, hitX - shoulderX);
      const landX = Math.max(wallX + 120, Math.min(1110, hitX + (FLOOR_Y - 22 - hitY) / Math.max(0.25, Math.abs(slope))));

      barrels.push({ x: landX, y: FLOOR_Y - BARREL_DEFAULT_RADIUS });
      zombies.push({ x: Math.max(wallX + 75, landX - 68), y: FLOOR_Y - ZOMBIE_DEFAULT_RADIUS, variant: 0 });
      zombies.push({ x: Math.min(1180, landX + 68), y: FLOOR_Y - ZOMBIE_DEFAULT_RADIUS, variant: 1 });
      if (tier >= 1) {
        barrels.push({ x: Math.min(1195, landX + 120), y: FLOOR_Y - BARREL_DEFAULT_RADIUS });
        zombies.push({ x: Math.min(1205, landX - 125), y: FLOOR_Y - ZOMBIE_DEFAULT_RADIUS, variant: 2 });
      }
    } else if (pattern === 1) {
      // Barrel chain domino line
      const startX = 520 + Math.round(rng() * 90);
      const count = 2 + Math.min(3, 1 + Math.floor(tier / 2));
      for (let i = 0; i < count; i++) {
        const bx = Math.min(1140, startX + i * 116);
        barrels.push({ x: bx, y: FLOOR_Y - BARREL_DEFAULT_RADIUS });
        zombies.push({ x: Math.min(1190, bx + 56), y: FLOOR_Y - ZOMBIE_DEFAULT_RADIUS, variant: (i % 3) as 0 | 1 | 2 });
      }
      if (tier >= 2) {
        walls.push({ x: 400, y: 310, w: 180, h: 26, kind: 'concrete' });
        zombies.push({ x: 490, y: 286, variant: 2 });
      }
      hintAngle = aimAngleDeg(shoulderX, shoulderY, barrels[0].x, barrels[0].y);
    } else {
      // Elevated zombie ledge + wall bounce back into barrel
      const ledgeY = 360 + Math.round(rng() * 90);
      const ledgeX = 640 + Math.round(rng() * 140);
      walls.push({ x: ledgeX, y: ledgeY, w: 280, h: 28, kind: wallKind });
      const bX = ledgeX + 140;
      barrels.push({ x: bX, y: ledgeY - BARREL_DEFAULT_RADIUS });
      zombies.push({ x: ledgeX + 70, y: ledgeY - ZOMBIE_DEFAULT_RADIUS, variant: 0 });
      zombies.push({ x: ledgeX + 210, y: ledgeY - ZOMBIE_DEFAULT_RADIUS, variant: 1 });
      barrels.push({ x: ledgeX + 110, y: FLOOR_Y - BARREL_DEFAULT_RADIUS });
      zombies.push({ x: ledgeX + 190, y: FLOOR_Y - ZOMBIE_DEFAULT_RADIUS, variant: 2 });
      hintAngle = aimAngleDeg(shoulderX, shoulderY, bX, ledgeY - BARREL_DEFAULT_RADIUS);
    }
  } else if (chapter === 2) {
    // Factory: angled steel ramps & falling crates
    const useDoubleRamp = idxInChapter % 2 === 0;
    const targetX = 820 + Math.round(rng() * 180);

    if (useDoubleRamp) {
      const rampY = 170 + Math.round(rng() * 90);
      walls.push({ x: 490, y: 360, w: 38, h: FLOOR_Y - 360, kind: 'steel' });
      // Ramp angled to deflect shot downward
      ramps.push({ x1: targetX - 75, y1: rampY - 75, x2: targetX + 75, y2: rampY + 75, thickness: 18 });
      // Crate hanging slightly right of divider? Put barrel below ramp
      barrels.push({ x: targetX, y: FLOOR_Y - BARREL_DEFAULT_RADIUS });
      zombies.push({ x: targetX - 70, y: FLOOR_Y - ZOMBIE_DEFAULT_RADIUS, variant: 0 });
      zombies.push({ x: targetX + 70, y: FLOOR_Y - ZOMBIE_DEFAULT_RADIUS, variant: 2 });
      if (tier >= 1) {
        crates.push({ x: targetX - 210, y: 240, w: 74, h: 56, hanging: true, ropeTopY: 28 });
        zombies.push({ x: targetX - 173, y: FLOOR_Y - ZOMBIE_DEFAULT_RADIUS, variant: 1 });
      }
      hintAngle = aimAngleDeg(shoulderX, shoulderY, targetX, rampY);
    } else {
      // Rope-cut falling crate puzzle over shielded/bunkered zombies
      const bunkerX = 560 + Math.round(rng() * 90);
      walls.push({ x: bunkerX, y: FLOOR_Y - 125, w: 36, h: 125, kind: 'steel' });
      const crateX = bunkerX + 120;
      const crateY = 230 + Math.round(rng() * 60);
      crates.push({ x: crateX, y: crateY, w: 80, h: 58, hanging: true, ropeTopY: 28 });
      zombies.push({ x: crateX + 20, y: FLOOR_Y - ZOMBIE_DEFAULT_RADIUS, variant: 0 });
      zombies.push({ x: crateX + 64, y: FLOOR_Y - ZOMBIE_DEFAULT_RADIUS, variant: 1 });

      const secondX = Math.min(1090, crateX + 230);
      crates.push({ x: secondX, y: crateY + 20, w: 74, h: 56, hanging: true, ropeTopY: 28 });
      zombies.push({ x: secondX + 36, y: FLOOR_Y - ZOMBIE_DEFAULT_RADIUS, variant: 2 });
      barrels.push({ x: secondX - 58, y: FLOOR_Y - BARREL_DEFAULT_RADIUS });

      hintAngle = aimAngleDeg(shoulderX, shoulderY, crateX + 40, crateY - 60);
    }
  } else if (chapter === 3) {
    // Graveyard: breakable glass walls & shielded zombies
    const g1X = 480 + Math.round(rng() * 70);
    const g2X = g1X + 260 + Math.round(rng() * 60);
    walls.push({ x: g1X - 10, y: 28, w: 40, h: 310, kind: 'stone' });
    glass.push({ x: g1X, y: 338, w: 20, h: FLOOR_Y - 338, hp: 1 });

    glass.push({ x: g2X, y: 420, w: 20, h: FLOOR_Y - 420, hp: 1 });
    walls.push({ x: g2X - 10, y: 370, w: 40, h: 50, kind: 'stone' });

    const barrelX = g1X + 145;
    barrels.push({ x: barrelX, y: FLOOR_Y - BARREL_DEFAULT_RADIUS });
    zombies.push({ x: barrelX - 64, y: FLOOR_Y - ZOMBIE_DEFAULT_RADIUS, shielded: true, shieldDir: 'left', variant: 1 });
    zombies.push({ x: Math.min(g2X - 42, barrelX + 76), y: FLOOR_Y - ZOMBIE_DEFAULT_RADIUS, variant: 0 });
    zombies.push({ x: Math.min(1170, g2X + 120), y: FLOOR_Y - ZOMBIE_DEFAULT_RADIUS, shielded: tier >= 1, shieldDir: 'left', variant: 2 });
    if (tier >= 2) {
      barrels.push({ x: Math.min(1110, g2X + 64), y: FLOOR_Y - BARREL_DEFAULT_RADIUS });
    }
    hintAngle = aimAngleDeg(shoulderX, shoulderY, barrelX, FLOOR_Y - BARREL_DEFAULT_RADIUS);
  } else if (chapter === 4) {
    // Subway: moving platforms & door switches
    const doorId = `door_${id}`;
    const doorX = 760 + Math.round(rng() * 60);
    walls.push({ x: doorX, y: 28, w: 34, h: 340, kind: 'concrete' });
    doors.push({
      id: doorId,
      x: doorX + 4,
      y: 368,
      w: 26,
      h: FLOOR_Y - 368,
      openOffsetX: 0,
      openOffsetY: -(FLOOR_Y - 368) + 20,
    });

    const swX = 520 + Math.round(rng() * 140);
    const swY = 170 + Math.round(rng() * 90);
    switches.push({ id: `sw_${id}`, x: swX, y: swY, r: 22, doorId });

    const platX = 430 + Math.round(rng() * 100);
    movingPlatforms.push({
      x: platX,
      y: 420,
      w: 140,
      h: 22,
      ax: platX,
      ay: 310,
      bx: platX,
      by: 540,
      speed: 72 + tier * 10,
      phase: rng() * Math.PI * 2,
    });

    barrels.push({ x: doorX + 150, y: FLOOR_Y - BARREL_DEFAULT_RADIUS });
    zombies.push({ x: doorX + 90, y: FLOOR_Y - ZOMBIE_DEFAULT_RADIUS, variant: 0 });
    zombies.push({ x: doorX + 210, y: FLOOR_Y - ZOMBIE_DEFAULT_RADIUS, variant: 1 });
    if (tier >= 1) {
      zombies.push({ x: 640, y: FLOOR_Y - ZOMBIE_DEFAULT_RADIUS, variant: 2 });
    }
    if (idxInChapter % 2 === 1) {
      ramps.push({ x1: 980, y1: 150, x2: 1120, y2: 290, thickness: 18 });
    }
    hintAngle = aimAngleDeg(shoulderX, shoulderY, swX, swY);
  } else if (chapter === 5) {
    // Rooftops: bouncing saw blades (special ammo) tearing through multi-zombie lineups!
    const lowBlockX = 500 + Math.round(rng() * 80);
    walls.push({ x: lowBlockX, y: FLOOR_Y - 190, w: 38, h: 190, kind: 'pipe' });
    const rampX = 820 + Math.round(rng() * 140);
    const rampY = 200 + Math.round(rng() * 70);
    ramps.push({ x1: rampX - 75, y1: rampY - 75, x2: rampX + 75, y2: rampY + 75, thickness: 18 });

    glass.push({ x: 670, y: 400, w: 18, h: FLOOR_Y - 400, hp: 1 });
    barrels.push({ x: rampX, y: FLOOR_Y - BARREL_DEFAULT_RADIUS });
    zombies.push({ x: rampX - 110, y: FLOOR_Y - ZOMBIE_DEFAULT_RADIUS, variant: 0 });
    zombies.push({ x: rampX + 80, y: FLOOR_Y - ZOMBIE_DEFAULT_RADIUS, variant: 1 });
    zombies.push({ x: rampX - 50, y: FLOOR_Y - ZOMBIE_DEFAULT_RADIUS, shielded: true, shieldDir: 'left', variant: 2 });
    if (tier >= 2) {
      crates.push({ x: rampX - 160, y: 240, w: 72, h: 54, hanging: true, ropeTopY: 28 });
      zombies.push({ x: Math.min(1180, rampX + 165), y: FLOOR_Y - ZOMBIE_DEFAULT_RADIUS, variant: 0 });
    }
    ammo = Math.max(3, ammo - 1); // Saw blades are extra powerful
    hintAngle = aimAngleDeg(shoulderX, shoulderY, rampX, rampY);
  } else {
    // Secret Lab (251-300): Teleporter portals combining earlier mechanics
    const vaultX = 620 + Math.round(rng() * 60);
    walls.push({ x: vaultX, y: 28, w: 36, h: FLOOR_Y - 28, kind: 'bulkhead' });

    // Entry portal on left side, exit portal inside locked vault pointing down/right at zombies!
    const inX = 430 + Math.round(rng() * 90);
    const inY = 230 + Math.round(rng() * 180);
    const outX = vaultX + 170;
    const outY = 180 + Math.round(rng() * 60);

    portals.push(
      { id: `p_in_${id}`, x: inX, y: inY, r: 28, pairId: `p_out_${id}`, color: 'teal' },
      { id: `p_out_${id}`, x: outX, y: outY, r: 28, pairId: `p_in_${id}`, color: 'amber' }
    );

    // Optional glass inside the vault + ramp on right side
    glass.push({ x: outX + 110, y: 400, w: 18, h: FLOOR_Y - 400, hp: 1 });
    ramps.push({ x1: 1020, y1: 140, x2: 1160, y2: 280, thickness: 18 });

    if (idxInChapter % 2 === 0) {
      barrels.push({ x: outX + 180, y: FLOOR_Y - BARREL_DEFAULT_RADIUS });
      zombies.push({ x: outX + 90, y: FLOOR_Y - ZOMBIE_DEFAULT_RADIUS, shielded: true, shieldDir: 'left', variant: 1 });
      zombies.push({ x: Math.min(1180, outX + 240), y: FLOOR_Y - ZOMBIE_DEFAULT_RADIUS, variant: 0 });
    } else {
      crates.push({ x: outX + 100, y: 280, w: 76, h: 56, hanging: true, ropeTopY: 28 });
      barrels.push({ x: outX + 240, y: FLOOR_Y - BARREL_DEFAULT_RADIUS });
      zombies.push({ x: outX + 135, y: FLOOR_Y - ZOMBIE_DEFAULT_RADIUS, variant: 0 });
      zombies.push({ x: Math.min(1180, outX + 295), y: FLOOR_Y - ZOMBIE_DEFAULT_RADIUS, variant: 2 });
    }

    if (tier >= 2) {
      movingPlatforms.push({
        x: 360,
        y: 520,
        w: 110,
        h: 20,
        ax: 300,
        ay: 520,
        bx: 470,
        by: 520,
        speed: 85,
        phase: rng() * 3,
      });
    }

    hintAngle = aimAngleDeg(shoulderX, shoulderY, inX, inY);
  }

  return {
    id,
    chapter,
    name: levelName,
    ammo,
    ammoType,
    player: { x: playerX, y: playerY },
    walls,
    ramps,
    glass,
    crates,
    barrels,
    zombies,
    hintAngle,
    movingPlatforms: movingPlatforms.length ? movingPlatforms : undefined,
    switches: switches.length ? switches : undefined,
    doors: doors.length ? doors : undefined,
    portals: portals.length ? portals : undefined,
  };
}

const levelCache = new Map<number, LevelDef>();

export function getLevelById(id: number): LevelDef {
  const safeId = Math.max(1, Math.min(TOTAL_LEVELS, Math.floor(id)));
  const starter = STARTER_MAP.get(safeId);
  if (starter) return structuredClone(starter);

  let cached = levelCache.get(safeId);
  if (!cached) {
    cached = generateLevel(safeId);
    levelCache.set(safeId, cached);
  }
  return structuredClone(cached);
}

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
  // Tight, skill-rewarding ammo: 3-4 shots (2-3 for overpowered saw blades) so every bounce matters!
  let ammo = chapter === 5
    ? 3
    : id <= 18
      ? 4
      : tier >= 4
        ? 4
        : 3;
  const ammoType = chapter === 5 ? 'saw' : 'bullet';

  const wallKind: WallDef['kind'] =
    chapter === 1 ? 'brick' :
    chapter === 2 ? 'steel' :
    chapter === 3 ? 'stone' :
    chapter === 4 ? 'concrete' :
    chapter === 5 ? 'pipe' : 'bulkhead';

  if (chapter === 1) {
    // City Street (11-50): true ricochet puzzles with bunkers, overhangs, shields, glass & hanging crates!
    const pattern = idxInChapter % 5;

    if (pattern === 0) {
      // Shielded Bunker + Narrow Ceiling Bounce Slot
      const wallX = 470 + Math.round(rng() * 90);
      const wallH = 215 + Math.round(rng() * 75);
      walls.push({ x: wallX, y: FLOOR_Y - wallH, w: 42, h: wallH, kind: 'brick' });
      // Roof canopy blocking high lazy arcs
      const roofY = 170 + Math.round(rng() * 55);
      walls.push({ x: wallX - 110, y: roofY, w: 300, h: 32, kind: 'steel' });
      // Right baffle wall catching overshoots
      const rightBaffleX = Math.min(1090, wallX + 490);
      walls.push({ x: rightBaffleX, y: 310, w: 36, h: 170, kind: 'concrete' });

      const hitX = wallX + 45;
      const hitY = roofY + 32;
      hintAngle = aimAngleDeg(shoulderX, shoulderY, hitX, hitY);

      const zoneX = Math.min(1030, wallX + 260);
      barrels.push({ x: zoneX, y: FLOOR_Y - BARREL_DEFAULT_RADIUS });
      zombies.push({ x: zoneX - 74, y: FLOOR_Y - ZOMBIE_DEFAULT_RADIUS, shielded: true, shieldDir: 'left', variant: 1 });
      zombies.push({ x: Math.min(1185, zoneX + 74), y: FLOOR_Y - ZOMBIE_DEFAULT_RADIUS, variant: 0 });
      if (tier >= 1) {
        // Extra zombie tucked on top of the baffle wall!
        walls.push({ x: rightBaffleX - 65, y: 310, w: 120, h: 24, kind: 'steel' });
        zombies.push({ x: rightBaffleX - 6, y: 286, shielded: tier >= 3, shieldDir: 'left', variant: 2 });
      }
      if (tier >= 2) {
        zombies.push({ x: wallX + 95, y: FLOOR_Y - ZOMBIE_DEFAULT_RADIUS, variant: 2 });
      }
    } else if (pattern === 1) {
      // U-Shaped Fortress Box: zombies protected from the front AND top!
      const boxX = 630 + Math.round(rng() * 110);
      const boxW = 330;
      const boxH = 225;
      const boxTop = FLOOR_Y - boxH;
      // Front wall
      walls.push({ x: boxX, y: boxTop, w: 36, h: boxH, kind: 'brick' });
      // Overhanging ceiling slab leaving only a right-side entry window
      walls.push({ x: boxX, y: boxTop, w: boxW - 40, h: 28, kind: 'concrete' });
      // Optional front shield divider in mid-air blocking shallow shots
      walls.push({ x: 430, y: 320, w: 34, h: 170, kind: 'steel' });

      // Bounce off upper-right angled steel ramp straight into fortress opening!
      const rampX = Math.min(1150, boxX + boxW + 45);
      const rampY = 235 + Math.round(rng() * 45);
      ramps.push({ x1: rampX - 65, y1: rampY - 65, x2: rampX + 65, y2: rampY + 65, thickness: 18 });

      const innerMid = boxX + boxW * 0.55;
      barrels.push({ x: innerMid, y: FLOOR_Y - BARREL_DEFAULT_RADIUS });
      zombies.push({ x: boxX + 90, y: FLOOR_Y - ZOMBIE_DEFAULT_RADIUS, shielded: true, shieldDir: 'left', variant: 0 });
      zombies.push({ x: boxX + 245, y: FLOOR_Y - ZOMBIE_DEFAULT_RADIUS, shielded: tier >= 2, shieldDir: 'right', variant: 1 });
      if (tier >= 1) {
        // Bonus zombie standing on the roof of the fortress
        zombies.push({ x: boxX + 145, y: boxTop - ZOMBIE_DEFAULT_RADIUS, variant: 2 });
      }
      hintAngle = aimAngleDeg(shoulderX, shoulderY, rampX, rampY);
    } else if (pattern === 2) {
      // Split-Level Tactical Crossfire (tough bunker + hanging crate + high catwalk + steel ramp!)
      const divX = 480 + Math.round(rng() * 60);
      walls.push({ x: divX, y: FLOOR_Y - 230, w: 40, h: 230, kind: 'brick' });
      // Low concrete pillbox overhead covering the right floor barrel (leaving the left crate drop shaft open!)
      walls.push({ x: divX + 295, y: 425, w: 190, h: 26, kind: 'concrete' });
      // Upper steel catwalk on the right
      const catX = Math.min(920, divX + 350);
      const catY = 290 + Math.round(rng() * 40);
      walls.push({ x: catX, y: catY, w: 230, h: 26, kind: 'steel' });

      // Angled reflector ramp high on left-center to bank down onto crate/catwalk
      const rampX = divX + 270;
      const rampY = 140;
      ramps.push({ x1: rampX - 70, y1: rampY + 55, x2: rampX + 70, y2: rampY - 55, thickness: 18 });

      // Hanging wooden crate inside mid-bay ready to crush shielded zombie
      crates.push({ x: divX + 195, y: 270, w: 76, h: 56, hanging: true, ropeTopY: 28 });

      // Lower bunker zombies (one shielded!)
      zombies.push({ x: divX + 185, y: FLOOR_Y - ZOMBIE_DEFAULT_RADIUS, shielded: true, shieldDir: 'left', variant: 1 });
      zombies.push({ x: divX + 295, y: FLOOR_Y - ZOMBIE_DEFAULT_RADIUS, variant: 0 });
      barrels.push({ x: divX + 360, y: FLOOR_Y - BARREL_DEFAULT_RADIUS });

      // Upper catwalk shielded zombie + barrel!
      zombies.push({ x: catX + 65, y: catY - ZOMBIE_DEFAULT_RADIUS, shielded: true, shieldDir: 'left', variant: 2 });
      zombies.push({ x: catX + 175, y: catY - ZOMBIE_DEFAULT_RADIUS, variant: 0 });
      barrels.push({ x: catX + 120, y: catY - BARREL_DEFAULT_RADIUS });

      // Extra back corner zombie on higher tiers
      if (tier >= 2) {
        zombies.push({ x: 1165, y: FLOOR_Y - ZOMBIE_DEFAULT_RADIUS, variant: 1 });
      }
      hintAngle = aimAngleDeg(shoulderX, shoulderY, divX + 233, 180);
    } else if (pattern === 3) {
      // Twin-Wall Chimney Bounce + Glass Cage
      const w1X = 460 + Math.round(rng() * 50);
      const w2X = w1X + 250 + Math.round(rng() * 40);
      // Tall left pillar leaving ceiling bounce lane
      walls.push({ x: w1X, y: 290, w: 38, h: FLOOR_Y - 290, kind: 'concrete' });
      // Upper drop curtain leaving middle narrow slot
      walls.push({ x: w2X, y: 28, w: 38, h: 330, kind: 'brick' });
      // Glass barrier guarding the inner target bay
      glass.push({ x: w2X + 10, y: 358, w: 18, h: FLOOR_Y - 358, hp: 1 });

      // Overhead bounce shelf inside the chimney
      walls.push({ x: w1X + 20, y: 180, w: w2X - w1X - 20, h: 26, kind: 'steel' });

      const innerX = Math.min(1090, w2X + 190);
      barrels.push({ x: innerX, y: FLOOR_Y - BARREL_DEFAULT_RADIUS });
      zombies.push({ x: w2X + 95, y: FLOOR_Y - ZOMBIE_DEFAULT_RADIUS, shielded: true, shieldDir: 'left', variant: 0 });
      zombies.push({ x: Math.min(1190, innerX + 75), y: FLOOR_Y - ZOMBIE_DEFAULT_RADIUS, variant: 1 });
      // Mid-chimney zombie crushed by hanging crate
      crates.push({ x: w1X + 95, y: 280, w: 72, h: 54, hanging: true, ropeTopY: 206 });
      zombies.push({ x: w1X + 131, y: FLOOR_Y - ZOMBIE_DEFAULT_RADIUS, shielded: tier >= 2, shieldDir: 'left', variant: 2 });

      hintAngle = aimAngleDeg(shoulderX, shoulderY, w1X + 131, 206);
    } else {
      // Back-Wall Ambush: double shielded squad + low ceiling tunnel forcing true right-wall bank!
      const tunnelX = 510 + Math.round(rng() * 70);
      walls.push({ x: tunnelX, y: 390, w: 320, h: 28, kind: 'concrete' });
      // Left riser blocking floor-level shots straight at shields
      walls.push({ x: tunnelX - 80, y: FLOOR_Y - 135, w: 34, h: 135, kind: 'brick' });
      // Bonus upper perch
      walls.push({ x: tunnelX + 90, y: 250, w: 180, h: 24, kind: 'steel' });

      const zBase = tunnelX + 110;
      zombies.push({ x: zBase, y: FLOOR_Y - ZOMBIE_DEFAULT_RADIUS, shielded: true, shieldDir: 'left', variant: 1 });
      zombies.push({ x: zBase + 130, y: FLOOR_Y - ZOMBIE_DEFAULT_RADIUS, shielded: true, shieldDir: 'left', variant: 2 });
      barrels.push({ x: zBase + 225, y: FLOOR_Y - BARREL_DEFAULT_RADIUS });
      zombies.push({ x: tunnelX + 180, y: 226, variant: 0 });
      if (tier >= 2) {
        // High angled ceiling block forcing tight angle
        walls.push({ x: 870, y: 120, w: 36, h: 145, kind: 'steel' });
      }
      // Classic ceiling -> right wall -> back-into-shields bank shot!
      hintAngle = -38;
    }
  } else if (chapter === 2) {
    // Factory (51-100): tougher steel ramps, bunker walls, dual hanging crates & shielded workers
    const pattern = idxInChapter % 3;
    const targetX = 820 + Math.round(rng() * 140);

    if (pattern === 0) {
      // Double-ramp zig-zag bunker drop
      walls.push({ x: 460, y: 330, w: 40, h: FLOOR_Y - 330, kind: 'steel' });
      walls.push({ x: 640, y: 28, w: 36, h: 270, kind: 'steel' });
      const rampY = 175 + Math.round(rng() * 65);
      ramps.push({ x1: targetX - 75, y1: rampY - 75, x2: targetX + 75, y2: rampY + 75, thickness: 18 });
      // Breakable glass canopy over the barrel so the ramp shot smashes straight through!
      glass.push({ x: targetX - 110, y: 430, w: 145, h: 18, hp: 1 });

      barrels.push({ x: targetX, y: FLOOR_Y - BARREL_DEFAULT_RADIUS });
      zombies.push({ x: targetX - 75, y: FLOOR_Y - ZOMBIE_DEFAULT_RADIUS, shielded: true, shieldDir: 'left', variant: 0 });
      zombies.push({ x: Math.min(1180, targetX + 75), y: FLOOR_Y - ZOMBIE_DEFAULT_RADIUS, shielded: true, shieldDir: 'right', variant: 2 });
      crates.push({ x: targetX - 205, y: 250, w: 74, h: 54, hanging: true, ropeTopY: 28 });
      zombies.push({ x: targetX - 168, y: FLOOR_Y - ZOMBIE_DEFAULT_RADIUS, variant: 1 });
      hintAngle = aimAngleDeg(shoulderX, shoulderY, targetX, rampY);
    } else if (pattern === 1) {
      // Twin-bunker rope drop with glass skylight + shield guard
      const bunkerX = 520 + Math.round(rng() * 80);
      walls.push({ x: bunkerX, y: FLOOR_Y - 195, w: 38, h: 195, kind: 'steel' });
      walls.push({ x: bunkerX + 240, y: FLOOR_Y - 150, w: 36, h: 150, kind: 'steel' });

      const crateX = bunkerX + 95;
      const crateY = 230 + Math.round(rng() * 50);
      crates.push({ x: crateX, y: crateY, w: 82, h: 58, hanging: true, ropeTopY: 28 });
      zombies.push({ x: crateX + 18, y: FLOOR_Y - ZOMBIE_DEFAULT_RADIUS, shielded: true, shieldDir: 'left', variant: 0 });
      zombies.push({ x: crateX + 68, y: FLOOR_Y - ZOMBIE_DEFAULT_RADIUS, variant: 1 });

      const secondX = Math.min(1080, bunkerX + 335);
      crates.push({ x: secondX, y: crateY - 20, w: 76, h: 56, hanging: true, ropeTopY: 28 });
      zombies.push({ x: secondX + 38, y: FLOOR_Y - ZOMBIE_DEFAULT_RADIUS, shielded: true, shieldDir: 'left', variant: 2 });
      barrels.push({ x: secondX - 52, y: FLOOR_Y - BARREL_DEFAULT_RADIUS });
      glass.push({ x: bunkerX + 38, y: 390, w: 202, h: 18, hp: 1 });
      hintAngle = aimAngleDeg(shoulderX, shoulderY, crateX + 41, crateY - 70);
    } else {
      // Bank off ceiling onto 45° steel deflector into low bay
      const wallX = 580;
      walls.push({ x: wallX, y: 350, w: 40, h: FLOOR_Y - 350, kind: 'steel' });
      walls.push({ x: 360, y: 170, w: 260, h: 28, kind: 'steel' });
      ramps.push({ x1: 930, y1: 150, x2: 1090, y2: 310, thickness: 18 });
      zombies.push({ x: 760, y: FLOOR_Y - ZOMBIE_DEFAULT_RADIUS, shielded: true, shieldDir: 'left', variant: 1 });
      zombies.push({ x: 960, y: FLOOR_Y - ZOMBIE_DEFAULT_RADIUS, variant: 0 });
      zombies.push({ x: 1060, y: FLOOR_Y - ZOMBIE_DEFAULT_RADIUS, shielded: true, shieldDir: 'right', variant: 2 });
      barrels.push({ x: 1010, y: FLOOR_Y - BARREL_DEFAULT_RADIUS });
      hintAngle = aimAngleDeg(shoulderX, shoulderY, 1010, 230);
    }
  } else if (chapter === 3) {
    // Graveyard (101-150): crypt glass mazes, shielded undead & back-wall bank vaults
    const g1X = 460 + Math.round(rng() * 70);
    const g2X = g1X + 260 + Math.round(rng() * 55);
    walls.push({ x: g1X - 10, y: 28, w: 40, h: 315, kind: 'stone' });
    glass.push({ x: g1X, y: 343, w: 20, h: FLOOR_Y - 343, hp: 1 });

    // Thick middle tomb roof forcing tight bank angles
    walls.push({ x: g1X + 40, y: 420, w: g2X - g1X - 50, h: 28, kind: 'stone' });
    glass.push({ x: g2X, y: 430, w: 20, h: FLOOR_Y - 430, hp: 1 });
    walls.push({ x: g2X - 10, y: 310, w: 40, h: 120, kind: 'stone' });

    const barrelX = g1X + 145;
    barrels.push({ x: barrelX, y: FLOOR_Y - BARREL_DEFAULT_RADIUS });
    zombies.push({ x: barrelX - 68, y: FLOOR_Y - ZOMBIE_DEFAULT_RADIUS, shielded: true, shieldDir: 'left', variant: 1 });
    zombies.push({ x: Math.min(g2X - 42, barrelX + 76), y: FLOOR_Y - ZOMBIE_DEFAULT_RADIUS, shielded: tier >= 1, shieldDir: 'left', variant: 0 });
    zombies.push({ x: Math.min(1170, g2X + 115), y: FLOOR_Y - ZOMBIE_DEFAULT_RADIUS, shielded: true, shieldDir: 'left', variant: 2 });
    zombies.push({ x: g1X + 140, y: 396, variant: 0 });
    if (tier >= 1) {
      barrels.push({ x: Math.min(1110, g2X + 60), y: FLOOR_Y - BARREL_DEFAULT_RADIUS });
    }
    hintAngle = aimAngleDeg(shoulderX, shoulderY, barrelX, FLOOR_Y - BARREL_DEFAULT_RADIUS);
  } else if (chapter === 4) {
    // Subway (151-200): faster moving blockers, switch puzzles & armored doors
    const doorId = `door_${id}`;
    const doorX = 760 + Math.round(rng() * 60);
    walls.push({ x: doorX, y: 28, w: 36, h: 350, kind: 'concrete' });
    doors.push({
      id: doorId,
      x: doorX + 5,
      y: 378,
      w: 26,
      h: FLOOR_Y - 378,
      openOffsetX: 0,
      openOffsetY: -(FLOOR_Y - 378) + 20,
    });

    // Overhead baffle shielding the switch so players must bank off ceiling or wait for platform gap!
    const swX = 560 + Math.round(rng() * 110);
    const swY = 175 + Math.round(rng() * 80);
    walls.push({ x: swX - 110, y: swY + 55, w: 120, h: 24, kind: 'concrete' });
    switches.push({ id: `sw_${id}`, x: swX, y: swY, r: 20, doorId });

    const platX = 410 + Math.round(rng() * 90);
    movingPlatforms.push({
      x: platX,
      y: 420,
      w: 145,
      h: 24,
      ax: platX,
      ay: 260,
      bx: platX,
      by: 550,
      speed: 98 + tier * 16,
      phase: rng() * Math.PI * 2,
    });

    barrels.push({ x: doorX + 150, y: FLOOR_Y - BARREL_DEFAULT_RADIUS });
    zombies.push({ x: doorX + 86, y: FLOOR_Y - ZOMBIE_DEFAULT_RADIUS, shielded: true, shieldDir: 'left', variant: 0 });
    zombies.push({ x: doorX + 218, y: FLOOR_Y - ZOMBIE_DEFAULT_RADIUS, variant: 1 });
    zombies.push({ x: 635, y: FLOOR_Y - ZOMBIE_DEFAULT_RADIUS, shielded: tier >= 1, shieldDir: 'left', variant: 2 });
    ramps.push({ x1: 990, y1: 140, x2: 1130, y2: 280, thickness: 18 });
    hintAngle = aimAngleDeg(shoulderX, shoulderY, swX, swY);
  } else if (chapter === 5) {
    // Rooftops (201-250): saw-blade ricochet gauntlets with twin blockers & shielded squads
    const lowBlockX = 470 + Math.round(rng() * 70);
    walls.push({ x: lowBlockX, y: FLOOR_Y - 220, w: 40, h: 220, kind: 'pipe' });
    walls.push({ x: lowBlockX + 160, y: 28, w: 36, h: 210, kind: 'pipe' });
    const rampX = 830 + Math.round(rng() * 130);
    const rampY = 195 + Math.round(rng() * 65);
    ramps.push({ x1: rampX - 75, y1: rampY - 75, x2: rampX + 75, y2: rampY + 75, thickness: 18 });

    glass.push({ x: 685, y: 390, w: 18, h: FLOOR_Y - 390, hp: 1 });
    barrels.push({ x: rampX, y: FLOOR_Y - BARREL_DEFAULT_RADIUS });
    zombies.push({ x: rampX - 105, y: FLOOR_Y - ZOMBIE_DEFAULT_RADIUS, shielded: true, shieldDir: 'left', variant: 0 });
    zombies.push({ x: rampX + 82, y: FLOOR_Y - ZOMBIE_DEFAULT_RADIUS, shielded: true, shieldDir: 'right', variant: 1 });
    zombies.push({ x: rampX - 42, y: FLOOR_Y - ZOMBIE_DEFAULT_RADIUS, shielded: true, shieldDir: 'left', variant: 2 });
    crates.push({ x: rampX - 170, y: 230, w: 72, h: 54, hanging: true, ropeTopY: 28 });
    zombies.push({ x: Math.min(1185, rampX + 160), y: FLOOR_Y - ZOMBIE_DEFAULT_RADIUS, variant: 0 });
    hintAngle = aimAngleDeg(shoulderX, shoulderY, rampX, rampY);
  } else {
    // Secret Lab (251-300): fortified teleporter vaults combining shields, moving blockers, crates & glass
    const vaultX = 600 + Math.round(rng() * 60);
    walls.push({ x: vaultX, y: 28, w: 38, h: FLOOR_Y - 28, kind: 'bulkhead' });

    const inX = 415 + Math.round(rng() * 80);
    const inY = 220 + Math.round(rng() * 190);
    const outX = vaultX + 165;
    const outY = 175 + Math.round(rng() * 55);

    portals.push(
      { id: `p_in_${id}`, x: inX, y: inY, r: 26, pairId: `p_out_${id}`, color: 'teal' },
      { id: `p_out_${id}`, x: outX, y: outY, r: 26, pairId: `p_in_${id}`, color: 'amber' }
    );

    // Moving guard platform in front of entry portal!
    movingPlatforms.push({
      x: inX - 90,
      y: 340,
      w: 22,
      h: 120,
      ax: inX - 90,
      ay: 160,
      bx: inX - 90,
      by: 470,
      speed: 95 + tier * 14,
      phase: rng() * 3,
    });

    glass.push({ x: outX + 105, y: 390, w: 18, h: FLOOR_Y - 390, hp: 1 });
    ramps.push({ x1: 1020, y1: 140, x2: 1160, y2: 280, thickness: 18 });

    if (idxInChapter % 2 === 0) {
      barrels.push({ x: outX + 180, y: FLOOR_Y - BARREL_DEFAULT_RADIUS });
      zombies.push({ x: outX + 86, y: FLOOR_Y - ZOMBIE_DEFAULT_RADIUS, shielded: true, shieldDir: 'left', variant: 1 });
      zombies.push({ x: Math.min(1180, outX + 245), y: FLOOR_Y - ZOMBIE_DEFAULT_RADIUS, shielded: true, shieldDir: 'left', variant: 0 });
      zombies.push({ x: vaultX + 75, y: FLOOR_Y - ZOMBIE_DEFAULT_RADIUS, variant: 2 });
    } else {
      crates.push({ x: outX + 95, y: 280, w: 76, h: 56, hanging: true, ropeTopY: 28 });
      barrels.push({ x: outX + 235, y: FLOOR_Y - BARREL_DEFAULT_RADIUS });
      zombies.push({ x: outX + 132, y: FLOOR_Y - ZOMBIE_DEFAULT_RADIUS, shielded: true, shieldDir: 'left', variant: 0 });
      zombies.push({ x: Math.min(1180, outX + 295), y: FLOOR_Y - ZOMBIE_DEFAULT_RADIUS, variant: 2 });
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

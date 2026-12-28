import { assetLoader } from './assets';
import {
  FLOOR_Y,
  PLAYER_MUZZLE_LENGTH,
  PLAYER_SHOULDER_OFFSET_Y,
  VIRTUAL_HEIGHT,
  VIRTUAL_WIDTH,
  WALL_PAD,
} from './constants';
import type {
  BarrelState,
  CrateState,
  DoorState,
  GlassState,
  PlatformState,
  RenderWorldState,
  SwitchState,
  ZombieState,
} from './engineTypes';
import type { ChapterMeta, PortalDef, RampDef, WallDef } from './types';

function drawChapterBackdrop(ctx: CanvasRenderingContext2D, chapter: ChapterMeta, time: number): void {
  const extBg = assetLoader.getBackground(chapter.bgKey);
  if (extBg) {
    ctx.drawImage(extBg, 0, 0, VIRTUAL_WIDTH, VIRTUAL_HEIGHT);
    ctx.fillStyle = 'rgba(10, 14, 24, 0.22)';
    ctx.fillRect(0, 0, VIRTUAL_WIDTH, VIRTUAL_HEIGHT);
    return;
  }

  // Sky gradient
  const sky = ctx.createLinearGradient(0, 0, 0, FLOOR_Y);
  sky.addColorStop(0, chapter.skyTop);
  sky.addColorStop(0.68, chapter.skyBottom);
  sky.addColorStop(1, chapter.horizonGlow);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIRTUAL_WIDTH, VIRTUAL_HEIGHT);

  // Subtle atmospheric glow orb / moon / skylight
  const glowX = chapter.id === 3 ? 980 : chapter.id === 6 ? 640 : 280;
  const glowY = chapter.id === 3 ? 150 : chapter.id === 4 ? 120 : 240;
  const orb = ctx.createRadialGradient(glowX, glowY, 16, glowX, glowY, 340);
  orb.addColorStop(0, `${chapter.accent}38`);
  orb.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = orb;
  ctx.fillRect(0, 0, VIRTUAL_WIDTH, FLOOR_Y);

  // Chapter-specific architectural silhouettes (low contrast for crisp foreground readability)
  ctx.save();
  if (chapter.id === 1 || chapter.id === 5) {
    // City skyline & rooftop water towers
    const blds = [
      [40, 340, 95], [140, 290, 110], [260, 390, 90], [365, 245, 130],
      [510, 330, 105], [630, 275, 120], [765, 360, 95], [875, 230, 140],
      [1030, 320, 110], [1150, 270, 105],
    ];
    ctx.fillStyle = chapter.id === 5 ? 'rgba(22, 16, 36, 0.56)' : 'rgba(18, 16, 30, 0.52)';
    for (const [bx, by, bw] of blds) {
      ctx.fillRect(bx, by, bw, FLOOR_Y - by);
      // Warm distant windows
      ctx.fillStyle = 'rgba(251, 191, 36, 0.14)';
      for (let wy = by + 20; wy < FLOOR_Y - 50; wy += 34) {
        for (let wx = bx + 14; wx < bx + bw - 18; wx += 24) {
          if ((wx * 7 + wy * 3) % 5 !== 0) {
            ctx.fillRect(wx, wy, 10, 14);
          }
        }
      }
      ctx.fillStyle = chapter.id === 5 ? 'rgba(22, 16, 36, 0.56)' : 'rgba(18, 16, 30, 0.52)';
    }
    // Utility wires across background
    ctx.strokeStyle = 'rgba(15, 18, 28, 0.45)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 190);
    ctx.quadraticCurveTo(320, 245, 640, 185);
    ctx.quadraticCurveTo(960, 238, 1280, 175);
    ctx.stroke();
  } else if (chapter.id === 2) {
    // Factory girders, smokestacks & furnace glow
    ctx.fillStyle = 'rgba(20, 22, 28, 0.5)';
    for (let x = 90; x < VIRTUAL_WIDTH; x += 220) {
      ctx.fillRect(x, 28, 28, FLOOR_Y - 28);
      ctx.strokeStyle = 'rgba(251, 146, 60, 0.1)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(x - 16, 120);
      ctx.lineTo(x + 44, 180);
      ctx.moveTo(x + 44, 120);
      ctx.lineTo(x - 16, 180);
      ctx.stroke();
    }
    // Horizontal catwalk truss
    ctx.fillStyle = 'rgba(18, 20, 26, 0.4)';
    ctx.fillRect(0, 210, VIRTUAL_WIDTH, 18);
  } else if (chapter.id === 3) {
    // Graveyard full moon, dead tree branches, distant tombstones & fog
    ctx.fillStyle = '#d1fae5';
    ctx.globalAlpha = 0.78;
    ctx.beginPath();
    ctx.arc(980, 150, 48, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;

    ctx.fillStyle = 'rgba(12, 22, 24, 0.55)';
    for (let x = 80; x < VIRTUAL_WIDTH; x += 140) {
      const h = 58 + ((x * 13) % 36);
      ctx.beginPath();
      ctx.arc(x, FLOOR_Y - h, 24, Math.PI, 0);
      ctx.lineTo(x + 24, FLOOR_Y);
      ctx.lineTo(x - 24, FLOOR_Y);
      ctx.closePath();
      ctx.fill();
    }
    // Drifting low mist
    const drift = (time * 18) % 240;
    const mist = ctx.createLinearGradient(0, FLOOR_Y - 120, 0, FLOOR_Y);
    mist.addColorStop(0, 'rgba(52, 211, 153, 0)');
    mist.addColorStop(1, 'rgba(52, 211, 153, 0.14)');
    ctx.fillStyle = mist;
    ctx.fillRect(0, FLOOR_Y - 120, VIRTUAL_WIDTH, 120);
    ctx.fillStyle = 'rgba(209, 250, 229, 0.05)';
    for (let i = -1; i < 6; i++) {
      ctx.beginPath();
      ctx.ellipse(i * 260 + drift, FLOOR_Y - 26, 170, 32, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (chapter.id === 4) {
    // Subway tiled arches & hanging lamps
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.08)';
    ctx.lineWidth = 1;
    for (let x = 40; x < VIRTUAL_WIDTH; x += 48) {
      ctx.beginPath();
      ctx.moveTo(x, 28);
      ctx.lineTo(x, FLOOR_Y);
      ctx.stroke();
    }
    for (let y = 60; y < FLOOR_Y; y += 32) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(VIRTUAL_WIDTH, y);
      ctx.stroke();
    }
    for (let x = 180; x < VIRTUAL_WIDTH; x += 320) {
      ctx.fillStyle = 'rgba(234, 179, 8, 0.09)';
      ctx.beginPath();
      ctx.moveTo(x - 36, 42);
      ctx.lineTo(x + 36, 42);
      ctx.lineTo(x + 120, FLOOR_Y);
      ctx.lineTo(x - 120, FLOOR_Y);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#fde047';
      ctx.fillRect(x - 34, 34, 68, 8);
    }
  } else {
    // Secret Lab: clean bulkhead panels & containment glow tubes
    ctx.strokeStyle = 'rgba(45, 212, 191, 0.1)';
    ctx.lineWidth = 2;
    for (let x = 160; x < VIRTUAL_WIDTH; x += 220) {
      ctx.strokeRect(x, 80, 120, FLOOR_Y - 140);
      ctx.fillStyle = 'rgba(45, 212, 191, 0.06)';
      ctx.fillRect(x + 28, 110, 64, FLOOR_Y - 210);
    }
  }
  ctx.restore();
}

function drawArenaFrame(ctx: CanvasRenderingContext2D, chapter: ChapterMeta): void {
  // Floor
  ctx.fillStyle = chapter.floorFill;
  ctx.fillRect(0, FLOOR_Y, VIRTUAL_WIDTH, VIRTUAL_HEIGHT - FLOOR_Y);
  // Crisp hazard top stripe along floor lip
  ctx.fillStyle = '#111827';
  ctx.fillRect(0, FLOOR_Y, VIRTUAL_WIDTH, 5);
  ctx.fillStyle = 'rgba(255,255,255,0.08)';
  ctx.fillRect(0, FLOOR_Y + 5, VIRTUAL_WIDTH, 2);

  // Subtle floor grid joints
  ctx.strokeStyle = 'rgba(0,0,0,0.32)';
  ctx.lineWidth = 2;
  for (let x = 64; x < VIRTUAL_WIDTH; x += 88) {
    ctx.beginPath();
    ctx.moveTo(x, FLOOR_Y + 5);
    ctx.lineTo(x, VIRTUAL_HEIGHT);
    ctx.stroke();
  }

  // Outer containment walls (left, right, ceiling)
  ctx.fillStyle = '#181e2c';
  ctx.fillRect(0, 0, WALL_PAD, VIRTUAL_HEIGHT);
  ctx.fillRect(VIRTUAL_WIDTH - WALL_PAD, 0, WALL_PAD, VIRTUAL_HEIGHT);
  ctx.fillRect(0, 0, VIRTUAL_WIDTH, WALL_PAD);

  // Inner metallic rim so ricochet bounds read clearly
  ctx.strokeStyle = chapter.accent;
  ctx.globalAlpha = 0.42;
  ctx.lineWidth = 2;
  ctx.strokeRect(WALL_PAD + 1, WALL_PAD + 1, VIRTUAL_WIDTH - WALL_PAD * 2 - 2, FLOOR_Y - WALL_PAD - 1);
  ctx.globalAlpha = 1;
}

function drawWall(ctx: CanvasRenderingContext2D, w: WallDef, chapter: ChapterMeta): void {
  const fill =
    w.kind === 'steel' ? '#4b5563' :
    w.kind === 'concrete' ? '#525866' :
    w.kind === 'stone' ? '#475452' :
    w.kind === 'pipe' ? '#5c4b51' :
    w.kind === 'bulkhead' ? '#334e5c' :
    chapter.wallFill;

  ctx.save();
  // Drop shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.34)';
  ctx.fillRect(w.x + 5, w.y + 6, w.w, w.h);

  // Base fill
  ctx.fillStyle = fill;
  ctx.fillRect(w.x, w.y, w.w, w.h);

  // Texture details clipped inside wall
  ctx.save();
  ctx.beginPath();
  ctx.rect(w.x, w.y, w.w, w.h);
  ctx.clip();

  if (w.kind === 'brick' || !w.kind) {
    ctx.strokeStyle = 'rgba(0,0,0,0.28)';
    ctx.lineWidth = 1.5;
    const rowH = 18;
    for (let y = w.y, row = 0; y < w.y + w.h; y += rowH, row++) {
      ctx.beginPath();
      ctx.moveTo(w.x, y);
      ctx.lineTo(w.x + w.w, y);
      ctx.stroke();
      const offset = row % 2 === 0 ? 0 : 16;
      for (let x = w.x + offset; x < w.x + w.w; x += 32) {
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x, y + rowH);
        ctx.stroke();
      }
    }
  } else if (w.kind === 'steel' || w.kind === 'bulkhead') {
    // Diagonal bevel sheen + corner rivets
    ctx.fillStyle = 'rgba(255,255,255,0.08)';
    ctx.fillRect(w.x, w.y, w.w, 6);
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    ctx.fillRect(w.x, w.y + w.h - 6, w.w, 6);
    ctx.fillStyle = '#cbd5e1';
    ctx.globalAlpha = 0.55;
    const pad = 8;
    const pts = [
      [w.x + pad, w.y + pad],
      [w.x + w.w - pad, w.y + pad],
      [w.x + pad, w.y + w.h - pad],
      [w.x + w.w - pad, w.y + w.h - pad],
    ];
    for (const [rx, ry] of pts) {
      ctx.beginPath();
      ctx.arc(rx, ry, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  } else {
    ctx.fillStyle = 'rgba(255,255,255,0.06)';
    ctx.fillRect(w.x, w.y, w.w, 5);
  }
  ctx.restore();

  // Crisp comic outline
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 3;
  ctx.strokeRect(w.x, w.y, w.w, w.h);
  ctx.restore();
}

function drawRamp(ctx: CanvasRenderingContext2D, r: RampDef): void {
  const thickness = r.thickness ?? 18;
  ctx.save();
  ctx.lineCap = 'round';

  // Drop shadow
  ctx.strokeStyle = 'rgba(0,0,0,0.38)';
  ctx.lineWidth = thickness + 6;
  ctx.beginPath();
  ctx.moveTo(r.x1 + 4, r.y1 + 6);
  ctx.lineTo(r.x2 + 4, r.y2 + 6);
  ctx.stroke();

  // Dark ink outline
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = thickness + 6;
  ctx.beginPath();
  ctx.moveTo(r.x1, r.y1);
  ctx.lineTo(r.x2, r.y2);
  ctx.stroke();

  // Steel body
  ctx.strokeStyle = '#94a3b8';
  ctx.lineWidth = thickness;
  ctx.beginPath();
  ctx.moveTo(r.x1, r.y1);
  ctx.lineTo(r.x2, r.y2);
  ctx.stroke();

  // Crisp reflective edge highlight
  ctx.strokeStyle = '#f8fafc';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(r.x1, r.y1);
  ctx.lineTo(r.x2, r.y2);
  ctx.stroke();

  // Hazard bolts at ends
  for (const [px, py] of [[r.x1, r.y1], [r.x2, r.y2]]) {
    ctx.fillStyle = '#f59e0b';
    ctx.beginPath();
    ctx.arc(px, py, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  ctx.restore();
}

function drawGlass(ctx: CanvasRenderingContext2D, g: GlassState): void {
  if (!g.alive) return;
  ctx.save();
  const grad = ctx.createLinearGradient(g.x, g.y, g.x + g.w, g.y + g.h);
  grad.addColorStop(0, 'rgba(186, 230, 253, 0.56)');
  grad.addColorStop(0.5, 'rgba(125, 211, 252, 0.28)');
  grad.addColorStop(1, 'rgba(56, 189, 248, 0.52)');
  ctx.fillStyle = grad;
  ctx.fillRect(g.x, g.y, g.w, g.h);

  // Diagonal shimmer glints
  ctx.save();
  ctx.beginPath();
  ctx.rect(g.x, g.y, g.w, g.h);
  ctx.clip();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
  ctx.lineWidth = 3;
  for (let offset = -g.h; offset < g.w + g.h; offset += 28) {
    ctx.beginPath();
    ctx.moveTo(g.x + offset, g.y);
    ctx.lineTo(g.x + offset - 24, g.y + g.h);
    ctx.stroke();
  }
  ctx.restore();

  ctx.strokeStyle = '#e0f2fe';
  ctx.lineWidth = 2;
  ctx.strokeRect(g.x, g.y, g.w, g.h);
  ctx.restore();
}

function drawCrate(ctx: CanvasRenderingContext2D, c: CrateState): void {
  ctx.save();
  // Rope if hanging
  if (c.hanging) {
    const midX = c.x + c.w / 2;
    ctx.strokeStyle = '#d6b47c';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(midX, c.ropeTopY);
    ctx.lineTo(midX, c.y);
    ctx.stroke();
    ctx.strokeStyle = '#5c4223';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([6, 6]);
    ctx.beginPath();
    ctx.moveTo(midX, c.ropeTopY);
    ctx.lineTo(midX, c.y);
    ctx.stroke();
    ctx.setLineDash([]);

    // Small knot / scissor target ring to telegraph cuttability
    const knotY = (c.ropeTopY + c.y) * 0.5;
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.85)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(midX, knotY, 7, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#d6b47c';
    ctx.fillRect(midX - 6, c.y - 6, 12, 6);
  }

  const cx = c.x + c.w / 2;
  const cy = c.y + c.h;
  const sx = 1 + c.squash * 0.14;
  const sy = 1 - c.squash * 0.12;
  ctx.translate(cx, cy);
  ctx.scale(sx, sy);

  const rx = -c.w / 2;
  const ry = -c.h;

  // Shadow
  ctx.fillStyle = 'rgba(0,0,0,0.34)';
  ctx.fillRect(rx + 4, ry + 5, c.w, c.h);

  // Wood plank base
  ctx.fillStyle = '#b4692e';
  ctx.fillRect(rx, ry, c.w, c.h);

  // Diagonal brace
  ctx.strokeStyle = '#8b4e1e';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(rx + 8, ry + 8);
  ctx.lineTo(rx + c.w - 8, ry + c.h - 8);
  ctx.moveTo(rx + c.w - 8, ry + 8);
  ctx.lineTo(rx + 8, ry + c.h - 8);
  ctx.stroke();

  // Inner frame
  ctx.strokeStyle = '#d9934c';
  ctx.lineWidth = 4;
  ctx.strokeRect(rx + 6, ry + 6, c.w - 12, c.h - 12);

  // Comic ink border
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 3;
  ctx.strokeRect(rx, ry, c.w, c.h);

  ctx.restore();
}

function drawBarrel(ctx: CanvasRenderingContext2D, b: BarrelState, time: number): void {
  if (!b.alive) return;
  const ext = assetLoader.getSprite('barrel');
  if (ext) {
    ctx.drawImage(ext, b.x - b.r, b.y - b.r, b.r * 2, b.r * 2);
    return;
  }

  ctx.save();
  const pulse = b.detonateTimer > 0 ? 1 + Math.sin(time * 55) * 0.09 : 1;
  ctx.translate(b.x, b.y);
  ctx.scale(pulse, pulse);

  const hw = b.r * 0.88;
  const hh = b.r;

  // Shadow
  ctx.fillStyle = 'rgba(0,0,0,0.36)';
  ctx.beginPath();
  ctx.ellipse(0, hh + 2, hw, 5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Red steel drum
  const grad = ctx.createLinearGradient(-hw, 0, hw, 0);
  grad.addColorStop(0, '#991b1b');
  grad.addColorStop(0.35, '#ef4444');
  grad.addColorStop(0.75, '#dc2626');
  grad.addColorStop(1, '#7f1d1d');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.roundRect(-hw, -hh, hw * 2, hh * 2, 6);
  ctx.fill();

  // Center yellow hazard band
  ctx.fillStyle = b.detonateTimer > 0 ? '#fef08a' : '#facc15';
  ctx.fillRect(-hw + 1, -6, hw * 2 - 2, 12);

  // Flame icon inside band
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.moveTo(0, -5);
  ctx.lineTo(4, 3);
  ctx.lineTo(-4, 3);
  ctx.closePath();
  ctx.fill();

  // Steel hoops
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(-hw, -hh, hw * 2, hh * 2, 6);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(-hw, -hh * 0.55);
  ctx.lineTo(hw, -hh * 0.55);
  ctx.moveTo(-hw, hh * 0.55);
  ctx.lineTo(hw, hh * 0.55);
  ctx.stroke();

  ctx.restore();
}

function drawPlatform(ctx: CanvasRenderingContext2D, p: PlatformState): void {
  ctx.save();
  // Guide rail line behind moving platform
  ctx.strokeStyle = 'rgba(234, 179, 8, 0.25)';
  ctx.lineWidth = 4;
  ctx.setLineDash([8, 8]);
  ctx.beginPath();
  ctx.moveTo(p.ax + p.w / 2, p.ay + p.h / 2);
  ctx.lineTo(p.bx + p.w / 2, p.by + p.h / 2);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.fillStyle = '#475569';
  ctx.fillRect(p.currX, p.currY, p.w, p.h);

  // Yellow hazard chevron edges
  ctx.fillStyle = '#eab308';
  ctx.fillRect(p.currX + 4, p.currY + 3, p.w - 8, 5);

  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 3;
  ctx.strokeRect(p.currX, p.currY, p.w, p.h);
  ctx.restore();
}

function drawSwitchAndDoor(ctx: CanvasRenderingContext2D, sw: SwitchState, door?: DoorState): void {
  ctx.save();
  if (door) {
    // Dashed power wire connecting switch to door
    ctx.strokeStyle = sw.triggered ? '#34d399' : '#f59e0b';
    ctx.globalAlpha = 0.55;
    ctx.lineWidth = 2.5;
    ctx.setLineDash([6, 6]);
    ctx.beginPath();
    ctx.moveTo(sw.x, sw.y);
    ctx.lineTo(door.x + door.w / 2, door.y + 12);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.globalAlpha = 1;
  }

  // Circular target switch
  ctx.fillStyle = '#1e293b';
  ctx.beginPath();
  ctx.arc(sw.x, sw.y, sw.r, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.fillStyle = sw.triggered ? '#10b981' : '#f59e0b';
  ctx.beginPath();
  ctx.arc(sw.x, sw.y, sw.r * 0.62, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.arc(sw.x, sw.y, sw.r * 0.24, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawDoor(ctx: CanvasRenderingContext2D, d: DoorState): void {
  ctx.save();
  ctx.fillStyle = '#334155';
  ctx.fillRect(d.currX, d.currY, d.w, d.h);
  // Diagonal hazard stripes
  ctx.save();
  ctx.beginPath();
  ctx.rect(d.currX, d.currY, d.w, d.h);
  ctx.clip();
  ctx.strokeStyle = d.targetOpen ? '#34d399' : '#eab308';
  ctx.lineWidth = 6;
  for (let y = d.currY - 20; y < d.currY + d.h + 20; y += 26) {
    ctx.beginPath();
    ctx.moveTo(d.currX - 4, y);
    ctx.lineTo(d.currX + d.w + 4, y + 18);
    ctx.stroke();
  }
  ctx.restore();
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 3;
  ctx.strokeRect(d.currX, d.currY, d.w, d.h);
  ctx.restore();
}

function drawPortal(ctx: CanvasRenderingContext2D, p: PortalDef, time: number): void {
  const r = p.r ?? 28;
  const main = p.color === 'teal' ? '#2dd4bf' : '#fb923c';
  const inner = p.color === 'teal' ? '#0d9488' : '#ea580c';
  ctx.save();
  ctx.translate(p.x, p.y);

  // Outer aura
  const aura = ctx.createRadialGradient(0, 0, r * 0.3, 0, 0, r * 1.45);
  aura.addColorStop(0, `${main}aa`);
  aura.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = aura;
  ctx.beginPath();
  ctx.arc(0, 0, r * 1.45, 0, Math.PI * 2);
  ctx.fill();

  // Vortex ring
  ctx.rotate(time * (p.color === 'teal' ? 3.5 : -3.5));
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = main;
  ctx.lineWidth = 5;
  ctx.setLineDash([12, 7]);
  ctx.beginPath();
  ctx.arc(0, 0, r - 3, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.strokeStyle = inner;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.56, 0, Math.PI * 1.5);
  ctx.stroke();

  ctx.fillStyle = '#f8fafc';
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.22, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawZombie(ctx: CanvasRenderingContext2D, z: ZombieState, time: number): void {
  if (!z.alive) return;
  const ext = assetLoader.getSprite('zombie');
  if (ext) {
    ctx.drawImage(ext, z.x - z.r, z.y - z.r, z.r * 2, z.r * 2);
    return;
  }

  const bob = Math.sin(time * 3.4 + z.bobPhase) * 2.2;
  const skin = z.variant === 1 ? '#65a30d' : z.variant === 2 ? '#4d7c0f' : '#84cc16';
  const shirt = z.variant === 1 ? '#7c3aed' : z.variant === 2 ? '#b45309' : '#334155';

  ctx.save();
  ctx.translate(z.x, z.y);

  // Ground contact shadow
  ctx.fillStyle = 'rgba(0,0,0,0.36)';
  ctx.beginPath();
  ctx.ellipse(0, z.r, z.r * 0.78, 5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Legs
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(-10, 6, 8, 18);
  ctx.fillRect(3, 6, 8, 18);

  // Torso
  ctx.fillStyle = shirt;
  ctx.beginPath();
  ctx.roundRect(-14, -8 + bob, 28, 22, 6);
  ctx.fill();
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  // Outstretched zombie arm
  ctx.fillStyle = skin;
  ctx.beginPath();
  ctx.roundRect(-24, -4 + bob * 0.6, 15, 7, 3);
  ctx.fill();
  ctx.stroke();

  // Head
  ctx.fillStyle = z.hitFlash > 0 ? '#fef08a' : skin;
  ctx.beginPath();
  ctx.arc(0, -16 + bob, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 2.8;
  ctx.stroke();

  // Goofy wide eyes
  ctx.fillStyle = '#f8fafc';
  ctx.beginPath();
  ctx.arc(-5, -18 + bob, 4, 0, Math.PI * 2);
  ctx.arc(3, -17 + bob, 3.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.arc(-6, -18 + bob, 1.8, 0, Math.PI * 2);
  ctx.arc(2.5, -17 + bob, 1.5, 0, Math.PI * 2);
  ctx.fill();

  // Crooked grin
  ctx.strokeStyle = '#1a2e05';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-7, -10 + bob);
  ctx.lineTo(3, -9 + bob);
  ctx.stroke();

  // Optional steel riot shield (blocks shots from front side!)
  if (z.shielded) {
    const sx = z.shieldDir === 'left' ? -z.r - 4 : z.r - 4;
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(sx, -28 + bob * 0.3, 10, 52);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(sx + 2, -20 + bob * 0.3, 6, 14);
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2.8;
    ctx.strokeRect(sx, -28 + bob * 0.3, 10, 52);
  }

  ctx.restore();
}

function drawPlayer(
  ctx: CanvasRenderingContext2D,
  player: { x: number; y: number },
  aimAngleRad: number,
  recoil: number,
  muzzleFlash: number,
  time: number,
  ammoType: 'bullet' | 'saw'
): void {
  ctx.save();
  ctx.translate(player.x, player.y);

  // Contact shadow
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  ctx.beginPath();
  ctx.ellipse(0, 24, 20, 5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Fluttering red scarf tail
  const flutter = Math.sin(time * 7) * 5;
  ctx.fillStyle = '#ef4444';
  ctx.beginPath();
  ctx.moveTo(-8, -14);
  ctx.quadraticCurveTo(-24, -10 + flutter, -34, -2 + flutter * 0.8);
  ctx.lineTo(-30, 6 + flutter * 0.6);
  ctx.quadraticCurveTo(-20, -2 + flutter, -6, -6);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Legs
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(-10, 6, 8, 18);
  ctx.fillRect(2, 6, 8, 18);
  ctx.strokeRect(-10, 6, 8, 18);
  ctx.strokeRect(2, 6, 8, 18);

  // Tactical jacket torso
  ctx.fillStyle = '#f8fafc';
  ctx.beginPath();
  ctx.roundRect(-13, -14, 26, 23, 6);
  ctx.fill();
  ctx.fillStyle = '#334155';
  ctx.fillRect(-13, -2, 26, 11);
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.roundRect(-13, -14, 26, 23, 6);
  ctx.stroke();

  // Head + bandana
  ctx.fillStyle = '#f6cfa0';
  ctx.beginPath();
  ctx.arc(0, -26, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 2.8;
  ctx.stroke();

  // Dark hair / cap silhouette
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.arc(0, -29, 13, Math.PI * 0.98, Math.PI * 2.02);
  ctx.fill();
  ctx.fillStyle = '#ef4444';
  ctx.fillRect(-13, -30, 26, 5);

  // Determined eyes facing right
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(3, -25, 3, 4);
  ctx.fillRect(8, -25, 3, 4);

  // Rotating aiming arm & weapon
  ctx.save();
  ctx.translate(0, PLAYER_SHOULDER_OFFSET_Y);
  ctx.rotate(aimAngleRad);

  const kick = -recoil * 9;
  if (ammoType === 'saw') {
    // Saw-blade launcher
    ctx.fillStyle = '#475569';
    ctx.fillRect(8 + kick, -8, 28, 16);
    ctx.fillStyle = '#f43f5e';
    ctx.fillRect(26 + kick, -10, 8, 20);
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(8 + kick, -8, 28, 16);
  } else {
    // Crisp heavy revolver / tactical pistol
    ctx.fillStyle = '#334155';
    ctx.fillRect(8 + kick, -5, 28, 9);
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(10 + kick, -4, 24, 3);
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(8 + kick, -5, 28, 9);
  }

  // Hand
  ctx.fillStyle = '#f6cfa0';
  ctx.beginPath();
  ctx.arc(11 + kick, 2, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Muzzle flash burst
  if (muzzleFlash > 0) {
    ctx.fillStyle = '#fef08a';
    ctx.globalAlpha = muzzleFlash;
    ctx.beginPath();
    ctx.arc(PLAYER_MUZZLE_LENGTH + 6, 0, 14 * muzzleFlash, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f97316';
    ctx.beginPath();
    ctx.arc(PLAYER_MUZZLE_LENGTH + 4, 0, 8 * muzzleFlash, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  }

  ctx.restore();
  ctx.restore();
}

function drawDottedGuide(
  ctx: CanvasRenderingContext2D,
  points: { x: number; y: number }[],
  color: string,
  dotRadius: number,
  spacing: number,
  alpha: number,
  bounced: boolean
): void {
  if (points.length < 2) return;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;

  for (let s = 0; s < points.length - 1; s++) {
    const a = points[s];
    const b = points[s + 1];
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const len = Math.hypot(dx, dy);
    if (len < 2) continue;

    // Fade second reflected leg slightly so primary path reads strongest
    ctx.globalAlpha = s === 0 ? alpha : alpha * 0.72;
    const maxLen = s === 0 ? len : Math.min(len, 420);
    for (let d = 14; d < maxLen; d += spacing) {
      const t = d / len;
      const x = a.x + dx * t;
      const y = a.y + dy * t;
      ctx.beginPath();
      ctx.arc(x, y, s === 0 ? dotRadius : dotRadius * 0.85, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Impact bounce ring marker at first wall reflection
  if (bounced && points.length >= 2) {
    const hp = points[1];
    ctx.globalAlpha = Math.min(1, alpha * 1.15);
    ctx.strokeStyle = color;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(hp.x, hp.y, 9, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}

export function renderWorld(ctx: CanvasRenderingContext2D, state: RenderWorldState): void {
  ctx.save();
  ctx.clearRect(0, 0, VIRTUAL_WIDTH, VIRTUAL_HEIGHT);
  ctx.translate(state.shakeX, state.shakeY);

  drawChapterBackdrop(ctx, state.chapter, state.time);
  drawArenaFrame(ctx, state.chapter);

  // Switches & power cables behind actors
  for (const sw of state.switches) {
    const door = state.doors.find((d) => d.id === sw.doorId);
    drawSwitchAndDoor(ctx, sw, door);
  }

  // Portals
  for (const portal of state.portals) {
    drawPortal(ctx, portal, state.time);
  }

  // Static walls
  for (const w of state.walls) {
    drawWall(ctx, w, state.chapter);
  }

  // Moving platforms & sliding doors
  for (const p of state.platforms) {
    drawPlatform(ctx, p);
  }
  for (const d of state.doors) {
    drawDoor(ctx, d);
  }

  // Angled steel ramps
  for (const r of state.ramps) {
    drawRamp(ctx, r);
  }

  // Glass panels
  for (const g of state.glass) {
    drawGlass(ctx, g);
  }

  // Crates
  for (const c of state.crates) {
    drawCrate(ctx, c);
  }

  // Barrels
  for (const b of state.barrels) {
    drawBarrel(ctx, b, state.time);
  }

  // Optional Hint guide line (amber dashed path from stored hintAngle)
  if (state.hintActive) {
    drawDottedGuide(ctx, state.hintPath.points, '#fbbf24', 4.2, 22, 0.85, state.hintPath.bounced);
  }

  // Dotted laser aim preview showing initial path + first wall reflection
  if (state.isAiming || state.showHoverAim) {
    const alpha = state.isAiming ? 0.92 : 0.42;
    drawDottedGuide(
      ctx,
      state.previewPath.points,
      state.chapter.id === 5 ? '#fb7185' : '#fef08a',
      state.isAiming ? 3.8 : 3,
      20,
      alpha,
      state.previewPath.bounced
    );
  }

  // Zombies
  for (const z of state.zombies) {
    drawZombie(ctx, z, state.time);
  }

  // Player survivor
  const ammoType = state.projectiles[0]?.type ?? (state.chapter.id === 5 ? 'saw' : 'bullet');
  drawPlayer(
    ctx,
    state.player,
    state.aimAngleRad,
    state.recoil,
    state.muzzleFlash,
    state.time,
    ammoType
  );

  // Projectiles & glowing trails
  for (const proj of state.projectiles) {
    if (!proj.alive) continue;
    if (proj.trail.length > 1) {
      ctx.save();
      ctx.strokeStyle = proj.type === 'saw' ? 'rgba(244, 63, 94, 0.65)' : 'rgba(253, 224, 71, 0.72)';
      ctx.lineWidth = proj.type === 'saw' ? 7 : 4;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(proj.trail[0].x, proj.trail[0].y);
      for (let i = 1; i < proj.trail.length; i++) {
        ctx.lineTo(proj.trail[i].x, proj.trail[i].y);
      }
      ctx.lineTo(proj.x, proj.y);
      ctx.stroke();
      ctx.restore();
    }

    if (proj.type === 'saw') {
      ctx.save();
      ctx.translate(proj.x, proj.y);
      ctx.rotate(proj.rotation);
      ctx.fillStyle = '#e2e8f0';
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 2;
      ctx.beginPath();
      const teeth = 8;
      for (let i = 0; i < teeth * 2; i++) {
        const ang = (i * Math.PI) / teeth;
        const rad = i % 2 === 0 ? proj.radius + 3 : proj.radius - 3;
        const px = Math.cos(ang) * rad;
        const py = Math.sin(ang) * rad;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#f43f5e';
      ctx.beginPath();
      ctx.arc(0, 0, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    } else {
      ctx.save();
      ctx.fillStyle = '#fef08a';
      ctx.shadowColor = '#f59e0b';
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.arc(proj.x, proj.y, proj.radius + 1.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(proj.x, proj.y, proj.radius * 0.55, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  // Particles
  for (const pt of state.particles) {
    ctx.save();
    ctx.globalAlpha = Math.max(0, pt.alpha);
    ctx.translate(pt.x, pt.y);
    ctx.rotate(pt.rotation);

    if (pt.shape === 'ring') {
      ctx.strokeStyle = pt.color;
      ctx.lineWidth = Math.max(2, 6 * pt.alpha);
      ctx.beginPath();
      ctx.arc(0, 0, pt.size, 0, Math.PI * 2);
      ctx.stroke();
    } else if (pt.shape === 'rect' || pt.shape === 'casing') {
      ctx.fillStyle = pt.color;
      ctx.fillRect(-pt.size, -pt.size * 0.45, pt.size * 2, pt.size * 0.9);
    } else if (pt.shape === 'shard') {
      ctx.fillStyle = pt.color;
      ctx.beginPath();
      ctx.moveTo(0, -pt.size);
      ctx.lineTo(pt.size * 0.8, pt.size * 0.7);
      ctx.lineTo(-pt.size * 0.7, pt.size * 0.4);
      ctx.closePath();
      ctx.fill();
    } else {
      ctx.fillStyle = pt.color;
      ctx.beginPath();
      ctx.arc(0, 0, pt.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // Crisp drag reticle under pointer while aiming
  if (state.isAiming && state.pointerWorld) {
    ctx.save();
    ctx.translate(state.pointerWorld.x, state.pointerWorld.y);
    ctx.strokeStyle = 'rgba(254, 240, 138, 0.85)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, 14, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-20, 0);
    ctx.lineTo(-8, 0);
    ctx.moveTo(8, 0);
    ctx.lineTo(20, 0);
    ctx.moveTo(0, -20);
    ctx.lineTo(0, -8);
    ctx.moveTo(0, 8);
    ctx.lineTo(0, 20);
    ctx.stroke();
    ctx.restore();
  }

  ctx.restore();
}

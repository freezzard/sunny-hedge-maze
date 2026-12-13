// Scene rendering for Sunny Hedge Maze: cream stone paths, flowering
// emerald hedge blocks with extruded shadows, breadcrumb paw prints, the
// teal pin route, drifting petals, then keys, gate, bees and the fox.
// The garden is bright at every pixel; contrast comes from saturated
// green against warm stone, gold keys and the orange fox.

import {
  COLS, ROWS, TILE, ORIGIN_X, ORIGIN_Y, STAGE_W, STAGE_H, HUD_H, PALETTE,
} from "./config.js";
import { hashTileSunny } from "./random.js";
import {
  drawBeeSunny, drawFlowerSunny, drawFoxSunny, drawGateSunny, drawKeySunny,
  roundedRectSunny,
} from "./sprites.js";
import { drawParticlesSunny } from "./particles.js";

const FLOWER_COLORS = [PALETTE.flowerPink, PALETTE.flowerWhite, PALETTE.flowerGold, "#c084fc"];

function drawGardenBaseSunny(ctx, world) {
  ctx.fillStyle = PALETTE.grass;
  ctx.fillRect(0, HUD_H, STAGE_W, STAGE_H - HUD_H);
  // Flower borders down both grass strips beside the maze.
  for (let i = 0; i < 26; i += 1) {
    const y = HUD_H + 18 + i * 24;
    const leftHash = hashTileSunny(3, i, 41);
    const rightHash = hashTileSunny(29, i, 43);
    drawFlowerSunny(ctx, 12 + leftHash * 18, y, 6, FLOWER_COLORS[i % 4]);
    drawFlowerSunny(ctx, STAGE_W - 30 + rightHash * 18, y + 10, 6, FLOWER_COLORS[(i + 2) % 4]);
  }
  ctx.fillStyle = PALETTE.soil;
  roundedRectSunny(ctx, ORIGIN_X - 8, ORIGIN_Y - 4, COLS * TILE + 16, ROWS * TILE + 8, 18);
  ctx.fill();
  void world;
}

function drawStoneFloorSunny(ctx, world) {
  for (let ty = 0; ty < ROWS; ty += 1) {
    for (let tx = 0; tx < COLS; tx += 1) {
      if (world.grid[ty][tx] === 0) {
      const px = ORIGIN_X + tx * TILE;
      const py = ORIGIN_Y + ty * TILE;
      ctx.fillStyle = (tx + ty) % 2 === 0 ? PALETTE.stoneA : PALETTE.stoneB;
      ctx.fillRect(px, py, TILE, TILE);
      ctx.fillStyle = PALETTE.stoneSpeck;
      for (let speck = 0; speck < 4; speck += 1) {
        const sx = px + 6 + hashTileSunny(tx, ty, speck * 7 + 1) * (TILE - 12);
        const sy = py + 6 + hashTileSunny(tx, ty, speck * 7 + 2) * (TILE - 12);
        ctx.beginPath();
        ctx.arc(sx, sy, 2.1, 0, Math.PI * 2);
        ctx.fill();
      }
      // A tiny grass tuft where stone meets hedge.
      if (hashTileSunny(tx, ty, 97) > 0.72) {
        ctx.strokeStyle = PALETTE.grassDeep;
        ctx.lineWidth = 2.4;
        ctx.lineCap = "round";
        const gx = px + 8 + hashTileSunny(tx, ty, 98) * 30;
        const gy = py + TILE - 5;
        ctx.beginPath();
        ctx.moveTo(gx, gy);
        ctx.lineTo(gx - 4, gy - 9);
        ctx.moveTo(gx + 4, gy);
        ctx.lineTo(gx + 5, gy - 11);
        ctx.moveTo(gx + 8, gy);
        ctx.lineTo(gx + 12, gy - 8);
        ctx.stroke();
      }
      }
    }
  }
}

function drawHedgesSunny(ctx, world) {
  for (let ty = 0; ty < ROWS; ty += 1) {
    for (let tx = 0; tx < COLS; tx += 1) {
      if (world.grid[ty][tx] === 1) {
      const px = ORIGIN_X + tx * TILE;
      const py = ORIGIN_Y + ty * TILE;
      // Extruded south shadow gives every hedge block its height.
      ctx.fillStyle = "rgba(20,83,45,0.38)";
      roundedRectSunny(ctx, px + 2, py + 9, TILE - 2, TILE - 4, 13);
      ctx.fill();
      ctx.fillStyle = PALETTE.hedgeBody;
      roundedRectSunny(ctx, px + 1, py + 1, TILE - 2, TILE - 5, 13);
      ctx.fill();
      ctx.fillStyle = PALETTE.hedgeTop;
      roundedRectSunny(ctx, px + 4, py + 2, TILE - 8, TILE - 16, 11);
      ctx.fill();
      // Leaf clusters in three greens, placed by tile hash.
      const leafColors = [PALETTE.hedgeLeaf, PALETTE.hedgeDeep, PALETTE.hedgeBody];
      for (let leaf = 0; leaf < 6; leaf += 1) {
        const lx = px + 8 + hashTileSunny(tx, ty, leaf * 13 + 3) * (TILE - 16);
        const ly = py + 7 + hashTileSunny(tx, ty, leaf * 13 + 5) * (TILE - 20);
        const lr = 5.5 + hashTileSunny(tx, ty, leaf * 13 + 8) * 5.5;
        ctx.fillStyle = leafColors[leaf % 3];
        ctx.beginPath();
        ctx.arc(lx, ly, lr, 0, Math.PI * 2);
        ctx.fill();
      }
      // Sunlit top bevel.
      ctx.strokeStyle = "rgba(187,247,208,0.9)";
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(px + 9, py + 4);
      ctx.lineTo(px + TILE - 9, py + 4);
      ctx.stroke();
      // Flowers sprinkled through the hedge tops.
      const flowerRoll = hashTileSunny(tx, ty, 61);
      if (flowerRoll > 0.42) {
        const fx = px + 11 + hashTileSunny(tx, ty, 62) * (TILE - 22);
        const fy = py + 10 + hashTileSunny(tx, ty, 63) * (TILE - 24);
        drawFlowerSunny(ctx, fx, fy, 5.4, FLOWER_COLORS[Math.floor(flowerRoll * 10) % 4]);
      }
      if (flowerRoll > 0.8) {
        const fx = px + 11 + hashTileSunny(tx, ty, 64) * (TILE - 22);
        const fy = py + 10 + hashTileSunny(tx, ty, 65) * (TILE - 24);
        drawFlowerSunny(ctx, fx, fy, 4.6, FLOWER_COLORS[Math.floor(flowerRoll * 20) % 4]);
      }
      }
    }
  }
}

function drawCrumbsSunny(ctx, world) {
  for (const crumb of world.crumbs) {
    ctx.save();
    ctx.globalAlpha = crumb.alpha;
    ctx.fillStyle = PALETTE.crumb;
    ctx.beginPath();
    ctx.ellipse(crumb.x, crumb.y, 5.5, 4.2, crumb.angle, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(crumb.x - 6, crumb.y - 6, 2.2, 0, Math.PI * 2);
    ctx.arc(crumb.x, crumb.y - 8, 2.2, 0, Math.PI * 2);
    ctx.arc(crumb.x + 6, crumb.y - 6, 2.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

function drawPinRouteSunny(ctx, world) {
  if (!world.pinActive || world.pinPath.length < 2) return;
  ctx.save();
  ctx.strokeStyle = PALETTE.pinTeal;
  ctx.lineWidth = 6;
  ctx.lineCap = "round";
  ctx.setLineDash([2, 15]);
  ctx.beginPath();
  ctx.moveTo(world.player.x, world.player.y);
  for (let i = world.pinIndex; i < world.pinPath.length; i += 1) {
    const node = world.pinPath[i];
    ctx.lineTo(ORIGIN_X + node.x * TILE + TILE / 2, ORIGIN_Y + node.y * TILE + TILE / 2);
  }
  ctx.stroke();
  ctx.setLineDash([]);
  const pinX = ORIGIN_X + world.pinTile.x * TILE + TILE / 2;
  const pinY = ORIGIN_Y + world.pinTile.y * TILE + TILE / 2;
  const bob = Math.sin(world.time * 5) * 4;
  ctx.strokeStyle = "#164e63";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(pinX, pinY);
  ctx.lineTo(pinX, pinY - 42 + bob);
  ctx.stroke();
  ctx.fillStyle = "#f43f5e";
  ctx.beginPath();
  ctx.moveTo(pinX, pinY - 42 + bob);
  ctx.lineTo(pinX + 30, pinY - 33 + bob);
  ctx.lineTo(pinX, pinY - 24 + bob);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = "rgba(22,78,99,0.4)";
  ctx.beginPath();
  ctx.ellipse(pinX, pinY + 3, 13, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawPetalsSunny(ctx, world) {
  ctx.save();
  for (let i = 0; i < 22; i += 1) {
    const seedA = hashTileSunny(i, 7, 71);
    const seedB = hashTileSunny(i, 11, 73);
    const fall = (world.time * (16 + seedA * 22) + seedB * 720) % 700;
    const x = 30 + seedA * 1220 + Math.sin(world.time * 1.4 + i * 1.7) * 26;
    const y = HUD_H + fall;
    ctx.globalAlpha = 0.5;
    ctx.fillStyle = i % 3 === 0 ? "#ffffff" : PALETTE.flowerPink;
    ctx.beginPath();
    ctx.ellipse(x, y, 5, 3, world.time + i, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function drawSceneSunny(ctx, world) {
  ctx.save();
  if (world.shake > 0) {
    const shakeAmount = world.shake * 9;
    ctx.translate(
      Math.sin(world.time * 71) * shakeAmount,
      Math.cos(world.time * 83) * shakeAmount,
    );
  }
  drawGardenBaseSunny(ctx, world);
  drawStoneFloorSunny(ctx, world);
  drawCrumbsSunny(ctx, world);
  drawPinRouteSunny(ctx, world);
  drawHedgesSunny(ctx, world);
  drawGateSunny(ctx, world.gate, world.time);
  for (const key of world.keys) {
    if (!key.taken) drawKeySunny(ctx, key, world.time);
  }
  for (const bee of world.bees) drawBeeSunny(ctx, bee, world.time);
  drawFoxSunny(ctx, world.player, world.time);
  drawParticlesSunny(ctx, world);
  drawPetalsSunny(ctx, world);
  if (world.stingFlash > 0) {
    ctx.fillStyle = "rgba(220,38,38," + Math.min(0.22, world.stingFlash * 0.3) + ")";
    ctx.fillRect(0, HUD_H, STAGE_W, STAGE_H - HUD_H);
  }
  ctx.restore();
}

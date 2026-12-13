// HUD for Sunny Hedge Maze: sky bar with title, run, timer, key icons,
// score, best, dash meter and a live minimap that fills in as the fox
// explores. Banner pills announce goals; pause, help, win and timeout
// panels explain every control and feature in plain words.

import {
  COLS, ROWS, STAGE_W, STAGE_H, HUD_H, PALETTE, formatClockSunny, tileKeySunny,
} from "./config.js";
import { drawFlowerSunny, roundedRectSunny } from "./sprites.js";
import { exploredFractionSunny } from "./world.js";

function statPillSunny(ctx, x, y, w, label, value, valueColor) {
  ctx.fillStyle = "rgba(255,255,255,0.88)";
  roundedRectSunny(ctx, x, y, w, 58, 14);
  ctx.fill();
  ctx.strokeStyle = "rgba(20,83,45,0.35)";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.textAlign = "center";
  ctx.fillStyle = PALETTE.inkSoft;
  ctx.font = "800 15px system-ui, sans-serif";
  ctx.textBaseline = "middle";
  ctx.fillText(label, x + w / 2, y + 15);
  ctx.fillStyle = valueColor;
  ctx.font = "900 27px system-ui, sans-serif";
  ctx.fillText(value, x + w / 2, y + 40);
}

function drawKeyIconsSunny(ctx, world, x, y) {
  ctx.fillStyle = "rgba(255,255,255,0.88)";
  roundedRectSunny(ctx, x, y, 132, 58, 14);
  ctx.fill();
  ctx.strokeStyle = "rgba(20,83,45,0.35)";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = PALETTE.inkSoft;
  ctx.font = "800 15px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("KEYS", x + 66, y + 15);
  for (let i = 0; i < 3; i += 1) {
    const kx = x + 30 + i * 38;
    const ky = y + 39;
    const held = i < world.keysHeld;
    ctx.save();
    ctx.translate(kx, ky);
    ctx.rotate(-0.5);
    ctx.strokeStyle = held ? PALETTE.keyDeep : "#cbd5e1";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(-7, 0, 6.5, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = held ? PALETTE.keyGold : "#e2e8f0";
    roundedRectSunny(ctx, -2, -3, 19, 6, 3);
    ctx.fill();
    ctx.fillRect(11, 2, 4, 8);
    ctx.fillRect(16, 2, 4, 10);
    ctx.restore();
  }
}

export function drawMinimapSunny(ctx, world) {
  const mapX = STAGE_W - 186;
  const mapY = 10;
  const mapW = 162;
  const mapH = 76;
  ctx.fillStyle = "rgba(255,255,255,0.92)";
  roundedRectSunny(ctx, mapX - 6, mapY - 4, mapW + 12, mapH + 8, 12);
  ctx.fill();
  ctx.strokeStyle = "rgba(20,83,45,0.45)";
  ctx.lineWidth = 2;
  ctx.stroke();
  const cellW = mapW / COLS;
  const cellH = mapH / ROWS;
  for (let ty = 0; ty < ROWS; ty += 1) {
    for (let tx = 0; tx < COLS; tx += 1) {
      const seen = world.explored.has(tileKeySunny(tx, ty));
      const wall = world.grid[ty][tx] === 1;
      ctx.fillStyle = "#e7f3d8";
      if (seen && wall) ctx.fillStyle = PALETTE.hedgeBody;
      if (seen && !wall) ctx.fillStyle = "#fde9bd";
      ctx.fillRect(mapX + tx * cellW, mapY + ty * cellH, cellW - 0.4, cellH - 0.4);
    }
  }
  // Gate, remaining keys and the fox ride on top of the explored fill.
  ctx.fillStyle = world.gate.open ? PALETTE.gateOpen : "#64748b";
  ctx.fillRect(mapX + world.gate.tileX * cellW - 3, mapY + world.gate.tileY * cellH - 3, 12, 12);
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 1.6;
  ctx.strokeRect(mapX + world.gate.tileX * cellW - 3, mapY + world.gate.tileY * cellH - 3, 12, 12);
  for (const key of world.keys) {
    if (!key.taken) {
    ctx.fillStyle = PALETTE.keyGold;
    ctx.beginPath();
    ctx.arc(mapX + key.tileX * cellW + 3, mapY + key.tileY * cellH + 3, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = PALETTE.keyDeep;
    ctx.lineWidth = 1.6;
    ctx.stroke();
    }
  }
  const foxTileX = (world.player.x - 40) / 48;
  const foxTileY = (world.player.y - HUD_H) / 48;
  ctx.fillStyle = PALETTE.foxOrange;
  ctx.beginPath();
  ctx.arc(mapX + foxTileX * cellW, mapY + foxTileY * cellH, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 2.2;
  ctx.stroke();
  ctx.fillStyle = "rgba(255,255,255,0.92)";
  roundedRectSunny(ctx, mapX + 2, mapY + 2, 74, 20, 9);
  ctx.fill();
  ctx.fillStyle = PALETTE.ink;
  ctx.font = "800 14px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("MAP " + Math.round(exploredFractionSunny(world) * 100) + "%", mapX + 39, mapY + 13);
}

export function drawHudSunny(ctx, world, muted) {
  const sky = ctx.createLinearGradient(0, 0, 0, HUD_H);
  sky.addColorStop(0, PALETTE.skyTop);
  sky.addColorStop(1, PALETTE.skyLow);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, STAGE_W, HUD_H);
  // Sun with rays behind the title block.
  ctx.save();
  ctx.translate(52, 44);
  ctx.strokeStyle = PALETTE.sunRim;
  ctx.lineWidth = 5;
  ctx.lineCap = "round";
  for (let ray = 0; ray < 8; ray += 1) {
    const angle = (ray / 8) * Math.PI * 2 + world.time * 0.12;
    ctx.beginPath();
    ctx.moveTo(Math.cos(angle) * 30, Math.sin(angle) * 30);
    ctx.lineTo(Math.cos(angle) * 40, Math.sin(angle) * 40);
    ctx.stroke();
  }
  ctx.fillStyle = PALETTE.sunCore;
  ctx.beginPath();
  ctx.arc(0, 0, 27, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = PALETTE.sunRim;
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = "#92400e";
  ctx.beginPath();
  ctx.arc(-8, -3, 3, 0, Math.PI * 2);
  ctx.arc(8, -3, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#92400e";
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.arc(0, 3, 10, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();
  ctx.restore();
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillStyle = PALETTE.ink;
  ctx.font = "900 33px system-ui, sans-serif";
  ctx.fillText("SUNNY HEDGE MAZE", 104, 34);
  ctx.fillStyle = PALETTE.inkSoft;
  ctx.font = "700 17px system-ui, sans-serif";
  ctx.fillText("3 gold keys - dodge bees - Sun Gate", 106, 62);
  drawFlowerSunny(ctx, 452, 30, 8, PALETTE.flowerPink);
  drawFlowerSunny(ctx, 452, 64, 7, PALETTE.flowerWhite);
  statPillSunny(ctx, 478, 18, 86, "RUN", String(world.run), PALETTE.ink);
  const timeDanger = world.timeLeft < 15 && world.phase === "play";
  const timeColor = timeDanger ? PALETTE.danger : PALETTE.ink;
  statPillSunny(ctx, 572, 18, 104, "TIME", formatClockSunny(world.timeLeft), timeColor);
  drawKeyIconsSunny(ctx, world, 684, 18);
  statPillSunny(ctx, 824, 18, 118, "SCORE", String(world.score), PALETTE.ink);
  statPillSunny(ctx, 950, 18, 104, "BEST", String(Math.max(world.best, world.score)), PALETTE.inkSoft);
  drawMinimapSunny(ctx, world);
  // Dash meter and sound state tucked under the title line.
  const dashReady = world.player.dashCooldown <= 0;
  ctx.fillStyle = "rgba(20,83,45,0.18)";
  roundedRectSunny(ctx, 106, 78, 130, 10, 5);
  ctx.fill();
  ctx.fillStyle = dashReady ? PALETTE.gateOpen : "#94a3b8";
  const dashFill = dashReady ? 130 : 130 * (1 - world.player.dashCooldown / 1.4);
  roundedRectSunny(ctx, 106, 78, Math.max(10, dashFill), 10, 5);
  ctx.fill();
  ctx.fillStyle = PALETTE.inkSoft;
  ctx.font = "800 14px system-ui, sans-serif";
  ctx.textAlign = "left";
  ctx.fillText(dashReady ? "DASH READY" : "DASH...", 244, 84);
  ctx.fillText(muted ? "SOUND OFF (M)" : "SOUND ON (M)", 352, 84);
  ctx.fillStyle = PALETTE.hedgeDeep;
  ctx.fillRect(0, HUD_H - 4, STAGE_W, 4);
}

export function drawBannerSunny(ctx, world) {
  if (world.time > world.bannerUntil || world.phase !== "play") return;
  const remaining = world.bannerUntil - world.time;
  const alpha = Math.min(1, remaining / 0.5);
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = "rgba(20,83,45,0.92)";
  roundedRectSunny(ctx, STAGE_W / 2 - 270, HUD_H + 18, 540, 74, 18);
  ctx.fill();
  ctx.strokeStyle = PALETTE.keyGold;
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#ffffff";
  ctx.font = "900 34px system-ui, sans-serif";
  ctx.fillText(world.bannerText, STAGE_W / 2, HUD_H + 44);
  ctx.fillStyle = "#fef9c3";
  ctx.font = "700 18px system-ui, sans-serif";
  ctx.fillText(world.bannerSub, STAGE_W / 2, HUD_H + 72);
  ctx.restore();
}

export function drawCoverTitleSunny(ctx, world) {
  if (!world.coverTitle) return;
  ctx.save();
  ctx.fillStyle = "rgba(255,251,235,0.94)";
  roundedRectSunny(ctx, STAGE_W / 2 - 360, HUD_H + 26, 720, 128, 24);
  ctx.fill();
  ctx.strokeStyle = PALETTE.hedgeBody;
  ctx.lineWidth = 4;
  ctx.stroke();
  drawFlowerSunny(ctx, STAGE_W / 2 - 318, HUD_H + 62, 13, PALETTE.flowerPink);
  drawFlowerSunny(ctx, STAGE_W / 2 + 318, HUD_H + 62, 13, PALETTE.flowerPink);
  drawFlowerSunny(ctx, STAGE_W / 2 - 318, HUD_H + 116, 10, PALETTE.flowerGold);
  drawFlowerSunny(ctx, STAGE_W / 2 + 318, HUD_H + 116, 10, PALETTE.flowerGold);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = PALETTE.ink;
  ctx.font = "900 54px system-ui, sans-serif";
  ctx.fillText("SUNNY HEDGE MAZE", STAGE_W / 2, HUD_H + 70);
  ctx.fillStyle = "#92400e";
  ctx.font = "800 23px system-ui, sans-serif";
  ctx.fillText("Grab 3 gold keys, dodge the bees, escape the Sun Gate!", STAGE_W / 2, HUD_H + 118);
  ctx.restore();
}

export function drawHintBarSunny(ctx) {
  ctx.save();
  ctx.fillStyle = "rgba(20,83,45,0.88)";
  roundedRectSunny(ctx, STAGE_W / 2 - 430, STAGE_H - 40, 860, 32, 16);
  ctx.fill();
  ctx.fillStyle = "#ffffff";
  ctx.font = "700 17px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(
    "WASD / arrows move  -  Shift dash  -  Click set pin  -  P pause  -  H help  -  R restart",
    STAGE_W / 2,
    STAGE_H - 23,
  );
  ctx.restore();
}

function panelSunny(ctx, title, lines, accent) {
  ctx.save();
  ctx.fillStyle = "rgba(20,83,45,0.42)";
  ctx.fillRect(0, HUD_H, STAGE_W, STAGE_H - HUD_H);
  const panelH = 150 + lines.length * 34;
  const panelY = STAGE_H / 2 - panelH / 2 + 30;
  ctx.fillStyle = "rgba(255,251,235,0.97)";
  roundedRectSunny(ctx, STAGE_W / 2 - 360, panelY, 720, panelH, 26);
  ctx.fill();
  ctx.strokeStyle = accent;
  ctx.lineWidth = 5;
  ctx.stroke();
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = PALETTE.ink;
  ctx.font = "900 46px system-ui, sans-serif";
  ctx.fillText(title, STAGE_W / 2, panelY + 58);
  ctx.font = "700 22px system-ui, sans-serif";
  ctx.fillStyle = "#3f3f46";
  lines.forEach((line, index) => {
    ctx.fillText(line, STAGE_W / 2, panelY + 118 + index * 34);
  });
  ctx.restore();
}

export function drawOverlaySunny(ctx, world) {
  if (world.phase === "paused") {
    panelSunny(ctx, "PAUSED", [
      "The garden waits for you, little fox.",
      "Press P or Esc to keep exploring.",
      "WASD / arrows move, Shift dashes, click drops a pin.",
    ], PALETTE.hedgeBody);
  }
  if (world.phase === "help") {
    panelSunny(ctx, "HOW TO PLAY", [
      "Find the 3 gold keys in the garden corners.",
      "Bees patrol and chase: a sting costs 5 seconds.",
      "Dash with Shift or Space for a burst of speed.",
      "Click any path to drop a pin; the fox follows the route.",
      "The minimap fills in as you explore new hedges.",
      "Open the Sun Gate, escape, and the next run gets faster.",
      "Press H or Esc to return to the maze.",
    ], PALETTE.keyDeep);
  }
  if (world.phase === "won") {
    panelSunny(ctx, "YOU ESCAPED!", [
      "Run " + world.run + " cleared with " + formatClockSunny(world.timeLeft) + " to spare.",
      "Score " + world.score + "  -  Best " + Math.max(world.best, world.score),
      "Press Enter for the next, faster garden run.",
    ], PALETTE.gateOpen);
  }
  if (world.phase === "timeout") {
    panelSunny(ctx, "OUT OF TIME", [
      "The sun set on run " + world.run + " with " + world.keysHeld + " of 3 keys.",
      "Score " + world.score + "  -  Best " + Math.max(world.best, world.score),
      "Press R to try this garden again.",
    ], PALETTE.danger);
  }
}

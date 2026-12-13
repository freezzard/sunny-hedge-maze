// Screenshot staging for Sunny Hedge Maze, driven by ?shot= in the URL.
// Each preset arranges the real game state into one honest moment: cover
// exploration, mid-run with two keys, a tense bee chase on low time, and
// the emerald Sun Gate climax. The fox and an active object always sit in
// the middle third of the frame so thumbnails stay readable.

import { PALETTE, tileCenterX, tileCenterY, tileKeySunny } from "./config.js";
import { bfsDistancesSunny, bfsSunny } from "./maze.js";
import { spawnBurstSunny, spawnConfettiSunny } from "./particles.js";
import { START_TILE, setBannerSunny } from "./world.js";

function placeFoxSunny(world, tileX, tileY, face) {
  world.player.x = tileCenterX(tileX);
  world.player.y = tileCenterY(tileY);
  world.player.face = face;
  world.player.moving = true;
  world.player.lastCrumbX = world.player.x;
  world.player.lastCrumbY = world.player.y;
}

function placeKeySunny(world, index, tileX, tileY, taken) {
  const key = world.keys[index];
  key.tileX = tileX;
  key.tileY = tileY;
  key.x = tileCenterX(tileX);
  key.y = tileCenterY(tileY);
  key.taken = taken;
}

function placeBeeSunny(world, index, tileX, tileY, mode) {
  const bee = world.bees[index];
  bee.x = tileCenterX(tileX);
  bee.y = tileCenterY(tileY);
  bee.tileX = tileX;
  bee.tileY = tileY;
  bee.mode = mode;
  bee.stun = 0;
  bee.repathIn = 99;
  bee.path = [];
  bee.pathIndex = 0;
}

function stageExploredSunny(world, fraction) {
  const distances = bfsDistancesSunny(world.grid, START_TILE.x, START_TILE.y);
  const sorted = Array.from(distances.entries()).sort((a, b) => a[1] - b[1]);
  const wanted = Math.floor(sorted.length * fraction);
  world.explored = new Set();
  for (let i = 0; i < wanted; i += 1) world.explored.add(sorted[i][0]);
  // Hedge tiles beside explored paths count as seen on the minimap too.
  const hedgeTags = [];
  for (const tag of world.explored) {
    const parts = tag.split(",");
    const tx = Number(parts[0]);
    const ty = Number(parts[1]);
    const around = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    for (const step of around) {
      const nx = tx + step[0];
      const ny = ty + step[1];
      if (nx >= 0 && ny >= 0 && nx < 25 && ny < 13) hedgeTags.push(tileKeySunny(nx, ny));
    }
  }
  for (const tag of hedgeTags) world.explored.add(tag);
}

function stageCrumbsSunny(world, goalTileX, goalTileY) {
  const path = bfsSunny(world.grid, START_TILE.x, START_TILE.y, goalTileX, goalTileY);
  world.crumbs = [];
  path.forEach((node, index) => {
    if (index % 1 === 0) {
      world.crumbs.push({
        x: tileCenterX(node.x) + ((index * 37) % 13) - 6,
        y: tileCenterY(node.y) + 22,
        angle: index * 0.7,
        alpha: 0.34 + (index / Math.max(1, path.length)) * 0.34,
      });
    }
  });
}

function stagePinSunny(world, goalTileX, goalTileY) {
  const fromTileX = Math.floor((world.player.x - 40) / 48);
  const fromTileY = Math.floor((world.player.y - 96) / 48);
  world.pinPath = bfsSunny(world.grid, fromTileX, fromTileY, goalTileX, goalTileY);
  world.pinTile = { x: goalTileX, y: goalTileY };
  world.pinIndex = 1;
  world.pinActive = world.pinPath.length > 1;
}

export function applyShotSunny(world, shotName) {
  world.shotMode = true;
  world.time = 12.34;
  world.phase = "play";
  world.bannerUntil = 0;
  if (shotName === "cover") {
    world.coverTitle = true;
    world.run = 1;
    world.score = 420;
    world.timeLeft = 88;
    world.keysHeld = 0;
    placeFoxSunny(world, 9, 7, 1);
    placeKeySunny(world, 0, 11, 5, false);
    placeBeeSunny(world, 0, 19, 3, "patrol");
    placeBeeSunny(world, 1, 19, 9, "patrol");
    placeBeeSunny(world, 2, 5, 11, "patrol");
    stageExploredSunny(world, 0.22);
    stageCrumbsSunny(world, 9, 7);
    spawnBurstSunny(world, world.keys[0].x, world.keys[0].y, [PALETTE.keyGold, "#ffffff"], 18, 120);
  }
  if (shotName === "mid") {
    world.run = 2;
    world.score = 1680;
    world.timeLeft = 47;
    world.keysHeld = 2;
    placeFoxSunny(world, 9, 7, 1);
    placeKeySunny(world, 0, 1, 1, true);
    placeKeySunny(world, 1, 23, 1, true);
    placeKeySunny(world, 2, 15, 5, false);
    placeBeeSunny(world, 0, 19, 9, "patrol");
    placeBeeSunny(world, 1, 7, 3, "patrol");
    placeBeeSunny(world, 2, 17, 11, "patrol");
    stageExploredSunny(world, 0.58);
    stageCrumbsSunny(world, 9, 7);
    stagePinSunny(world, 15, 5);
    setBannerSunny(world, "Gold key 2 of 3! +300", "One more, then the Sun Gate", 99);
  }
  if (shotName === "tense") {
    world.run = 3;
    world.score = 2140;
    world.timeLeft = 9;
    world.keysHeld = 2;
    placeFoxSunny(world, 9, 7, 1);
    world.player.dashTime = 0.2;
    placeKeySunny(world, 0, 1, 1, true);
    placeKeySunny(world, 1, 23, 11, true);
    placeKeySunny(world, 2, 17, 7, false);
    placeBeeSunny(world, 0, 11, 7, "chase");
    placeBeeSunny(world, 1, 19, 3, "patrol");
    placeBeeSunny(world, 2, 7, 11, "patrol");
    stageExploredSunny(world, 0.66);
    stageCrumbsSunny(world, 9, 7);
    for (let i = 0; i < 16; i += 1) {
      world.particles.push({
        x: world.player.x - 24 - i * 11,
        y: world.player.y + 14 + Math.sin(i * 1.6) * 12,
        vx: 0,
        vy: 0,
        life: 0.4,
        maxLife: 0.4,
        size: 13 - i * 0.55,
        color: PALETTE.gateGlow,
        shape: "dot",
        spin: 0,
      });
    }
    setBannerSunny(world, "Bee on your tail!", "9 seconds left - dash to the last key", 99);
  }
  if (shotName === "climax") {
    world.run = 3;
    world.score = 3260;
    world.timeLeft = 38;
    world.keysHeld = 3;
    world.gate.open = true;
    placeFoxSunny(world, 11, 7, 1);
    placeKeySunny(world, 0, 1, 1, true);
    placeKeySunny(world, 1, 23, 1, true);
    placeKeySunny(world, 2, 23, 11, true);
    placeBeeSunny(world, 0, 19, 9, "patrol");
    placeBeeSunny(world, 1, 7, 3, "patrol");
    placeBeeSunny(world, 2, 17, 3, "patrol");
    stageExploredSunny(world, 0.94);
    stageCrumbsSunny(world, 11, 7);
    spawnConfettiSunny(world, world.gate.x, world.gate.y);
    setBannerSunny(world, "SUN GATE OPEN!", "Escape through the glowing EXIT", 99);
  }
  return world;
}

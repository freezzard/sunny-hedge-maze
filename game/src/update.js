// World step for Sunny Hedge Maze: fox movement with hedge collision,
// dash bursts, click-pin path following, bee patrol and chase AI, key
// pickups, sting penalties, close-call bonuses, timer, explored-map
// scoring, breadcrumb paw prints and the Sun Gate win check.

import {
  TILE, ORIGIN_X, ORIGIN_Y, PLAYER_R, PALETTE, distSunny, pxToTileX, pxToTileY,
  tileCenterX, tileCenterY,
} from "./config.js";
import { bfsSunny, isOpenSunny, nearestOpenSunny, openCellsSunny } from "./maze.js";
import { spawnBurstSunny, spawnConfettiSunny, spawnTrailSunny, updateParticlesSunny } from "./particles.js";
import { markExploredSunny, saveBestSunny, setBannerSunny } from "./world.js";

function circleHitsHedgeSunny(world, x, y) {
  const minTileX = pxToTileX(x - PLAYER_R);
  const maxTileX = pxToTileX(x + PLAYER_R);
  const minTileY = pxToTileY(y - PLAYER_R);
  const maxTileY = pxToTileY(y + PLAYER_R);
  let hit = false;
  for (let ty = minTileY; ty <= maxTileY; ty += 1) {
    for (let tx = minTileX; tx <= maxTileX; tx += 1) {
      if (!isOpenSunny(world.grid, tx, ty)) {
        const nearX = Math.max(ORIGIN_X + tx * TILE, Math.min(x, ORIGIN_X + (tx + 1) * TILE));
        const nearY = Math.max(ORIGIN_Y + ty * TILE, Math.min(y, ORIGIN_Y + (ty + 1) * TILE));
        if (distSunny(x, y, nearX, nearY) < PLAYER_R) hit = true;
      }
    }
  }
  return hit;
}

function moveFoxSunny(world, dx, dy) {
  const player = world.player;
  const nextX = player.x + dx;
  if (!circleHitsHedgeSunny(world, nextX, player.y)) player.x = nextX;
  const nextY = player.y + dy;
  if (!circleHitsHedgeSunny(world, player.x, nextY)) player.y = nextY;
}

export function dropPinSunny(world, px, py, sound) {
  const wanted = nearestOpenSunny(world.grid, pxToTileX(px), pxToTileY(py));
  const fromTile = {
    x: Math.max(0, Math.min(24, pxToTileX(world.player.x))),
    y: Math.max(0, Math.min(12, pxToTileY(world.player.y))),
  };
  const fromOpen = nearestOpenSunny(world.grid, fromTile.x, fromTile.y);
  const path = bfsSunny(world.grid, fromOpen.x, fromOpen.y, wanted.x, wanted.y);
  if (path.length > 1) {
    world.pinActive = true;
    world.pinTile = wanted;
    world.pinPath = path;
    world.pinIndex = 1;
    sound.pinDrop();
  }
}

function followPinSunny(world, dt, speed) {
  const player = world.player;
  let moved = false;
  if (world.pinActive && world.pinIndex < world.pinPath.length) {
    const node = world.pinPath[world.pinIndex];
    const targetX = tileCenterX(node.x);
    const targetY = tileCenterY(node.y);
    const gap = distSunny(player.x, player.y, targetX, targetY);
    if (gap < 7) {
      world.pinIndex += 1;
      if (world.pinIndex >= world.pinPath.length) world.pinActive = false;
    }
    if (gap >= 7) {
      const step = Math.min(gap, speed * dt);
      const vx = ((targetX - player.x) / gap) * step;
      const vy = ((targetY - player.y) / gap) * step;
      moveFoxSunny(world, vx, vy);
      if (Math.abs(vx) > 0.4) player.face = vx > 0 ? 1 : -1;
      moved = true;
    }
  }
  return moved;
}

function updateBeesSunny(world, dt, sound) {
  const player = world.player;
  const playerTile = nearestOpenSunny(
    world.grid,
    Math.max(0, Math.min(24, pxToTileX(player.x))),
    Math.max(0, Math.min(12, pxToTileY(player.y))),
  );
  for (const bee of world.bees) {
    bee.stun = Math.max(0, bee.stun - dt);
    bee.repathIn -= dt;
    const beeTile = nearestOpenSunny(
      world.grid,
      Math.max(0, Math.min(24, pxToTileX(bee.x))),
      Math.max(0, Math.min(12, pxToTileY(bee.y))),
    );
    bee.tileX = beeTile.x;
    bee.tileY = beeTile.y;
    if (bee.stun <= 0 && bee.repathIn <= 0) {
      bee.repathIn = 0.65;
      const chasePath = bfsSunny(world.grid, beeTile.x, beeTile.y, playerTile.x, playerTile.y);
      if (chasePath.length > 1 && chasePath.length <= 8) {
        bee.mode = "chase";
        bee.path = chasePath;
        bee.pathIndex = 1;
      }
      if (chasePath.length > 8 || chasePath.length <= 1) {
        bee.mode = "patrol";
        if (bee.pathIndex >= bee.path.length) {
          const cells = openCellsSunny(world.grid);
          const target = cells[Math.floor(world.rng() * cells.length)];
          bee.path = bfsSunny(world.grid, beeTile.x, beeTile.y, target.x, target.y);
          bee.pathIndex = 1;
        }
      }
    }
    if (bee.stun <= 0 && bee.pathIndex < bee.path.length) {
      const node = bee.path[bee.pathIndex];
      const targetX = tileCenterX(node.x);
      const targetY = tileCenterY(node.y);
      const gap = distSunny(bee.x, bee.y, targetX, targetY);
      const beeSpeed = bee.mode === "chase" ? bee.speed * 1.28 : bee.speed;
      if (gap < 6) bee.pathIndex += 1;
      if (gap >= 6) {
        const step = Math.min(gap, beeSpeed * dt);
        bee.x += ((targetX - bee.x) / gap) * step;
        bee.y += ((targetY - bee.y) / gap) * step;
      }
    }
    const foxGap = distSunny(player.x, player.y, bee.x, bee.y);
    if (foxGap < 46 && player.invulnerable <= 0 && bee.stun <= 0) {
      world.timeLeft = Math.max(0, world.timeLeft - 5);
      player.invulnerable = 1.7;
      bee.stun = 1.5;
      world.shake = 0.55;
      world.stingFlash = 0.8;
      world.pinActive = false;
      const knockAngle = Math.atan2(player.y - bee.y, player.x - bee.x);
      moveFoxSunny(world, Math.cos(knockAngle) * 44, Math.sin(knockAngle) * 44);
      setBannerSunny(world, "Bee sting! -5 seconds", "Dash away with Shift", 1.6);
      spawnBurstSunny(world, player.x, player.y, [PALETTE.danger, PALETTE.keyGold, "#ffffff"], 26, 190);
      sound.sting();
    }
    if (foxGap >= 52 && foxGap < 86 && player.dashTime > 0 && world.closeCallCooldown <= 0) {
      world.closeCallCooldown = 2.4;
      world.score += 75;
      setBannerSunny(world, "Close call! +75", "You dashed right past a bee", 1.4);
      sound.closeCall();
    }
  }
}

function updatePickupsSunny(world, sound) {
  const player = world.player;
  for (const key of world.keys) {
    if (!key.taken && distSunny(player.x, player.y, key.x, key.y) < 52) {
      key.taken = true;
      world.keysHeld += 1;
      world.score += 300;
      spawnBurstSunny(world, key.x, key.y, [PALETTE.keyGold, "#ffffff", PALETTE.flowerPink], 44, 230);
      sound.keyChime(world.keysHeld);
      if (world.keysHeld < 3) {
        setBannerSunny(
          world,
          "Gold key " + world.keysHeld + " of 3! +300",
          (3 - world.keysHeld) + " more, then the Sun Gate",
          2.1,
        );
      }
      if (world.keysHeld >= 3 && !world.gate.open) {
        world.gate.open = true;
        setBannerSunny(world, "SUN GATE OPEN!", "Race to the glowing EXIT in the centre", 3.0);
        spawnConfettiSunny(world, world.gate.x, world.gate.y);
        sound.gateOpen();
      }
    }
  }
  if (world.gate.open && distSunny(player.x, player.y, world.gate.x, world.gate.y) < 46) {
    world.phase = "won";
    world.score += 1000 + Math.ceil(world.timeLeft) * 10;
    if (world.score > world.best) {
      world.best = world.score;
      saveBestSunny(world.best);
    }
    spawnConfettiSunny(world, world.gate.x, world.gate.y);
    spawnConfettiSunny(world, player.x, player.y);
    sound.winJingle();
  }
}

export function stepWorldSunny(world, dt, input, sound) {
  world.time += dt;
  world.shake = Math.max(0, world.shake - dt * 1.7);
  world.stingFlash = Math.max(0, world.stingFlash - dt * 1.8);
  updateParticlesSunny(world, dt);
  if (world.phase !== "play") return;
  world.elapsed += dt;
  world.timeLeft -= dt;
  world.closeCallCooldown = Math.max(0, world.closeCallCooldown - dt);
  const player = world.player;
  player.invulnerable = Math.max(0, player.invulnerable - dt);
  player.dashCooldown = Math.max(0, player.dashCooldown - dt);
  player.dashTime = Math.max(0, player.dashTime - dt);
  if (input.dashPressed && player.dashCooldown <= 0) {
    player.dashTime = 0.24;
    player.dashCooldown = 1.4;
    sound.dashWhoosh();
  }
  const speed = player.dashTime > 0 ? 470 : 238;
  let moveX = 0;
  let moveY = 0;
  if (input.left) moveX -= 1;
  if (input.right) moveX += 1;
  if (input.up) moveY -= 1;
  if (input.down) moveY += 1;
  const manual = moveX !== 0 || moveY !== 0;
  if (manual) {
    world.pinActive = false;
    const length = Math.sqrt(moveX * moveX + moveY * moveY);
    moveFoxSunny(world, (moveX / length) * speed * dt, (moveY / length) * speed * dt);
    if (moveX !== 0) player.face = moveX > 0 ? 1 : -1;
    player.moving = true;
  }
  if (!manual) player.moving = followPinSunny(world, dt, speed);
  if (player.dashTime > 0 && player.moving) spawnTrailSunny(world, player.x, player.y);
  // Breadcrumb paw prints trail behind the fox, then slowly fade.
  const crumbGap = distSunny(player.x, player.y, player.lastCrumbX, player.lastCrumbY);
  if (crumbGap > 30) {
    world.crumbs.push({
      x: player.x,
      y: player.y + 24,
      angle: Math.atan2(player.y - player.lastCrumbY, player.x - player.lastCrumbX),
      alpha: 0.62,
    });
    player.lastCrumbX = player.x;
    player.lastCrumbY = player.y;
    while (world.crumbs.length > 260) world.crumbs.shift();
  }
  for (const crumb of world.crumbs) crumb.alpha = Math.max(0.2, crumb.alpha - dt * 0.012);
  const freshTiles = markExploredSunny(world, 2.4);
  world.score += freshTiles * 2;
  updateBeesSunny(world, dt, sound);
  updatePickupsSunny(world, sound);
  if (world.timeLeft <= 0 && world.phase === "play") {
    world.timeLeft = 0;
    world.phase = "timeout";
    if (world.score > world.best) {
      world.best = world.score;
      saveBestSunny(world.best);
    }
    sound.timeoutTone();
  }
}

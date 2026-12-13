// World state for Sunny Hedge Maze: one garden run at a time.
// The fox starts in the south-west corner, three gold keys wait in the
// other corners, the Sun Gate stands in the centre, and bees patrol the
// hedges. Runs get faster and tighter as the run number climbs, score
// carries over, and the best score persists in localStorage.

import { tileCenterX, tileCenterY, tileKeySunny } from "./config.js";
import { growMazeSunny } from "./maze.js";
import { makeRngSunny, pickSunny } from "./random.js";

export const START_TILE = { x: 1, y: 11 };
export const GATE_TILE = { x: 13, y: 7 };
export const KEY_TILES = [
  { x: 1, y: 1 },
  { x: 23, y: 1 },
  { x: 23, y: 11 },
];
export const BEE_TILES = [
  { x: 7, y: 3 },
  { x: 19, y: 9 },
  { x: 13, y: 11 },
];

export function loadBestSunny() {
  let best = 0;
  try {
    const stored = window.localStorage.getItem("sunny-hedge-maze-best");
    if (stored !== null) best = Number(stored) || 0;
  } catch (storageError) {
    best = 0;
    void storageError;
  }
  return best;
}

export function saveBestSunny(best) {
  try {
    window.localStorage.setItem("sunny-hedge-maze-best", String(best));
  } catch (storageError) {
    void storageError;
  }
}

export function createWorldSunny(seed, run, carriedScore) {
  const rng = makeRngSunny(seed * 7919 + run * 104729);
  const grid = growMazeSunny(rng);
  const world = {
    seed,
    run,
    grid,
    rng,
    phase: "play",
    time: 0,
    elapsed: 0,
    timeLeft: Math.max(62, 98 - run * 4),
    score: carriedScore,
    best: loadBestSunny(),
    keysHeld: 0,
    coverTitle: false,
    shotMode: false,
    bannerText: "Find 3 gold keys!",
    bannerSub: "Then escape through the Sun Gate",
    bannerUntil: 3.2,
    shake: 0,
    explored: new Set(),
    crumbs: [],
    particles: [],
    pinActive: false,
    pinTile: { x: 1, y: 11 },
    pinPath: [],
    pinIndex: 0,
    closeCallCooldown: 0,
    stingFlash: 0,
    player: {
      x: tileCenterX(START_TILE.x),
      y: tileCenterY(START_TILE.y),
      vx: 0,
      vy: 0,
      face: 1,
      moving: false,
      dashTime: 0,
      dashCooldown: 0,
      invulnerable: 0,
      crumbDistance: 0,
      lastCrumbX: tileCenterX(START_TILE.x),
      lastCrumbY: tileCenterY(START_TILE.y),
    },
    keys: KEY_TILES.map((tile, index) => ({
      id: index + 1,
      tileX: tile.x,
      tileY: tile.y,
      x: tileCenterX(tile.x),
      y: tileCenterY(tile.y),
      taken: false,
    })),
    gate: {
      tileX: GATE_TILE.x,
      tileY: GATE_TILE.y,
      x: tileCenterX(GATE_TILE.x),
      y: tileCenterY(GATE_TILE.y),
      open: false,
    },
    bees: BEE_TILES.map((tile, index) => ({
      id: index + 1,
      x: tileCenterX(tile.x),
      y: tileCenterY(tile.y),
      tileX: tile.x,
      tileY: tile.y,
      path: [],
      pathIndex: 0,
      speed: 92 + run * 7 + index * 9,
      mode: "patrol",
      stun: 0,
      repathIn: index * 0.7,
      wingPhase: index * 2.1,
    })),
  };
  markExploredSunny(world, 2.4);
  return world;
}

export function markExploredSunny(world, radiusTiles) {
  const playerTileX = Math.floor((world.player.x - 40) / 48);
  const playerTileY = Math.floor((world.player.y - 96) / 48);
  let fresh = 0;
  const reach = Math.ceil(radiusTiles);
  for (let dy = -reach; dy <= reach; dy += 1) {
    for (let dx = -reach; dx <= reach; dx += 1) {
      const within = Math.sqrt(dx * dx + dy * dy) <= radiusTiles;
      const tx = playerTileX + dx;
      const ty = playerTileY + dy;
      if (within && tx >= 0 && ty >= 0 && tx < 25 && ty < 13) {
        const tag = tileKeySunny(tx, ty);
        if (!world.explored.has(tag)) {
          world.explored.add(tag);
          fresh += 1;
        }
      }
    }
  }
  return fresh;
}

export function exploredFractionSunny(world) {
  return world.explored.size / (25 * 13);
}

export function setBannerSunny(world, text, sub, seconds) {
  world.bannerText = text;
  world.bannerSub = sub;
  world.bannerUntil = world.time + seconds;
}

export function beeHomeSunny(world, bee) {
  const homes = [
    { x: 7, y: 3 },
    { x: 19, y: 9 },
    { x: 13, y: 11 },
    { x: 19, y: 3 },
    { x: 7, y: 9 },
  ];
  return pickSunny(world.rng, homes);
}

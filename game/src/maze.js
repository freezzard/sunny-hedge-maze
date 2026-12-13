// Maze growing and pathfinding for Sunny Hedge Maze.
// A recursive backtracker carves the hedge garden on odd tiles, then a few
// extra loops are knocked through so bees and fox have escape routes.
// Breadth-first search powers the click-to-pin route, bee patrols, bee
// chases, the explored minimap staging and breadcrumb trails.

import { COLS, ROWS } from "./config.js";
import { shuffleSunny } from "./random.js";

export function isOpenSunny(grid, tileX, tileY) {
  if (tileX < 0 || tileY < 0 || tileX >= COLS || tileY >= ROWS) return false;
  return grid[tileY][tileX] === 0;
}

export function growMazeSunny(rng) {
  const grid = [];
  for (let y = 0; y < ROWS; y += 1) {
    const row = [];
    for (let x = 0; x < COLS; x += 1) row.push(1);
    grid.push(row);
  }
  const stack = [{ x: 1, y: 1 }];
  grid[1][1] = 0;
  while (stack.length > 0) {
    const cell = stack[stack.length - 1];
    const options = [];
    const jumps = [
      { x: 2, y: 0 },
      { x: -2, y: 0 },
      { x: 0, y: 2 },
      { x: 0, y: -2 },
    ];
    for (const jump of jumps) {
      const nx = cell.x + jump.x;
      const ny = cell.y + jump.y;
      if (nx > 0 && ny > 0 && nx < COLS - 1 && ny < ROWS - 1 && grid[ny][nx] === 1) {
        options.push({ x: nx, y: ny, wx: cell.x + jump.x / 2, wy: cell.y + jump.y / 2 });
      }
    }
    if (options.length === 0) {
      stack.pop();
    }
    if (options.length > 0) {
      const chosen = shuffleSunny(rng, options)[0];
      grid[chosen.wy][chosen.wx] = 0;
      grid[chosen.y][chosen.x] = 0;
      stack.push({ x: chosen.x, y: chosen.y });
    }
  }
  // Knock loop holes through interior hedges: a garden, not a prison.
  let loops = 0;
  let guardTries = 0;
  while (loops < 9 && guardTries < 300) {
    guardTries += 1;
    const lx = 1 + Math.floor(rng() * (COLS - 2));
    const ly = 1 + Math.floor(rng() * (ROWS - 2));
    const horizontalGap = isOpenSunny(grid, lx - 1, ly) && isOpenSunny(grid, lx + 1, ly);
    const verticalGap = isOpenSunny(grid, lx, ly - 1) && isOpenSunny(grid, lx, ly + 1);
    if (grid[ly][lx] === 1 && (horizontalGap || verticalGap)) {
      grid[ly][lx] = 0;
      loops += 1;
    }
  }
  return grid;
}

export function bfsSunny(grid, startX, startY, goalX, goalY) {
  const cameFrom = new Map();
  const queue = [{ x: startX, y: startY }];
  cameFrom.set(startX + "," + startY, "");
  let head = 0;
  while (head < queue.length) {
    const cell = queue[head];
    head += 1;
    if (cell.x === goalX && cell.y === goalY) break;
    const steps = [
      { x: 1, y: 0 },
      { x: -1, y: 0 },
      { x: 0, y: 1 },
      { x: 0, y: -1 },
    ];
    for (const step of steps) {
      const nx = cell.x + step.x;
      const ny = cell.y + step.y;
      const tag = nx + "," + ny;
      if (isOpenSunny(grid, nx, ny) && !cameFrom.has(tag)) {
        cameFrom.set(tag, cell.x + "," + cell.y);
        queue.push({ x: nx, y: ny });
      }
    }
  }
  const path = [];
  const goalTag = goalX + "," + goalY;
  if (cameFrom.has(goalTag)) {
    let cursor = goalTag;
    while (cursor !== "") {
      const parts = cursor.split(",");
      path.unshift({ x: Number(parts[0]), y: Number(parts[1]) });
      cursor = cameFrom.get(cursor);
    }
  }
  return path;
}

export function bfsDistancesSunny(grid, startX, startY) {
  const distances = new Map();
  const queue = [{ x: startX, y: startY, d: 0 }];
  distances.set(startX + "," + startY, 0);
  let head = 0;
  while (head < queue.length) {
    const cell = queue[head];
    head += 1;
    const steps = [
      { x: 1, y: 0 },
      { x: -1, y: 0 },
      { x: 0, y: 1 },
      { x: 0, y: -1 },
    ];
    for (const step of steps) {
      const nx = cell.x + step.x;
      const ny = cell.y + step.y;
      const tag = nx + "," + ny;
      if (isOpenSunny(grid, nx, ny) && !distances.has(tag)) {
        distances.set(tag, cell.d + 1);
        queue.push({ x: nx, y: ny, d: cell.d + 1 });
      }
    }
  }
  return distances;
}

export function nearestOpenSunny(grid, tileX, tileY) {
  if (isOpenSunny(grid, tileX, tileY)) return { x: tileX, y: tileY };
  for (let radius = 1; radius <= 4; radius += 1) {
    for (let dy = -radius; dy <= radius; dy += 1) {
      for (let dx = -radius; dx <= radius; dx += 1) {
        if (isOpenSunny(grid, tileX + dx, tileY + dy)) {
          return { x: tileX + dx, y: tileY + dy };
        }
      }
    }
  }
  return { x: 1, y: 1 };
}

export function openCellsSunny(grid) {
  const cells = [];
  for (let y = 1; y < ROWS - 1; y += 2) {
    for (let x = 1; x < COLS - 1; x += 2) {
      if (isOpenSunny(grid, x, y)) cells.push({ x, y });
    }
  }
  return cells;
}

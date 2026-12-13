// Sunny Hedge Maze: shared constants for a bright daytime garden maze.
// A big orange fox hunts three gold keys between flowering emerald hedges,
// dodges patrolling bees, and escapes through the Sun Gate in the middle.
// Canvas is a fixed 1280x720 stage; the maze fills almost the whole frame
// under a sky-blue HUD bar, so nothing on screen is dark or empty.

export const STAGE_W = 1280;
export const STAGE_H = 720;
export const HUD_H = 96;
export const TILE = 48;
export const COLS = 25;
export const ROWS = 13;
export const ORIGIN_X = 40;
export const ORIGIN_Y = HUD_H;
export const PLAYER_R = 15;
export const FOX_DRAW = 80;
export const KEY_DRAW = 58;
export const BEE_DRAW = 56;

export const PALETTE = {
  skyTop: "#aee3ff",
  skyLow: "#fff3cf",
  sunCore: "#ffd166",
  sunRim: "#ffb703",
  grass: "#7cc24f",
  grassDeep: "#5da83c",
  soil: "#d9b878",
  stoneA: "#f8ead0",
  stoneB: "#f1dcb2",
  stoneSpeck: "#dfc28d",
  hedgeBody: "#16a34a",
  hedgeTop: "#22c55e",
  hedgeLeaf: "#4ade80",
  hedgeDeep: "#15803d",
  hedgeShadow: "#14532d",
  flowerPink: "#ff7bac",
  flowerWhite: "#ffffff",
  flowerGold: "#ffd166",
  foxOrange: "#f97316",
  foxDeep: "#ea580c",
  foxCream: "#fff7e6",
  scarfTeal: "#0d9488",
  keyGold: "#ffd166",
  keyDeep: "#d97706",
  gateOpen: "#10b981",
  gateGlow: "#2dd4bf",
  gateStone: "#cbd5e1",
  gateStoneDeep: "#94a3b8",
  ink: "#14532d",
  inkSoft: "#3f6212",
  danger: "#dc2626",
  pinTeal: "#0891b2",
  crumb: "#b45309",
};

export function clampSunny(value, low, high) {
  return Math.max(low, Math.min(high, value));
}

export function lerpSunny(fromValue, toValue, amount) {
  return fromValue + (toValue - fromValue) * amount;
}

export function distSunny(ax, ay, bx, by) {
  const dx = bx - ax;
  const dy = by - ay;
  return Math.sqrt(dx * dx + dy * dy);
}

export function tileCenterX(tileX) {
  return ORIGIN_X + tileX * TILE + TILE / 2;
}

export function tileCenterY(tileY) {
  return ORIGIN_Y + tileY * TILE + TILE / 2;
}

export function pxToTileX(px) {
  return Math.floor((px - ORIGIN_X) / TILE);
}

export function pxToTileY(py) {
  return Math.floor((py - ORIGIN_Y) / TILE);
}

export function tileKeySunny(tileX, tileY) {
  return tileX + "," + tileY;
}

export function formatClockSunny(totalSeconds) {
  const safe = Math.max(0, Math.ceil(totalSeconds));
  const minutes = Math.floor(safe / 60);
  const seconds = safe - minutes * 60;
  const padded = seconds < 10 ? "0" + seconds : String(seconds);
  return minutes + ":" + padded;
}

export function pulseSunny(timeSeconds, speed, phase) {
  return 0.5 + 0.5 * Math.sin(timeSeconds * speed + phase);
}

// Sunny Hedge Maze bootstrap: canvas scaling, the animation loop, run
// transitions and the status line for screen readers. A bright garden
// maze where a big fox gathers three gold keys, dodges bee guards with a
// dash, follows click-pin routes, fills in the minimap and escapes the
// Sun Gate before the timer runs out, run after faster run.

import { STAGE_W, STAGE_H } from "./config.js";
import { soundSunny } from "./audio.js";
import { attachInputSunny } from "./input.js";
import { drawSceneSunny } from "./render.js";
import { drawBannerSunny, drawCoverTitleSunny, drawHintBarSunny, drawHudSunny, drawOverlaySunny } from "./hud.js";
import { applyShotSunny } from "./shots.js";
import { dropPinSunny, stepWorldSunny } from "./update.js";
import { createWorldSunny } from "./world.js";

const canvas = document.getElementById("game");
const statusLine = document.getElementById("status");
const ctx = canvas.getContext("2d");
const params = new URLSearchParams(window.location.search);
const seedParam = Number(params.get("seed") || 7);
const shotParam = params.get("shot") || "";

let world = createWorldSunny(seedParam, 1, 0);
if (shotParam !== "") applyShotSunny(world, shotParam);
let lastStatus = "";

function fitCanvasSunny() {
  const scale = Math.min(window.innerWidth / STAGE_W, window.innerHeight / STAGE_H);
  canvas.width = STAGE_W;
  canvas.height = STAGE_H;
  canvas.style.width = Math.floor(STAGE_W * scale) + "px";
  canvas.style.height = Math.floor(STAGE_H * scale) + "px";
}

function announceSunny() {
  const text =
    "Run " + world.run + ", " + world.keysHeld + " of 3 gold keys, " +
    Math.ceil(world.timeLeft) + " seconds left, score " + world.score +
    (world.gate.open ? ", Sun Gate open" : ", Sun Gate locked") + ".";
  if (text !== lastStatus) {
    lastStatus = text;
    statusLine.textContent = text;
  }
}

function restartRunSunny() {
  const run = world.run;
  world = createWorldSunny(seedParam + run * 131, run, 0);
}

function nextRunSunny() {
  const carried = world.score;
  const run = world.run + 1;
  world = createWorldSunny(seedParam + run * 131, run, carried);
}

const input = attachInputSunny(canvas, {
  onGesture() {
    soundSunny.ensure();
  },
  onPauseKey() {
    // Toggle lives in the keydown listener below, which sees prior phase.
  },
  onHelpKey() {
    // Toggle lives in the keydown listener below, which sees prior phase.
  },
  onRestartKey() {
    if (world.phase !== "won") restartRunSunny();
  },
  onMuteKey() {
    soundSunny.toggleMute();
  },
  onEnterKey() {
    if (world.phase === "won") nextRunSunny();
    if (world.phase === "timeout") restartRunSunny();
  },
  onStageClick(stageX, stageY) {
    if (world.phase === "won") nextRunSunny();
    if (world.phase === "play" && stageY > 96) dropPinSunny(world, stageX, stageY, soundSunny);
  },
});

// Pause and help toggles need the previous phase, so they wrap the hooks.
window.addEventListener("keydown", (event) => {
  if (event.repeat) return;
  const phaseBefore = world.phase;
  if (event.code === "KeyP" && phaseBefore === "play") world.phase = "paused";
  if (event.code === "KeyP" && phaseBefore === "paused") world.phase = "play";
  if (event.code === "Escape" && phaseBefore === "help") world.phase = "play";
  if (event.code === "Escape" && phaseBefore === "paused") world.phase = "play";
  if (event.code === "KeyH" && phaseBefore === "play") world.phase = "help";
  if (event.code === "KeyH" && phaseBefore === "help") world.phase = "play";
});

let previousStamp = performance.now();
function frameSunny(stamp) {
  const rawDt = Math.min(0.05, (stamp - previousStamp) / 1000);
  previousStamp = stamp;
  const dt = world.shotMode ? 0 : rawDt;
  stepWorldSunny(world, dt, input, soundSunny);
  input.dashPressed = false;
  drawSceneSunny(ctx, world);
  drawHudSunny(ctx, world, soundSunny.muted);
  drawCoverTitleSunny(ctx, world);
  drawBannerSunny(ctx, world);
  drawHintBarSunny(ctx);
  drawOverlaySunny(ctx, world);
  announceSunny();
  window.requestAnimationFrame(frameSunny);
}

fitCanvasSunny();
window.addEventListener("resize", fitCanvasSunny);
window.requestAnimationFrame(frameSunny);

// Small read-only window for automated soak checks: state, never control.
window.__sunnyHedge = {
  snapshot() {
    return {
      phase: world.phase,
      run: world.run,
      score: world.score,
      keysHeld: world.keysHeld,
      timeLeft: Math.round(world.timeLeft * 10) / 10,
      explored: world.explored.size,
      crumbs: world.crumbs.length,
      particles: world.particles.length,
      foxX: Math.round(world.player.x),
      foxY: Math.round(world.player.y),
      gateOpen: world.gate.open,
      pinActive: world.pinActive,
      finite: Number.isFinite(world.player.x) && Number.isFinite(world.player.y),
    };
  },
};

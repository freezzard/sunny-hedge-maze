// Keyboard and mouse input for Sunny Hedge Maze.
// WASD and arrow keys move the fox, Shift or Space dashes, a mouse click
// drops a pathfinding pin on any garden path, P pauses, H shows help,
// R restarts the run, M toggles sound and Enter starts the next run.

export function createInputSunny() {
  return {
    left: false,
    right: false,
    up: false,
    down: false,
    dashPressed: false,
  };
}

export function attachInputSunny(canvas, hooks) {
  const input = createInputSunny();
  const heldCodes = new Set();
  function refreshDirections() {
    input.left = heldCodes.has("ArrowLeft") || heldCodes.has("KeyA");
    input.right = heldCodes.has("ArrowRight") || heldCodes.has("KeyD");
    input.up = heldCodes.has("ArrowUp") || heldCodes.has("KeyW");
    input.down = heldCodes.has("ArrowDown") || heldCodes.has("KeyS");
  }
  window.addEventListener("keydown", (event) => {
    const gameCodes = [
      "ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Space",
      "KeyW", "KeyA", "KeyS", "KeyD",
    ];
    if (gameCodes.includes(event.code)) event.preventDefault();
    hooks.onGesture();
    if (event.repeat) return;
    heldCodes.add(event.code);
    refreshDirections();
    if (event.code === "ShiftLeft" || event.code === "ShiftRight" || event.code === "Space") {
      input.dashPressed = true;
    }
    if (event.code === "KeyP" || event.code === "Escape") hooks.onPauseKey();
    if (event.code === "KeyH") hooks.onHelpKey();
    if (event.code === "KeyR") hooks.onRestartKey();
    if (event.code === "KeyM") hooks.onMuteKey();
    if (event.code === "Enter") hooks.onEnterKey();
  });
  window.addEventListener("keyup", (event) => {
    heldCodes.delete(event.code);
    refreshDirections();
  });
  window.addEventListener("blur", () => {
    heldCodes.clear();
    refreshDirections();
  });
  canvas.addEventListener("pointerdown", (event) => {
    hooks.onGesture();
    const rect = canvas.getBoundingClientRect();
    const stageX = ((event.clientX - rect.left) / rect.width) * 1280;
    const stageY = ((event.clientY - rect.top) / rect.height) * 720;
    hooks.onStageClick(stageX, stageY);
  });
  return input;
}

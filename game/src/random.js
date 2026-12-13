// Deterministic seeded randomness for Sunny Hedge Maze.
// Every maze, flower, leaf cluster and sparkle derives from a seed, so a
// run number always grows the same garden and screenshots reproduce.

export function makeRngSunny(seedValue) {
  let state = (seedValue >>> 0) || 2654435761;
  return function nextSunny() {
    state = (state + 0x6d2b79f5) >>> 0;
    let mixed = state;
    mixed = Math.imul(mixed ^ (mixed >>> 15), mixed | 1);
    mixed ^= mixed + Math.imul(mixed ^ (mixed >>> 7), mixed | 61);
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296;
  };
}

export function hashTileSunny(tileX, tileY, salt) {
  let hashed = Math.imul(tileX + 374761393, 668265263);
  hashed = Math.imul(hashed ^ (tileY + 2246822519), 3266489917);
  hashed = Math.imul(hashed ^ (salt * 668265263 + 974634211), 2246822519);
  hashed ^= hashed >>> 13;
  hashed = Math.imul(hashed, 1274126177);
  hashed ^= hashed >>> 16;
  return (hashed >>> 0) / 4294967296;
}

export function pickSunny(rng, listSunny) {
  const index = Math.floor(rng() * listSunny.length);
  return listSunny[Math.min(index, listSunny.length - 1)];
}

export function shuffleSunny(rng, listSunny) {
  const copy = listSunny.slice();
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    const held = copy[i];
    copy[i] = copy[j];
    copy[j] = held;
  }
  return copy;
}

export function rangeSunny(rng, low, high) {
  return low + rng() * (high - low);
}

export function chanceSunny(rng, probability) {
  return rng() < probability;
}

export function intBetweenSunny(rng, low, high) {
  return low + Math.floor(rng() * (high - low + 1));
}

export function weightedPickSunny(rng, entries) {
  let total = 0;
  for (const entry of entries) total += entry.weight;
  let roll = rng() * total;
  let chosen = entries[entries.length - 1].value;
  for (const entry of entries) {
    roll -= entry.weight;
    if (roll <= 0) {
      chosen = entry.value;
      break;
    }
  }
  return chosen;
}

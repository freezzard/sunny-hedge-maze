// Sparkles, confetti, dash trails and petal bursts for Sunny Hedge Maze.
// Particles are plain data updated with the world step and drawn over the
// hedges; colours stay saturated so pickups read at thumbnail size.

import { PALETTE } from "./config.js";

export function spawnBurstSunny(world, x, y, colors, count, speed) {
  for (let i = 0; i < count; i += 1) {
    const angle = world.rng() * Math.PI * 2;
    const velocity = speed * (0.35 + world.rng() * 0.85);
    world.particles.push({
      x,
      y,
      vx: Math.cos(angle) * velocity,
      vy: Math.sin(angle) * velocity - 46,
      life: 0.55 + world.rng() * 0.75,
      maxLife: 1.3,
      size: 3 + world.rng() * 6,
      color: colors[i % colors.length],
      shape: i % 3 === 0 ? "rect" : "dot",
      spin: world.rng() * Math.PI * 2,
    });
  }
  trimParticlesSunny(world);
}

export function spawnTrailSunny(world, x, y) {
  world.particles.push({
    x: x + (world.rng() - 0.5) * 22,
    y: y + 16 + (world.rng() - 0.5) * 12,
    vx: -world.player.face * (36 + world.rng() * 50),
    vy: -12 - world.rng() * 30,
    life: 0.4,
    maxLife: 0.4,
    size: 5 + world.rng() * 7,
    color: PALETTE.gateGlow,
    shape: "dot",
    spin: 0,
  });
  trimParticlesSunny(world);
}

export function spawnConfettiSunny(world, x, y) {
  const colors = [
    PALETTE.keyGold,
    PALETTE.flowerPink,
    PALETTE.gateGlow,
    PALETTE.foxOrange,
    "#38bdf8",
    "#a78bfa",
  ];
  spawnBurstSunny(world, x, y - 30, colors, 90, 260);
  spawnBurstSunny(world, x - 90, y, colors, 36, 190);
  spawnBurstSunny(world, x + 90, y, colors, 36, 190);
}

export function trimParticlesSunny(world) {
  while (world.particles.length > 420) world.particles.shift();
}

export function updateParticlesSunny(world, dt) {
  const survivors = [];
  for (const particle of world.particles) {
    particle.life -= dt;
    particle.x += particle.vx * dt;
    particle.y += particle.vy * dt;
    particle.vy += 300 * dt;
    particle.vx *= 0.985;
    particle.spin += dt * 7;
    if (particle.life > 0) survivors.push(particle);
  }
  world.particles = survivors;
}

export function drawParticlesSunny(ctx, world) {
  for (const particle of world.particles) {
    const alpha = Math.max(0, Math.min(1, particle.life / particle.maxLife));
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = particle.color;
    ctx.translate(particle.x, particle.y);
    ctx.rotate(particle.spin);
    if (particle.shape === "rect") {
      ctx.fillRect(-particle.size / 2, -particle.size / 4, particle.size, particle.size / 2);
    }
    if (particle.shape === "dot") {
      ctx.beginPath();
      ctx.arc(0, 0, particle.size / 2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
  ctx.globalAlpha = 1;
}

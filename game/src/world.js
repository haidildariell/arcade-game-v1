// world.js — the game state and its rules. No drawing here, no DOM here.
// One rule to learn in ten seconds: eat light, dodge fire.
// Risk pays: spores chain a combo multiplier, grazing an ember pays a bonus.

import { VIEW, TUNING, waveSpec } from './config.js';
import { makeRng } from './random.js';

export function createWorld(seed) {
  const rng = makeRng(seed >>> 0);
  return {
    rng,
    status: 'title', // title | playing | over
    time: 0,
    score: 0,
    hiScore: 0,
    lives: TUNING.livesStart,
    wave: 1,
    waveSpores: 0,
    combo: 0,
    comboMs: 0,
    maxCombo: 0,
    nearMisses: 0,
    sporesEaten: 0,
    deaths: 0,
    deathCause: '',
    shake: 0,
    flash: 0,
    banner: '',
    bannerMs: 0,
    moth: {
      x: VIEW.w / 2,
      y: VIEW.h * 0.62,
      vx: 0,
      vy: 0,
      tilt: 0,
      flap: 0,
      invulnerableMs: 0,
    },
    embers: [],
    spores: [],
    bats: [],
    particles: [],
    stars: [],
    emberTimer: 0,
    sporeTimer: 0,
    batTimer: 0,
  };
}

export function seedStars(world) {
  world.stars = [];
  for (let i = 0; i < 90; i++) {
    world.stars.push({
      x: world.rng.range(0, VIEW.w),
      y: world.rng.range(0, VIEW.h * 0.72),
      r: world.rng.range(0.6, 2.1),
      tw: world.rng.range(0, Math.PI * 2),
    });
  }
}

export function startGame(world) {
  world.status = 'playing';
  world.time = 0;
  world.score = 0;
  world.lives = TUNING.livesStart;
  world.wave = 1;
  world.waveSpores = 0;
  world.combo = 0;
  world.comboMs = 0;
  world.maxCombo = 0;
  world.nearMisses = 0;
  world.sporesEaten = 0;
  world.deaths = 0;
  world.deathCause = '';
  world.shake = 0;
  world.flash = 0;
  world.banner = 'WAVE 1 — EAT LIGHT, DODGE FIRE';
  world.bannerMs = 2200;
  world.moth.x = VIEW.w / 2;
  world.moth.y = VIEW.h * 0.62;
  world.moth.vx = 0;
  world.moth.vy = 0;
  world.moth.invulnerableMs = 1200;
  world.embers = [];
  world.spores = [];
  world.bats = [];
  world.particles = [];
  world.emberTimer = 0;
  world.sporeTimer = 0;
  world.batTimer = 2500;
}

export function releaseEmber(world, spec) {
  const r = world.rng.range(9, 17);
  world.embers.push({
    x: world.rng.range(20, VIEW.w - 20),
    y: -r - 4,
    r,
    vy: spec.emberSpeed * world.rng.range(0.8, 1.3),
    vx: world.rng.range(-34, 34),
    spin: world.rng.range(-2.4, 2.4),
    angle: world.rng.range(0, Math.PI * 2),
    grazed: false,
    flicker: world.rng.range(0, Math.PI * 2),
  });
}

export function releaseSpore(world) {
  world.spores.push({
    x: world.rng.range(30, VIEW.w - 30),
    y: world.rng.range(70, VIEW.h - 120),
    r: 11,
    pulse: world.rng.range(0, Math.PI * 2),
    drift: world.rng.range(-14, 14),
    born: world.time,
  });
}

export function releaseBat(world, spec) {
  const fromLeft = world.rng.chance(0.5);
  world.bats.push({
    x: fromLeft ? -40 : VIEW.w + 40,
    y: world.rng.range(80, VIEW.h - 180),
    r: 17,
    dir: fromLeft ? 1 : -1,
    speed: spec.batSpeed * world.rng.range(0.9, 1.15),
    baseY: 0,
    phase: world.rng.range(0, Math.PI * 2),
    flap: 0,
  });
  const bat = world.bats[world.bats.length - 1];
  bat.baseY = bat.y;
}

export function burst(world, x, y, color, n, speed) {
  for (let i = 0; i < n; i++) {
    if (world.particles.length >= TUNING.particleCap) return;
    const a = world.rng.range(0, Math.PI * 2);
    const v = world.rng.range(speed * 0.3, speed);
    world.particles.push({
      x,
      y,
      vx: Math.cos(a) * v,
      vy: Math.sin(a) * v - 40,
      life: world.rng.range(0.35, 0.8),
      maxLife: 0.8,
      r: world.rng.range(1.5, 4.5),
      color,
    });
  }
}

function killMoth(world, cause) {
  world.lives -= 1;
  world.deaths += 1;
  world.deathCause = cause;
  world.combo = 0;
  world.comboMs = 0;
  world.shake = TUNING.shakeOnHit;
  world.flash = 0.55;
  burst(world, world.moth.x, world.moth.y, '#ff5a1f', 34, 260);
  burst(world, world.moth.x, world.moth.y, '#ffd76a', 22, 180);
  world.moth.invulnerableMs = TUNING.invulnerableMs;
  world.moth.x = VIEW.w / 2;
  world.moth.y = VIEW.h * 0.62;
  world.moth.vx = 0;
  world.moth.vy = 0;
  world.embers = world.embers.filter((e) => e.y < VIEW.h * 0.4);
  world.bats = [];
  if (world.lives <= 0) {
    world.status = 'over';
    world.hiScore = Math.max(world.hiScore, world.score);
  }
}

function advanceWave(world) {
  world.wave += 1;
  world.waveSpores = 0;
  const spec = waveSpec(world.wave);
  world.banner = `WAVE ${world.wave} — THE RAIN GETS HOTTER`;
  world.bannerMs = 2200;
  world.emberTimer = 0;
  world.batTimer = 1200;
  return spec;
}

export function updateWorld(world, input, dt, sounds) {
  const dtMs = dt * 1000;
  world.time += dt;
  if (world.shake > 0) world.shake = Math.max(0, world.shake - dtMs * 0.03);
  if (world.flash > 0) world.flash = Math.max(0, world.flash - dt * 1.8);
  if (world.bannerMs > 0) world.bannerMs -= dtMs;
  if (world.comboMs > 0) {
    world.comboMs -= dtMs;
    if (world.comboMs <= 0) world.combo = 0;
  }

  for (const p of world.particles) {
    p.life -= dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 320 * dt;
  }
  world.particles = world.particles.filter((p) => p.life > 0);

  if (world.status !== 'playing') return;

  const spec = waveSpec(world.wave);
  const moth = world.moth;
  moth.flap += dt * 14;
  if (moth.invulnerableMs > 0) moth.invulnerableMs -= dtMs;

  // --- steering: keys accelerate, mouse pulls the moth toward the pointer ---
  const ax = input.axisX();
  const ay = input.axisY();
  if (ax !== 0 || ay !== 0) {
    moth.vx += ax * TUNING.mothAccel * dt;
    moth.vy += ay * TUNING.mothAccel * dt;
  } else if (input.mouse.inside) {
    const dx = input.mouse.x - moth.x;
    const dy = input.mouse.y - moth.y;
    const d = Math.hypot(dx, dy);
    if (d > 6) {
      const pull = Math.min(1, d / 90);
      moth.vx += (dx / d) * TUNING.mothAccel * 0.75 * pull * dt;
      moth.vy += (dy / d) * TUNING.mothAccel * 0.75 * pull * dt;
    }
  }
  const fr = Math.exp(-TUNING.mothFriction * dt);
  moth.vx *= fr;
  moth.vy *= fr;
  const speed = Math.hypot(moth.vx, moth.vy);
  const max = TUNING.mothSpeed;
  if (speed > max) {
    moth.vx = (moth.vx / speed) * max;
    moth.vy = (moth.vy / speed) * max;
  }
  moth.x += moth.vx * dt;
  moth.y += moth.vy * dt;
  moth.x = Math.max(20, Math.min(VIEW.w - 20, moth.x));
  moth.y = Math.max(56, Math.min(VIEW.h - 46, moth.y));
  moth.tilt = Math.max(-0.5, Math.min(0.5, moth.vx / 900));

  // --- dropping new hazards ---
  world.emberTimer -= dtMs;
  if (world.emberTimer <= 0) {
    releaseEmber(world, spec);
    world.emberTimer = 1000 / spec.emberRate;
  }
  world.sporeTimer -= dtMs;
  if (world.sporeTimer <= 0) {
    if (world.spores.length < 7) releaseSpore(world);
    world.sporeTimer = 1000 / spec.sporeRate;
  }
  if (spec.batCount > 0) {
    world.batTimer -= dtMs;
    if (world.batTimer <= 0 && world.bats.length < spec.batCount) {
      releaseBat(world, spec);
      world.batTimer = world.rng.range(2600, 4200);
    }
  }

  // --- embers: fall, drift, graze bonus, lethal touch ---
  for (const e of world.embers) {
    e.y += e.vy * dt;
    e.x += e.vx * dt + Math.sin(world.time * 2 + e.flicker) * 12 * dt;
    e.angle += e.spin * dt;
    e.flicker += dt;
    const d = Math.hypot(e.x - moth.x, e.y - moth.y);
    if (!e.grazed && d < TUNING.nearMissRadius + e.r && d > moth.r + e.r) {
      e.grazed = true;
      world.nearMisses += 1;
      world.score += TUNING.nearMissValue * Math.max(1, world.combo);
      world.shake = Math.max(world.shake, TUNING.shakeOnNearMiss);
      burst(world, moth.x, moth.y, '#7dffb0', 6, 90);
      if (sounds) sounds.nearMiss();
    }
    if (d < moth.r + e.r - 3 && moth.invulnerableMs <= 0) {
      if (sounds) sounds.hit();
      killMoth(world, 'Burned by a falling ember');
      return;
    }
  }
  world.embers = world.embers.filter((e) => e.y < VIEW.h + 30 && e.x > -40 && e.x < VIEW.w + 40);

  // --- spores: eat to chain the combo ---
  for (const s of world.spores) {
    s.pulse += dt * 4;
    s.x += Math.sin(s.pulse * 0.5) * s.drift * dt;
    const d = Math.hypot(s.x - moth.x, s.y - moth.y);
    if (d < moth.r + s.r + 4) {
      s.eaten = true;
      world.sporesEaten += 1;
      world.waveSpores += 1;
      world.combo += 1;
      world.maxCombo = Math.max(world.maxCombo, world.combo);
      world.comboMs = TUNING.comboWindowMs;
      const gained = (TUNING.sporePoints + TUNING.sporeComboStep * (world.combo - 1)) * 1;
      world.score += gained;
      burst(world, s.x, s.y, '#7dffb0', 14, 140);
      if (sounds) sounds.collect(world.combo);
      if (world.waveSpores >= spec.sporesToClear) {
        world.score += 250 * world.wave;
        if (sounds) sounds.waveClear();
        advanceWave(world);
      }
    }
  }
  world.spores = world.spores.filter((s) => !s.eaten && world.time - s.born < 14);

  // --- fire bats: sine flight, lethal touch ---
  for (const b of world.bats) {
    b.x += b.dir * b.speed * dt;
    b.phase += dt * 3.2;
    b.y = b.baseY + Math.sin(b.phase) * 46;
    b.flap += dt * 16;
    const d = Math.hypot(b.x - moth.x, b.y - moth.y);
    if (d < moth.r + b.r - 2 && moth.invulnerableMs <= 0) {
      if (sounds) sounds.hit();
      killMoth(world, 'Snatched by a fire bat');
      return;
    }
  }
  world.bats = world.bats.filter((b) => b.x > -80 && b.x < VIEW.w + 80);

  // --- survival trickle: staying alive in the rain pays a little ---
  world.score += dt * 2;
}

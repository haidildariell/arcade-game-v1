// shots.js — deterministic staged states for the screenshots. Each shot re-seeds
// the world, places entities from the seeded stream, freezes the clock, and
// draws one frame. These are renders of the real game code, not mock-ups.

import { VIEW, TUNING, SHOT_SEEDS, waveSpec } from './config.js';
import { createWorld, seedStars, startGame, releaseEmber, releaseSpore, releaseBat, burst } from './world.js';

function scatterPlayfield(world, spec, embers, spores, bats) {
  for (let i = 0; i < embers; i++) {
    releaseEmber(world, spec);
    const e = world.embers[world.embers.length - 1];
    e.y = world.rng.range(60, VIEW.h - 120);
    e.x = world.rng.range(20, VIEW.w - 20);
  }
  for (let i = 0; i < spores; i++) {
    releaseSpore(world);
    const s = world.spores[world.spores.length - 1];
    s.y = world.rng.range(90, VIEW.h - 140);
  }
  for (let i = 0; i < bats; i++) {
    releaseBat(world, spec);
    const b = world.bats[world.bats.length - 1];
    b.x = world.rng.range(120, VIEW.w - 120);
    b.baseY = b.y;
  }
}

export function applyShot(world, shot) {
  if (shot === 'title') {
    const fresh = createWorld(SHOT_SEEDS.title);
    Object.assign(world, fresh);
    seedStars(world);
    world.status = 'title';
    world.time = 1.4;
    world.score = 0;
    world.lives = TUNING.livesStart;
    world.wave = 1;
    const spec = waveSpec(1);
    scatterPlayfield(world, spec, 6, 5, 0);
    world.moth.x = VIEW.w / 2;
    world.moth.y = VIEW.h * 0.6;
    return world;
  }

  if (shot === 'action') {
    const fresh = createWorld(SHOT_SEEDS.action);
    Object.assign(world, fresh);
    seedStars(world);
    startGame(world);
    world.time = 24.6;
    world.score = 1250;
    world.wave = 2;
    world.combo = 3;
    world.comboMs = 1900;
    world.maxCombo = 5;
    world.sporesEaten = 14;
    world.nearMisses = 2;
    world.banner = '';
    world.bannerMs = 0;
    world.moth.invulnerableMs = 0;
    world.moth.x = VIEW.w * 0.46;
    world.moth.y = VIEW.h * 0.55;
    world.moth.tilt = -0.18;
    const spec = waveSpec(2);
    scatterPlayfield(world, spec, 9, 6, 1);
    burst(world, world.moth.x - 60, world.moth.y - 30, '#7dffb0', 10, 120);
    return world;
  }

  if (shot === 'wave') {
    const fresh = createWorld(SHOT_SEEDS.wave);
    Object.assign(world, fresh);
    seedStars(world);
    startGame(world);
    world.time = 96.2;
    world.score = 4860;
    world.wave = 5;
    world.combo = 7;
    world.comboMs = 2200;
    world.maxCombo = 9;
    world.sporesEaten = 48;
    world.nearMisses = 11;
    world.lives = 2;
    world.banner = 'WAVE 5 — THE RAIN GETS HOTTER';
    world.bannerMs = 1400;
    world.moth.invulnerableMs = 0;
    world.moth.x = VIEW.w * 0.58;
    world.moth.y = VIEW.h * 0.42;
    world.moth.tilt = 0.22;
    const spec = waveSpec(5);
    scatterPlayfield(world, spec, 15, 7, 3);
    burst(world, world.moth.x + 70, world.moth.y + 40, '#ffd76a', 12, 150);
    return world;
  }

  if (shot === 'gameover') {
    const fresh = createWorld(SHOT_SEEDS.gameover);
    Object.assign(world, fresh);
    seedStars(world);
    startGame(world);
    world.time = 142.8;
    world.score = 4860;
    world.wave = 5;
    world.sporesEaten = 48;
    world.maxCombo = 9;
    world.nearMisses = 11;
    world.lives = 0;
    world.deathCause = 'Snatched by a fire bat';
    world.status = 'over';
    world.hiScore = 4860;
    world.moth.invulnerableMs = 0;
    world.moth.x = VIEW.w * 0.5;
    world.moth.y = VIEW.h * 0.5;
    const spec = waveSpec(5);
    scatterPlayfield(world, spec, 8, 4, 1);
    burst(world, world.moth.x, world.moth.y, '#ff5a1f', 26, 200);
    return world;
  }

  return world;
}

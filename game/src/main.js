// main.js — wires input, world, render and sound into the game loop.
// Also honours ?shot=title|action|wave|gameover: a frozen, seeded frame for
// screenshots. A shot frame is drawn once and the loop stops updating.

import { VIEW } from './config.js';
import { createWorld, seedStars, startGame, updateWorld } from './world.js';
import { drawWorld } from './render.js';
import { Input } from './input.js';
import { SoundBank } from './audio.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = VIEW.w;
canvas.height = VIEW.h;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');

const sounds = new SoundBank();
const input = new Input(canvas);
const world = createWorld((Date.now() ^ 0x5f3759df) >>> 0);
seedStars(world);

function resizeCanvas() {
  const scale = Math.min(window.innerWidth / VIEW.w, window.innerHeight / VIEW.h, 1.35);
  canvas.style.width = `${Math.floor(VIEW.w * scale)}px`;
  canvas.style.height = `${Math.floor(VIEW.h * scale)}px`;
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

if (shot) {
  applyShot(world, shot);
  drawWorld(ctx, world);
  document.title = `Ember Moth — ${shot}`;
} else {
  let last = performance.now();
  let paused = false;

  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;

    if (input.wasPressed('KeyM')) sounds.enabled = !sounds.enabled;
    if (input.wasPressed('KeyP')) paused = !paused;

    if (!paused) {
      if (world.status === 'title') {
        world.time += dt;
        if (input.wasPressed('Enter') || input.wasPressed('Space') || input.wasPressed('Mouse')) {
          sounds.unlock();
          sounds.start();
          startGame(world);
        }
      } else if (world.status === 'playing') {
        sounds.unlock();
        sounds.tick(dt, world.combo);
        updateWorld(world, input, dt, sounds);
        if (world.status === 'over') sounds.gameOver();
      } else if (world.status === 'over') {
        world.time += dt;
        if (input.wasPressed('KeyR') || input.wasPressed('Mouse')) {
          sounds.unlock();
          sounds.start();
          startGame(world);
        }
      }
      if (input.wasPressed('KeyR') && world.status === 'playing') {
        startGame(world);
      }
    }

    drawWorld(ctx, world);
    input.endFrame();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

window.__emberMoth = { world, input, sounds };

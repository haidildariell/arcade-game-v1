// render.js — every pixel the player sees. Canvas 2D only, no images, no
// fonts from the network: shapes and system fonts, drawn fresh each frame.

import { VIEW, PALETTE } from './config.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawBackground(ctx, world) {
  const g = ctx.createLinearGradient(0, 0, 0, VIEW.h);
  g.addColorStop(0, PALETTE.skyTop);
  g.addColorStop(0.55, PALETTE.skyMid);
  g.addColorStop(1, PALETTE.skyLow);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);

  // stars
  for (const s of world.stars) {
    const a = 0.35 + 0.4 * Math.abs(Math.sin(world.time * 0.8 + s.tw));
    ctx.globalAlpha = a;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // distant lanterns on the horizon
  for (let i = 0; i < 7; i++) {
    const lx = 60 + i * 130 + Math.sin(i * 7.3) * 22;
    const ly = VIEW.h - 96 - (i % 3) * 14;
    const glow = ctx.createRadialGradient(lx, ly, 2, lx, ly, 46);
    glow.addColorStop(0, 'rgba(255,190,80,0.55)');
    glow.addColorStop(1, 'rgba(255,190,80,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(lx - 46, ly - 46, 92, 92);
    ctx.fillStyle = '#ffb84d';
    ctx.beginPath();
    ctx.ellipse(lx, ly, 7, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#7a3c00';
    ctx.fillRect(lx - 8, ly - 13, 16, 3);
    ctx.fillRect(lx - 8, ly + 10, 16, 3);
  }

  // ground silhouette
  ctx.fillStyle = PALETTE.ground;
  ctx.beginPath();
  ctx.moveTo(0, VIEW.h);
  ctx.lineTo(0, VIEW.h - 34);
  for (let x = 0; x <= VIEW.w; x += 48) {
    ctx.lineTo(x, VIEW.h - 34 - Math.sin(x * 0.021 + 1.7) * 12);
  }
  ctx.lineTo(VIEW.w, VIEW.h);
  ctx.closePath();
  ctx.fill();
}

function drawMoth(ctx, world) {
  const m = world.moth;
  const blink = m.invulnerableMs > 0 && Math.floor(world.time * 14) % 2 === 0;
  if (blink) ctx.globalAlpha = 0.35;
  ctx.save();
  ctx.translate(m.x, m.y);
  ctx.rotate(m.tilt);
  const flap = Math.sin(m.flap) * 0.55;
  // wings
  ctx.fillStyle = PALETTE.mothWing;
  ctx.save();
  ctx.rotate(-0.5 - flap * 0.5);
  ctx.beginPath();
  ctx.ellipse(-13, -8, 17, 9, -0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.save();
  ctx.rotate(0.5 + flap * 0.5);
  ctx.beginPath();
  ctx.ellipse(-13, 8, 17, 9, 0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.strokeStyle = PALETTE.mothWingEdge;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(-13, -8, 17, 9, -0.5, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(-13, 8, 17, 9, 0.5, 0, Math.PI * 2);
  ctx.stroke();
  // body
  ctx.fillStyle = PALETTE.mothBody;
  ctx.beginPath();
  ctx.ellipse(0, 0, 15, 7.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(13, 0, 6.5, 0, Math.PI * 2);
  ctx.fill();
  // eyes
  ctx.fillStyle = '#1a0b2e';
  ctx.beginPath();
  ctx.arc(15, -2.6, 2.1, 0, Math.PI * 2);
  ctx.arc(15, 2.6, 2.1, 0, Math.PI * 2);
  ctx.fill();
  // antennae
  ctx.strokeStyle = PALETTE.mothBody;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(18, -3);
  ctx.quadraticCurveTo(26, -10, 30, -8);
  ctx.moveTo(18, 3);
  ctx.quadraticCurveTo(26, 10, 30, 8);
  ctx.stroke();
  // lantern glow carried by the moth
  const glow = ctx.createRadialGradient(0, 0, 4, 0, 0, 64);
  glow.addColorStop(0, 'rgba(255,214,106,0.30)');
  glow.addColorStop(1, 'rgba(255,214,106,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(-64, -64, 128, 128);
  ctx.restore();
  ctx.globalAlpha = 1;
}

function drawEmber(ctx, world, e) {
  const flick = 0.75 + 0.25 * Math.sin(e.flicker * 6);
  const glow = ctx.createRadialGradient(e.x, e.y, 1, e.x, e.y, e.r * 2.6);
  glow.addColorStop(0, `rgba(255,90,31,${0.5 * flick})`);
  glow.addColorStop(1, 'rgba(255,90,31,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(e.x - e.r * 2.6, e.y - e.r * 2.6, e.r * 5.2, e.r * 5.2);
  ctx.save();
  ctx.translate(e.x, e.y);
  ctx.rotate(e.angle);
  ctx.fillStyle = PALETTE.ember;
  ctx.beginPath();
  ctx.moveTo(0, -e.r);
  ctx.quadraticCurveTo(e.r * 0.9, -e.r * 0.2, e.r * 0.55, e.r * 0.7);
  ctx.quadraticCurveTo(0, e.r * 1.15, -e.r * 0.55, e.r * 0.7);
  ctx.quadraticCurveTo(-e.r * 0.9, -e.r * 0.2, 0, -e.r);
  ctx.fill();
  ctx.fillStyle = PALETTE.emberCore;
  ctx.beginPath();
  ctx.arc(0, e.r * 0.15, e.r * 0.38, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawSpore(ctx, s) {
  const pulse = 1 + 0.18 * Math.sin(s.pulse);
  const glow = ctx.createRadialGradient(s.x, s.y, 1, s.x, s.y, 34 * pulse);
  glow.addColorStop(0, 'rgba(125,255,176,0.6)');
  glow.addColorStop(1, 'rgba(125,255,176,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(s.x - 34, s.y - 34, 68, 68);
  ctx.fillStyle = PALETTE.spore;
  ctx.beginPath();
  ctx.arc(s.x, s.y, s.r * pulse, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#eafff2';
  ctx.beginPath();
  ctx.arc(s.x, s.y, s.r * 0.45 * pulse, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = PALETTE.sporeGlow;
  ctx.lineWidth = 1.5;
  for (let k = 0; k < 4; k++) {
    const a = (k * Math.PI) / 2 + s.pulse * 0.4;
    ctx.beginPath();
    ctx.moveTo(s.x + Math.cos(a) * s.r * 1.5, s.y + Math.sin(a) * s.r * 1.5);
    ctx.lineTo(s.x + Math.cos(a) * s.r * 2.1, s.y + Math.sin(a) * s.r * 2.1);
    ctx.stroke();
  }
}

function drawBat(ctx, b) {
  ctx.save();
  ctx.translate(b.x, b.y);
  ctx.scale(b.dir, 1);
  const flap = Math.sin(b.flap) * 0.6;
  ctx.fillStyle = PALETTE.batWing;
  ctx.save();
  ctx.rotate(-0.4 - flap * 0.5);
  ctx.beginPath();
  ctx.ellipse(-12, -10, 16, 7, -0.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.save();
  ctx.rotate(0.4 + flap * 0.5);
  ctx.beginPath();
  ctx.ellipse(-12, 10, 16, 7, 0.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.fillStyle = PALETTE.bat;
  ctx.beginPath();
  ctx.ellipse(0, 0, 13, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  // horns + eyes
  ctx.beginPath();
  ctx.moveTo(-4, -7);
  ctx.lineTo(-8, -14);
  ctx.lineTo(-1, -8);
  ctx.moveTo(4, -7);
  ctx.lineTo(8, -14);
  ctx.lineTo(1, -8);
  ctx.fill();
  ctx.fillStyle = '#ffe9b0';
  ctx.beginPath();
  ctx.arc(7, -3.4, 2.4, 0, Math.PI * 2);
  ctx.arc(7, 3.4, 2.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1a0b2e';
  ctx.beginPath();
  ctx.arc(8, -3.4, 1.2, 0, Math.PI * 2);
  ctx.arc(8, 3.4, 1.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawParticles(ctx, world) {
  for (const p of world.particles) {
    ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawHud(ctx, world) {
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  // top bar
  ctx.fillStyle = 'rgba(10,4,26,0.55)';
  ctx.fillRect(0, 0, VIEW.w, 52);
  ctx.fillStyle = PALETTE.gold;
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.fillText('SCORE', VIEW.w / 2, 20);
  ctx.fillStyle = PALETTE.text;
  ctx.font = 'bold 30px system-ui, sans-serif';
  ctx.fillText(String(Math.floor(world.score)), VIEW.w / 2, 47);

  // lives, top-left corner
  ctx.textAlign = 'left';
  ctx.fillStyle = PALETTE.textDim;
  ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.fillText('LIVES', 16, 20);
  for (let i = 0; i < Math.max(0, world.lives); i++) {
    const x = 22 + i * 30;
    const y = 36;
    ctx.fillStyle = PALETTE.mothWing;
    ctx.beginPath();
    ctx.ellipse(x - 5, y - 3, 8, 4.5, -0.5, 0, Math.PI * 2);
    ctx.ellipse(x - 5, y + 3, 8, 4.5, 0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.mothBody;
    ctx.beginPath();
    ctx.ellipse(x, y, 7, 3.6, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // wave, top-right corner
  ctx.textAlign = 'right';
  ctx.fillStyle = PALETTE.textDim;
  ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.fillText('WAVE', VIEW.w - 16, 20);
  ctx.fillStyle = PALETTE.text;
  ctx.font = 'bold 28px system-ui, sans-serif';
  ctx.fillText(String(world.wave), VIEW.w - 16, 47);

  // combo meter under the score
  if (world.combo >= 2 && world.status === 'playing') {
    const w = 150;
    const frac = Math.max(0, world.comboMs / 2600);
    ctx.fillStyle = 'rgba(255,255,255,0.18)';
    roundRect(ctx, VIEW.w / 2 - w / 2, 56, w, 9, 4);
    ctx.fill();
    ctx.fillStyle = PALETTE.sporeGlow;
    roundRect(ctx, VIEW.w / 2 - w / 2, 56, w * frac, 9, 4);
    ctx.fill();
    ctx.textAlign = 'center';
    ctx.fillStyle = PALETTE.spore;
    ctx.font = 'bold 14px system-ui, sans-serif';
    ctx.fillText(`COMBO x${world.combo}`, VIEW.w / 2, 82);
  }

  // wave banner
  if (world.bannerMs > 0 && world.status === 'playing') {
    ctx.globalAlpha = Math.min(1, world.bannerMs / 600);
    ctx.textAlign = 'center';
    ctx.fillStyle = PALETTE.gold;
    ctx.font = 'bold 26px system-ui, sans-serif';
    ctx.fillText(world.banner, VIEW.w / 2, 150);
    ctx.globalAlpha = 1;
  }

  // death flash
  if (world.flash > 0) {
    ctx.fillStyle = `rgba(255,60,30,${world.flash * 0.5})`;
    ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  }
}

function drawTitle(ctx, world) {
  ctx.fillStyle = 'rgba(10,4,26,0.62)';
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.gold;
  ctx.font = 'bold 64px system-ui, sans-serif';
  ctx.fillText('EMBER MOTH', VIEW.w / 2, 190);
  ctx.fillStyle = PALETTE.text;
  ctx.font = 'bold 22px system-ui, sans-serif';
  ctx.fillText('Fly the lantern moth through the ember rain.', VIEW.w / 2, 238);
  ctx.fillStyle = PALETTE.spore;
  ctx.font = 'bold 20px system-ui, sans-serif';
  ctx.fillText('Eat light spores — chain a combo. Dodge the fire.', VIEW.w / 2, 272);
  ctx.fillStyle = PALETTE.textDim;
  ctx.font = '16px system-ui, sans-serif';
  ctx.fillText('Graze an ember for +40 bonus. Bats hunt you from wave 2.', VIEW.w / 2, 302);
  ctx.fillStyle = PALETTE.text;
  ctx.font = 'bold 19px system-ui, sans-serif';
  ctx.fillText('MOVE  mouse or WASD / arrows      RESTART  R', VIEW.w / 2, 360);
  const blink = Math.floor(world.time * 2) % 2 === 0;
  if (blink) {
    ctx.fillStyle = PALETTE.gold;
    ctx.font = 'bold 24px system-ui, sans-serif';
    ctx.fillText('CLICK or press ENTER to start', VIEW.w / 2, 420);
  }
  ctx.fillStyle = PALETTE.textDim;
  ctx.font = '15px system-ui, sans-serif';
  ctx.fillText('3 lives. Every 10 spores clears the wave. The rain only gets hotter.', VIEW.w / 2, 470);
}

function drawGameOver(ctx, world) {
  ctx.fillStyle = 'rgba(10,4,26,0.72)';
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.danger;
  ctx.font = 'bold 58px system-ui, sans-serif';
  ctx.fillText('GAME OVER', VIEW.w / 2, 180);
  ctx.fillStyle = PALETTE.text;
  ctx.font = 'bold 24px system-ui, sans-serif';
  ctx.fillText(world.deathCause || 'The light went out.', VIEW.w / 2, 228);
  ctx.fillStyle = PALETTE.textDim;
  ctx.font = 'bold 16px system-ui, sans-serif';
  ctx.fillText('FINAL SCORE', VIEW.w / 2, 292);
  ctx.fillStyle = PALETTE.gold;
  ctx.font = 'bold 64px system-ui, sans-serif';
  ctx.fillText(String(Math.floor(world.score)), VIEW.w / 2, 356);
  ctx.fillStyle = PALETTE.text;
  ctx.font = '20px system-ui, sans-serif';
  ctx.fillText(`Wave reached: ${world.wave}    Spores eaten: ${world.sporesEaten}    Best combo: x${world.maxCombo}`, VIEW.w / 2, 404);
  ctx.fillText(`Near misses: ${world.nearMisses}`, VIEW.w / 2, 434);
  const blink = Math.floor(world.time * 2) % 2 === 0;
  if (blink) {
    ctx.fillStyle = PALETTE.gold;
    ctx.font = 'bold 24px system-ui, sans-serif';
    ctx.fillText('Press R or CLICK to fly again', VIEW.w / 2, 500);
  }
}

export function drawWorld(ctx, world) {
  ctx.save();
  if (world.shake > 0.5) {
    ctx.translate(
      (world.rng.next() - 0.5) * world.shake,
      (world.rng.next() - 0.5) * world.shake,
    );
  }
  drawBackground(ctx, world);
  for (const s of world.spores) drawSpore(ctx, s);
  for (const e of world.embers) drawEmber(ctx, world, e);
  for (const b of world.bats) drawBat(ctx, b);
  drawParticles(ctx, world);
  if (world.status !== 'title') drawMoth(ctx, world);
  ctx.restore();
  drawHud(ctx, world);
  if (world.status === 'title') drawTitle(ctx, world);
  if (world.status === 'over') drawGameOver(ctx, world);
}

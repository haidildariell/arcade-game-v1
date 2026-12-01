// config.js — every constant that tunes Ember Moth lives here and nowhere else.
// Nothing in this file reads the network, the clock, or the DOM.

export const VIEW = { w: 960, h: 640 };

export const PALETTE = {
  skyTop: '#12082e',
  skyMid: '#2a1052',
  skyLow: '#4a1a3d',
  ground: '#0d0518',
  mothBody: '#ffe9b0',
  mothWing: '#ffd76a',
  mothWingEdge: '#ff9d2e',
  spore: '#7dffb0',
  sporeGlow: '#2eff8f',
  ember: '#ff5a1f',
  emberCore: '#ffd23e',
  bat: '#c94bff',
  batWing: '#8b2fd6',
  text: '#fff6dd',
  textDim: '#cbb8ff',
  danger: '#ff3b30',
  gold: '#ffc93e',
};

export const TUNING = {
  livesStart: 3,
  mothRadius: 16,
  mothSpeed: 340,
  mothAccel: 2600,
  mothFriction: 6.5,
  sporePoints: 50,
  sporeComboStep: 25,
  comboWindowMs: 2600,
  nearMissValue: 40,
  nearMissRadius: 46,
  waveSporesToClear: 10,
  emberBaseSpeed: 95,
  emberSpeedPerWave: 16,
  emberDropPerSec: 0.9,
  emberDropPerWave: 0.22,
  batSpeed: 150,
  batSpeedPerWave: 9,
  invulnerableMs: 1600,
  shakeOnHit: 14,
  shakeOnNearMiss: 3,
  particleCap: 420,
};

export function waveSpec(wave) {
  const w = Math.max(1, wave | 0);
  return {
    wave: w,
    emberSpeed: TUNING.emberBaseSpeed + TUNING.emberSpeedPerWave * (w - 1),
    emberRate: TUNING.emberDropPerSec + TUNING.emberDropPerWave * (w - 1),
    batCount: w >= 2 ? Math.min(1 + ((w - 2) >> 1), 5) : 0,
    batSpeed: TUNING.batSpeed + TUNING.batSpeedPerWave * (w - 1),
    sporeRate: 1.1 + Math.min(0.5, (w - 1) * 0.06),
    sporesToClear: TUNING.waveSporesToClear + (w - 1) * 2,
  };
}

export const SHOT_SEEDS = {
  action: 20261201,
  wave: 777001,
  title: 424242,
  gameover: 90210,
};

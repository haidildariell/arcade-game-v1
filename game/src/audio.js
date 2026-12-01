// audio.js — every sound is synthesized with WebAudio oscillators.
// No audio files, no network, no samples. The context is created lazily on
// the first player gesture so browsers never block it.

export class SoundBank {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.enabled = true;
    this._melodyTimer = 0;
    this._melodyStep = 0;
  }

  unlock() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume();
      return;
    }
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.16;
      this.master.connect(this.ctx.destination);
    } catch (err) {
      this.ctx = null;
    }
  }

  _tone(freq, dur, type, vol, slideTo) {
    if (!this.ctx || !this.enabled) return;
    const t0 = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(1, slideTo), t0 + dur);
    gain.gain.setValueAtTime(vol, t0);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    osc.connect(gain);
    gain.connect(this.master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  collect(combo) {
    const base = 520 + Math.min(combo, 12) * 42;
    this._tone(base, 0.12, 'sine', 0.9);
    this._tone(base * 1.5, 0.16, 'sine', 0.5);
  }

  nearMiss() {
    this._tone(880, 0.09, 'triangle', 0.55, 1320);
  }

  hit() {
    this._tone(220, 0.35, 'sawtooth', 0.9, 55);
    this._tone(110, 0.3, 'square', 0.5, 40);
  }

  waveClear() {
    [523, 659, 784, 1046].forEach((f, i) => {
      setTimeout(() => this._tone(f, 0.18, 'triangle', 0.6), i * 90);
    });
  }

  gameOver() {
    [392, 311, 233, 175].forEach((f, i) => {
      setTimeout(() => this._tone(f, 0.4, 'triangle', 0.6), i * 170);
    });
  }

  start() {
    this._tone(330, 0.15, 'triangle', 0.7, 660);
    this._tone(660, 0.2, 'sine', 0.5);
  }

  // A slow lantern hum that swells while the combo is hot.
  tick(dt, combo) {
    if (!this.ctx || !this.enabled) return;
    this._melodyTimer -= dt;
    if (this._melodyTimer > 0) return;
    this._melodyTimer = combo >= 4 ? 0.42 : 0.9;
    const scale = [262, 294, 330, 392, 440, 523];
    const note = scale[this._melodyStep % scale.length];
    this._melodyStep += 1;
    this._tone(note, 0.5, 'sine', combo >= 4 ? 0.14 : 0.07);
  }
}

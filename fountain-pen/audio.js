/**
 * Plume — Fountain Pen Acoustic Engine (Web Audio API)
 * Synthesizes realistic nib-on-paper friction ("슥삭슥삭"),
 * distinct gold/feedback/flex nib acoustics, hand-slides, and cap clicks.
 */

export class FountainPenAudio {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.dryGain = null;
    this.wetGain = null;
    this.convolver = null;
    this.pinkNoiseBuffer = null;
    this.enabled = true;
    this.volume = 0.85;
    this.unlocked = false;
  }

  init() {
    if (this.ctx) return;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    this.ctx = new AudioCtx({ latencyHint: 'interactive' });

    const compressor = this.ctx.createDynamicsCompressor();
    compressor.threshold.value = -16;
    compressor.knee.value = 16;
    compressor.ratio.value = 3;
    compressor.attack.value = 0.004;
    compressor.release.value = 0.14;

    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = this.enabled ? this.volume : 0;

    this.dryGain = this.ctx.createGain();
    this.dryGain.gain.value = 0.92;

    this.wetGain = this.ctx.createGain();
    this.wetGain.gain.value = 0.14;

    this.convolver = this.ctx.createConvolver();
    this.convolver.buffer = this._createStudyImpulse(0.28, 3.6);

    this.dryGain.connect(compressor);
    this.wetGain.connect(this.convolver);
    this.convolver.connect(compressor);
    compressor.connect(this.masterGain);
    this.masterGain.connect(this.ctx.destination);

    this.pinkNoiseBuffer = this._createPinkNoiseBuffer(1.5);
  }

  async unlock() {
    this.init();
    if (!this.ctx) return;
    if (this.ctx.state === 'suspended') {
      try {
        await this.ctx.resume();
      } catch (_) {
        // Wait for next user gesture
      }
    }
    if (!this.unlocked && this.ctx.state === 'running') {
      const buf = this.ctx.createBuffer(1, 1, 22050);
      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      src.connect(this.ctx.destination);
      src.start(0);
      this.unlocked = true;
    }
  }

  setEnabled(enabled) {
    this.enabled = enabled;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(
        enabled ? this.volume : 0,
        this.ctx.currentTime,
        0.02
      );
    }
  }

  setVolume(vol) {
    this.volume = Math.max(0, Math.min(1, vol));
    if (this.masterGain && this.ctx && this.enabled) {
      this.masterGain.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.02);
    }
  }

  _createPinkNoiseBuffer(seconds) {
    const length = Math.floor(this.ctx.sampleRate * seconds);
    const buffer = this.ctx.createBuffer(1, length, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.96900 * b2 + white * 0.1538520;
      b3 = 0.86650 * b3 + white * 0.3104856;
      b4 = 0.55000 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.0168980;
      data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.12;
      b6 = white * 0.115926;
    }
    return buffer;
  }

  _createStudyImpulse(duration, decay) {
    const length = Math.floor(this.ctx.sampleRate * duration);
    const impulse = this.ctx.createBuffer(2, length, this.ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const data = impulse.getChannelData(ch);
      for (let i = 0; i < length; i++) {
        const env = Math.pow(1 - i / length, decay);
        data[i] = (Math.random() * 2 - 1) * env;
      }
    }
    return impulse;
  }

  _connectOutput(node) {
    node.connect(this.dryGain);
    node.connect(this.wetGain);
  }

  _frictionStroke(startTime, duration, freqStart, freqEnd, q, peakGain, gritFreq = 0) {
    const src = this.ctx.createBufferSource();
    src.buffer = this.pinkNoiseBuffer;
    src.loop = true;
    const offset = Math.random() * 0.7;

    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(freqStart, startTime);
    bp.frequency.exponentialRampToValueAtTime(Math.max(120, freqEnd), startTime + duration);
    bp.Q.setValueAtTime(q, startTime);

    const env = this.ctx.createGain();
    env.gain.setValueAtTime(0.0001, startTime);
    env.gain.linearRampToValueAtTime(peakGain, startTime + duration * 0.22);
    env.gain.linearRampToValueAtTime(peakGain * 0.78, startTime + duration * 0.65);
    env.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    src.connect(bp);
    bp.connect(env);
    this._connectOutput(env);

    // Optional fine paper-tooth grit layer (for Japanese EF/F feedback nibs)
    if (gritFreq > 0) {
      const gritFilter = this.ctx.createBiquadFilter();
      gritFilter.type = 'bandpass';
      gritFilter.frequency.setValueAtTime(gritFreq, startTime);
      gritFilter.Q.setValueAtTime(3.2, startTime);

      const gritGain = this.ctx.createGain();
      gritGain.gain.setValueAtTime(0.0001, startTime);
      gritGain.gain.linearRampToValueAtTime(peakGain * 0.42, startTime + duration * 0.18);
      gritGain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

      src.connect(gritFilter);
      gritFilter.connect(gritGain);
      this._connectOutput(gritGain);
    }

    src.start(startTime, offset, duration + 0.02);
    src.stop(startTime + duration + 0.025);
  }

  /**
   * "슥삭슥삭" Fountain Pen Writing Stroke
   * profile: { feedback: 0..1, wetness: 0..1, flex: 0..1, nibWidth: 'EF'|'F'|'M'|'B'|'STUB' }
   */
  playPenStroke(char = '', profile = {}) {
    if (!this.enabled) return;
    this.unlock();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const feedback = profile.feedback ?? 0.45; // 0 = glassy smooth, 1 = crisp pencil-like feedback
    const wetness = profile.wetness ?? 0.65;
    const flex = profile.flex ?? 0.2;
    const nibWidth = profile.nibWidth || 'M';

    const widthFreqMap = {
      EF: 1.38,
      F: 1.18,
      M: 1.0,
      B: 0.82,
      STUB: 0.74,
    };
    const widthMult = widthFreqMap[nibWidth] ?? 1.0;

    // Base paper glide frequency
    const baseFreq = (1150 + feedback * 1250) * widthMult;
    const q = 1.2 + feedback * 1.6;
    const gainBase = (0.28 + (1 - wetness) * 0.12 + feedback * 0.10) * (0.9 + Math.random() * 0.2);

    // Stroke 1 ("슥"): downstroke
    const dur1 = 0.045 + Math.random() * 0.022;
    const flexDrop = flex > 0.4 ? 0.78 : 0.9;
    const grit = feedback > 0.45 ? 3200 * widthMult : 0;
    this._frictionStroke(
      now,
      dur1,
      baseFreq * (0.94 + Math.random() * 0.12),
      baseFreq * flexDrop,
      q,
      gainBase,
      grit
    );

    // Stroke 2 ("삭"): cross/upstroke for characters (skip occasionally for ultra-fast bursts)
    if (char !== '.' && char !== ',') {
      const gap = dur1 * 0.75;
      const dur2 = 0.038 + Math.random() * 0.020;
      this._frictionStroke(
        now + gap,
        dur2,
        baseFreq * 1.15,
        baseFreq * 1.32,
        q * 1.1,
        gainBase * 0.72,
        grit * 1.08
      );
    }
  }

  /**
   * Spacebar: soft nib lift & paper brush
   */
  playSpace(profile = {}) {
    if (!this.enabled) return;
    this.unlock();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const feedback = profile.feedback ?? 0.45;
    this._frictionStroke(now, 0.035, 900 + feedback * 400, 1250, 1.0, 0.11);
  }

  /**
   * Backspace: gentle nib lift / blotter dab
   */
  playErase() {
    if (!this.enabled) return;
    this.unlock();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    this._frictionStroke(now, 0.042, 720, 520, 1.4, 0.16);
  }

  /**
   * New Line ("Enter"): Pen lifts, hand glides back across paper, nib touches down
   */
  playNewLine(profile = {}) {
    if (!this.enabled) return;
    this.unlock();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const feedback = profile.feedback ?? 0.45;

    // 1) Final stroke lift
    this._frictionStroke(now, 0.045, 1400, 2100, 1.4, 0.16);

    // 2) Soft palm/sleeve glide across paper back to left margin (+55ms ~ 240ms)
    this._frictionStroke(now + 0.055, 0.17, 680, 460, 0.9, 0.15);

    // 3) Gentle nib touch-down on new line (+235ms)
    this._frictionStroke(now + 0.235, 0.032, 1300 + feedback * 700, 1050, 1.8, 0.22);
  }

  /**
   * Luxury Cap Uncap / Pen Switch click
   */
  playCapClick() {
    if (!this.enabled) return;
    this.unlock();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(1450, now);
    osc.frequency.exponentialRampToValueAtTime(420, now + 0.025);

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(0.24, now + 0.002);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.032);

    osc.connect(g);
    this._connectOutput(g);
    osc.start(now);
    osc.stop(now + 0.04);

    this._frictionStroke(now + 0.004, 0.014, 3400, 2200, 2.5, 0.18);
  }

  /**
   * Ink Bottle Dip / Swish when changing bottled ink
   */
  playInkDip() {
    if (!this.enabled) return;
    this.unlock();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    // Glass bottle rim tap
    const osc = this.ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(2680, now);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(0.14, now + 0.002);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.14);
    osc.connect(g);
    this._connectOutput(g);
    osc.start(now);
    osc.stop(now + 0.15);

    // Subtle liquid draw
    this._frictionStroke(now + 0.04, 0.12, 520, 880, 2.2, 0.12);
  }
}

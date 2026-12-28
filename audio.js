/**
 * Platen — Real Mechanical Typewriter Audio Engine (Web Audio API)
 * Multi-layered physical synthesis with zero external audio files.
 * Optimized for iOS Safari audio unlock & ultra-low latency.
 */

export class TypewriterAudio {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.dryGain = null;
    this.wetGain = null;
    this.convolver = null;
    this.noiseBuffer = null;
    this.enabled = true;
    this.volume = 0.85;
    this.unlocked = false;
  }

  init() {
    if (this.ctx) return;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    this.ctx = new AudioCtx({ latencyHint: 'interactive' });

    // Master dynamics compressor to keep rapid typing punchy without clipping
    const compressor = this.ctx.createDynamicsCompressor();
    compressor.threshold.value = -14;
    compressor.knee.value = 18;
    compressor.ratio.value = 4;
    compressor.attack.value = 0.002;
    compressor.release.value = 0.12;

    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = this.enabled ? this.volume : 0;

    this.dryGain = this.ctx.createGain();
    this.dryGain.gain.value = 0.9;

    this.wetGain = this.ctx.createGain();
    this.wetGain.gain.value = 0.16;

    this.convolver = this.ctx.createConvolver();
    this.convolver.buffer = this._createRoomImpulse(0.32, 3.2);

    this.dryGain.connect(compressor);
    this.wetGain.connect(this.convolver);
    this.convolver.connect(compressor);
    compressor.connect(this.masterGain);
    this.masterGain.connect(this.ctx.destination);

    this.noiseBuffer = this._createNoiseBuffer(1.0);
  }

  async unlock() {
    this.init();
    if (!this.ctx) return;
    if (this.ctx.state === 'suspended') {
      try {
        await this.ctx.resume();
      } catch (_) {
        // Ignore until next user gesture
      }
    }
    if (!this.unlocked && this.ctx.state === 'running') {
      // Silent 1-sample buffer unlock for iOS Safari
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
        0.015
      );
    }
  }

  setVolume(vol) {
    this.volume = Math.max(0, Math.min(1, vol));
    if (this.masterGain && this.ctx && this.enabled) {
      this.masterGain.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.015);
    }
  }

  _createNoiseBuffer(seconds) {
    const length = Math.floor(this.ctx.sampleRate * seconds);
    const buffer = this.ctx.createBuffer(1, length, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    return buffer;
  }

  _createRoomImpulse(duration, decay) {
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

  _noiseBurst(startTime, duration, filterType, freq, q, gainPeak, freqEnd = null) {
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    src.loop = true;
    // Start at random offset so consecutive hits never phase-match
    const offset = Math.random() * 0.5;

    const filter = this.ctx.createBiquadFilter();
    filter.type = filterType;
    filter.frequency.setValueAtTime(freq, startTime);
    if (freqEnd !== null) {
      filter.frequency.exponentialRampToValueAtTime(
        Math.max(40, freqEnd),
        startTime + duration
      );
    }
    filter.Q.setValueAtTime(q, startTime);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(gainPeak, startTime + 0.0018);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    src.connect(filter);
    filter.connect(gain);
    this._connectOutput(gain);

    src.start(startTime, offset, duration + 0.01);
    src.stop(startTime + duration + 0.015);
  }

  _thump(startTime, startFreq, endFreq, duration, gainPeak, type = 'sine') {
    const osc = this.ctx.createOscillator();
    osc.type = type;
    osc.frequency.setValueAtTime(startFreq, startTime);
    osc.frequency.exponentialRampToValueAtTime(Math.max(25, endFreq), startTime + duration);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(gainPeak, startTime + 0.0015);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(gain);
    this._connectOutput(gain);

    osc.start(startTime);
    osc.stop(startTime + duration + 0.01);
  }

  /**
   * Multi-layered keystroke:
   * 1) Keycap linkage click
   * 2) Typebar strike against rubber platen + metal slug snap
   * 3) Escapement ratchet tick
   */
  playKeystroke(char = '') {
    if (!this.enabled) return;
    this.unlock();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const code = char ? char.charCodeAt(0) : 65;
    // Slight deterministic + random variation per key
    const keyTilt = ((code % 11) - 5) * 0.015;
    const pitchVar = 1 + keyTilt + (Math.random() - 0.5) * 0.09;
    const ampVar = 0.88 + Math.random() * 0.24;

    // Layer 1: Keycap downstroke click & linkage (0ms)
    this._noiseBurst(now, 0.012, 'bandpass', 2700 * pitchVar, 2.2, 0.26 * ampVar);
    this._thump(now, 165 * pitchVar, 72, 0.022, 0.22 * ampVar, 'triangle');

    // Layer 2: Typebar hits ribbon & rubber platen (+10~14ms)
    const strikeTime = now + 0.010 + Math.random() * 0.004;
    this._thump(strikeTime, 225 * pitchVar, 86, 0.020, 0.42 * ampVar, 'sine');
    this._noiseBurst(strikeTime, 0.009, 'highpass', 3900 * pitchVar, 1.2, 0.34 * ampVar);
    this._noiseBurst(strikeTime, 0.016, 'bandpass', 1450 * pitchVar, 1.8, 0.28 * ampVar);

    // Layer 3: Escapement advance click (+21ms)
    const escapeTime = strikeTime + 0.011;
    this._noiseBurst(escapeTime, 0.006, 'bandpass', 5100 * pitchVar, 4.0, 0.14 * ampVar);
  }

  /**
   * Spacebar: wider, deeper mechanical bar thump + escapement step
   */
  playSpace() {
    if (!this.enabled) return;
    this.unlock();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const varP = 0.96 + Math.random() * 0.08;

    this._thump(now, 130 * varP, 54, 0.032, 0.36, 'triangle');
    this._noiseBurst(now, 0.016, 'bandpass', 920 * varP, 1.6, 0.24);
    this._noiseBurst(now + 0.014, 0.009, 'bandpass', 3400 * varP, 3.2, 0.16);
  }

  /**
   * Backspace: reverse escapement pawl clack
   */
  playBackspace() {
    if (!this.enabled) return;
    this.unlock();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    this._thump(now, 145, 62, 0.024, 0.26, 'triangle');
    this._noiseBurst(now, 0.014, 'bandpass', 1850, 2.4, 0.24);
    this._noiseBurst(now + 0.016, 0.010, 'bandpass', 3100, 3.0, 0.18);
  }

  /**
   * Brass Margin Bell (rings 6 characters before right margin)
   */
  playMarginBell() {
    if (!this.enabled) return;
    this.unlock();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    // Hammer clapper tap
    this._noiseBurst(now, 0.005, 'highpass', 5800, 1.5, 0.18);

    // Classic brass bell inharmonic partials
    const partials = [
      { freq: 2190, amp: 0.24, decay: 1.15 },
      { freq: 4330, amp: 0.12, decay: 0.72 },
      { freq: 5910, amp: 0.07, decay: 0.48 },
      { freq: 7460, amp: 0.035, decay: 0.30 },
    ];

    for (const p of partials) {
      const osc = this.ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(p.freq, now);

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(p.amp, now + 0.002);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + p.decay);

      osc.connect(gain);
      this._connectOutput(gain);
      osc.start(now);
      osc.stop(now + p.decay + 0.02);
    }
  }

  /**
   * Hard Margin Lock clink (Purist mode when line is full)
   */
  playMarginLock() {
    if (!this.enabled) return;
    this.unlock();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    this._thump(now, 190, 95, 0.016, 0.22, 'square');
    this._noiseBurst(now, 0.012, 'bandpass', 2400, 4.5, 0.22);
  }

  /**
   * Authentic 3-Stage Manual Carriage Return & Line Feed ("엔터 + 줄바꿈")
   * 1) Lever catch & platen line-feed ratchet clicks ("드르륵")
   * 2) Ball-bearing carriage rail zip ("스르르르륵") scaled by line length
   * 3) Left margin stop solid clunk + spring settle ("탁! 쿵!")
   */
  playCarriageReturn(lineRatio = 0.65) {
    if (!this.enabled) return;
    this.unlock();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const clampedRatio = Math.max(0.18, Math.min(1, lineRatio));
    const zipDuration = 0.14 + clampedRatio * 0.22; // 180ms ~ 360ms

    // Stage 1: Return lever latch + 3 platen line-feed ratchet teeth (0ms ~ 52ms)
    this._thump(now, 155, 68, 0.026, 0.28, 'triangle');
    const ratchetOffsets = [0.0, 0.018, 0.036];
    ratchetOffsets.forEach((offset, idx) => {
      const t = now + offset;
      this._noiseBurst(t, 0.011, 'bandpass', 2100 + idx * 280, 3.2, 0.25);
      this._thump(t, 180 + idx * 20, 80, 0.014, 0.14, 'sine');
    });

    // Stage 2: Carriage rail zip with ball-bearing modulation (+45ms)
    const zipStart = now + 0.045;
    const zipSrc = this.ctx.createBufferSource();
    zipSrc.buffer = this.noiseBuffer;
    zipSrc.loop = true;

    const railFilter = this.ctx.createBiquadFilter();
    railFilter.type = 'bandpass';
    railFilter.frequency.setValueAtTime(1120, zipStart);
    railFilter.frequency.exponentialRampToValueAtTime(580, zipStart + zipDuration);
    railFilter.Q.setValueAtTime(2.6, zipStart);

    // Metallic rail sheen layer
    const sheenFilter = this.ctx.createBiquadFilter();
    sheenFilter.type = 'bandpass';
    sheenFilter.frequency.setValueAtTime(2800, zipStart);
    sheenFilter.frequency.exponentialRampToValueAtTime(1700, zipStart + zipDuration);
    sheenFilter.Q.setValueAtTime(4.0, zipStart);

    // Ball-bearing / rack-gear amplitude modulation (~36 Hz)
    const lfo = this.ctx.createOscillator();
    lfo.type = 'sine';
    lfo.frequency.setValueAtTime(38, zipStart);
    lfo.frequency.linearRampToValueAtTime(26, zipStart + zipDuration);

    const lfoGain = this.ctx.createGain();
    lfoGain.gain.value = 0.09;

    const zipEnv = this.ctx.createGain();
    zipEnv.gain.setValueAtTime(0.0001, zipStart);
    zipEnv.gain.linearRampToValueAtTime(0.24, zipStart + 0.025);
    zipEnv.gain.setValueAtTime(0.22, zipStart + zipDuration - 0.03);
    zipEnv.gain.exponentialRampToValueAtTime(0.0001, zipStart + zipDuration);

    const sheenEnv = this.ctx.createGain();
    sheenEnv.gain.setValueAtTime(0.0001, zipStart);
    sheenEnv.gain.linearRampToValueAtTime(0.11, zipStart + 0.02);
    sheenEnv.gain.exponentialRampToValueAtTime(0.0001, zipStart + zipDuration);

    lfo.connect(lfoGain);
    lfoGain.connect(zipEnv.gain);

    zipSrc.connect(railFilter);
    railFilter.connect(zipEnv);
    this._connectOutput(zipEnv);

    zipSrc.connect(sheenFilter);
    sheenFilter.connect(sheenEnv);
    this._connectOutput(sheenEnv);

    zipSrc.start(zipStart, Math.random() * 0.3, zipDuration + 0.02);
    zipSrc.stop(zipStart + zipDuration + 0.03);
    lfo.start(zipStart);
    lfo.stop(zipStart + zipDuration + 0.02);

    // Stage 3: Left margin stop slam ("탁! 쿵!") + spring settle
    const stopTime = zipStart + zipDuration - 0.01;
    this._thump(stopTime, 132, 48, 0.055, 0.52, 'sine');
    this._thump(stopTime, 92, 38, 0.065, 0.34, 'triangle');
    this._noiseBurst(stopTime, 0.020, 'bandpass', 1320, 2.2, 0.36);
    this._noiseBurst(stopTime + 0.004, 0.012, 'highpass', 3200, 1.4, 0.22);

    // Tiny carriage stop spring settle (+38ms after slam)
    this._noiseBurst(stopTime + 0.038, 0.008, 'bandpass', 3600, 4.5, 0.12);
  }

  /**
   * Paper feed / new sheet sound
   */
  playPaperInsert() {
    if (!this.enabled) return;
    this.unlock();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    // Crisp paper rustle + 5 platen knob clicks
    this._noiseBurst(now, 0.18, 'bandpass', 2400, 1.2, 0.16, 1500);
    for (let i = 0; i < 5; i++) {
      this._noiseBurst(now + i * 0.028, 0.009, 'bandpass', 1900 + i * 140, 3.0, 0.15);
    }
  }
}

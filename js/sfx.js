/* ==========================================================================
   Backstreet Studios — Pure Web Audio API 8-Bit Synth Sound Engine
   Strictly MUTED by default; never instantiates AudioContext until user toggle.
   ========================================================================== */

(function () {
  'use strict';

  class RetroSoundEngine {
    constructor() {
      this.enabled = false;
      this.ctx = null;
      this.lastDecodeAt = 0;
    }

    ensureContext() {
      if (this.ctx) {
        if (this.ctx.state === 'suspended') {
          this.ctx.resume().catch(function () {});
        }
        return this.ctx;
      }
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      try {
        this.ctx = new AudioCtx();
      } catch (_err) {
        return null;
      }
      return this.ctx;
    }

    toggle() {
      this.enabled = !this.enabled;
      if (this.enabled) {
        this.ensureContext();
        this.playStartup();
      }
      return this.enabled;
    }

    isEnabled() {
      return this.enabled;
    }

    tone(freqStart, freqEnd, durationSec, type, peakGain, delaySec) {
      if (!this.enabled) return;
      const ctx = this.ensureContext();
      if (!ctx) return;

      const now = ctx.currentTime + (delaySec || 0);
      const safeGain = Math.min(peakGain || 0.04, 0.06);

      try {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = type || 'square';
        osc.frequency.setValueAtTime(freqStart, now);
        if (freqEnd && freqEnd !== freqStart) {
          osc.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), now + durationSec);
        }

        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(safeGain, now + 0.008);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start(now);
        osc.stop(now + durationSec + 0.015);
      } catch (_err) {
        // Ignore transient Web Audio scheduling errors silently
      }
    }

    playStartup() {
      // Cheerful retro 3-note boot chord
      this.tone(440, 440, 0.075, 'square', 0.045, 0);
      this.tone(554.37, 554.37, 0.075, 'square', 0.045, 0.065);
      this.tone(659.25, 880, 0.14, 'triangle', 0.055, 0.13);
    }

    playClick() {
      this.tone(520, 780, 0.06, 'square', 0.042, 0);
    }

    playTick() {
      this.tone(880, 820, 0.036, 'square', 0.032, 0);
    }

    playDecode() {
      if (!this.enabled) return;
      const now = performance.now();
      if (now - this.lastDecodeAt < 320) return;
      this.lastDecodeAt = now;
      this.tone(440, 440, 0.045, 'triangle', 0.026, 0);
      this.tone(660, 660, 0.045, 'triangle', 0.026, 0.045);
      this.tone(880, 990, 0.065, 'triangle', 0.028, 0.09);
    }

    playCoin() {
      this.tone(987.77, 987.77, 0.065, 'square', 0.045, 0);
      this.tone(1318.51, 1318.51, 0.14, 'square', 0.045, 0.065);
    }

    playClear() {
      this.tone(523.25, 523.25, 0.08, 'square', 0.05, 0);
      this.tone(659.25, 659.25, 0.08, 'square', 0.05, 0.075);
      this.tone(1046.5, 1046.5, 0.16, 'triangle', 0.055, 0.15);
    }

    playGameMove() {
      this.tone(360, 390, 0.03, 'square', 0.026, 0);
    }

    playGameRotate() {
      this.tone(580, 740, 0.045, 'triangle', 0.035, 0);
    }

    playGameLock() {
      this.tone(220, 140, 0.055, 'triangle', 0.04, 0);
    }

    playGameOver() {
      this.tone(392, 330, 0.11, 'square', 0.045, 0);
      this.tone(330, 261.63, 0.12, 'square', 0.045, 0.11);
      this.tone(261.63, 174.61, 0.22, 'triangle', 0.048, 0.22);
    }

    playCrtBoot() {
      // Subtle warm 90Hz CRT degauss thump + quiet high tube-charge blip over 300ms (gain <= 0.05)
      if (!this.enabled) return;
      const ctx = this.ensureContext();
      if (!ctx) return;

      const now = ctx.currentTime;
      try {
        // Low 90Hz warm thump
        const thumpOsc = ctx.createOscillator();
        const thumpGain = ctx.createGain();
        thumpOsc.type = 'triangle';
        thumpOsc.frequency.setValueAtTime(92, now);
        thumpOsc.frequency.exponentialRampToValueAtTime(48, now + 0.19);
        thumpGain.gain.setValueAtTime(0.0001, now);
        thumpGain.gain.linearRampToValueAtTime(0.048, now + 0.015);
        thumpGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.24);
        thumpOsc.connect(thumpGain);
        thumpGain.connect(ctx.destination);
        thumpOsc.start(now);
        thumpOsc.stop(now + 0.26);

        // Quiet high tube-charge shimmer fading out over 300ms
        const tubeOsc = ctx.createOscillator();
        const tubeGain = ctx.createGain();
        tubeOsc.type = 'sine';
        tubeOsc.frequency.setValueAtTime(1900, now + 0.04);
        tubeOsc.frequency.exponentialRampToValueAtTime(3400, now + 0.29);
        tubeGain.gain.setValueAtTime(0.0001, now + 0.04);
        tubeGain.gain.linearRampToValueAtTime(0.016, now + 0.09);
        tubeGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.3);
        tubeOsc.connect(tubeGain);
        tubeGain.connect(ctx.destination);
        tubeOsc.start(now + 0.04);
        tubeOsc.stop(now + 0.32);
      } catch (_err) {
        // Ignore transient Web Audio scheduling errors
      }
    }

    playChannelSwitch() {
      // Crisp 80ms white-noise static burst + soft retro click (gain <= 0.045)
      if (!this.enabled) return;
      const ctx = this.ensureContext();
      if (!ctx) return;

      const now = ctx.currentTime;
      try {
        // 80ms filtered white-noise static burst
        const sampleRate = ctx.sampleRate || 44100;
        const length = Math.max(1, Math.floor(sampleRate * 0.08));
        const buffer = ctx.createBuffer(1, length, sampleRate);
        const channel = buffer.getChannelData(0);
        for (let i = 0; i < length; i++) {
          channel[i] = Math.random() * 2 - 1;
        }

        const noise = ctx.createBufferSource();
        noise.buffer = buffer;

        const filter = ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(2400, now);
        filter.Q.setValueAtTime(0.9, now);

        const noiseGain = ctx.createGain();
        noiseGain.gain.setValueAtTime(0.0001, now);
        noiseGain.gain.linearRampToValueAtTime(0.042, now + 0.008);
        noiseGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.08);

        noise.connect(filter);
        filter.connect(noiseGain);
        noiseGain.connect(ctx.destination);
        noise.start(now);
        noise.stop(now + 0.085);

        // Soft retro relay click
        this.tone(420, 175, 0.032, 'square', 0.038, 0.012);
      } catch (_err) {
        // Ignore transient Web Audio errors
      }
    }
  }

  window.BackstreetSFX = new RetroSoundEngine();
})();

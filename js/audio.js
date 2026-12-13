/* gavel-echo · 无素材音效（WebAudio 合成） */
(function (global) {
  "use strict";

  class Sound {
    constructor() {
      this.ctx = null;
      this.enabled = true;
    }

    init() {
      if (this.ctx) {
        if (this.ctx.state === "suspended") this.ctx.resume();
        return;
      }
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) this.ctx = new AC();
    }

    tone(freq, dur, type, gain, when, slideTo) {
      if (!this.enabled || !this.ctx) return;
      const t0 = this.ctx.currentTime + (when || 0);
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = type || "square";
      osc.frequency.setValueAtTime(freq, t0);
      if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(gain == null ? 0.08 : gain, t0 + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      osc.connect(g);
      g.connect(this.ctx.destination);
      osc.start(t0);
      osc.stop(t0 + dur + 0.03);
    }

    noise(dur, gain, when, filterFreq) {
      if (!this.enabled || !this.ctx) return;
      const t0 = this.ctx.currentTime + (when || 0);
      const len = Math.floor(this.ctx.sampleRate * dur);
      const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) {
        data[i] = (Math.random() * 2 - 1) * (1 - i / len);
      }
      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      const f = this.ctx.createBiquadFilter();
      f.type = "lowpass";
      f.frequency.value = filterFreq || 1200;
      const g = this.ctx.createGain();
      g.gain.value = gain == null ? 0.12 : gain;
      src.connect(f);
      f.connect(g);
      g.connect(this.ctx.destination);
      src.start(t0);
    }

    voice(id) {
      /* B14 语音占位：记录 id，不播放。接入配音表时在此查找 Audio。 */
      this.lastVoice = id || null;
      return this.lastVoice;
    }

    play(name) {
      if (!this.enabled) return;
      this.init();
      if (!this.ctx) return;
      switch (name) {
        case "click":
          this.tone(540, 0.05, "square", 0.035);
          break;
        case "select":
          this.tone(660, 0.07, "square", 0.05);
          this.tone(880, 0.09, "square", 0.04, 0.06);
          break;
        case "damage":
          this.tone(160, 0.28, "sawtooth", 0.14, 0, 70);
          this.noise(0.2, 0.08, 0, 700);
          break;
        case "objection":
          this.noise(0.16, 0.16, 0, 2400);
          this.tone(320, 0.32, "sawtooth", 0.13, 0.03, 140);
          this.tone(160, 0.4, "triangle", 0.12, 0.08, 80);
          break;
        case "turnabout":
          [392, 523, 659, 784].forEach((f, i) => this.tone(f, 0.24, "triangle", 0.09, i * 0.1));
          break;
        case "gavel":
          this.noise(0.14, 0.22, 0, 480);
          this.tone(90, 0.24, "triangle", 0.16, 0, 50);
          this.noise(0.1, 0.14, 0.22, 420);
          break;
        case "evidence":
          this.tone(784, 0.1, "triangle", 0.06);
          this.tone(1046, 0.16, "triangle", 0.05, 0.08);
          break;
        case "tick":
          this.tone(1200, 0.018, "square", 0.012);
          break;
        default:
          this.tone(440, 0.06, "square", 0.03);
      }
    }
  }

  global.Gavel = global.Gavel || {};
  global.Gavel.Sound = Sound;
})(window);

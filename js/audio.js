/* gavel-echo · 无素材音效（WebAudio 合成） */
(function (global) {
  "use strict";

  class Sound {
    constructor() {
      this.ctx = null;
      this.enabled = true;
      this.volume = 0.7;
      this.muted = false;
      this.master = null;
    }

    init() {
      if (this.ctx) {
        if (this.ctx.state === "suspended") this.ctx.resume();
        return;
      }
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) this.ctx = new AC();
      if (this.ctx && !this.master) {
        this.master = this.ctx.createGain();
        this.master.gain.value = this.muted ? 0 : this.volume;
        this.master.connect(this.ctx.destination);
      }
    }

    setVolume(v) {
      this.volume = Math.max(0, Math.min(1, Number(v) || 0));
      if (this.master) this.master.gain.value = this.muted ? 0 : this.volume;
    }

    setMuted(m) {
      this.muted = !!m;
      if (this.master) this.master.gain.value = this.muted ? 0 : this.volume;
    }

    toggleMute() {
      this.setMuted(!this.muted);
      return this.muted;
    }

    tone(freq, dur, type, gain, when, slideTo) {
      if (!this.enabled || this.muted || !this.ctx) return;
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
      g.connect(this.master || this.ctx.destination);
      osc.start(t0);
      osc.stop(t0 + dur + 0.03);
    }

    noise(dur, gain, when, filterFreq) {
      if (!this.enabled || this.muted || !this.ctx) return;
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
      g.connect(this.master || this.ctx.destination);
      src.start(t0);
    }

    voice(id) {
      /* B14 语音占位：记录 id，不播放。接入配音表时在此查找 Audio。 */
      this.lastVoice = id || null;
      return this.lastVoice;
    }

    play(name) {
      if (!this.enabled || this.muted) return;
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
        case "testimony":
          this.tone(620, 0.05, "triangle", 0.06);
          this.tone(940, 0.07, "triangle", 0.05, 0.05);
          this.noise(0.04, 0.035, 0.02, 3200);
          break;
        case "testimony_switch":
          this.tone(740, 0.045, "triangle", 0.05);
          break;
        case "hold_it":
          this.noise(0.12, 0.1, 0, 2600);
          this.tone(420, 0.2, "triangle", 0.1, 0, 210);
          break;
        case "take_that":
          this.noise(0.1, 0.1, 0, 3000);
          this.tone(523, 0.16, "square", 0.1, 0, 1046);
          break;
        case "point":
          this.noise(0.12, 0.12, 0, 2200);
          this.tone(523, 0.16, "triangle", 0.11, 0, 1046);
          this.tone(1046, 0.2, "square", 0.06, 0.08);
          break;
        case "lock_break":
          this.noise(0.28, 0.16, 0, 4200);
          this.tone(880, 0.22, "triangle", 0.1, 0, 220);
          this.tone(440, 0.3, "sawtooth", 0.07, 0.05);
          break;
        case "perceive":
          this.tone(320, 0.5, "sine", 0.05, 0, 90);
          this.tone(1568, 0.12, "sine", 0.05, 0.32);
          this.tone(2093, 0.18, "sine", 0.04, 0.42);
          break;
        case "save":
          [523, 659, 784].forEach((f, i) => this.tone(f, 0.16, "triangle", 0.05, i * 0.08));
          break;
        case "load":
          [784, 659, 523].forEach((f, i) => this.tone(f, 0.16, "triangle", 0.05, i * 0.08));
          break;
        case "victory":
          [523, 659, 784, 1046].forEach((f, i) => this.tone(f, 0.32, "triangle", 0.1, i * 0.12));
          break;
        case "verdict_win":
          [523, 659, 784, 1046, 1318].forEach((f, i) => this.tone(f, 0.3, "triangle", 0.09, i * 0.11));
          this.tone(1568, 0.5, "triangle", 0.06, 0.55);
          break;
        case "verdict_lose":
          this.tone(220, 0.5, "sawtooth", 0.1, 0, 82);
          this.tone(147, 0.6, "triangle", 0.08, 0.25, 73);
          this.noise(0.3, 0.06, 0, 600);
          break;
        case "breakdown":
          this.noise(0.45, 0.2, 0, 800);
          this.tone(220, 0.6, "sawtooth", 0.12, 0, 55);
          break;
        case "press":
          this.tone(300, 0.06, "square", 0.05);
          this.noise(0.05, 0.04, 0, 1800);
          break;
        case "present":
          this.tone(660, 0.08, "triangle", 0.06, 0, 990);
          break;
        case "ui_open":
          this.tone(680, 0.05, "triangle", 0.04);
          this.tone(1020, 0.07, "triangle", 0.03, 0.04);
          break;
        case "ui_close":
          this.tone(880, 0.05, "triangle", 0.035);
          break;
        case "cutin":
          this.noise(0.22, 0.14, 0, 1800);
          this.tone(220, 0.3, "sawtooth", 0.1, 0, 880);
          break;
        case "heal":
          [523, 659, 784].forEach((f, i) => this.tone(f, 0.18, "sine", 0.05, i * 0.07));
          break;
        case "wrong":
          this.tone(180, 0.16, "square", 0.07, 0, 110);
          break;
        case "menu":
          this.tone(740, 0.045, "triangle", 0.035);
          break;
        case "error":
          this.tone(140, 0.18, "sawtooth", 0.06);
          break;
        case "heartbeat":
          this.tone(70, 0.16, "sine", 0.1);
          this.tone(60, 0.2, "sine", 0.06, 0.2);
          break;
        default:
          this.tone(440, 0.06, "square", 0.03);
      }
    }
  }

  Sound.SFX_NAMES = [
    "click", "select", "tick", "menu", "save", "load", "ui_open", "ui_close",
    "gavel", "objection", "hold_it", "take_that", "testimony", "testimony_switch",
    "press", "present", "evidence",
    "turnabout", "point", "lock_break", "perceive", "breakdown", "cutin",
    "victory", "verdict_win", "verdict_lose", "damage", "wrong", "heal", "heartbeat", "error"
  ];

  global.Gavel = global.Gavel || {};
  global.Gavel.Sound = Sound;
})(window);

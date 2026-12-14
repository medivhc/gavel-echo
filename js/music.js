/* gavel-echo · W-01b 程序化 BGM（Web Audio，零音频文件）
 * 9 条循环曲：法庭开庭 / 庭审紧张 / 调查 / 悬疑 / 审问 / 逆转高潮 / 胜利 / 悲伤 / 标题。
 * 组成：和弦垫 + 低音 + 旋律动机 + 琶音 + 鼓点；按场景 music 字段交叉淡入淡出。
 */
(function (global) {
  "use strict";

  const NOTE = (midi) => 440 * Math.pow(2, (midi - 69) / 12);
  const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n));

  /* chords: [根音 MIDI, 音阶类型]；melody: 每 8 分音符相对根音的半音偏移，null=休止 */
  const TRACKS = {
    title: {
      name: "标题 · 回声序曲", bpm: 72, bars: 4,
      chords: [[50, "min"], [46, "maj"], [41, "maj"], [43, "maj"]],
      melody: [[0, null, 7, null, 3, null, 5, null], [0, null, 5, 7, null, 3, null, 2], [7, null, 5, 3, null, 0, null, -2], [0, 3, 7, 10, 12, 10, 7, 3]],
      kick: [0, 4], snare: [], hat: [2, 6], pad: "triangle", lead: "sine", arp: false
    },
    court_open: {
      name: "法庭 · 开庭", bpm: 82, bars: 4,
      chords: [[48, "maj"], [44, "maj"], [41, "min"], [43, "maj"]],
      melody: [[0, null, 7, null, 12, null, 7, null], [5, null, 9, null, 12, null, 9, null], [0, 3, 7, 10, 12, 10, 7, 3], [7, null, 10, null, 12, null, 15, null]],
      kick: [0, 4], snare: [2, 6], hat: [0, 2, 4, 6], pad: "sawtooth", lead: "triangle", arp: true
    },
    trial_tension: {
      name: "法庭 · 庭审紧张", bpm: 118, bars: 4,
      chords: [[50, "min"], [46, "maj"], [43, "min"], [45, "maj"]],
      melody: [[0, 3, 7, 3, 0, 3, 7, 10], [7, 3, 0, 3, 7, 10, 12, 10], [0, 3, 7, 10, 12, 10, 7, 3], [7, 10, 12, 15, 12, 10, 7, 3]],
      kick: [0, 2, 4, 6], snare: [2, 6], hat: [0, 1, 2, 3, 4, 5, 6, 7], pad: "triangle", lead: "square", arp: true
    },
    investigation: {
      name: "调查 · 日常", bpm: 96, bars: 4,
      chords: [[53, "maj"], [48, "min"], [46, "maj"], [48, "maj"]],
      melody: [[0, null, 4, null, 7, null, 4, null], [0, null, 3, 5, null, 7, null, 5], [0, null, 4, 7, 9, null, 7, null], [4, 7, 9, 12, 9, 7, 4, 0]],
      kick: [0, 4], snare: [2, 6], hat: [0, 1, 2, 3, 4, 5, 6, 7], pad: "sine", lead: "triangle", arp: true
    },
    suspense: {
      name: "悬疑 · 暗流", bpm: 66, bars: 4,
      chords: [[45, "min"], [41, "maj"], [38, "min"], [44, "maj"]],
      melody: [[0, null, null, 7, null, null, 3, null], [0, null, 3, null, 7, null, 10, null], [0, null, 5, null, 7, null, 12, null], [7, null, null, 3, null, 0, null, null]],
      kick: [0], snare: [], hat: [4], pad: "sine", lead: "triangle", arp: false
    },
    interrogation: {
      name: "审问 · 对决", bpm: 104, bars: 4,
      chords: [[45, "min"], [45, "min"], [41, "maj"], [43, "maj"]],
      melody: [[0, null, 3, null, 7, null, 3, null], [0, 3, 5, 7, null, 5, 3, null], [0, null, 4, null, 7, null, 4, null], [7, 5, 3, 0, null, 3, 7, null]],
      kick: [0, 4], snare: [2, 6], hat: [0, 2, 4, 6], pad: "sawtooth", lead: "triangle", arp: true
    },
    turnabout: {
      name: "逆转 · 高潮", bpm: 150, bars: 4,
      chords: [[50, "min"], [46, "maj"], [43, "min"], [45, "maj"]],
      melody: [[0, 3, 7, 10, 12, 10, 7, 3], [7, 10, 12, 15, 17, 15, 12, 10], [0, 3, 7, 12, 15, 12, 7, 3], [7, 10, 12, 15, 19, 17, 15, 12]],
      kick: [0, 1, 2, 3, 4, 5, 6, 7], snare: [2, 6], hat: [0, 1, 2, 3, 4, 5, 6, 7], pad: "sawtooth", lead: "square", arp: true
    },
    victory: {
      name: "胜利 · 无罪", bpm: 108, bars: 4,
      chords: [[48, "maj"], [43, "maj"], [45, "min"], [41, "maj"]],
      melody: [[0, 4, 7, 12, 15, 12, 7, 4], [7, 10, 14, 17, 14, 10, 7, 4], [0, 4, 7, 12, 15, 17, 15, 12], [12, 10, 7, 4, 0, 4, 7, 12]],
      kick: [0, 4], snare: [2, 6], hat: [0, 1, 2, 3, 4, 5, 6, 7], pad: "triangle", lead: "triangle", arp: true
    },
    sad: {
      name: "悲伤 · 余响", bpm: 58, bars: 4,
      chords: [[45, "min"], [41, "maj"], [48, "maj"], [43, "maj"]],
      melody: [[0, null, 3, null, 7, null, 3, null], [0, null, 4, null, 7, null, 4, null], [0, null, 3, 5, 7, null, 3, null], [0, 3, 7, 10, 7, 3, 0, null]],
      kick: [0], snare: [], hat: [], pad: "sine", lead: "sine", arp: false
    }
  };

  class Music {
    constructor(sound, settings) {
      this.sound = sound;
      this.settings = settings || {};
      this.ctx = null;
      this.master = null;
      this.bus = null;
      this.currentId = null;
      this.current = null;
      this.step = 0;
      this.nextTime = 0;
      this.timer = null;
      this._restoreTimer = null;
      this.volume = this.settings.musicVolume == null ? 0.55 : clamp(Number(this.settings.musicVolume), 0, 1);
      this.muted = this.settings.music === false || this.settings.muted === true;
      this.noiseBuf = null;
    }

    init() {
      if (this.ctx) {
        if (this.ctx.state === "suspended") this.ctx.resume();
        return true;
      }
      this.sound.init();
      this.ctx = this.sound.ctx;
      if (!this.ctx) return false;
      this.master = this.ctx.createGain();
      this.master.gain.value = this.muted ? 0 : this.volume;
      this.master.connect(this.ctx.destination);
      return true;
    }

    setVolume(v) {
      this.volume = clamp(Number(v) || 0, 0, 1);
      this.settings.musicVolume = this.volume;
      if (this.master) this.master.gain.setTargetAtTime(this.muted ? 0 : this.volume, this.ctx.currentTime, 0.05);
    }

    setMuted(m) {
      this.muted = !!m;
      if (this.master) this.master.gain.setTargetAtTime(this.muted ? 0 : this.volume, this.ctx.currentTime, 0.05);
    }

    play(id, opts) {
      opts = opts || {};
      if (!TRACKS[id]) return;
      if (this.currentId === id && this.current) return;
      if (!this.init()) return;
      this.currentId = id;
      this.current = TRACKS[id];
      this.step = 0;
      const now = this.ctx.currentTime;
      this.nextTime = now + 0.06;
      this._crossfade(opts.fade == null ? 1.4 : opts.fade);
      clearInterval(this.timer);
      this.timer = setInterval(() => this._tick(), 50);
      this._tick();
    }

    _crossfade(seconds) {
      const old = this.bus;
      if (old) {
        old.gain.cancelScheduledValues(this.ctx.currentTime);
        old.gain.setTargetAtTime(0.0001, this.ctx.currentTime, Math.max(0.1, seconds / 4));
        setTimeout(() => { try { old.disconnect(); } catch (e) { /* ignore */ } }, seconds * 1000 + 400);
      }
      const bus = this.ctx.createGain();
      bus.gain.value = 0.0001;
      bus.connect(this.master);
      bus.gain.setTargetAtTime(1, this.ctx.currentTime, Math.max(0.08, seconds / 4));
      this.bus = bus;
    }

    _tick() {
      if (!this.ctx || !this.current) return;
      const stepDur = 60 / this.current.bpm / 2;
      /* 标签页在后台被节流后不要把积压的步进一次性补播 */
      if (this.nextTime < this.ctx.currentTime - 0.5) this.nextTime = this.ctx.currentTime + 0.05;
      while (this.nextTime < this.ctx.currentTime + 0.24) {
        this._scheduleStep(this.step, this.nextTime, stepDur);
        this.nextTime += stepDur;
        this.step++;
      }
    }

    _scheduleStep(step, when, stepDur) {
      const tr = this.current;
      const bar = Math.floor(step / 8) % tr.bars;
      const pos = step % 8;
      const chord = tr.chords[bar];
      const root = chord[0];
      const third = chord[1] === "min" ? 3 : 4;
      const intervals = [0, third, 7];
      if (pos === 0) {
        intervals.forEach((iv, i) => this._note(root + 12 + iv, when, stepDur * 7.6, tr.pad, 0.026 - i * 0.003));
        this._note(root - 12, when, stepDur * 3.6, "triangle", 0.05);
      }
      if (pos === 4) this._note(root - 12 + 7, when, stepDur * 2.6, "triangle", 0.035);
      const mel = tr.melody[bar] && tr.melody[bar][pos];
      if (mel != null) this._note(root + 12 + mel, when, stepDur * 1.55, tr.lead, 0.042);
      if (tr.arp && pos % 1 === 0 && pos !== 0) {
        this._note(root + 12 + intervals[(pos + bar) % 3], when, stepDur * 0.6, "sine", 0.018);
      }
      if (tr.kick.indexOf(pos) >= 0) this._kick(when);
      if (tr.snare.indexOf(pos) >= 0) this._snare(when);
      if (tr.hat.indexOf(pos) >= 0) this._hat(when);
    }

    _note(midi, when, dur, type, gain) {
      if (!this.ctx || !this.bus) return;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = type || "triangle";
      osc.frequency.setValueAtTime(NOTE(midi), when);
      g.gain.setValueAtTime(0.0001, when);
      g.gain.linearRampToValueAtTime(gain, when + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, when + dur);
      osc.connect(g);
      g.connect(this.bus);
      osc.start(when);
      osc.stop(when + dur + 0.04);
    }

    _noise(when, dur, gain, freq, type) {
      if (!this.ctx || !this.bus) return;
      if (!this.noiseBuf) {
        const len = Math.floor(this.ctx.sampleRate * 0.25);
        const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
        const data = buf.getChannelData(0);
        for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
        this.noiseBuf = buf;
      }
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuf;
      const f = this.ctx.createBiquadFilter();
      f.type = type || "bandpass";
      f.frequency.value = freq || 1600;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(gain, when);
      g.gain.exponentialRampToValueAtTime(0.0001, when + dur);
      src.connect(f);
      f.connect(g);
      g.connect(this.bus);
      src.start(when);
      src.stop(when + dur + 0.02);
    }

    _kick(when) {
      if (!this.ctx || !this.bus) return;
      const o = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      o.type = "sine";
      o.frequency.setValueAtTime(120, when);
      o.frequency.exponentialRampToValueAtTime(42, when + 0.14);
      g.gain.setValueAtTime(0.11, when);
      g.gain.exponentialRampToValueAtTime(0.0001, when + 0.18);
      o.connect(g); g.connect(this.bus);
      o.start(when); o.stop(when + 0.2);
    }

    _snare(when) { this._noise(when, 0.09, 0.055, 2100); }
    _hat(when) { this._noise(when, 0.025, 0.018, 5200, "highpass"); }

    stop(fade) {
      clearInterval(this.timer);
      clearTimeout(this._restoreTimer);
      this.timer = null;
      this.currentId = null;
      this.current = null;
      if (this.bus && this.ctx) {
        this.bus.gain.setTargetAtTime(0.0001, this.ctx.currentTime, Math.max(0.08, (fade || 0.8) / 4));
        const old = this.bus;
        this.bus = null;
        setTimeout(() => { try { old.disconnect(); } catch (e) { /* ignore */ } }, (fade || 0.8) * 1000 + 350);
      }
    }

    stinger(id, ms, back) {
      const prev = back || this.currentId;
      if (!TRACKS[id] || !prev) return;
      this.play(id, { fade: 0.3 });
      clearTimeout(this._restoreTimer);
      this._restoreTimer = global.setTimeout(() => {
        if (this.currentId === id) this.play(prev, { fade: 1.2 });
      }, ms || 9000);
    }

    get ready() { return !!(this.ctx && this.current); }
  }

  global.Gavel = global.Gavel || {};
  global.Gavel.Music = Music;
  global.Gavel.MUSIC_TRACKS = TRACKS;
})(window);

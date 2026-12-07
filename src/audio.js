import { config } from "./config.js";

// Motivos instrumentales originales; cada paso es una corchea del tempo indicado.
const arrangements = {
  summer: {
    bpm: 97,
    lead: [
      78,
      81,
      null,
      83,
      74,
      null,
      73,
      81,
      78,
      null,
      81,
      83,
      74,
      73,
      null,
      73,
    ],
    chords: [
      [42, 45, 49],
      [42, 45, 49],
      [38, 42, 45],
      [37, 41, 44],
    ],
    voice: "sawtooth",
  },
  lagoon: {
    bpm: 81,
    lead: [71, 75, 78, 83, 78, 75, 73, 78, 80, 78, 75, 73, 71, 70, 66, 70],
    chords: [
      [47, 51, 54],
      [44, 47, 51],
      [40, 44, 47],
      [42, 46, 49],
    ],
    voice: "triangle",
  },
  colombia: {
    bpm: 180,
    lead: [
      74, 78, 81, 78, 76, 79, 81, 85, 79, 83, 86, 83, 78, 81, 86, 81, 76, 79,
      85, 81,
    ],
    chords: [
      [38, 42, 45],
      [45, 49, 52, 55],
      [43, 47, 50],
      [47, 50, 54],
      [45, 49, 52, 55],
    ],
    voice: "square",
  },
  neon: {
    bpm: 120,
    lead: [60, 67, 72, 70, 65, 67, 63, 58],
    chords: [[36, 39, 43]],
    voice: "triangle",
  },
  stage: {
    bpm: 120,
    lead: [60, 63, 67, 68, 65, 67, 70, 67],
    chords: [[36, 39, 43]],
    voice: "triangle",
  },
  boss: {
    bpm: 158,
    lead: [48, 51, 55, 56, 53, 51, 55, 58],
    chords: [[36, 39, 43]],
    voice: "triangle",
  },
};
const frequency = (midi) => 440 * 2 ** ((midi - 69) / 12);

export class Audio {
  constructor() {
    this.ctx = null;
    this.track = "summer";
    this.beat = 0;
    this.next = 0;
    this.paused = false;
    try {
      this.muted = localStorage.getItem("mission-muted") === "1";
    } catch (error) {
      console.warn("No se pudo leer la preferencia de sonido.", error);
      this.muted = false;
    }
  }
  async unlock() {
    try {
      if (!this.ctx) {
        const Context = window.AudioContext || window.webkitAudioContext;
        if (!Context) return;
        this.ctx = new Context();
        this.master = this.ctx.createGain();
        this.master.gain.value = this.muted ? 0 : 0.18;
        this.lowpass = this.ctx.createBiquadFilter();
        this.lowpass.type = "lowpass";
        this.lowpass.frequency.value = 2800;
        this.lowpass.Q.value = 0.5;
        this.compressor = this.ctx.createDynamicsCompressor();
        this.compressor.threshold.value = -18;
        this.compressor.knee.value = 18;
        this.compressor.ratio.value = 3;
        this.compressor.attack.value = 0.006;
        this.compressor.release.value = 0.18;
        this.master.connect(this.lowpass);
        this.lowpass.connect(this.compressor);
        this.compressor.connect(this.ctx.destination);
      }
      if (this.ctx.state === "suspended" && !this.paused)
        await this.ctx.resume();
      this.syncStageAudio();
    } catch (error) {
      console.warn(
        "Audio no disponible; la misión continúa sin sonido.",
        error,
      );
    }
  }
  toggle() {
    this.muted = !this.muted;
    this.syncStageAudio();
    if (this.master)
      this.master.gain.setTargetAtTime(
        this.muted ? 0 : 0.18,
        this.ctx.currentTime,
        0.02,
      );
    try {
      localStorage.setItem("mission-muted", this.muted ? "1" : "0");
    } catch (error) {
      console.warn("No se pudo guardar el ajuste de sonido.", error);
    }
    return this.muted;
  }
  setPaused(paused) {
    this.paused = paused;
    this.syncStageAudio();
    if (this.ctx) {
      this.next = this.ctx.currentTime + 0.1;
      const request = paused ? this.ctx.suspend() : this.ctx.resume();
      request
        .then(() => this.syncStageAudio())
        .catch((error) =>
          console.warn("No se pudo cambiar el estado del audio.", error),
        );
    }
  }
  setTrack(track) {
    const url = track ? config.stageAudioUrls[track] : null;
    // Misma grabación (escenario → jefe): continúa sin cortes en lugar de reiniciar.
    if (url && this.media && this.media.dataset.url === url) {
      this.track = track;
      return;
    }
    if (this.media) {
      this.media.pause();
      this.media.removeAttribute("src");
      this.media.load();
      this.media = null;
    }
    this.track = track;
    this.beat = 0;
    this.next = this.ctx ? this.ctx.currentTime + 0.1 : 0;
    if (url) {
      const media = new window.Audio();
      media.preload = "auto";
      media.loop = true;
      media.volume = 0.6;
      media.dataset.url = url;
      media.src = url;
      media.addEventListener("error", () => {
        if (this.media !== media) return;
        console.warn(`No se pudo reproducir la pista configurada: ${track}`);
        this.media = null;
      });
      this.media = media;
      this.syncStageAudio();
    }
  }
  syncStageAudio() {
    const media = this.media;
    if (!media) return;
    media.muted = this.muted;
    if (this.paused || this.muted || !this.ctx || this.ctx.state !== "running")
      media.pause();
    else if (media.paused)
      media.play().catch((error) => {
        if (
          this.media === media &&
          !this.paused &&
          !this.muted &&
          error.name !== "AbortError"
        )
          console.warn("Pulsa un control para activar la pista local.", error);
      });
  }
  tone(
    freq,
    duration = 0.1,
    type = "square",
    volume = 0.25,
    when = 0,
    endFreq = freq,
  ) {
    if (!this.ctx || this.ctx.state !== "running" || this.muted) return;
    const start = this.ctx.currentTime + when,
      osc = this.ctx.createOscillator(),
      gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    osc.frequency.exponentialRampToValueAtTime(
      Math.max(20, endFreq),
      start + duration,
    );
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(volume, start + 0.005);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    osc.connect(gain);
    gain.connect(this.master);
    osc.start(start);
    osc.stop(start + duration + 0.02);
    osc.onended = () => {
      osc.disconnect();
      gain.disconnect();
    };
  }
  sfx(name) {
    const sounds = {
      jump: [250, 0.12, "square", 0.18, 600],
      shoot: [900, 0.06, "sawtooth", 0.09, 220],
      pac: [170, 0.18, "sawtooth", 0.4, 55],
      defend: [660, 0.4, "triangle", 0.4, 880],
      search: [420, 0.4, "sine", 0.5, 1200],
      box: [520, 0.25, "square", 0.3, 1040],
      hit: [140, 0.15, "sawtooth", 0.3, 45],
      checkpoint: [660, 0.3, "triangle", 0.4, 1320],
      reflect: [1000, 0.13, "square", 0.25, 1600],
      splash: [420, 0.18, "sine", 0.3, 110],
      break: [160, 0.3, "sawtooth", 0.35, 35],
      star: [880, 0.16, "triangle", 0.25, 1760],
      bounce: [170, 0.25, "triangle", 0.35, 850],
      super: [330, 0.8, "sawtooth", 0.3, 1320],
      boom: [90, 0.35, "sawtooth", 0.4, 22],
    };
    const s = sounds[name];
    if (s) this.tone(s[0], s[1], s[2], s[3], 0, s[4]);
  }
  update() {
    if (
      !this.ctx ||
      this.paused ||
      this.ctx.state !== "running" ||
      this.media ||
      this.track === null
    )
      return;
    const t = this.ctx.currentTime;
    if (this.next < t) this.next = t + 0.02;
    const arrangement = arrangements[this.track];
    while (this.next < t + 0.12) {
      const step = this.beat % 8,
        chord =
          arrangement.chords[
            Math.floor(this.beat / 8) % arrangement.chords.length
          ],
        note = arrangement.lead[this.beat % arrangement.lead.length],
        delay = this.next - t,
        interval = 60 / arrangement.bpm / 2;
      if (note !== null) {
        const n = frequency(note);
        this.tone(
          n,
          interval * 0.75,
          arrangement.voice,
          this.track === "summer" ? 0.09 : 0.16,
          delay,
        );
        if (this.legendary) this.tone(n * 2, 0.08, "sine", 0.1, delay);
      }
      if (step % 2 === 0) {
        const bass =
          chord[0] + (this.track === "colombia" && step === 4 ? 7 : 0);
        this.tone(frequency(bass), interval * 1.1, "triangle", 0.32, delay);
      }
      if (this.track === "summer" && [0, 3, 6].includes(step))
        for (const pitch of [chord[0] + 12, chord[0] + 19])
          this.tone(frequency(pitch), 0.14, "sawtooth", 0.065, delay);
      if (this.track === "lagoon")
        this.tone(
          frequency(chord[step % chord.length] + 12),
          interval * 1.4,
          "sine",
          0.2,
          delay,
        );
      if (this.track === "colombia" && step % 2 === 1)
        for (const pitch of chord.slice(1))
          this.tone(frequency(pitch + 12), 0.07, "triangle", 0.12, delay);
      if (this.beat % 4 === 0) this.tone(80, 0.12, "sine", 0.7, delay, 30);
      if (step % 2 === 1) this.tone(1700, 0.025, "triangle", 0.08, delay, 420);
      this.beat++;
      this.next += interval;
    }
  }
  fanfare() {
    this.setTrack(null);
    // Motivo original en Cm: C5, Eb5, G5, Ab5, F5.
    [523.25, 622.25, 783.99, 830.61, 698.46, 783.99, 1046.5].forEach((n, i) => {
      this.tone(n, i === 6 ? 1.2 : 0.24, "square", 0.22, i * 0.22);
      this.tone(n / 2, 0.3, "triangle", 0.3, i * 0.22);
    });
  }
}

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
        this.master.connect(this.ctx.destination);
      }
      if (this.ctx.state === "suspended" && !this.paused)
        await this.ctx.resume();
    } catch (error) {
      console.warn(
        "Audio no disponible; la misión continúa sin sonido.",
        error,
      );
    }
  }
  toggle() {
    this.muted = !this.muted;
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
    if (this.ctx) {
      this.next = this.ctx.currentTime + 0.1;
      const request = paused ? this.ctx.suspend() : this.ctx.resume();
      request.catch((error) =>
        console.warn("No se pudo cambiar el estado del audio.", error),
      );
    }
  }
  setTrack(track) {
    this.track = track;
    this.beat = 0;
    this.next = this.ctx ? this.ctx.currentTime + 0.1 : 0;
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
    gain.gain.setValueAtTime(volume, start);
    gain.gain.exponentialRampToValueAtTime(0.001, start + duration);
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
      this.track === null
    )
      return;
    const t = this.ctx.currentTime;
    if (this.next < t) this.next = t + 0.02;
    const motifs = {
      summer: [261.63, 311.13, 392, 466.16, 392, 311.13, 349.23, 392],
      neon: [261.63, 392, 523.25, 466.16, 349.23, 392, 311.13, 233.08],
      stage: [261.63, 311.13, 392, 415.3, 349.23, 392, 466.16, 392],
      boss: [130.81, 155.56, 196, 207.65, 174.61, 155.56, 196, 233.08],
      lagoon: [293.66, 369.99, 440, 554.37, 493.88, 440, 369.99, 329.63],
      colombia: [392, 493.88, 587.33, 659.25, 587.33, 493.88, 440, 369.99],
    };
    while (this.next < t + 0.12) {
      const notes = motifs[this.track],
        n = notes[this.beat % notes.length],
        delay = this.next - t;
      this.tone(n, 0.13, "triangle", 0.17, delay);
      if (this.beat % 2 === 0) this.tone(n / 2, 0.15, "square", 0.08, delay);
      if (this.beat % 4 === 0) this.tone(80, 0.12, "sine", 0.7, delay, 30);
      if (this.legendary) this.tone(n * 2, 0.08, "sine", 0.1, delay);
      this.beat++;
      this.next += this.legendary
        ? 0.16
        : this.track === "boss"
          ? 0.19
          : this.track === "colombia"
            ? 0.22
            : 0.25;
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

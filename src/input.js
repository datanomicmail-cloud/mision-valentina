const keys = {
  ArrowLeft: "left",
  KeyA: "left",
  ArrowRight: "right",
  KeyD: "right",
  ArrowDown: "down",
  KeyS: "down",
  Space: "jump",
  ArrowUp: "jump",
  KeyW: "jump",
  KeyJ: "shoot",
  KeyX: "shoot",
  KeyK: "pac",
  KeyL: "defend",
  KeyI: "search",
  KeyU: "super",
  ShiftLeft: "super",
  ShiftRight: "super",
  KeyP: "pause",
  Escape: "pause",
};
// Joystick 2D: zona muerta horizontal ±4 % del ancho. ABAJO exige un sector claro
// (dy > 38 % del semialto y |dy| > 0,78·|dx|) y se suelta con histéresis.
const DEAD_X = 0.04,
  DOWN_ON = 0.38,
  DOWN_OFF = 0.22,
  DOWN_SLOPE = 0.78,
  DOWN_SLOPE_OFF = 0.5;
export class Input {
  constructor(root, onGesture, onPause) {
    // Teclado: código → acción. Punteros: pointerId → Set de acciones simultáneas.
    this.keyboard = new Map();
    this.pointers = new Map();
    this.edges = new Set();
    this.enabled = false;
    this.buttons = [...root.querySelectorAll("[data-action]")];
    this.movePad = root.querySelector(".move-pad");
    const commit = (change) => {
      const before = new Set(Object.values(keys).filter((a) => this.down(a)));
      change();
      for (const action of Object.values(keys))
        if (!before.has(action) && this.down(action)) this.edges.add(action);
      this.paint();
    };
    const setPointer = (id, actions) =>
      commit(() =>
        actions.size ? this.pointers.set(id, actions) : this.pointers.delete(id),
      );
    window.addEventListener("keydown", (e) => {
      const action = keys[e.code];
      if (
        !action ||
        e.target.closest("input, textarea, iframe, [contenteditable=true]")
      )
        return;
      if (action !== "pause" && e.target.closest("button, a")) return;
      e.preventDefault();
      if (e.repeat) return;
      onGesture();
      if (action === "pause") {
        onPause();
        return;
      }
      if (this.enabled) commit(() => this.keyboard.set(e.code, action));
    });
    window.addEventListener("keyup", (e) => {
      if (keys[e.code]) {
        e.preventDefault();
        commit(() => this.keyboard.delete(e.code));
      }
    });
    for (const button of this.buttons) {
      button.addEventListener("pointerdown", (e) => {
        e.preventDefault();
        onGesture();
        if (!this.enabled) return;
        button.setPointerCapture(e.pointerId);
        setPointer(e.pointerId, new Set([button.dataset.action]));
      });
      for (const event of ["pointerup", "pointercancel", "lostpointercapture"])
        button.addEventListener(event, (e) => setPointer(e.pointerId, new Set()));
      button.addEventListener("contextmenu", (e) => e.preventDefault());
    }
    // El knob sigue al dedo dentro del recorrido real del pad (izquierda/derecha y abajo).
    const knob = this.movePad.querySelector(".move-knob");
    this.padPointer = null;
    const steer = (e) => {
      const rect = this.movePad.getBoundingClientRect(),
        dx = e.clientX - (rect.left + rect.width / 2),
        dy = e.clientY - (rect.top + rect.height / 2),
        halfH = rect.height / 2,
        reachX = (rect.width - knob.offsetWidth) / 2 - 4,
        reachY = Math.max(0, (rect.height - knob.offsetHeight) / 2 - 2),
        actions = new Set(),
        wasDown = this.pointers.get(e.pointerId)?.has("down");
      this.setKnob(
        Math.max(-reachX, Math.min(reachX, dx)),
        Math.max(0, Math.min(reachY, dy)),
      );
      if (Math.abs(dx) >= rect.width * DEAD_X) actions.add(dx < 0 ? "left" : "right");
      const down = wasDown
        ? dy > halfH * DOWN_OFF && dy > DOWN_SLOPE_OFF * Math.abs(dx)
        : dy > halfH * DOWN_ON && dy > DOWN_SLOPE * Math.abs(dx);
      if (down) actions.add("down");
      setPointer(e.pointerId, actions);
    };
    const letGo = (e) => {
      setPointer(e.pointerId, new Set());
      if (e.pointerId !== this.padPointer) return;
      this.padPointer = null;
      this.setKnob(0, 0);
    };
    this.movePad.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      onGesture();
      if (!this.enabled) return;
      this.movePad.setPointerCapture(e.pointerId);
      this.padPointer = e.pointerId;
      steer(e);
    });
    this.movePad.addEventListener("pointermove", (e) => {
      if (e.pointerId === this.padPointer) steer(e);
    });
    for (const event of ["pointerup", "pointercancel", "lostpointercapture"])
      this.movePad.addEventListener(event, letGo);
    for (const event of ["pointerup", "pointercancel"])
      window.addEventListener(event, letGo);
    this.movePad.addEventListener("contextmenu", (e) => e.preventDefault());
    window.addEventListener("blur", () => this.clear());
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) this.clear();
    });
  }
  down(action) {
    for (const value of this.keyboard.values()) if (value === action) return true;
    for (const set of this.pointers.values()) if (set.has(action)) return true;
    return false;
  }
  consume(action) {
    const result = this.edges.has(action);
    this.edges.delete(action);
    return result;
  }
  clear() {
    this.keyboard.clear();
    this.pointers.clear();
    this.edges.clear();
    this.padPointer = null;
    this.setKnob(0, 0);
    this.paint();
  }
  setKnob(x, y) {
    this.movePad.style.setProperty("--knob-x", `${x.toFixed(1)}px`);
    this.movePad.style.setProperty("--knob-y", `${y.toFixed(1)}px`);
  }
  paint() {
    for (const b of this.buttons)
      b.classList.toggle("pressed", this.down(b.dataset.action));
    for (const direction of ["left", "right", "down"])
      this.movePad.classList.toggle(direction, this.down(direction));
  }
}

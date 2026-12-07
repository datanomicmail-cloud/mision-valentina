const keys = {
  ArrowLeft: "left",
  KeyA: "left",
  ArrowRight: "right",
  KeyD: "right",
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
export class Input {
  constructor(root, onGesture, onPause) {
    this.keyboard = new Map();
    this.pointers = new Map();
    this.edges = new Set();
    this.enabled = false;
    this.buttons = [...root.querySelectorAll("[data-action]")];
    this.movePad = root.querySelector(".move-pad");
    const press = (source, id, action) => {
      const wasDown = this.down(action);
      source.set(id, action);
      if (!wasDown) this.edges.add(action);
      this.paint();
    };
    const release = (source, id) => {
      source.delete(id);
      this.paint();
    };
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
      if (this.enabled) press(this.keyboard, e.code, action);
    });
    window.addEventListener("keyup", (e) => {
      if (keys[e.code]) {
        e.preventDefault();
        release(this.keyboard, e.code);
      }
    });
    for (const button of this.buttons) {
      button.addEventListener("pointerdown", (e) => {
        e.preventDefault();
        onGesture();
        if (!this.enabled) return;
        button.setPointerCapture(e.pointerId);
        press(this.pointers, e.pointerId, button.dataset.action);
      });
      for (const event of ["pointerup", "pointercancel", "lostpointercapture"])
        button.addEventListener(event, (e) =>
          release(this.pointers, e.pointerId),
        );
      button.addEventListener("contextmenu", (e) => e.preventDefault());
    }
    const move = (e) => {
      const rect = this.movePad.getBoundingClientRect();
      press(this.pointers, e.pointerId,
        e.clientX < rect.left + rect.width * 0.5 ? "left" : "right");
    };
    this.movePad.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      onGesture();
      if (!this.enabled) return;
      this.movePad.setPointerCapture(e.pointerId);
      move(e);
    });
    this.movePad.addEventListener("pointermove", (e) => {
      if (this.pointers.has(e.pointerId) && this.movePad.hasPointerCapture(e.pointerId)) move(e);
    });
    for (const event of ["pointerup", "pointercancel", "lostpointercapture"])
      this.movePad.addEventListener(event, (e) => release(this.pointers, e.pointerId));
    for (const event of ["pointerup", "pointercancel"])
      window.addEventListener(event, (e) => release(this.pointers, e.pointerId));
    this.movePad.addEventListener("contextmenu", (e) => e.preventDefault());
    window.addEventListener("blur", () => this.clear());
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) this.clear();
    });
  }
  down(action) {
    return [...this.keyboard.values(), ...this.pointers.values()].includes(
      action,
    );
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
    this.paint();
  }
  paint() {
    for (const b of this.buttons)
      b.classList.toggle("pressed", this.down(b.dataset.action));
    this.movePad.classList.toggle("left", this.down("left"));
    this.movePad.classList.toggle("right", this.down("right"));
  }
}

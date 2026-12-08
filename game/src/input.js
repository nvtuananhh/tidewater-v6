// TIDEWATER input: keyboard only, no network, no pointer needed.
export function makeInput() {
  const keys = new Set();
  const pressed = new Set();
  const state = { x: 0, y: 0, sprint: false };
  const map = { KeyW: "up", ArrowUp: "up", KeyS: "down", ArrowDown: "down",
    KeyA: "left", ArrowLeft: "left", KeyD: "right", ArrowRight: "right" };
  window.addEventListener("keydown", e => {
    if (["Space", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.code))
      e.preventDefault();
    if (!keys.has(e.code)) pressed.add(e.code);
    keys.add(e.code);
  });
  window.addEventListener("keyup", e => keys.delete(e.code));
  window.addEventListener("blur", () => keys.clear());
  function poll() {
    state.x = (keys.has("KeyD") || keys.has("ArrowRight") ? 1 : 0)
      - (keys.has("KeyA") || keys.has("ArrowLeft") ? 1 : 0);
    state.y = (keys.has("KeyS") || keys.has("ArrowDown") ? 1 : 0)
      - (keys.has("KeyW") || keys.has("ArrowUp") ? 1 : 0);
    state.sprint = keys.has("ShiftLeft") || keys.has("ShiftRight");
    return state;
  }
  function take(code) {
    if (pressed.has(code)) { pressed.delete(code); return true; }
    return false;
  }
  // Click a teammate to switch control to them (mouse is optional, keys are enough).
  let click = null;
  window.addEventListener("mousedown", e => {
    const r = e.target.getBoundingClientRect();
    click = { x: (e.clientX - r.left) * 1280 / r.width,
              y: (e.clientY - r.top) * 800 / r.height };
  });
  function takeClick() { const c = click; click = null; return c; }
  return { poll, take, keys, takeClick };
}

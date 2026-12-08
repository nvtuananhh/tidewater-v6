// TIDEWATER — main: the browser loop. Keyboard in, world step,
// canvas out. No libraries: plain DOM, plain Canvas 2D.
import { newMatch, stepWorld, doPass, doShoot, controlledPlayer } from "./world.js";
import { drawGame } from "./render.js";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
canvas.width = 1280;
canvas.height = 800;

let match = newMatch();
const ui = { table: false, paused: false, kick: false };
const keys = new Set();
const pressed = new Set();

function axis() {
  let x = 0;
  let y = 0;
  if (keys.has("a") || keys.has("arrowleft")) x -= 1;
  if (keys.has("d") || keys.has("arrowright")) x += 1;
  if (keys.has("w") || keys.has("arrowup")) y -= 1;
  if (keys.has("s") || keys.has("arrowdown")) y += 1;
  return { x, y, sprint: keys.has("shift") };
}

window.addEventListener("keydown", (e) => {
  const k = e.key.toLowerCase();
  if ([" ", "arrowup", "arrowdown", "arrowleft", "arrowright"].includes(k)) {
    e.preventDefault();
  }
  if (!e.repeat) pressed.add(k);
  keys.add(k);
});

window.addEventListener("keyup", (e) => {
  keys.delete(e.key.toLowerCase());
});

canvas.addEventListener("click", () => {
  if (match.over) return;
  if (!match.ball.owner) return;
  doPass(match, keys.has("shift"));
});

// One-shot actions, fired on the keydown edge.
function actions() {
  if (pressed.has(" ")) {
    ui.kick = true;
    doShoot(match);
    setTimeout(() => { ui.kick = false; }, 180);
  }
  if (pressed.has("j")) doPass(match, false);
  if (pressed.has("k")) doPass(match, false);
  if (pressed.has("l")) doPass(match, true);
  if (pressed.has("u")) doPass(match, false);
  if (pressed.has("q")) {
    const ctrl = controlledPlayer(match);
    const mates = match.home.filter((p) => p !== ctrl);
    const next = mates.reduce((a, b) =>
      Math.hypot(b.x - match.ball.x, b.y - match.ball.y) <
      Math.hypot(a.x - match.ball.x, a.y - match.ball.y) ? b : a);
    match.ball.owner = next;
    next.hasBall = true;
    ctrl.hasBall = false;
  }
  if (pressed.has("p")) ui.paused = !ui.paused;
  if (pressed.has("t")) ui.table = !ui.table;
  if (pressed.has("1")) match.press = 1;
  if (pressed.has("2")) match.press = 2;
  if (pressed.has("3")) match.press = 3;
  if (pressed.has("enter")) {
    match = newMatch();
    ui.table = false;
    ui.paused = false;
  }
  pressed.clear();
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  actions();
  if (!ui.paused && !match.over) stepWorld(match, axis(), dt);
  drawGame(ctx, match, ui);
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);

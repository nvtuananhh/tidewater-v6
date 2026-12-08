// TIDEWATER main: game loop, wiring input to the world and the renderer.
// A complete soccer game: pitch, two goals, two teams, a ball, a scoreboard
// and a clock, with a match that can end (90 minutes, then FULL TIME).
import { newMatch, stepWorld, doPass, doShoot, controlledPlayer } from "./world.js";
import { makeInput } from "./input.js";
import { draw } from "./render.js";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const input = makeInput();
let m = newMatch();
// the demo kickoff is the story moment: 78', 2-2, Bao has the ball on the
// tide edge (like screenshot 1), chain 4, one wet shot from the win
function demoKickoff(mm) {
  mm.minute = 78; mm.acc = 78;
  const hero = controlledPlayer(mm);
  hero.x = 470; hero.y = 470;
  mm.ball.owner = hero;
  hero.hasBall = true;
  mm.chain = 4;
  // the chain that got him here, all four passes +x with the tide, in the
  // flooded third — the same path screenshot 1 draws on the pitch
  mm.chainPath = [{ x: 300, y: 600 }, { x: 380, y: 540 },
                  { x: 440, y: 600 }, { x: 470, y: 470 }];
  return mm;
}
m = demoKickoff(m);

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  const st = input.poll();
  if (input.take("KeyP")) m.paused = !m.paused;
  if (input.take("KeyT")) m.showTable = !m.showTable;
  if (input.take("Digit1")) m.press = 0;
  if (input.take("Digit2")) m.press = 1;
  if (input.take("Digit3")) m.press = 2;
  if (input.take("KeyJ")) doPass(m, false);
  if (input.take("KeyK")) doPass(m, true);
  if (input.take("Space")) doShoot(m);
  if (input.take("KeyQ")) {
    const mates = m.players.filter(p => p.team === "home" && !p.gk);
    const i = mates.findIndex(p => p.n === m.controlled);
    m.controlled = mates[(i + 1) % mates.length].n;
  }
  if (input.take("Enter") && m.over) {
    m = demoKickoff(newMatch());
  }
  const click = input.takeClick();
  if (click) {
    const mate = m.players.filter(p => p.team === "home" && !p.gk)
      .find(p => Math.hypot(p.x - click.x, p.y - click.y) < 40);
    if (mate) m.controlled = mate.n;
  }
  stepWorld(m, st, dt);
  draw(ctx, m);
  requestAnimationFrame(frame);
}

// Play-test hook (harmless in the shipped game): lets a tester read the
// live match state — score, minute, tide, chain — from the console.
window.__tidewater = {
  get state() {
    return { minute: m.minute, score: [...m.score], pts: m.pts,
      chain: m.chain, over: m.over,
      tide: m.minute <= 15 ? "DRY" : m.minute <= 45 ? "DAMP"
        : m.minute <= 75 ? "FLOODED" : "TURNING" };
  },
};
requestAnimationFrame(frame);

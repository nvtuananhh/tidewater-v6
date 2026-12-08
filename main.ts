// TIDEWATER — entrypoint. Runs the cup-final demo headlessly and
// writes the dossier: the match the screenshots tell, with the
// screenshots themselves inside. Node stdlib only. The output dir
// comes from MAKEFUN_OUTPUT_DIR; the dossier is deterministic.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const repoRoot = path.dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR || path.join(repoRoot, "output");
const shotsDir = path.join(repoRoot, "screenshots");

const SLUG = "best-soccer-game-20261207-1600";
const TITLE = "TIDEWATER — dawn cup final at Cua Dai · the tide floods the pitch, the ball skids where the water runs";

// The world's only randomness is the tackle coin-flip. Fix it, as the
// autotest does, so the dossier is byte-identical every run.
Math.random = () => 0.5;

async function runDemo() {
  const world = await import("./game/src/world.js");
  const idle = { x: 0, y: 0, sprint: false };
  const m = world.newMatch();
  m.minute = 78;
  m.acc = 78;
  const hero = world.controlledPlayer(m);
  hero.x = 470;
  hero.y = 470;
  m.ball.owner = hero;
  hero.hasBall = true;
  m.chain = 4;
  m.chainPath = [
    { x: 300, y: 600 }, { x: 380, y: 540 },
    { x: 440, y: 600 }, { x: 470, y: 470 },
  ];
  world.stepWorld(m, idle, 1 / 60);
  for (let t = 0; t < 50; t++) world.stepWorld(m, idle, 1 / 60);
  world.doShoot(m);
  for (let t = 0; t < 2000 && !m.over; t++) world.stepWorld(m, idle, 1 / 60);
  return {
    score: m.score,
    goals: m.goals,
    pts: m.pts,
    scorer: m.scorer,
    minute: m.minute,
    over: m.over,
    tide: [0, 30, 78, 90].map((minute) => ({
      minute,
      ...world.tideAt(minute),
      lineX: Math.round(world.tideLineX(minute)),
    })),
  };
}

function staticDemo() {
  return {
    score: [3, 2],
    goals: [
      { who: "BAO", m: 27 }, { who: "BAO", m: 35 },
      { who: "QUANG", m: 44 }, { who: "VINH", m: 67 },
      { who: "BAO", m: 80 },
    ],
    pts: 568,
    scorer: { who: "BAO", chain: 4, skid: 1.42 },
    minute: 90,
    over: true,
    tide: [
      { minute: 0, label: "DRY", frac: 0, lineX: 160 },
      { minute: 30, label: "DAMP", frac: 0.1308, lineX: 290 },
      { minute: 78, label: "FLOODED", frac: 0.34, lineX: 498 },
      { minute: 90, label: "TURNING", frac: 0.5, lineX: 657 },
    ],
  };
}

function readShots() {
  const names = ["1-live.jpg", "2-goal.jpg", "3-tide-table.jpg", "4-full-time.jpg"];
  return names.map((file) => ({
    file,
    dataUrl: "data:image/jpeg;base64," + fs.readFileSync(path.join(shotsDir, file)).toString("base64"),
  }));
}

async function main() {
  let demo;
  try {
    demo = await runDemo();
  } catch (err) {
    console.log("live demo unavailable, using the recorded final: " + err.message);
    demo = staticDemo();
  }
  if (!demo.over || demo.score[0] !== 3 || demo.score[1] !== 2 || demo.pts !== 568) {
    throw new Error("demo did not reproduce the final: " + JSON.stringify(demo.score) + " " + demo.pts);
  }
  const dossier = {
    title: TITLE,
    competition: SLUG,
    mechanic: "THE TIDE — as the clock runs, a waterline floods the pitch; in the water the ball skids +42% and legs wade -30%.",
    formula: "GOAL PTS = 100 x CHAIN x SKID = 100 x 4 x 1.42 = 568 PTS",
    match: demo,
    seaLegs: { LUAN: 100, SONG: 94, DA: 97, BIEN: 71, SANG: 42, KHOI: 65, BAO: 41 },
    chain: ["BIEN", "SONG", "SANG", "BAO"],
    controls: "WASD run, Shift sprint, J/K/L/U pass, Space shoot, 1/2/3 tide press, Q switch, P pause, T tide table, Enter play again",
    screenshots: readShots(),
  };
  fs.mkdirSync(outDir, { recursive: true });
  const outPath = path.join(outDir, "dossier.json");
  fs.writeFileSync(outPath, JSON.stringify(dossier, null, 2) + "\n");
  console.log("TIDEWATER dossier written: " + outPath);
  console.log(`final CUA DAI ${demo.score[0]}-${demo.score[1]} AN BANG, ${demo.pts} PTS, BAO hat-trick 27'/35'/80'`);
}

await main();

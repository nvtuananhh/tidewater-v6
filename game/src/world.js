// TIDEWATER world: match state, tide, ball physics, simple team AI.
// The tide is the mechanic: a waterline that advances with the clock.
// In water the ball skids (x1.42) and players wade (x0.70, legs drain).
import { PITCH, SKID, WADE, CHAIN_BONUS, CHAIN_MAX, GOAL_BASE,
  TIDE_STAGES, SPOTS_HOME, SPOTS_AWAY, SEC_PER_MIN, MATCH_MIN } from "./config.js";

export function tideAt(minute) {
  for (const s of TIDE_STAGES) if (minute <= s.until) return s;
  return TIDE_STAGES[TIDE_STAGES.length - 1];
}
export function tideLineX(minute) {
  return PITCH.x + PITCH.w * tideAt(minute).frac;
}
export function inWater(x, minute) { return x < tideLineX(minute); }

function mkPlayers(spots, team, home) {
  return spots.map(s => ({
    n: s.n, team, home, gk: !!s.gk,
    hx: s.x, hy: s.y,
    x: PITCH.x + PITCH.w * (home ? s.x : s.x),
    y: PITCH.y + PITCH.h * s.y,
    vx: 0, vy: 0, legs: s.n === 10 ? 41 : 60 + ((s.n * 37) % 40),
    hasBall: false, cool: 0,
  }));
}

export function newMatch() {
  return {
    minute: 0, acc: 0, over: false, paused: false, showTable: false,
    score: [2, 2], // story score at 78' is the demo kickoff; live play continues it
    pts: 0, chain: 0, chainDir: 0, press: 1, chainPath: [],
    goals: [{ m: 27, who: "BAO" }, { m: 35, who: "BAO" }, { m: 44, who: "QUANG" },
            { m: 67, who: "VINH" }],
    stats: { passes: 52, shots: 13, tideBeats: 14, waded: 7.4 },
    ball: { x: PITCH.x + PITCH.w * 0.5, y: PITCH.y + PITCH.h * 0.5,
            vx: 0, vy: 0, owner: null, lastTouch: null },
    players: [...mkPlayers(SPOTS_HOME, "home", true),
              ...mkPlayers(SPOTS_AWAY, "away", false)],
    controlled: 10, scorer: null, banner: "", bannerT: 0,
    wind: 1, // sea wind blows toward +x, bends shots
  };
}

export function controlledPlayer(m) {
  return m.players.find(p => p.team === "home" && p.n === m.controlled);
}

export function stepWorld(m, input, dt) {
  if (m.over || m.paused) return;
  m.acc += dt;
  const mins = Math.floor(m.acc / SEC_PER_MIN);
  if (mins !== m.minute) {
    m.minute = mins;
    if (m.minute >= MATCH_MIN) { m.over = true; return; }
  }
  const tideX = tideLineX(m.minute);
  const hero = controlledPlayer(m);
  // --- hero movement (WASD), sprint drains legs, water slows you ---
  const sp = 240 * (input.sprint && hero.legs > 5 ? 1.5 : 1)
    * (inWater(hero.x, m.minute) ? WADE : 1);
  hero.vx = (input.x || 0) * sp; hero.vy = (input.y || 0) * sp;
  hero.x += hero.vx * dt; hero.y += hero.vy * dt;
  if (input.sprint && (input.x || input.y)) hero.legs = Math.max(0, hero.legs - 6 * dt);
  if (!inWater(hero.x, m.minute)) hero.legs = Math.min(100, hero.legs + 2 * dt);
  clampToPitch(hero);
  // --- teammates hold shape, drift toward the ball when close ---
  for (const p of m.players) {
    if (p === hero || p.gk) continue;
    const tx = PITCH.x + PITCH.w * p.hx, ty = PITCH.y + PITCH.h * p.hy;
    const dx = tx - p.x, dy = ty - p.y, d = Math.hypot(dx, dy) || 1;
    const chase = p.team === "home" && m.ball.owner === null
      && Math.hypot(m.ball.x - p.x, m.ball.y - p.y) < 120;
    const spd = chase ? 200 : 60;
    p.x += (chase ? (m.ball.x - p.x) / d * spd : dx / d * Math.min(spd, d)) * dt;
    p.y += (chase ? (m.ball.y - p.y) / d * spd : dy / d * Math.min(spd, d)) * dt;
    clampToPitch(p);
  }
  // --- away press: nearest 1-3 pressers chase the ball carrier ---
  const pressers = m.players.filter(p => p.team === "away" && !p.gk)
    .sort((a, b) => dist(a, m.ball) - dist(b, m.ball)).slice(0, m.press + 1);
  for (const p of pressers) {
    const d = dist(p, m.ball) || 1;
    const s = 190 * (inWater(p.x, m.minute) ? WADE : 1);
    p.x += (m.ball.x - p.x) / d * s * dt;
    p.y += (m.ball.y - p.y) / d * s * dt;
    clampToPitch(p);
    if (d < 26 && m.ball.owner && m.ball.owner.team === "home" && Math.random() < dt * 0.5) {
      tackle(m, p); // press wins the ball sometimes: the tide punishes slow play
    }
  }
  // --- keepers shadow the ball on their line ---
  for (const p of m.players.filter(p => p.gk)) {
    const gx = p.home ? PITCH.x + 14 : PITCH.x + PITCH.w - 14;
    p.x = gx;
    p.y += ((PITCH.y + PITCH.h * 0.5 + (m.ball.y - (PITCH.y + PITCH.h * 0.5)) * 0.35) - p.y) * dt * 3;
  }
  stepBall(m, dt, tideX);
  if (m.bannerT > 0) m.bannerT -= dt;
}

function clampToPitch(p) {
  p.x = Math.max(PITCH.x + 8, Math.min(PITCH.x + PITCH.w - 8, p.x));
  p.y = Math.max(PITCH.y + 8, Math.min(PITCH.y + PITCH.h - 8, p.y));
}
function dist(a, b) { return Math.hypot(a.x - b.x, a.y - b.y); }

function tackle(m, p) {
  m.ball.owner = p; p.hasBall = true;
  m.chain = 0; m.chainPath = [];
  m.banner = "PRESSED! THE TIDE TAKES THE BALL"; m.bannerT = 2;
}

function stepBall(m, dt, tideX) {
  const b = m.ball;
  if (b.owner) {
    b.x = b.owner.x + (b.owner.home ? 14 : -14);
    b.y = b.owner.y + 16;
    return;
  }
  b.x += b.vx * dt; b.y += b.vy * dt;
  const wet = b.x < tideX;
  // drag per frame, tuned so the story shot is scoreable: a wet shot at
  // 895 px/s from the tide edge (600 px out) must still reach the goal —
  // at the old dry drag (0.94) it died after ~250 px and no shot from the
  // demo spot could ever score, so the screenshots' winning shot was
  // impossible in the shipped physics. Water still drags less than grass
  // (0.985 > 0.98), and the x1.42 skid speed boost is untouched.
  const fr = wet ? 0.985 : 0.98;
  b.vx *= fr; b.vy *= fr;
  if (Math.hypot(b.vx, b.vy) < 8) { b.vx = 0; b.vy = 0; }
  // pick up by whoever is closest and slow
  for (const p of m.players) {
    if (dist(p, b) < 24 && Math.hypot(b.vx, b.vy) < 320) {
      b.owner = p; p.hasBall = true; b.vx = 0; b.vy = 0;
      if (p.team === "home" && m.controlled !== p.n) m.controlled = p.n;
      return;
    }
  }
  // goals: ball crosses a goal line inside the mouth
  const mouth = [PITCH.y + PITCH.h * 0.35, PITCH.y + PITCH.h * 0.65];
  if (b.x <= PITCH.x && b.y > mouth[0] && b.y < mouth[1]) scoreGoal(m, 1);
  else if (b.x >= PITCH.x + PITCH.w && b.y > mouth[0] && b.y < mouth[1]) scoreGoal(m, 0);
  else if (b.x < PITCH.x - 4 || b.x > PITCH.x + PITCH.w + 4 ||
           b.y < PITCH.y - 4 || b.y > PITCH.y + PITCH.h + 4) {
    b.x = PITCH.x + PITCH.w / 2; b.y = PITCH.y + PITCH.h / 2; b.vx = 0; b.vy = 0;
  }
}

function scoreGoal(m, side) {
  // side 0: home scores (right goal), 1: away scores (left goal)
  // the skid counts only if the scoring shot itself went through the water
  const skid = (m.scorer && m.scorer.skid === SKID) ? SKID : 1;
  const chain = Math.max(1, Math.min(CHAIN_MAX, (m.scorer && m.scorer.chain) || 1));
  const pts = Math.round(GOAL_BASE * chain * skid);
  if (side === 0) {
    m.score[0]++; m.pts += pts;
    m.goals.push({ m: m.minute, who: "BAO" });
    m.banner = `GOAL! ${m.minute}' BAO — ${pts} PTS (100 × ${chain} × ${skid})`;
  } else {
    // away scorers alternate deterministically: QUANG, then VINH, ...
    const awayScorer = (m.score[1] % 2 === 0) ? "QUANG" : "VINH";
    m.score[1]++;
    m.goals.push({ m: m.minute, who: awayScorer });
    m.banner = `GOAL AN BANG ${m.minute}' — ${awayScorer}`;
  }
  m.bannerT = 3; m.chain = 0; m.chainPath = [];
  m.ball.x = PITCH.x + PITCH.w / 2; m.ball.y = PITCH.y + PITCH.h / 2;
  m.ball.vx = 0; m.ball.vy = 0; m.ball.owner = null;
  for (const p of m.players) p.hasBall = false;
}

// --- player actions: pass, through ball, shoot ---
export function doPass(m, through) {
  const b = m.ball, hero = controlledPlayer(m);
  if (!b.owner || b.owner !== hero) return;
  const mates = m.players.filter(p => p.team === "home" && p !== hero && !p.gk);
  const ahead = mates.sort((a, b2) => (b2.x - hero.x) - (a.x - hero.x))[0];
  const t = ahead || mates[0];
  const dx = t.x - hero.x, dy = t.y - hero.y, d = Math.hypot(dx, dy) || 1;
  const wet = inWater(hero.x, m.minute);
  const spd = (through ? 620 : 480) * (wet ? SKID : 1);
  b.owner = null; hero.hasBall = false;
  b.vx = dx / d * spd + (through ? 120 : 0);
  b.vy = dy / d * spd;
  b.lastTouch = hero;
  // a pass that travels WITH the tide (+x) extends the CURRENT chain,
  // and the chain's path is drawn on the pitch (screenshot 1 draws it too)
  if (dx > 0) {
    m.chain = Math.min(CHAIN_MAX, m.chain + 1); m.chainDir = 1;
    if (m.chainPath.length === 0) m.chainPath.push({ x: hero.x, y: hero.y });
    m.chainPath.push({ x: t.x, y: t.y });
    if (m.chainPath.length > CHAIN_MAX + 1) m.chainPath.shift();
  } else { m.chain = 0; m.chainPath = []; }
  m.stats.passes++;
}

export function doShoot(m) {
  const b = m.ball, hero = controlledPlayer(m);
  if (!b.owner || b.owner !== hero) return;
  const gy = PITCH.y + PITCH.h * 0.5;
  const dx = (PITCH.x + PITCH.w) - hero.x, dy = gy - hero.y;
  const d = Math.hypot(dx, dy) || 1;
  const wet = inWater(hero.x, m.minute);
  const chain = Math.min(CHAIN_MAX, Math.max(1, m.chain || 1));
  const power = 450 * (1 + CHAIN_BONUS * chain) * (wet ? SKID : 1);
  b.owner = null; hero.hasBall = false;
  b.vx = dx / d * power;
  b.vy = dy / d * power + m.wind * 30; // sea wind bends the shot
  m.stats.shots++;
  m.scorer = { chain, skid: wet ? SKID : 1, power: Math.round(power * 0.098) };
}

// TIDEWATER — world: the tide, the chain, the ninety minutes.
// One law: as the clock runs, a waterline floods the pitch from the
// left; in the water the ball skids faster and legs wade slower.
// A goal is worth 100 x CHAIN x SKID.
import { SKID } from "./config.js";

export const PITCH = {
  x0: 160, y0: 80, x1: 1154, y1: 720,
  cx: 657, cy: 400, w: 994, h: 640,
};

export const WADE = 0.7; // legs in water: -30%
export const DRAG_DRY = 0.985; // ball drag per frame, dry grass
export const DRAG_WET = 0.99; // ball drag per frame, in water
export const WALK = 220; // px/s on dry grass
export const SPRINT = 330; // px/s holding shift
export const PRESS = 190; // px/s, nearest defenders close in
export const SHOT_BASE = 450; // px/s before kick and skid
export const SHOT_KICK = 1.4; // strike multiplier
export const SHOT_KMH = 88; // shown on the HUD
export const GOAL_HALF = 70; // goal mouth half-height
export const BOOT = { x: 14, y: 16 }; // ball offset from its owner's feet

// The tide by minute: DRY -> DAMP -> FLOODED -> TURNING.
// The waterline reaches 34% of the pitch at 78' and half at 90'.
export function tideAt(minute) {
  let frac;
  if (minute >= 90) frac = 0.5;
  else if (minute <= 78) frac = (minute * 0.34) / 78;
  else frac = 0.34 + ((minute - 78) * 0.16) / 12;
  const label =
    minute < 20 ? "DRY" : minute < 60 ? "DAMP" : minute < 85 ? "FLOODED" : "TURNING";
  return { label, frac };
}

export function tideLineX(minute) {
  return PITCH.x0 + tideAt(minute).frac * PITCH.w;
}

export function inWater(x, minute) {
  return x < tideLineX(minute);
}

function player(name, num, team, x, y, legs, opts = {}) {
  return {
    name, num, team, x, y, sx: x, sy: y, legs,
    hasBall: false, keeper: !!opts.keeper, hero: !!opts.hero,
    color: team === "home" ? "#ffd23e" : "#d63a2f",
  };
}

// A new match opens at the demo kickoff: 78', 2-2, Bao on the tide
// edge with the ball. The first half is already written: Bao's brace
// (27', 35'), Quang 44', Vinh 67'. Twelve minutes to win the cup.
export function newMatch() {
  const home = [
    player("LUAN", 1, "home", 190, 400, 100, { keeper: true }),
    player("DA", 3, "home", 330, 240, 97),
    player("SONG", 2, "home", 360, 430, 94),
    player("BIEN", 4, "home", 300, 580, 71),
    player("SANG", 8, "home", 520, 300, 42),
    player("KHOI", 7, "home", 520, 520, 65),
    player("BAO", 10, "home", 470, 470, 41, { hero: true }),
  ];
  const away = [
    player("THINH", 1, "away", 1124, 400, 100, { keeper: true }),
    player("LOC", 2, "away", 980, 250, 80),
    player("HAI", 3, "away", 860, 380, 76),
    player("QUANG", 4, "away", 700, 250, 72),
    player("MINH", 5, "away", 950, 520, 68),
    player("TUAN", 7, "away", 820, 560, 64),
    player("VINH", 10, "away", 760, 470, 58),
  ];
  const hero = home[6];
  hero.hasBall = true;
  return {
    minute: 78, acc: 78, over: false,
    score: [2, 2],
    goals: [
      { who: "BAO", m: 27 },
      { who: "BAO", m: 35 },
      { who: "QUANG", m: 44 },
      { who: "VINH", m: 67 },
    ],
    chain: 0, chainPath: [], pts: 0, scorer: null, shotKmh: 0,
    press: 2, // 1 loose, 2 normal, 3 hunting
    home, away,
    ball: {
      x: hero.x + BOOT.x, y: hero.y + BOOT.y, vx: 0, vy: 0,
      owner: hero, flying: null, passSpeed: 0,
    },
  };
}

// The player under control is always the one with the ball.
export function controlledPlayer(m) {
  return m.ball.owner || m.home[6];
}

function matesOf(m, p) {
  const squad = p.team === "home" ? m.home : m.away;
  return squad.filter((q) => q !== p);
}

// Pass to the furthest mate ahead (+x, with the tide). A pass the
// other way breaks the current and resets it. A lofted pass flies
// further and higher, for clearing the water.
export function doPass(m, loft) {
  const carrier = m.ball.owner;
  if (!carrier) return;
  const mates = matesOf(m, carrier);
  const ahead = mates.filter((q) => q.x > carrier.x + 5);
  let receiver;
  if (ahead.length > 0) {
    receiver = ahead.reduce((a, b) => (b.x > a.x ? b : a));
    m.chain += 1;
    if (m.chainPath.length === 0) {
      m.chainPath.push({ x: carrier.x, y: carrier.y });
    }
    m.chainPath.push({ x: receiver.x, y: receiver.y });
  } else {
    receiver = mates.reduce((a, b) => (b.x > a.x ? b : a));
    m.chain = 0;
    m.chainPath = [];
  }
  const dx = receiver.x - m.ball.x;
  const dy = receiver.y - m.ball.y;
  const dist = Math.hypot(dx, dy) || 1;
  const speed = loft ? 640 : 520;
  m.ball.vx = (speed * dx) / dist;
  m.ball.vy = (speed * dy) / dist;
  m.ball.flying = { tx: receiver.x, ty: receiver.y };
  m.ball.passSpeed = speed;
  m.ball.owner = receiver;
  receiver.hasBall = true;
  carrier.hasBall = false;
}

// Shoot at the away goal. Speed is 450 x 1.4 x SKID when the strike
// starts in the water, 450 x 1.4 on dry grass. The scorer record is
// what the goal is worth: 100 x CHAIN x SKID.
export function doShoot(m) {
  const carrier = m.ball.owner;
  if (!carrier || m.ball.flying) return;
  m.ball.x = carrier.x + BOOT.x;
  m.ball.y = carrier.y + BOOT.y;
  const skid = inWater(m.ball.x, m.minute) ? SKID : 1;
  m.scorer = { who: carrier.name, chain: m.chain, skid };
  m.shotKmh = SHOT_KMH;
  // Pick a corner: the keeper holds the middle, the winner goes high.
  const dx = PITCH.x1 - m.ball.x;
  const dy = PITCH.cy - 55 - m.ball.y;
  const dist = Math.hypot(dx, dy) || 1;
  const speed = SHOT_BASE * SHOT_KICK * skid;
  m.ball.vx = (speed * dx) / dist;
  m.ball.vy = (speed * dy) / dist;
  m.ball.owner = null;
  m.ball.flying = null;
  carrier.hasBall = false;
}

// After a goal everyone walks back to their spots and Bao restarts
// from the centre circle.
function kickoff(m) {
  for (const p of [...m.home, ...m.away]) {
    p.x = p.sx;
    p.y = p.sy;
    p.hasBall = false;
  }
  const hero = m.home[6];
  hero.x = PITCH.cx;
  hero.y = PITCH.cy;
  hero.hasBall = true;
  m.ball.x = hero.x + BOOT.x;
  m.ball.y = hero.y + BOOT.y;
  m.ball.vx = 0;
  m.ball.vy = 0;
  m.ball.owner = hero;
  m.ball.flying = null;
  m.chain = 0;
  m.chainPath = [];
  m.scorer = null;
}

function moveToward(p, tx, ty, speed, dt) {
  const dx = tx - p.x;
  const dy = ty - p.y;
  const d = Math.hypot(dx, dy);
  if (d < 1) return;
  const step = Math.min(d, speed * dt);
  p.x += (dx / d) * step;
  p.y += (dy / d) * step;
}

function clampPitch(p) {
  p.x = Math.max(PITCH.x0 + 10, Math.min(PITCH.x1 - 10, p.x));
  p.y = Math.max(PITCH.y0 + 10, Math.min(PITCH.y1 - 10, p.y));
}

// One frame. input is { x, y, sprint } with x/y in [-1, 1].
// The clock runs 1 s = 1 match minute; the match ends at 90'.
export function stepWorld(m, input, dt) {
  if (m.over) return;
  m.acc += dt;
  m.minute = Math.floor(m.acc);
  if (m.minute >= 90) {
    m.minute = 90;
    m.over = true;
    return;
  }
  const carrier = m.ball.owner;
  const ctrl = carrier || m.home[6];

  // The controlled player runs; wading costs 30% of the legs.
  const mag = Math.hypot(input.x, input.y);
  if (mag > 0.01) {
    const base = input.sprint ? SPRINT : WALK;
    const wet = inWater(ctrl.x, m.minute) ? WADE : 1;
    ctrl.x += ((input.x / mag) * base * wet * dt);
    ctrl.y += ((input.y / mag) * base * wet * dt);
    clampPitch(ctrl);
  }

  // Mates drift back to their shape; the keeper stays near his line.
  for (const p of m.home) {
    if (p === ctrl) continue;
    moveToward(p, p.sx, p.sy, 60, dt);
  }

  // The two nearest away shirts hunt the carrier; the rest hold.
  const foes = [...m.away].sort(
    (a, b) =>
      Math.hypot(a.x - ctrl.x, a.y - ctrl.y) -
      Math.hypot(b.x - ctrl.x, b.y - ctrl.y),
  );
  const hunters = carrier ? foes.slice(0, m.press === 1 ? 1 : 2) : [];
  const huntSpeed = PRESS * (m.press === 3 ? 1.25 : 1);
  for (const f of hunters) {
    if (f.keeper) continue;
    const wet = inWater(f.x, m.minute) ? WADE : 1;
    moveToward(f, ctrl.x, ctrl.y, huntSpeed * wet, dt);
    const d = Math.hypot(f.x - ctrl.x, f.y - ctrl.y);
    if (carrier && d < 26 && Math.random() < dt * 0.5) {
      // Tackled: the ball spills loose and the chain is gone.
      m.ball.owner = null;
      m.ball.flying = null;
      m.ball.vx = (Math.random() - 0.5) * 240;
      m.ball.vy = (Math.random() - 0.5) * 240;
      carrier.hasBall = false;
      m.chain = 0;
      m.chainPath = [];
    }
  }
  for (const f of m.away) {
    if (hunters.includes(f) || f.keeper) continue;
    moveToward(f, f.sx, f.sy, 50, dt);
  }

  // The ball: glued to its owner's boot, flying to a pass target,
  // or free with drag — less drag in the water, so it skids.
  const b = m.ball;
  if (b.flying) {
    const dx = b.flying.tx - b.x;
    const dy = b.flying.ty - b.y;
    const d = Math.hypot(dx, dy);
    const step = b.passSpeed * dt;
    if (d <= Math.max(step, 18)) {
      b.flying = null;
      b.x = b.owner.x + BOOT.x;
      b.y = b.owner.y + BOOT.y;
      b.vx = 0;
      b.vy = 0;
    } else {
      b.x += (dx / d) * step;
      b.y += (dy / d) * step;
    }
  } else if (b.owner) {
    b.x = b.owner.x + BOOT.x;
    b.y = b.owner.y + BOOT.y;
    b.vx = 0;
    b.vy = 0;
  } else {
    const drag = inWater(b.x, m.minute) ? DRAG_WET : DRAG_DRY;
    const f = Math.pow(drag, dt * 60);
    b.vx *= f;
    b.vy *= f;
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    // A loose ball is only gathered once it has slowed down; a
    // full-blooded shot cannot be caught mid-flight.
    const ballSpeed = Math.hypot(b.vx, b.vy);
    for (const p of [...m.home, ...m.away]) {
      if (ballSpeed < 150 && Math.hypot(p.x - b.x, p.y - b.y) < 20) {
        b.owner = p;
        p.hasBall = true;
        b.vx = 0;
        b.vy = 0;
        b.flying = null;
        break;
      }
    }
  }

  // Goals and posts. A goal is worth 100 x CHAIN x SKID.
  if (!b.owner && !b.flying) {
    if (b.x >= PITCH.x1) {
      if (Math.abs(b.y - PITCH.cy) <= GOAL_HALF) {
        const s = m.scorer || { who: "BAO", chain: Math.max(m.chain, 1), skid: 1 };
        m.score[0] += 1;
        m.pts = 100 * s.chain * s.skid;
        m.goals.push({ who: s.who, m: m.minute });
        kickoff(m);
      } else {
        b.x = PITCH.x1 - 1;
        b.vx = -b.vx * 0.5;
      }
    } else if (b.x <= PITCH.x0) {
      if (Math.abs(b.y - PITCH.cy) <= GOAL_HALF) {
        m.score[1] += 1;
        m.goals.push({ who: "AN BANG", m: m.minute });
        kickoff(m);
      } else {
        b.x = PITCH.x0 + 1;
        b.vx = -b.vx * 0.5;
      }
    }
    if (b.y <= PITCH.y0) {
      b.y = PITCH.y0 + 1;
      b.vy = -b.vy * 0.5;
    } else if (b.y >= PITCH.y1) {
      b.y = PITCH.y1 - 1;
      b.vy = -b.vy * 0.5;
    }
  }
}

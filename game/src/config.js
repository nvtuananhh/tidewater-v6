// TIDEWATER config: one world, one mechanic, one rule.
// Rule: play WITH the tide — in the flooded zone the ball skids +42% faster,
// but legs wade -30%. Chain 4 passes with the tide and the shot is +42%.
export const W = 1280, H = 800;
export const PITCH = { x: 196, y: 250, w: 888, h: 450 };
export const GOAL = { x: 196, y: 250, w: 888, h: 450 }; // pitch box reused by world

export const SKID = 1.42;          // ball speed multiplier in flood water
export const WADE = 0.70;          // player speed multiplier in flood water
export const CHAIN_BONUS = 0.10;   // +10% shot per pass in a with-tide chain
export const CHAIN_MAX = 4;        // chain caps at 4: the +42% shot
export const GOAL_BASE = 100;      // GOAL PTS = 100 x CHAIN x SKID

export const TEAMS = {
  home: { name: "CUA DAI", short: "CUA", shirt: "#ffd23e", shorts: "#143c20",
          skin: "#c68e60", hero: 10 },
  away: { name: "AN BANG", short: "ANB", shirt: "#d63a2f", shorts: "#f2f2f2",
          skin: "#966042", hero: 9 },
};
export const KEEPER = { shirt: "#20a096", shorts: "#14213d" };

// Tide levels: how much of the pitch is flooded at each stage of the match.
export const TIDE_STAGES = [
  { until: 15, frac: 0.00, label: "DRY", legsCost: 16 },
  { until: 45, frac: 0.20, label: "DAMP", legsCost: 28 },
  { until: 80, frac: 0.34, label: "FLOODED", legsCost: 44 },
  { until: 90, frac: 0.50, label: "TURNING", legsCost: 44 },
];
// Press levels (keys 1/2/3): more pressers, more legs burned.
export const PRESS = [
  { name: "LOW", pressers: 1, legs: 16 },
  { name: "MID", pressers: 2, legs: 28 },
  { name: "HIGH", pressers: 3, legs: 44 },
];
export const CUP = ["8 FISHING CLUBS", "80 PLAYERS", "3 FORMATIONS",
  "3 TIDE LEVELS", "4 PASS KINDS", "BENCH OF 3", "LANTERNS AT DAWN"];
export const HERO = { num: 10, name: "BAO", nick: "'BUOM'", tag: "the Sail",
  legs: 41, shot: 42, goals: [27, 35, 80] };
export const MATCH_MIN = 90;       // 90 in-game minutes per match
export const SEC_PER_MIN = 1.0;    // 1 real second = 1 match minute

// 2-3-1 formation spots, as fractions of the pitch (home attacks right).
export const SPOTS_HOME = [
  { n: 1, x: 0.06, y: 0.50, gk: true }, { n: 4, x: 0.22, y: 0.28 },
  { n: 3, x: 0.22, y: 0.72 }, { n: 2, x: 0.42, y: 0.22 },
  { n: 8, x: 0.45, y: 0.50 }, { n: 7, x: 0.42, y: 0.78 },
  { n: 10, x: 0.66, y: 0.50 },
];
export const SPOTS_AWAY = SPOTS_HOME.map(s => ({ ...s, x: 1 - s.x, n: s.n }));
export const BENCH = [
  { n: 12, name: "CAU", note: "never stops wading" },
  { n: 14, name: "HAI", note: "lofted passes over the water" },
  { n: 17, name: "NHO", note: "quick, light tackle on dry sand" },
];

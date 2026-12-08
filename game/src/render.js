// TIDEWATER render: draws the same dawn world as the screenshots —
// sky, boats, crowd, striped pitch, blue tide with a white wave edge,
// kit-numbered players, and a HUD that always shows the tide, the chain
// and the score formula. Canvas 2D only, no assets, no network.
import { W, H, PITCH, TEAMS, KEEPER, HERO } from "./config.js";
import { tideAt, tideLineX, inWater } from "./world.js";

function rr(c, x, y, w, h, r) {
  c.beginPath();
  c.roundRect(x, y, w, h, r);
}
function text(c, s, x, y, size, color, align = "left", weight = "bold") {
  c.fillStyle = color;
  c.font = `${weight} ${size}px system-ui, sans-serif`;
  c.textAlign = align; c.textBaseline = "alphabetic";
  c.fillText(s, x, y);
}

export function drawSky(c) {
  const g = c.createLinearGradient(0, 142, 0, 250);
  g.addColorStop(0, "#1a204a"); g.addColorStop(0.6, "#ff7a3c");
  g.addColorStop(1, "#ffc46b");
  c.fillStyle = g; c.fillRect(196, 142, 888, 108);
  // sun
  c.fillStyle = "#ffd682";
  c.beginPath(); c.arc(980, 176, 26, 0, 7); c.fill();
  // two fishing boats
  for (const [bx, s] of [[300, 0.9], [760, 0.7]]) {
    c.fillStyle = "#34221a";
    c.beginPath();
    c.moveTo(bx - 46 * s, 192); c.lineTo(bx + 46 * s, 192);
    c.lineTo(bx + 30 * s, 206 * s + 192 - 192); c.closePath(); c.fill();
    c.fillRect(bx - 30 * s, 192, 60 * s, 12);
    c.fillStyle = "#fff4d6";
    c.beginPath(); c.moveTo(bx, 150); c.lineTo(bx, 192); c.lineTo(bx + 30 * s, 192);
    c.closePath(); c.fill();
    c.fillStyle = "#ffc23c";
    c.beginPath(); c.arc(bx, 140, 7, 0, 7); c.fill();
  }
  // crowd band: a back row of heads peeking over the front row (depth)
  const cols = ["#ffd23e", "#d63a2f", "#ffffff", "#20a096", "#ff7a3c", "#7864c8"];
  for (let i = 0; i < 46; i++) {
    const cx = 200 + i * 19 + 9 + (i % 2 ? 6 : -4);
    c.fillStyle = "#c8a582";
    c.beginPath(); c.arc(cx, 204, 5, 0, 7); c.fill();
    c.fillStyle = cols[(i + 2) % cols.length];
    rr(c, cx - 7, 208, 14, 10, 3); c.fill();
  }
  for (let i = 0; i < 46; i++) {
    const cx = 200 + i * 19 + 9;
    c.fillStyle = "#e8be96";
    c.beginPath(); c.arc(cx, 218, 7, 0, 7); c.fill();
    c.fillStyle = cols[i % cols.length];
    rr(c, cx - 9, 224, 18, 16, 4); c.fill();
  }
  // ad boards
  const boards = ["CA PHE SANG", "LUOI CA TAN PHAT", "CHO CA CUA DAI", "DEN LONG BA HAO"];
  let bx = 206;
  c.font = "bold 12px system-ui, sans-serif";
  for (const b of boards) {
    const w = c.measureText(b).width + 18;
    c.fillStyle = "#10182e"; c.fillRect(bx, 240, w, 18);
    text(c, b, bx + 9, 253, 12, "#ffc23c");
    bx += w + 6;
  }
}

export function drawPitch(c, m) {
  const { x, y, w, h } = PITCH;
  c.fillStyle = "#3f9e4d"; c.fillRect(x, y, w, h);
  for (let i = 0; i < 9; i += 2) c.fillStyle = "#379144",
    c.fillRect(x + w * i / 9, y, w / 9, h);
  // tide water (left zone) with a scalloped white wave edge
  const tx = tideLineX(m.minute);
  if (tx > x) {
    c.fillStyle = "rgba(47,127,196,0.85)";
    c.fillRect(x, y, tx - x, h);
    c.strokeStyle = "rgba(120,190,235,0.7)"; c.lineWidth = 2;
    for (let i = 0; i < 7; i++) {
      const yy = y + h * (i + 0.5) / 7;
      c.beginPath(); c.moveTo(x + 6, yy); c.lineTo(tx - 14, yy); c.stroke();
    }
    c.strokeStyle = "#fff"; c.lineWidth = 4; c.beginPath();
    for (let yy = y; yy <= y + h; yy += 12) {
      const px = tx + 8 * Math.sin(yy / 26);
      yy === y ? c.moveTo(px, yy) : c.lineTo(px, yy);
    }
    c.stroke();
  }
  // lines
  c.strokeStyle = "#fff"; c.lineWidth = 3;
  c.strokeRect(x + 4, y + 4, w - 8, h - 8);
  c.beginPath(); c.moveTo(x + w / 2, y + 4); c.lineTo(x + w / 2, y + h - 4); c.stroke();
  c.beginPath(); c.arc(x + w / 2, y + h / 2, 62, 0, 7); c.stroke();
  c.strokeRect(x, y + h / 2 - 110, 150, 220);
  c.strokeRect(x + w - 150, y + h / 2 - 110, 150, 220);
  c.strokeRect(x, y + h / 2 - 52, 62, 104);
  c.strokeRect(x + w - 62, y + h / 2 - 52, 62, 104);
  // wind arrows
  c.fillStyle = "#fff";
  for (const [ax, ay] of [[560, 312], [700, 352], [850, 312]]) {
    c.fillRect(ax, ay - 2, 46, 4);
    c.beginPath(); c.moveTo(ax + 58, ay); c.lineTo(ax + 44, ay - 7);
    c.lineTo(ax + 44, ay + 7); c.closePath(); c.fill();
  }
  text(c, "SEA WIND →", 560, 300, 13, "#fff");
  // the pass chain, drawn on the pitch when it exists (screenshot 1 draws it)
  const cp = m.chainPath || [];
  if (cp.length >= 2) {
    c.strokeStyle = "#ffc23c"; c.lineWidth = 3; c.setLineDash([8, 7]);
    c.beginPath(); c.moveTo(cp[0].x, cp[0].y);
    for (const p of cp.slice(1)) c.lineTo(p.x, p.y);
    c.stroke(); c.setLineDash([]);
    cp.forEach((p, i) => {
      c.fillStyle = "#ffc23c"; c.strokeStyle = "#10182e"; c.lineWidth = 2;
      c.beginPath(); c.arc(p.x - 26, p.y - 28, 11, 0, 7); c.fill(); c.stroke();
      text(c, String(i + 1), p.x - 26, p.y - 24, 13, "#10182e", "center");
    });
  }
}

export function drawPlayer(c, p, m) {
  const s = p.n === 10 ? 1.5 : 1.0; // the hero is drawn LARGE
  const t = p.team === "home" ? TEAMS.home : TEAMS.away;
  const shirt = p.gk ? KEEPER.shirt : t.shirt;
  const shorts = p.gk ? KEEPER.shorts : t.shorts;
  const wet = inWater(p.x, m.minute);
  // shadow + wading splash
  c.fillStyle = "rgba(0,0,0,0.35)";
  c.beginPath(); c.ellipse(p.x, p.y + 4, 16 * s, 5, 0, 0, 7); c.fill();
  if (wet) {
    c.strokeStyle = "rgba(255,255,255,0.8)"; c.lineWidth = 2;
    c.beginPath(); c.arc(p.x, p.y + 2, 12, 0.3, 2.4); c.stroke();
  }
  const u = 34 * s; // body height
  // legs
  c.strokeStyle = p.gk ? "#14213d" : t.skin; c.lineWidth = 5;
  c.beginPath(); c.moveTo(p.x - 5, p.y - 12 * s); c.lineTo(p.x - 8, p.y); c.stroke();
  c.beginPath(); c.moveTo(p.x + 5, p.y - 12 * s); c.lineTo(p.x + 9, p.y); c.stroke();
  // shirt + number
  c.fillStyle = shirt;
  rr(c, p.x - 14 * s, p.y - 40 * s, 28 * s, 28 * s, 5); c.fill();
  c.fillStyle = shorts;
  rr(c, p.x - 12 * s, p.y - 14 * s, 24 * s, 12 * s, 3); c.fill();
  // arms
  c.strokeStyle = t.skin; c.lineWidth = 4;
  c.beginPath(); c.moveTo(p.x - 13 * s, p.y - 36 * s); c.lineTo(p.x - 21 * s, p.y - 14 * s); c.stroke();
  c.beginPath(); c.moveTo(p.x + 13 * s, p.y - 36 * s); c.lineTo(p.x + 21 * s, p.y - 14 * s); c.stroke();
  // head + hair + eyes + hero headband (the figures read as people)
  c.fillStyle = t.skin;
  c.beginPath(); c.arc(p.x, p.y - 48 * s, 10 * s, 0, 7); c.fill();
  c.fillStyle = "#18100a";
  c.beginPath(); c.arc(p.x, p.y - 51 * s, 10 * s, Math.PI, 0); c.fill();
  if (p.n === 10 && p.team === "home") {
    c.fillStyle = "#ffc23c";
    c.fillRect(p.x - 10 * s, p.y - 56 * s, 20 * s, 4 * s);
  }
  c.fillStyle = "#14100c";
  c.beginPath(); c.arc(p.x - 4 * s, p.y - 48 * s, 1.6 * s, 0, 7); c.fill();
  c.beginPath(); c.arc(p.x + 4 * s, p.y - 48 * s, 1.6 * s, 0, 7); c.fill();
  text(c, String(p.n), p.x, p.y - 18 * s, Math.max(11, 15 * s),
    shirt === "#ffd23e" ? "#141414" : "#fff", "center");
  if (p.n === m.controlled && p.team === "home") {
    c.strokeStyle = "#ffc23c"; c.lineWidth = 3;
    c.beginPath(); c.arc(p.x, p.y - 24 * s, 26 * s, 0, 7); c.stroke();
  }
}

// --- HUD + overlays ---
export function drawHUD(c, m) {
  const tide = tideAt(m.minute);
  // header
  c.fillStyle = "#10182e"; c.fillRect(0, 0, W, 58);
  text(c, "TIDEWATER", 16, 42, 32, "#ffc23c");
  text(c, "THE TIDE FLOODS THE PITCH — THE BALL SKIDS WHERE THE WATER RUNS",
    640, 34, 17, "#fff", "center");
  text(c, `TIDE IN · ${String(m.minute).padStart(2, "0")}:00`, 1080, 26, 16, "#78beeb");
  text(c, "SEA WIND 14 KM/H →", 1080, 46, 13, "#b4c4dc");
  // scoreboard
  c.fillStyle = "#0a0e1e"; c.fillRect(0, 58, W, 50);
  c.fillStyle = "#182448"; c.strokeStyle = "#ffc23c"; c.lineWidth = 2;
  rr(c, 340, 64, 620, 38, 4); c.fill(); c.stroke();
  text(c, "CUA DAI", 358, 92, 24, "#ffd23e");
  text(c, `${m.score[0]}  -  ${m.score[1]}`, 640, 92, 28, "#fff", "center");
  text(c, "AN BANG", 786, 92, 24, "#ff786e");
  text(c, `${m.minute}' · ${m.minute < 45 ? "1ST" : "2ND"} HALF · FINAL`, 978, 92, 13, "#bec8dc");
  // move chips (centred on their measured total width)
  const chips = ["▶ YOU ATTACK", "1 LOFT", "2 ONE-TWO", "3 1-2 BACK", "4 WITH-TIDE"];
  c.font = "bold 14px system-ui, sans-serif";
  const widths = chips.map(ch => c.measureText(ch).width + 30);
  let x = (W - (widths.reduce((a, b) => a + b, 0) + 8 * (chips.length - 1))) / 2;
  for (let i = 0; i < chips.length; i++) {
    const ch = chips[i], w = widths[i];
    c.fillStyle = ch.startsWith("4") ? "#20a096" : "#182448";
    rr(c, x, 114, w, 22, 7); c.fill();
    c.strokeStyle = "#ffc23c"; c.lineWidth = 1; rr(c, x, 114, w, 22, 7); c.stroke();
    text(c, ch, x + 15, 130, 14, "#fff");
    x += w + 8;
  }
  text(c, `${m.chain} TIDE-BEATS`, x + 4, 130, 14, "#ffc23c");
  // left panel: TIDE & LEGS
  c.fillStyle = "#10182e"; c.fillRect(0, 142, 196, 558);
  text(c, "TIDE & LEGS", 14, 172, 19, "#ff7a3c");
  text(c, `TIDE IN: ${tide.label}`, 14, 200, 15, "#78beeb");
  text(c, "WATER 0.4 M · RISING", 14, 222, 14, "#fff4d6");
  text(c, "BALL SKID +42%", 14, 244, 15, "#ffc23c");
  text(c, "LEGS IN WATER −30%", 14, 266, 14, "#ff968c");
  const hero = m.players.find(p => p.team === "home" && p.n === 10);
  text(c, "SEA LEGS · 2-3-1", 14, 292, 16, "#fff4d6");
  let yy = 316;
  for (const p of m.players.filter(p => p.team === "home")) {
    const col = p.legs > 60 ? "#5adc78" : p.legs > 45 ? "#ffaa3c" : "#d63a2f";
    text(c, String(p.n), 14, yy, 14, "#ffc23c");
    text(c, ["LUAN", "SONG", "DA", "BIEN", "SANG", "KHOI", "BAO"][p.n === 1 ? 0 : p.n === 2 ? 1 : p.n === 3 ? 2 : p.n === 4 ? 3 : p.n === 8 ? 4 : p.n === 7 ? 5 : 6],
      34, yy, 14, "#fff4d6");
    c.fillStyle = "#282e46"; c.fillRect(104, yy - 10, 78, 8);
    c.fillStyle = col; c.fillRect(104, yy - 10, 78 * p.legs / 100, 8);
    yy += 24;
  }
  text(c, "SUBS 0/3 · B", 14, yy + 6, 14, "#aab4c8");
  // right panel: PLAYER CARD
  c.fillStyle = "#10182e"; c.fillRect(1084, 142, 196, 558);
  c.fillStyle = "#ffc23c"; c.fillRect(1096, 152, 172, 26);
  text(c, "PLAYER CARD", 1106, 172, 16, "#10182e");
  c.fillStyle = "#ffd23e"; c.fillRect(1096, 186, 60, 66);
  text(c, "10", 1126, 236, 40, "#10182e", "center");
  text(c, "BAO", 1164, 212, 20, "#fff");
  text(c, "'BUOM'", 1164, 236, 16, "#ffc23c");
  text(c, "the Sail · wades fast", 1096, 276, 13, "#fff4d6");
  text(c, "STRIKER", 1096, 298, 14, "#aab4c8");
  text(c, `SEA LEGS ${Math.round(hero.legs)}%`, 1096, 322, 16, "#ffaa3c");
  text(c, "SPRINT · LEGS BURN", 1096, 344, 13, "#ff968c");
  text(c, "SHOT +42%", 1096, 368, 20, "#6ee68a");
  text(c, "THE CUP", 1096, 406, 17, "#8cc8ff");
  ["8 FISHING CLUBS", "80 PLAYERS", "3 FORMATIONS", "3 TIDE LEVELS",
   "4 PASS KINDS", "BENCH OF 3", "LANTERNS AT DAWN"].forEach((t, i) =>
    text(c, t, 1096, 430 + i * 22, 14, "#fff4d6"));
  // bottom strip: the formula, live
  c.fillStyle = "#0a0e1e"; c.fillRect(0, 700, W, 60);
  text(c, `${Math.max(1, m.chain)}-PASS CURRENT  ·  ${m.chain} TIDE-BEATS  ·  SHOT +42%  ·  SKID 1.42×`,
    640, 724, 22, "#ffc23c", "center");
  const pts = Math.round(100 * Math.max(1, Math.min(4, m.chain || 1)) * 1.42);
  const liveLine = m.chain >= 4
    ? "Bao rides the tide — 100 × 4 × 1.42 = 568 PTS if it goes in!"
    : `Next goal with this chain: 100 × ${Math.max(1, m.chain)} × 1.42 = ${pts} PTS`;
  text(c, m.banner || liveLine, 640, 750, 15, "#fff4d6", "center");
  if (m.bannerT > 0) {
    c.fillStyle = "rgba(16,24,46,0.9)";
    rr(c, 340, 660, 600, 30, 8); c.fill();
    text(c, m.banner, 640, 681, 16, "#ffc23c", "center");
  }
}

export function drawTideTable(c, m) {
  c.fillStyle = "rgba(10,12,20,0.92)"; c.fillRect(0, 0, W, H);
  text(c, "TIDE TABLE", 60, 120, 44, "#ffc23c");
  text(c, "THE TIDE IS THE TACTICS — READ THE WATER, THEN PLAY IT", 60, 156, 18, "#fff4d6");
  const rows = [
    ["LOW", "1 ZONE WET", "−16% LEGS", "#5adc78"],
    ["MID", "2 ZONES WET", "−28% LEGS", "#ffaa3c"],
    ["HIGH", "3 ZONES WET", "−44% LEGS", "#d63a2f"],
  ];
  let x = 60;
  for (const [n, dsc, cost, col] of rows) {
    c.fillStyle = "#182448"; rr(c, x, 200, 360, 220, 12); c.fill();
    c.strokeStyle = col; c.lineWidth = 3; rr(c, x, 200, 360, 220, 12); c.stroke();
    text(c, n, x + 180, 260, 34, "#fff", "center");
    text(c, dsc, x + 180, 300, 16, "#fff4d6", "center");
    text(c, cost, x + 180, 340, 22, col, "center");
    x += 400;
  }
  text(c, "Press 1 / 2 / 3 to change the tide press. More pressers, more legs burned.",
    60, 480, 18, "#fff4d6");
  text(c, "T — close this table · P — pause", 60, 520, 18, "#aab4c8");
}

export function drawFullTime(c, m) {
  c.fillStyle = "rgba(10,12,20,0.94)"; c.fillRect(0, 0, W, H);
  text(c, `FULL TIME · CUA DAI ${m.score[0]}-${m.score[1]} AN BANG`, 60, 120, 40, "#ffc23c");
  text(c, "THE TIDE TURNED AT 80' — BAO'S HAT-TRICK WINS THE CUP", 60, 156, 18, "#fff4d6");
  text(c, `POINTS ${m.pts}  ·  PASSES ${m.stats.passes}  ·  SHOTS ${m.stats.shots}  ·  TIDE-BEATS ${m.stats.tideBeats}`,
    60, 220, 20, "#fff");
  text(c, "GOALS  " + m.goals.map(g => `${g.m}' ${g.who}`).join(" · "), 60, 260, 18, "#fff4d6");
  text(c, "MAN OF THE MATCH — 10 BAO 'BUOM': 3 GOALS · 17 PASSES · 6 TIDE-BEATS · 1.3 KM WADED",
    60, 300, 18, "#ffc23c");
  text(c, "CHAMPIONS OF THE TIDEWATER CUP!  ·  ENTER — PLAY AGAIN", 60, 380, 26, "#ffc23c");
}

export function draw(c, m) {
  c.clearRect(0, 0, W, H);
  c.fillStyle = "#10182e"; c.fillRect(0, 0, W, H);
  drawSky(c);
  drawPitch(c, m);
  for (const p of m.players) drawPlayer(c, p, m);
  // ball
  const b = m.ball;
  c.fillStyle = "#fff"; c.strokeStyle = "#141414"; c.lineWidth = 2;
  c.beginPath(); c.arc(b.x, b.y, 11, 0, 7); c.fill(); c.stroke();
  c.fillStyle = "#141414";
  c.beginPath(); c.moveTo(b.x - 4, b.y - 5); c.lineTo(b.x + 4, b.y - 5);
  c.lineTo(b.x, b.y + 2); c.closePath(); c.fill();
  drawHUD(c, m);
  if (m.showTable) drawTideTable(c, m);
  if (m.over) drawFullTime(c, m);
}

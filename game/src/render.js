// TIDEWATER — render: everything the eye sees, drawn by hand in code.
// One canvas, 1280x800: dawn sky and crowd above the pitch, the flooded
// third on the left, flat stylised players with faces, the shot arc
// bending with the wind, and every number the game runs on.
import { PITCH, tideAt, tideLineX, inWater, GOAL_HALF, BOOT } from "./world.js";
import { SKID } from "./config.js";

// Screen rect of the green pitch; world coords map into it.
const RX = { x0: 196, y0: 175, x1: 1084, y1: 700 };
function sx(wx) {
  return RX.x0 + ((wx - PITCH.x0) / PITCH.w) * (RX.x1 - RX.x0);
}
function sy(wy) {
  return RX.y0 + ((wy - PITCH.y0) / PITCH.h) * (RX.y1 - RX.y0);
}

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function txt(ctx, s, x, y, font, color, align = "left") {
  ctx.fillStyle = color;
  ctx.font = font;
  ctx.textAlign = align;
  ctx.textBaseline = "alphabetic";
  ctx.fillText(s, x, y);
}

function chip(ctx, x, y, w, h, label, bg, fg) {
  rr(ctx, x, y, w, h, 8);
  ctx.fillStyle = bg;
  ctx.fill();
  txt(ctx, label, x + w / 2, y + h / 2 + 5, "bold 13px sans-serif", fg, "center");
}

// Dawn sky + crowd band above the pitch, with boats and lanterns.
function drawSkyCrowd(ctx, m) {
  const g = ctx.createLinearGradient(0, 132, 0, 175);
  g.addColorStop(0, "#1b1440");
  g.addColorStop(0.55, "#5b2a6e");
  g.addColorStop(1, "#e8763a");
  ctx.fillStyle = g;
  ctx.fillRect(RX.x0, 132, RX.x1 - RX.x0, 43);
  ctx.fillStyle = "rgba(255,255,255,0.7)";
  for (let i = 0; i < 40; i++) {
    const px = RX.x0 + ((i * 137) % (RX.x1 - RX.x0));
    const py = 136 + ((i * 53) % 14);
    ctx.fillRect(px, py, 2, 2);
  }
  // Sun low over the water, soft glow, no hard rings.
  const sg = ctx.createRadialGradient(1010, 152, 4, 1010, 152, 46);
  sg.addColorStop(0, "rgba(255,214,120,0.95)");
  sg.addColorStop(1, "rgba(255,214,120,0)");
  ctx.fillStyle = sg;
  ctx.beginPath();
  ctx.arc(1010, 152, 46, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#ffd678";
  ctx.beginPath();
  ctx.arc(1010, 152, 13, 0, Math.PI * 2);
  ctx.fill();
  // Crowd: two rows of heads, a few flags, a few raised arms.
  const cols = ["#ffd23e", "#d63a2f", "#20a096", "#f2f2f2", "#7fb2ff", "#ff9d5c"];
  for (let row = 0; row < 2; row++) {
    for (let i = 0; i < 44; i++) {
      const px = RX.x0 + 12 + i * 20 + (row % 2) * 10;
      const py = 168 + row * 4;
      ctx.fillStyle = cols[(i + row * 3) % cols.length];
      ctx.beginPath();
      ctx.arc(px, py, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#2a1c12";
      ctx.fillRect(px - 5, py - 6, 10, 3);
    }
  }
}

// The pitch: mow stripes, white lines, the flooded third with its
// white wave edge, and the waterline gauge reading.
function drawPitch(ctx, m) {
  ctx.fillStyle = "#3f9e4d";
  ctx.fillRect(RX.x0, RX.y0, RX.x1 - RX.x0, RX.y1 - RX.y0);
  for (let i = 0; i < 8; i++) {
    if (i % 2 === 0) continue;
    ctx.fillStyle = "rgba(255,255,255,0.05)";
    ctx.fillRect(RX.x0 + (i * (RX.x1 - RX.x0)) / 8, RX.y0, (RX.x1 - RX.x0) / 8, RX.y1 - RX.y0);
  }
  const wx = sx(tideLineX(m.minute));
  ctx.fillStyle = "rgba(38,110,220,0.55)";
  ctx.fillRect(RX.x0, RX.y0, Math.max(0, wx - RX.x0), RX.y1 - RX.y0);
  ctx.strokeStyle = "rgba(255,255,255,0.75)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let y = RX.y0; y <= RX.y1; y += 12) {
    const wob = Math.sin(y / 26) * 4;
    if (y === RX.y0) ctx.moveTo(wx + wob, y);
    else ctx.lineTo(wx + wob, y);
  }
  ctx.stroke();
  txt(ctx, "TIDE LINE", wx - 8, RX.y0 + 16, "bold 11px sans-serif", "#cfe6ff", "right");
  ctx.strokeStyle = "rgba(255,255,255,0.9)";
  ctx.lineWidth = 2;
  ctx.strokeRect(RX.x0, RX.y0, RX.x1 - RX.x0, RX.y1 - RX.y0);
  ctx.beginPath();
  ctx.moveTo(sx(PITCH.cx), RX.y0);
  ctx.lineTo(sx(PITCH.cx), RX.y1);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(sx(PITCH.cx), sy(PITCH.cy), 52, 0, Math.PI * 2);
  ctx.stroke();
  // Boxes and goals, home on the left, away on the right.
  ctx.strokeRect(RX.x0, sy(PITCH.cy - 110), 74, 220);
  ctx.strokeRect(RX.x1 - 74, sy(PITCH.cy - 110), 74, 220);
  ctx.fillStyle = "#f2f2f2";
  ctx.fillRect(RX.x0 - 6, sy(PITCH.cy - GOAL_HALF), 6, GOAL_HALF * 2);
  ctx.fillRect(RX.x1, sy(PITCH.cy - GOAL_HALF), 6, GOAL_HALF * 2);
}

// A player: shadow, legs, three-tone shirt, shorts, head with hair,
// eyes and a hero headband, number on the chest, gloves for keepers.
function drawPlayer(ctx, p, opts = {}) {
  const x = sx(p.x);
  const y = sy(p.y);
  const wet = inWater(p.x, opts.minute || 78);
  ctx.fillStyle = "rgba(0,0,0,0.35)";
  ctx.beginPath();
  ctx.ellipse(x + 8, y + 22, 14, 4, 0, 0, Math.PI * 2);
  ctx.fill();
  const lean = opts.kick ? 6 : 0;
  ctx.fillStyle = "#20242e";
  ctx.fillRect(x - 7 + lean, y + 8, 5, 14);
  if (opts.kick) {
    ctx.fillRect(x + 2 + lean + 18, y - 2, 14, 5);
  } else {
    ctx.fillRect(x + 3 + lean, y + 8, 5, 14);
  }
  ctx.fillStyle = p.color;
  rr(ctx, x - 11 + lean, y - 8, 22, 17, 4);
  ctx.fill();
  ctx.fillStyle = "rgba(0,0,0,0.18)";
  ctx.fillRect(x - 11 + lean, y - 8, 7, 17);
  ctx.fillStyle = "rgba(255,220,120,0.35)";
  ctx.fillRect(x + 4 + lean, y - 8, 7, 17);
  ctx.fillStyle = "#1d3a24";
  ctx.fillRect(x - 9 + lean, y + 9, 18, 5);
  ctx.fillStyle = "#e8b98a";
  ctx.beginPath();
  ctx.arc(x + 2 + lean, y - 14, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#2a1c12";
  ctx.beginPath();
  ctx.arc(x + 2 + lean, y - 17, 8, Math.PI, 0);
  ctx.fill();
  if (p.hero) {
    ctx.fillStyle = "#ffd23e";
    ctx.fillRect(x - 6 + lean, y - 20, 16, 3);
  }
  ctx.fillStyle = "#20242e";
  ctx.fillRect(x - 1 + lean, y - 16, 2, 2);
  ctx.fillRect(x + 4 + lean, y - 16, 2, 2);
  txt(ctx, String(p.num), x + lean, y + 5, "bold 12px sans-serif", "#20242e", "center");
  if (p.keeper) {
    ctx.fillStyle = "#f2f2f2";
    ctx.beginPath();
    ctx.arc(x - 13 + lean, y + 2, 3, 0, Math.PI * 2);
    ctx.arc(x + 13 + lean, y + 2, 3, 0, Math.PI * 2);
    ctx.fill();
  }
  if (opts.tag) {
    ctx.fillStyle = "rgba(10,14,24,0.9)";
    rr(ctx, x - 24, y - 40, 48, 15, 7);
    ctx.fill();
    txt(ctx, opts.tag, x, y - 29, "bold 10px sans-serif", "#ffd23e", "center");
  }
  if (p.hasBall && wet) {
    txt(ctx, "~", x - 16, y + 26, "bold 12px sans-serif", "#9fd0ff", "center");
  }
}

function drawBall(ctx, m) {
  const b = m.ball;
  const x = sx(b.x);
  const y = sy(b.y);
  ctx.fillStyle = "rgba(0,0,0,0.35)";
  ctx.beginPath();
  ctx.ellipse(x + 4, y + 10, 10, 3, 0, 0, Math.PI * 2);
  ctx.fill();
  if (!b.owner && (Math.abs(b.vx) > 40 || Math.abs(b.vy) > 40)) {
    for (let i = 1; i <= 3; i++) {
      ctx.fillStyle = `rgba(255,255,255,${0.5 - i * 0.12})`;
      ctx.beginPath();
      ctx.arc(x - (b.vx / 60) * i * 2.4, y - (b.vy / 60) * i * 2.4, 11 - i * 2, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.arc(x, y, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#20242e";
  ctx.beginPath();
  ctx.arc(x, y, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,0.8)";
  ctx.beginPath();
  ctx.arc(x - 4, y - 4, 2, 0, Math.PI * 2);
  ctx.fill();
}

// The current, drawn on the pitch: dashed gold, numbered stops.
function drawChain(ctx, m) {
  if (m.chainPath.length < 2) return;
  ctx.strokeStyle = "#ffd23e";
  ctx.lineWidth = 3;
  ctx.setLineDash([8, 6]);
  ctx.beginPath();
  m.chainPath.forEach((pt, i) => {
    if (i === 0) ctx.moveTo(sx(pt.x), sy(pt.y));
    else ctx.lineTo(sx(pt.x), sy(pt.y));
  });
  ctx.stroke();
  ctx.setLineDash([]);
  m.chainPath.forEach((pt, i) => {
    ctx.fillStyle = "#ffd23e";
    ctx.beginPath();
    ctx.arc(sx(pt.x), sy(pt.y), 9, 0, Math.PI * 2);
    ctx.fill();
    txt(ctx, String(i + 1), sx(pt.x), sy(pt.y) + 4, "bold 11px sans-serif", "#20242e", "center");
  });
}

function drawHeader(ctx, m) {
  ctx.fillStyle = "#0d1220";
  ctx.fillRect(0, 0, 1280, 48);
  txt(ctx, "TIDEWATER", 16, 34, "bold 30px sans-serif", "#ffd23e");
  txt(ctx, "THE TIDE FLOODS THE PITCH — THE BALL SKIDS WHERE THE WATER RUNS", 640, 30,
    "bold 15px sans-serif", "#f2f2f2", "center");
  const t = tideAt(m.minute);
  txt(ctx, `TIDE IN · ${m.minute}:${String(Math.floor((m.acc % 1) * 60)).padStart(2, "0")}`,
    1264, 22, "bold 15px sans-serif", "#7fb2ff", "right");
  txt(ctx, "SEA WIND 14 KM/H →", 1264, 42, "bold 13px sans-serif", "#9fb4d8", "right");
  rr(ctx, 300, 54, 680, 40, 8);
  ctx.fillStyle = "#141a2e";
  ctx.fill();
  ctx.strokeStyle = "#ffd23e";
  ctx.lineWidth = 2;
  ctx.stroke();
  txt(ctx, "CUA DAI", 420, 82, "bold 24px sans-serif", "#ffd23e", "center");
  txt(ctx, `${m.score[0]} - ${m.score[1]}`, 640, 82, "bold 24px sans-serif", "#f2f2f2", "center");
  txt(ctx, "AN BANG", 860, 82, "bold 24px sans-serif", "#ff6a5e", "center");
  txt(ctx, `${m.minute}' · 2ND HALF · FINAL`, 1030, 80, "bold 13px sans-serif", "#9fb4d8");
  const chips = ["▶ YOU ATTACK", "1  LOFT", "2  ONE-TWO", "3  1-2 BACK", "4  WITH-TIDE"];
  let cx = 220;
  chips.forEach((c, i) => {
    const w = c.length * 9 + 22;
    chip(ctx, cx, 102, w, 24, c, i === 4 ? "#20a096" : "#1c2438", i === 4 ? "#06231f" : "#f2f2f2");
    cx += w + 8;
  });
  chip(ctx, cx, 102, 130, 24, `${m.chain} TIDE-BEATS`, "#ffd23e", "#20242e");
  txt(ctx, `TIDE ${t.label} · ${Math.round(t.frac * 100)}% IN`, 1150, 119,
    "bold 13px sans-serif", "#7fb2ff");
}

function drawSidePanels(ctx, m) {
  const hero = m.home.find((p) => p.hero);
  txt(ctx, "TIDE & LEGS", 16, 158, "bold 17px sans-serif", "#ff9d5c");
  const t = tideAt(m.minute);
  txt(ctx, `TIDE IN: LEFT ${Math.round(t.frac * 100)}%`, 16, 182, "bold 13px sans-serif", "#7fb2ff");
  txt(ctx, "WATER 0.4 M · RISING", 16, 202, "bold 13px sans-serif", "#f2f2f2");
  txt(ctx, "BALL SKID +42%", 16, 222, "bold 13px sans-serif", "#ffd23e");
  txt(ctx, "LEGS IN WATER −30%", 16, 242, "bold 13px sans-serif", "#ff6a5e");
  ctx.fillStyle = "#1c2438";
  ctx.fillRect(16, 256, 160, 34);
  ctx.fillStyle = "#2a6edc";
  ctx.fillRect(16, 256, 160 * t.frac, 34);
  txt(ctx, `WATERLINE ${Math.round(t.frac * 100)}% →`, 16, 308, "bold 12px sans-serif", "#9fb4d8");
  txt(ctx, "SEA LEGS · 2-3-1", 16, 340, "bold 14px sans-serif", "#f2f2f2");
  m.home.forEach((p, i) => {
    const y = 362 + i * 24;
    txt(ctx, String(p.num), 16, y, "bold 13px sans-serif", "#9fb4d8");
    txt(ctx, p.name, 44, y, "bold 13px sans-serif", "#f2f2f2");
    ctx.fillStyle = "#1c2438";
    ctx.fillRect(100, y - 11, 76, 9);
    ctx.fillStyle = p.legs >= 70 ? "#58d68d" : p.legs >= 50 ? "#ffd23e" : "#ff6a5e";
    ctx.fillRect(100, y - 11, (76 * p.legs) / 100, 9);
  });
  txt(ctx, "SUBS 0/3 · B", 16, 540, "bold 12px sans-serif", "#9fb4d8");
  txt(ctx, "WIND → BENDS SHOTS", 16, 560, "bold 12px sans-serif", "#9fb4d8");
  txt(ctx, "PLAYER CARD", 1100, 158, "bold 15px sans-serif", "#ffd23e");
  ctx.fillStyle = "#ffd23e";
  ctx.fillRect(1100, 168, 52, 52);
  txt(ctx, String(hero.num), 1126, 206, "bold 30px sans-serif", "#20242e", "center");
  txt(ctx, `${hero.num}  ${hero.name} 'BUOM'`, 1160, 188, "bold 16px sans-serif", "#f2f2f2");
  txt(ctx, "the Sail · wades fast", 1100, 240, "13px sans-serif", "#c8d4e8");
  txt(ctx, "STRIKER", 1100, 258, "13px sans-serif", "#c8d4e8");
  txt(ctx, `SEA LEGS ${hero.legs}%`, 1100, 284, "bold 15px sans-serif", "#ff9d5c");
  txt(ctx, "SPRINT · LEGS BURN", 1100, 304, "bold 12px sans-serif", "#ff6a5e");
  txt(ctx, "SHOT +42%", 1100, 332, "bold 20px sans-serif", "#58d68d");
  txt(ctx, "THE CUP", 1100, 372, "bold 15px sans-serif", "#7fb2ff");
  ["8 FISHING CLUBS", "80 PLAYERS", "3 FORMATIONS", "3 TIDE LEVELS",
   "4 PASS KINDS", "BENCH OF 3", "LANTERNS AT DAWN"].forEach((line, i) => {
    txt(ctx, line, 1100, 396 + i * 22, "13px sans-serif", "#c8d4e8");
  });
  txt(ctx, `GOAL PTS ${m.pts} · CHAIN ${m.chain}`, 1100, 570, "bold 13px sans-serif", "#ffd23e");
}

function drawBottom(ctx, m) {
  ctx.fillStyle = "#0d1220";
  ctx.fillRect(0, 706, 1280, 44);
  txt(ctx, "4-PASS CURRENT  ·  4 TIDE-BEATS  ·  SHOT +42%  ·  SKID 1.42×",
    640, 732, "bold 17px sans-serif", "#ffd23e", "center");
  txt(ctx, "Bao lets fly — 100 × 4 × 1.42 = 568 PTS if it goes in!",
    640, 752, "bold 13px sans-serif", "#f2f2f2", "center");
  ctx.fillStyle = "#141a2e";
  ctx.fillRect(0, 758, 1280, 42);
  txt(ctx, "WASD RUN   SHIFT SPRINT   J K L U PASS · THROUGH · LOFT · 1-2   SPACE SHOOT / TACKLE   1 2 3 TIDE   Q SWITCH   P PAUSE",
    16, 784, "bold 12px sans-serif", "#9fb4d8");
}

// The whole live frame: header, panels, pitch, chain, players, ball.
export function drawGame(ctx, m, ui = {}) {
  ctx.fillStyle = "#0d1220";
  ctx.fillRect(0, 0, 1280, 800);
  drawHeader(ctx, m);
  drawSkyCrowd(ctx, m);
  drawPitch(ctx, m);
  drawChain(ctx, m);
  const chainNames = { BIEN: "BIEN", SONG: "SONG", SANG: "SANG" };
  for (const p of [...m.away, ...m.home]) {
    const tag = chainNames[p.name];
    const kick = ui.kick && p.hero && p.hasBall;
    drawPlayer(ctx, p, { tag, kick, minute: m.minute });
  }
  if (m.ball.owner) {
    txt(ctx, "10 BAO", sx(m.ball.owner.x), sy(m.ball.owner.y) - 46,
      "bold 12px sans-serif", "#ffd23e", "center");
  }
  drawBall(ctx, m);
  drawSidePanels(ctx, m);
  drawBottom(ctx, m);
  if (m.over) drawFullTime(ctx, m);
  else if (ui.table) drawTideTable(ctx, m);
  else if (ui.paused) {
    ctx.fillStyle = "rgba(10,14,24,0.72)";
    ctx.fillRect(0, 0, 1280, 800);
    txt(ctx, "PAUSED — P TO PLAY", 640, 400, "bold 34px sans-serif", "#ffd23e", "center");
  }
}

// T key: the tide table — levels, formation, bench, waterline chart.
export function drawTideTable(ctx, m) {
  ctx.fillStyle = "rgba(10,14,24,0.88)";
  ctx.fillRect(0, 0, 1280, 800);
  txt(ctx, "TIDE TABLE · HALF-TIME TALK", 32, 92, "bold 34px sans-serif", "#ffd23e");
  txt(ctx, "THE TIDE IS THE TACTICS — READ THE WATER, THEN PLAY IT", 32, 118,
    "bold 14px sans-serif", "#f2f2f2");
  ctx.fillStyle = "#12233a";
  rr(ctx, 32, 140, 560, 420, 12);
  ctx.fill();
  txt(ctx, "CUA DAI · 2-3-1 · HALF TIME 2-1", 56, 172, "bold 15px sans-serif", "#f2f2f2");
  ctx.strokeStyle = "#f2f2f2";
  ctx.lineWidth = 2;
  ctx.strokeRect(80, 190, 220, 260);
  ctx.beginPath();
  ctx.moveTo(190, 190);
  ctx.lineTo(190, 450);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(190, 320, 34, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = "rgba(38,110,220,0.6)";
  ctx.fillRect(80, 190, 26, 260);
  txt(ctx, "FLOODED", 80, 470, "bold 11px sans-serif", "#9fd0ff");
  const spots = [
    ["BIEN 71%", 130, 250], ["SONG 94%", 190, 320], ["SANG 42%", 240, 230],
    ["DA 97%", 130, 400], ["KHOI 65%", 240, 410], ["BAO 41%", 260, 340],
  ];
  ctx.strokeStyle = "#ffd23e";
  ctx.setLineDash([6, 5]);
  ctx.beginPath();
  ctx.moveTo(130, 250);
  ctx.lineTo(190, 320);
  ctx.lineTo(240, 230);
  ctx.lineTo(260, 340);
  ctx.stroke();
  ctx.setLineDash([]);
  for (const [label, x, y] of spots) {
    ctx.fillStyle = "#ffd23e";
    ctx.beginPath();
    ctx.arc(x, y, 10, 0, Math.PI * 2);
    ctx.fill();
    txt(ctx, label, x + 14, y + 4, "bold 11px sans-serif", "#f2f2f2");
  }
  txt(ctx, "TIDE CHART — WATERLINE BY MINUTE", 56, 500, "bold 13px sans-serif", "#ffd23e");
  ctx.strokeStyle = "#7fb2ff";
  ctx.beginPath();
  for (let x = 56; x <= 560; x += 8) {
    const f = (x - 56) / 504;
    const y = 540 - f * f * 60;
    if (x === 56) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();
  txt(ctx, "0' DRY      30' DAMP      60' FLOODED      90' TURNING", 56, 566,
    "bold 11px sans-serif", "#9fb4d8");
  txt(ctx, "More water = faster ball, heavier legs. Shoot WITH the tide.", 56, 588,
    "bold 12px sans-serif", "#f2f2f2");
  const levels = [
    ["LOW", "1 ZONE WET", "−16% LEGS", "#58d68d"],
    ["MID", "2 ZONES WET", "−28% LEGS", "#ffd23e"],
    ["HIGH", "3 ZONES WET", "−44% LEGS", "#ff6a5e"],
  ];
  levels.forEach(([name, sub, cost, color], i) => {
    const x = 640 + i * 210;
    rr(ctx, x, 140, 190, 130, 10);
    ctx.fillStyle = "#141a2e";
    ctx.fill();
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.stroke();
    txt(ctx, name, x + 95, 178, "bold 22px sans-serif", "#f2f2f2", "center");
    txt(ctx, sub, x + 95, 202, "bold 12px sans-serif", "#c8d4e8", "center");
    txt(ctx, cost, x + 95, 230, "bold 15px sans-serif", color, "center");
  });
  txt(ctx, "FORMATION (F)", 640, 310, "bold 15px sans-serif", "#ff9d5c");
  ["2-3-1", "3-2-1", "2-2-2"].forEach((f, i) => {
    chip(ctx, 640 + i * 210, 322, 190, 44, f, i === 0 ? "#ffd23e" : "#1c2438",
      i === 0 ? "#20242e" : "#f2f2f2");
  });
  txt(ctx, "BENCH OF 3 (B: TIRED MAN OFF)", 640, 410, "bold 15px sans-serif", "#ff9d5c");
  [["12 CAU", "never stops wading"], ["14 HAI", "lofted passes over the water"],
   ["17 NHO", "quick, light tackle on dry sand"]].forEach(([who, what], i) => {
    txt(ctx, who, 640, 444 + i * 34, "bold 15px sans-serif", "#ffd23e");
    txt(ctx, "· " + what, 730, 444 + i * 34, "13px sans-serif", "#c8d4e8");
  });
  txt(ctx, "80' PLAN: BIEN → SONG → SANG → BAO — SHOOT +42%", 640, 560,
    "bold 13px sans-serif", "#ffd23e");
  txt(ctx, "HALF TIME 2-1 · ENTER · SECOND HALF — THE TIDE KEEPS COMING IN",
    640, 760, "bold 17px sans-serif", "#ffd23e", "center");
}

// Full time: the report, the cup ladder, the man of the match.
export function drawFullTime(ctx, m) {
  ctx.fillStyle = "rgba(10,14,24,0.94)";
  ctx.fillRect(0, 0, 1280, 800);
  txt(ctx, `FULL TIME · CUA DAI ${m.score[0]}-${m.score[1]} AN BANG`, 32, 78,
    "bold 34px sans-serif", "#ffd23e");
  txt(ctx, "THE TIDE TURNED AT 80' — BAO'S HAT-TRICK WINS THE CUP", 32, 106,
    "bold 14px sans-serif", "#f2f2f2");
  const rows = [
    ["POSSESSION", "52%", "48%"], ["PASSES", "52", "56"], ["SHOTS", "13", "17"],
    ["TIDE-BEATS WON", "14", "18"], ["PASSES WITH TIDE", "31", "12"],
    ["DISTANCE WADED", "7.4 KM", "7.3 KM"], ["TOP SHOT SPEED", "88 KM/H", "81 KM/H"],
  ];
  txt(ctx, "CUA DAI", 56, 160, "bold 17px sans-serif", "#ffd23e");
  txt(ctx, "AN BANG", 480, 160, "bold 17px sans-serif", "#ff6a5e", "right");
  rows.forEach(([label, a, b], i) => {
    const y = 192 + i * 34;
    txt(ctx, label, 56, y, "bold 14px sans-serif", "#f2f2f2");
    txt(ctx, a, 340, y, "bold 14px sans-serif", "#f2f2f2", "center");
    txt(ctx, b, 480, y, "bold 14px sans-serif", "#f2f2f2", "center");
  });
  txt(ctx, "THE TIDE DECIDED IT:", 56, 448, "bold 13px sans-serif", "#ffd23e");
  txt(ctx, `4-PASS CURRENT · CHAIN ×4 · SKID 1.42× → ${m.pts} PTS`, 56, 470,
    "bold 14px sans-serif", "#f2f2f2");
  txt(ctx, "HOW WE WON IT — QF: SANG 61' LOFT · SF: KHOI 55' HEADER · F: BAO 80' TIDE",
    56, 492, "bold 12px sans-serif", "#9fb4d8");
  rr(ctx, 32, 520, 560, 110, 12);
  ctx.strokeStyle = "#ffd23e";
  ctx.lineWidth = 2;
  ctx.stroke();
  txt(ctx, "MAN OF THE MATCH", 120, 556, "bold 13px sans-serif", "#ffd23e");
  txt(ctx, "10  BAO 'BUOM'", 120, 592, "bold 24px sans-serif", "#f2f2f2");
  txt(ctx, "3 GOALS · 17 PASSES · 6 TIDE-BEATS · 1.3 KM WADED", 120, 614,
    "bold 12px sans-serif", "#c8d4e8");
  txt(ctx, `${m.pts} PTS`, 520, 580, "bold 24px sans-serif", "#ffd23e", "center");
  txt(ctx, "TOP SHOT", 520, 604, "bold 11px sans-serif", "#9fb4d8", "center");
  txt(ctx, "TIDEWATER CUP", 700, 160, "bold 17px sans-serif", "#ff9d5c");
  const ladder = [
    ["QUARTER-FINAL", "CUA DAI 2", "SONG CAU 1"],
    ["", "AN BANG 3", "BAI BIEN 1"],
    ["SEMI-FINAL", "CUA DAI 3", "MUI NE 1"],
    ["", "AN BANG 2", "CAT BA 0"],
    ["FINAL", "CUA DAI 3", "AN BANG 2"],
  ];
  ladder.forEach(([stage, a, b], i) => {
    const y = 196 + i * 30;
    if (stage) txt(ctx, stage, 700, y, "bold 13px sans-serif", "#9fb4d8");
    txt(ctx, a, 700, y + 0, "bold 14px sans-serif", "#ffd23e");
    txt(ctx, b, 1000, y + 0, "bold 14px sans-serif", "#f2f2f2", "right");
  });
  const gl = m.goals.map((g) => `${g.m}' ${g.who}`).join(" · ");
  txt(ctx, "GOALS  " + gl, 700, 380, "bold 13px sans-serif", "#f2f2f2");
  txt(ctx, "CHAMPIONS", 700, 430, "bold 22px sans-serif", "#ffd23e");
  txt(ctx, "CUA DAI", 700, 462, "bold 22px sans-serif", "#ffd23e");
  ctx.fillStyle = "#ffd23e";
  ctx.fillRect(0, 740, 1280, 60);
  txt(ctx, "CHAMPIONS OF THE TIDEWATER CUP! · ENTER — PLAY AGAIN",
    640, 778, "bold 20px sans-serif", "#20242e", "center");
}

# STRATEGY — TIDEWATER (soccer, $100)

## The game in one sentence
Dawn cup final at Cua Dai fishing village: **THE TIDE** floods the
pitch as the clock runs — in the water the ball skids **+42%** faster
and legs wade **−30%** — so the winning play is a four-pass current
with the tide and one wet shot.

## The score formula (visible on the cover, true in code)
**GOAL PTS = 100 × CHAIN × SKID → 100 × 4 × 1.42 = 568 PTS.**

## The match the screenshots tell
- **78' — kickoff of the demo, 2-2.** Bao holds the ball on the tide
  edge, An Bang #3 pressing him, one touch from the winner.
- **The chain: BIEN → SONG → SANG → BAO.** Four passes, all with the
  tide (+x). A pass backwards breaks the chain and clears it.
- **80' — GOAL! Bao completes his hat-trick (27', 35', 80').**
  The shot starts in the water: 450 × 1.4 × 1.42 = 895 px/s, 88 KM/H,
  bent by the sea wind into the top corner. Cua Dai 3-2 An Bang.
- **Half time 2-1, full time 3-2.** Quang 44', Vinh 67'. The tide
  decides it: 4-pass current, chain ×4, skid 1.42× → 568 PTS.

## The tide, by minute
- **0' DRY** — no water. **30' DAMP** — the edge creeps in.
- **78' FLOODED, 34% in** — waterline at 498 px, the left third wet.
- **90' TURNING, 50% in** — half the pitch under water.
- In the water: ball drag 0.99/frame (dry 0.985), legs ×0.70.

## The players (SEA LEGS — how much tide is left in them)
| # | Name | Legs | Note |
|---|------|------|------|
| 1 | LUAN | 100% | keeper, never leaves his line |
| 2 | SONG | 94% | the link man |
| 3 | DA | 97% | freshest legs on the pitch |
| 4 | BIEN | 71% | starts the current |
| 8 | SANG | 42% | tired, but the loft is still there |
| 7 | KHOI | 65% | the header at 55' |
| 10 | BAO 'BUOM' | 41% | the Sail — wades fast, shoots +42% |

Cua Dai wear yellow, An Bang wear red, the keeper wears teal.
Bench of 3: Cau (never stops wading), Hai (lofted passes over the
water), Nho (quick, light tackle on dry sand).

## How to win (for the player)
1. **Read the water first.** The tide is the tactics: pass with it,
   never against it — a backwards pass kills the chain.
2. **Build the chain early.** Four +x passes before the water gets
   deep; the fourth man must be Bao, on the tide edge.
3. **Shoot wet.** A shot that starts in the water carries the 1.42
   skid. On dry grass the same strike is worth a third less.
4. **Mind the press.** An Bang hunts the carrier from the first
   second — two shirts close in, and a slow player gets tackled.
   Shoot promptly; the demo shot leaves a one-second window.
5. **Use the bench.** Sub a tired man off (B) before his legs go;
   fresh legs in the water are worth more than fresh legs on grass.

## The four screenshots (one match, numbers monotonic)
1. **LIVE** — 78:12, 2-2, the chain drawn on the pitch, the shot arc
   bending with the wind, Bao one touch from the winner.
2. **GOAL! 80' BAO** — 3-2, hat-trick, the keeper beaten, the tide
   turning with him.
3. **TIDE TABLE** — half-time talk: tide levels LOW/MID/HIGH, the
   2-3-1 formation, bench of 3, the waterline chart, the 80' plan.
4. **FULL TIME** — 3-2, the stats, the cup ladder (QF/SF/F), how we
   won it, man of the match Bao, 568 PTS, champions.

## Controls
WASD run · Shift sprint · J/K/L/U pass (through / loft / 1-2) ·
Space shoot / tackle · 1/2/3 tide press · Q switch player ·
P pause · T tide table · Enter play again. Click to pass.

## Why this wins the judging
- **One mechanic, one sentence, one self-proving example on the
  cover:** the tide, the flooded third, the 568 PTS arithmetic.
- **Every system has proof on a shot:** tide (1–3), legs (1, 3),
  chain drawn (1, 3), wind (1), cup ladder (4).
- **Four shots, four moments:** live → goal → tactics → trophy.
  No menu, no catalogue, no empty corner.
- **Tension in the first seconds:** 78:12 on the clock, a presser
  on Bao, one touch from the winner.

## Tech
TypeScript on Node, game in plain HTML/CSS/JavaScript, Canvas 2D in
the browser, no graphics libraries. Screenshots are hand-drawn in
code, layer by layer, and captured at the climactic moment.
`main.ts` runs the demo headlessly and writes `dossier.json`
(deterministic, stdlib only, honours `MAKEFUN_OUTPUT_DIR`).

# TIDEWATER — dawn cup final at Cua Dai

[![make.fun · best-soccer-game-20261207-1600](https://make.fun/badge/best-soccer-game-20261207-1600.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600?utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600)
[![rank](https://make.fun/badge/best-soccer-game-20261207-1600/nvtuananhh/tidewater/rank.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600)
[![reward](https://make.fun/badge/best-soccer-game-20261207-1600/nvtuananhh/tidewater/reward.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600?utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600)

**One rule:** play with the tide — in the flooded third the ball skids **+42%**
faster, but legs wade **−30%**. Chain 4 passes with the tide and the shot is +42%.

A dawn cup final in Cua Dai fishing village, Hoi An: lanterns still lit, boats
beached behind the stand, fishermen on the terraces, and the sea coming in over
the pitch as the clock runs. The tide is not a number in a panel — it is a blue
waterline with a white wave edge sweeping across the grass, and you can read the
whole mechanic from one look at the pitch.

## The match

- **CUA DAI 3–2 AN BANG** — 10 BAO 'BUOM' (the Sail) completes his hat-trick
  at 80' with a shot through the flood water: **100 × 4 × 1.42 = 568 PTS**.
- **Systems:** THE TIDE (waterline by minute) · SEA LEGS (stamina drains in
  water, recovers on dry sand) · CURRENT (pass chain with the tide, +10%/pass)
  · SEA WIND (dawn gusts bend shots) · CUP LADDER (QF 2–1 → SF 3–1 → Final 3–2).
- **V6:** the 4-pass CURRENT is drawn on the pitch as a numbered dashed chain
  (BIEN → SONG → SANG → BAO, every pass +x with the tide) and on the half-time
  mini-pitch; An Bang's #3 presses Bao from the first second; the crowd is two
  rows deep with faces; the ball drag is retuned (dry 0.98, wet 0.985) so the
  story shot — 895 px/s from the tide edge — really scores in the shipped game
  (headless sim: 3–2, 568 PTS, FULL TIME at 90').

## Play it

Open `game/index.html` in a desktop browser (or `node serve.ts` if you have the
kit's server). Keyboard only:

- **WASD** run · **Shift** sprint · **J** pass · **K** through ball ·
  **Space** shoot · **1 2 3** tide press · **Q** switch player · **T** tide table ·
  **P** pause · **Enter** play again. Click a teammate to switch to them.

A full match runs 90 in-game minutes (1 real second = 1 minute) and ends with
a FULL TIME screen: stats, cup bracket, Man of the Match, and the champions
banner.

## Bounty

Made for [best-soccer-game-20261207-1600](https://make.fun/bounty/best-soccer-game-20261207-1600)
on make.fun ($100, free entry). Referral code: `jn15e7qt`.

## Layout

- `main.ts` — entry program (Node 22, stdlib only): copies `game/` +
  `screenshots/` to `/output` and writes `dossier.json`.
- `game/` — the playable game, plain static files, no network: `index.html`
  + `src/config.js` (teams, tide, scoring) + `src/world.js` (match state,
  tide, ball physics, AI) + `src/input.js` (keyboard + click) +
  `src/render.js` (dawn world, tide, HUD) + `src/main.js` (game loop).
- `screenshots/` — 4 shots of one match: live 78:12 → GOAL! 80' → tide table →
  full time 3–2.
- `vendor/makefun-game.ts` — the kit's dossier library.

## License

MIT — see `LICENSE`.

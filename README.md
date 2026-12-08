# EMBER HOUR CUP — The Sunset Final

[![make.fun bounty](https://make.fun/badge/best-soccer-game-20261207-1600.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600)
[![make.fun rank](https://make.fun/badge/best-soccer-game-20261207-1600/HALCYON1803/ember-hour-cup/rank.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600)
[![make.fun reward](https://make.fun/badge/best-soccer-game-20261207-1600/HALCYON1803/ember-hour-cup/reward.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600)

A sunset soccer final at Ember Bay Arena. You are Ash #9 of Ember Bay,
against Dusk Harbour, with the cup ninety minutes away.

## The law

**EVERY GOAL DOUBLES THE CHANT — 3 GOALS AND ALL 24,800 SING HIS NAME.**

The chant doubles cleanly at every goal: 3,100 hum before kick-off →
6,200 after Ash 21' → 12,400 after the brace 68' → 24,800 at full time.
Progress is counted on every shot: **LIFT THE EMBER CUP · n OF 7**.

## The match

- 0–0 kick-off 0:00 → 1–0 Ash 21' → 1–1 Ilya 48' → 2–1 Ash 68' → 3–1 Tam 83'
- Scorers: ASH 21' · ILYA 48' · ASH 68' · TAM 83'
- Man of the match: ASH 9.2 · TAM 8.1 · ELIO 7.8
- Momentum: 3 completed passes charge a POWER SHOT; stamina falls
  96 → 88 → 71 across the match.

## How to play

Serve `game/` and open `index.html` in a desktop browser — no build step,
no network. Move with WASD or arrows, **X** passes, **Space** shoots
(a power shot needs 3/3 momentum), **Shift** dribbles, **R** restarts.
Or click the PASS / SHOOT / DRIBBLE buttons.

## Self-test (measured, Playwright + Chromium)

21 checks, all pass: kick-off 0–0 00:00 with stamina 96 / chant 3,100;
5 passes cap momentum at 3; power shot scores Ash 21' (clock jumps to
21:00, chant doubles to 6,200); weak shot is saved by Ren; Ilya 48'
levels it 1–1 on schedule; brace Ash 68' makes it 2–1 (chant 12,400,
stamina 71); Tam 83' seals it 3–1; full time 3–1 with chant 24,800;
R restarts to kick-off. No page errors, no failed requests.

## Files

- `game/index.html` — the game shell (1280×800 canvas)
- `game/src/config.js` — teams, players, timeline, stats (one source of truth)
- `game/src/world.js` — match state: clock, score, momentum, stamina, chant
- `game/src/render.js` — all art drawn in code: sunset, stands, pitch, chibi players
- `game/src/shots.js` — the four staged moments for the screenshots
- `game/src/input.js` — keyboard + mouse
- `game/src/main.js` — boot + game loop
- `main.ts` — hands the game in (copies `game/` + `screenshots/`, writes `dossier.json`)
- `screenshots/` — 4 real renders of the game's own code

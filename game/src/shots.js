// Ember Hour Cup — staged shots: each ?shot=N pins the exact state the
// screenshots show, so every render of the same shot is pixel-identical.
// The numbers here are the same numbers the live sim reaches by playing.
import { freshState } from './world.js';
import { STAMINA } from './config.js';

// Position overrides per shot, keyed by player id.
const OVERRIDES = {
  1: {}, // kickoff formation from config.js
  2: {
    ash: { x: 620, y: 480, pose: 'celebrate' },
    tam: { x: 540, y: 500 },
    elio: { x: 770, y: 540 },
    bryn: { x: 420, y: 660 },
    haldane: { x: 255, y: 742 },
    ilya: { x: 660, y: 530 },
    petra: { x: 720, y: 500 },
    cato: { x: 500, y: 540 },
    ren: { x: 700, y: 430, pose: 'stand' },
  },
  3: {
    ash: { x: 600, y: 555, pose: 'shoot' },
    tam: { x: 520, y: 590 },
    elio: { x: 780, y: 570 },
    bryn: { x: 400, y: 650 },
    haldane: { x: 255, y: 742 },
    ilya: { x: 690, y: 540 },
    petra: { x: 760, y: 470 },
    cato: { x: 520, y: 520 },
    ren: { x: 722, y: 424 },
  },
  4: {
    // Full-time: away players gather on the open left half of the pitch;
    // the home team is in the lift scene, not the formation.
    petra: { x: 480, y: 470 },
    ilya: { x: 600, y: 500 },
    cato: { x: 380, y: 500 },
    ren: { x: 640, y: 430 },
  },
};

export function stagedState(n) {
  const s = freshState();
  if (n === 1) {
    s.phase = 'kickoff';
    s.clock = 0;
    s.stamina = STAMINA.kickoff;
    s.moment = 1;
    s.message = 'KICK-OFF AT EMBER BAY — the cup is ninety minutes away.';
  } else if (n === 2) {
    s.phase = 'goal';
    s.clock = 21 * 60;
    s.scoreHome = 1;
    s.goals = 1;
    s.chant = 6200;
    s.moment = 3;
    s.stamina = STAMINA.goal21;
    s.banner = { title: 'GOAL!', sub: "Ash 21' — the chant doubles" };
    s.confetti = true;
    s.hero.x = 620; s.hero.y = 480;
    s.ball = { x: 700, y: 396, vx: 0, vy: 0, held: false, trail: [] };
    s.message = "21' GOAL! Ash scores — Tam slips it through, Ash finishes low. The chant doubles: 6,200 now sing his name.";
  } else if (n === 3) {
    s.phase = 'goal';
    s.clock = 68 * 60;
    s.scoreHome = 2;
    s.scoreAway = 1;
    s.goals = 2;
    s.chant = 12400;
    s.moment = 5;
    s.momentum = 3;
    s.stamina = STAMINA.power68;
    s.banner = { title: 'POWER SHOT!', sub: "Ash 68' — the brace" };
    s.keeperDive = 1;
    s.hero.x = 600; s.hero.y = 555;
    // Ball mid-flight into the top corner, with a big gold trail back to
    // Ash's boot — the trail must read at a glance.
    s.ball = {
      x: 716, y: 396, vx: 0, vy: 0, held: false,
      trail: [
        { x: 606, y: 548 }, { x: 618, y: 534 }, { x: 630, y: 520 },
        { x: 642, y: 505 }, { x: 652, y: 490 }, { x: 662, y: 474 },
        { x: 670, y: 458 }, { x: 682, y: 438 }, { x: 700, y: 416 },
      ],
    };
    s.message = "48' Ilya levelled for Dusk Harbour. 68' Ash answers — his second. The chant doubles again: 12,400 sing his name.";
  } else if (n === 4) {
    s.phase = 'fulltime';
    s.clock = 90 * 60;
    s.scoreHome = 3;
    s.scoreAway = 1;
    s.goals = 3;
    s.chant = 24800;
    s.moment = 7;
    s.stamina = STAMINA.power68;
    s.confetti = true;
    s.hero.x = 400; s.hero.y = 640;
    s.ball = { x: 600, y: 690, vx: 0, vy: 0, held: false, trail: [] };
    s.message = 'FULL TIME — EMBER BAY 3–1 DUSK HARBOUR. Three goals, one name — and all 24,800 sang it home.';
  }
  return { state: s, overrides: OVERRIDES[n] || {} };
}

export const SHOT_NAMES = {
  1: '1-kickoff.jpg',
  2: '2-goal21.jpg',
  3: '3-powershot.jpg',
  4: '4-fulltime.jpg',
};

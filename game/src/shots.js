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
    // Power shot, untangled: Ash shoots from ~30m (not midfield), Petra is
    // out on the right wing (clear of the goalmouth), Ren dives 1.4x alone
    // in front of the goal, Cato shifts left so he never crowds Ash.
    ash: { x: 500, y: 500, pose: 'shoot' },
    tam: { x: 520, y: 590 },
    elio: { x: 780, y: 570 },
    bryn: { x: 400, y: 650 },
    haldane: { x: 255, y: 742 },
    ilya: { x: 690, y: 540 },
    petra: { x: 900, y: 500 },
    cato: { x: 430, y: 545 },
    ren: { x: 600, y: 425, scale: 1.4 },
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
    // Ball in the TOP-LEFT corner of the net (goal: x 555-725, y 372-418),
    // far from keeper Ren (700,430): the old spot (700,396) sat exactly on
    // Ren's face — the resting ball is drawn AFTER the players, so it read
    // as a white mask over his mouth/chin. Now it reads at a glance as
    // "ball already in the net after the goal", touching no player.
    s.ball = { x: 570, y: 384, vx: 0, vy: 0, held: false, trail: [] };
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
    s.hero.x = 500; s.hero.y = 500;
    // Ball in the top-right corner, with a solid gold line arcing from
    // Ash's boot to the ball — the line passes behind the diving keeper,
    // so it reads as one clean shot at a glance.
    s.ball = {
      x: 710, y: 388, vx: 0, vy: 0, held: false,
      trail: [
        { x: 506, y: 496 }, { x: 548, y: 462 }, { x: 600, y: 438 },
        { x: 640, y: 432 }, { x: 672, y: 408 }, { x: 695, y: 393 },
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

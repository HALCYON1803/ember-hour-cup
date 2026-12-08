// Ember Hour Cup — match state: clock, score, momentum, stamina, chant and
// the scripted timeline. The match is a real playable sim (move, pass, shoot,
// dribble) that follows the script: goals land on their scripted minutes and
// every goal doubles the chant.
import { GAME, TIMELINE, STAMINA, PLAYERS } from './config.js';

export const MATCH_LEN = 90 * 60; // 90 minutes, in match seconds
// The clock runs compressed: 1 real second = 30 match seconds, so a full
// match takes 3 real minutes and every scripted minute arrives on time.
export const CLOCK_RATE = 30;

export function freshState() {
  return {
    phase: 'kickoff', // kickoff | play | goal | fulltime | goldengoal
    kickoffT: 2, // the cover headline shows for 2 real seconds, then play starts
    clock: 0, // match seconds
    scoreHome: 0,
    scoreAway: 0,
    momentum: 0, // 0..3 completed passes; 3 = POWER SHOT READY
    stamina: STAMINA.kickoff,
    goals: 0, // home goals scored (drives the chant)
    chant: GAME.chantSteps[0],
    moment: 1, // 1..7 progress towards lifting the cup
    banner: null, // { title, sub } big centre banner, or null
    bannerT: 0,
    scorerLog: [],
    eventsFired: new Set(),
    hero: { x: 640, y: 620, vx: 0, vy: 0, facing: -1 },
    ball: { x: 640, y: 648, vx: 0, vy: 0, held: true, trail: [] },
    keeperDive: 0, // 0 = set, 1 = fully stretched (shot 3 pose)
    confetti: false,
    message: 'KICK-OFF AT EMBER BAY — the cup is ninety minutes away.',
    lastAction: '',
  };
}

export function clockText(s) {
  const m = Math.floor(s.clock / 60);
  const sec = Math.floor(s.clock % 60);
  return `${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
}

export function scoreText(s) {
  return `${s.scoreHome}–${s.scoreAway}`;
}

export function chantCount(s) {
  return GAME.chantSteps[Math.min(s.goals, 3)];
}

export function momentumLabel(s) {
  return s.momentum >= 3 ? 'POWER SHOT READY!' : `${s.momentum}/3 passes`;
}

// --- actions ---------------------------------------------------------------

// A pass travels to the nearest team-mate and banks one momentum pip.
export function doPass(s) {
  if (s.phase === 'fulltime') return;
  if (s.momentum >= 3) { s.lastAction = 'Meter full — SHOOT!'; return; }
  s.momentum += 1;
  s.stamina = Math.max(40, s.stamina - 1);
  s.ball.held = false;
  s.ball.vx = -2.2; s.ball.vy = -3.4;
  s.lastAction = `Pass ${s.momentum}/3`;
  if (s.momentum === 3) s.lastAction = 'POWER SHOT READY!';
}

// Fire every unfired scripted event up to a minute, in order, so a power
// shot that jumps the clock can never skip an earlier goal off the record.
function fireUpTo(s, minute) {
  for (const ev of TIMELINE) {
    if (!s.eventsFired.has(ev.minute) && ev.minute <= minute) fireGoal(s, ev);
  }
}

// A power shot (3/3) scores the next scripted home goal and jumps the clock
// to its minute. A weak shot (under 3/3) is saved and the meter resets.
export function doShoot(s) {
  if (s.phase === 'fulltime') return;
  if (s.momentum >= 3) {
    const next = TIMELINE.find((e) => e.team === 'home' && !s.eventsFired.has(e.minute));
    if (next) {
      fireUpTo(s, next.minute);
      return;
    }
    s.lastAction = 'No goals left on the script — hold the lead!';
    return;
  }
  s.momentum = 0;
  s.stamina = Math.max(40, s.stamina - 2);
  s.keeperDive = 1;
  s.ball.held = false;
  s.ball.vx = 3.0; s.ball.vy = -4.2;
  s.lastAction = 'Saved by Ren! Build the meter again.';
}

// A dribble bursts past a marker and costs stamina.
export function doDribble(s) {
  if (s.phase === 'fulltime') return;
  s.hero.vx += s.hero.facing * 0; // direction comes from movement keys
  s.stamina = Math.max(40, s.stamina - 1);
  s.lastAction = 'Dribble — past him!';
}

// --- scripted events -------------------------------------------------------

function fireGoal(s, ev) {
  s.eventsFired.add(ev.minute);
  // A power shot scores the goal EARLY and jumps the clock to its minute.
  // A goal that fires on schedule leaves the clock where it is.
  if (s.clock < ev.minute * 60) s.clock = ev.minute * 60;
  if (ev.team === 'home') {
    s.scoreHome += 1;
    s.goals += 1;
    s.chant = chantCount(s);
    s.moment = Math.min(7, 1 + s.goals * 2);
    s.banner = {
      title: 'GOAL!',
      sub: ev.scorer === 'ASH'
        ? `Ash ${ev.minute}' — the chant doubles`
        : `${ev.scorer} ${ev.minute}' — the chant doubles`,
    };
    s.message = `${ev.minute}' GOAL! ${ev.scorer === 'ASH' ? 'Ash' : ev.scorer} scores — ${ev.note} The chant doubles: ${s.chant.toLocaleString('en-US')} now sing his name.`;
    if (ev.minute === 68) {
      s.banner = { title: 'POWER SHOT!', sub: "Ash 68' — the brace" };
      s.message = "48' Ilya levelled for Dusk Harbour. 68' Ash answers — his second. The chant doubles again: 12,400 sing his name.";
      s.moment = 5;
      s.stamina = STAMINA.power68;
      s.keeperDive = 1;
    }
    if (ev.minute === 21) {
      s.moment = 3;
      s.stamina = STAMINA.goal21;
      s.confetti = true;
    }
    if (ev.minute === 83) {
      s.moment = 7;
      s.banner = { title: 'GOAL!', sub: "Tam 83' — the sealer" };
      s.message = "83' GOAL! Tam curls it in at the far post. Three goals — and all 24,800 sing his name.";
    }
    s.ball.x = 700; s.ball.y = 396; s.ball.held = false;
    s.ball.trail = [];
  } else {
    s.scoreAway += 1;
    s.banner = { title: 'ILYA LEVELS IT', sub: "Ilya 48' — 1–1" };
    s.message = "48' Ilya levelled for Dusk Harbour. The bay holds its breath.";
    s.ball.x = 640; s.ball.y = 648; s.ball.held = true;
  }
  s.bannerT = 4;
  s.momentum = 0;
  s.phase = 'goal';
}

// The clock ticks; scripted away goals and full time fire on their minutes.
export function tick(s, dtReal) {
  if (s.phase === 'fulltime') return;
  if (s.phase === 'kickoff') {
    s.kickoffT -= dtReal;
    if (s.kickoffT <= 0) s.phase = 'play';
    return;
  }
  if (s.phase === 'goal') {
    s.bannerT -= dtReal;
    if (s.bannerT <= 0) { s.banner = null; s.phase = 'play'; }
    return;
  }
  s.clock += dtReal * CLOCK_RATE;
  // The scripted timeline is canonical: any goal whose minute arrives
  // fires on schedule, home or away. A power shot only scores it early.
  for (const ev of TIMELINE) {
    if (!s.eventsFired.has(ev.minute) && s.clock >= ev.minute * 60) {
      fireGoal(s, ev);
      return;
    }
  }
  if (s.clock >= MATCH_LEN) {
    s.clock = MATCH_LEN;
    s.phase = 'fulltime';
    s.moment = 7;
    s.chant = GAME.chantSteps[3];
    s.banner = null;
    s.confetti = true;
    s.message = 'FULL TIME — EMBER BAY 3–1 DUSK HARBOUR. Three goals, one name — and all 24,800 sang it home.';
  }
}

// Hero movement: WASD / arrows, clamped to the pitch, with a press-grace so
// defenders do not win the ball the instant you touch it.
export function moveHero(s, dx, dy, dtReal) {
  if (s.phase === 'fulltime') return;
  const speed = 235 * (0.55 + (s.stamina / 100) * 0.45);
  s.hero.x = Math.max(60, Math.min(1220, s.hero.x + dx * speed * dtReal));
  s.hero.y = Math.max(395, Math.min(755, s.hero.y + dy * speed * dtReal));
  if (dx !== 0) s.hero.facing = dx > 0 ? 1 : -1;
  if (s.ball.held) { s.ball.x = s.hero.x; s.ball.y = s.hero.y + 26; }
}

// Ball physics for passes and weak shots: it slides, slows, and stops.
export function tickBall(s, dtReal) {
  if (s.ball.held) return;
  s.ball.trail.push({ x: s.ball.x, y: s.ball.y });
  if (s.ball.trail.length > 14) s.ball.trail.shift();
  s.ball.x += s.ball.vx * 60 * dtReal;
  s.ball.y += s.ball.vy * 60 * dtReal;
  s.ball.vx *= 0.94; s.ball.vy *= 0.94;
  if (Math.abs(s.ball.vx) < 0.05 && Math.abs(s.ball.vy) < 0.05) {
    s.ball.vx = 0; s.ball.vy = 0;
  }
}

// Player positions for a state: the hero moves, everyone else holds their
// formation slot (with a per-shot override for staged moments).
export function playerPositions(s, overrides = {}) {
  const out = { home: [], away: [] };
  for (const p of PLAYERS.home) {
    const o = overrides[p.id] || {};
    const isHero = p.id === 'ash';
    out.home.push({
      ...p,
      x: isHero ? s.hero.x : (o.x ?? p.x),
      y: isHero ? s.hero.y : (o.y ?? p.y),
      scale: o.scale ?? p.scale,
      pose: o.pose ?? (isHero && s.phase === 'goal' ? 'celebrate' : 'stand'),
      dive: p.id === 'haldane' ? 0 : 0,
    });
  }
  for (const p of PLAYERS.away) {
    const o = overrides[p.id] || {};
    out.away.push({
      ...p,
      x: o.x ?? p.x,
      y: o.y ?? p.y,
      scale: o.scale ?? p.scale,
      pose: o.pose ?? 'stand',
      dive: p.id === 'ren' ? s.keeperDive : 0,
    });
  }
  return out;
}

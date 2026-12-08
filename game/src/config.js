// Ember Hour Cup — configuration: teams, players, scripted timeline, stats.
// Every number on every shot comes from this file, so the timeline, the
// scorers card and the full-time table can never disagree with each other.
export const GAME = {
  title: 'EMBER HOUR CUP',
  subtitle: 'EMBER BAY vs DUSK HARBOUR',
  heroLine: 'YOU ARE ASH 9 — the cup is yours to win',
  law: 'EVERY GOAL DOUBLES THE CHANT — 3 GOALS AND ALL 24,800 SING HIS NAME',
  arena: 'EMBER BAY ARENA',
  home: { name: 'EMBER BAY', short: 'EMB', shirt: '#f2c14e', trim: '#b98a1d', shorts: '#2e4a7a' },
  away: { name: 'DUSK HARBOUR', short: 'DUS', shirt: '#5f9a94', trim: '#2f5f5a', shorts: '#3c3f4a' },
  cupCard: [
    'FINAL · EMBER BAY',
    'CROWD 24,800 · PEAK 100 dB',
    'KICK-OFF 19:45 · SUNSET 18:52',
    '90:00 + GOLDEN GOAL',
  ],
  sponsors: [
    { text: 'GOLDEN HOUR BAKERY', bg: '#f2c14e', fg: '#3a2a00' },
    { text: 'DUSK FERRY', bg: '#2f6f6a', fg: '#eafaf6' },
    { text: 'EMBER ROPEWORKS', bg: '#e86a2c', fg: '#fff3e6' },
    { text: 'QUAY CANDLE CO', bg: '#f6ead2', fg: '#5a3a1a' },
    { text: 'TIDE & TIMBER', bg: '#3f7d4e', fg: '#eef7ee' },
    { text: 'SUNSET FERRY CO', bg: '#c65b7c', fg: '#fff0f4' },
  ],
  // The chant doubles cleanly at every goal: 3,100 -> 6,200 -> 12,400 -> 24,800.
  chantSteps: [3100, 6200, 12400, 24800],
  chantLabel: (n) => `${n.toLocaleString('en-US')} SING HIS NAME`,
  progress: (n) => `LIFT THE EMBER CUP · ${n} OF 7`,
};

// Scripted match: minute, scorer, team, note. The sim follows this script;
// the player's power shot jumps the clock to the next home goal on it.
export const TIMELINE = [
  { minute: 21, scorer: 'ASH', team: 'home', note: "Tam slips it through, Ash finishes low." },
  { minute: 48, scorer: 'ILYA', team: 'away', note: 'Ilya levelled for Dusk Harbour.' },
  { minute: 68, scorer: 'ASH', team: 'home', note: 'Ash answers — his second.' },
  { minute: 83, scorer: 'TAM', team: 'home', note: 'Tam curls it in at the far post.' },
];

export const SCORERS_LINE = "ASH 21' · ILYA 48' · ASH 68' · TAM 83'";
export const MOTM_LINE = 'ASH 9.2 · TAM 8.1 · ELIO 7.8';

// Full-time table. Every row is a pair the stats panel prints verbatim.
export const MATCH_STATS = [
  ['POSSESSION', '54%', '46%'],
  ['SHOTS', '13', '10'],
  ['ON TARGET', '6', '4'],
  ['PASSES', '388', '301'],
  ['PASS ACCURACY', '82%', '74%'],
  ['EXPECTED GOALS', '2.31', '1.12'],
  ['SAVES', '5', '3'],
  ['CORNERS', '7', '4'],
  ['FOULS', '9', '12'],
];

// Players. x/y are canvas pixels on the 1280x800 frame; skin/hair vary so
// no two chibis look alike. scale is relative to a normal outfield player.
export const PLAYERS = {
  home: [
    { id: 'ash', name: 'ASH', num: 9, x: 640, y: 620, skin: '#f2c9a0', hair: '#5a3a22', scale: 1.25, hero: true },
    { id: 'tam', name: 'TAM', num: 10, x: 520, y: 560, skin: '#e8b88a', hair: '#2e2a26', scale: 1.0 },
    { id: 'elio', name: 'ELIO', num: 7, x: 760, y: 560, skin: '#c98d5f', hair: '#1c1a18', scale: 1.0 },
    { id: 'bryn', name: 'BRYN', num: 2, x: 430, y: 700, skin: '#f2c9a0', hair: '#8a5a2a', scale: 1.0 },
    { id: 'haldane', name: 'HALDANE', num: 1, x: 255, y: 742, skin: '#e8b88a', hair: '#6a6a6a', scale: 1.0, keeper: true },
  ],
  away: [
    { id: 'ilya', name: 'ILYA', num: 9, x: 640, y: 470, skin: '#f2c9a0', hair: '#3a2a1a', scale: 1.0 },
    { id: 'petra', name: 'PETRA', num: 11, x: 560, y: 440, skin: '#d9a06a', hair: '#7a4a2a', scale: 1.0 },
    { id: 'cato', name: 'CATO', num: 10, x: 730, y: 450, skin: '#c98d5f', hair: '#241f1c', scale: 1.0 },
    { id: 'ren', name: 'REN', num: 1, x: 640, y: 398, skin: '#e8b88a', hair: '#2a2a2a', scale: 1.0, keeper: true },
  ],
};

export const STAMINA = { kickoff: 96, goal21: 88, power68: 71 };
export const CLOCK = { kickoff: '00:00', goal21: "21'", power68: "68'", fulltime: '90:00' };

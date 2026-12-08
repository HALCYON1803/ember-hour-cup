// Ember Hour Cup — boot + game loop. ?shot=1..4 pins a staged moment for
// screenshots; without it the match plays live from kick-off.
//
// The live state object is created once and refreshed in place on restart,
// so the input handlers bound to it never go stale.
import { W, H, drawFrame } from './render.js';
import { freshState, tick, tickBall, moveHero, playerPositions } from './world.js';
import { stagedState } from './shots.js';
import { bindInput } from './input.js';

const canvas = document.getElementById('game');
canvas.width = W;
canvas.height = H;
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(location.search);
const shotN = Number(params.get('shot') || 0);

const state = freshState();
let overrides = {};
let input = null;

function refreshLive() {
  const s = freshState();
  for (const k of Object.keys(state)) delete state[k];
  Object.assign(state, s);
  overrides = {};
  if (input) input.reset();
}

if (shotN >= 1 && shotN <= 4) {
  const staged = stagedState(shotN);
  for (const k of Object.keys(state)) delete state[k];
  Object.assign(state, staged.state);
  overrides = staged.overrides;
  document.title = `Ember Hour Cup — shot ${shotN}`;
} else {
  refreshLive();
  input = bindInput(state, canvas, refreshLive);
  document.title = 'Ember Hour Cup — The Sunset Final';
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!shotN) {
    const mv = input.moveVector();
    moveHero(state, mv.dx, mv.dy, dt);
    tick(state, dt);
    tickBall(state, dt);
  }
  drawFrame(ctx, state, playerPositions(state, overrides));
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// Test hooks: the self-test drives the game through these without a keyboard.
window.__ember = {
  get state() { return state; },
  restart: refreshLive,
};

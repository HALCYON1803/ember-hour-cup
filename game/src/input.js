// Ember Hour Cup — input: keyboard (WASD/arrows move, X pass, Space shoot,
// Shift dribble, R restart) and mouse clicks on the three bottom buttons.
import { doPass, doShoot, doDribble, freshState } from './world.js';

export function bindInput(state, canvas, onRestart) {
  const keys = new Set();
  const BUTTONS = [
    { x: 474, y: 688, w: 105, h: 50, act: () => doPass(state) },
    { x: 587, y: 688, w: 105, h: 50, act: () => doShoot(state) },
    { x: 700, y: 688, w: 105, h: 50, act: () => doDribble(state) },
  ];

  window.addEventListener('keydown', (e) => {
    if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault();
    if (e.repeat) return;
    keys.add(e.code);
    if (e.code === 'KeyX') doPass(state);
    if (e.code === 'Space') doShoot(state);
    if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') doDribble(state);
    if (e.code === 'KeyR') onRestart();
  });
  window.addEventListener('keyup', (e) => keys.delete(e.code));

  canvas.addEventListener('click', (e) => {
    const r = canvas.getBoundingClientRect();
    const x = (e.clientX - r.left) * (canvas.width / r.width);
    const y = (e.clientY - r.top) * (canvas.height / r.height);
    for (const b of BUTTONS) {
      if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) b.act();
    }
  });

  return {
    // Movement vector for this frame, from held keys.
    moveVector() {
      let dx = 0, dy = 0;
      if (keys.has('KeyA') || keys.has('ArrowLeft')) dx -= 1;
      if (keys.has('KeyD') || keys.has('ArrowRight')) dx += 1;
      if (keys.has('KeyW') || keys.has('ArrowUp')) dy -= 1;
      if (keys.has('KeyS') || keys.has('ArrowDown')) dy += 1;
      if (dx !== 0 && dy !== 0) { dx *= 0.7071; dy *= 0.7071; }
      return { dx, dy };
    },
    reset() { keys.clear(); },
  };
}

// Expose the actions for the self-test (drives the game without a keyboard).
export const ACTIONS = { doPass, doShoot, doDribble, freshState };

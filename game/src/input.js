// KEBUN NUSA — mouse, keyboard and touch input. One job: read the player.
// Everything is a left click: plant, water, harvest, pull a weed, shoo a pest.
// Keys 1-4 pick a seed, W picks the watering can, Space ends the day early.
// Pointer positions are converted to the game's 960x600 view units.
import { VIEW_H, VIEW_W } from './config.js';

export function createInput(canvas) {
  const state = {
    mouseX: null,
    mouseY: null,
    clicks: [],        // queued {x, y} in view units, consumed by the game loop
    keys: [],          // queued key codes, consumed by the game loop
  };

  function toView(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((clientX - rect.left) / rect.width) * VIEW_W,
      y: ((clientY - rect.top) / rect.height) * VIEW_H,
    };
  }

  canvas.addEventListener('pointermove', (e) => {
    const p = toView(e.clientX, e.clientY);
    state.mouseX = p.x;
    state.mouseY = p.y;
  });

  canvas.addEventListener('pointerdown', (e) => {
    const p = toView(e.clientX, e.clientY);
    state.mouseX = p.x;
    state.mouseY = p.y;
    state.clicks.push({ x: p.x, y: p.y });
    e.preventDefault();
  });

  canvas.addEventListener('touchmove', (e) => {
    const t = e.touches[0];
    if (!t) return;
    const p = toView(t.clientX, t.clientY);
    state.mouseX = p.x;
    state.mouseY = p.y;
    e.preventDefault();
  }, { passive: false });

  window.addEventListener('keydown', (e) => {
    if (['Digit1', 'Digit2', 'Digit3', 'Digit4', 'KeyW', 'Space'].includes(e.code)) {
      state.keys.push(e.code);
      e.preventDefault();
    }
  });

  return state;
}

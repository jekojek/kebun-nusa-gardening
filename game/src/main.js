// KEBUN NUSA — wiring. One job: boot the garden, run the loop, serve ?shot=.
// Play at 960x600 logical units, scaled to the canvas. Screenshots are taken
// at a 1280x800 window, so the scale is exactly 4/3 both ways: no letterbox.
import { VIEW_H, VIEW_W } from './config.js';
import { createInput } from './input.js';
import { draw } from './render.js';
import { newGame, startGame, step } from './world.js';
import { stageShot } from './shots.js';
import { unlockAudio } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = 1280;
canvas.height = 800;

const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');
const seed = Number(params.get('seed') || 11);

const input = createInput(canvas);
let state;

function fitCanvas() {
  const scale = Math.min(canvas.width / VIEW_W, canvas.height / VIEW_H);
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
}

// Fixed-step simulation: the sim always advances in 1/60 slices, so live
// play is the same game the screenshots stage (variable frame time only
// decides how many slices run in one frame). A long stall drops its backlog
// instead of spiral-stepping through it.
const STEP = 1 / 60;
let acc = 0;

function frame() {
  if (shotName) return; // screenshot mode renders one frame only, below
  const now = performance.now();
  const dt = Math.min(0.1, (now - (frame.last || now)) / 1000);
  frame.last = now;

  if (state.screen === 'title' && input.clicks.length > 0) {
    // A click on the title screen starts the garden.
    unlockAudio();
    input.clicks.length = 0;
    startGame(state);
  }
  acc += dt;
  let n = 0;
  while (acc >= STEP && n < 5) {
    step(state, input, STEP);
    acc -= STEP;
    n += 1;
  }
  if (n === 5) acc = 0;
  fitCanvas();
  draw(ctx, state, input);
  requestAnimationFrame(frame);
}

if (shotName) {
  // Screenshot mode: stage the scene through the real rules, draw one frame.
  const staged = stageShot(shotName, seed);
  state = staged.state;
  fitCanvas();
  const shotInput = staged.mouse
    ? { mouseX: staged.mouse.x, mouseY: staged.mouse.y, clicks: [], keys: [] }
    : { mouseX: null, mouseY: null, clicks: [], keys: [] };
  draw(ctx, state, shotInput);
  document.title = `KEBUN NUSA — shot ${shotName}`;
} else {
  state = newGame(seed);
  fitCanvas();
  draw(ctx, state, input);
  requestAnimationFrame(frame);
}

// Debug handle for play-testing (never used by the game itself).
window.__kebunNusa = { get state() { return state; }, startGame, step };

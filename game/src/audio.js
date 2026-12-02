// KEBUN NUSA — tiny WebAudio synth. One job: every sound, no audio files.
let ctx = null;
let muted = false;

function ensureCtx() {
  if (ctx) return ctx;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) { muted = true; return null; }
    ctx = new AC();
  } catch {
    muted = true;
    return null;
  }
  return ctx;
}

function tone(freq, dur, type, vol, slideTo, delay = 0) {
  if (muted) return;
  const ac = ensureCtx();
  if (!ac) return;
  try {
    if (ac.state === 'suspended') void ac.resume();
    const t0 = ac.currentTime + delay;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    gain.gain.setValueAtTime(vol, t0);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(t0);
    osc.stop(t0 + dur);
  } catch {
    muted = true;
  }
}

export function sfxPlant() { tone(420, 0.08, 'sine', 0.14, 640); }
export function sfxWater() {
  tone(900, 0.16, 'sine', 0.08, 500);
  tone(1200, 0.12, 'sine', 0.06, 700, 0.05);
}
export function sfxHarvest() {
  tone(660, 0.09, 'sine', 0.14, 880);
  tone(990, 0.14, 'sine', 0.14, 1320, 0.08);
}
export function sfxCoin() { tone(1320, 0.1, 'triangle', 0.1, 1760); }
export function sfxWeed() { tone(300, 0.1, 'sawtooth', 0.08, 180); }
export function sfxPest() { tone(220, 0.12, 'square', 0.06, 140); }
export function sfxDay() {
  tone(523, 0.12, 'sine', 0.12);
  tone(659, 0.12, 'sine', 0.12, undefined, 0.1);
  tone(784, 0.18, 'sine', 0.12, undefined, 0.2);
}
export function sfxSeason() {
  tone(392, 0.14, 'sine', 0.13);
  tone(523, 0.14, 'sine', 0.13, undefined, 0.12);
  tone(659, 0.14, 'sine', 0.13, undefined, 0.24);
  tone(784, 0.22, 'sine', 0.13, undefined, 0.36);
}

export function unlockAudio() { ensureCtx(); }

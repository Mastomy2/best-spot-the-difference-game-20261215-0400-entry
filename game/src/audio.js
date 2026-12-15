// audio.js — tiny WebAudio synth: chimes, buzzes and a win arpeggio.
// No audio files, nothing loads over the network.

let ctx = null;
let muted = false;

function ensureContext() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) ctx = new AC();
  }
  if (ctx && ctx.state === "suspended") ctx.resume();
  return ctx;
}

function tone(freq, start, dur, type = "sine", gain = 0.16) {
  const ac = ensureContext();
  if (!ac || muted) return;
  const osc = ac.createOscillator();
  const env = ac.createGain();
  const t0 = ac.currentTime + start;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  env.gain.setValueAtTime(0, t0);
  env.gain.linearRampToValueAtTime(gain, t0 + 0.012);
  env.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(env).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

// A bright two-note chime; pitch climbs with the combo so streaks sing.
export function playFound(combo = 1) {
  const base = 660 * Math.pow(2, Math.min(combo - 1, 7) / 12);
  tone(base, 0, 0.22, "sine", 0.18);
  tone(base * 1.5, 0.07, 0.3, "sine", 0.16);
  tone(base * 2, 0.14, 0.34, "triangle", 0.1);
}

export function playMistake() {
  tone(196, 0, 0.2, "square", 0.07);
  tone(147, 0.08, 0.26, "square", 0.07);
}

export function playHint() {
  tone(880, 0, 0.16, "triangle", 0.12);
  tone(1175, 0.1, 0.22, "triangle", 0.12);
}

export function playTick() { tone(1046, 0, 0.07, "sine", 0.06); }

export function playWin() {
  [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, i * 0.11, 0.42, "triangle", 0.16));
  tone(1568, 0.58, 0.7, "sine", 0.14);
}

export function playLose() {
  [392, 330, 262, 196].forEach((f, i) => tone(f, i * 0.16, 0.4, "triangle", 0.14));
}

export function playClick() { tone(740, 0, 0.06, "sine", 0.07); }

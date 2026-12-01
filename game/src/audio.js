// Tiny synth sound effects, built with the Web Audio API — no audio
// files, so the game stays fully offline and self-contained.
let ctx = null;
let muted = false;

export function setMuted(m) {
  muted = m;
}

function audio() {
  if (muted) return null;
  try {
    if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

// A short tone that slides from `from` Hz to `to` Hz.
function blip(from, to, seconds, type, gainValue) {
  const ac = audio();
  if (!ac) return;
  const t = ac.currentTime;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(from, t);
  osc.frequency.exponentialRampToValueAtTime(Math.max(30, to), t + seconds);
  gain.gain.setValueAtTime(gainValue, t);
  gain.gain.exponentialRampToValueAtTime(0.001, t + seconds);
  osc.connect(gain).connect(ac.destination);
  osc.start(t);
  osc.stop(t + seconds + 0.02);
}

function chord(notes, seconds, type) {
  const ac = audio();
  if (!ac) return;
  const t = ac.currentTime;
  for (const f of notes) {
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(f, t);
    gain.gain.setValueAtTime(0.05, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + seconds);
    osc.connect(gain).connect(ac.destination);
    osc.start(t);
    osc.stop(t + seconds + 0.02);
  }
}

export const sfx = {
  plant() { blip(320, 180, 0.12, 'sine', 0.12); },
  water() {
    blip(900, 300, 0.25, 'sine', 0.06);
    setTimeout(() => blip(700, 260, 0.2, 'sine', 0.05), 90);
  },
  harvest() { chord([523, 659, 784], 0.35, 'triangle'); },
  coin() { blip(880, 1320, 0.18, 'square', 0.05); },
  error() { blip(180, 120, 0.15, 'sawtooth', 0.06); },
  hoe() { blip(220, 90, 0.1, 'triangle', 0.1); },
  quest() { chord([392, 523, 659, 784], 0.5, 'triangle'); },
  day() { chord([262, 330, 392], 0.6, 'sine'); },
  click() { blip(600, 500, 0.06, 'sine', 0.06); },
  rain() { blip(400, 380, 0.4, 'sine', 0.03); },
};

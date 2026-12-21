// The Clockmaker's Vault — synthesized sound, no audio files.
// A soft room tone of ticking clocks, wooden clicks, brass clunks,
// keypad beeps, a music-box chime for solved puzzles and a low vault
// rumble for the ending. Everything is WebAudio oscillators + noise.

let ctx = null;
let muted = false;
let tickTimer = 0;

export function setMuted(m) { muted = m; }
export function isMuted() { return muted; }

function ensure() {
  if (!ctx) {
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); }
    catch (e) { ctx = null; }
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type = 'sine', gain = 0.12, when = 0, slide = 0) {
  if (muted || !ensure()) return;
  const t = ctx.currentTime + when;
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t + dur);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(gain, t + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(ctx.destination);
  o.start(t); o.stop(t + dur + 0.05);
}

function noise(dur, gain = 0.08, freq = 900, when = 0) {
  if (muted || !ensure()) return;
  const t = ctx.currentTime + when;
  const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource(); src.buffer = buf;
  const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = 1.1;
  const g = ctx.createGain(); g.gain.value = gain;
  src.connect(f).connect(g).connect(ctx.destination);
  src.start(t);
}

export const sfx = {
  unlockAudio() { ensure(); },
  hover() { tone(1400, 0.03, 'sine', 0.012); },
  click() { noise(0.05, 0.10, 1600); tone(620, 0.05, 'triangle', 0.05); },
  drawer() { noise(0.28, 0.07, 420); tone(140, 0.2, 'triangle', 0.04, 0, -50); },
  pickup() { tone(880, 0.12, 'sine', 0.09); tone(1318, 0.18, 'sine', 0.07, 0.07); },
  locked() { tone(180, 0.14, 'square', 0.05); tone(150, 0.18, 'square', 0.05, 0.1); noise(0.08, 0.08, 700); },
  keyTurn() { noise(0.07, 0.1, 2200); tone(980, 0.08, 'triangle', 0.06, 0.06); noise(0.12, 0.12, 900, 0.14); },
  screw() { for (let i = 0; i < 4; i++) noise(0.04, 0.06, 2600, i * 0.09); },
  beep(n) { tone(700 + n * 60, 0.09, 'sine', 0.08); },
  denied() { tone(220, 0.22, 'sawtooth', 0.05); tone(196, 0.3, 'sawtooth', 0.05, 0.16); },
  book(i) { noise(0.09, 0.07, 600 + i * 160); tone(330 * Math.pow(1.26, i), 0.16, 'triangle', 0.06); },
  chime() { [1046, 1318, 1568, 2093].forEach((f, i) => tone(f, 0.5, 'sine', 0.07, i * 0.11)); },
  clunk() { tone(82, 0.35, 'sine', 0.2, 0, -30); noise(0.18, 0.14, 300); },
  gear() { for (let i = 0; i < 6; i++) noise(0.045, 0.09, 1100 + (i % 2) * 500, i * 0.11); },
  rumble() { tone(55, 2.4, 'sine', 0.22, 0, 25); noise(2.2, 0.10, 180); },
  win() { [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, 0.9, 'triangle', 0.09, i * 0.16)); },
  lose() { [392, 349, 311, 233].forEach((f, i) => tone(f, 0.7, 'triangle', 0.08, i * 0.24)); },
  tick(dt, urgent) {
    tickTimer -= dt;
    if (tickTimer <= 0) {
      tickTimer = urgent ? 0.5 : 1.0;
      noise(0.03, urgent ? 0.07 : 0.028, urgent ? 2400 : 1900);
    }
  },
};

// WebAudio sound effects only — no audio files. Chimes climb with the
// streak, wrong clicks thud, the last seconds tick, wins arpeggiate.
let audioCtx = null;
let masterGain = null;
let muted = false;
let ambientNodes = null;
let gestureUnlocked = false;

function ensureAudio() {
  if (!gestureUnlocked) return null; // never create a context before a gesture
  if (audioCtx) {
    if (audioCtx.state === 'suspended') audioCtx.resume();
    return audioCtx;
  }
  const Ctor = window.AudioContext || window.webkitAudioContext;
  if (!Ctor) return null;
  audioCtx = new Ctor();
  masterGain = audioCtx.createGain();
  masterGain.gain.value = muted ? 0 : 0.5;
  masterGain.connect(audioCtx.destination);
  return audioCtx;
}

function tone(freq, startOffset, duration, type = 'sine', volume = 0.3, glideTo = null) {
  const ctx = ensureAudio();
  if (!ctx || muted) return;
  const t0 = ctx.currentTime + startOffset;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (glideTo) osc.frequency.exponentialRampToValueAtTime(glideTo, t0 + duration);
  gain.gain.setValueAtTime(0, t0);
  gain.gain.linearRampToValueAtTime(volume, t0 + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
  osc.connect(gain);
  gain.connect(masterGain);
  osc.start(t0);
  osc.stop(t0 + duration + 0.05);
}

export function playFoundChime(streak) {
  const base = 523.25 * Math.pow(2, Math.min(streak - 1, 8) / 12);
  tone(base, 0, 0.34, 'sine', 0.34);
  tone(base * 1.5, 0.07, 0.4, 'sine', 0.26);
  tone(base * 2, 0.14, 0.5, 'triangle', 0.18);
}

export function playWrongThud() {
  tone(150, 0, 0.22, 'sine', 0.4, 70);
  tone(90, 0.02, 0.26, 'triangle', 0.3, 55);
}

export function playHintSparkle() {
  tone(1318.5, 0, 0.3, 'sine', 0.2);
  tone(1760, 0.09, 0.36, 'sine', 0.18);
  tone(2349.3, 0.18, 0.44, 'sine', 0.14);
}

export function playClockTick(urgent) {
  tone(urgent ? 1567.98 : 1046.5, 0, 0.07, 'square', 0.07);
}

export function playWinArpeggio() {
  const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5, 1567.98];
  notes.forEach((freq, i) => tone(freq, i * 0.11, 0.55, 'triangle', 0.28));
  tone(2093, notes.length * 0.11, 0.9, 'sine', 0.22);
}

export function playTimeUpTone() {
  tone(392, 0, 0.4, 'triangle', 0.3);
  tone(311.1, 0.22, 0.45, 'triangle', 0.3);
  tone(261.6, 0.46, 0.8, 'triangle', 0.32);
}

export function playUiClick() {
  tone(880, 0, 0.09, 'triangle', 0.16);
}

export function toggleMute() {
  muted = !muted;
  if (masterGain) masterGain.gain.value = muted ? 0 : 0.5;
  return muted;
}

export function isMuted() {
  return muted;
}

// A soft two-oscillator pad under the hunt; toggled with the sound button.
export function setAmbientPad(on) {
  const ctx = ensureAudio();
  if (!ctx) return;
  if (on && !ambientNodes) {
    const gain = ctx.createGain();
    gain.gain.value = 0.035;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 620;
    const oscA = ctx.createOscillator();
    oscA.type = 'sine';
    oscA.frequency.value = 196;
    const oscB = ctx.createOscillator();
    oscB.type = 'sine';
    oscB.frequency.value = 293.66;
    oscA.connect(filter);
    oscB.connect(filter);
    filter.connect(gain);
    gain.connect(masterGain);
    oscA.start();
    oscB.start();
    ambientNodes = { oscA, oscB, gain };
  } else if (!on && ambientNodes) {
    ambientNodes.oscA.stop();
    ambientNodes.oscB.stop();
    ambientNodes = null;
  }
}

export function unlockAudioOnGesture() {
  gestureUnlocked = true;
  ensureAudio();
}

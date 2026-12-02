// Sunpatch Garden — small synthesised sounds, no audio files. A soft blip
// for planting, a splashy noise for watering, a bright chirp for harvest and
// a coin clink for selling. All made with the Web Audio oscillator, so the
// game ships no sound assets at all.

let context = null;
let muted = false;

export function isMuted() {
  return muted;
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

function audioContext() {
  if (context === null) {
    const AudioContext = window.AudioContext ?? window.webkitAudioContext;
    if (!AudioContext) return null;
    context = new AudioContext();
  }
  if (context.state === 'suspended') void context.resume();
  return context;
}

function tone(freq, dur, type, gainValue, when = 0) {
  if (muted) return;
  const ac = audioContext();
  if (ac === null) return;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(gainValue, ac.currentTime + when);
  gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + when + dur);
  osc.connect(gain).connect(ac.destination);
  osc.start(ac.currentTime + when);
  osc.stop(ac.currentTime + when + dur + 0.02);
}

export function playPlant() {
  tone(320, 0.12, 'sine', 0.12);
  tone(480, 0.14, 'sine', 0.08, 0.06);
}

export function playWater() {
  tone(900, 0.1, 'sine', 0.05);
  tone(700, 0.12, 'sine', 0.05, 0.07);
  tone(520, 0.16, 'sine', 0.05, 0.14);
}

export function playHarvest() {
  tone(660, 0.1, 'triangle', 0.12);
  tone(880, 0.16, 'triangle', 0.12, 0.08);
}

export function playCoin() {
  tone(1320, 0.08, 'square', 0.05);
  tone(1760, 0.14, 'square', 0.05, 0.07);
}

export function playError() {
  tone(180, 0.16, 'sawtooth', 0.05);
}

export function playDay() {
  tone(392, 0.2, 'sine', 0.08);
  tone(523, 0.24, 'sine', 0.08, 0.12);
}

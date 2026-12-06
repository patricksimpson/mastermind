let ctx = null;
let muted = false;

try {
  muted = window.localStorage.getItem("mm_muted") === "1";
} catch (e) {}

function getCtx() {
  if (muted) return null;
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return null;
  if (!ctx) ctx = new AudioCtx();
  if (ctx.state === "suspended") {
    ctx.resume().catch(() => {});
  }
  return ctx;
}

function tone(freq, duration, startOffset = 0, gainPeak = 0.12, type = "sine") {
  const c = getCtx();
  if (!c) return;
  const now = c.currentTime + startOffset;
  const osc = c.createOscillator();
  const gain = c.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  osc.connect(gain);
  gain.connect(c.destination);
  osc.start(now);
  osc.stop(now + duration + 0.02);
}

export function playSelect() {
  tone(360, 0.04, 0, 0.04, "sine");
}

export function playPlace() {
  const c = getCtx();
  if (!c) return;
  const now = c.currentTime;

  // Soft wooden/plastic peg "plunk" (smooth downward pitch drop)
  const osc = c.createOscillator();
  const gain = c.createGain();
  osc.type = "sine";
  osc.frequency.setValueAtTime(320, now);
  osc.frequency.exponentialRampToValueAtTime(145, now + 0.085);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(0.16, now + 0.008);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.095);

  osc.connect(gain);
  gain.connect(c.destination);
  osc.start(now);
  osc.stop(now + 0.11);

  // Subtle soft tap attack
  const tap = c.createOscillator();
  const tapGain = c.createGain();
  tap.type = "triangle";
  tap.frequency.setValueAtTime(640, now);
  tap.frequency.exponentialRampToValueAtTime(220, now + 0.02);

  tapGain.gain.setValueAtTime(0.0001, now);
  tapGain.gain.exponentialRampToValueAtTime(0.05, now + 0.003);
  tapGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.025);

  tap.connect(tapGain);
  tapGain.connect(c.destination);
  tap.start(now);
  tap.stop(now + 0.03);
}

export function playScore(hasHits = true) {
  if (hasHits) {
    tone(440, 0.11, 0, 0.08, "sine");
    tone(554.37, 0.14, 0.07, 0.09, "sine");
  } else {
    tone(330, 0.11, 0, 0.07, "sine");
    tone(293.66, 0.13, 0.07, 0.06, "sine");
  }
}

export function playWin() {
  const notes = [523.25, 659.25, 783.99, 1046.5]; // C5, E5, G5, C6
  notes.forEach((f, i) => {
    tone(f, 0.24, i * 0.085, 0.11, "sine");
  });
}

export function playLose() {
  tone(349.23, 0.2, 0, 0.08, "sine");
  tone(261.63, 0.3, 0.14, 0.08, "sine");
}

export function isMuted() {
  return muted;
}

export function toggleMute() {
  muted = !muted;
  try {
    window.localStorage.setItem("mm_muted", muted ? "1" : "0");
  } catch (e) {}
  if (!muted) {
    tone(587.33, 0.08, 0, 0.07, "sine");
  }
  return muted;
}

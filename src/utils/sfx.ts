// Procedural sound effects (Web Audio API): zero asset files, zero network.
const KEY = 'fptu_jp_mute';
let ctx: AudioContext | null = null;
let muted = typeof localStorage !== 'undefined' && localStorage.getItem(KEY) === '1';

function ac(): AudioContext | null {
  if (muted) return null;
  try {
    if (!ctx) {
      const C = window.AudioContext || (window as any).webkitAudioContext;
      if (!C) return null;
      ctx = new C();
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

function noiseBuf(c: AudioContext, dur: number) {
  const b = c.createBuffer(1, Math.max(1, Math.floor(c.sampleRate * dur)), c.sampleRate);
  const d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  return b;
}

function burst(c: AudioContext, t: number, dur: number, type: BiquadFilterType, f0: number, f1: number, vol: number, q = 0.8) {
  const src = c.createBufferSource();
  src.buffer = noiseBuf(c, dur);
  const flt = c.createBiquadFilter();
  flt.type = type;
  flt.Q.value = q;
  flt.frequency.setValueAtTime(f0, t);
  flt.frequency.exponentialRampToValueAtTime(Math.max(40, f1), t + dur);
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + Math.min(0.03, dur / 4));
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(flt).connect(g).connect(c.destination);
  src.start(t);
  src.stop(t + dur + 0.02);
}

function tone(c: AudioContext, t: number, f0: number, f1: number, dur: number, type: OscillatorType, vol: number) {
  const o = c.createOscillator();
  o.type = type;
  o.frequency.setValueAtTime(f0, t);
  if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + dur);
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(c.destination);
  o.start(t);
  o.stop(t + dur + 0.02);
}

export const sfx = {
  isMuted: () => muted,
  setMuted(m: boolean) {
    muted = m;
    try { localStorage.setItem(KEY, m ? '1' : '0'); } catch {}
  },
  click() {
    const c = ac(); if (!c) return;
    burst(c, c.currentTime, 0.04, 'bandpass', 2400, 1800, 0.12, 2);
  },
  // paper page turn: airy swish then a soft landing
  flip() {
    const c = ac(); if (!c) return;
    const t = c.currentTime;
    // soft rustle: many tiny, quiet, high-frequency grains instead of one loud swish
    const grains = 9;
    for (let i = 0; i < grains; i++) {
      const p = i / (grains - 1);
      const at = t + p * 0.34 + Math.random() * 0.02;
      const env = Math.sin(Math.PI * p) * 0.8 + 0.2; // swell in the middle
      burst(c, at, 0.035 + Math.random() * 0.03, 'bandpass', 5200 - p * 1800 + Math.random() * 600, 3000, 0.045 * env, 1.2);
    }
    burst(c, t + 0.31, 0.09, 'highpass', 3500, 2500, 0.03, 0.5);
  },
  // flashcard flip: crisp plastic "tak-ting", clearly different from the soft paper rustle
  cardFlip() {
    const c = ac(); if (!c) return;
    const t = c.currentTime;
    burst(c, t, 0.05, 'highpass', 5000, 3500, 0.22, 0.8);
    tone(c, t, 420, 900, 0.07, 'square', 0.07);
    tone(c, t + 0.075, 1320, 1320, 0.16, 'triangle', 0.12);
    tone(c, t + 0.075, 1980, 1980, 0.1, 'sine', 0.05);
  },
  paper() {
    const c = ac(); if (!c) return;
    const t = c.currentTime;
    for (let i = 0; i < 6; i++) {
      burst(c, t + i * 0.045 + Math.random() * 0.015, 0.04 + Math.random() * 0.03, 'bandpass', 4200 + Math.random() * 800, 2800, 0.05, 1.2);
    }
  },
  bookOpen() {
    const c = ac(); if (!c) return;
    const t = c.currentTime;
    tone(c, t, 120, 55, 0.22, 'sine', 0.4);
    for (let i = 0; i < 8; i++) {
      burst(c, t + 0.05 + i * 0.05, 0.05, 'bandpass', 4800 - i * 250, 3000, 0.05, 1.2);
    }
  },
  bookClose() {
    const c = ac(); if (!c) return;
    const t = c.currentTime;
    burst(c, t, 0.14, 'lowpass', 1200, 300, 0.5, 0.7);
    tone(c, t, 110, 45, 0.28, 'sine', 0.55);
  },
  slide() {
    const c = ac(); if (!c) return;
    burst(c, c.currentTime, 0.7, 'lowpass', 700, 250, 0.22, 0.5);
  },
  footsteps() {
    const c = ac(); if (!c) return;
    const t = c.currentTime;
    for (let i = 0; i < 5; i++) {
      const s = t + i * 0.34;
      burst(c, s, 0.12, 'lowpass', 500, 150, 0.35, 0.7);
      tone(c, s, 90, 50, 0.12, 'sine', 0.3);
    }
  },
  chair() {
    const c = ac(); if (!c) return;
    const t = c.currentTime;
    burst(c, t, 0.45, 'lowpass', 900, 200, 0.35, 0.6);
    tone(c, t + 0.35, 100, 60, 0.15, 'sine', 0.3);
  },
  correct() {
    const c = ac(); if (!c) return;
    const t = c.currentTime;
    tone(c, t, 659, 659, 0.16, 'triangle', 0.22);
    tone(c, t + 0.1, 988, 988, 0.28, 'triangle', 0.22);
  },
  wrong() {
    const c = ac(); if (!c) return;
    const t = c.currentTime;
    tone(c, t, 220, 150, 0.3, 'sawtooth', 0.12);
    tone(c, t + 0.12, 165, 110, 0.3, 'sawtooth', 0.1);
  },
  clear() {
    const c = ac(); if (!c) return;
    const t = c.currentTime;
    [523, 659, 784, 1047].forEach((f, i) => tone(c, t + i * 0.12, f, f, 0.45, 'triangle', 0.22));
    tone(c, t + 0.5, 1319, 1319, 0.7, 'sine', 0.16);
  },
};

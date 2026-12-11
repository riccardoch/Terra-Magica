/**
 * Synthesized sound: no audio files. Music has two layers that play together, the magic of nature (bells,
 * pads, a soft bass) and the shadow (a low drone, slow dissonances, a muffled pulse like far machines);
 * the level mixes them by what is happening. Everything goes through a soft reverb and a limiter, so nothing
 * is ever harsh.
 */
import { save } from './state';

let ctx: AudioContext | null = null;

function ac(): AudioContext | null {
  if (!ctx) {
    const C = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!C) return null;
    ctx = new C();
  }
  if (ctx.state !== 'running') void ctx.resume();
  return ctx;
}

// Phones only let sound start from inside a finished touch, a click or a key press: a touch that is
// just beginning (where the game reads its buttons) does not count, so the unlock listens here.
for (const ev of ['touchend', 'pointerup', 'click', 'keydown']) window.addEventListener(ev, () => (stuckSince && performance.now() - stuckSince > 1500 ? rebuild() : ac()), { passive: true });
// another sound of the device (a notification, a call, the assistant) interrupts the game's: when it is over, or
// when you come back to the game, ask for the sound again
for (const ev of ['visibilitychange', 'pageshow', 'focus']) window.addEventListener(ev, () => !document.hidden && ctx && ac());
// iOS: play like a game, even with the ring switch on silent (without this the web view stays mute)
const session = (navigator as unknown as { audioSession?: { type: string } }).audioSession;
if (session) session.type = 'playback';

/* ---------- the mixing desk ---------- */

interface Desk {
  fx: GainNode; // sound effects
  music: GainNode; // both music layers (muted by the switch)
  magic: GainNode;
  shadow: GainNode;
  drone: GainNode; // the shadow's held note, on its own fader so it can fade with the layer
}
let desk: Desk | null = null;

/** A reverb tail made of noise that fades: a wide, soft room, like a forest at night. */
function impulse(a: AudioContext, seconds: number): AudioBuffer {
  const len = Math.floor(a.sampleRate * seconds);
  const buf = a.createBuffer(2, len, a.sampleRate);
  for (let c = 0; c < 2; c++) {
    const d = buf.getChannelData(c);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 2.6;
  }
  return buf;
}

function getDesk(): Desk | null {
  const a = ac();
  if (!a) return null;
  loadThunder(a);
  if (desk) return desk;
  const lim = a.createDynamicsCompressor();
  lim.threshold.value = -14;
  lim.ratio.value = 6;
  lim.connect(a.destination);
  const conv = a.createConvolver();
  conv.buffer = impulse(a, 3.2);
  const wet = a.createGain();
  wet.gain.value = 0.55;
  conv.connect(wet).connect(lim);
  const fx = a.createGain();
  fx.connect(lim);
  const fxSend = a.createGain();
  fxSend.gain.value = 0.25;
  fx.connect(fxSend).connect(conv);
  const music = a.createGain();
  music.connect(lim);
  const musicSend = a.createGain();
  musicSend.gain.value = 0.7;
  music.connect(musicSend).connect(conv);
  const magic = a.createGain();
  magic.connect(music);
  const shadow = a.createGain();
  shadow.gain.value = 0;
  const dark = a.createBiquadFilter(); // the shadow never gets bright
  dark.type = 'lowpass';
  dark.frequency.value = 1100;
  shadow.connect(dark).connect(music);
  const drone = a.createGain();
  drone.gain.value = 0;
  drone.connect(shadow);
  desk = { fx, music, magic, shadow, drone };
  return desk;
}

/* ---------- instruments ---------- */

/** A plain tone with a soft attack and a long fade. */
function tone(freq: number, dur: number, type: OscillatorType, vol: number, slide = 0, delay = 0): void {
  const d = getDesk();
  const a = ctx;
  if (!d || !a || save.sfxOff) return;
  const t0 = a.currentTime + delay;
  const o = a.createOscillator();
  const g = a.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t0);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t0 + dur);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(vol, t0 + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g).connect(d.fx);
  o.start(t0);
  o.stop(t0 + dur + 0.05);
}

/**
 * A bell (two sine waves, one shaking the other's pitch): celesta and glass with a whole ratio, wind chimes
 * and gongs with a broken one. The shaking fades faster than the note, so the sound gets rounder as it rings.
 */
function bell(dest: AudioNode, freq: number, t0: number, dur: number, vol: number, ratio = 3.5, bright = 1.6): void {
  const a = ctx!;
  const car = a.createOscillator();
  const mod = a.createOscillator();
  const mg = a.createGain();
  const g = a.createGain();
  car.frequency.value = freq;
  mod.frequency.value = freq * ratio;
  mg.gain.setValueAtTime(freq * bright, t0);
  mg.gain.exponentialRampToValueAtTime(freq * 0.05, t0 + dur * 0.5);
  mod.connect(mg).connect(car.frequency);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(vol, t0 + 0.006);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  car.connect(g).connect(dest);
  car.start(t0);
  mod.start(t0);
  car.stop(t0 + dur + 0.05);
  mod.stop(t0 + dur + 0.05);
}

/** A slow swelling chord voice: two slightly detuned waves through a soft filter, like distant strings or a choir. */
function pad(dest: AudioNode, freq: number, t0: number, dur: number, vol: number, cutoff: number, attack = 0.9): void {
  const a = ctx!;
  const f = a.createBiquadFilter();
  f.type = 'lowpass';
  f.frequency.value = cutoff;
  f.Q.value = 0.4;
  const g = a.createGain();
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(vol, t0 + attack);
  g.gain.setValueAtTime(vol, t0 + Math.max(attack, dur - 1.2));
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur + 0.8);
  f.connect(g).connect(dest);
  for (const [type, det] of [['triangle', -6], ['sine', 7]] as [OscillatorType, number][]) {
    const o = a.createOscillator();
    o.type = type;
    o.frequency.value = freq;
    o.detune.value = det;
    o.connect(f);
    o.start(t0);
    o.stop(t0 + dur + 0.9);
  }
}

/** The voice that sings the tune: a round wooden flute, with a breath of vibrato once the note has settled. */
function flute(dest: AudioNode, freq: number, t0: number, dur: number, vol: number): void {
  const a = ctx!;
  const g = a.createGain();
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(vol, t0 + 0.05);
  g.gain.setValueAtTime(vol, t0 + Math.max(0.06, dur - 0.08));
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur + 0.18);
  const lp = a.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.value = 2600;
  lp.connect(g).connect(dest);
  const vib = a.createOscillator();
  const vg = a.createGain();
  vib.frequency.value = 5.2;
  vg.gain.setValueAtTime(0, t0);
  vg.gain.linearRampToValueAtTime(freq * 0.006, t0 + Math.min(dur, 0.45));
  vib.connect(vg);
  vib.start(t0);
  vib.stop(t0 + dur + 0.25);
  for (const [type, mul, v] of [['sine', 1, 1], ['triangle', 2, 0.14]] as [OscillatorType, number, number][]) {
    const o = a.createOscillator();
    const og = a.createGain();
    o.type = type;
    o.frequency.value = freq * mul;
    og.gain.value = v;
    vg.connect(o.frequency);
    o.connect(og).connect(lp);
    o.start(t0);
    o.stop(t0 + dur + 0.25);
  }
}

/** A soft low note: the ground under the music. */
function bass(dest: AudioNode, freq: number, t0: number, dur: number, vol: number): void {
  const a = ctx!;
  const o = a.createOscillator();
  const g = a.createGain();
  o.type = 'sine';
  o.frequency.value = freq;
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(vol, t0 + 0.08);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g).connect(dest);
  o.start(t0);
  o.stop(t0 + dur + 0.05);
}

/** A muffled thump, like a machine working far away: felt more than heard. */
function thump(dest: AudioNode, t0: number, vol: number): void {
  const a = ctx!;
  const o = a.createOscillator();
  const g = a.createGain();
  o.type = 'sine';
  o.frequency.setValueAtTime(62, t0);
  o.frequency.exponentialRampToValueAtTime(38, t0 + 0.22);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(vol, t0 + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.32);
  o.connect(g).connect(dest);
  o.start(t0);
  o.stop(t0 + 0.4);
}

const hz = (midi: number) => 440 * 2 ** ((midi - 69) / 12);

/** Noise through a filter that opens or closes: thunder rolling away, a gust of wind. */
function rumble(dur: number, vol: number, from: number, to: number, attack = 0.02): void {
  const d = getDesk();
  const a = ctx;
  if (!d || !a || save.sfxOff) return;
  const t0 = a.currentTime;
  const buf = a.createBuffer(1, Math.ceil(a.sampleRate * dur), a.sampleRate);
  const ch = buf.getChannelData(0);
  for (let i = 0; i < ch.length; i++) ch[i] = Math.random() * 2 - 1;
  const src = a.createBufferSource();
  src.buffer = buf;
  const f = a.createBiquadFilter();
  f.type = 'lowpass';
  f.frequency.setValueAtTime(from, t0);
  f.frequency.exponentialRampToValueAtTime(to, t0 + dur);
  const g = a.createGain();
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(vol, t0 + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(f).connect(g).connect(d.fx);
  src.start(t0);
}

/**
 * Thunder. Near: the sky tears (a few sharp crackles), a deep boom you feel in the chest, then a long roll that
 * swells and fades more than once as it travels. Far away only the roll is left, low and slow.
 */
let thunderBuf: AudioBuffer | null = null;
let thunderAsked = false;
/** The recorded thunderclap, fetched once; until it is ready the drawn one below is used. */
function loadThunder(a: AudioContext): void {
  if (thunderAsked) return;
  thunderAsked = true;
  fetch('sfx/thunder.mp3')
    .then((r) => r.arrayBuffer())
    .then((b) => a.decodeAudioData(b))
    .then((b) => (thunderBuf = b))
    .catch(() => undefined);
}

function thunder(near: number): void {
  const d = getDesk();
  const a = ctx;
  if (!d || !a || save.sfxOff) return;
  loadThunder(a);
  if (thunderBuf) {
    // a real recording: far away it is quieter, lower and duller
    const src = a.createBufferSource();
    src.buffer = thunderBuf;
    src.playbackRate.value = 0.8 + 0.2 * near + Math.random() * 0.06;
    const f = a.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.value = 500 + 9000 * near * near;
    const g = a.createGain();
    g.gain.value = 0.25 + 0.75 * near;
    src.connect(f).connect(g).connect(d.fx);
    src.start();
    return;
  }
  const t0 = a.currentTime + 0.02;
  const vol = 0.1 + 0.3 * near;
  const dur = 3.2 + near * 2.6;
  // the roll: brown noise (deep, no hiss), darker and darker
  const buf = a.createBuffer(2, Math.ceil(a.sampleRate * dur), a.sampleRate);
  for (let c = 0; c < 2; c++) {
    const ch = buf.getChannelData(c);
    let v = 0;
    for (let i = 0; i < ch.length; i++) {
      v = (v + 0.02 * (Math.random() * 2 - 1)) / 1.02;
      ch[i] = v * 3.5;
    }
  }
  const src = a.createBufferSource();
  src.buffer = buf;
  const lp = a.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.setValueAtTime(260 + 1100 * near, t0);
  lp.frequency.exponentialRampToValueAtTime(70, t0 + dur);
  const g = a.createGain();
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.linearRampToValueAtTime(vol, t0 + (near > 0.55 ? 0.04 : 0.6));
  // it rolls: three or four swells, each weaker than the last
  const n = 3 + Math.floor(Math.random() * 2);
  for (let k = 1; k <= n; k++) {
    const at = t0 + (dur * k) / (n + 1.5);
    const left = 1 - k / (n + 1);
    g.gain.linearRampToValueAtTime(vol * left * 0.28, at - dur / (n + 1.5) / 2);
    g.gain.linearRampToValueAtTime(vol * left * (0.55 + Math.random() * 0.3), at);
  }
  g.gain.linearRampToValueAtTime(0.0001, t0 + dur);
  src.connect(lp).connect(g).connect(d.fx);
  src.start(t0);
  // the boom under it
  for (const [f0, f1, type, v] of [[72, 30, 'sine', 1], [144, 55, 'triangle', 0.35]] as [number, number, OscillatorType, number][]) {
    const o = a.createOscillator();
    const og = a.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f0, t0);
    o.frequency.exponentialRampToValueAtTime(f1, t0 + 1.3);
    og.gain.setValueAtTime(0.0001, t0);
    og.gain.exponentialRampToValueAtTime(vol * v * (0.4 + 0.6 * near), t0 + 0.03);
    og.gain.exponentialRampToValueAtTime(0.0001, t0 + 1.2 + near);
    o.connect(og).connect(d.fx);
    o.start(t0);
    o.stop(t0 + 2.4);
  }
  if (near < 0.55) return;
  // the tear: short bright crackles, close together
  const crack = a.createBuffer(1, Math.ceil(a.sampleRate * 0.1), a.sampleRate);
  const cd = crack.getChannelData(0);
  for (let i = 0; i < cd.length; i++) cd[i] = (Math.random() * 2 - 1) * (1 - i / cd.length) ** 2;
  let at = t0;
  for (let k = 0; k < 4 + Math.floor(Math.random() * 3); k++) {
    const s = a.createBufferSource();
    s.buffer = crack;
    s.playbackRate.value = 0.7 + Math.random() * 0.7;
    const bp = a.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 1800 + Math.random() * 2600;
    bp.Q.value = 0.7;
    const cg = a.createGain();
    cg.gain.value = vol * (0.5 + Math.random() * 0.5) * (k ? 0.6 : 1);
    s.connect(bp).connect(cg).connect(d.fx);
    s.start(at);
    at += 0.03 + Math.random() * 0.07;
  }
}

/** Rain that keeps falling: one loop of soft noise, louder or quieter. */
let rainLoop: { src: AudioBufferSourceNode; g: GainNode } | undefined;
function rain(vol: number): void {
  const d = getDesk();
  const a = ctx;
  if (!d || !a) return;
  if (vol <= 0 || save.sfxOff) {
    if (rainLoop) {
      const r = rainLoop;
      rainLoop = undefined;
      r.g.gain.setTargetAtTime(0.0001, a.currentTime, 0.3);
      r.src.stop(a.currentTime + 1.5);
    }
    return;
  }
  if (!rainLoop) {
    const buf = a.createBuffer(1, a.sampleRate * 2, a.sampleRate);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < ch.length; i++) ch[i] = Math.random() * 2 - 1;
    const src = a.createBufferSource();
    src.buffer = buf;
    src.loop = true;
    const f = a.createBiquadFilter();
    f.type = 'bandpass';
    f.frequency.value = 2400;
    f.Q.value = 0.4;
    const g = a.createGain();
    g.gain.value = 0.0001;
    src.connect(f).connect(g).connect(d.fx);
    src.start();
    rainLoop = { src, g };
  }
  rainLoop.g.gain.setTargetAtTime(vol, a.currentTime, 0.4);
}

/** Bells on the effects fader, now: for the chimes of magic, purification and new friends. */
function chime(midis: number[], gap: number, dur: number, vol: number, ratio = 3.5, bright = 1.6): void {
  const d = getDesk();
  if (!d || save.sfxOff) return;
  const t0 = ctx!.currentTime;
  midis.forEach((m, i) => bell(d.fx, hz(m), t0 + i * gap, dur, vol, ratio, bright));
}

/** Pleasant effects: rounded waves, never square or saw, a little reverb. */
export const sfx = {
  unlock: () => ac(),
  jump: () => tone(330, 0.14, 'triangle', 0.05, 260),
  magic: () => chime([84, 91], 0.04, 0.5, 0.045, 2, 1),
  voice: () => tone(440, 0.18, 'sine', 0.06, -60),
  hit: () => tone(260, 0.12, 'triangle', 0.05, -90),
  purify: () => chime([72, 76, 79, 84], 0.06, 0.9, 0.045),
  ally: () => chime([67, 72, 76, 79, 84], 0.08, 1.2, 0.05, 2, 1.2),
  hurt: () => tone(240, 0.3, 'triangle', 0.06, -120),
  pickup: () => chime([88], 0, 0.4, 0.04, 2, 0.8),
  blocked: () => tone(160, 0.2, 'sine', 0.06, -30),
  gate: () => chime([60, 64, 67, 72, 76, 79, 84], 0.1, 1.6, 0.045),
  click: () => tone(880, 0.06, 'sine', 0.03),
  /** Thunder: 1 right overhead, less for one far away. */
  thunder: (near = 1) => thunder(near),
  /** A gust of wind, rising. */
  gust: () => rumble(1.8, 0.09, 250, 1600, 0.7),
  /** Steady rain, from 0 (none) up. */
  rain,
  /** One sung note (a MIDI number), for the animals' calls. */
  note: (midi: number) => chime([midi], 0, 0.7, 0.05, 2, 1),
};

/* ---------- music ---------- */

interface Mood {
  root: number; // MIDI note of the scale's first degree
  scale: number[]; // semitones
  chords: number[]; // one scale degree per bar
  bpm: number;
  ratio: number; // the bells' colour: 2 glassy, 3.5 celesta, 1.41 wind chimes
  cutoff: number; // how bright the pads are
  arp: number[]; // the bells' pattern over a bar, as scale steps above the chord
}
const PENTA = [0, 2, 4, 7, 9];
const LYD = [0, 2, 4, 6, 7, 9, 11];
const DOR = [0, 2, 3, 5, 7, 9, 10];
const MAJ = [0, 2, 4, 5, 7, 9, 11];
const MIN = [0, 2, 3, 5, 7, 8, 10];
const UP = [0, 2, 4, 6, 4, 2, 4, 7];
const WAVE = [0, 4, 2, 6, 4, 2, 7, 4];
const MOODS: Record<string, Mood> = {
  title: { root: 57, scale: LYD, chords: [0, 1, 5, 4], bpm: 72, ratio: 3.5, cutoff: 1600, arp: UP },
  prologue: { root: 55, scale: LYD, chords: [0, 1, 0, 4], bpm: 64, ratio: 2, cutoff: 1300, arp: WAVE },
  jungle: { root: 55, scale: DOR, chords: [0, 3, 5, 4], bpm: 88, ratio: 3.5, cutoff: 1800, arp: UP },
  coast: { root: 52, scale: MAJ, chords: [0, 3, 5, 4], bpm: 84, ratio: 2, cutoff: 1500, arp: WAVE },
  savanna: { root: 60, scale: PENTA, chords: [0, 3, 2, 0], bpm: 92, ratio: 3.5, cutoff: 1900, arp: UP },
  desert: { root: 50, scale: DOR, chords: [0, 4, 3, 6], bpm: 76, ratio: 1.41, cutoff: 1300, arp: WAVE },
  oldtown: { root: 48, scale: MIN, chords: [0, 5, 3, 4], bpm: 70, ratio: 2, cutoff: 1200, arp: WAVE },
  valley: { root: 53, scale: MAJ, chords: [0, 3, 4, 3], bpm: 86, ratio: 3.5, cutoff: 1800, arp: UP },
  sea: { root: 50, scale: LYD, chords: [0, 4, 5, 3], bpm: 66, ratio: 2, cutoff: 1400, arp: WAVE },
  rainforest: { root: 53, scale: DOR, chords: [0, 3, 4, 5], bpm: 90, ratio: 3.5, cutoff: 1700, arp: UP },
  marsh: { root: 55, scale: PENTA, chords: [0, 2, 3, 1], bpm: 68, ratio: 1.41, cutoff: 1200, arp: WAVE },
  arctic: { root: 62, scale: LYD, chords: [0, 4, 2, 5], bpm: 62, ratio: 2, cutoff: 2200, arp: UP },
  island: { root: 57, scale: MAJ, chords: [0, 4, 3, 5], bpm: 94, ratio: 3.5, cutoff: 1700, arp: UP },
  reef: { root: 48, scale: LYD, chords: [0, 3, 1, 4], bpm: 58, ratio: 2, cutoff: 1100, arp: WAVE },
  ruins: { root: 50, scale: DOR, chords: [0, 5, 3, 4], bpm: 60, ratio: 1.41, cutoff: 1100, arp: WAVE },
  space: { root: 45, scale: LYD, chords: [0, 2, 4, 1], bpm: 54, ratio: 2, cutoff: 1500, arp: UP },
  mountain: { root: 55, scale: MAJ, chords: [0, 4, 5, 3], bpm: 80, ratio: 3.5, cutoff: 1900, arp: UP },
  cave: { root: 50, scale: MIN, chords: [0, 5, 2, 4], bpm: 60, ratio: 2, cutoff: 1000, arp: WAVE },
  sewer: { root: 47, scale: DOR, chords: [0, 3, 0, 4], bpm: 66, ratio: 1.41, cutoff: 1000, arp: WAVE },
};

/** A note of a tune: the scale degree it sings and how many eighths it lasts. */
type Note = { deg: number; len: number };
const RHYTHMS = [[4, 4], [2, 2, 4], [3, 1, 4], [2, 2, 2, 2], [4, 2, 2], [6, 2], [3, 1, 2, 2], [2, 4, 2]];
const tunes: Record<string, (Note | undefined)[][]> = {};

/**
 * The tune of a place: written once from its name, so it is always the same one and you come to know it. Sixteen
 * bars: a call and its answer, the call again and a close (A B A C), four bars of rest where the harp plays alone,
 * then call and close once more. Each bar starts on a note of its chord and moves by step, with a leap now and then.
 */
function tuneOf(key: string, m: Mood): (Note | undefined)[][] {
  if (tunes[key]) return tunes[key];
  let seed = 7;
  for (const ch of key) seed = (seed * 31 + ch.charCodeAt(0)) >>> 0;
  const r = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const near = (chord: number, to: number) => [0, 2, 4, 7, 9].map((k) => chord + k).reduce((a, b) => (Math.abs(b - to) < Math.abs(a - to) ? b : a));
  let prev = 4;
  let dir = 1;
  const bar = (chord: number, close: boolean): (Note | undefined)[] => {
    const out: (Note | undefined)[] = Array(8).fill(undefined);
    const rh = close ? [2, 2, 4] : RHYTHMS[Math.floor(r() * RHYTHMS.length)];
    let at = 0;
    rh.forEach((len, k) => {
      let deg: number;
      if (k === 0 || (close && k === rh.length - 1) || r() < 0.2) deg = near(chord, prev + (k === 0 ? 0 : dir * 2));
      else {
        if (r() < 0.35) dir = -dir;
        deg = prev + dir;
      }
      // the tune stays within an octave and a half
      if (deg > chord + 9 || deg > 11) (deg -= 2), (dir = -1);
      if (deg < 0) (deg += 2), (dir = 1);
      out[at] = { deg, len };
      prev = deg;
      at += len;
    });
    return out;
  };
  const c = m.chords;
  const A = [bar(c[0], false), bar(c[1], false)];
  const B = [bar(c[2], false), bar(c[3], false)];
  const C = [bar(c[2], false), bar(c[3], true)];
  const rest: (Note | undefined)[] = Array(8).fill(undefined);
  return (tunes[key] = [...A, ...B, ...A, ...C, rest, rest, rest, rest, ...A, ...C]);
}

let mood: Mood | null = null;
let moodKey = '';
let nextAt = 0;
let step = 0;
let timer = 0;
let shadowAmt = 0;
let bloomAmt = 0.3;
let droneOsc: OscillatorNode[] = [];

function note(m: Mood, degree: number, octave = 0): number {
  const n = m.scale.length;
  return hz(m.root + m.scale[((degree % n) + n) % n] + 12 * (Math.floor(degree / n) + octave));
}

/** The shadow's held note: two low waves a hair apart, so it slowly beats; it changes root with the place. */
function startDrone(m: Mood): void {
  const d = desk!;
  const a = ctx!;
  for (const o of droneOsc) o.stop();
  droneOsc = [];
  const lp = a.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.value = 220;
  lp.connect(d.drone);
  for (const [f, type] of [[hz(m.root - 24), 'triangle'], [hz(m.root - 24) * 1.004, 'triangle'], [hz(m.root - 17), 'sine']] as [number, OscillatorType][]) {
    const o = a.createOscillator();
    const g = a.createGain();
    o.type = type;
    o.frequency.value = f;
    g.gain.value = 0.05;
    o.connect(g).connect(lp);
    o.start();
    droneOsc.push(o);
  }
}

// When the sound was taken away and does not come back by itself (the clock of the context stands still), the
// next touch builds it anew: on phones that is the only moment a sound is allowed to start.
let stuckSince = 0;
let lastClock = -1;
function rebuild(): void {
  const old = ctx;
  ctx = null;
  desk = null;
  droneOsc = [];
  stuckSince = 0;
  lastClock = -1;
  nextAt = 0;
  void old?.close().catch(() => {});
  if (mood && getDesk()) startDrone(mood);
}

/** Schedules the next moments of both layers. */
function schedule(): void {
  const a = ctx;
  const d = desk;
  if (a && !document.hidden) {
    if (a.state === 'running' && a.currentTime !== lastClock) {
      lastClock = a.currentTime;
      stuckSince = 0;
    } else {
      stuckSince ||= performance.now();
      if (a.state !== 'running') void a.resume().catch(() => {});
    }
  }
  if (!a || !d || !mood || a.state !== 'running') return;
  const quiet = document.hidden || save.musicOff;
  d.music.gain.setTargetAtTime(quiet ? 0 : 0.9, a.currentTime, 0.3);
  if (quiet) return;
  // the mix follows the game slowly, never in jumps
  d.magic.gain.setTargetAtTime(1 - 0.55 * shadowAmt, a.currentTime, 0.8);
  d.shadow.gain.setTargetAtTime(shadowAmt, a.currentTime, 0.8);
  d.drone.gain.setTargetAtTime(shadowAmt > 0.04 ? 1 : 0, a.currentTime, 1.2);
  const m = mood;
  const eighth = 30 / m.bpm;
  if (nextAt < a.currentTime) nextAt = a.currentTime + 0.05;
  while (nextAt < a.currentTime + 0.5) {
    const bar = Math.floor(step / 8) % m.chords.length;
    const chord = m.chords[bar];
    const i = step % 8;
    const t0 = nextAt;
    // magic: a pad and a bass under every bar, bells that ripple, a melody that grows as the colour returns
    // magic: strings and a bass under every bar, a harp that ripples, and the tune of the place on a flute
    if (i === 0) {
      for (const k of [0, 2, 4]) pad(d.magic, note(m, chord + k), t0, eighth * 8, 0.018, m.cutoff);
      bass(d.magic, note(m, chord, -1), t0, eighth * 3.6, 0.065);
    }
    if (i === 4) bass(d.magic, note(m, chord + 4, -1), t0, eighth * 3.6, 0.04);
    // the harp: every other eighth while the place is grey, every eighth as the colour returns
    if (i % 2 === 0 || bloomAmt > 0.55) bell(d.magic, note(m, chord + m.arp[i]), t0, eighth * 5, i % 2 ? 0.009 : 0.015, m.ratio, 1.1);
    const sung = tuneOf(moodKey, m)[Math.floor(step / 8) % 16][i];
    if (sung) {
      // the flute sings it; in the last four bars a celesta answers an octave above
      const high = Math.floor(step / 8) % 16 >= 12;
      const oct = m.root >= 56 ? 0 : 1;
      if (high) bell(d.magic, note(m, sung.deg, oct + 1), t0, eighth * (sung.len + 2), 0.02, 3.5, 1.2);
      else flute(d.magic, note(m, sung.deg, oct), t0, eighth * sung.len * 0.92, 0.026 + 0.016 * bloomAmt);
    }
    if (bloomAmt > 0.6 && i % 2 === 1 && Math.random() < 0.1) bell(d.magic, note(m, chord + [0, 2, 4][Math.floor(Math.random() * 3)], 2), t0, eighth * 6, 0.008, 2, 0.6); // sparkles, always in the chord
    // shadow: slow dissonant swells and a far, muffled pulse; nothing sudden
    if (shadowAmt > 0.05) {
      if (i === 0 && bar % 2 === 0) {
        // dark, not harsh: the low root with a minor third, then with a bare fifth
        pad(d.shadow, hz(m.root - 12), t0, eighth * 15, 0.03, 600, 2.4);
        pad(d.shadow, hz(m.root - 12 + (bar % 4 === 0 ? 3 : 7)), t0 + eighth * 2, eighth * 13, 0.022, 600, 2.4);
      }
      if (i % 4 === 0) thump(d.shadow, t0, 0.1);
      if (i === 6 && bar % 2 === 1) bell(d.shadow, hz(m.root - 5), t0, eighth * 10, 0.018, 2, 1); // a low bell, far away
    }
    nextAt += eighth;
    step++;
  }
}

export const music = {
  /** Starts the music of a place (a theme key, 'title' or 'prologue'); the same one already playing just goes on. */
  play(key: string): void {
    if (key === moodKey) return;
    moodKey = key;
    mood = MOODS[key] ?? MOODS.title;
    step = 0;
    nextAt = 0;
    shadowAmt = 0;
    bloomAmt = 0.4;
    if (!getDesk()) return;
    startDrone(mood);
    if (!timer) timer = window.setInterval(schedule, 100);
  },
  /**
   * How the level feels right now: `shadow` 0–1 (monsters near, a boss), `bloom` 0–1 (how much colour has come
   * back: the magic layer gets richer).
   */
  mix(shadow: number, bloom: number): void {
    shadowAmt = Math.max(0, Math.min(1, shadow));
    bloomAmt = Math.max(0, Math.min(1, bloom));
  },
};

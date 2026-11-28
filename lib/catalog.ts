import { FsAction, sampleFunscript } from './funscript';

export type Kind = 'pattern' | 'audio' | 'funscript';
export type CatalogItem = {
  id: string;
  kind: Kind;
  title: string;
  author: string;
  description: string;
  durationSec: number;
  tags: string[];
  intensity: 1 | 2 | 3;
  loop: boolean;
  sample: (t: number) => { a: number; b: number };
};

const TAU = Math.PI * 2;
const c01 = (v: number) => Math.min(1, Math.max(0, v));
const sm = (x: number) => {
  const c = c01(x);
  return c * c * (3 - 2 * c);
};
const frac = (x: number) => ((x % 1) + 1) % 1;

// ---------- Patterns ----------
const patterns: CatalogItem[] = [
  {
    id: 'pat-slow-tide', kind: 'pattern', title: 'Slow Tide', author: 'Starter library',
    description: 'Two channels breathing in opposite phase, one full wave every five seconds.',
    durationSec: 20, tags: ['gentle', 'waves', 'relax'], intensity: 1, loop: true,
    sample: (t) => ({ a: 0.25 + 0.6 * (0.5 + 0.5 * Math.sin(TAU * 0.2 * t)), b: 0.25 + 0.6 * (0.5 + 0.5 * Math.sin(TAU * 0.2 * t + Math.PI)) }),
  },
  {
    id: 'pat-heartbeat', kind: 'pattern', title: 'Heartbeat', author: 'Starter library',
    description: 'A double-thump at 66 bpm that settles into your pulse.',
    durationSec: 20, tags: ['pulse', 'steady', 'gentle'], intensity: 1, loop: true,
    sample: (t) => {
      const p = frac(t * 1.1);
      const thump = Math.exp(-Math.pow((p - 0.05) * 14, 2)) + 0.7 * Math.exp(-Math.pow((p - 0.28) * 14, 2));
      return { a: 0.15 + 0.8 * c01(thump), b: 0.1 + 0.6 * c01(thump) };
    },
  },
  {
    id: 'pat-ripple-rain', kind: 'pattern', title: 'Ripple Rain', author: 'Starter library',
    description: 'Small bursts landing on alternating channels, like rain on water.',
    durationSec: 24, tags: ['tingly', 'alternating', 'bursts'], intensity: 2, loop: true,
    sample: (t) => {
      const x = frac(t * 3);
      const side = Math.floor(t * 3) % 2 === 0;
      const hit = Math.exp(-x * 5);
      return { a: 0.2 + (side ? 0.7 * hit : 0.15), b: 0.2 + (side ? 0.15 : 0.7 * hit) };
    },
  },
  {
    id: 'pat-edge-walker', kind: 'pattern', title: 'Edge Walker', author: 'Starter library',
    description: 'A 20 second climb that drops away right before the top. Over and over.',
    durationSec: 24, tags: ['tease', 'build', 'denial'], intensity: 2, loop: true,
    sample: (t) => {
      const p = (t % 24) / 24;
      const v = p < 0.85 ? 0.15 + 0.8 * sm(p / 0.85) : 0.15;
      return { a: v, b: v * (0.8 + 0.2 * Math.sin(TAU * 0.5 * t)) };
    },
  },
  {
    id: 'pat-pendulum', kind: 'pattern', title: 'Pendulum', author: 'Starter library',
    description: 'Intensity swings from one channel to the other in a smooth triangle.',
    durationSec: 16, tags: ['sweep', 'alternating'], intensity: 2, loop: true,
    sample: (t) => {
      const tri = Math.abs(2 * frac(t * 0.5) - 1);
      return { a: 0.15 + 0.75 * tri, b: 0.15 + 0.75 * (1 - tri) };
    },
  },
  {
    id: 'pat-velvet-roll', kind: 'pattern', title: 'Velvet Roll', author: 'Starter library',
    description: 'Rolling swells that rise slowly and release quickly.',
    durationSec: 30, tags: ['rolling', 'smooth', 'deep'], intensity: 2, loop: true,
    sample: (t) => {
      const f = (x: number) => {
        const p = frac(x);
        return p < 0.7 ? sm(p / 0.7) : 1 - 0.85 * sm((p - 0.7) / 0.3);
      };
      return { a: 0.2 + 0.7 * f(t / 6), b: 0.2 + 0.7 * f(t / 6 + 0.5) };
    },
  },
  {
    id: 'pat-staircase', kind: 'pattern', title: 'Staircase', author: 'Starter library',
    description: 'Eight steps up, four seconds each, then a soft reset.',
    durationSec: 36, tags: ['build', 'steady', 'steps'], intensity: 2, loop: true,
    sample: (t) => {
      const step = Math.floor((t % 36) / 4.5);
      const v = 0.18 + step * 0.1;
      return { a: c01(v), b: c01(v - 0.04 + 0.08 * Math.sin(TAU * 0.4 * t)) };
    },
  },
  {
    id: 'pat-storm', kind: 'pattern', title: 'Electric Storm', author: 'Starter library',
    description: 'Crackling, unpredictable bursts with quiet gaps between.',
    durationSec: 40, tags: ['chaotic', 'intense', 'bursts'], intensity: 3, loop: true,
    sample: (t) => {
      const g = (k: number) => c01(0.5 + 0.9 * (Math.sin(t * 2.3 + k) * Math.sin(t * 0.7 + k * 1.9) + 0.35 * Math.sin(t * 7.1 + k)));
      return { a: 0.1 + 0.85 * g(0), b: 0.1 + 0.85 * g(2.4) };
    },
  },
];

// ---------- Audio envelopes ----------
const kick = (t: number, bpm: number) => Math.exp(-frac((t * bpm) / 60) * 6);
const audio: CatalogItem[] = [
  {
    id: 'aud-deep-breath', kind: 'audio', title: 'Deep Breath Drone', author: 'Starter library',
    description: 'A slow drone with a low throb underneath. Follows a 4-in, 6-out breathing envelope.',
    durationSec: 120, tags: ['ambient', 'drone', 'relax'], intensity: 1, loop: true,
    sample: (t) => {
      const breath = frac(t / 10) < 0.4 ? sm(frac(t / 10) / 0.4) : 1 - sm((frac(t / 10) - 0.4) / 0.6);
      const throb = 0.5 + 0.5 * Math.sin(TAU * 1.2 * t);
      return { a: 0.2 + 0.55 * breath, b: 0.15 + 0.35 * breath * throb };
    },
  },
  {
    id: 'aud-four-floor', kind: 'audio', title: 'Four on the Floor', author: 'Starter library',
    description: '124 bpm kick drives channel A, off-beat hats drive channel B.',
    durationSec: 180, tags: ['dance', 'beat', 'rhythmic'], intensity: 3, loop: true,
    sample: (t) => {
      const hat = Math.exp(-frac((t * 124) / 60 + 0.5) * 9);
      return { a: 0.1 + 0.85 * kick(t, 124), b: 0.1 + 0.6 * hat };
    },
  },
  {
    id: 'aud-late-night', kind: 'audio', title: 'Lo-fi Late Night', author: 'Starter library',
    description: 'A lazy 78 bpm swung groove with soft dynamics.',
    durationSec: 180, tags: ['lofi', 'swing', 'gentle'], intensity: 1, loop: true,
    sample: (t) => {
      const beat = (t * 78) / 60;
      const swing = Math.exp(-frac(beat) * 5) * 0.8 + 0.4 * Math.exp(-frac(beat + 0.33) * 6);
      return { a: 0.15 + 0.6 * c01(swing), b: 0.2 + 0.3 * (0.5 + 0.5 * Math.sin(TAU * t / 12)) };
    },
  },
  {
    id: 'aud-drop-build', kind: 'audio', title: 'Bass Drop Build', author: 'Starter library',
    description: 'A 32 second riser that tightens up, then drops into a heavy low pulse.',
    durationSec: 48, tags: ['build', 'drop', 'intense'], intensity: 3, loop: true,
    sample: (t) => {
      const c = t % 48;
      if (c < 32) {
        const p = c / 32;
        const rate = 1 + p * 7;
        const flick = 0.5 + 0.5 * Math.sin(TAU * rate * c);
        return { a: 0.15 + 0.6 * p * (0.5 + 0.5 * flick), b: 0.1 + 0.7 * p * flick };
      }
      if (c < 33) return { a: 0, b: 0 };
      return { a: 0.3 + 0.65 * kick(c, 70), b: 0.2 + 0.4 * kick(c, 70) };
    },
  },
  {
    id: 'aud-asmr-pulse', kind: 'audio', title: 'ASMR Pulse', author: 'Starter library',
    description: 'Whisper-soft taps that drift between channels at irregular intervals.',
    durationSec: 90, tags: ['asmr', 'soft', 'tingly'], intensity: 1, loop: true,
    sample: (t) => {
      const g = (k: number) => Math.pow(c01(Math.sin(t * 1.9 + k) * Math.sin(t * 0.43 + k * 2)), 2);
      return { a: 0.12 + 0.55 * g(0), b: 0.12 + 0.55 * g(1.7) };
    },
  },
];

// ---------- Funscripts ----------
function strokes(duration: number, period: (t: number) => number, amp: (t: number) => number = () => 1, low = 0): FsAction[] {
  const actions: FsAction[] = [{ at: 0, pos: low }];
  let t = 0;
  let up = true;
  while (t < duration) {
    t += Math.max(0.2, period(t) / 2);
    actions.push({ at: Math.round(t * 1000), pos: up ? Math.round(100 * c01(amp(t))) : low });
    up = !up;
  }
  return actions;
}

export function itemFromActions(id: string, title: string, actions: FsAction[], author = 'Imported'): CatalogItem {
  const dur = Math.max(1, actions[actions.length - 1].at / 1000);
  return {
    id, kind: 'funscript', title, author,
    description: `${actions.length.toLocaleString()} actions · funscript position drives channel A, stroke speed drives channel B.`,
    durationSec: dur, tags: ['imported'], intensity: 2, loop: false,
    sample: (t) => {
      const { pos, vel } = sampleFunscript(actions, t * 1000);
      return { a: 0.1 + 0.85 * pos, b: 0.1 + 0.85 * vel };
    },
  };
}

const scripts: { id: string; title: string; desc: string; tags: string[]; intensity: 1 | 2 | 3; actions: FsAction[] }[] = [
  { id: 'fs-steady', title: 'Steady Rhythm', desc: 'Even, unhurried strokes for four minutes.', tags: ['steady', 'gentle'], intensity: 1, actions: strokes(240, () => 1.6, () => 0.75) },
  { id: 'fs-slow-build', title: 'Slow Build', desc: 'Strokes quicken from 3 s to 0.6 s over six minutes.', tags: ['build', 'tempo'], intensity: 2, actions: strokes(360, (t) => 3 - 2.4 * (t / 360), (t) => 0.55 + 0.4 * (t / 360)) },
  { id: 'fs-tease-deny', title: 'Tease & Deny', desc: 'Thirty seconds of rhythm, ten seconds of slow near-stillness.', tags: ['tease', 'denial'], intensity: 2, actions: strokes(300, (t) => (t % 40 < 30 ? 1.1 : 3.6), (t) => (t % 40 < 30 ? 0.9 : 0.35)) },
  { id: 'fs-long-strokes', title: 'Long Strokes', desc: 'Deep, full-range strokes that vary in depth.', tags: ['deep', 'smooth'], intensity: 1, actions: strokes(300, () => 2.4, (t) => 0.7 + 0.3 * Math.sin(t / 7)) },
  { id: 'fs-frantic', title: 'Frantic Finish', desc: 'Two minutes of fast, urgent strokes.', tags: ['fast', 'intense'], intensity: 3, actions: strokes(120, (t) => 0.5 - 0.15 * Math.sin(t / 5), () => 0.95) },
  { id: 'fs-varied', title: 'Varied Session', desc: 'Tempo drifts between slow and quick every half minute.', tags: ['varied', 'tempo'], intensity: 2, actions: strokes(420, (t) => 1.2 + 1.0 * Math.sin((t / 30) * Math.PI), (t) => 0.65 + 0.3 * Math.sin(t / 3)) },
];

const funscripts: CatalogItem[] = scripts.map((s) => ({ ...itemFromActions(s.id, s.title, s.actions, 'Starter library'), description: s.desc, tags: s.tags, intensity: s.intensity }));

export const CATALOG: CatalogItem[] = [...patterns, ...audio, ...funscripts];

import type { Frame } from './engine';

/**
 * "Slow Burn" — a composed session shaped around what the best-loved community
 * patterns have in common: a patient warm-up, channels that move against each other,
 * teasing swells, long rolling waves, a fluttering crescendo and a soft come-down.
 */
export type PhaseStyle = 'sway' | 'ripple' | 'tease' | 'roll' | 'flutter';
export type Phase = {
  name: string;
  blurb: string;
  dur: number;
  from: number;
  to: number;
  rate: number;
  style: PhaseStyle;
};

export const PHASES: Phase[] = [
  { name: 'Awakening', blurb: 'Slow, warm waves that melt the tension.', dur: 60, from: 0.16, to: 0.3, rate: 0.22, style: 'sway' },
  { name: 'Rising Tide', blurb: 'Interlacing ripples start to climb.', dur: 90, from: 0.3, to: 0.5, rate: 0.38, style: 'ripple' },
  { name: 'Tease', blurb: 'Swelling and receding, just out of reach.', dur: 75, from: 0.4, to: 0.6, rate: 0.125, style: 'tease' },
  { name: 'Rolling Deep', blurb: 'Long rolling swells with a soft release.', dur: 105, from: 0.5, to: 0.68, rate: 0.3, style: 'roll' },
  { name: 'Crescendo', blurb: 'Fluttering, building toward the peak.', dur: 60, from: 0.62, to: 0.88, rate: 0.5, style: 'flutter' },
  { name: 'Afterglow', blurb: 'A slow, soothing come-down.', dur: 60, from: 0.28, to: 0.12, rate: 0.2, style: 'sway' },
];

export const CYCLE = PHASES.reduce((s, p) => s + p.dur, 0);

const TAU = Math.PI * 2;
const smooth = (x: number) => {
  const c = Math.min(1, Math.max(0, x));
  return c * c * (3 - 2 * c);
};
const noise = (t: number, k: number) =>
  0.5 * Math.sin(t * 1.7 + k) + 0.3 * Math.sin(t * 0.63 + k * 2.1) + 0.2 * Math.sin(t * 2.9 + k * 0.7);

export function phaseAt(t: number) {
  const c = t % CYCLE;
  let acc = 0;
  for (let i = 0; i < PHASES.length; i++) {
    const ph = PHASES[i];
    if (c < acc + ph.dur) return { index: i, phase: ph, p: (c - acc) / ph.dur, cycle: Math.floor(t / CYCLE), into: c - acc };
    acc += ph.dur;
  }
  return { index: 0, phase: PHASES[0], p: 0, cycle: 0, into: 0 };
}

export function pleasureFrame(t: number, bias = 1): Frame {
  const { phase, p } = phaseAt(t);
  const level = (phase.from + (phase.to - phase.from) * smooth(p)) * bias;
  const r = phase.rate;
  let a = 0.7;
  let b = 0.7;
  switch (phase.style) {
    case 'sway':
      a = 0.72 + 0.28 * Math.sin(TAU * r * t);
      b = 0.72 + 0.28 * Math.sin(TAU * r * t + Math.PI);
      break;
    case 'ripple': {
      const x = 0.5 + 0.5 * Math.sin(TAU * r * t);
      const y = 0.5 + 0.5 * Math.sin(TAU * r * t * 1.5 + 1.6);
      a = 0.45 + 0.55 * x;
      b = 0.45 + 0.55 * y;
      break;
    }
    case 'tease': {
      const e = (k: number) => Math.pow(0.5 + 0.5 * Math.sin(TAU * r * t - Math.PI / 2 + k), 1.6);
      a = 0.25 + 0.75 * e(0);
      b = 0.25 + 0.75 * e(1.1);
      break;
    }
    case 'roll': {
      const f = (x: number) => {
        const ph = ((x % 1) + 1) % 1;
        return ph < 0.72 ? smooth(ph / 0.72) : 1 - 0.85 * smooth((ph - 0.72) / 0.28);
      };
      a = 0.2 + 0.8 * f(r * t);
      b = 0.2 + 0.8 * f(r * t + 0.5);
      break;
    }
    case 'flutter': {
      const swell = 0.7 + 0.3 * Math.sin(TAU * 0.12 * t);
      const fl = (k: number) => 0.55 + 0.45 * Math.sin(TAU * (2.2 + p * 2) * t + k);
      a = swell * fl(0);
      b = swell * fl(2.2);
      break;
    }
  }
  const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
  return {
    a: clamp01(level * a * (1 + 0.06 * noise(t, 0))),
    b: clamp01(level * b * (1 + 0.06 * noise(t, 3))),
  };
}

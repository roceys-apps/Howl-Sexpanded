import type { Frame } from './engine';

export type HHState = 'heaven' | 'hell' | 'surge';
export type HHEvent = { id: number; at: number; kind: 'blank' | 'boost' | 'spike'; dur: number; amount?: number };
export type HHConfig = { boost: number; spike: number };

const rand = (lo: number, hi: number) => lo + Math.random() * (hi - lo);

/**
 * Wraps a base pleasure frame with the Heaven/Hell twists:
 *  - blank sections of 1-5 s, spaced 5-60 s apart (hell)
 *  - an occasional 1-3 s volume boost (default +10) that eases back to normal
 *  - an occasional sharp spike
 */
export class HeavenHellScheduler {
  events: HHEvent[] = [];
  counts = { blank: 0, boost: 0, spike: 0 };
  private nextBlank = 0;
  private blankStart = 0;
  private blankEnd = 0;
  private nextBoost = 0;
  private boostStart = 0;
  private boostEnd = 0;
  private nextSpike = 0;
  private spikeEnd = 0;
  private id = 0;

  constructor(private cfg: () => HHConfig) {
    this.reset();
  }

  reset() {
    this.events = [];
    this.counts = { blank: 0, boost: 0, spike: 0 };
    this.nextBlank = rand(5, 60);
    this.blankStart = 0;
    this.blankEnd = 0;
    this.nextBoost = rand(25, 90);
    this.boostStart = 0;
    this.boostEnd = 0;
    this.nextSpike = rand(30, 100);
    this.spikeEnd = 0;
  }

  private log(kind: HHEvent['kind'], at: number, dur: number, amount?: number) {
    this.counts[kind]++;
    this.events = [{ id: ++this.id, at, kind, dur, amount }, ...this.events].slice(0, 8);
  }

  step(t: number): { gate: number; boost: number; state: HHState } {
    const cfg = this.cfg();

    if (t >= this.nextBlank && t >= this.blankEnd) {
      const dur = rand(1, 5);
      this.blankStart = t;
      this.blankEnd = t + dur;
      this.nextBlank = this.blankEnd + rand(5, 60);
      this.log('blank', t, dur);
    }
    const inBlank = t < this.blankEnd;

    if (!inBlank && t >= this.nextBoost && t >= this.boostEnd) {
      const dur = rand(1, 3);
      this.boostStart = t;
      this.boostEnd = t + dur;
      this.nextBoost = this.boostEnd + rand(30, 90);
      this.log('boost', t, dur, cfg.boost);
    }
    if (!inBlank && t >= this.nextSpike && t >= this.spikeEnd) {
      const dur = rand(0.25, 0.45);
      this.spikeEnd = t + dur;
      this.nextSpike = this.spikeEnd + rand(25, 75);
      this.log('spike', t, dur, cfg.spike);
    }

    let gate = 1;
    if (inBlank) {
      const fadeIn = Math.min(1, (t - this.blankStart) / 0.15);
      const fadeOut = Math.min(1, (this.blankEnd - t) / 0.25);
      gate = 1 - Math.min(fadeIn, fadeOut);
    }

    let boost = 0;
    if (t < this.boostEnd) {
      const env = Math.min(1, Math.max(0, Math.min((t - this.boostStart) / 0.2, (this.boostEnd - t) / 0.5)));
      boost += cfg.boost * env;
    }
    const spiking = t < this.spikeEnd;
    if (spiking) boost += cfg.spike;

    const state: HHState = inBlank ? 'hell' : boost > 0 ? 'surge' : 'heaven';
    return { gate, boost, state };
  }
}

export function applyTwists(base: Frame, twist: { gate: number; boost: number }): Frame {
  return { ...base, gate: twist.gate, boost: twist.boost };
}

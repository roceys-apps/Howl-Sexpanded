import { useCallback, useEffect, useRef, useState } from 'react';
import { useApp } from './store';

/** shape values are 0..1; boost is in device points (0-100 scale); gate 0..1 multiplies everything. */
export type Frame = { a: number; b: number; boost?: number; gate?: number };
export type Generator = (t: number, dt: number) => Frame;
export type Point = { a: number; b: number };

export const TICK_MS = 100;
export const HISTORY = 120;

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

export function useSession(generate: Generator, onReset?: () => void) {
  const { settings, sendOutput } = useApp();
  const [running, setRunning] = useState(false);
  const [gain, setGain] = useState(70);
  const [elapsed, setElapsed] = useState(0);
  const [out, setOut] = useState<Point>({ a: 0, b: 0 });
  const [history, setHistory] = useState<Point[]>([]);

  const genRef = useRef(generate);
  genRef.current = generate;
  const resetRef = useRef(onReset);
  resetRef.current = onReset;
  const settingsRef = useRef(settings);
  settingsRef.current = settings;
  const gainRef = useRef(gain);
  gainRef.current = gain;
  const sendRef = useRef(sendOutput);
  sendRef.current = sendOutput;
  const tRef = useRef(0);
  const histRef = useRef<Point[]>([]);

  useEffect(() => {
    if (!running) return;
    let last = Date.now();
    const id = setInterval(() => {
      const now = Date.now();
      const dt = Math.min(0.5, (now - last) / 1000);
      last = now;
      tRef.current += dt;
      const f = genRef.current(tRef.current, dt);
      const g = gainRef.current / 100;
      const gate = f.gate ?? 1;
      const boost = f.boost ?? 0;
      const { maxA, maxB } = settingsRef.current;
      const calc = (shape: number, limit: number) =>
        clamp((clamp(shape, 0, 1) * g * limit + boost) * gate, 0, limit);
      const p = { a: calc(f.a, maxA), b: calc(f.b, maxB) };
      sendRef.current(p.a, p.b);
      histRef.current = [...histRef.current.slice(-(HISTORY - 1)), p];
      setHistory(histRef.current);
      setOut(p);
      setElapsed(tRef.current);
    }, TICK_MS);
    return () => clearInterval(id);
  }, [running]);

  useEffect(
    () => () => {
      sendRef.current(0, 0);
    },
    []
  );

  const start = useCallback(() => {
    tRef.current = 0;
    histRef.current = [];
    setHistory([]);
    setElapsed(0);
    resetRef.current?.();
    setRunning(true);
  }, []);

  const stop = useCallback(() => {
    setRunning(false);
    setOut({ a: 0, b: 0 });
    histRef.current = [];
    setHistory([]);
    sendRef.current(0, 0);
  }, []);

  const toggle = useCallback(() => (running ? stop() : start()), [running, start, stop]);

  return { running, start, stop, toggle, gain, setGain, elapsed, out, history, limits: settings };
}

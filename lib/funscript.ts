export type FsAction = { at: number; pos: number };

export function parseFunscript(json: any): FsAction[] {
  const raw = json && Array.isArray(json.actions) ? json.actions : null;
  if (!raw) throw new Error('This file is not a funscript (no "actions" list).');
  const actions: FsAction[] = raw
    .filter((a: any) => a && typeof a.at === 'number' && typeof a.pos === 'number')
    .map((a: any) => ({ at: a.at, pos: Math.max(0, Math.min(100, a.pos)) }))
    .sort((x: FsAction, y: FsAction) => x.at - y.at);
  if (actions.length < 2) throw new Error('This funscript has too few actions.');
  return actions;
}

/** Returns position (0..1) and normalised speed (0..1) at time tMs. */
export function sampleFunscript(actions: FsAction[], tMs: number): { pos: number; vel: number } {
  const n = actions.length;
  if (tMs <= actions[0].at) return { pos: actions[0].pos / 100, vel: 0 };
  if (tMs >= actions[n - 1].at) return { pos: actions[n - 1].pos / 100, vel: 0 };
  let lo = 0;
  let hi = n - 1;
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if (actions[mid].at <= tMs) lo = mid;
    else hi = mid;
  }
  const p0 = actions[lo];
  const p1 = actions[hi];
  const span = Math.max(1, p1.at - p0.at);
  const r = (tMs - p0.at) / span;
  const eased = r * r * (3 - 2 * r);
  const pos = (p0.pos + (p1.pos - p0.pos) * eased) / 100;
  const speed = (Math.abs(p1.pos - p0.pos) / 100) / (span / 1000); // fraction per second
  return { pos, vel: Math.min(1, speed / 2.5) };
}

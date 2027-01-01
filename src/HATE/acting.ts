import { createContext } from "react";
/** eye timing shared by the cast and Quill */
export const hash = (n: number, seed: number) => { const s = Math.sin(n * 12.9898 + seed * 78.233) * 43758.5453; return s - Math.floor(s); };
/** 0 open, 1 half, 2 shut. One blink every 6-8 s per person (the user's rule), on the film's own clock: `t` = frame of the whole
 * part (not of the shot), `who` = the person, so a cut never restarts the clock and two people never blink together. */
export const closedAt = (t: number, who: number): 0 | 1 | 2 => {
  const P = 210, k = Math.floor((t + hash(1, who) * P) / P);
  for (const n of [k, k + 1]) { const m = Math.round(t + hash(1, who) * P - n * P - hash(n, who + 7) * 30); if (m === 0 || m === 4) return 1; if (m > 0 && m < 4) return 2; }
  return 0;
};
export const whoIs = (name: string) => [...name].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 9973, 7);

/** One clear blink per person and shot ("no eye blinks you added"): a 3-second shot used to end before the slow clock of closedAt came round.
 *  The shot lists everybody in it with the frames he is on screen; all blinks of the shot are planned together, so two people never blink at once
 *  and no blink hides a change of face. */
export type Who = { c: string; x: number; at?: number; until?: number; e?: number[] };
export type Plan = { d: number; m: Map<string, number[]> };
export const BlinkCtx = createContext<Plan | null>(null);
const key = (w: Who) => w.c === "Quill" ? "Quill" : `${w.c}|${Math.round(w.x)}|${Math.round(w.at ?? 0)}`, BL = 7;
export const planBlinks = (d: number, cast: Who[], seed: number): Plan => {
  const m = new Map<string, number[]>(), used: number[] = [], crowd = cast.length > 5;
  cast.forEach((w, i) => {
    const a = Math.max(0, w.at ?? 0), b = Math.min(d, w.until ?? d), L = b - a, o: number[] = []; m.set(key(w), o);
    if (L < 44 || (i > 0 && d < 84) || (i > 1 && d < 120)) return;
    const runs = Math.max(1, Math.round(L / 165)), span = L / runs, n = Math.min(4, cast.length);
    for (let r = 0; r < runs; r++) {
      const t0 = a + span * (r + 0.3 + 0.42 * (((i % n) + hash(r + i * 3, seed + whoIs(w.c)) * 0.7) / n)); let best = -1, bs = 1e9;
      for (let t = Math.ceil(a + 9); t <= b - 12; t++) { let p = Math.abs(t - t0); for (const c of w.e ?? []) if (t > c - 9 && t < c + 13) p += 400; if (!crowd) for (const u of used) if (Math.abs(u - t) < 15) p += 200; if (p < bs) { bs = p; best = t; } }
      if (best >= 0 && bs < 400) { o.push(best); used.push(best); }
    }
  });
  return { d, m };
};
/** blink starts of one person; someone the plan does not know (a marching rank) gets his own */
export const blinksFor = (p: Plan | null, w: Who): number[] => { if (!p) return planBlinks(150, [w], Math.round(w.x)).m.get(key(w)) ?? []; return p.m.get(key(w)) ?? planBlinks(p.d, [w], Math.round(w.x) * 3 + 1).m.get(key(w)) ?? []; };
/** 0 open, 1 half, 2 shut: one frame half, five shut, one half */
export const blinkState = (f: number, starts: number[]): 0 | 1 | 2 => { for (const s of starts) { const m = f - s; if (m === 0 || m === BL - 1) return 1; if (m > 0 && m < BL - 1) return 2; } return 0; };

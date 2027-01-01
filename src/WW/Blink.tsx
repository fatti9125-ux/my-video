import React from "react";
import type { EpData, Shot } from "../Thanksgiving3/Episode";
import { BlinkCtx, planBlinks, type Who } from "../HATE/acting";
import { HC } from "../HATE/HC";
import { Hide, mk, P, Qu } from "../HATE/Set";
import { Sol } from "../PB/Army";

/** Everybody in the picture, read from the shot itself: his name, place, the frames he is there and the frames his face changes.
 *  All blinks of the shot are planned together (acting.ts), so each main person shuts his eyes clearly once and never two at a time. */
type El = React.ReactElement<Record<string, unknown>>;
type Row = Who & { w: number };
/** scene parts without hooks that hold actors inside (the consulate yard): looked into as well */
export const open = <T,>(C: React.FC<T>): React.FC<T> => { (C as unknown as { flat: boolean }).flat = true; return C; };
const walk = (n: React.ReactNode, a: number, b: number, o: Row[], q: { at: number; until: number }[]): void => {
  if (Array.isArray(n)) { n.forEach((k) => walk(k, a, b, o, q)); return; }
  if (!React.isValidElement(n)) return;
  const e = n as El, p = e.props, T = e.type, A = Math.max(a, Number(p.at ?? 0) || 0), B = Math.min(b, Number(p.until ?? 1e9));
  if (T === HC || T === P || T === Sol) { const ex = p.e, f = Array.isArray(ex) ? (ex as [number, string][]).map(([t]) => Math.round(t)).filter((t) => t > 0) : []; if (p.blink !== false && !p.asleep) o.push({ c: String(p.c), x: Number(p.x), at: p.at as number | undefined, until: B < 1e9 ? B : undefined, e: f, w: T === Sol ? 0.2 : Number(p.k ?? 0.68) }); return; }
  if (T === Qu) { q.push({ at: A, until: B }); return; }
  if (T === Hide) { walk(p.children as React.ReactNode, a, Math.min(b, Number(p.from)), o, q); return; }
  if (typeof T === "function" && (T as unknown as { flat?: boolean }).flat) { walk((T as (p: unknown) => React.ReactNode)(p), a, b, o, q); return; }
  for (const k of ["children", "bg", "over"]) if (p[k]) walk(p[k] as React.ReactNode, A, B, o, q);
  if (Array.isArray(p.s)) for (const k of p.s as unknown[]) if (Array.isArray(k)) walk(k[1] as React.ReactNode, a, b, o, q);
};
export const castOf = (n: React.ReactNode): Who[] => {
  const o: Row[] = [], q: { at: number; until: number }[] = []; walk(n, 0, 1e9, o, q);
  if (q.length) o.push({ c: "Quill", x: 0, at: Math.min(...q.map((v) => v.at)), until: Math.max(...q.map((v) => v.until)), e: q.map((v) => v.at).filter((t) => t > 0), w: 0.6 });
  return o.sort((a, b) => b.w - a.w);
};
export const mkw = (D: EpData) => { const m = mk(D); let n = 0;
  const sh: typeof m.sh = (a, amb, sfx, el) => { const id = ++n, s: Shot = m.sh(a, amb, sfx, el), inner = s.el; return { ...s, el: (t, d) => { const node = inner(t, d); return <BlinkCtx.Provider value={planBlinks(d, castOf(node), id)}>{node}</BlinkCtx.Provider>; } }; };
  return { ...m, sh }; };

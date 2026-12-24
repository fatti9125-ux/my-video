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

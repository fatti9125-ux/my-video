/** eye timing shared by the cast and Quill */
export const hash = (n: number, seed: number) => { const s = Math.sin(n * 12.9898 + seed * 78.233) * 43758.5453; return s - Math.floor(s); };
/** 0 open, 1 half, 2 shut. First blink 0.4-0.9 s after the actor appears, then about every 2 s; every third one is a double blink. */
export const closedAt = (t: number, seed: number): 0 | 1 | 2 => {
  const P = 54 + (seed % 15), u = t - 12 - (seed % 14); if (u < -8) return 0;
  const s = (m: number): 0 | 1 | 2 => (m === 0 || m === 4 ? 1 : m > 0 && m < 4 ? 2 : 0), n = Math.floor(u / P), m = u - n * P;
  return u < 0 ? 0 : (s(m) || (n % 3 === 1 ? s(m - 8) : 0));
};

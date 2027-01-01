import React from "react";
import { AbsoluteFill, Freeze, useCurrentFrame } from "remotion";
import { eyes, HC, type Exp } from "../HATE/HC";
import CH from "../HATE/chars.json";
/** check sheet: one frame = one character, every feeling of the WW cast at film close-up size, the blink, and the whole body */
export const WCAST = Object.keys(CH).filter((c) => c.startsWith("WW_"));
const X: Exp[] = ["n", "happy", "grin", "laugh", "angry", "worried", "shock", "smug", "sad", "ouch", "side"];
export const WFaces: React.FC = () => { const c = WCAST[useCurrentFrame() % WCAST.length], k = 0.8, e = eyes(c, 0, 0, 0, k, false), cy = e[1] + 50; return <AbsoluteFill style={{ background: "#5b9fd0" }}><Freeze frame={60}>
  {[...X, "n" as Exp].map((x, i) => <svg key={i} viewBox={`${e[0] - 235} ${cy - 180} 400 375`} width={380} height={360} preserveAspectRatio="xMidYMid slice" style={{ position: "absolute", left: (i % 4) * 384, top: Math.floor(i / 4) * 360 }}><HC c={c} x={0} y={0} k={k} e={x} act="DD" blink={false} asleep={i === 11} /><text x={e[0] - 225} y={cy + 190} fontSize={26} fontWeight={800}>{i === 11 ? "blink" : x}</text></svg>)}
  <svg viewBox="0 0 384 1080" width={384} height={1080} style={{ position: "absolute", left: 1536, top: 0 }}><HC c={c} x={190} y={520} k={0.4} e="n" act="DD" blink={false} /><HC c={c} x={190} y={1060} k={0.4} e="happy" act="HP" blink={false} /><text x={8} y={22} fontSize={18} fontWeight={800}>{c}</text></svg></Freeze></AbsoluteFill>; };

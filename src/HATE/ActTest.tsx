import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig, Sequence } from "remotion";
import { HC } from "./HC";
import DATA from "./chars.json";
/** contact sheet of the acting rig: every gesture pair x a character, frames 20.. pick the character set */
const GE = ["DD", "HH", "NN", "SS", "UU", "GG", "HP", "HI", "FF", "VV", "OO", "DW", "DT", "XX", "MM", "DC", "KK", "BB"];
const CH = ["John_Adams", "Thomas_Jefferson", "Aaron_Burr", "Dwight_D_Eisenhower", "Richard_Nixon", "James_Madison", "George_Clinton", "Andrew_Jackson", "John_C_Calhoun"];
const EX = ["n", "happy", "grin", "angry", "worried", "shock", "smug", "sad", "laugh", "ouch", "side"] as const;
const ALL = Object.keys(DATA);
export const ActTest: React.FC = () => { const f = useCurrentFrame(), pg = Math.floor(f / 40);
  return <AbsoluteFill style={{ background: "#e9d3b4" }}><Sequence from={pg * 40}><svg viewBox="0 0 1920 1080">
    {pg < CH.length ? GE.map((g, i) => <g key={g}><HC c={CH[pg]} x={115 + (i % 9) * 212} y={i < 9 ? 520 : 1050} k={0.36} act={g} e={EX[i % 11]} /><text x={115 + (i % 9) * 212} y={i < 9 ? 540 : 1072} fontSize={20} textAnchor="middle">{g} {EX[i % 11]}</text></g>)
      : ALL.slice((pg - CH.length) * 3, (pg - CH.length) * 3 + 3).flatMap((c, r) => (["n", "happy", "angry", "worried"] as const).map((e, i) => { const q = r * 4 + i; return <HC key={`${c}${e}`} c={c} x={165 + (q % 6) * 318} y={q < 6 ? 520 : 1062} k={0.4} act="DD" e={e} />; }))}
  </svg></Sequence></AbsoluteFill>; };
export const ACT_FRAMES = (CH.length + 7) * 40;

import React from "react";
import { AbsoluteFill } from "remotion";
import { VChar, type Ex } from "./VChar";
const EX: Ex[] = ["neutral", "angry", "pleased", "solemn", "surprised", "worried"];
export const USDTest: React.FC<{ c?: string }> = ({ c = "elbridge_gerry" }) => (
  <AbsoluteFill style={{ background: "#d9e6ee" }}>
    <svg viewBox="0 0 1920 1080" width={1920} height={1080}>
      {[1, 2, 3, 4, 5, 6].map((p, i) => <VChar key={p} c={c} pose={p} x={170 + i * 315} y={500} h={420} noBlink />)}
      {EX.map((e, i) => <VChar key={e} c={c} x={130 + i * 240} y={1060} h={420} e={e} noBlink />)}
      <VChar c={c} x={1600} y={1060} h={420} openNow noBlink />
      <VChar c={c} x={1820} y={1060} h={420} blinkNow pose={2} />
    </svg>
  </AbsoluteFill>
);

/** cast sheet: each row = one character, poses 1-6 + angry / pleased / surprised / talking-open */
export const USDCast: React.FC<{ cs?: string[] }> = ({ cs = ["elbridge_gerry"] }) => (
  <AbsoluteFill style={{ background: "#d9e6ee" }}>
    <svg viewBox="0 0 1920 1080" width={1920} height={1080}>
      {cs.map((c, r) => {
        const y = 250 + r * 270;
        return (
          <g key={c}>
            <text x={10} y={y - 215} fontSize={22} fontFamily="sans-serif" fill="#a00">{c}</text>
            {[1, 2, 3, 4, 5, 6].map((p, i) => <VChar key={p} c={c} pose={p} x={110 + i * 175} y={y} h={230} noBlink />)}
            {(["angry", "pleased", "surprised", "worried"] as Ex[]).map((e, i) => <VChar key={e} c={c} x={1180 + i * 150} y={y} h={230} e={e} noBlink />)}
            <VChar c={c} x={1800} y={y} h={230} openNow noBlink />
          </g>
        );
      })}
    </svg>
  </AbsoluteFill>
);

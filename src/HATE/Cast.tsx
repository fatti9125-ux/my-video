import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ShotCtx } from "../Thanksgiving3/Kit";
import { Exp, HC } from "./HC";
import CH from "./chars.json";
/** contact sheet: every puppet pose x every expression (frame = page of 4 poses); talk rows from frame 100 on */
const EX: Exp[] = ["n", "happy", "grin", "angry", "worried", "shock", "smug", "sad"];
const LIST = Object.entries(CH as unknown as Record<string, { poses: object }>).flatMap(([c, ps]) => Object.keys(ps.poses).map((p) => [c, p] as const));
export const CAST_FRAMES = Math.ceil(LIST.length / 2) * 20;
export const HateCast: React.FC = () => {
  const f = useCurrentFrame(), page = Math.floor(f / 20), talk = f % 20 >= 10;
  return (
    <AbsoluteFill style={{ background: "#7a2233" }}>
      <ShotCtx.Provider value={{ offset: 0, env: Array(9000).fill(talk ? 7 : 0), stress: [] }}>
        <svg viewBox="0 0 1920 1080" width={1920} height={1080}>
          {LIST.slice(page * 2, page * 2 + 2).map(([c, p], r) => EX.map((e, i) => <HC key={c + p + e} c={c} p={p} x={120 + i * 240} y={525 + r * 540} k={0.44} e={e} talk={talk} fx={e === "worried" ? ["sweat"] : e === "angry" ? ["vein"] : undefined} />))}
        </svg>
      </ShotCtx.Provider>
    </AbsoluteFill>
  );
};

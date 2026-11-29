import React from "react";
import { AbsoluteFill } from "remotion";
import { QuillBeak, Spr } from "../Thanksgiving3/Kit";
import QB from "../Thanksgiving3/quill_beak.json";

/** Contact sheet: every talking pose x beak closed / half / open, HD. */
export const QuillBeakTest: React.FC = () => {
  const poses = Object.keys(QB) as (keyof typeof QB)[];
  const opens = [0, 0.6, 1];
  return (
    <AbsoluteFill style={{ background: "#e9dcc2" }}>
      <svg viewBox="0 0 1920 1080" width="100%" height="100%">
        {poses.map((p, i) => opens.map((o, j) => (
          <Spr key={`${p}${j}`} s={`Poses/quill/${p}__nobeak`} x={200 + i * 380} y={340 + j * 360} h={330}>
            <QuillBeak g={QB[p] as never} open={o} id={`${p}${j}`} />
          </Spr>
        )))}
      </svg>
    </AbsoluteFill>
  );
};

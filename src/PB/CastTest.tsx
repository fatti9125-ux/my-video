import React from "react";
import { AbsoluteFill, Freeze, useCurrentFrame } from "remotion";
import { HC, type Exp } from "../HATE/HC";
/** check sheet of the new cast: frame = character index; two rows of gestures and the sheet's own third pose */
export const CAST = ["George_Washington_1755", "James_Monroe_1776", "Andrew_Jackson_1781", "Andrew_Jackson_Boy", "Edward_Braddock", "King_George_II", "Doctor_John_Riker", "Hessian_Artilleryman", "Robert_Jackson", "British_Officer_1781", "Abraham_Lincoln_1864", "Union_Surgeon", "George_HW_Bush_1944", "Shawnee_Warrior", "Andrew_Jackson_1815"];
const CELLS: [string, Exp, number?][] = [["DD", "n"], ["HP", "happy"], ["XX", "angry"], ["DT", "worried"], ["HI", "n"], ["GG", "happy"], ["DC", "worried"], ["DO", "angry"]];
export const CastTest: React.FC = () => {
  const c = CAST[useCurrentFrame()];
  return <AbsoluteFill style={{ background: "#5bc87a" }}><Freeze frame={40}><svg viewBox="0 0 1920 1080" width={1920} height={1080}>
    {CELLS.map(([a, e], i) => <HC key={i} c={c} x={170 + (i % 4) * 330} y={i < 4 ? 525 : 1065} k={0.4} act={a} e={e} />)}
    <HC c={c} p={2} x={1600} y={540} k={0.4} /><HC c={c} p={2} x={1600} y={1070} k={0.4} e="worried" />
  </svg></Freeze></AbsoluteFill>;
};

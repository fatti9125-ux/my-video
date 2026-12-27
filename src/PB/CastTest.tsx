import React from "react";
import { AbsoluteFill, Freeze, useCurrentFrame } from "remotion";
import { HC, type Exp, meta } from "../HATE/HC";
import { BR, BG5, VP, FR, CM, EW, CR, VC, CA, HA, HF, HG, MX, UN, CF, Sol } from "./Army";
/** check sheet of the cast: frame = character index; two rows of gestures and the sheet's own story poses */
export const CAST = ["Abraham_Lincoln_1864", "Abraham_Owen", "Andrew_Jackson_1781", "Andrew_Jackson_1815", "Andrew_Jackson_Boy", "British_Officer_1781", "Confederate_Infantryman", "Doctor_John_Riker", "Edward_Braddock", "Franklin_Pierce_1847", "George_HW_Bush_1944", "George_Washington_1755", "George_Washington_1776", "James_McPherson", "James_Monroe_1776", "King_George_II", "Major_Hawkins", "Mexican_Infantryman_1847", "Robert_Jackson", "Rutherford_B_Hayes_1862", "Shawnee_Warrior", "Steamboat_Captain", "Tecumseh", "Ulysses_S_Grant_1861", "Union_Infantryman", "Union_Surgeon", "William_Henry_Harrison_1811", "Zachary_Taylor_1847"];
export const TROOPS = [BR, BG5, VP, FR, CM, EW, CR, VC, CA, HA, HF, HG, MX, UN, CF];
const CELLS: [string, Exp][] = [["DD", "n"], ["HP", "happy"], ["XX", "angry"], ["DT", "worried"], ["HI", "side"], ["GG", "happy"], ["DC", "worried"], ["DO", "angry"]];
export const CastTest: React.FC = () => {
  const c = CAST[useCurrentFrame()], q = [2, 7].filter((p) => { try { meta(c, p); return true; } catch { return false; } });
  return <AbsoluteFill style={{ background: "#5bc87a" }}><Freeze frame={40}><svg viewBox="0 0 1920 1080" width={1920} height={1080}>
    {CELLS.map(([a, e], i) => <HC key={i} c={c} x={170 + (i % 4) * 330} y={i < 4 ? 525 : 1065} k={0.4} act={a} e={e} />)}
    {q.map((p, i) => <HC key={p} c={c} p={p} x={1600} y={540 + i * 530} k={0.4} />)}
  </svg></Freeze></AbsoluteFill>;
};
/** one soldier, every action: stand, two moments of the march, three of the run, aim, the shot, two moments of the fall */
export const ArmyTest: React.FC = () => {
  const c = TROOPS[useCurrentFrame()], a2 = c !== UN;
  return <AbsoluteFill style={{ background: "#5bc87a" }}>{([["stand", 40, 150, 530], ["march", 7, 500, 530], ["march", 20, 700, 530], ["run", 4, 1180, 530], ["run", 11, 1400, 530], ["run", 15, 100, 1060], ["aim", 20, 700, 1060], ["fire", 2, 1120, 1060], ["fall", 5, 1500, 1060], ["fall", 20, 1900, 1060]] as const).map(([w, f, x, y], i) => (a2 || (w !== "aim" && w !== "fire")) && <AbsoluteFill key={i}><Freeze frame={f}><svg viewBox="0 0 1920 1080" width={1920} height={1080}><Sol c={c} x={x} y={y} k={0.4} acts={[[0, w]]} /></svg></Freeze></AbsoluteFill>)}</AbsoluteFill>;
};

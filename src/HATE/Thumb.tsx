import React from "react";
import { AbsoluteFill, staticFile } from "remotion";
import { Svg } from "../Thanksgiving3/Episode";
import { SImg } from "../Thanksgiving3/Kit";
import { HC } from "./HC";
import { HandDefs, INK } from "./HKit";
import { Q } from "./Quill";

/**
 * YouTube thumbnail for "Vice Presidents Who Secretly Hated Their President" (1920x1080 still; export 1280x720 JPG).
 * One idea that reads at phone size: the vice president glares on the red half, the clueless president smiles on the
 * yellow half, the Hate-O-Meter between them asks "?" (the film scores this pair 6, so no needle: never show a false score). The words sit on the chests, never on a face, and stay clear
 * of the bottom-right corner (YouTube's time stamp).
 */
const Rays: React.FC<{ a: string; b: string; x: number; y: number }> = ({ a, b, x, y }) => <><rect width={1920} height={1080} fill={a} /><g transform={`translate(${x} ${y})`}>{Array.from({ length: 16 }, (_, i) => <path key={i} d="M 0 0 L 2200 -215 L 2200 215 Z" fill={b} transform={`rotate(${i * 22.5 + 6})`} />)}</g></>;
const T: React.FC<{ x: number; y: number; fs: number }> = ({ x, y, fs }) => (
  <g transform={`translate(${x} ${y}) rotate(-2)`} fontFamily="Montserrat" fontWeight={800} fontSize={fs} textAnchor="middle" strokeLinejoin="round">
    <text y={fs * 0.06} fill={INK} stroke={INK} strokeWidth={fs * 0.22}>SECRETLY HATED</text><text fill="#fff">SECRETLY <tspan fill="#ff3b2f">HATED</tspan></text></g>);

/** the film's dial without its needle: a big red question mark instead */
const Dial: React.FC<{ x: number; y: number; w: number }> = ({ x, y, w }) => <g transform={`translate(${x} ${y}) scale(${w / 1456}) translate(-717 -1494)`}><SImg href={staticFile("hate/pr/dial.webp")} x={0} y={0} width={1456} height={1499} />
  <text x={731} y={1190} fontFamily="Montserrat" fontWeight={800} fontSize={620} textAnchor="middle" fill="#ee1c14" stroke={INK} strokeWidth={70} strokeLinejoin="round" paintOrder="stroke">?</text></g>;

export type ThumbProps = { vp: string; pres: string; k: number; vx: number; px: number; vy: number; py: number };
export const HATE_THUMB: ThumbProps = { vp: "Richard_Nixon", pres: "Dwight_D_Eisenhower", k: 1.08, vx: 392, px: 1512, vy: 1296, py: 1296 };
export const HateThumb: React.FC<ThumbProps> = ({ vp, pres, k, vx, px, vy, py }) => (
  <AbsoluteFill>
    <Svg bg={<Rays a="#ffc928" b="#ffb000" x={1450} y={420} />}>
      <HandDefs />
      <clipPath id="half"><path d="M 0 0 H 1040 L 880 1080 H 0 Z" /></clipPath>
      <g clipPath="url(#half)"><Rays a="#c9211c" b="#a51414" x={440} y={420} /></g>
      <path d="M 1040 -20 L 880 1100" stroke={INK} strokeWidth={16} />
      <HC c={vp} x={vx} y={vy} k={k} e="angry" look={[[0, [0.95, 0.1]]]} fx={["vein"]} blink={false} act="HH" />
      <HC c={pres} x={px} y={py} k={k} flip e="grin" look={[[0, [-0.2, 0]]]} blink={false} act="HH" />
      <Dial x={960} y={530} w={440} />
      <Q pose="startled_recoil" x={960} y={905} h={330} />
      <T x={900} y={1022} fs={182} />
    </Svg>
  </AbsoluteFill>
);

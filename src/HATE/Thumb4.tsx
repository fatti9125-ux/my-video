import React from "react";
import { AbsoluteFill, staticFile } from "remotion";
import { LUCKIEST } from "../fonts";

/**
 * Three-panel comic thumbnail, clean version: ONE person, ONE prop, open space behind, a short caption in the empty top
 * quarter. Panel art is drawn by FLUX.1-schnell (see scripts/flux/), 640x1088 per panel, enlarged 4x with sr_cartoon.
 */
const INK = "#0b0b0d", PW = 640;
type P = { src: string; s?: number; x?: number; y?: number };
const Panel: React.FC<P & { i: number }> = ({ src, s = 1, x = 0, y = 0, i }) => <g transform={`translate(${i * PW} 0)`}>
  <clipPath id={`p4${i}`}><rect width={PW} height={1080} /></clipPath>
  <g clipPath={`url(#p4${i})`}><image href={staticFile(`hate/thumb4/${src}.png`)} x={x} y={y} width={PW * s} height={1088 * s} /></g></g>;
const Cap: React.FC<{ i: number; a: string; b: string; fs: number; y?: number }> = ({ i, a, b, fs, y = 0 }) => <g fontFamily={LUCKIEST} fontSize={fs} textAnchor="middle" strokeLinejoin="round" transform={`translate(${(i + 0.5) * PW} ${y}) scale(0.92 1.06)`}>
  {[0, 1].map((k) => <g key={k} fill={k ? "#fff" : INK} stroke={k ? "none" : INK} strokeWidth={30}><text y={112}>{a}</text><text y={112 + fs * 0.94}>{b}</text></g>)}</g>;

export type Thumb4Props = { panels: P[] };
export const THUMB4: Thumb4Props = { panels: [{ src: "burr" }, { src: "jackson" }, { src: "nixon" }] };
export const HateThumb4: React.FC<Thumb4Props> = ({ panels }) => (
  <AbsoluteFill style={{ background: INK }}><svg viewBox="0 0 1920 1080" width={1920} height={1080}>
    {panels.map((p, i) => <Panel key={i} i={i} {...p} />)}
    {[1, 2].map((i) => <path key={i} d={`M ${i * PW} 0 V 1080`} stroke={INK} strokeWidth={16} />)}<rect x={5} y={5} width={1910} height={1070} fill="none" stroke={INK} strokeWidth={10} />
    <Cap i={0} a="WANTED FOR" b="MURDER" fs={102} />
    <Cap i={1} a="HANG" b="THE VP!" fs={112} />
    <g transform="translate(1280 0) rotate(-4 320 130)"><rect x={48} y={34} width={544} height={214} fill={INK} /><g fontFamily={LUCKIEST} fontSize={94} textAnchor="middle" fill="#fff"><text x={320} y={130}>8 YEARS,</text><text x={320} y={226}>ZERO IDEAS</text></g></g>
  </svg></AbsoluteFill>
);

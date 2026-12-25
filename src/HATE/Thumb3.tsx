import React from "react";
import { AbsoluteFill, staticFile } from "remotion";
import { Svg } from "../Thanksgiving3/Episode";
import { LUCKIEST } from "../fonts";
import { HC } from "./HC";
import { HandDefs, INK, Pr, R, Rope } from "./HKit";

/**
 * Three-panel comic thumbnail (the user's reference: three framed scenes, a chunky caption on top of each, one big
 * figure and a telling prop per panel, the third caption on a tilted black card). Every panel is a true beat of the film:
 * Burr indicted for murder while vice president, Jackson's "should have hanged Calhoun" story, Ike's "give me a week".
 * `Cel` adds a hard comic shadow down the right side of a figure.
 */
const Defs: React.FC = () => <defs>
  <filter id="cel" x="-20%" y="-20%" width="140%" height="140%" colorInterpolationFilters="sRGB">
    <feOffset in="SourceAlpha" dx={-46} dy={-20} result="o" /><feComposite in="SourceAlpha" in2="o" operator="out" result="c" />
    <feFlood floodColor="#5a1f1a" floodOpacity={0.3} /><feComposite in2="c" operator="in" result="s" /><feMerge><feMergeNode in="SourceGraphic" /><feMergeNode in="s" /></feMerge>
  </filter></defs>;
const Cel: React.FC<{ children: React.ReactNode }> = ({ children }) => <g filter="url(#cel)">{children}</g>;
const PW = 640;
/** one framed scene: local x runs 0..640 */
const Frame: React.FC<{ i: number; bg: string; z: number; ox: number; oy: number; children: React.ReactNode }> = ({ i, bg, z, ox, oy, children }) => <g transform={`translate(${i * PW} 0)`}>
  <clipPath id={`fr${i}`}><rect width={PW} height={1080} /></clipPath><g clipPath={`url(#fr${i})`}>
    <image href={staticFile(`hate/bg/${bg}.jpg`)} x={PW / 2 - ox * z} y={540 - oy * z} width={1920 * z} height={1080 * z} preserveAspectRatio="none" />{children}</g></g>;
const Cap: React.FC<{ a: string; b: string; fs: number; y?: number }> = ({ a, b, fs, y = 0 }) => <g fontFamily={LUCKIEST} fontSize={fs} textAnchor="middle" strokeLinejoin="round" transform={`translate(${PW / 2} ${y}) scale(0.9 1.1)`}>
  {[0, 1].map((k) => <g key={k} fill={k ? "#fff" : INK} stroke={k ? "none" : INK} strokeWidth={36}><text y={106}>{a}</text><text y={106 + fs * 0.95}>{b}</text></g>)}</g>;

const BURR = { c: "Aaron_Burr", x: 270, y: 1330, k: 0.98, e: "angry" as const, look: [[0, [0.6, 0]]] as [number, [number, number]][], blink: false, act: "HA" };

export const HateThumb3: React.FC = () => (
  <AbsoluteFill><Svg bg={<rect width={1920} height={1080} fill={INK} />}><HandDefs /><Defs />
    {/* 1. Burr, vice president, wanted for the duel */}
    <Frame i={0} bg="06" z={1.25} ox={1050} oy={520}>
      <Cel><HC {...BURR} /></Cel><clipPath id="gun"><path d="M 556 636 H 626 L 640 1010 H 484 L 482 790 L 500 752 L 530 740 Z" /></clipPath><g clipPath="url(#gun)"><HC {...BURR} hold={{ f: <g transform="rotate(-72)"><Pr n="Flintlock" x={95} y={-28} w={330} /></g> }} /></g>
      <g transform="translate(150 930) rotate(-7)"><rect x={-130} y={-140} width={260} height={320} fill="#f2dcae" stroke={INK} strokeWidth={9} /><g fontFamily={LUCKIEST} textAnchor="middle"><text y={-72} fontSize={58} fill="#b3161b">WANTED</text><path d="M -100 -52 H 100" stroke={INK} strokeWidth={6} /><text y={12} fontSize={46} fill={INK}>AARON</text><text y={66} fontSize={56} fill={INK}>BURR</text></g><circle cy={-124} r={10} fill="#8c8c8c" stroke={INK} strokeWidth={5} /></g>
    </Frame>
    {/* 2. Jackson and the vice president he wished he had hanged */}
    <Frame i={1} bg="07f" z={1.15} ox={640} oy={500}>
      <Cel><HC c="Andrew_Jackson" x={180} y={975} k={0.61} e="angry" look={[[0, [0.9, 0.3]]]} fx={["vein"]} blink={false} act="DD" /></Cel>
      <Cel><HC c="John_C_Calhoun" x={408} y={1262} k={0.66} flip e="shock" look={[[0, [0.9, -0.2]]]} fx={["sweat"]} blink={false} act="DD" /></Cel>
      <Rope x={408} y={995} w={262} at={-60} n={3} gap={30} />
    </Frame>
    {/* 3. Ike on television cannot name one idea of Nixon's */}
    <Frame i={2} bg="24" z={1.15} ox={1560} oy={475}>
      <Cel><HC c="Richard_Nixon" x={325} y={1172} k={0.82} e="angry" look={[[0, [0.2, 0.9]]]} fx={["vein"]} blink={false} act="NN" /></Cel>
      <g transform="translate(330 985) scale(0.74)"><Pr n="TV" x={0} y={0} w={560} r={R.tv} />
        <clipPath id="tv3"><path d="M -164 -148 Q -10 -168 106 -150 Q 122 -20 108 100 Q -20 118 -160 104 Q -176 -20 -164 -148 Z" /></clipPath><g clipPath="url(#tv3)"><rect x={-200} y={-200} width={400} height={400} fill="#a9c4b4" /><HC c="Dwight_D_Eisenhower" x={-28} y={226} k={0.355} e="grin" blink={false} act="DD" /></g></g>
    </Frame>
    {[1, 2].map((i) => <path key={i} d={`M ${i * PW} 0 V 1080`} stroke={INK} strokeWidth={14} />)}<rect x={4} y={4} width={1912} height={1072} fill="none" stroke={INK} strokeWidth={8} />
  </Svg>
    {/* lettering above the picture's vignette, so it stays pure white */}
    <svg viewBox="0 0 1920 1080" width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
      <Cap a="WANTED FOR" b="MURDER" fs={104} />
      <g transform="translate(640 0)"><Cap a="HANG HIS" b="OWN VP?" fs={112} /></g>
      <g transform="translate(1280 0)"><g transform="translate(0 6) rotate(-5 320 130)"><rect x={34} y={26} width={572} height={226} fill={INK} /><g fontFamily={LUCKIEST} fontSize={98} textAnchor="middle" fill="#fff"><text x={320} y={126}>8 YEARS,</text><text x={320} y={226}>ZERO IDEAS</text></g></g></g>
    </svg></AbsoluteFill>
);

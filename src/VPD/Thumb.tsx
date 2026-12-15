import React from "react";
import { AbsoluteFill } from "remotion";
import { Svg } from "../Thanksgiving3/Episode";
import { Quill } from "../Thanksgiving3/Kit";
import { A } from "../AJ/AJ2Parts";
import { Plate } from "./VPDKit";

/**
 * YouTube thumbnail for "Every US Vice President's Death, Explained" (1920x1080 still; export 1280x720 JPG).
 * The film's own opening look: yellow sunburst plate, the title words with DEATH in red, three shocked VPs
 * (Burr, T. Roosevelt, Nixon: all long dead, instantly recognisable) and Quill recoiling. Text never covers a face.
 */
const T: React.FC<{ y: number; size: number; color?: string; children: React.ReactNode }> = ({ y, size, color = "#fff", children }) => (
  <div style={{ position: "absolute", left: 64, top: y, fontFamily: "Montserrat", fontWeight: 800, fontSize: size, lineHeight: 1,
    color, letterSpacing: 1, WebkitTextStroke: `${Math.round(size * 0.12)}px #111`, paintOrder: "stroke fill",
    textShadow: `0 ${Math.round(size * 0.07)}px 0 rgba(0,0,0,0.45)`, whiteSpace: "nowrap" }}>{children}</div>
);

export const VPDThumb: React.FC = () => (
  <AbsoluteFill style={{ background: "#f6b21c" }}>
    <Svg bg={<Plate n="title" zoom={1.25} ox={960} oy={760} />}>
      <defs>
        <radialGradient id="thv" cx="0.62" cy="0.45" r="0.85">
          <stop offset="0.55" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#3a1200" stopOpacity="0.55" />
        </radialGradient>
      </defs>
      <rect width={1920} height={1080} fill="url(#thv)" />
      <A c="vd_troosevelt" x={1420} y={1120} k={0.66} e={3} />
      <A c="vd_burr" x={1100} y={1170} k={0.7} e={3} />
      <A c="vd_nixon" x={1720} y={1170} k={0.7} e={3} flip />
      <Quill pose="startled_recoil" x={360} y={1110} h={500} />
    </Svg>
    <T y={52} size={118}>EVERY VP&apos;S</T>
    <T y={176} size={250} color="#ff3b2f">DEATH</T>
    <T y={436} size={104}>EXPLAINED</T>
  </AbsoluteFill>
);

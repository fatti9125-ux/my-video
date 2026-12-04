import React from "react";
import { staticFile } from "remotion";
import { SImg } from "../Thanksgiving3/Kit";

/**
 * "Andrew Jackson, but Only the Unhinged Parts" shared kit.
 * Art: the user's Andrew Jackson pack (plates in public/aj/bg, sheets cut into public/tg2/vp/aj_*).
 * Quill is ALWAYS the original Thanksgiving Quill (Kit.Quill), never the pack's green-vest owl (sheet 19, not cut).
 * Reuse the White House film's kit for everything else (WHD/WKit: CamK, P, PopP, Flames, Smoke, Rain...;
 * WHD/WH*Parts: Walker, Fly, Fall, Shake, Dust, Muzzle...).
 */
export const AJBG = {
  cabin: "aj/bg/01_Carolina_Cabin_1767",
  prison: "aj/bg/02_British_Prison_1781",
  racecourse: "aj/bg/03_Tennessee_Racecourse_1806",
  duel: "aj/bg/04_Kentucky_Duel_Clearing_1806",
  hotel: "aj/bg/05_Nashville_Hotel_1813",
  neworleans: "aj/bg/06_New_Orleans_Battlefield_1815",
  florida: "aj/bg/07_Spanish_Florida_1818",
  house: "aj/bg/08_House_Chamber_1824",
  whExt: "aj/bg/09_White_House_Exterior_1829",
  reception: "aj/bg/10_White_House_Reception_1829",
  parlor: "aj/bg/11_Washington_Parlor_1830",
  removal: "aj/bg/12_Removal_Route_1838",
  bank: "aj/bg/13_Bank_Office_1832",
  capitol: "aj/bg/14_Capitol_Entrance_1835",
  hermitage: "aj/bg/15_Hermitage_1845",
  /** Quill's studio (same studio as the White House film: one recurring presenter set). */
  studio: "whd/bg/25_Quill_Studio",
} as const;
export type AJBgName = keyof typeof AJBG;

/**
 * Painted plate (1672x941, 16:9) filling the 1920x1080 frame. `zoom`/`ox`/`oy` frame a region of the plate.
 * `grade`: plain tinted overlays (blend modes do not apply inside the SVG in renders).
 */
export const AJPlate: React.FC<{ n: AJBgName; grade?: "night" | "dusk" | "warm" | "smoke" | "sepia" | "dark"; zoom?: number; ox?: number; oy?: number; flip?: boolean }> = ({ n, grade, zoom = 1, ox = 960, oy = 540, flip }) => {
  const w = 1920 * zoom, h = 1080 * zoom;
  const x = ox - ox * zoom, y = oy - oy * zoom;
  return (
    <g>
      <g transform={flip ? "translate(1920 0) scale(-1 1)" : undefined}>
        <SImg href={staticFile(`${AJBG[n]}.jpg`)} x={x} y={y} width={w} height={h} preserveAspectRatio="xMidYMid slice" />
      </g>
      {grade === "night" && <><rect width={1920} height={1080} fill="#0c1636" opacity={0.5} /><rect width={1920} height={1080} fill="#3b5aa8" opacity={0.12} /></>}
      {grade === "dusk" && <rect width={1920} height={1080} fill="#7a3410" opacity={0.28} />}
      {grade === "warm" && <rect width={1920} height={1080} fill="#d88a2a" opacity={0.16} />}
      {grade === "smoke" && <rect width={1920} height={1080} fill="#2e2620" opacity={0.38} />}
      {grade === "dark" && <rect width={1920} height={1080} fill="#120c08" opacity={0.55} />}
      {grade === "sepia" && <><rect width={1920} height={1080} fill="#d8c29a" opacity={0.45} /><rect width={1920} height={1080} fill="#5a3e1e" opacity={0.18} /></>}
    </g>
  );
};

/** Foreground matte: the same plate drawn again AFTER the characters, clipped to `clip` (polygon, frame px). */
export const AJPlateFG: React.FC<React.ComponentProps<typeof AJPlate> & { clip: string; id: string }> = ({ clip, id, ...pl }) => (
  <g>
    <defs><clipPath id={`ajfg-${id}`}><polygon points={clip} /></clipPath></defs>
    <g clipPath={`url(#ajfg-${id})`}><AJPlate {...pl} /></g>
  </g>
);

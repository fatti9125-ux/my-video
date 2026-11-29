import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Rig } from "../Thanksgiving3/Kit";

/** Walk QA sheet: every rigged White House walking pose, 32 frames (one full step cycle) per page. */
const W: [string, string, number][] = [
  ["vp_wh_andrew_jackson", "1", 1],
  ["vp_wh_andrew_jackson", "2", 1],
  ["vp_wh_andrew_jackson", "7", 1],
  ["vp_wh_dolley_madison", "1", 1],
  ["vp_wh_paul_jennings", "1", 1],
  ["vp_wh_paul_jennings", "5", -1],
  ["vp_wh_paul_jennings", "6", 1],
  ["vp_wh_paul_jennings", "8", 1],
  ["vp_wh_redcoat", "1", 1],
  ["vp_wh_redcoat", "2", 1],
  ["vp_wh_redcoat", "7", 1],
  ["vp_wh_gleig", "1", 1],
  ["vp_wh_gleig", "11", 1],
  ["vp_wh_gleig", "2", 1],
  ["vp_wh_thomas_meacham", "1", 1],
  ["vp_wh_thomas_meacham", "2", 1],
  ["vp_wh_thomas_meacham", "9", 1],
  ["vp_wh_martin_van_buren", "1", 1],
  ["vp_wh_martin_van_buren", "2", 1],
  ["vp_wh_abraham_lincoln", "1", 1],
  ["vp_wh_abraham_lincoln", "2", 1],
  ["vp_wh_tad_lincoln", "1", 1],
  ["vp_wh_tad_lincoln", "2", 1],
  ["vp_wh_tad_lincoln", "8", 1],
  ["vp_wh_theodore_roosevelt", "1", 1],
  ["vp_wh_theodore_roosevelt", "2", 1],
  ["vp_wh_archie", "1", 1],
  ["vp_wh_archie", "2", 1],
  ["vp_wh_quentin", "1", 1],
  ["vp_wh_quentin", "2", 1],
  ["vp_wh_quentin", "5", -1],
  ["vp_wh_quentin", "7", 1],
  ["vp_wh_kermit", "1", 1],
  ["vp_wh_kermit", "2", 1],
  ["vp_wh_kermit", "5", -1],
  ["vp_wh_kermit", "6", 1],
  ["vp_wh_herbert_hoover", "1", 1],
  ["vp_wh_herbert_hoover", "2", 1],
  ["vp_wh_lou_hoover", "1", 1],
  ["vp_wh_lou_hoover", "2", 1],
  ["vp_wh_firefighter", "1", 1],
  ["vp_wh_firefighter", "2", 1],
  ["vp_wh_firefighter", "8", 1],
  ["vp_wh_firefighter", "9", 1],
  ["vp_wh_harry_truman", "1", 1],
  ["vp_wh_harry_truman", "2", 1],
  ["vp_wh_harry_truman", "8", 1],
  ["vp_wh_margaret_truman", "1", 1],
  ["vp_wh_margaret_truman", "2", 1],
  ["vp_wh_commissioner", "1", 1],
  ["vp_wh_commissioner", "2", 1],
  ["vp_wh_robert_preston", "1", 1],
  ["vp_wh_agent", "1", 1],
  ["vp_wh_jimmy_carter", "1", 1],
  ["vp_wh_jimmy_carter", "2", 1],
  ["vp_wh_sil_period", "1", -1],
  ["vp_wh_sil_period", "10", 1],
  ["vp_wh_sil_period", "4", -1],
  ["vp_wh_sil_period", "7", 1],
  ["vp_wh_sil_period", "9", 1],
  ["vp_wh_sil_modern", "10", 1],
  ["vp_wh_sil_modern", "7", 1],
  ["vp_wh_sil_modern", "8", 1],
  ["vp_wh_algonquin", "1", 1],
  ["vp_wh_algonquin", "12", 1],
  ["vp_wh_algonquin", "2", 1],
  ["vp_wh_algonquin", "5", 1],
  ["vp_wh_nanny", "12", 1],
  ["vp_wh_nanny", "4", 1],
  ["vp_wh_nanny", "5", 1],
  ["vp_wh_nanko", "1", 1],
  ["vp_wh_nanko", "2", 1],
  ["vp_wh_nanko", "8", -1],
  ["vp_wh_nanko", "9", -1],
  ["vp_wh_herbert_hoover", "0", 1],
  ["vp_wh_lou_hoover", "0", 1],
  ["vp_wh_firefighter", "0", 1],
  ["vp_wh_harry_truman", "0", 1],
  ["vp_wh_margaret_truman", "0", 1],
  ["vp_wh_commissioner", "0", 1],
  ["vp_wh_robert_preston", "0", 1],
  ["vp_wh_agent", "0", 1],
  ["vp_wh_jimmy_carter", "0", 1],
];
const COLS = 7, ROWS = 4, PER = COLS * ROWS, CW = 1920 / COLS, CH = 1080 / ROWS;
export const WALK_PAGES = Math.ceil(W.length / PER);

export const WalkTest: React.FC = () => {
  const f = useCurrentFrame();
  const page = Math.floor(f / 32) % WALK_PAGES;
  const at = page * 32;
  return (
    <AbsoluteFill style={{ background: "#eef1e6" }}>
      <svg viewBox="0 0 1920 1080" width={1920} height={1080}>
        {W.slice(page * PER, page * PER + PER).map(([c, p, dir], i) => {
          const cx = (i % COLS) * CW, cy = Math.floor(i / COLS) * CH;
          return (
            <g key={`${c}/${p}`}>
              <rect x={cx} y={cy} width={CW} height={CH} fill="none" stroke="#c9cfbd" />
              <line x1={cx + 6} x2={cx + CW - 6} y1={cy + CH - 22} y2={cy + CH - 22} stroke="#7a8a6a" strokeWidth={2} />
              <text x={cx + 6} y={cy + 16} fontSize={14} fontFamily="sans-serif" fill="#333">{`${c.replace("vp_wh_", "")}/${p}`}</text>
              <Rig c={c} pose={p} x={cx + CW / 2 - dir * 40} y={cy + CH - 22} h={CH - 52} walk={dir} at={at} until={at + 32} />
            </g>
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};

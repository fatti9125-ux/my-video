import React from "react";
import { useCurrentFrame } from "remotion";
import { MONTSERRAT } from "../fonts";
import { INK } from "./VPDKit";

/** Plates for the 40 s sample: Washington and Lee's colonnade (red brick, white columns, white cupola) and the 1956
 * mock-convention gym (stage, curtains, bunting, banner). Drawn in the pack's painted-plate manner: soft warm fills,
 * thin outline, one motivated light. */
const L = { stroke: INK, strokeWidth: 4, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };

const Tree: React.FC<{ x: number; y: number; s: number; d?: number }> = ({ x, y, s, d = 0 }) => {
  const f = useCurrentFrame(), sw = Math.sin((f + d * 20) / 26) * 0.7;
  const blobs = [[0, -330, 120], [-95, -270, 95], [95, -270, 100], [-55, -390, 85], [60, -400, 88], [0, -240, 100]];
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M -26 0 C -14 -80 -18 -150 -22 -230 L 22 -230 C 16 -150 16 -80 30 0 Z" fill="#7a5233" {...L} />
      <path d="M 6 -8 C 10 -80 8 -150 8 -225 L 22 -230 C 16 -150 16 -80 30 0 Z" fill="#5f3e26" />
      <g transform={`rotate(${sw})`}>
        {blobs.map(([a, b, r], i) => <circle key={i} cx={a} cy={b} r={r} fill="#5e8f3c" {...L} strokeWidth={9} />)}
        {blobs.map(([a, b, r], i) => <circle key={`f${i}`} cx={a} cy={b} r={r} fill="#5e8f3c" />)}
        {blobs.map(([a, b, r], i) => <circle key={`h${i}`} cx={a - r * 0.22} cy={b - r * 0.24} r={r * 0.62} fill="#86b653" opacity={0.75} />)}
        {[[-60, -300], [40, -330], [80, -250], [-20, -410], [-90, -240]].map(([a, b], i) => <path key={`l${i}`} d={`M ${a} ${b} q 12 -14 24 0 q 12 -14 24 0`} fill="none" stroke="#3f6b28" strokeWidth={5} strokeLinecap="round" />)}
      </g>
    </g>
  );
};
const Win: React.FC<{ x: number; y: number; w?: number; h?: number }> = ({ x, y, w = 44, h = 78 }) => (
  <g>
    <rect x={x - w / 2 - 6} y={y - 6} width={w + 12} height={h + 14} fill="#f6f1e4" {...L} strokeWidth={3} />
    <rect x={x - w / 2} y={y} width={w} height={h} fill="#6f97b3" stroke={INK} strokeWidth={2.5} />
    <path d={`M ${x - w / 2 + 4} ${y + h - 6} L ${x + 4} ${y + 4} L ${x + 16} ${y + 4} L ${x - w / 2 + 6} ${y + h - 2} Z`} fill="#a9cbdc" opacity={0.7} />
    <path d={`M ${x} ${y} v ${h} M ${x - w / 2} ${y + h / 2} h ${w}`} stroke="#f6f1e4" strokeWidth={4} />
  </g>
);
const Bricks: React.FC<{ x: number; y: number; w: number; h: number }> = ({ x, y, w, h }) => {
  const o: React.ReactNode[] = [];
  for (let r = 0; r * 26 < h - 10; r++) for (let c = 0; c * 92 < w - 40; c++) if ((r * 5 + c * 3) % 7 < 2) o.push(<path key={`${r}-${c}`} d={`M ${x + 14 + c * 92 + (r % 2) * 40} ${y + 16 + r * 26} h 26`} stroke="#8d4330" strokeWidth={3} strokeLinecap="round" />);
  return <g opacity={0.8}>{o}</g>;
};
const Col: React.FC<{ x: number; y0: number; y1: number; w: number }> = ({ x, y0, y1, w }) => (
  <g>
    <rect x={x - w / 2} y={y0} width={w} height={y1 - y0} fill="#fbf8ee" {...L} strokeWidth={3.5} />
    <rect x={x + w * 0.14} y={y0 + 3} width={w * 0.3} height={y1 - y0 - 6} fill="#cfcbd6" opacity={0.8} />
    <rect x={x - w * 0.78} y={y0 - 12} width={w * 1.56} height={14} fill="#fbf8ee" {...L} strokeWidth={3} />
    <rect x={x - w * 0.78} y={y1 - 8} width={w * 1.56} height={14} fill="#fbf8ee" {...L} strokeWidth={3} />
  </g>
);

export const Campus: React.FC = () => {
  const f = useCurrentFrame();
  const wing = (x: number, w: number) => (
    <g>
      <path d={`M ${x - 14} 470 L ${x + 20} 424 H ${x + w - 20} L ${x + w + 14} 470 Z`} fill="#6e7480" {...L} />
      <rect x={x} y={470} width={w} height={250} fill="#b8604a" {...L} />
      <Bricks x={x} y={470} w={w} h={250} />
      <rect x={x} y={470} width={w} height={26} fill="#f6f1e4" {...L} strokeWidth={3} />
      {Array.from({ length: Math.floor(w / 96) }, (_, i) => <g key={i}><Win x={x + 50 + i * 96} y={515} h={66} /><Win x={x + 50 + i * 96} y={622} h={72} /></g>)}
    </g>
  );
  return (
    <g>
      <defs>
        <linearGradient id="cs-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#6fb9e2" /><stop offset="1" stopColor="#d9f0f4" /></linearGradient>
        <linearGradient id="cs-lawn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#93bb55" /><stop offset="1" stopColor="#5f8f37" /></linearGradient>
      </defs>
      <rect width={1920} height={1080} fill="url(#cs-sky)" />
      {[[240, 150, 1], [1180, 96, 0.8], [1660, 210, 1.1]].map(([x, y, s], i) => (
        <g key={i} transform={`translate(${x + f * 0.25} ${y}) scale(${s})`} fill="#fdfefe"><ellipse rx={130} ry={34} /><circle cx={-50} cy={-26} r={44} /><circle cx={22} cy={-42} r={58} /><circle cx={78} cy={-14} r={36} /><ellipse cy={18} rx={118} ry={16} fill="#cfe4ee" /></g>))}
      <path d="M 0 560 Q 300 470 640 540 T 1300 520 T 1920 550 V 740 H 0 Z" fill="#7fa58c" opacity={0.8} />
      {wing(120, 520)}{wing(1280, 520)}
      {/* Washington Hall */}
      <g>
        <rect x={905} y={176} width={110} height={90} fill="#fbf8ee" {...L} />
        {[930, 960, 990].map((x) => <rect key={x} x={x - 8} y={192} width={16} height={60} rx={8} fill="#7d93a6" stroke={INK} strokeWidth={2.5} />)}
        <path d="M 896 178 Q 960 112 1024 178 Z" fill="#fbf8ee" {...L} />
        <path d="M 950 138 L 952 92 Q 960 74 968 92 L 970 138 Z" fill="#fbf8ee" {...L} strokeWidth={3} /><circle cx={960} cy={76} r={10} fill="#fbf8ee" {...L} strokeWidth={3} />
        <path d="M 640 330 L 690 262 H 1230 L 1280 330 Z" fill="#6e7480" {...L} />
        <rect x={650} y={330} width={620} height={400} fill="#c0664e" {...L} />
        <Bricks x={650} y={330} w={620} h={400} />
        {[700, 1220].map((x) => <g key={x}><Win x={x} y={390} /><Win x={x} y={590} h={90} /></g>)}
        <rect x={752} y={352} width={416} height={378} fill="#8f4836" />
        {[800, 880, 960, 1040, 1120].map((x) => <Win key={x} x={x} y={400} h={74} />)}
        {[800, 880, 1040, 1120].map((x) => <Win key={x} x={x} y={570} h={96} />)}
        <path d="M 930 712 V 590 Q 960 556 990 590 V 712 Z" fill="#3f5f48" {...L} />
        <path d="M 730 346 L 960 246 L 1190 346 Z" fill="#fbf8ee" {...L} /><path d="M 790 332 L 960 262 L 1130 332 Z" fill="#dedbe0" stroke={INK} strokeWidth={2.5} />
        <circle cx={960} cy={306} r={18} fill="#7d93a6" stroke={INK} strokeWidth={3} />
        <rect x={736} y={346} width={448} height={26} fill="#fbf8ee" {...L} strokeWidth={3} />
        {[762, 841, 920, 1000, 1079, 1158].map((x) => <Col key={x} x={x} y0={384} y1={704} w={30} />)}
        <rect x={730} y={710} width={460} height={16} fill="#e6e1d4" {...L} strokeWidth={3} /><rect x={712} y={726} width={496} height={16} fill="#d6d0c0" {...L} strokeWidth={3} />
      </g>
      <path d="M 0 726 Q 960 700 1920 726 V 1080 H 0 Z" fill="url(#cs-lawn)" />
      {/* brick walk */}
      <path d="M 892 742 H 1028 L 1330 1080 H 590 Z" fill="#c98a6c" {...L} />
      {Array.from({ length: 9 }, (_, i) => { const t = (i + 1) / 10, y = 742 + 338 * t * t, a = 892 - 302 * t * t, b = 1028 + 302 * t * t; return <path key={i} d={`M ${a} ${y} H ${b}`} stroke="#9c5c43" strokeWidth={2 + 3 * t} />; })}
      {[[760, 742, 70], [1160, 742, 70], [650, 748, 54], [1272, 748, 54]].map(([x, y, r], i) => <g key={i}><ellipse cx={x} cy={y} rx={r} ry={r * 0.52} fill="#4f7f35" {...L} /><ellipse cx={x - 12} cy={y - 8} rx={r * 0.6} ry={r * 0.26} fill="#7fae4a" /></g>)}
      {Array.from({ length: 34 }, (_, i) => { const x = (i * 227) % 1920, y = 800 + ((i * 71) % 260); return x > 560 && x < 1360 ? null : <path key={i} d={`M ${x} ${y} l 6 -16 l 6 16 l 7 -12 l 5 12`} fill="none" stroke="#4b7a2c" strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />; })}
      <ellipse cx={170} cy={850} rx={220} ry={30} fill="#3f6b28" opacity={0.45} /><ellipse cx={1760} cy={850} rx={220} ry={30} fill="#3f6b28" opacity={0.45} />
      <Tree x={130} y={850} s={1.5} /><Tree x={1790} y={850} s={1.45} d={1} />
    </g>
  );
};

/** The gym: warm hall, stage floor line y = 850, apron 850-1000, banner between the curtains. */
export const Gym: React.FC = () => {
  const f = useCurrentFrame();
  const swag = (x: number, w: number, y: number, i: number) => (
    <g key={`${x}-${y}`}>
      <path d={`M ${x} ${y} Q ${x + w / 2} ${y + 118} ${x + w} ${y} Z`} fill="#c8362e" {...L} strokeWidth={3.5} />
      <path d={`M ${x + w * 0.11} ${y} Q ${x + w / 2} ${y + 84} ${x + w * 0.89} ${y} Z`} fill="#fbf6ea" />
      <path d={`M ${x + w * 0.23} ${y} Q ${x + w / 2} ${y + 48} ${x + w * 0.77} ${y} Z`} fill="#2f4f8f" />
      {[0.38, 0.5, 0.62].map((q, j) => <circle key={j} cx={x + w * q} cy={y + (j === 1 ? 14 : 9)} r={4.5} fill="#fbf6ea" />)}
      <circle cx={x} cy={y + 4} r={9} fill="#e0b13c" stroke={INK} strokeWidth={3} key={i} />
    </g>
  );
  const sway = Math.sin(f / 30) * 3;
  return (
    <g>
      <defs>
        <linearGradient id="gy-wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8a5a3b" /><stop offset="1" stopColor="#c99763" /></linearGradient>
        <linearGradient id="gy-back" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1f3557" /><stop offset="1" stopColor="#3f6390" /></linearGradient>
        <linearGradient id="gy-cur" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#7d1d1f" /><stop offset="0.5" stopColor="#b8302d" /><stop offset="1" stopColor="#7d1d1f" /></linearGradient>
        <radialGradient id="gy-pool" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stopColor="#ffe9b0" stopOpacity={0.75} /><stop offset="1" stopColor="#ffe9b0" stopOpacity={0} /></radialGradient>
      </defs>
      <rect width={1920} height={1080} fill="url(#gy-wall)" />
      {/* side walls: tall gym windows */}
      {[60, 1690].map((x) => <g key={x}>
        <path d={`M ${x} 620 V 250 Q ${x + 85} 150 ${x + 170} 250 V 620 Z`} fill="#f2d68e" {...L} />
        <path d={`M ${x + 85} 200 V 620 M ${x} 330 H ${x + 170} M ${x} 430 H ${x + 170} M ${x} 530 H ${x + 170}`} stroke="#6b4329" strokeWidth={7} />
        <rect x={x - 14} y={616} width={198} height={18} fill="#8a5a3b" {...L} /></g>)}
      {/* stage opening */}
      <rect x={290} y={70} width={1340} height={790} fill="url(#gy-back)" {...L} strokeWidth={6} />
      {Array.from({ length: 16 }, (_, i) => <path key={i} d={`M ${330 + i * 84} 100 Q ${322 + i * 84 + sway} 480 ${330 + i * 84} 800`} stroke="#182a48" strokeWidth={5} fill="none" opacity={0.6} />)}
      <path d="M 290 800 H 1630 V 860 H 290 Z" fill="#b77b47" {...L} />
      {Array.from({ length: 15 }, (_, i) => <path key={i} d={`M ${340 + i * 90} 802 L ${300 + i * 96} 858`} stroke="#8a5a30" strokeWidth={3} />)}
      <ellipse cx={1010} cy={838} rx={430} ry={42} fill="url(#gy-pool)" />
      {/* banner */}
      <g transform={`rotate(${sway * 0.08} 960 120)`}>
        <path d="M 590 118 L 560 60 M 1330 118 L 1360 60" stroke={INK} strokeWidth={5} />
        <rect x={570} y={116} width={780} height={128} rx={6} fill="#fbf6ea" {...L} strokeWidth={5} />
        <rect x={584} y={130} width={752} height={100} fill="none" stroke="#c8362e" strokeWidth={6} />
        <text x={960} y={202} textAnchor="middle" fontFamily={MONTSERRAT} fontWeight={800} fontSize={60} textLength={690} lengthAdjust="spacingAndGlyphs" fill="#2f4f8f">MOCK CONVENTION 1956</text>
      </g>
      {/* curtains */}
      {[[250, 1], [1670, -1]].map(([x, d]) => <g key={x} transform={`translate(${x} 0) scale(${d} 1)`}>
        <path d="M 0 60 H 190 Q 214 300 150 520 Q 128 620 172 852 H 0 Z" fill="url(#gy-cur)" {...L} strokeWidth={5} />
        {[40, 84, 128].map((q) => <path key={q} d={`M ${q} 70 Q ${q + 20} 320 ${q * 0.8 + 6} 530 Q ${q * 0.8} 640 ${q + 14} 846`} stroke="#5e1416" strokeWidth={5} fill="none" />)}
        <path d="M -4 530 Q 80 556 150 516 L 146 550 Q 80 588 -4 562 Z" fill="#e0b13c" {...L} strokeWidth={3.5} /></g>)}
      <rect x={232} y={36} width={1456} height={34} fill="#e0b13c" {...L} strokeWidth={5} />
      {Array.from({ length: 6 }, (_, i) => swag(240 + i * 240, 240, 996 - 130, i))}
      <path d="M 0 860 H 1920 V 1080 H 0 Z" fill="#7a4a2b" /><rect x={200} y={852} width={1520} height={22} fill="#d39a5e" {...L} />
      <rect x={214} y={874} width={1492} height={206} fill="#94602f" {...L} />
      {Array.from({ length: 6 }, (_, i) => swag(224 + i * 246, 246, 882, i))}
    </g>
  );
};

/** Empty wooden chair in the space of Barkley's seated pose (pose 6), same browns. */
export const Chair: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => (
  <g transform={`translate(${x} ${y}) scale(${s}) translate(-296 -966)`} stroke="#0c0c0c" strokeWidth={15} strokeLinejoin="round">
    <path d="M 285 780 L 342 780 L 340 958 L 298 958 Z" fill="#b07a4e" />
    <path d="M 22 505 Q 22 455 88 456 L 118 460 Q 92 560 118 728 L 366 728 Q 398 760 362 786 L 122 786 L 96 958 L 52 958 L 72 780 Z" fill="#b07a4e" />
    <path d="M 96 470 Q 76 580 102 726" fill="none" stroke="#8d5b36" strokeWidth={10} />
  </g>
);

const HAIR = ["#2b2a35", "#4a3426", "#5b4228", "#33302f", "#6a5236"];
const SUIT = ["#2c3446", "#3b3344", "#2b4048", "#453a34"];
/** Audience seen from behind: rows of dark heads and shoulders with a warm rim from the stage. */
export const Backs: React.FC<{ y: number; n: number; r: number; seed?: number; cheer?: [number, number]; x0?: number; x1?: number }> = ({ y, n, r, seed = 1, cheer, x0 = -40, x1 = 1960 }) => {
  const f = useCurrentFrame();
  return (
    <g>
      {Array.from({ length: n }, (_, i) => {
        const q = (i * 37 + seed * 53) % 101, x = x0 + ((x1 - x0) * (i + 0.5)) / n + ((q % 9) - 4) * 4;
        const up = cheer && f >= cheer[0] + (q % 5) && f < cheer[1];
        const dy = up ? -Math.abs(Math.sin((f - cheer![0]) / 5 + q)) * r * 0.35 : Math.sin((f + q * 3) / 24) * 2;
        const rr = r * (0.92 + (q % 5) * 0.04);
        return (
          <g key={i} transform={`translate(${x} ${y + (q % 7) * 3 + dy})`}>
            {up && q % 3 !== 1 && <g stroke="#0c0b10" strokeWidth={5}>
              <path d={`M ${rr * 0.75} ${rr * 2} L ${rr * 1.3} ${-rr * 0.7} L ${rr * 1.75} ${-rr * 0.62} L ${rr * 1.6} ${rr * 2.2} Z`} fill={SUIT[q % 4]} />
              <circle cx={rr * 1.55} cy={-rr * 1.0} r={rr * 0.34} fill="#8a6250" /></g>}
            <path d={`M ${-rr * 1.55} ${rr * 4} Q ${-rr * 1.6} ${rr * 1.45} ${-rr * 0.4} ${rr * 1.25} H ${rr * 0.4} Q ${rr * 1.6} ${rr * 1.45} ${rr * 1.55} ${rr * 4} Z`} fill={SUIT[q % 4]} stroke="#0c0b10" strokeWidth={5} />
            <path d={`M ${-rr * 0.4} ${rr * 0.6} V ${rr * 1.35} H ${rr * 0.4} V ${rr * 0.6} Z`} fill="#75503f" stroke="#0c0b10" strokeWidth={5} />
            <circle cx={-rr * 0.98} cy={rr * 0.2} r={rr * 0.21} fill="#8a6250" stroke="#0c0b10" strokeWidth={4} /><circle cx={rr * 0.98} cy={rr * 0.2} r={rr * 0.21} fill="#8a6250" stroke="#0c0b10" strokeWidth={4} />
            <path d={`M ${-rr} ${rr * 0.2} C ${-rr * 1.12} ${-rr * 1.25} ${rr * 1.12} ${-rr * 1.25} ${rr} ${rr * 0.2} C ${rr * 0.92} ${rr * 0.7} ${rr * 0.62} ${rr * 0.98} ${rr * 0.42} ${rr * 1.02} L ${rr * 0.16} ${rr * 0.88} L ${-rr * 0.08} ${rr * 1.04} L ${-rr * 0.42} ${rr * 1.0} C ${-rr * 0.66} ${rr * 0.95} ${-rr * 0.92} ${rr * 0.7} ${-rr} ${rr * 0.2} Z`} fill={HAIR[q % 5]} stroke="#0c0b10" strokeWidth={5} strokeLinejoin="round" />
            <path d={`M ${rr * 0.1} ${-rr * 0.5} q ${rr * 0.34} ${rr * 0.3} ${rr * 0.2} ${rr * 0.8} M ${-rr * 0.14} ${-rr * 0.5} q ${-rr * 0.44} ${rr * 0.3} ${-rr * 0.3} ${rr * 0.8} M 0 ${-rr * 0.42} v ${rr * 0.86}`} fill="none" stroke="#0c0b10" strokeWidth={3.5} strokeLinecap="round" opacity={0.7} />
          </g>
        );
      })}
    </g>
  );
};
/** State-delegation placard on a pole. */
export const Placard: React.FC<{ x: number; y: number; t: string; c?: string; d?: number; cheer?: [number, number] }> = ({ x, y, t, c = "#fbf6ea", d = 0, cheer }) => {
  const f = useCurrentFrame(), up = cheer && f >= cheer[0] && f < cheer[1];
  const dy = up ? -Math.abs(Math.sin((f + d * 7) / 5)) * 34 : Math.sin((f + d * 17) / 20) * 4, rot = Math.sin((f + d * 23) / (up ? 7 : 26)) * (up ? 5 : 1.6);
  return (
    <g transform={`translate(${x} ${y + dy}) rotate(${rot})`}>
      <rect x={-7} y={30} width={14} height={420} fill="#a8743f" stroke={INK} strokeWidth={4} />
      <rect x={-118} y={-44} width={236} height={88} rx={5} fill={c} stroke={INK} strokeWidth={5} />
      <text y={17} textAnchor="middle" fontFamily={MONTSERRAT} fontWeight={800} fontSize={46} textLength={Math.min(200, t.length * 34)} lengthAdjust="spacingAndGlyphs" fill={c === "#fbf6ea" ? "#2f4f8f" : "#fbf6ea"}>{t}</text>
    </g>
  );
};

import React from "react";
import { AbsoluteFill } from "remotion";
import { VChar, type Ex } from "./VChar";
const EX: Ex[] = ["neutral", "angry", "pleased", "solemn", "surprised", "worried"];
export const USDTest: React.FC<{ c?: string }> = ({ c = "elbridge_gerry" }) => (
  <AbsoluteFill style={{ background: "#d9e6ee" }}>
    <svg viewBox="0 0 1920 1080" width={1920} height={1080}>
      {[1, 2, 3, 4, 5, 6].map((p, i) => <VChar key={p} c={c} pose={p} x={170 + i * 315} y={500} h={420} noBlink />)}
      {EX.map((e, i) => <VChar key={e} c={c} x={130 + i * 240} y={1060} h={420} e={e} noBlink />)}
      <VChar c={c} x={1600} y={1060} h={420} openNow noBlink />
      <VChar c={c} x={1820} y={1060} h={420} blinkNow pose={2} />
    </svg>
  </AbsoluteFill>
);

/** cast sheet: each row = one character, poses 1-6 + angry / pleased / surprised / talking-open */
export const USDCast: React.FC<{ cs?: string[] }> = ({ cs = ["elbridge_gerry"] }) => (
  <AbsoluteFill style={{ background: "#d9e6ee" }}>
    <svg viewBox="0 0 1920 1080" width={1920} height={1080}>
      {cs.map((c, r) => {
        const y = 250 + r * 270;
        return (
          <g key={c}>
            <text x={10} y={y - 215} fontSize={22} fontFamily="sans-serif" fill="#a00">{c}</text>
            {[1, 2, 3, 4, 5, 6].map((p, i) => <VChar key={p} c={c} pose={p} x={110 + i * 175} y={y} h={230} noBlink />)}
            {(["angry", "pleased", "surprised", "worried"] as Ex[]).map((e, i) => <VChar key={e} c={c} x={1180 + i * 150} y={y} h={230} e={e} noBlink />)}
            <VChar c={c} x={1800} y={y} h={230} openNow noBlink />
          </g>
        );
      })}
    </svg>
  </AbsoluteFill>
);

/** FX + motion-graphics test sheet: frame 0 = expressions, 1 = state card, 2 = chart + bubbles + Quill pointer, 3 = battle, 4 = US map */
import { useCurrentFrame } from "remotion";
import { Battle, Block3D, Bubble, Chart, Pointer, StateCard, USMap, PhotoFace, Title, Cap } from "./MG";
import { Quill } from "../Thanksgiving3/Kit";
export const USDFxTest: React.FC = () => {
  const f = useCurrentFrame();
  const FX = ["shock", "shout", "squint sweat", "cry", "sulk gloom", "vein shout", "qm wide", "grin blush", "xeyes", "tongue", "gasp excl", "frown sweat tremble"];
  const k = Math.floor(f / 10), lf = f % 10;
  return (
    <AbsoluteFill style={{ background: "#d9e6ee" }}>
      <svg viewBox="0 0 1920 1080" width={1920} height={1080}>
        {k === 0 && FX.map((x, i) => <g key={x}><VChar c={i % 2 ? "jack_walton" : "william_a_clark"} x={160 + (i % 6) * 320} y={i < 6 ? 500 : 1040} h={430} e={i % 3 === 1 ? "angry" : "neutral"} fx={x} noBlink openNow={i === 1 || i === 5} />
          <text x={160 + (i % 6) * 320} y={i < 6 ? 60 : 600} textAnchor="middle" fontSize={26} fill="#a00">{x}</text></g>)}
        {k === 1 && <StateCard st={["co", "ny", "ri", "ak", "id"][Math.min(4, lf)]} pin={["denver", "nyc", "providence", "anchorage", "caldwell"][Math.min(4, lf)]} pinAt={-30} fillAt={lf > 1 ? -30 : undefined} />}
        {k === 2 && <g>
          <Chart x={1200} y={460} pts={[[0, 0.1], [0.3, 0.7], [0.55, 0.35], [0.8, 0.9], [1, 0.2]]} at={-30} labels={["A", "B", "C", "D", "E"]} title="RECOUNTS" />
          <Quill pose="speaking_facing_right" x={420} y={1000} h={420}><Pointer /></Quill>
          <Bubble x={500} y={200} text="HAVE YOU NO SENSE OF DECENCY, SIR?" tx={480} ty={480} at={-60} w={700} h={200} />
          <Bubble x={1500} y={900} text="OUT!" tx={1300} ty={1060} at={-60} spiky w={360} h={170} size={70} red />
        </g>}
        {k === 3 && <Battle a="JACK WALTON" b="LEGISLATURE" hpA={[[0, 0.8]]} hpB={[[0, 0.3]]} text={[[-100, "WALTON used MARTIAL LAW!\nIt's not very effective..."]]} menuAt={-10}>
          <VChar c="jack_walton" pose={6} x={520} y={930} h={420} e="angry" fx="vein" />
          <Block3D text="IMPEACH" x={1420} y={520} />
        </Battle>}
        {k === 4 && <USMap red={[["co", -20], ["nd", -20], ["me", -20]]} hl="ri" />}
        {k === 5 && <g><rect width={1920} height={1080} fill="#2a241c" /><rect x={660} y={140} width={600} height={800} fill="#a89070" /><PhotoFace x={960} y={480} s={1} talk={[0, 99]} angry /><Title text="NEW YORK" y={150} /></g>}
      </svg>
      {k === 1 && <Cap text="MARCH 16, 1905" />}
    </AbsoluteFill>
  );
};

import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { Episode, epDuration, makeAlign, Over, type Shot, Steps, Svg, Swap } from "../Thanksgiving3/Episode";
import { Cap, QMarks, Quill, Speed, Stamp } from "../Thanksgiving3/Kit";
import { Bubble, INK, Sweat, V } from "../VP/VKit";
import { CamK, type CK } from "../WHD/WKit";
import { Tag2 } from "../WHD/WH1Parts";
import { AJPlate } from "./AJKit";
import { BulletBoard, Grade, NameCardL, XRay, YearFlip } from "./AJ1bParts";
import { SilFig, Stars } from "./AJ1aParts";
import { A, BigT, CardN, CountUp, Crowd, Drop, fc, Hop, Ink, P, Pop, Prop, Teal } from "./AJ2Parts";
import DATA from "./ep/aj4.json";

/**
 * "Andrew Jackson, but Only the Unhinged Parts", Part 4 (master VO 7:52.8-end): Number 10 The Bank War (lines 0-18,
 * incl. the 1832 surgery: BULLET COUNT 2 -> 1), Number 11 The Assassin (19-35), Number 12 The Exit (36-52), the ending
 * (53-62, final count 1). Every beat lands on a word (`wd`); captions / tags never over a face.
 */
const D = DATA as unknown as Parameters<typeof makeAlign>[0];
const { ln, wd } = makeAlign(D);
const K = (at: number, z: number, x = 960, y = 540, f = 8, ease?: "out" | "inOut"): CK => ({ at, z, x, y, f, ease });
const sx = (i: number, w: string, d = 0, base = i) => Math.round((wd(i, w) - ln(base)) * 30) + d;

const JP = "aj2_president", JD = "aj2_duel", ACT = "aj2_actions", MVB = "aj2_vanburen", CLY = "aj2_clay", CAL = "aj2_calhoun",
  LAW = "aj2_lawrence", CRO = "aj2_crockett", POLL = "aj2_poll", YTH = "aj2_youth";
const ROOM: [string, number][] = [["room", 0.07]];
const OUT: [string, number][] = [["wind", 0.06], ["birds", 0.04]];
const LAWN: [string, number][] = [["birds", 0.08]];
const PARTY: [string, number][] = [["crowd", 0.09], ["room", 0.04]];
const QUIET_EVE: [string, number][] = [["wind", 0.06], ["night", 0.04]];
const RY = 1010, RK = 0.6;

/** Quill in his studio (beak on the VO), bullet board on the right (n, optional flip from->n at flipAt). */
const Studio: React.FC<{ dur: number; pose?: string; board?: [number, number?, number?]; keys?: CK[]; quillX?: number; talk?: boolean; children?: React.ReactNode }> = ({ dur, pose = "speaking_facing_right", board, keys, quillX = 620, talk = true, children }) => (
  <CamK dur={dur} keys={keys ?? [K(0, 1.0, 960, 560), K(4, 1.12, quillX + 80, 620, Math.max(10, dur - 6), "inOut")]}>
    <Svg bg={<AJPlate n="studio" />}>
      {board && <BulletBoard x={1360} y={1010} w={760} n={board[0]} from={board[1]} flipAt={board[2]} />}
      <Quill pose={pose} x={quillX} y={1010} h={470} talk={talk} />
      {children}
    </Svg>
  </CamK>
);
/** Six presidents as cameo silhouettes with names; their veto tallies pop under them. */
const PRES6 = ["WASHINGTON", "J. ADAMS", "JEFFERSON", "MADISON", "MONROE", "J.Q. ADAMS"];
const Cameos: React.FC<{ at: number; step?: number }> = ({ at, step = 3 }) => (
  <g>
    {PRES6.map((n, i) => {
      const x = 260 + i * 280;
      return (
        <Pop key={n} at={at + i * step} cx={x} cy={430}>
          <ellipse cx={x} cy={430} rx={110} ry={140} fill="#f4efe2" stroke="#b08a3a" strokeWidth={14} />
          <ellipse cx={x} cy={430} rx={110} ry={140} fill="none" stroke={INK} strokeWidth={5} />
          <path transform={`translate(${x} 450)`} d="M -70 110 C -70 40 -40 30 -22 22 C -48 5 -50 -55 -10 -70 C 30 -82 52 -40 42 -10 C 38 8 30 18 22 22 C 45 30 70 40 70 110 Z" fill="#2a2f3a" />
          <text x={x} y={630} textAnchor="middle" fontFamily="Montserrat" fontWeight={800} fontSize={30} fill="#fff" stroke={INK} strokeWidth={5} paintOrder="stroke">{n}</text>
        </Pop>
      );
    })}
  </g>
);
/** A small dust cloud (scuffle) of grey puffs around x,y from `at`. */
const Dust: React.FC<{ x: number; y: number; at: number; s?: number }> = ({ x, y, at, s = 1 }) => {
  const f = useCurrentFrame();
  const t = f - at;
  if (t < 0) return null;
  return (
    <g>
      {Array.from({ length: 9 }, (_, i) => {
        const a = (i / 9) * Math.PI * 2 + t / 9, r = (120 + (i % 3) * 40) * s;
        const k = 0.8 + 0.25 * Math.sin((t + i * 3) / 2);
        return <ellipse key={i} cx={x + Math.cos(a) * r} cy={y + Math.sin(a) * r * 0.45} rx={90 * s * k} ry={60 * s * k} fill="#e6ddcc" stroke={INK} strokeWidth={5} />;
      })}
    </g>
  );
};
/** "click" misfire burst: a little white star + "CLICK" lettering at the muzzle. */
const Click: React.FC<{ x: number; y: number; at: number }> = ({ x, y, at }) => {
  const f = useCurrentFrame();
  const t = f - at;
  if (t < 0 || t > 30) return null;
  return (
    <g>
      {t < 4 && <polygon points={Array.from({ length: 10 }, (_, i) => { const a = (i / 10) * Math.PI * 2, r = i % 2 ? 12 : 34; return `${x + Math.cos(a) * r},${y + Math.sin(a) * r}`; }).join(" ")} fill="#fff" stroke={INK} strokeWidth={4} />}
      <text x={x + 20} y={y - 50} fontFamily="Montserrat" fontWeight={800} fontSize={64} fill="#fff" stroke={INK} strokeWidth={9} paintOrder="stroke" transform={`rotate(-8 ${x} ${y})`}>CLICK</text>
    </g>
  );
};
/** Something sliding in from off-screen right to x over `frames` (ease-out). */
function Slide({ at, dx, frames, children }: { at: number; dx: number; frames: number; children: React.ReactNode }) {
  const f = useCurrentFrame();
  const p = interpolate(f - at, [0, frames], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return <g transform={`translate(${dx * p * p} 0)`}>{children}</g>;
}
/** Dash (ease-in) by dx over frames from at. */
function Dash({ at, dx, frames, children }: { at: number; dx: number; frames: number; children: React.ReactNode }) {
  const f = useCurrentFrame();
  const p = interpolate(f - at, [0, frames], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return <g transform={`translate(${dx * p * p} 0)`}>{children}</g>;
}
/** A bullet flying in an arc from a to b over `frames` (spinning), optionally bouncing away after. */
const Flyer: React.FC<{ a: [number, number]; b: [number, number]; at: number; frames?: number; w?: number; bounce?: boolean }> = ({ a, b, at, frames = 12, w = 90, bounce }) => {
  const f = useCurrentFrame();
  const t = f - at;
  if (t < 0) return null;
  let x: number, y: number;
  if (t <= frames || !bounce) {
    const p = Math.min(1, t / frames);
    x = a[0] + (b[0] - a[0]) * p; y = a[1] + (b[1] - a[1]) * p - Math.sin(p * Math.PI) * 120;
  } else {
    const q = (t - frames) / 14;
    if (q > 1.4) return null;
    x = b[0] + (a[0] - b[0]) * 0.6 * q; y = b[1] - Math.sin(Math.min(1, q) * Math.PI) * 160 + Math.max(0, q - 1) * 600;
  }
  return <Prop k="aj_props6" p={12} x={x} y={y} w={w} rot={t * 24} />;
};
/** Confetti burst falling (celebration). */
const Confetti: React.FC<{ at: number; n?: number }> = ({ at, n = 50 }) => {
  const f = useCurrentFrame();
  const t = f - at;
  if (t < 0) return null;
  const C = ["#e0394a", "#f2c94c", "#3d7fb3", "#fff", "#4caf50"];
  return <g>{Array.from({ length: n }, (_, i) => {
    const x = (i * 157) % 1920 + Math.sin((t + i * 7) / 9) * 30, y = -40 + ((t * (6 + (i % 5)) + i * 41) % 1180);
    return <rect key={i} x={x} y={y} width={18} height={10} fill={C[i % 5]} transform={`rotate(${(t * 9 + i * 40) % 360} ${x + 9} ${y + 5})`} stroke={INK} strokeWidth={2} />;
  })}</g>;
};
/** Cheese: whole wheel -> cut wheel at `cut` -> small wedge at `wedge` -> gone (crumbs) at `gone`. */
const Cheese: React.FC<{ x: number; y: number; w: number; cut?: number; wedge?: number; gone?: number; stink?: number }> = ({ x, y, w, cut = 1e9, wedge = 1e9, gone = 1e9, stink = 1e9 }) => {
  const f = useCurrentFrame();
  const p = f >= gone ? -1 : f >= wedge ? 10 : f >= cut ? 9 : 8;
  return (
    <g>
      {p > 0 && <Prop k="aj_props4" p={p} x={x} y={y} w={p === 10 ? w * 0.45 : w} />}
      {p < 0 && [0, 1, 2, 3, 4, 5].map((i) => <circle key={i} cx={x - 140 + i * 56} cy={y + 60 + (i % 2) * 14} r={10 + (i % 3) * 4} fill="#f2b632" stroke={INK} strokeWidth={4} />)}
      {f >= stink && <Hop amp={14} period={18}><Prop k="aj_props4" p={11} x={x} y={y - w * 0.45} w={w * 0.5} opacity={0.85} /></Hop>}
    </g>
  );
};

const JF = fc(JP, 960, 1100, 0.92); // Jackson close-up face
const JC: [number, number] = [JF[0] + 40, JF[1] + 330]; // his chest (Dickinson bullet) in the close-up

export const SHOTS_4: Shot[] = [
  // 0 Number 10: The Bank War.
  { a: ln(0), el: (t, dur) => (<>
    <CamK dur={dur} keys={[K(0, 1.0), K(2, 1.1, 960, 560, Math.max(10, dur - 4), "inOut")]}><Svg bg={<AJPlate n="bank" />} /></CamK>
    <CardN n={10} title="The Bank War" />
  </>), amb: ROOM, sfx: [[0, "whoosh", 0.12], [2, "sub_thump", 0.22]] },

  // 1 Jackson hated the Second Bank of the United States.  Jackson glares at the bank (prop) that pops in; angry on "hated".
  { a: ln(1), el: (t, dur) => {
    const ha = t(wd(1, "hated")), ba = t(wd(1, "bank"));
    return (<>
      <CamK dur={dur} keys={[K(0, 1.0, 960, 560), K(ha, 1.08, 900, 560, 6)]}>
        <Svg bg={<AJPlate n="bank" />}>
          <A c={JP} x={560} y={RY} k={RK} e={[[0, 0], [ha, 2]]} vein={ha + 4} />
          <Pop at={ba} cx={1350} cy={560}><Prop k="aj_props5" p={3} x={1350} y={560} w={520} /></Pop>
        </Svg>
      </CamK>
      <Over><Tag2 x={1350} y={190} text="SECOND BANK OF THE U.S." at={ba} size={60} color="#f2c94c" rot={-3} /></Over>
    </>);
  }, amb: ROOM, sfx: [[sx(1, "hated"), "sub_thump", 0.14]] },

  // 2 He thought it gave too much power to rich elites.  Top-hatted elites crowd onto the bank; RICH ELITES tag.
  { a: ln(2), el: (t, dur) => {
    const po = t(wd(2, "power")), el = t(wd(2, "elites"));
    return (<>
      <CamK dur={dur} keys={[K(0, 1.05, 1100, 560), K(el, 1.12, 1250, 560, 6)]}>
        <Svg bg={<AJPlate n="bank" />}>
          <Grade color="#000" o={0.18} />
          <A c={JP} x={440} y={RY} k={RK} e={[[0, 2], [el + 4, 2]]} />
          <Prop k="aj_props5" p={3} x={1300} y={560} w={520} />
          <Pop at={po} cx={1080} cy={RY}><V c="wh_sil_period" p={0} x={1080} y={RY} h={460} /></Pop>
          <Pop at={po + 4} cx={1560} cy={RY}><V c="wh_sil_period" p={0} x={1560} y={RY} h={480} flip /></Pop>
          <Pop at={el} cx={1320} cy={RY}><V c="wh_sil_period" p={1} x={1320} y={RY + 20} h={470} /></Pop>
        </Svg>
      </CamK>
      <Over><Tag2 x={1320} y={180} text="RICH ELITES" at={el} size={92} color="#f2c94c" rot={-5} /></Over>
    </>);
  }, amb: ROOM, sfx: [[sx(2, "elites"), "pop", 0.1]] },

  // 3 Then in 1832, the bank's allies  Henry Clay steps up beside the bank; 1832 in the top band.
  { a: ln(3), el: (t, dur) => {
    const al = t(wd(3, "allies"));
    return (<>
      <CamK dur={dur} keys={[K(0, 1.0, 960, 560), K(al, 1.08, 1000, 560, 6)]}>
        <Svg bg={<AJPlate n="bank" />}>
          <Prop k="aj_props5" p={3} x={1450} y={560} w={460} />
          <A c={CLY} x={860} y={RY} k={RK} e={[[0, 0], [al, 5]]} at={al - 4} />
        </Svg>
      </CamK>
      <Cap text="1832" pos="top" />
      <Over><Tag2 x={1450} y={300} text="THE BANK'S ALLIES" at={al} size={60} color="#f2c94c" rot={-4} /></Over>
    </>);
  }, amb: ROOM, sfx: [[sx(3, "allies"), "pop", 0.1]] },

  // 4 tried to renew its charter early.  Clay holds up the charter; EARLY tag with a clock.
  { a: ln(4), el: (t, dur) => {
    const ch = t(wd(4, "charter")), ea = t(wd(4, "early"));
    return (<>
      <CamK dur={dur} keys={[K(0, 1.05, 1000, 560), K(ch, 1.12, 1100, 520, 6)]}>
        <Svg bg={<AJPlate n="bank" />}>
          <A c={CLY} x={860} y={RY} k={RK} e={[[0, 5]]} gesture={ch} />
          <Pop at={ch} cx={1350} cy={480}><Prop k="aj_props5" p={2} x={1350} y={480} w={400} rot={6} /></Pop>
          <Pop at={ea} cx={1660} cy={300}><Prop k="aj_props6" p={13} x={1660} y={300} w={200} /></Pop>
        </Svg>
      </CamK>
      <Over><Tag2 x={1600} y={480} text="EARLY" at={ea} size={84} color="#ff8a7a" rot={-6} /></Over>
    </>);
  }, amb: ROOM, sfx: [[sx(4, "charter"), "paper", 0.12]] },

  // 5 Jackson tells Martin Van Buren,  Jackson and Van Buren face each other in the office; name card.
  { a: ln(5), el: (t, dur) => {
    const ma = t(wd(5, "martin"));
    return (<>
      <Swap t={ma}
        a={<CamK dur={ma} keys={[K(0, 1.0, 960, 560)]}>
          <Svg bg={<AJPlate n="bank" />}>
            <A c={JP} x={620} y={RY} k={RK} e={2} />
            <A c={MVB} x={1320} y={RY} k={RK} flip e={0} />
          </Svg>
        </CamK>}
        b={<CamK dur={dur - ma} keys={[K(0, 1.0, 960, 560), K(2, 1.05, 1000, 540, Math.max(10, dur - ma - 4), "inOut")]}>
          <Svg bg={<AJPlate n="bank" zoom={1.3} ox={1300} oy={600} />}>
            <A c={MVB} x={1380} y={1080} k={0.8} flip e={0} />
          </Svg>
        </CamK>} />
      <NameCardL name="Martin Van Buren" sub="Jackson's closest ally" at={ma} />
    </>);
  }, amb: ROOM, sfx: [[sx(5, "martin"), "pop", 0.1]] },

  // 6 "The bank, Mr. Van Buren, is trying to kill me,  Quoted: Jackson talks (mouth on VO), angry; Van Buren worried.
  { a: ln(6), el: (t, dur) => {
    const ki = t(wd(6, "kill"));
    return (
      <CamK dur={dur} keys={[K(0, 1.3, 800, 520), K(ki, 1.45, 760, 480, 5)]}>
        <Svg bg={<AJPlate n="bank" />}>
          <A c={JP} x={620} y={RY} k={RK} e={[[0, 2]]} talk={[0, dur]} gesture={ki} />
          <A c={MVB} x={1320} y={RY} k={RK} flip e={[[0, 0], [ki + 4, 4]]} sweat={ki + 8} />
        </Svg>
      </CamK>
    );
  }, amb: ROOM },

  // 7 but I will kill it."  Close: Jackson, vein, push-in on "kill"; Van Buren shocked cut-in.
  { a: ln(7), el: (t, dur) => {
    const ki = t(wd(7, "kill"));
    return (
      <CamK dur={dur} keys={[K(0, 1.35, JF[0], JF[1] + 120), K(ki, 1.7, JF[0], JF[1] + 60, 4)]}>
        <Svg bg={<AJPlate n="bank" zoom={1.4} ox={700} oy={600} />}>
          <A c={JP} x={960} y={1100} k={0.92} e={[[0, 2]]} talk={[0, dur]} vein={ki} />
        </Svg>
      </CamK>
    );
  }, amb: ROOM, sfx: [[sx(7, "kill"), "sub_thump", 0.16]] },

  // 8 And he does. He vetoes the bill.  Jackson stamps (actions 2); VETO stamp on "vetoes".
  { a: ln(8), el: (t, dur) => {
    const ve = t(wd(8, "vetoes"));
    return (<>
      <CamK dur={dur} keys={[K(0, 1.0, 960, 560), K(ve, 1.1, 960, 600, 4)]}>
        <Svg bg={<AJPlate n="bank" />}>
          <P c={ACT} p={2} x={900} y={RY} k={0.62} />
          <Prop k="aj_props5" p={2} x={1420} y={640} w={340} rot={-4} />
        </Svg>
      </CamK>
      <Stamp lines={["VETO"]} at={ve} x={1450} y={300} rot={-10} variant="red" />
    </>);
  }, amb: ROOM },

  // 9 In fact, Jackson vetoes 12 bills as president.  Tally card + count up to 12.
  { a: ln(9), el: (t, dur) => {
    const ve = t(wd(9, "vetoes")), n = t(wd(9, "12"));
    return (
      <CamK dur={dur} keys={[K(0, 1.0, 960, 560)]}>
        <Svg bg={<Teal />}>
          <A c={JP} x={520} y={RY + 40} k={0.62} e={[[0, 5]]} />
          <Pop at={ve} cx={1300} cy={520}><Prop k="aj_props5" p={5} x={1300} y={520} w={480} /></Pop>
          <CountUp x={1300} y={930} from={0} to={12} a={ve} b={n + 4} size={130} fmt={(v) => `${v} VETOES`} />
        </Svg>
      </CamK>
    );
  }, amb: ROOM, sfx: [[sx(9, "12"), "ding", 0.12]] },

  // 10 The six presidents before him?  Six cameo silhouettes pop in a row.
  { a: ln(10), el: (t, dur) => (
    <CamK dur={dur} keys={[K(0, 1.0, 960, 560)]}>
      <Svg bg={<Teal />}>
        <Cameos at={0} step={4} />
        <BigT x={960} y={170} text="THE 6 BEFORE HIM" size={90} at={t(wd(10, "six"))} fill="#f2c94c" />
      </Svg>
    </CamK>
  ), amb: ROOM, sfx: [[0, "pop", 0.08]] },

  // 11 10, combined.  Their combined tally: 10, under them; Jackson's 12 beside it.
  { a: ln(11), el: (t, dur) => {
    const co = t(wd(11, "combined"));
    return (
      <CamK dur={dur} keys={[K(0, 1.0, 960, 560), K(co, 1.05, 960, 600, 8)]}>
        <Svg bg={<Teal />}>
          <g transform="translate(0 -120) scale(1)"><Cameos at={-30} /></g>
          <Pop at={0} cx={700} cy={800}><Prop k="aj_props5" p={6} x={700} y={800} w={330} /></Pop>
          <BigT x={700} y={1030} text="ALL 6: 10" size={64} at={co} />
          <Pop at={co} cx={1260} cy={800}><Prop k="aj_props5" p={5} x={1260} y={800} w={330} /></Pop>
          <BigT x={1260} y={1030} text="JACKSON: 12" size={64} at={co} fill="#f2c94c" />
        </Svg>
      </CamK>
    );
  }, amb: ROOM, sfx: [[sx(11, "combined"), "ding", 0.12]] },

  // 12 Oh, and that same year,  Quill in his studio, bullet board still at 2; 1832.
  { a: ln(12), el: (t, dur) => (<>
    <Studio dur={dur} board={[2]} pose="nervous_side_glance" />
    <Cap text="1832" pos="top" />
  </>), amb: ROOM },

  // 13 a surgeon finally pulls the Benton bullet out of his arm.  Jackson by the surgery chair; X-ray on the arm;
  //    the forceps slide in from the right on "pulls".
  { a: ln(13), el: (t, dur) => {
    const pu = t(wd(13, "pulls")), be = t(wd(13, "benton")), arm = t(wd(13, "arm"));
    const ap: [number, number] = [1020, 830];
    return (<>
      <CamK dur={dur} keys={[K(0, 1.0, 1100, 560), K(be, 1.25, ap[0] + 40, ap[1] - 40, 6)]}>
        <Svg bg={<AJPlate n="bank" />}>
          <A c={JP} x={880} y={RY} k={RK} e={[[0, 0], [arm + 4, 4]]} />
          <XRay x={ap[0]} y={ap[1]} r={95} at={be} label={false} />
          <Slide at={pu} dx={900} frames={10}><Prop k="aj_props5" p={8} x={ap[0] + 260} y={ap[1] - 20} w={300} rot={-10} /></Slide>
        </Svg>
      </CamK>
      <Over><Tag2 x={1500} y={220} text="BENTON BULLET" at={be} size={70} color="#ff8a7a" rot={-4} /></Over>
    </>);
  }, amb: ROOM, sfx: [[sx(13, "pulls"), "swish", 0.1]] },

  // 14 No anesthesia.  Big red X over a bottle; Jackson deadpan; Quill peeks, sweating.
  { a: ln(14), el: (t, dur) => {
    const an = t(wd(14, "anesthesia"));
    return (<>
      <CamK dur={dur} keys={[K(0, 1.1, 1100, 560)]}>
        <Svg bg={<AJPlate n="bank" />}>
          <A c={JP} x={880} y={RY} k={RK} e={0} />
          <Pop at={an} cx={1450} cy={500}><Prop k="aj_props5" p={4} x={1450} y={500} w={300} /></Pop>
        </Svg>
      </CamK>
      <Over><Tag2 x={1450} y={250} text="NO ANESTHESIA" at={an} size={76} color="#ff8a7a" rot={-5} /></Over>
      <Over><Quill pose="nervous_side_glance" x={250} y={1180} h={420} at={an + 4} enter={{ from: "bottom", frames: 5 }} /></Over>
    </>);
  }, amb: ROOM, sfx: [[sx(14, "anesthesia"), "sub_thump", 0.12]] },

  // 15 Jackson just bares his arm, grips his cane,  Swap to the cane pose on "grips".
  { a: ln(15), el: (t, dur) => {
    const gr = t(wd(15, "grips"));
    return (
      <CamK dur={dur} keys={[K(0, 1.0, 960, 560), K(gr, 1.12, 960, 520, 5)]}>
        <Svg bg={<AJPlate n="bank" />}>
          <Swap t={gr} a={<A c={JP} x={880} y={RY} k={RK} e={0} />} b={<P c={JP} p={6} x={900} y={RY} k={RK} />} />
          <Prop k="aj_props5" p={9} x={1450} y={760} w={380} />
        </Svg>
      </CamK>
    );
  }, amb: ROOM },

  // 16 and grits his teeth.  Close: angry grimace; the forceps yank; the bullet clinks into the basin.
  { a: ln(16), el: (t, dur) => {
    const gr = t(wd(16, "grits")), te = t(wd(16, "teeth"));
    return (
      <CamK dur={dur} keys={[K(0, 1.35, JF[0] + 120, JF[1] + 140), K(gr, 1.55, JF[0] + 60, JF[1] + 100, 4)]}>
        <Svg bg={<AJPlate n="bank" zoom={1.4} ox={1200} oy={600} />}>
          <A c={JP} x={960} y={1100} k={0.92} e={[[0, 0], [gr, 2]]} vein={gr + 2} sweat={gr + 6} />
          <Prop k="aj_props5" p={10} x={1500} y={960} w={360} />
          <Flyer a={[1200, 760]} b={[1500, 930]} at={te} frames={10} w={70} />
        </Svg>
      </CamK>
    );
  }, amb: ROOM, sfx: [[sx(16, "teeth", 10), "clang", 0.12]] },

  // 17 Good news: the counter goes down.  Studio: the board flips 2 -> 1 on "down".
  { a: ln(17), el: (t, dur) => (
    <Studio dur={dur} board={[1, 2, t(wd(17, "down"))]} />
  ), amb: ROOM, sfx: [[sx(17, "down"), "ding", 0.14]] },

  // 18 Bad news: the chest one is staying.  Jackson close; X-ray on the chest on "chest"; STAYING tag.
  { a: ln(18), el: (t, dur) => {
    const ch = t(wd(18, "chest")), st = t(wd(18, "staying"));
    return (<>
      <CamK dur={dur} keys={[K(0, 1.1, JF[0], JF[1] + 220), K(ch, 1.25, JC[0], JC[1] - 60, 5)]}>
        <Svg bg={<AJPlate n="bank" zoom={1.4} ox={960} oy={600} />}>
          <A c={JP} x={960} y={1100} k={0.92} e={[[0, 0], [st, 4]]} />
          <XRay x={JC[0] + 200} y={JC[1]} r={110} at={ch} />
        </Svg>
      </CamK>
      <Over><Tag2 x={1550} y={250} text="STAYING" at={st} size={90} color="#ff8a7a" rot={-6} /></Over>
    </>);
  }, amb: ROOM, sfx: [[sx(18, "chest"), "pop", 0.1]] },

  // 19 Number 11: The Assassin.
  { a: ln(19), el: (t, dur) => (<>
    <CamK dur={dur} keys={[K(0, 1.0), K(2, 1.1, 960, 560, Math.max(10, dur - 4), "inOut")]}><Svg bg={<AJPlate n="capitol" />} /></CamK>
    <CardN n={11} title="The Assassin" />
  </>), amb: OUT, sfx: [[0, "whoosh", 0.12], [2, "sub_thump", 0.22]] },

  // 20 January 30th, 1835. The U.S. Capitol.  Wide on the Capitol; date then place captions.
  { a: ln(20), el: (t, dur) => {
    const ca = t(wd(20, "capitol"));
    return (<>
      <CamK dur={dur} keys={[K(0, 1.0, 960, 560), K(2, 1.08, 1100, 520, Math.max(10, dur - 4), "inOut")]}><Svg bg={<AJPlate n="capitol" />} /></CamK>
      <Steps s={[[0, <Cap text="January 30, 1835" />], [ca, <Cap text="The U.S. Capitol" />]]} />
    </>);
  }, amb: OUT },

  // 21 Jackson is 67 and leaving a funeral.  Jackson with his cane on the plaza; mourners; AGE 67.
  { a: ln(21), el: (t, dur) => {
    const ag = t(wd(21, "67")), fu = t(wd(21, "funeral"));
    return (<>
      <CamK dur={dur} keys={[K(0, 1.0, 960, 560), K(fu, 1.08, 900, 580, 10)]}>
        <Svg bg={<AJPlate n="capitol" />}>
          <V c="wh_sil_period" p={0} x={1500} y={960} h={420} at={fu} />
          <V c="wh_sil_period" p={2} x={1700} y={960} h={420} at={fu + 3} />
          <P c={JP} p={6} x={800} y={RY} k={RK} />
        </Svg>
      </CamK>
      <Over><Tag2 x={480} y={250} text="AGE 67" at={ag} size={90} color="#f2c94c" rot={-5} /></Over>
    </>);
  }, amb: OUT },

  // 22 A man named Richard Lawrence steps out  Lawrence steps out from behind a column (right); name card.
  { a: ln(22), el: (t, dur) => {
    const ri = t(wd(22, "richard")), st = t(wd(22, "steps"));
    return (<>
      <CamK dur={dur} keys={[K(0, 1.0, 1100, 560), K(st, 1.08, 1160, 560, 6)]}>
        <Svg bg={<AJPlate n="capitol" />}>
          <A c={LAW} x={1380} y={RY} k={RK} flip e={[[0, 0], [st, 2]]} />
          <Speed x={1600} y={700} at={st} frames={4} dir={-1} />
        </Svg>
      </CamK>
      <NameCardL name="Richard Lawrence" sub="house painter" at={ri} />
    </>);
  }, amb: OUT, sfx: [[sx(22, "steps"), "whoosh", 0.1]] },

  // 23 and points a pistol at him.  Lawrence aims (pose 6, flipped to face Jackson); Jackson shocked.
  { a: ln(23), el: (t, dur) => {
    const po = t(wd(23, "points"));
    return (
      <CamK dur={dur} keys={[K(0, 1.06, 1100, 560), K(po, 1.25, 1000, 520, 5)]}>
        <Svg bg={<AJPlate n="capitol" />}>
          <A c={JP} x={600} y={RY} k={RK} e={[[0, 0], [po + 4, 3]]} sweat={po + 8} />
          <Swap t={po} a={<A c={LAW} x={1380} y={RY} k={RK} flip e={2} />} b={<P c={LAW} p={6} x={1340} y={RY} k={RK} flip />} />
        </Svg>
      </CamK>
    );
  }, amb: OUT, sfx: [[sx(23, "points"), "click", 0.1]] },

  // 24 He pulls the trigger. It misfires.  CLICK at the muzzle on "trigger"; MISFIRE tag; "?" marks.
  { a: ln(24), el: (t, dur) => {
    const tr = t(wd(24, "trigger")), mi = t(wd(24, "misfires"));
    return (<>
      <CamK dur={dur} keys={[K(0, 1.25, 1000, 520), K(tr, 1.4, 1050, 480, 3)]}>
        <Svg bg={<AJPlate n="capitol" />}>
          <A c={JP} x={600} y={RY} k={RK} e={3} />
          <P c={LAW} p={6} x={1340} y={RY} k={RK} flip />
          <Click x={1080} y={590} at={tr} />
          <QMarks x={1300} y={300} at={mi + 4} size={90} />
        </Svg>
      </CamK>
      <Over><Tag2 x={960} y={180} text="MISFIRE" at={mi} size={100} color="#ff8a7a" rot={-4} /></Over>
    </>);
  }, amb: OUT, sfx: [[sx(24, "trigger"), "click", 0.16], [sx(24, "misfires", 4), "boing", 0.08]] },

  // 25 So Lawrence pulls out a second pistol,  Second pistol pops into his other hand; PISTOL #2.
  { a: ln(25), el: (t, dur) => {
    const se = t(wd(25, "second"));
    return (<>
      <CamK dur={dur} keys={[K(0, 1.2, 1150, 540)]}>
        <Svg bg={<AJPlate n="capitol" />}>
          <A c={JP} x={600} y={RY} k={RK} e={4} />
          <P c={LAW} p={6} x={1340} y={RY} k={RK} flip />
          <Pop at={se} cx={1450} cy={820}><Prop k="aj_props5" p={12} x={1450} y={820} w={210} flip rot={-30} /></Pop>
        </Svg>
      </CamK>
      <Over><Tag2 x={1500} y={220} text="PISTOL #2" at={se} size={84} color="#f2c94c" rot={-5} /></Over>
    </>);
  }, amb: OUT, sfx: [[sx(25, "second"), "pop", 0.1]] },

  // 26 and that's when Jackson charges at him with his cane.  The cane charge (actions 0) dashes in with speed lines.
  { a: ln(26), el: (t, dur) => {
    const ch = t(wd(26, "charges")), ca = t(wd(26, "cane"));
    return (
      <CamK dur={dur} keys={[K(0, 1.0, 960, 560), K(ca, 1.15, 1100, 560, 5)]}>
        <Svg bg={<AJPlate n="capitol" />}>
          <A c={LAW} x={1460} y={RY} k={RK} flip e={[[0, 2], [ch + 6, 3]]} sweat={ch + 10} />
          <Swap t={ch} a={<A c={JP} x={500} y={RY} k={RK} e={2} vein={2} />} b={<Dash at={ch} dx={520} frames={10}><P c={ACT} p={0} x={500} y={RY} k={0.6} /></Dash>} />
          <Speed x={400} y={720} at={ch} frames={8} dir={1} />
        </Svg>
      </CamK>
    );
  }, amb: OUT, sfx: [[sx(26, "charges"), "whoosh", 0.14]] },

  // 27 The second pistol misfires too.  CLICK again; Lawrence worried.
  { a: ln(27), el: (t, dur) => {
    const mi = t(wd(27, "misfires"));
    return (<>
      <CamK dur={dur} keys={[K(0, 1.3, 1250, 520)]}>
        <Svg bg={<AJPlate n="capitol" />}>
          <P c={LAW} p={6} x={1340} y={RY} k={RK} flip />
          <Click x={1080} y={590} at={mi} />
          <P c={ACT} p={0} x={900} y={RY} k={0.6} />
        </Svg>
      </CamK>
      <Over><Tag2 x={960} y={180} text="MISFIRE #2" at={mi + 2} size={96} color="#ff8a7a" rot={-4} /></Over>
    </>);
  }, amb: OUT, sfx: [[sx(27, "misfires"), "click", 0.16]] },

  // 28 Both guns were later tested. Both worked fine.  Both pistols on the teal plate; green checks on "worked".
  { a: ln(28), el: (t, dur) => {
    const te = t(wd(28, "tested")), wo = t(wd(28, "worked"));
    return (<>
      <CamK dur={dur} keys={[K(0, 1.0, 960, 560)]}>
        <Svg bg={<Teal />}>
          <Prop k="aj_props5" p={11} x={640} y={540} w={520} />
          <Prop k="aj_props5" p={12} x={1280} y={540} w={520} />
          <Check x={640} y={760} at={wo} />
          <Check x={1280} y={760} at={wo + 4} />
        </Svg>
      </CamK>
      <Over><Tag2 x={960} y={200} text="TESTED" at={te} size={84} color="#f2c94c" /></Over>
    </>);
  }, amb: ROOM, sfx: [[sx(28, "worked"), "ding", 0.12]] },

  // 29 One expert put the odds of two misfires at 125,000 to 1.  The odds count up in the middle.
  { a: ln(29), el: (t, dur) => {
    const od = t(wd(29, "odds")), n = t(wd(29, "125000"));
    return (
      <CamK dur={dur} keys={[K(0, 1.0, 960, 560), K(n, 1.08, 960, 560, 10)]}>
        <Svg bg={<Teal />}>
          <BigT x={960} y={300} text="ODDS OF TWO MISFIRES" size={70} at={od} fill="#dfe9e6" />
          <CountUp x={960} y={600} from={0} to={125000} a={n - 4} b={n + 16} size={190} fill="#f2c94c" fmt={(v) => `${v.toLocaleString("en-US")} : 1`} />
        </Svg>
      </CamK>
    );
  }, amb: ROOM },

  // 30 Bystanders, including Congressman Davy Crockett,  Crockett on the plaza; name card on "Davy".
  { a: ln(30), el: (t, dur) => {
    const dv = t(wd(30, "davy"));
    return (<>
      <CamK dur={dur} keys={[K(0, 1.0, 960, 560)]}>
        <Svg bg={<AJPlate n="capitol" />}>
          <V c="wh_sil_period" p={0} x={1000} y={RY} h={480} />
          <V c="wh_sil_period" p={1} x={1720} y={RY} h={480} flip />
          <A c={CRO} x={1360} y={RY} k={RK} e={[[0, 0], [dv, 2]]} />
        </Svg>
      </CamK>
      <NameCardL name="Davy Crockett" sub="Congressman from Tennessee" at={dv} />
    </>);
  }, amb: OUT, sfx: [[sx(30, "davy"), "pop", 0.1]] },

  // 31 wrestle Lawrence to the ground.  Dust-cloud scuffle; then Lawrence flat (pose 7), Crockett over him; stars.
  { a: ln(31), el: (t, dur) => {
    const wr = t(wd(31, "wrestle")), gr = t(wd(31, "ground"));
    return (
      <CamK dur={dur} keys={[K(0, 1.05, 960, 600), K(gr, 1.15, 960, 640, 4)]}>
        <Svg bg={<AJPlate n="capitol" />}>
          <Swap t={gr}
            a={<g><Dust x={960} y={820} at={wr} s={1.3} /></g>}
            b={<g><P c={LAW} p={7} x={960} y={RY} k={RK} /><P c={CRO} p={6} x={1360} y={RY} k={RK} flip /><Stars x={760} y={800} at={gr} r={80} /></g>} />
        </Svg>
      </CamK>
    );
  }, amb: OUT, sfx: [[sx(31, "wrestle"), "whack", 0.12], [sx(31, "ground"), "thud", 0.14]] },

  // 32 It's the first attempt  Capitol wide; FIRST tag.
  { a: ln(32), el: (t, dur) => (<>
    <CamK dur={dur} keys={[K(0, 1.0, 960, 560), K(2, 1.06, 960, 520, Math.max(10, dur - 4), "inOut")]}><Svg bg={<AJPlate n="capitol" />} /></CamK>
    <Over><Tag2 x={960} y={200} text="THE FIRST" at={t(wd(32, "first"))} size={110} color="#f2c94c" /></Over>
  </>), amb: OUT },

  // 33 to kill a sitting American president.  Jackson, unbothered, with his cane.
  { a: ln(33), el: (t, dur) => (
    <CamK dur={dur} keys={[K(0, 1.0, 960, 560), K(2, 1.1, 960, 520, Math.max(10, dur - 4), "inOut")]}>
      <Svg bg={<AJPlate n="capitol" />}><P c={JP} p={6} x={960} y={RY} k={RK} /></Svg>
    </CamK>
  ), amb: OUT },

  // 34 The universe tried to add another one.  Studio: a bullet flies at the board and bounces off.
  { a: ln(34), el: (t, dur) => {
    const ad = t(wd(34, "add"));
    return (
      <Studio dur={dur} board={[1]} keys={[K(0, 1.0, 960, 560), K(ad, 1.1, 1200, 600, 8)]}>
        <Flyer a={[2000, 300]} b={[1360, 740]} at={ad} frames={12} w={110} bounce />
      </Studio>
    );
  }, amb: ROOM, sfx: [[sx(34, "add", 12), "clang", 0.12]] },

  // 35 Jackson said no.  Jackson points (pose 5); NO stamp.
  { a: ln(35), el: (t, dur) => {
    const no = t(wd(35, "no"));
    return (<>
      <CamK dur={dur} keys={[K(0, 1.0, 960, 560), K(no, 1.1, 900, 540, 4)]}>
        <Svg bg={<AJPlate n="capitol" />}>
          <Swap t={no} a={<A c={JP} x={760} y={RY} k={RK} e={2} />} b={<P c={JP} p={5} x={820} y={RY} k={RK} />} />
        </Svg>
      </CamK>
      <Stamp lines={["NO."]} at={no} x={1450} y={380} rot={-9} variant="red" />
    </>);
  }, amb: OUT },

  // 36 Number 12: The Exit.
  { a: ln(36), el: (t, dur) => (<>
    <CamK dur={dur} keys={[K(0, 1.0), K(2, 1.1, 960, 560, Math.max(10, dur - 4), "inOut")]}><Svg bg={<AJPlate n="whExt" />} /></CamK>
    <CardN n={12} title="The Exit" />
  </>), amb: LAWN, sfx: [[0, "whoosh", 0.12], [2, "sub_thump", 0.22]] },

  // 37 And then, right before leaving office,  The White House; year 1837 top.
  { a: ln(37), el: (t, dur) => (<>
    <CamK dur={dur} keys={[K(0, 1.0, 960, 560), K(2, 1.08, 960, 600, Math.max(10, dur - 4), "inOut")]}>
      <Svg bg={<AJPlate n="whExt" />}><A c={JP} x={960} y={880} k={0.3} e={0} /></Svg>
    </CamK>
    <Cap text="1837" pos="top" />
  </>), amb: LAWN },

  // 38 Jackson throws one last party.  Reception: confetti, guests hopping; Jackson pleased.
  { a: ln(38), el: (t, dur) => {
    const pa = t(wd(38, "party"));
    return (
      <CamK dur={dur} keys={[K(0, 1.0, 960, 560), K(pa, 1.06, 960, 560, 6)]}>
        <Svg bg={<AJPlate n="reception" />}>
          <A c={JP} x={960} y={RY - 40} k={0.55} e={[[0, 0], [pa, 5]]} />
          <Crowd y={1080} x0={-100} x1={2020} n={8} h={340} rows={1} hop={12} seed={21} at={pa} />
          <Confetti at={pa} />
        </Svg>
      </CamK>
    );
  }, amb: PARTY, sfx: [[sx(38, "party"), "cheer", 0.1]] },

  // 39 The guest of honor: a cheese.  The giant wheel drops in under a spotlight.
  { a: ln(39), el: (t, dur) => {
    const gu = t(wd(39, "guest")), ch = t(wd(39, "cheese"));
    return (<>
      <CamK dur={dur} keys={[K(0, 1.0, 960, 560), K(ch, 1.12, 960, 640, 5)]}>
        <Svg bg={<AJPlate n="reception" />}>
          <Grade color="#000" o={0.35} />
          <path d="M 860 0 L 1060 0 L 1400 1080 L 520 1080 Z" fill="#fff6c2" opacity={0.25} />
          <Drop at={ch} cx={960} cy={900}><Prop k="aj_props4" p={8} x={960} y={820} w={720} /></Drop>
        </Svg>
      </CamK>
      <Over><Tag2 x={960} y={180} text="GUEST OF HONOR" at={gu} size={96} color="#f2c94c" /></Over>
    </>);
  }, amb: ROOM, sfx: [[sx(39, "cheese", 8), "thud", 0.16]] },

  // 40 A dairy farmer in New York had sent him a wheel  A farmer rolls the wheel in; "New York" caption.
  { a: ln(40), el: (t, dur) => {
    const ny = t(wd(40, "new")), wh = t(wd(40, "wheel"));
    return (<>
      <CamK dur={dur} keys={[K(0, 1.0, 960, 560)]}>
        <Svg bg={<AJPlate n="whExt" />}>
          <V c="wh_sil_period" p={10} x={560} y={1040} h={520} />
          <Roll at={wh - 20} x0={-600} x1={1200} y={920} frames={26}><Prop k="aj_props4" p={8} x={0} y={0} w={520} /></Roll>
        </Svg>
      </CamK>
      <Cap text="New York" at={ny} />
    </>);
  }, amb: LAWN, sfx: [[sx(40, "wheel"), "rumble", 0.1]] },

  // 41 weighing about 1,400 pounds.  The wheel on a scale-ish count; 1,400 LBS counts up.
  { a: ln(41), el: (t, dur) => {
    const n = t(wd(41, "1400"));
    return (
      <CamK dur={dur} keys={[K(0, 1.0, 960, 560)]}>
        <Svg bg={<AJPlate n="whExt" />}>
          <Grade color="#000" o={0.3} />
          <Prop k="aj_props4" p={8} x={960} y={760} w={760} />
          <CountUp x={960} y={300} from={0} to={1400} a={n - 6} b={n + 12} size={170} fill="#f2c94c" fmt={(v) => `${v.toLocaleString("en-US")} LBS`} />
        </Svg>
      </CamK>
    );
  }, amb: LAWN, sfx: [[sx(41, "pounds"), "thud", 0.12]] },

  // 42 It sat in the White House ripening for over a year.  The wheel in the hall; stink lines; the clock spins.
  { a: ln(42), el: (t, dur) => {
    const ri = t(wd(42, "ripening")), ye = t(wd(42, "year"));
    return (<>
      <CamK dur={dur} keys={[K(0, 1.0, 960, 560), K(ri, 1.08, 960, 600, 8)]}>
        <Svg bg={<AJPlate n="reception" />}>
          <Cheese x={960} y={820} w={640} stink={ri} />
          <Spin at={0} x={1600} y={300}><Prop k="aj_props6" p={13} x={0} y={0} w={220} /></Spin>
        </Svg>
      </CamK>
      <Over><Tag2 x={420} y={260} text="1+ YEAR" at={ye} size={90} color="#f2c94c" rot={-5} /></Over>
    </>);
  }, amb: ROOM },

  // 43 In 1837, he opens the doors and lets the public eat it.  Crowd rushes in; the wheel gets cut on "eat".
  { a: ln(43), el: (t, dur) => {
    const op = t(wd(43, "opens")), ea = t(wd(43, "eat"));
    return (<>
      <CamK dur={dur} keys={[K(0, 1.0, 960, 560), K(ea, 1.06, 960, 600, 6)]}>
        <Svg bg={<AJPlate n="reception" />}>
          <Cheese x={960} y={820} w={640} cut={ea} stink={0} />
          <Crowd y={1060} x0={1900} x1={3300} n={8} h={380} rows={2} hop={14} seed={23} at={op} vx={-12} />
        </Svg>
      </CamK>
      <Cap text="1837" pos="top" />
    </>);
  }, amb: PARTY, sfx: [[sx(43, "opens"), "stampede", 0.1]] },

  // 44 It's gone in about two hours.  Wedge -> crumbs; the smell stays; 2 HOURS tag.
  { a: ln(44), el: (t, dur) => {
    const go = t(wd(44, "gone")), ho = t(wd(44, "hours"));
    return (<>
      <CamK dur={dur} keys={[K(0, 1.0, 960, 560), K(go, 1.1, 960, 640, 5)]}>
        <Svg bg={<AJPlate n="reception" />}>
          <Cheese x={960} y={820} w={640} cut={-10} wedge={0} gone={go} stink={0} />
        </Svg>
      </CamK>
      <Over><Tag2 x={1450} y={260} text="2 HOURS" at={ho} size={96} color="#f2c94c" rot={-5} /></Over>
    </>);
  }, amb: ROOM, sfx: [[sx(44, "gone"), "pop", 0.1]] },

  // 45 Jackson retires to his Tennessee estate, the Hermitage.  Hermitage lawn; Jackson in his chair; caption.
  { a: ln(45), el: (t, dur) => {
    const he = t(wd(45, "hermitage"));
    return (<>
      <CamK dur={dur} keys={[K(0, 1.0, 960, 560), K(2, 1.08, 900, 600, Math.max(10, dur - 4), "inOut")]}>
        <Svg bg={<AJPlate n="hermitage" />}><P c={ACT} p={6} x={700} y={1040} k={0.6} /></Svg>
      </CamK>
      <Cap text="The Hermitage, Tennessee" at={he} />
    </>);
  }, amb: LAWN },

  // 46 According to a biography written decades later,  An old biography (drawn page) on the teal plate.
  { a: ln(46), el: (t, dur) => {
    const de = t(wd(46, "decades"));
    return (<>
      <CamK dur={dur} keys={[K(0, 1.0, 960, 560), K(2, 1.08, 960, 560, Math.max(10, dur - 4), "inOut")]}>
        <Svg bg={<Teal />}>
          <Prop k="aj_props3" p={1} x={960} y={560} w={600} />
          <Ink x={960} y={400} text="THE LIFE OF" size={46} />
          <Ink x={960} y={470} text="ANDREW JACKSON" size={54} />
          <Ink x={960} y={560} text="a biography" size={34} color="#7a5a2a" />
        </Svg>
      </CamK>
      <Over><Tag2 x={1500} y={220} text="DECADES LATER" at={de} size={70} color="#f2c94c" rot={-5} /></Over>
    </>);
  }, amb: ROOM, sfx: [[0, "paper", 0.1]] },

  // 47 someone asks him if he has any regrets.  Visitor bubble; Jackson in his chair.
  { a: ln(47), el: (t, dur) => {
    const as = t(wd(47, "asks"));
    return (
      <CamK dur={dur} keys={[K(0, 1.0, 960, 560)]}>
        <Svg bg={<AJPlate n="hermitage" />}>
          <P c={ACT} p={6} x={620} y={1040} k={0.6} />
          <V c="wh_sil_period" p={0} x={1380} y={1040} h={560} flip />
          <Bubble x={1380} y={200} w={560} text="Any regrets?" at={as} tail={[1360, 420]} />
        </Svg>
      </CamK>
    );
  }, amb: LAWN, sfx: [[sx(47, "asks"), "pop", 0.08]] },

  // 48 His answer: he never shot Henry Clay,  Jackson angry; Clay pops in, shocked; REGRET #1.
  { a: ln(48), el: (t, dur) => {
    const sh = t(wd(48, "shot")), cl = t(wd(48, "clay"));
    return (<>
      <CamK dur={dur} keys={[K(0, 1.0, 960, 560)]}>
        <Svg bg={<AJPlate n="hermitage" />}>
          <A c={JP} x={600} y={RY} k={RK} e={[[0, 0], [sh, 2]]} vein={sh + 4} />
          <A c={CLY} x={1340} y={RY} k={RK} flip e={[[0, 3]]} at={cl} sweat={cl + 6} />
        </Svg>
      </CamK>
      <Over><Tag2 x={1340} y={200} text="REGRET #1" at={cl} size={84} color="#ff8a7a" rot={-5} /></Over>
    </>);
  }, amb: LAWN, sfx: [[sx(48, "clay"), "pop", 0.1]] },

  // 49 and he never hanged John C. Calhoun.  Calhoun pops in, shocked; REGRET #2.
  { a: ln(49), el: (t, dur) => {
    const ca = t(wd(49, "calhoun"));
    return (<>
      <CamK dur={dur} keys={[K(0, 1.0, 960, 560)]}>
        <Svg bg={<AJPlate n="hermitage" />}>
          <A c={JP} x={600} y={RY} k={RK} e={2} />
          <A c={CAL} x={1340} y={RY} k={RK} flip e={[[0, 3]]} at={ca - 6} sweat={ca + 4} />
        </Svg>
      </CamK>
      <Over><Tag2 x={1340} y={200} text="REGRET #2" at={ca} size={84} color="#ff8a7a" rot={-5} /></Over>
    </>);
  }, amb: LAWN, sfx: [[sx(49, "calhoun"), "pop", 0.1]] },

  // 50 Historians aren't sure he really said it,  Studio: Quill side-eye, "?" marks.
  { a: ln(50), el: (t, dur) => (
    <Studio dur={dur} pose="nervous_side_glance" board={[1]} talk={false}>
      <QMarks x={700} y={300} at={t(wd(50, "sure"))} />
    </Studio>
  ), amb: ROOM, sfx: [[sx(50, "sure"), "boing", 0.08]] },

  // 51 but it does sound like him.  Quill deadpan.
  { a: ln(51), el: (t, dur) => <Studio dur={dur} pose="deadpan_wings_folded" board={[1]} />, amb: ROOM },

  // 52 June 8th, 1845. Andrew Jackson dies, age 78.  Hermitage at dusk; headstone and wreath; date caption.
  { a: ln(52), el: (t, dur) => {
    const di = t(wd(52, "dies"));
    return (<>
      <CamK dur={dur} keys={[K(0, 1.0, 960, 560), K(2, 1.08, 960, 600, Math.max(10, dur - 4), "inOut")]}>
        <Svg bg={<AJPlate n="hermitage" grade="dusk" />}>
          <Pop at={di} cx={960} cy={760}>
            <Prop k="aj_props6" p={11} x={960} y={760} w={420} />
            <Ink x={960} y={740} text="ANDREW" size={40} />
            <Ink x={960} y={790} text="JACKSON" size={40} />
            <Ink x={960} y={840} text="1767 - 1845" size={30} />
          </Pop>
          <Prop k="aj_props6" p={10} x={1260} y={900} w={200} at={di + 6} />
        </Svg>
      </CamK>
      <Cap text="June 8, 1845" />
    </>);
  }, amb: QUIET_EVE },

  // 53 And at his funeral, legend says his pet parrot,  Coffin + mourners; Poll on a perch; POLL tag.
  { a: ln(53), el: (t, dur) => {
    const pa = t(wd(53, "parrot"));
    return (<>
      <CamK dur={dur} keys={[K(0, 1.0, 960, 560), K(pa, 1.15, 1300, 600, 6)]}>
        <Svg bg={<AJPlate n="hermitage" grade="dusk" />}>
          <V c="wh_sil_period" p={0} x={300} y={1040} h={480} />
          <V c="wh_sil_period" p={2} x={520} y={1040} h={460} />
          <Prop k="aj_props6" p={9} x={860} y={900} w={560} />
          <Prop k="aj_props6" p={10} x={860} y={820} w={200} />
          <P c={POLL} p={0} x={1360} y={980} k={0.45} at={pa - 4} />
        </Svg>
      </CamK>
      <Over><Tag2 x={1360} y={260} text="POLL" at={pa} size={96} color="#f2c94c" rot={-5} /></Over>
    </>);
  }, amb: QUIET_EVE },

  // 54 Poll, started swearing, loud and long.  Poll squawks (swear bubbles); mourners shocked.
  { a: ln(54), el: (t, dur) => {
    const sw = t(wd(54, "swearing")), lo = t(wd(54, "long"));
    return (
      <CamK dur={dur} keys={[K(0, 1.1, 1100, 560), K(sw, 1.2, 1200, 520, 4)]}>
        <Svg bg={<AJPlate n="hermitage" grade="dusk" />}>
          <V c="wh_sil_period" p={0} x={520} y={1040} h={480} />
          <Prop k="aj_props6" p={9} x={860} y={900} w={560} />
          <Swap t={sw} a={<P c={POLL} p={0} x={1360} y={980} k={0.45} />} b={<P c={POLL} p={5} x={1360} y={980} k={0.45} />} />
          {[0, 9, 18, 27].map((d, i) => (
            <Pop key={i} at={sw + d} cx={1200 + (i % 2) * 360} cy={300 - (i % 3) * 60}>
              <Prop k="aj_props6" p={7} x={1200 + (i % 2) * 360} y={300 - (i % 3) * 60} w={300 - i * 20} rot={(i % 2 ? 8 : -8)} />
            </Pop>
          ))}
          <QMarks x={520} y={420} at={sw + 6} size={90} />
        </Svg>
      </CamK>
    );
  }, amb: QUIET_EVE, sfx: [[sx(54, "swearing"), "squawk", 0.14], [sx(54, "long"), "squawk", 0.1]] },

  // 55 The only source is a man who remembered it as a boy,  A boy silhouette by the coffin; SOURCE tag.
  { a: ln(55), el: (t, dur) => {
    const so = t(wd(55, "source")), bo = t(wd(55, "boy"));
    return (<>
      <CamK dur={dur} keys={[K(0, 1.0, 960, 560), K(bo, 1.1, 760, 640, 8)]}>
        <Svg bg={<AJPlate n="hermitage" grade="dusk" />}>
          <Prop k="aj_props6" p={9} x={1060} y={900} w={560} />
          <SilFig kind="boy" x={680} y={1040} h={300} at={bo - 6} />
        </Svg>
      </CamK>
      <Over><Tag2 x={960} y={200} text="ONE SOURCE" at={so} size={96} color="#f2c94c" /></Over>
    </>);
  }, amb: QUIET_EVE },

  // 56 more than 70 years later.  Year flips 1845 -> 1916+ on the teal plate.
  { a: ln(56), el: (t, dur) => (
    <CamK dur={dur} keys={[K(0, 1.0, 960, 560)]}>
      <Svg bg={<Teal />}>
        <BigT x={960} y={600} text="70+ YEARS LATER" size={130} at={t(wd(56, "70"))} fill="#f2c94c" />
      </Svg>
    </CamK>
  ), amb: ROOM },

  // 57 So maybe he was buried with the Dickinson bullet  The chest X-ray, sepia.
  { a: ln(57), el: (t, dur) => {
    const di = t(wd(57, "dickinson"));
    return (
      <CamK dur={dur} keys={[K(0, 1.1, JF[0], JF[1] + 220), K(di, 1.25, JC[0], JC[1] - 60, 6)]}>
        <Svg bg={<AJPlate n="hermitage" zoom={1.4} ox={960} oy={600} grade="sepia" />}>
          <A c={JP} x={960} y={1100} k={0.92} e={0} />
          <XRay x={JC[0] + 200} y={JC[1]} r={110} at={di} />
          <Grade color="#8a6a3a" o={0.2} />
        </Svg>
      </CamK>
    );
  }, amb: QUIET_EVE },

  // 58 still inside him, 39 years after the duel.  Flash back to the duel clearing; years 1806 -> 1845.
  { a: ln(58), el: (t, dur) => {
    const y39 = t(wd(58, "39")), du = t(wd(58, "duel"));
    return (
      <CamK dur={dur} keys={[K(0, 1.0, 960, 560), K(du, 1.06, 960, 560, 8)]}>
        <Svg bg={<AJPlate n="duel" grade="sepia" />}>
          <A c={JD} x={700} y={RY} k={RK} e={0} />
          <YearFlip x={1350} y={300} s={0.8} from={1806} to={1845} at={y39 - 6} end={du + 6} />
        </Svg>
      </CamK>
    );
  }, amb: QUIET_EVE },

  // 59 Orphan at 14. Shot twice. Pulled one out,  Recap: the youth (worried) -> two bullets -> one flies out.
  { a: ln(59), el: (t, dur) => {
    const sh = t(wd(59, "shot")), pu = t(wd(59, "pulled"));
    return (<>
      <Swap t={sh}
        a={<CamK dur={sh} keys={[K(0, 1.0, 960, 560)]}><Svg bg={<AJPlate n="cabin" grade="sepia" />}><A c={YTH} x={960} y={RY} k={RK} e={4} /></Svg></CamK>}
        b={<CamK dur={dur - sh} keys={[K(0, 1.0, 960, 560)]}><Svg bg={<Teal />}>
          <Pop at={0} cx={760} cy={540}><Prop k="aj_props6" p={12} x={760} y={540} w={220} /></Pop>
          <Swap t={pu - sh} a={<Pop at={4} cx={1160} cy={540}><Prop k="aj_props6" p={12} x={1160} y={540} w={220} /></Pop>}
            b={<Flyer a={[1160, 540]} b={[2100, 200]} at={pu - sh} frames={12} w={220} />} />
        </Svg></CamK>} />
      <Steps s={[[0, <Cap text="Orphan at 14" />], [sh, <Cap text="Shot twice" />], [pu, <Cap text="Pulled one out" />]]} />
    </>);
  }, amb: ROOM, sfx: [[sx(59, "pulled"), "whoosh", 0.1]] },

  // 60 kept the other. Final count: one bullet,  Studio: the board at 1, push in on "one".
  { a: ln(60), el: (t, dur) => {
    const on = t(wd(60, "one"));
    return <Studio dur={dur} board={[1]} keys={[K(0, 1.0, 960, 560), K(on, 1.35, 1360, 760, 6)]} />;
  }, amb: ROOM, sfx: [[sx(60, "one"), "ding", 0.12]] },

  // 61 and absolutely zero regrets. Except two.  ZERO REGRETS; then Clay + Calhoun pop in on "two".
  { a: ln(61), el: (t, dur) => {
    const ze = t(wd(61, "zero")), tw = t(wd(61, "two"));
    return (<>
      <CamK dur={dur} keys={[K(0, 1.0, 960, 560)]}>
        <Svg bg={<AJPlate n="hermitage" />}>
          <A c={JP} x={960} y={RY} k={RK} e={[[0, 5], [tw, 2]]} />
          <A c={CLY} x={420} y={RY} k={0.5} e={3} at={tw} />
          <A c={CAL} x={1500} y={RY} k={0.5} flip e={3} at={tw + 3} />
        </Svg>
      </CamK>
      <Steps s={[[ze, <Over><Tag2 x={960} y={170} text="0 REGRETS" at={ze} size={100} color="#f2c94c" /></Over>], [tw, <Over><Tag2 x={960} y={170} text="EXCEPT TWO" at={tw} size={100} color="#ff8a7a" /></Over>]]} />
    </>);
  }, amb: LAWN, sfx: [[sx(61, "two"), "pop", 0.1]] },

  // 62 I'm Quill. See you next time.  Quill's closing pose in the studio (board at 1).
  { a: ln(62), el: (t, dur) => <Studio dur={dur} pose="closing_hoo" board={[1]} keys={[K(0, 1.1, 800, 600), K(4, 1.0, 960, 560, Math.max(10, dur - 6), "inOut")]} />, amb: ROOM },
];

/** Roll a child from x0 to x1 over frames (ease-out) with rotation, at y. */
function Roll({ at, x0, x1, y, frames, children }: { at: number; x0: number; x1: number; y: number; frames: number; children: React.ReactNode }) {
  const f = useCurrentFrame();
  const p = interpolate(f - at, [0, frames], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const e = 1 - (1 - p) ** 2;
  const x = x0 + (x1 - x0) * e;
  return <g transform={`translate(${x} ${y}) rotate(${e * 200})`}>{children}</g>;
}
/** Clock spin (time passing). */
function Spin({ at, x, y, children }: { at: number; x: number; y: number; children: React.ReactNode }) {
  const f = useCurrentFrame();
  return <g transform={`translate(${x} ${y}) rotate(0)`}>{children}<line x1={0} y1={0} x2={0} y2={-70} stroke={INK} strokeWidth={8} strokeLinecap="round" transform={`rotate(${Math.max(0, f - at) * 24})`} /></g>;
}
/** Green check mark drawn on. */
function Check({ x, y, at }: { x: number; y: number; at: number }) {
  const f = useCurrentFrame();
  if (f < at) return null;
  const p = interpolate(f - at, [0, 6], [0, 1], { extrapolateRight: "clamp" });
  return <path d={`M ${x - 60} ${y} L ${x - 15} ${y + 50} L ${x + 70} ${y - 60}`} fill="none" stroke="#4caf50" strokeWidth={26} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={260} strokeDashoffset={260 * (1 - p)} />;
}
export const D4 = DATA as unknown as Parameters<typeof makeAlign>[0];
export const AJ4_DURATION = epDuration(D4);
export const AndrewJackson4: React.FC<{ noAudio?: boolean }> = ({ noAudio }) => <Episode data={D4} shots={SHOTS_4} noAudio={noAudio} />;
void Sweat; void Speed;

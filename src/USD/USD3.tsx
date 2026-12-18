import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { Episode, epDuration, makeAlign, type Shot, Steps, Svg, Swap } from "../Thanksgiving3/Episode";
import { QMarks } from "../Thanksgiving3/Kit";
import { CamK, type CK } from "../WHD/WKit";
import {
  Ballot, BallotBox, Bars, Burst, C, Cal, Chair, CL, Clock, Counter, Doc, Glow, INK, MoneyBag, Name, Paper, PH, Plate, type PlateN, Pop, Smoke, Fire,
} from "./UKit";
import DATA from "./ep/usd3.json";
import { Battle, Block3D, Cap, Chart, Pin, Pointer, StateShape, USMap, Water, cityAt } from "./MG";
import { Peek, StateTitle, Studio, Tally, Walker } from "./USD1";
import { At, Big, Bomb, FadeOut, Flash, from, GH, Hit, Limo, Mark, March, Muzzle, Plane, Plaque, Q2, Row, Teapot, Trace, TVCam, XSlash, Year } from "./Kit3";

/**
 * "Every US State's Darkest Political Moment", PART 3 (master VO 9:32.7-14:09.0): Kentucky, Louisiana, California,
 * Texas, then (from "crowds, then governments": serious, no comic SFX) Kansas, Missouri, Washington, Wyoming and
 * West Virginia. Every state name opens on its painted state map (StateTitle); the user's own pack characters with
 * Agent-Flappy fx; Quill as presenter / peeker / companion. Violence is shown non-graphically.
 */
const D = DATA as unknown as Parameters<typeof makeAlign>[0];
const AL = makeAlign(D);
const ln = AL.ln, wd = AL.wd;
const K = (at: number, z: number, x = 960, y = 540, f = 8, ease?: "out" | "inOut"): CK => ({ at, z, x, y, f, ease });
const FY = 1010, QY = 1018;
const sx = (i: number, w: string, base: number, d = 0, n = 0) => Math.round((wd(i, w, n) - ln(base)) * 30) + d;

const GOE = "william_goebel", TAY = "william_s_taylor", HUE = "huey_long", WEI = "carl_weiss", RFK = "robert_f_kennedy", SIR = "sirhan_sirhan",
  JFK = "john_f_kennedy", CON = "john_connally", LBJ = "lyndon_b_johnson", JAC = "jacqueline_kennedy", OSW = "lee_harvey_oswald", RUB = "jack_ruby",
  JBR = "john_brown", BOG = "lilburn_boggs", CHA = "don_chafin", NG = "national_guardsman", PO = "police_officer", AG = "federal_agent",
  JDG = "court_judge", MIN = "coal_miner", FAR = "depression_farmer", SET = "wagon_train_settler", CHI = "chinese_resident", RSM = "red_shirt_militia",
  VOT = "voter_at_polls", BV = "black_voter", TRP = "state_trooper", ED = "black_newspaper_editor";
const LEG = (i: number) => [AG, JDG, ED][((i % 3) + 3) % 3];

const IN = { z: 1.25, cy: 1000 }, OUT = { z: 1.15, cy: 1080 };
type Grade = "warm" | "night" | "dusk" | "fire" | "cold" | "sepia" | "dim";
const P: React.FC<{ n: PlateN; z?: number; cx?: number; cy?: number; grade?: Grade; children?: React.ReactNode }> = (p) => <Plate {...p} />;
const ROOM: [string, number][] = [["room", 0.08]];
const WIND: [string, number][] = [["wind", 0.06]];
const CROWD: [string, number][] = [["crowd", 0.1]];
const NIGHT: [string, number][] = [["night", 0.08]];
const FIRE: [string, number][] = [["fire", 0.1]];

/* the hotel deathbed (59_ky zoomed 3x on the bed): pillow at screen x ~660-855, blanket to x ~1335 */
const BEDV = { n: "59_ky" as PlateN, z: 1.3, cx: 960, cy: 700 };
const Blanket: React.FC = () => (
  <g stroke={INK} strokeWidth={6} strokeLinejoin="round">
    <path d="M812 470 Q796 300 905 262 Q1150 236 1428 272 L1428 470 Z" fill="#8aa3a6" />
    <path d="M812 470 Q796 300 905 262 Q930 330 900 470 Z" fill="#e8e0cc" />
  </g>
);

/* the 1963 motorcade: the car faces left; seats relative to the car's ground centre */
const RIDE = { y: 1000, h: 460, con: -170, jfk: 170, jac: 300 };
const Motorcade: React.FC<{ x: number; jfk?: React.ReactNode; con?: React.ReactNode; jac?: React.ReactNode }> = ({ x, jfk, con, jac }) => (
  <g>
    {jac ?? <C c={JAC} x={x + RIDE.jac} y={RIDE.y - 14} h={RIDE.h * 0.95} e="pleased" fx="grin" />}
    {jfk ?? <C c={JFK} x={x + RIDE.jfk} y={RIDE.y} h={RIDE.h} e="pleased" fx="grin" />}
    {con ?? <C c={CON} x={x + RIDE.con} y={RIDE.y} h={RIDE.h} e="pleased" />}
    <g transform={`translate(${x} ${RIDE.y})`}><Limo /></g>
  </g>
);
/** car x over the shot */
function CarX({ x0, x1, f0, f1, children }: { x0: number; x1: number; f0: number; f1: number; children: (x: number) => React.ReactNode }) {
  const f = useCurrentFrame();
  return <>{children(interpolate(f, [f0, f1], [x0, x1], CL))}</>;
}

/* ================================================================================================= SHOTS */
export const SHOTS_USD3: Shot[] = [
  /* ------------------------------------------------------------------------------------------- KENTUCKY */
  // 0  Kentucky, Kentucky.  STATE TITLE (Frankfort).
  { a: 0, el: (t, dur) => <StateTitle st="ky" pin="frankfort" pinT={t(wd(0, "kentucky", 1))} dur={dur} q="point" />, amb: WIND },

  // 1  And this is where it gets strange.  Quill in the studio, sweating side-eye, red question marks.
  { a: ln(1), el: (t, dur) => (
    <CamK dur={dur} keys={[K(0, 1.0, 960, 540), K(t(wd(1, "strange")), 1.25, 960, 600, 8)]}>
      <Svg bg={<Studio />}>
        <Q2 pose="nervous_side_glance" x={960} y={QY} h={460} />
        <QMarks x={1240} y={420} at={t(wd(1, "strange")) + 2} />
      </Svg>
    </CamK>
  ), amb: ROOM },

  // 2-3  The 1899 governor's race is so close and so dirty that the legislature investigates the result.  The
  // capitol: Goebel and Taylor face off, a tally board pops between them (191,331 v 193,714); both fume on "dirty";
  // an INQUIRY file drops on "investigates".
  { a: ln(2), el: (t, dur) => {
    const cl = t(wd(2, "close")), di = t(wd(2, "dirty")), inv = t(wd(3, "investigates"));
    return (<>
      <CamK dur={dur} keys={[K(0, 1.0, 960, 540), K(di, 1.12, 960, 560, 8), K(inv, 1.0, 960, 540, 10)]}>
        <Svg bg={<P n="22_ky" {...OUT} />}>
          <C c={GOE} pose={3} x={560} y={FY} e={[[0, "neutral"], [di, "angry"]]} talk={[cl, di + 20]} gesture={8} fx={[[di, "vein shout"], [inv, "sweat"]]} />
          <C c={TAY} pose={3} x={1360} y={FY} flip e={[[0, "neutral"], [di + 4, "angry"]]} fx={[[di + 4, "vein"], [inv + 4, "sweat"]]} />
          <Pop at={cl} x={960} y={390} s={1.05}><Tally x={0} y={0} a="GOEBEL" b="TAYLOR" na="191K" nb="194K" /></Pop>
          <Pop at={inv} x={960} y={720} s={1.1} rot={-6} drop><Paper title="INQUIRY" w={250} /></Pop>
        </Svg>
      </CamK>
      <Year y="1899" at={t(wd(2, "1899"))} until={inv} />
    </>);
  }, amb: CROWD, sfx: [[sx(3, "investigates", 2, 8), "paper", 0.12]] },

  // 4-5  Their man, Democrat William Goebel, is about to be declared the winner.  Goebel grinning; name card; a
  // WINNER plate pops; Quill side-eye.
  { a: ln(4), el: (t, dur) => {
    const wi = t(wd(4, "william")), ab = t(wd(5, "about")), wn = t(wd(5, "winner"));
    return (<>
      <CamK dur={dur} keys={[K(0, 1.15, 1250, 560), K(wn, 1.3, 1200, 560, 8)]}>
        <Svg bg={<P n="22_ky" {...OUT} />}>
          <C c={GOE} pose={1} x={1350} y={FY} e={[[0, "pleased"]]} fx={[[0, "grin"], [wn, "grin blush"]]} gesture={8} />
          <Pop at={wn} x={1000} y={330} s={0.95} rot={-6}><Plaque t="WINNER" c="#c8a22d" /></Pop>
          <Q2 pose="deadpan_wings_folded" x={720} y={QY} h={360} at={ab} />
        </Svg>
      </CamK>
      <Name name="William Goebel" at={wi} until={ab} />
    </>);
  }, amb: CROWD },

  // 6-7  January 30th, 1900. Goebel walks toward the Capitol in Frankfort.  Goebel walks across the capitol lawn.
  { a: ln(6), el: (t, dur) => (<>
    <CamK dur={dur} keys={[K(0, 1.0, 960, 540), K(30, 1.05, 940, 540, Math.max(40, dur - 30))]}>
      <Svg bg={<P n="22_ky" />}>
        <Walker c={GOE} x={220} w={[0, dur + 20]} dir={1} e="neutral" />
      </Svg>
    </CamK>
    <Cap text="JANUARY 30, 1900" at={0} until={t(ln(7))} />
  </>), amb: WIND },

  // 8-9  A shot comes from the state office building next door. Goebel goes down.  Muzzle flash in a window, the
  // red hit, he drops; the camera pushes on him; Quill peeks.
  { a: ln(8), el: (t, dur) => {
    const sh = t(wd(8, "shot")), dn = t(wd(9, "down"));
    return (<>
      <CamK dur={dur} keys={[K(0, 1.0, 960, 540), K(dn + 2, 1.3, 1000, 760, 8)]} shake={[[sh + 1, 8, 8]]}>
        <Svg bg={<P n="22_ky" />}>
          <Muzzle x={528} y={172} at={sh} r={40} />
          <Swap t={dn} a={<C c={GOE} pose={1} x={980} y={FY} e={[[0, "neutral"], [sh + 2, "surprised"]]} fx={[[sh + 2, "shock sweat"]]} />}
            b={<C c={GOE} pose={1} x={1250} y={FY - 110} h={PH} rot={-90} e="worried" fx="sweat" />} />
          <Hit x={990} y={790} at={sh + 1} r={75} />
        </Svg>
      </CamK>
      <Peek at={dn + 6} pose="startled_recoil" />
    </>);
  }, amb: WIND, sfx: [[sx(8, "shot", 8), "pistol", 0.45]] },

  // 10-11  The next day, lying in a hotel bed, he's sworn in as governor.  The hotel bed: a judge reads the oath;
  // a GOVERNOR plate pops; Goebel smiles weakly.
  { a: ln(10), el: (t, dur) => {
    const sw = t(wd(11, "sworn")), gv = t(wd(11, "governor"));
    return (
      <CamK dur={dur} keys={[K(0, 1.0, 960, 540), K(sw, 1.1, 1060, 600, 10)]}>
        <Svg bg={<P {...BEDV} />}>
          <C c={GOE} pose={1} x={1110} y={340} h={520} rot={-90} e={[[0, "worried"], [gv, "pleased"]]} fx={[[0, "sweat"], [gv, "blush"]]} />
          <Blanket />
          <C c={JDG} pose={4} x={1640} y={FY} flip e="solemn" talk={[sw, dur]} />
          <Pop at={gv} x={1160} y={235} s={0.95}><Plaque t="GOVERNOR" /></Pop>
        </Svg>
      </CamK>
    );
  }, amb: ROOM },

  // 12  Three days after that, he's dead.  Same bed, the light gone blue; eyes closed; a calendar 3 DAYS; Quill
  // pleads quietly.
  { a: ln(12), el: (t, dur) => {
    const de = t(wd(12, "dead"));
    return (
      <CamK dur={dur} keys={[K(0, 1.1, 1060, 600), K(de, 1.2, 1000, 640, 12)]}>
        <Svg bg={<P {...BEDV} grade="night" />}>
          <Swap t={de} a={<C c={GOE} pose={1} x={1110} y={340} h={520} rot={-90} e="worried" fx="sweat" />}
            b={<C c={GOE} pose={1} x={1110} y={340} h={520} rot={-90} e="solemn" blinkNow />} />
          <Blanket />
          <Pop at={0} x={1600} y={330} s={0.9}><Cal big="3" small="DAYS" /></Pop>
        </Svg>
      </CamK>
    );
  }, amb: NIGHT },

  // 13-14  For a while, Kentucky has two governors, two legislatures and two militias.  Battle screen: REPUBLICANS
  // (Taylor) v DEMOCRATS; "x2" blocks on every "two".
  { a: ln(13), el: (t, dur) => {
    const g2 = t(wd(13, "two")), l2 = t(wd(14, "two")), m2 = t(wd(14, "two", 1));
    return (
      <CamK dur={dur} keys={[K(0, 1.0, 960, 540)]} shake={[[m2 + 2, 6, 5]]}>
        <Svg bg={<rect width={1920} height={1080} fill="#cfe9c4" />}>
          <Battle a="DEMOCRATS" b="REPUBLICANS" hpA={[[0, 1]]} hpB={[[0, 1]]} menuAt={0} menuUntil={g2}
            text={[[0, "What will\nKENTUCKY do?"], [g2, "KENTUCKY now has\nTWO GOVERNORS!"], [l2, "...TWO LEGISLATURES..."], [m2, "...and TWO MILITIAS!"]]}>
            {[0, 1, 2].map((i) => <C key={i} c={NG} pose={1} x={330 + i * 190} y={1010 + (i % 2) * 10} h={460} e="angry" at={m2 + i * 3} fx="squint" />)}
            <C c={TAY} pose={1} x={1420} y={610} h={420} flip e="angry" fx={[[0, "vein"], [g2, "shout vein"]]} />
            <Swap t={g2} a={null} b={<Block3D text="x2" x={870} y={330} size={130} />} />
          </Battle>
        </Svg>
      </CamK>
    );
  }, amb: ROOM, sfx: [[sx(13, "two", 13), "whoosh", 0.1], [sx(14, "two", 13, 0, 1), "drums", 0.12]] },

  // 15-16  The Republican governor orders his legislature to meet in London... London, Kentucky.  Taylor points;
  // LONDON + a clock tower pop; on the second "London" the tower is crossed out and the sign reads LONDON, KY;
  // Quill's question marks.
  { a: ln(15), el: (t, dur) => {
    const or = t(wd(15, "orders")), l1 = t(wd(16, "london")), l2 = t(wd(16, "london", 1));
    return (<>
      <CamK dur={dur} keys={[K(0, 1.0, 960, 540), K(l2, 1.12, 900, 520, 8)]}>
        <Svg bg={<P n="22_ky" {...OUT} />}>
          <C c={TAY} pose={3} x={1420} y={FY} flip e={[[0, "angry"], [l2, "pleased"]]} talk={[or, l2]} gesture={10} fx={[[0, "shout"], [l2, "grin"]]} />
          <Pop at={l1} x={560} y={520} s={1.1}><g><rect x={-60} y={-60} width={120} height={360} fill="#cdbb95" stroke={INK} strokeWidth={6} /><path d="M-70 -60 L0 -170 L70 -60 Z" fill="#7a6a4a" stroke={INK} strokeWidth={6} /><Clock r={50} /></g></Pop>
          <Swap t={l2} a={<Pop at={l1} x={850} y={300} s={1}><Plaque t="LONDON" c="#2f4a7a" /></Pop>} b={<Pop at={l2} x={850} y={300} s={1}><Plaque t="LONDON, KY" c="#c8372d" /></Pop>} />
          <Pop at={l2} x={560} y={600} s={1.1}><XSlash at={l2} /></Pop>
          <Q2 pose="nervous_side_glance" x={860} y={QY} h={340} at={l2 + 4} talk={false} />
          <QMarks x={860} y={560} at={l2 + 6} size={90} />
        </Svg>
      </CamK>
    </>);
  }, amb: WIND },

  // 17  The Republican governor ends up fleeing to Indiana.  Taylor bolts right, sweating; INDIANA sign.
  { a: ln(17), el: (t, dur) => {
    const fl = t(wd(17, "fleeing"));
    return (
      <CamK dur={dur} keys={[K(0, 1.0, 960, 540)]}>
        <Svg bg={<P n="22_ky" {...OUT} />}>
          <Swap t={fl} a={<C c={TAY} pose={5} x={900} y={FY} e="worried" fx="sweat tremble" />}
            b={<Walker c={TAY} x={900} w={[fl, dur + 30]} dir={1} e="worried" fx="sweat" />} />
          <Pop at={t(wd(17, "indiana"))} x={1560} y={330} s={1}><Plaque t={"INDIANA \u2192"} c="#c8a22d" /></Pop>
        </Svg>
      </CamK>
    );
  }, amb: WIND },

  // 18-19  Goebel is still the only American governor assassinated in office.  Quill the presenter at the US map:
  // only Kentucky turns red.
  { a: ln(18), el: (t, dur) => {
    const on = t(wd(18, "only"));
    return (
      <CamK dur={dur} keys={[K(0, 1.0, 960, 540), K(on, 1.12, 1010, 500, 10)]}>
        <Svg bg={<USMap red={[["ky", on]]} hl="ky" />}>
          <Q2 pose="speaking_facing_right" x={340} y={1100} h={360}><Pointer a={-30} len={160} /></Q2>
        </Svg>
      </CamK>
    );
  }, amb: ROOM },

  // 20  Counter, 13 and a half.
  { a: ln(20), el: (t, dur) => (
    <CamK dur={dur} keys={[K(0, 1.05, 960, 560)]}>
      <Svg bg={<P n="22_ky" {...OUT} grade="dim" />}>
        <Counter x={1240} y={QY} h={440} from={12.5} to={13.5} at={t(wd(20, "13"))} />
      </Svg>
    </CamK>
  ), amb: ROOM, sfx: [[sx(20, "13", 20), "ding", 0.12]] },

  // 21  And he's not the strangest assassination on this list.  Quill side-eye, sweat, push-in.
  { a: ln(21), el: (t, dur) => (
    <CamK dur={dur} keys={[K(0, 1.0, 960, 560), K(t(wd(21, "strangest")), 1.3, 960, 620, 8)]}>
      <Svg bg={<Studio />}>
        <Q2 pose="nervous_side_glance" x={960} y={QY} h={460} />
      </Svg>
    </CamK>
  ), amb: ROOM },

  /* ------------------------------------------------------------------------------------------- LOUISIANA */
  // 22  Louisiana, Louisiana, 1935.  STATE TITLE (Baton Rouge).
  { a: ln(22), el: (t, dur) => <StateTitle st="la" pin="batonrouge" pinT={t(wd(22, "louisiana", 1))} date="1935" dateT={t(wd(22, "1935"))} dur={dur} q="peek" />, amb: WIND },

  // 23-24  Senator and former governor Huey Long is shot in the Capitol he built.  The Art Deco corridor: Huey with
  // his microphone, grinning; a flash from the left; the hit; he clutches his head.
  { a: ln(23), el: (t, dur) => {
    const hu = t(wd(23, "huey")), sh = t(wd(24, "shot"));
    return (<>
      <CamK dur={dur} keys={[K(0, 1.1, 1150, 540), K(sh, 1.35, 1180, 560, 5)]} shake={[[sh + 1, 8, 8]]}>
        <Svg bg={<P n="23_la" {...IN} />}>
          <Swap t={sh + 2} a={<C c={HUE} pose={4} x={1300} y={FY} e="pleased" talk={[0, sh]} gesture={10} fx="grin" />}
            b={<C c={HUE} pose={5} x={1300} y={FY} e="surprised" fx="shock sweat tremble" />} />
          <Muzzle x={560} y={690} at={sh} r={50} />
          <Hit x={1290} y={800} at={sh + 1} r={75} />
        </Svg>
      </CamK>
      <Name name="Huey Long" at={hu} until={sh - 2} />
    </>);
  }, amb: ROOM, sfx: [[sx(24, "shot", 23), "pistol", 0.45]] },

  // 25-26  by a doctor named Carl Weiss, according to the official account.  Weiss in his white suit; name card;
  // an OFFICIAL report drops; Quill deadpan with question marks.
  { a: ln(25), el: (t, dur) => {
    const ca = t(wd(25, "carl")), ac = t(wd(26, "according")), of = t(wd(26, "official"));
    return (<>
      <CamK dur={dur} keys={[K(0, 1.1, 1200, 540), K(of, 1.0, 960, 540, 10)]}>
        <Svg bg={<P n="23_la" {...IN} />}>
          <C c={WEI} pose={1} x={1380} y={FY} e="solemn" />
          <Pop at={of} x={640} y={420} s={1.1} rot={-6}><Paper title="OFFICIAL" w={250} /></Pop>
          <Q2 pose="deadpan_wings_folded" x={900} y={QY} h={360} at={ac} />
          <QMarks x={900} y={560} at={of + 6} size={90} />
        </Svg>
      </CamK>
      <Name name="Carl Weiss" at={ca} until={ac} />
    </>);
  }, amb: ROOM, sfx: [[sx(26, "official", 25), "paper", 0.1]] },

  // 27  Bodyguards fired dozens of rounds into Weiss.  Three bodyguards fire left, muzzle flashes rippling; the
  // target stays off-screen.
  { a: ln(27), el: (t, dur) => {
    const fi = t(wd(27, "fired")), dz = t(wd(27, "dozens"));
    const xs = [1000, 1340, 1680];
    return (
      <CamK dur={dur} keys={[K(0, 1.0, 960, 540), K(fi, 1.08, 1000, 540, 6)]} shake={[[fi, dur - fi, 4]]}>
        <Svg bg={<P n="23_la" {...IN} />}>
          {xs.map((x, i) => <C key={i} c={PO} pose={3} x={x} y={FY - (i % 2) * 10} flip e="angry" fx="squint" />)}
          {Array.from({ length: 12 }, (_, k) => <Muzzle key={k} x={xs[k % 3] - 225} y={735 - (k % 2) * 12} at={fi + k * 3 + (k % 3)} r={36} />)}
        </Svg>
      </CamK>
    );
  }, amb: ROOM, sfx: [[sx(27, "fired", 27), "gunburst", 0.3], [sx(27, "dozens", 27), "gunburst", 0.25]] },

  // 28-29  Some researchers argue a bodyguard's bullet actually killed Long. Never proven.  A dashed red line from a
  // bodyguard to Huey; red question marks; Quill side-eye.
  { a: ln(28), el: (t, dur) => {
    const bu = t(wd(28, "bullet")), ki = t(wd(29, "killed")), ne = t(wd(29, "never"));
    return (
      <CamK dur={dur} keys={[K(0, 1.0, 960, 540), K(ne, 1.08, 960, 500, 8)]}>
        <Svg bg={<P n="23_la" {...IN} grade="dim" />}>
          <C c={HUE} pose={1} x={620} y={FY} e={[[0, "worried"], [ki, "surprised"]]} fx={[[0, "sweat"], [ki + 2, "shock sweat"]]} />
          <C c={PO} pose={3} x={1450} y={FY} flip e={[[0, "neutral"], [ki + 4, "worried"]]} fx={[[ki + 4, "sweat"]]} />
          <Trace x0={1225} y0={735} x1={700} y1={690} at={bu} frames={10} />
          <QMarks x={1000} y={330} at={ne} />
          <Q2 pose="nervous_side_glance" x={1760} y={QY} h={330} at={ne + 4} talk={false} />
        </Svg>
      </CamK>
    );
  }, amb: ROOM },

  // 30  Counter, 14 and a half.
  { a: ln(30), el: (t, dur) => (
    <CamK dur={dur} keys={[K(0, 1.05, 960, 560)]}>
      <Svg bg={<P n="23_la" {...IN} grade="dim" />}>
        <Counter x={1240} y={QY} h={440} from={13.5} to={14.5} at={t(wd(30, "14"))} />
      </Svg>
    </CamK>
  ), amb: ROOM, sfx: [[sx(30, "14", 30), "ding", 0.12]] },

  /* ------------------------------------------------------------------------------------------- CALIFORNIA */
  // 31  California, California, June 5th, 1968.  STATE TITLE (Los Angeles).
  { a: ln(31), el: (t, dur) => <StateTitle st="ca" pin="la" pinT={t(wd(31, "california", 1))} date="JUNE 5, 1968" dateT={t(wd(31, "june"))} dur={dur} q="side" />, amb: WIND },

  // 32  Robert F. Kennedy has just won the California primary.  California fills blue; RFK with his microphone,
  // beaming; a ticked ballot.
  { a: ln(32), el: (t, dur) => {
    const ro = t(wd(32, "robert")), wo = t(wd(32, "won")), pr = t(wd(32, "primary"));
    return (<>
      <CamK dur={dur} keys={[K(0, 1.0, 960, 540)]}>
        <Svg bg={<Water id="w-ca3" />}>
          <StateShape st="ca" cx={560} cy={560} w={620} h={820} fillAt={wo} fill="#3c6fb4" />
          <rect x={980} y={980} width={940} height={100} fill="#8fb4cc" opacity={0.0} />
          <C c={RFK} pose={4} x={1400} y={FY} e="pleased" fx={[[0, "grin"], [wo, "grin blush"]]} gesture={10} />
          <Pop at={pr} x={1020} y={420} s={1.1} rot={-8}><Ballot /></Pop>
        </Svg>
      </CamK>
      <Name name="Robert F. Kennedy" at={ro} until={wo} />
    </>);
  }, amb: CROWD, sfx: [[sx(32, "won", 32), "cheer", 0.12]] },

  // 33  Leaving his victory speech through a hotel pantry,  RFK walks through the pantry, smiling.
  { a: ln(33), el: (t, dur) => (
    <CamK dur={dur} keys={[K(0, 1.0, 960, 540), K(20, 1.05, 940, 540, Math.max(30, dur - 20))]}>
      <Svg bg={<P n="24_ca" {...IN} />}>
        <Walker c={RFK} x={240} w={[0, dur + 20]} dir={1} e="pleased" fx="grin" />
      </Svg>
    </CamK>
  ), amb: ROOM },

  // 34  he's shot by Sirhan Sirhan,  Sirhan steps in from the right; flash; RFK falls; Sirhan's name card over the
  // empty upper left (RFK lies low).
  { a: ln(34), el: (t, dur) => {
    const sh = t(wd(34, "shot")), si = t(wd(34, "sirhan"));
    return (<>
      <CamK dur={dur} keys={[K(0, 1.0, 960, 540), K(sh + 2, 1.15, 1000, 600, 5)]} shake={[[sh + 1, 8, 8]]}>
        <Svg bg={<P n="24_ca" {...IN} />}>
          <Swap t={sh + 4} a={<C c={RFK} pose={1} x={860} y={FY} e={[[0, "pleased"], [sh + 1, "surprised"]]} fx={[[0, "grin"], [sh + 1, "shock"]]} />}
            b={<C c={RFK} pose={1} x={1140} y={FY - 110} rot={-90} e="worried" blinkNow />} />
          <C c={SIR} pose={3} x={1500} y={FY} flip e="angry" fx="squint" />
          <Muzzle x={1275} y={735} at={sh} r={40} />
          <Hit x={870} y={790} at={sh + 1} r={70} />
        </Svg>
      </CamK>
      <Name name="Sirhan Sirhan" at={si} until={dur} />
    </>);
  }, amb: ROOM, sfx: [[sx(34, "shot", 34), "pistol", 0.45]] },

  // 35-36  later convicted of his murder. He was 42, five years after his brother.  The gavel and bars for Sirhan;
  // then the brothers side by side in the dim studio, 1963 and 1968.
  { a: ln(35), el: (t, dur) => {
    const cv = t(wd(35, "convicted")), he = t(ln(36)), fo = t(wd(36, "42")), br = t(wd(36, "brother"));
    return (
      <Steps s={[
        [0, <CamK key="a" dur={dur} keys={[K(0, 1.0, 960, 540)]}>
          <Svg bg={<P n="24_ca" {...IN} grade="dim" />}>
            <C c={SIR} pose={1} x={960} y={FY} e="solemn" fx="frown" />
            <Bars x0={700} x1={1220} y0={300} y1={FY + 20} at={cv + 6} />
            <GH x={460} y={480} at={cv} s={1} />
          </Svg>
        </CamK>],
        [he, <CamK key="b" dur={dur} keys={[K(he, 1.0, 960, 560), K(br, 1.08, 960, 560, 10)]}>
          <Svg bg={<Studio dark={0.35} flag={false} />}>
            <C c={JFK} pose={1} x={720} y={FY} e="solemn" />
            <C c={RFK} pose={1} x={1220} y={FY} e="solemn" />
            <Pop at={fo} x={1220} y={250} s={0.8}><Cal big="1968" small="AGE 42" red /></Pop>
            <Pop at={br} x={720} y={250} s={0.8}><Cal big="1963" small="JFK" /></Pop>
            <Q2 pose="pardon_plea" x={1640} y={QY} h={330} at={he} />
          </Svg>
        </CamK>],
      ]} />
    );
  }, amb: ROOM, sfx: [[sx(35, "convicted", 35), "sub_thump", 0.2]] },

  /* ------------------------------------------------------------------------------------------- TEXAS */
  // 37  Texas, which brings us to Dallas.  STATE TITLE (Dallas).
  { a: ln(37), el: (t, dur) => <StateTitle st="tx" pin="dallas" pinT={t(wd(37, "dallas"))} dur={dur} q="side" />, amb: WIND },

  // 38-39  November 22nd, 1963, President John F. Kennedy rides in an open car through Dealey Plaza.  The open
  // limousine rolls in from the right, Jackie and JFK waving, Connally in front; onlookers on the far kerb.
  { a: ln(38), el: (t, dur) => {
    const jo = t(wd(38, "john")), ri = t(wd(39, "rides"));
    return (<>
      <CamK dur={dur} keys={[K(0, 1.0, 960, 540), K(30, 1.05, 980, 560, Math.max(40, dur - 30))]}>
        <Svg bg={<P n="25_tx" />}>
          {[1250, 1400, 1550, 1700].map((x, i) => <C key={i} c={[VOT, BV, VOT, ED][i]} pose={1} x={x} y={650} h={260} e="pleased" fx="grin" />)}
          <CarX x0={1800} x1={1100} f0={0} f1={dur}>{(x) => <Motorcade x={x}
            jfk={<C c={JFK} pose={3} x={x + RIDE.jfk} y={RIDE.y} h={RIDE.h} flip e="pleased" fx="grin" gesture={8} />} />}</CarX>
        </Svg>
      </CamK>
      <Cap text="NOVEMBER 22, 1963" at={0} until={jo} />
      <Name name="John F. Kennedy" at={jo} until={ri + 20} />
    </>);
  }, amb: CROWD, sfx: [[0, "engine", 0.08]] },

  // 40-41  In the seat in front of him, the governor of Texas, John Connally.  Close-up on Connally in the front seat
  // (JFK out of frame right); name card on the empty left.
  { a: ln(40), el: (t, dur) => {
    const gv = t(wd(41, "governor")), jo = t(wd(41, "john"));
    const CX = 1100, cx = CX + RIDE.con;
    return (<>
      <CamK dur={dur} keys={[K(0, 1.0, 960, 560), K(gv - 4, 2.3, cx - 390 / 2.3, 620, 8)]}>
        <Svg bg={<P n="25_tx" />}>
          <Motorcade x={CX} con={<C c={CON} pose={1} x={cx} y={RIDE.y} h={RIDE.h} e={[[0, "neutral"], [gv, "pleased"]]} fx={[[gv, "grin"]]} />} />
        </Svg>
      </CamK>
      <Name name="John Connally" at={jo} until={dur} />
    </>);
  }, amb: CROWD },

  // 42-43  At 12:30, shots are fired. Kennedy is hit in the neck and the head.  The camera snaps to a window of the
  // brick building (a flash), back to the car: two red hits on JFK, he slumps; Jackie shocked.
  { a: ln(42), el: (t, dur) => {
    const sh = t(wd(42, "shots")), ne = t(wd(43, "neck")), hd = t(wd(43, "head"));
    const CX = 960;
    return (<>
      <Steps s={[
        [0, <CamK key="a" dur={dur} keys={[K(0, 1.0, 960, 540), K(ne - 6, 1.5, CX + RIDE.jfk - 20, 600, 6), K(hd + 12, 1.1, 960, 580, 10)]} shake={[[ne, 5, 5], [hd, 6, 6]]}>
        <Svg bg={<P n="25_tx" />}>
            <Motorcade x={CX}
              jfk={<Swap t={hd + 3} a={<C c={JFK} pose={1} x={CX + RIDE.jfk} y={RIDE.y} h={RIDE.h} e={[[0, "pleased"], [ne, "surprised"]]} fx={[[0, "grin"], [ne + 1, "shock"]]} />}
                b={<C c={JFK} pose={1} x={CX + RIDE.jfk + 30} y={RIDE.y + 40} h={RIDE.h} rot={-28} e="worried" blinkNow />} />}
              jac={<C c={JAC} pose={1} x={CX + RIDE.jac} y={RIDE.y - 14} h={RIDE.h * 0.95} e={[[0, "pleased"], [hd + 4, "surprised"]]} fx={[[0, "grin"], [hd + 4, "shock sweat"]]} />}
              con={<C c={CON} pose={1} x={CX + RIDE.con} y={RIDE.y} h={RIDE.h} e={[[0, "pleased"], [sh + 4, "surprised"]]} fx={[[sh + 4, "shock"]]} />} />
            <Hit x={CX + RIDE.jfk} y={RIDE.y - RIDE.h * 0.48} at={ne} r={50} />
            <Hit x={CX + RIDE.jfk - 75} y={RIDE.y - RIDE.h * 0.95} at={hd} r={42} />
          </Svg>
        </CamK>],
        [sh - 4, <CamK key="w" dur={dur} keys={[K(sh - 4, 1.8, 330, 420)]} shake={[[sh, 6, 6]]}>
          <Svg bg={<P n="25_tx" />}><Muzzle x={170} y={410} at={sh} r={36} /></Svg>
        </CamK>],
        [sh + 14, <CamK key="b" dur={dur} keys={[K(sh + 14, 1.0, 960, 540), K(ne - 6, 1.5, CX + RIDE.jfk - 20, 600, 6), K(hd + 12, 1.1, 960, 580, 10)]} shake={[[ne, 5, 5], [hd, 6, 6]]}>
        <Svg bg={<P n="25_tx" />}>
            <Motorcade x={CX}
              jfk={<Swap t={hd + 3} a={<C c={JFK} pose={1} x={CX + RIDE.jfk} y={RIDE.y} h={RIDE.h} e={[[0, "pleased"], [ne, "surprised"]]} fx={[[0, "grin"], [ne + 1, "shock"]]} />}
                b={<C c={JFK} pose={1} x={CX + RIDE.jfk + 30} y={RIDE.y + 40} h={RIDE.h} rot={-28} e="worried" blinkNow />} />}
              jac={<C c={JAC} pose={1} x={CX + RIDE.jac} y={RIDE.y - 14} h={RIDE.h * 0.95} e={[[0, "pleased"], [hd + 4, "surprised"]]} fx={[[0, "grin"], [hd + 4, "shock sweat"]]} />}
              con={<C c={CON} pose={1} x={CX + RIDE.con} y={RIDE.y} h={RIDE.h} e={[[0, "pleased"], [sh + 4, "surprised"]]} fx={[[sh + 4, "shock"]]} />} />
            <Hit x={CX + RIDE.jfk} y={RIDE.y - RIDE.h * 0.48} at={ne} r={50} />
            <Hit x={CX + RIDE.jfk - 75} y={RIDE.y - RIDE.h * 0.95} at={hd} r={42} />
          </Svg>
        </CamK>],
      ]} />
      <Cap text="12:30 PM" at={t(wd(42, "1230"))} until={sh + 10} />
    </>);
  }, amb: CROWD, sfx: [[sx(42, "shots", 42), "pistol", 0.45], [sx(43, "neck", 42), "pistol", 0.4], [sx(43, "head", 42), "pistol", 0.45]] },

  // 44  Connally is hit in the back, chest, wrist and thigh.  Quill the presenter beside a diagram-style Connally:
  // a red ring pops on each word.
  { a: ln(44), el: (t, dur) => {
    const ba = t(wd(44, "back")), ch = t(wd(44, "chest")), wr = t(wd(44, "wrist")), th = t(wd(44, "thigh"));
    const x = 1250, h = 640;
    return (
      <CamK dur={dur} keys={[K(0, 1.0, 960, 540), K(ba, 1.05, 1000, 540, 10)]}>
        <Svg bg={<P n="25_tx" grade="dim" />}>
          <Glow x={x} y={650} r={420} c="#ffffff" o={0.25} id="con44" />
          <C c={CON} pose={1} x={x} y={FY} h={h} e="worried" fx="sweat" />
          <Mark x={x + 75} y={FY - h * 0.46} at={ba} />
          <Mark x={x - 35} y={FY - h * 0.4} at={ch} />
          <Mark x={x + 130} y={FY - h * 0.27} at={wr} />
          <Mark x={x - 30} y={FY - h * 0.13} at={th} />
          <Q2 pose="speaking_facing_right" x={520} y={QY} h={380}><Pointer a={-20} len={170} /></Q2>
        </Svg>
      </CamK>
    );
  }, amb: ROOM },

  // 45-46  Connally survives. Kennedy doesn't.  The two of them in the dim plaza; on "doesn't" JFK fades away.
  { a: ln(45), el: (t, dur) => {
    const su = t(wd(45, "survives")), dn = t(wd(46, "doesn't"));
    return (
      <CamK dur={dur} keys={[K(0, 1.0, 960, 560), K(dn, 1.08, 1100, 560, 14)]}>
        <Svg bg={<P n="25_tx" grade="dim" />}>
          <C c={CON} pose={1} x={680} y={FY} e={[[0, "worried"], [su, "solemn"]]} fx="sweat" />
          <FadeOut at={dn + 2} frames={16}><C c={JFK} pose={1} x={1240} y={FY} e="solemn" /></FadeOut>
        </Svg>
      </CamK>
    );
  }, amb: WIND },

  // 47-48  About two hours later on Air Force One, Vice President Lyndon Johnson takes the oath of office.  The
  // cabin: a clock runs two hours; the judge, LBJ with the book; close-up on LBJ for his name (judge out of frame).
  { a: ln(47), el: (t, dur) => {
    const ho = t(wd(47, "hours")), ly = t(wd(48, "lyndon")), oa = t(wd(48, "oath"));
    return (<>
      <CamK dur={dur} keys={[K(0, 1.0, 960, 540), K(ly - 4, 1.9, 1150 - 390 / 1.9, 560, 8), K(oa, 1.0, 960, 540, 10)]}>
        <Svg bg={<P n="57_tx" {...IN} />}>
          <Pop at={0} x={960} y={300} s={0.9} until={ly - 4}><Clock h0={12.5} h1={14.5} f0={ho - 10} f1={ho + 20} /></Pop>
          <C c={JDG} pose={1} x={360} y={FY} e="solemn" talk={[oa, dur]} />
          <C c={LBJ} pose={4} x={1150} y={FY} flip e="solemn" fx={[[0, "frown"]]} />
        </Svg>
      </CamK>
      <Name name="Lyndon Johnson" at={ly} until={oa} />
    </>);
  }, amb: ROOM },

  // 49-50  Jacqueline Kennedy stands beside him, still in the suit from the motorcade.  Jackie steps in beside LBJ,
  // crying; push in on her.
  { a: ln(49), el: (t, dur) => {
    const st = t(wd(49, "stands")), su = t(wd(50, "suit"));
    const w: [number, number] = [0, st + 6];
    return (
      <CamK dur={dur} keys={[K(0, 1.0, 960, 540), K(su, 1.6, 1400, 560, 8)]}>
        <Svg bg={<P n="57_tx" {...IN} />}>
          <C c={JDG} pose={1} x={360} y={FY} e="solemn" talk={[0, dur]} />
          <C c={LBJ} pose={4} x={1100} y={FY} flip e="solemn" />
          <Walker c={JAC} x={from(1450, w, -1)} w={w} dir={-1} e="worried" fx={[[0, "sweat"], [su, "cry"]]} flipEnd />
        </Svg>
      </CamK>
    );
  }, amb: ROOM },

  // 51-52  The suspect, Lee Harvey Oswald, is arrested that afternoon.  Oswald alone (name card), then two officers
  // walk in and grab him.
  { a: ln(51), el: (t, dur) => {
    const le = t(wd(51, "lee")), ar = t(wd(52, "arrested"));
    const w1: [number, number] = [ar - 10, ar + 26], w2: [number, number] = [ar - 10, ar + 26];
    return (<>
      <CamK dur={dur} keys={[K(0, 1.1, 1250, 540), K(ar, 1.0, 1100, 540, 10)]}>
        <Svg bg={<P n="25_tx" grade="warm" />}>
          <C c={OSW} pose={1} x={1350} y={FY} e={[[0, "neutral"], [ar + 20, "surprised"]]} fx={[[ar + 20, "shock sweat"]]} />
          <Walker c={PO} x={from(1080, w1, 1)} w={w1} dir={1} e="angry" end={3} />
          <Walker c={PO} x={from(1660, w2, -1)} w={w2} dir={-1} e="angry" flipEnd />
        </Svg>
      </CamK>
      <Name name="Lee Harvey Oswald" at={le} until={ar - 10} />
    </>);
  }, amb: CROWD },

  // 53-55  Two days later in the basement of Dallas police headquarters on live television, he's shot dead by a
  // nightclub owner, Jack Ruby.  The basement: Oswald and his escort; the TV camera's red light; Ruby steps in from
  // the left, flash, Oswald falls; solo close-up on Ruby for his name (card on the right).
  { a: ln(53), el: (t, dur) => {
    const tv = t(wd(54, "television")), sh = t(wd(55, "shot")), ja = t(wd(55, "jack"));
    const w: [number, number] = [sh - 40, sh - 4];
    return (<>
      <CamK dur={dur} keys={[K(0, 1.0, 960, 540), K(sh + 2, 1.1, 1000, 560, 5), K(ja - 3, 2.0, 900, 600, 6)]} shake={[[sh + 1, 8, 8]]}>
        <Svg bg={<P n="58_tx" {...IN} />}>
          <Pop at={tv} x={1760} y={FY} s={1}><TVCam /></Pop>
          <C c={PO} pose={1} x={1460} y={FY} flip e={[[0, "neutral"], [sh + 4, "surprised"]]} fx={[[sh + 4, "shock"]]} />
          <Swap t={sh + 6} a={<C c={OSW} pose={1} x={1250} y={FY} e="worried" fx={[[sh + 1, "shock"]]} />}
            b={<C c={OSW} pose={1} x={1560} y={FY - 110} rot={-90} e="worried" blinkNow />} />
          <Swap t={sh - 4} a={<Walker c={RUB} x={from(720, w, 1)} w={w} dir={1} e="angry" />}
            b={<C c={RUB} pose={3} x={720} y={FY} e="angry" fx="squint" />} />
          <Muzzle x={935} y={735} at={sh} r={40} />
          <Hit x={1250} y={790} at={sh + 1} r={70} />
        </Svg>
      </CamK>
      <Name name="Jack Ruby" at={ja} until={dur} side="right" />
    </>);
  }, amb: ROOM, sfx: [[sx(55, "shot", 53), "pistol", 0.45]] },

  // 56-57  So the man accused of the most famous murder of the century never went to trial.  Quill deadpan; a TRIAL
  // calendar page gets a red X.
  { a: ln(56), el: (t, dur) => {
    const mu = t(wd(56, "murder")), ne = t(wd(57, "never"));
    return (
      <CamK dur={dur} keys={[K(0, 1.0, 960, 560), K(ne, 1.1, 1100, 520, 8)]}>
        <Svg bg={<Studio dark={0.2} flag={false} />}>
          <Q2 pose="deadpan_wings_folded" x={620} y={QY} h={440} />
          <Pop at={mu} x={1260} y={480} s={1.5}><Cal big="TRIAL" small="DATE" /></Pop>
          <g transform="translate(1260 480)"><XSlash at={ne} s={1.2} /></g>
        </Svg>
      </CamK>
    );
  }, amb: ROOM },

  // 58  The Warren Commission concluded Oswald acted alone.  Oswald in a lone spotlight in the dark basement; the
  // commission's report drops beside him.
  { a: ln(58), el: (t, dur) => {
    const co = t(wd(58, "concluded")), al = t(wd(58, "alone"));
    return (
      <CamK dur={dur} keys={[K(0, 1.0, 960, 540), K(al, 1.25, 1150, 560, 10)]}>
        <Svg bg={<P n="58_tx" {...IN} grade="night" />}>
          <Glow x={1180} y={700} r={380} c="#fff3c4" o={0.45} id="osw58" />
          <C c={OSW} pose={1} x={1180} y={FY} e="solemn" />
          <Pop at={co} x={600} y={500} s={1.2} rot={-5} drop><Paper title="WARREN REPORT" w={300} /></Pop>
        </Svg>
      </CamK>
    );
  }, amb: ROOM, sfx: [[sx(58, "concluded", 58, 8), "paper", 0.1]] },

  // 59  Not everyone agreed, including in 1979, a House committee.  The committee room: three members point and
  // argue; red question marks; Quill side-eye.
  { a: ln(59), el: (t, dur) => {
    const ag = t(wd(59, "agreed")), co = t(wd(59, "committee"));
    return (<>
      <CamK dur={dur} keys={[K(0, 1.0, 960, 540), K(co, 1.08, 1100, 540, 8)]}>
        <Svg bg={<P n="65_al" {...IN} />}>
          {[0, 1, 2].map((i) => <C key={i} c={LEG(i)} pose={i === 1 ? 3 : 1} x={1000 + i * 230} y={FY - (i % 2) * 10} flip={i === 1} e={[[0, "neutral"], [co + i * 3, "angry"]]} fx={[[co + i * 3, "shout"]]} />)}
          <QMarks x={1230} y={300} at={ag} />
          <Q2 pose="nervous_side_glance" x={420} y={QY} h={380} at={ag} />
        </Svg>
      </CamK>
      <Year y="1979" at={t(wd(59, "1979"))} />
    </>);
  }, amb: ROOM },

  // 60  Counter, 15 and a half.
  { a: ln(60), el: (t, dur) => (
    <CamK dur={dur} keys={[K(0, 1.05, 960, 560)]}>
      <Svg bg={<P n="58_tx" {...IN} grade="dim" />}>
        <Counter x={1240} y={QY} h={440} from={14.5} to={15.5} at={t(wd(60, "15"))} />
      </Svg>
    </CamK>
  ), amb: ROOM, sfx: [[sx(60, "15", 60), "ding", 0.12]] },

  // 61-63  And that's where the counter stops. Because from here, the people doing the damage aren't lone gunmen,
  // they're crowds, then governments.  The counter held in a darkening studio; then the dark US map: the coming
  // states go red, the crowds' states first, then the governments'.
  { a: ln(61), el: (t, dur) => {
    const cr = t(wd(63, "crowds")), go = t(wd(63, "governments")), be = t(ln(62));
    const A = ["ks", "mo", "wa", "wy", "wv", "in", "mi", "ga", "ne", "ia"], B = ["mn", "ut", "sd", "or", "vt", "ar", "va", "al"];
    return (
      <Steps s={[
        [0, <CamK key="a" dur={dur} keys={[K(0, 1.05, 960, 560), K(be, 1.15, 1150, 560, 20)]}>
          <Svg bg={<Studio dark={0.45} />}>
            <Counter x={1240} y={QY} h={440} from={15.5} to={15.5} at={0} />
          </Svg>
        </CamK>],
        [cr - 6, <CamK key="b" dur={dur} keys={[K(cr - 6, 1.0, 960, 540)]}>
          <Svg bg={<USMap dim={0.3} red={[...A.map((s, i) => [s, cr + i * 2] as [string, number]), ...B.map((s, i) => [s, go + i * 2] as [string, number])]} />} />
        </CamK>],
      ]} />
    );
  }, amb: ROOM },

  /* ------------------------------------------------------------------------------------------- KANSAS (serious from here) */
  // 64  Kansas, Kansas, 1855.  STATE TITLE (Lawrence).
  { a: ln(64), el: (t, dur) => <StateTitle st="ks" pin="lawrence" pinT={t(wd(64, "kansas", 1))} date="1855" dateT={t(wd(64, "1855"))} dur={dur} q="none" />, amb: WIND },

  // 65-66  About 5,000 men ride in from Missouri to vote in the territory's first legislative election.  Armed men
  // march in from the east (right) in two rows; 5,000; a ballot box at the settlement.
  { a: ln(65), el: (t, dur) => {
    const fi = t(wd(65, "000")), vo = t(wd(66, "vote"));
    return (<>
      <CamK dur={dur} keys={[K(0, 1.0, 960, 540), K(vo, 1.05, 900, 540, 20)]}>
        <Svg bg={<P n="26_ks" {...OUT} />}>
          <Pop at={vo} x={420} y={1000} s={1.1}><BallotBox /></Pop>
          <March cs={[RSM, SET, RSM, FAR]} x0={1250} dx={260} n={6} w={[0, dur + 20]} dir={-1} rows={2} e="angry" fx="squint" />
        </Svg>
      </CamK>
      <Big text="5,000" at={fi} y={150} />
    </>);
  }, amb: WIND },

  // 67-68  More votes than voters. The result is called the bogus legislature.  The tally board: VOTES 6,307 v
  // VOTERS 2,905; Quill points; BOGUS.
  { a: ln(67), el: (t, dur) => {
    const vo = t(wd(67, "votes")), bo = t(wd(68, "bogus"));
    return (
      <CamK dur={dur} keys={[K(0, 1.0, 960, 540), K(bo, 1.08, 1060, 520, 8)]}>
        <Svg bg={<P n="26_ks" {...OUT} grade="dim" />}>
          <Pop at={vo} x={1100} y={420} s={1.6}><Tally x={0} y={0} a="VOTES" b="VOTERS" na="6,307" nb="2,905" win="a" /></Pop>
          <Q2 pose="speaking_facing_right" x={480} y={QY} h={400}><Pointer a={-28} len={170} /></Q2>
          <Swap t={bo} a={null} b={<Block3D text="BOGUS" x={1150} y={850} size={120} />} />
        </Svg>
      </CamK>
    );
  }, amb: WIND },

  // 69-70  Within a year, Lawrence sacked, John Brown killing settlers -- Bleeding Kansas.  Lawrence burning; John
  // Brown (name card); Kansas fills dark red.
  { a: ln(69), el: (t, dur) => {
    const sa = t(wd(69, "sacked")), jo = t(wd(70, "john")), ki = t(wd(70, "killing")), bl = t(wd(70, "bleeding"));
    return (
      <Steps s={[
        [0, <CamK key="a" dur={dur} keys={[K(0, 1.0, 960, 540), K(sa, 1.15, 1150, 460, 10)]}>
          <Svg bg={<P n="26_ks" {...OUT} grade="fire" />}>
            <At at={sa - 4}><Fire x={1130} y={500} s={1.3} /><Fire x={1260} y={470} s={1.1} seed={3} /><Smoke x={1190} y={330} s={1.4} n={6} c="#4a4440" /></At>
          </Svg>
        </CamK>],
        [jo - 4, <React.Fragment key="b"><CamK dur={dur} keys={[K(jo - 4, 1.15, 1250, 560), K(ki, 1.25, 1250, 560, 10)]}>
          <Svg bg={<P n="26_ks" {...OUT} grade="dusk" />}>
            <C c={JBR} pose={3} x={1400} y={FY} flip e="angry" fx={[[0, "vein"], [ki, "shout vein"]]} />
          </Svg>
        </CamK><Name name="John Brown" at={jo} until={ki} /></React.Fragment>],
        [bl - 2, <CamK key="c" dur={dur} keys={[K(bl - 2, 1.0, 960, 560), K(bl + 20, 1.1, 960, 560, 30)]}>
          <Svg bg={<Water id="w-ks3" dim={0.25} />}>
            <StateShape st="ks" cx={960} cy={600} w={1200} h={620} fillAt={bl} fill="#8a1f1f" />
          </Svg>
        </CamK>],
      ]} />
    );
  }, amb: FIRE },

  /* ------------------------------------------------------------------------------------------- MISSOURI */
  // 71  Missouri, Missouri, 1838.  STATE TITLE (Haun's Mill).
  { a: ln(71), el: (t, dur) => <StateTitle st="mo" pin="haunsmill" pinT={t(wd(71, "missouri", 1))} date="1838" dateT={t(wd(71, "1838"))} dur={dur} q="none" />, amb: WIND },

  // 72-73  Governor Lilburn Boggs orders that Mormons must be exterminated or driven from the state.  Boggs with his
  // order (name card); the ORDER 44 paper drops; on "driven" Mormon settler families walk off left.
  { a: ln(72), el: (t, dur) => {
    const li = t(wd(72, "lilburn")), or = t(wd(72, "orders")), dr = t(wd(73, "driven"));
    return (<>
      <CamK dur={dur} keys={[K(0, 1.1, 1250, 560), K(or, 1.0, 960, 540, 10)]}>
        <Svg bg={<Studio dark={0.3} flag={false} />}>
          <C c={BOG} pose={4} x={1450} y={FY} flip e="angry" talk={[or, dur]} fx={[[0, "frown"], [or, "squint"]]} />
          <Pop at={or} x={1020} y={360} s={1.15} rot={-5} drop><Paper title="ORDER 44" w={260} /></Pop>
          <March cs={[SET, SET]} x0={520} dx={240} n={3} w={[dr, dur + 20]} dir={-1} e="worried" fx="sweat" />
        </Svg>
      </CamK>
      <Name name="Lilburn Boggs" at={li} until={or} />
    </>);
  }, amb: ROOM, sfx: [[sx(72, "orders", 72, 8), "paper", 0.1]] },

  // 74  Three days later, a militia kills 17 people at Haun's Mill.  The mill at dusk; a militia line marches in;
  // smoke; 17 in plain white.
  { a: ln(74), el: (t, dur) => {
    const mi = t(wd(74, "militia")), ki = t(wd(74, "kills")), n = t(wd(74, "17"));
    return (<>
      <CamK dur={dur} keys={[K(0, 1.0, 960, 540), K(ki, 1.06, 1100, 520, 14)]}>
        <Svg bg={<P n="27_mo" {...OUT} grade="dusk" />}>
          <March cs={[RSM, SET]} x0={from(420, [mi - 20, ki + 10], 1)} dx={250} n={4} w={[mi - 20, ki + 10]} dir={1} e="angry" fx="squint" />
          <At at={ki}><Smoke x={1620} y={420} s={1.6} n={6} c="#4a4440" /></At>
        </Svg>
      </CamK>
      <Big text="17" at={n} y={150} size={170} />
    </>);
  }, amb: WIND },

  // 75  The order wasn't officially rescinded until 1976.  The order paper; a red X on "rescinded"; 1976; Quill
  // deadpan.
  { a: ln(75), el: (t, dur) => {
    const re = t(wd(75, "rescinded")), y = t(wd(75, "1976"));
    return (<>
      <CamK dur={dur} keys={[K(0, 1.0, 960, 540), K(re, 1.08, 1000, 520, 8)]}>
        <Svg bg={<Studio dark={0.3} flag={false} />}>
          <Pop at={0} x={900} y={470} s={1.6} rot={-4}><Paper title="ORDER 44" w={260} /></Pop>
          <g transform="translate(900 470)"><XSlash at={re} s={1.3} /></g>
          <Q2 pose="deadpan_wings_folded" x={1560} y={QY} h={400} />
        </Svg>
      </CamK>
      <Year y="1976" at={y} />
    </>);
  }, amb: ROOM },

  /* ------------------------------------------------------------------------------------------- WASHINGTON */
  // 76  Washington, Washington Territory, 1885.  STATE TITLE (Tacoma).
  { a: ln(76), el: (t, dur) => <StateTitle st="wa" pin="tacoma" pinT={t(wd(76, "washington", 1))} date="1885" dateT={t(wd(76, "1885"))} dur={dur} q="none" />, amb: WIND },

  // 77-78  A Tacoma mob, organized with help from the mayor, marches about 300 Chinese residents out of town.  The
  // waterfront in the rain-grey light: the mayor points them out; Chinese residents walk out left, the mob behind.
  { a: ln(77), el: (t, dur) => {
    const ma = t(wd(77, "mayor")), mr = t(wd(78, "marches")), n = t(wd(78, "300"));
    return (<>
      <CamK dur={dur} keys={[K(0, 1.0, 960, 540), K(mr, 1.05, 900, 540, 20)]}>
        <Svg bg={<P n="28_wa" {...OUT} grade="cold" />}>
          <C c={AG} pose={3} x={1650} y={FY} flip e="angry" fx="squint" at={ma - 4} />
          <Pop at={ma} x={1650} y={300} s={0.9}><Plaque t="MAYOR" /></Pop>
          <March cs={[CHI, CHI]} x0={700} dx={220} n={3} w={[mr - 30, dur + 20]} dir={-1} e="worried" fx="sweat" />
          <March cs={[VOT, MIN, FAR]} x0={1480} dx={230} n={3} w={[mr - 10, dur + 20]} dir={-1} e="angry" fx="shout" />
        </Svg>
      </CamK>
      <Big text="300" at={n} y={150} />
    </>);
  }, amb: [["rain", 0.08]] },

  // 79-80  Two men die of exposure. Nobody is convicted. Other towns copy it: the Tacoma method.  The empty cold
  // waterfront, 2; the gavel lands on nothing; then the Washington map, pins spreading from Tacoma.
  { a: ln(79), el: (t, dur) => {
    const tw = t(wd(79, "two")), no = t(wd(79, "nobody")), ot = t(ln(80)), me = t(wd(80, "method"));
    const [tx, ty] = cityAt("wa", "tacoma", 960, 600, 1200, 700);
    const more: [number, number][] = [[tx + 10, ty - 90], [tx + 260, ty - 40], [tx - 60, ty + 120], [tx + 420, ty + 60], [tx + 180, ty + 200]];
    return (<>
      <Steps s={[
        [0, <CamK key="a" dur={dur} keys={[K(0, 1.0, 960, 540), K(no, 1.1, 960, 520, 10)]}>
          <Svg bg={<P n="28_wa" {...OUT} grade="cold" />}>
            <GH x={960} y={460} at={no} s={1.1} />
          </Svg>
        </CamK>],
        [ot, <CamK key="b" dur={dur} keys={[K(ot, 1.0, 960, 560)]}>
          <Svg bg={<Water id="w-wa3" />}>
            <StateShape st="wa" cx={960} cy={600} w={1200} h={700} pin="tacoma" pinAt={ot} />
            {more.map(([x, y], i) => <Pin key={i} x={x} y={y} at={ot + 8 + i * 5} s={0.8} />)}
          </Svg>
        </CamK>],
      ]} />
      <Big text="2" at={tw} until={no} y={150} size={170} />
      <Big text="THE TACOMA METHOD" at={me} y={140} size={96} />
    </>);
  }, amb: WIND, sfx: [[sx(79, "nobody", 79), "sub_thump", 0.2]] },

  /* ------------------------------------------------------------------------------------------- WYOMING */
  // 81  Wyoming, Wyoming, 1892.  STATE TITLE.
  { a: ln(81), el: (t, dur) => <StateTitle st="wy" date="1892" dateT={t(wd(81, "1892"))} dur={dur} q="none" />, amb: WIND },

  // 82  Worse than Teapot Dome.  Quill deadpan next to the little teapot from Part 2.
  { a: ln(82), el: (t, dur) => (
    <CamK dur={dur} keys={[K(0, 1.05, 960, 560)]}>
      <Svg bg={<Studio dark={0.15} flag={false} />}>
        <Q2 pose="deadpan_wings_folded" x={720} y={QY} h={430} />
        <Pop at={0} x={1260} y={720} s={1}><Teapot /></Pop>
      </Svg>
    </CamK>
  ), amb: ROOM },

  // 83-84  Cattle barons hire Texas gunmen to kill suspected rustlers in Johnson County.  The ranch: a baron hands
  // over a bag of money; hired gunmen walk in.
  { a: ln(83), el: (t, dur) => {
    const hi = t(wd(83, "hire")), gu = t(wd(83, "gunmen"));
    const w: [number, number] = [gu - 20, gu + 30];
    return (
      <CamK dur={dur} keys={[K(0, 1.0, 960, 540), K(hi, 1.08, 1100, 540, 10)]}>
        <Svg bg={<P n="29_wy" {...OUT} />}>
          <C c={AG} pose={1} x={1500} y={FY} flip e="pleased" fx="squint" />
          <Pop at={hi} x={1290} y={860} s={1}><MoneyBag /></Pop>
          {[0, 1, 2].map((i) => <Walker key={i} c={RSM} x={from(560 + i * 180, w, 1)} w={w} dir={1} e="angry" fx="squint" />)}
        </Svg>
      </CamK>
    );
  }, amb: WIND },

  // 85  They kill two men, then get surrounded by a local posse.  Distant shots, 2; then townsmen close in from
  // both sides on the gunmen, who sweat.
  { a: ln(85), el: (t, dur) => {
    const ki = t(wd(85, "kill")), su = t(wd(85, "surrounded"));
    const w: [number, number] = [su - 16, su + 24];
    return (<>
      <CamK dur={dur} keys={[K(0, 1.0, 960, 540), K(su, 1.0, 960, 560, 10)]}>
        <Svg bg={<P n="29_wy" {...OUT} grade="dusk" />}>
          {[0, 1, 2].map((i) => <C key={i} c={RSM} pose={1} x={780 + i * 180} y={FY - (i % 2) * 10} e={[[0, "angry"], [su + 6, "worried"]]} fx={[[su + 6, "sweat"]]} />)}
          <Muzzle x={1700} y={600} at={ki} r={28} /><Muzzle x={1760} y={620} at={ki + 8} r={28} />
          {[0, 1].map((i) => <Walker key={`l${i}`} c={[MIN, FAR][i]} x={from(280 + i * 170, w, 1)} w={w} dir={1} e="angry" fx="squint" />)}
          {[0, 1].map((i) => <Walker key={`r${i}`} c={[SET, VOT][i]} x={from(1500 + i * 170, w, -1)} w={w} dir={-1} e="angry" fx="squint" flipEnd />)}
        </Svg>
      </CamK>
      <Big text="2" at={ki + 4} until={su} y={150} size={170} />
    </>);
  }, amb: WIND, sfx: [[sx(85, "kill", 85), "pistol", 0.2]] },

  // 86-87  Who rescues them? The US Cavalry, sent by the president.  Quill's side-eye; troopers march in from the
  // right; the gunmen relax.
  { a: ln(86), el: (t, dur) => {
    const ca = t(wd(87, "cavalry"));
    const w: [number, number] = [ca - 20, ca + 30];
    return (
      <CamK dur={dur} keys={[K(0, 1.0, 960, 540)]}>
        <Svg bg={<P n="29_wy" {...OUT} grade="dusk" />}>
          {[0, 1].map((i) => <C key={i} c={RSM} pose={1} x={600 + i * 180} y={FY - (i % 2) * 10} e={[[0, "worried"], [ca + 10, "pleased"]]} fx={[[0, "sweat"], [ca + 10, "squint"]]} />)}
          {[0, 1, 2].map((i) => <Walker key={i} c={NG} x={from(1200 + i * 180, w, -1)} w={w} dir={-1} e="solemn" flipEnd />)}
          <Q2 pose="nervous_side_glance" x={260} y={QY} h={330} talk={false} />
        </Svg>
      </CamK>
    );
  }, amb: WIND, sfx: [[sx(87, "cavalry", 86), "gallop", 0.18]] },

  // 88  None are ever convicted.  The gavel; the gunmen smirk.
  { a: ln(88), el: (t, dur) => {
    const co = t(wd(88, "convicted"));
    return (
      <CamK dur={dur} keys={[K(0, 1.0, 960, 540), K(co, 1.1, 1000, 540, 8)]}>
        <Svg bg={<P n="29_wy" {...OUT} grade="dim" />}>
          {[0, 1, 2].map((i) => <C key={i} c={RSM} pose={1} x={1000 + i * 190} y={FY - (i % 2) * 10} e="pleased" fx="squint" />)}
          <GH x={560} y={460} at={co} s={1.1} />
        </Svg>
      </CamK>
    );
  }, amb: WIND, sfx: [[sx(88, "convicted", 88), "sub_thump", 0.2]] },

  /* ------------------------------------------------------------------------------------------- WEST VIRGINIA */
  // 89  West Virginia, West Virginia, 1921.  STATE TITLE (Logan).
  { a: ln(89), el: (t, dur) => <StateTitle st="wv" pin="logan" pinT={t(wd(89, "virginia", 1))} date="1921" dateT={t(wd(89, "1921"))} dur={dur} q="none" />, amb: WIND },

  // 90  About 10,000 armed miners march to unionize Logan County.  Miners march through the coal valley; 10,000.
  { a: ln(90), el: (t, dur) => (<>
    <CamK dur={dur} keys={[K(0, 1.0, 960, 540), K(30, 1.05, 1000, 540, Math.max(40, dur - 30))]}>
      <Svg bg={<P n="30_wv" {...OUT} />}>
        <March cs={[MIN, MIN, FAR]} x0={-200} dx={230} n={7} w={[0, dur + 20]} dir={1} rows={2} e="angry" fx="squint" />
      </Svg>
    </CamK>
    <Big text="10,000" at={t(wd(90, "10"))} y={150} />
  </>), amb: WIND },

  // 91-92  Sheriff Don Chafin's coal-backed deputies wait on Blair Mountain.  Chafin (name card), then his deputies
  // line up on the slope.
  { a: ln(91), el: (t, dur) => {
    const dn = t(wd(91, "don")), co = t(wd(91, "coal")), de = t(wd(91, "deputies"));
    return (<>
      <CamK dur={dur} keys={[K(0, 1.15, 1300, 560), K(de, 1.0, 960, 540, 10)]}>
        <Svg bg={<P n="30_wv" {...OUT} grade="dusk" />}>
          <C c={CHA} pose={1} x={1450} y={FY} flip e="angry" fx="squint" />
          <Pop at={co} x={1180} y={880} s={0.9}><MoneyBag /></Pop>
          <Row cs={[TRP, TRP]} xs={[420, 600, 780]} flip={false} e="angry" fx="squint" at={de} />
        </Svg>
      </CamK>
      <Name name="Don Chafin" at={dn} until={co} />
    </>);
  }, amb: WIND },

  // 93  and drop homemade bombs from planes.  A biplane crosses the sky; bombs fall; bursts on the hillside.
  { a: ln(93), el: (t, dur) => {
    const pl = t(wd(93, "planes")), bo = t(wd(93, "bombs"));
    return (
      <CamK dur={dur} keys={[K(0, 1.0, 960, 540)]} shake={[[bo + 12, 6, 6], [bo + 22, 6, 6]]}>
        <Svg bg={<P n="30_wv" {...OUT} grade="dusk" />}>
          <PlaneFly f0={0} f1={dur} y={230} />
          {[0, 1].map((i) => <BombDrop key={i} at={bo - 4 + i * 10} x={700 + i * 260} y0={260} y1={640} />)}
          <Burst x={720} y={640} at={bo + 12} r={130} c="#ff8a2a" />
          <Burst x={980} y={660} at={bo + 22} r={120} c="#ff8a2a" />
          <At at={bo + 14}><Smoke x={740} y={560} s={1.2} n={5} c="#4a4440" /></At>
        </Svg>
      </CamK>
    );
  }, amb: WIND, sfx: [[0, "plane", 0.12], [sx(93, "bombs", 93, 12), "boom", 0.35], [sx(93, "bombs", 93, 22), "boom", 0.3]] },

  // 94  Federal troops end it.  Troops march in from the right; the miners lower their heads.
  { a: ln(94), el: (t, dur) => {
    const w: [number, number] = [0, Math.min(dur, 50)];
    return (
      <CamK dur={dur} keys={[K(0, 1.0, 960, 540)]}>
        <Svg bg={<P n="30_wv" {...OUT} />}>
          {[0, 1, 2].map((i) => <C key={i} c={MIN} pose={1} x={300 + i * 180} y={FY - (i % 2) * 10} e="solemn" fx="frown" />)}
          {[0, 1, 2].map((i) => <Walker key={i} c={NG} x={from(1150 + i * 190, w, -1)} w={w} dir={-1} e="solemn" flipEnd />)}
        </Svg>
      </CamK>
    );
  }, amb: WIND },

  // 95-96  It's often called the largest armed uprising since the Civil War.  Quill the presenter with a chart: one
  // spike, 1921.
  { a: ln(95), el: (t, dur) => {
    const la = t(wd(95, "largest"));
    return (
      <CamK dur={dur} keys={[K(0, 1.0, 960, 540), K(la, 1.08, 1000, 520, 8)]}>
        <Svg bg={<P n="30_wv" {...OUT} grade="dim" />}>
          <Chart x={1120} y={420} w={860} h={520} pts={[[0, 0.08], [0.3, 0.18], [0.55, 0.12], [0.8, 0.2], [1, 0.96]]} labels={["1865", "", "", "", "1921"]} title="ARMED UPRISINGS" at={la - 6} frames={14} />
          <Q2 pose="speaking_facing_right" x={430} y={1060} h={380}><Pointer a={-26} len={160} /></Q2>
        </Svg>
      </CamK>
    );
  }, amb: ROOM },
];

/* ---------------------------------------------------------------------------------------- helpers */
function PlaneFly({ f0, f1, y }: { f0: number; f1: number; y: number }) {
  const f = useCurrentFrame();
  const x = interpolate(f, [f0, f1], [-200, 2100], CL);
  return <g transform={`translate(${x} ${y + Math.sin(f / 8) * 6}) scale(1.4)`}><Plane /></g>;
}
function BombDrop({ at, x, y0, y1 }: { at: number; x: number; y0: number; y1: number }) {
  const f = useCurrentFrame() - at;
  if (f < 0 || f > 16) return null;
  const y = interpolate(f, [0, 16], [y0, y1], { ...CL });
  return <g transform={`translate(${x} ${y}) rotate(${f * 4})`}><Bomb /></g>;
}

export const DUSD3 = D;
export const USD3_DURATION = epDuration(D);
export const USDPart3: React.FC<{ noAudio?: boolean }> = ({ noAudio }) => <Episode data={D} shots={SHOTS_USD3} noAudio={noAudio} />;

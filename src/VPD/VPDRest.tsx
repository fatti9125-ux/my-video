import React from "react";
import { Episode, epDuration, makeAlign, type Shot, Svg, Swap } from "../Thanksgiving3/Episode";
import { QMarks, Speed } from "../Thanksgiving3/Kit";
import { CamK, type CK } from "../WHD/WKit";
import { Blast, GunSmoke, NameCardL } from "../AJ/AJ1bParts";
import { A, Crowd, fc, P } from "../AJ/AJ2Parts";
import META from "../Thanksgiving3/vp_sprites.json";
import { ClockBack, Flash, Ghost, Hearts, Plate, Pr, Riches, type VBgName } from "./VPDKit";
import { BIRDS, Board, FL, K, NIGHT, Q, QH, Ramp, ROOM, Roll, Sil, SK, Tick } from "./VPD5";
import DATA from "./ep/vpd_rest.json";
import HEADS from "../Thanksgiving3/vp_heads.json";

/**
 * "Every US Vice President's Death, Explained", the rest of the film after the first five minutes: George M. Dallas
 * through the scoreboard and Quill's sign-off. VO vpd_rest = master vpd_full.mp3 from 299.0 s (aligned with
 * faster-whisper word timestamps, 2019/2066 script words matched, every line start on a real word).
 * Same rules as VPD5: Quill is the narrator and TALKS on the VO (talk={false} only while a character speaks his own
 * quote); no headings / captions: the only on-screen text is each VP's name card (name only) and prop lettering;
 * characters act with expression changes on the motivating word, listeners react ~4 f later.
 * Characters whose sheet has not arrived yet (presidents and supporting cast) render as a dark stand-in silhouette
 * (`VA` / `VP` / `vfc` fall back); once a sheet is cut under the same key the real character appears with no code
 * change. Modern sheets (Quayle, Gore, Pence, Harris, Vance) have thoughtful / surprised / listening heads in the
 * angry / shocked / worried slots (e 2 / 3 / 4).
 */
const D = DATA as unknown as Parameters<typeof makeAlign>[0];
const AL = makeAlign(D);
const L = AL.ln, Wd = AL.wd;
type G = "night" | "dim" | "warm" | "dark" | "sepia" | "cold";
type Hx = { t: (s: number) => number; dur: number; w: (word: string, li?: number, d?: number) => number };
type Sfx = [number, string, number];
/** Shot on line i: `w(word, line=i, d)` = frame of that word inside the shot. */
const sh = (i: number, body: (h: Hx) => React.ReactNode, amb: [string, number][] = ROOM, sfx: Sfx[] = []): Shot => ({
  a: L(i), el: (t, dur) => body({ t, dur, w: (word, li = i, d = 0) => t(Wd(li, word)) + d }), amb, sfx,
});
/** sfx frame for shot i at word `word` of line li (+d frames). */
const fx = (i: number, li: number, word: string, d: number, name: string, vol: number): Sfx => [Math.round((Wd(li, word) - L(i)) * 30) + d, name, vol];
const St: React.FC<{ dur: number; k: CK[]; n: VBgName; g?: G; z?: number; ox?: number; oy?: number; flip?: boolean; children?: React.ReactNode; over?: React.ReactNode }> =
  ({ dur, k, n, g, z, ox, oy, flip, children, over }) => (<>
    <CamK dur={dur} keys={k}><Svg bg={<Plate n={n} grade={g} zoom={z} ox={ox} oy={oy} flip={flip} />}>{children}</Svg></CamK>
    {over}
  </>);
/** Quill whose pose changes at frames: seq = [[0, pose], [f1, pose1], ...] (nested Swaps, so AE export sees them). */
const qp = (x: number, y: number, seq: [number, string][], o: { h?: number; flip?: boolean; talk?: boolean } = {}): React.ReactNode => {
  const mk = (pose: string) => <Q pose={pose} x={x} y={y} h={o.h ?? QH} flip={o.flip} talk={o.talk} />;
  let el = mk(seq[seq.length - 1][1]);
  for (let j = seq.length - 2; j >= 0; j--) el = <Swap t={seq[j + 1][0]} a={mk(seq[j][1])} b={el} />;
  return el;
};

/* ---- characters (keys = vp/<key> sprites; missing sheets fall back to a silhouette stand-in) ---- */
const MT = META as unknown as Record<string, number[]>;
const HD = HEADS as unknown as Record<string, unknown>;
const has = (c: string) => !!MT[`vp/${c}/0`] && !!HD[`vp/${c}/0|8`];
const DAL = "vd_dallas", FIL = "vd_fillmore", KNG = "vd_king", BRK = "vd_breckinridge", HAM = "vd_hamlin", AJO = "vd_ajohnson",
  LIN = "vd_lincoln", COL = "vd_colfax", HWL = "vd_hwilson", WHE = "vd_wheeler", ART = "vd_arthur", HEN = "vd_hendricks",
  CLE = "vd_cleveland", MOR = "vd_morton", STE = "vd_stevenson", HOB = "vd_hobart", MCK = "vd_mckinley", TR = "vd_troosevelt",
  FAI = "vd_fairbanks", SHR = "vd_sherman", TAF = "vd_taft", BUT = "vd_butler", MAR = "vd_marshall", WWI = "vd_wwilson",
  EWI = "vd_ewilson", COO = "vd_coolidge", CJC = "vd_coolidge_sr", DAW = "vd_dawes", CUR = "vd_curtis", GAN = "vd_garner",
  JFK = "vd_kennedy", WAL = "vd_wallace", TRU = "vd_truman", ELE = "vd_eleanor", BAR = "vd_barkley", NIX = "vd_nixon",
  LBJ = "vd_lbj", HUM = "vd_humphrey", MON = "vd_mondale", AGN = "vd_agnew", FOR = "vd_ford", ROC = "vd_rockefeller",
  MEG = "vd_marshack", BUS = "vd_hwbush", QUA = "vd_quayle", GOR = "vd_gore", CHE = "vd_cheney", BID = "vd_biden",
  PEN = "vd_pence", HRS = "vd_harris", VAN = "vd_vance", CLN = "vd_clinton", GER = "vd_gerry", BUR = "vd_burr";
const FEM = new Set([ELE, EWI, MEG]);
const sub = (c: string) => (FEM.has(c) ? "vd_jumel" : "vd_king");
type AP = React.ComponentProps<typeof A>;
type PP = React.ComponentProps<typeof P>;
const VA: React.FC<AP> = (p) => has(p.c) ? <A {...p} />
  : <Sil id={`s-${p.c}`}><P c={sub(p.c)} p={0} x={p.x} y={p.y} k={p.k} flip={p.flip} at={p.at} until={p.until} /></Sil>;
const VP: React.FC<PP> = (p) => has(p.c) ? <P {...p} />
  : <Sil id={`s-${p.c}`}><P c={sub(p.c)} p={0} x={p.x} y={p.y} k={p.k} flip={p.flip} at={p.at} until={p.until} /></Sil>;
const vfc = (c: string, x: number, y: number, k: number, flip = false) => fc(has(c) ? c : sub(c), x, y, k, flip);
/** Death beat: actor fades out over 10 f from `at` (expression `e1` from at-? set by caller). */
const Fade: React.FC<{ at: number; children: React.ReactNode }> = ({ at, children }) => <Ramp at={at} frames={10} from={1} to={0}>{children}</Ramp>;
const PALE = "#cfe3ef";
/** Faint ghost (already dead, remembered). */
const GhostOf: React.FC<{ at?: number; children: React.ReactNode }> = ({ at = 0, children }) => <Ghost at={at}><g opacity={0.85}>{children}</g></Ghost>;
void PALE;

/** Name card shot: actor right of centre, close camera, name only. */
const card = (i: number, c: string, name: string, n: VBgName, floor: number, e = 0, g?: G, span = 0): Shot => sh(i, ({ dur }) => {
  const f = vfc(c, 1300, floor, SK);
  return <St dur={dur} n={n} g={g} k={[K(0, 1.3, f[0] - 260, f[1] + 140), K(3, 1.36, f[0] - 250, f[1] + 130, 30 + span, "inOut")]}
    over={<NameCardL name={name} sub="" />}>
    <VA c={c} x={1300} y={floor} k={SK} e={e} />
  </St>;
}, n === "capitol" || n === "road" ? BIRDS : n === "cuba" ? BIRDS : ROOM, [[0, "pop", 0.1]]);

const y0 = FL;
const TL = FL.title;

export const SHOTS_REST: Shot[] = [
  /* ================= GEORGE M. DALLAS ================= */
  card(0, DAL, "George M. Dallas", "parlour", y0.parlour),
  // 1  died in Philadelphia on New Year's Eve, 1864.  Night parlour by the lamp; Dallas shows the JAN 1 calendar
  // (pose 5) on "Eve", then fades on "1864"; Quill pleads, sad.
  sh(1, ({ dur, w }) => {
    const ev = w("eve"), yr = w("1864");
    return <St dur={dur} n="parlour" g="night" k={[K(0, 1.0, 960, 560), K(ev, 1.1, 1080, 560, 12, "inOut")]}>
      <Pr n="lamp" x={1600} y={720} w={150} sfx={false} />
      <Fade at={yr + 6}><Swap t={ev} a={<VA c={DAL} x={1160} y={y0.parlour} k={SK} flip e={4} />} b={<VP c={DAL} p={5} x={1160} y={y0.parlour} k={SK} flip />} /></Fade>
      {qp(520, y0.parlour, [[0, "speaking_facing_right"], [yr + 4, "pardon_plea"]])}
    </St>;
  }, NIGHT),
  // 2  You'll hear that Dallas, Texas, is named after him.  Dallas, pleased, presents himself; push in on "named".
  sh(2, ({ dur, w }) => {
    const tx = w("texas"), na = w("named");
    return <St dur={dur} n="title" k={[K(0, 1.0, 960, 560), K(na, 1.12, 1100, 540, 10, "inOut")]}>
      <VA c={DAL} x={1240} y={TL} k={SK} flip e={[[0, 0], [tx, 5]]} gesture={10} />
      {qp(560, TL, [[0, "speaking_facing_right"]])}
    </St>;
  }),
  // 3  Truth is, nobody's sure.  Question marks over Dallas, who turns worried; Quill deadpan.
  sh(3, ({ dur, w }) => {
    const no = w("nobody's");
    return <St dur={dur} n="title" k={[K(0, 1.1, 1060, 540), K(no, 1.18, 1100, 520, 8)]}>
      <VA c={DAL} x={1240} y={TL} k={SK} flip e={[[0, 5], [no + 4, 4]]} sweat={no + 8} />
      <QMarks x={1240} y={300} at={no} />
      {qp(560, TL, [[0, "deadpan_wings_folded"]])}
    </St>;
  }, ROOM, [fx(3, 3, "nobody's", 0, "boing", 0.08)]),

  /* ================= MILLARD FILLMORE ================= */
  card(4, FIL, "Millard Fillmore", "senate", y0.senate),
  // 5  took the oath in the House chamber in 1850.  Fillmore raises his hand (oath pose) before the chamber crowd.
  sh(5, ({ dur, w }) => {
    const oa = w("oath");
    return <St dur={dur} n="senate" k={[K(0, 1.0, 960, 560), K(oa, 1.1, 1060, 560, 12, "inOut")]}>
      <Crowd y={y0.senate - 60} x0={1380} x1={1860} n={5} h={250} rows={2} seed={3} />
      <Swap t={oa} a={<VA c={FIL} x={1060} y={y0.senate} k={SK} e={0} />} b={<VP c={FIL} p={5} x={1060} y={y0.senate} k={SK} />} />
      {qp(460, y0.senate, [[0, "speaking_facing_right"]])}
    </St>;
  }),
  // 6  Died in Buffalo after a stroke, 1874.  Fillmore reading in his chair; flash on "stroke", he fades.
  sh(6, ({ dur, w }) => {
    const st = w("stroke");
    return <St dur={dur} n="parlour" g="dim" k={[K(0, 1.05, 960, 560), K(st, 1.14, 1040, 580, 6)]} over={<Flash at={st} />}>
      <Fade at={st + 4}><VP c={FIL} p={6} x={1160} y={y0.parlour} k={SK} flip /></Fade>
      {qp(520, y0.parlour, [[0, "speaking_facing_right"], [st + 4, "pardon_plea"]])}
    </St>;
  }, ROOM, [fx(6, 6, "stroke", 0, "sub_thump", 0.16)]),

  /* ================= WILLIAM R. KING ================= */
  card(7, KNG, "William R. King", "senate", y0.senate, 4),
  // 8  But the next vice president never even made it to the Capitol.  The Capitol far behind; King stands worried
  // at the side; Quill side-glances.
  sh(8, ({ dur, w }) => {
    const ne = w("never");
    return <St dur={dur} n="capitol" k={[K(0, 1.0, 960, 540), K(ne, 1.08, 900, 540, 14, "inOut")]}>
      <VA c={KNG} x={1500} y={y0.capitol} k={SK} flip e={[[0, 0], [ne + 4, 4]]} />
      {qp(520, y0.capitol, [[0, "speaking_facing_right"], [ne + 4, "nervous_side_glance"]])}
    </St>;
  }, BIRDS),
  // 9  King spent almost thirty years in the Senate.  King seated in the chamber; the clock spins on "years".
  sh(9, ({ dur, w }) => {
    const ye = w("years");
    return <St dur={dur} n="senate" k={[K(0, 1.0, 960, 560), K(ye, 1.06, 1000, 560, 14, "inOut")]}>
      <VP c={KNG} p={4} x={1180} y={y0.senate} k={SK} flip />
      <ClockBack x={1560} y={360} r={110} at={ye} hours={-30} frames={30} />
      {qp(500, y0.senate, [[0, "speaking_facing_right"]])}
    </St>;
  }),
  // 10  In 1852, he finally gets picked for vice president.  The big chair pops in; King beams; Quill cheers (happy).
  sh(10, ({ dur, w }) => {
    const pi = w("picked");
    return <St dur={dur} n="senate" k={[K(0, 1.0, 960, 560), K(pi, 1.08, 1040, 560, 10, "inOut")]}>
      <Pr n="senate_chair" x={1520} y={y0.senate - 200} w={320} at={pi} pop />
      <VA c={KNG} x={1100} y={y0.senate} k={SK} e={[[0, 0], [pi + 2, 5]]} gesture={10} />
      {qp(500, y0.senate, [[0, "speaking_facing_right"], [pi + 4, "closing_hoo"]])}
    </St>;
  }, ROOM, [fx(10, 10, "picked", 4, "cheer", 0.08)]),
  // 11  There's just one problem.  Quill folds his wings; King's smile drops.
  sh(11, ({ dur, w }) => {
    const pr = w("problem");
    return <St dur={dur} n="senate" k={[K(0, 1.08, 960, 560), K(pr, 1.16, 900, 600, 8)]}>
      <VA c={KNG} x={1180} y={y0.senate} k={SK} flip e={[[0, 5], [pr + 4, 0]]} />
      {qp(620, y0.senate, [[0, "deadpan_wings_folded"]])}
    </St>;
  }),
  // 12  He has tuberculosis.  King coughs into his handkerchief (pose 5); Quill nervous.
  sh(12, ({ dur, w }) => {
    const tb = w("tuberculosis");
    return <St dur={dur} n="senate" g="dim" k={[K(0, 1.06, 1000, 560), K(tb, 1.16, 1120, 540, 6)]}>
      <Swap t={tb} a={<VA c={KNG} x={1180} y={y0.senate} k={SK} flip e={4} />} b={<VP c={KNG} p={5} x={1180} y={y0.senate} k={SK} flip stress />} />
      {qp(600, y0.senate, [[0, "speaking_facing_right"], [tb + 4, "nervous_side_glance"]])}
    </St>;
  }),
  // 13  So he goes to Cuba, hoping the warm air will save him.  The Matanzas porch, ship at anchor; King hopeful.
  sh(13, ({ dur, w }) => {
    const cu = w("cuba"), wa = w("warm");
    return <St dur={dur} n="cuba" g="warm" k={[K(0, 1.0, 960, 560), K(wa, 1.08, 1060, 560, 14, "inOut")]}>
      <Pr n="ship" x={1500} y={470} w={150} bob={3} sfx={false} />
      <VA c={KNG} x={1200} y={y0.cuba} k={SK} flip e={[[0, 4], [cu + 4, 0], [wa, 5]]} />
      {qp(700, y0.cuba, [[0, "speaking_facing_right"]])}
    </St>;
  }, BIRDS),
  // 14  He's too sick to come back for Inauguration Day.  King sits on the porch stool, worn (pose 4); Quill pleads.
  sh(14, ({ dur, w }) => {
    const si = w("sick");
    return <St dur={dur} n="cuba" k={[K(0, 1.04, 1000, 560), K(si, 1.12, 1100, 580, 10, "inOut")]}>
      <VP c={KNG} p={4} x={1220} y={y0.cuba} k={SK} flip />
      <Pr n="hanky" x={1080} y={y0.cuba - 40} w={120} sfx={false} />
      {qp(640, y0.cuba, [[0, "speaking_facing_right"], [si + 4, "pardon_plea"]])}
    </St>;
  }, BIRDS),
  // 15  Which is ironic, cause King had run the Senate before, as president pro tempore.  King at the chair,
  // speaking gesture (pose 7) as he presides; Quill deadpan.
  sh(15, ({ dur, w }) => {
    const ir = w("ironic"), ru = w("run");
    return <St dur={dur} n="senate" k={[K(0, 1.0, 960, 560), K(ru, 1.08, 1060, 540, 12, "inOut")]}>
      <Pr n="senate_chair" x={1560} y={y0.senate - 200} w={320} sfx={false} />
      <Swap t={ru} a={<VA c={KNG} x={1200} y={y0.senate} k={SK} e={0} />} b={<VP c={KNG} p={7} x={1200} y={y0.senate} k={SK} />} />
      {qp(520, y0.senate, [[0, "speaking_facing_right"], [ir, "deadpan_wings_folded"]])}
    </St>;
  }),
  // 16  He knew the job better than anyone.  King pleased, small gesture.
  sh(16, ({ dur, w }) => {
    const be = w("better");
    return <St dur={dur} n="senate" k={[K(0, 1.1, 1080, 540), K(be, 1.18, 1120, 520, 10, "inOut")]}>
      <Pr n="senate_chair" x={1560} y={y0.senate - 200} w={320} sfx={false} />
      <VA c={KNG} x={1200} y={y0.senate} k={SK} e={[[0, 0], [be, 5]]} gesture={10} />
      {qp(520, y0.senate, [[0, "speaking_facing_right"]])}
    </St>;
  }),
  // 17  So Congress passes a special law letting him take the oath abroad.  The law book pops; senators in rows.
  sh(17, ({ dur, w }) => {
    const la = w("law");
    return <St dur={dur} n="senate" k={[K(0, 1.0, 960, 560), K(la, 1.08, 960, 520, 10, "inOut")]}>
      <Crowd y={y0.senate - 40} x0={760} x1={1840} n={7} h={260} rows={2} seed={7} />
      <Pr n="lawbook" x={1300} y={360} w={300} at={la} pop />
      {qp(420, y0.senate, [[0, "speaking_facing_right"]])}
    </St>;
  }),
  // 18-19  March 24th, 1853. / Near Matanzas, Cuba.  The MARCH 24 1853 calendar drops on the porch; ship beyond.
  sh(18, ({ dur, w }) => {
    const ma = w("matanzas", 19);
    return <St dur={dur} n="cuba" k={[K(0, 1.06, 960, 520), K(ma, 1.0, 960, 560, 16, "inOut")]}>
      <Pr n="ship" x={1520} y={470} w={150} bob={3} sfx={false} />
      <Pr n="cal_1853" x={1320} y={420} w={300} drop />
      {qp(760, y0.cuba, [[0, "speaking_facing_right"]])}
    </St>;
  }, BIRDS),
  // 20  King is sworn in as vice president.  King raises his hand on the porch (oath pose 6), proud; Quill beams.
  sh(20, ({ dur, w }) => {
    const sw = w("sworn");
    return <St dur={dur} n="cuba" g="warm" k={[K(0, 1.0, 960, 560), K(sw, 1.12, 1100, 520, 10, "inOut")]}>
      <Swap t={sw} a={<VA c={KNG} x={1200} y={y0.cuba} k={SK} flip e={0} />} b={<VP c={KNG} p={6} x={1200} y={y0.cuba} k={SK} flip stress />} />
      {qp(640, y0.cuba, [[0, "speaking_facing_right"], [sw + 4, "closing_hoo"]])}
    </St>;
  }, BIRDS),
  // 21  Then he sails home to his plantation in Alabama.  The ship sails right across the sea.
  sh(21, ({ dur, w }) => {
    const sa = w("sails");
    return <St dur={dur} n="cuba" k={[K(0, 1.0, 960, 540), K(sa, 1.05, 1060, 520, 40, "inOut")]}>
      <Roll at={sa} vx={3}><Pr n="ship" x={1080} y={470} w={170} bob={3} sfx={false} /></Roll>
      {qp(1500, y0.cuba, [[0, "speaking_facing_right"]], { flip: true })}
    </St>;
  }, BIRDS, [fx(21, 21, "sails", 0, "whoosh", 0.08)]),
  // 22  He gets there.  King walks in on the road home (walking pose slides in from the left).
  sh(22, ({ dur }) => (
    <St dur={dur} n="road" g="warm" k={[K(0, 1.0, 960, 560), K(4, 1.05, 1000, 560, 20, "inOut")]}>
      <VA c={KNG} x={1000} y={y0.road} k={SK} e={[[0, 4], [10, 5]]} />
      {qp(1520, y0.road, [[0, "speaking_facing_right"]], { flip: true })}
    </St>
  ), BIRDS),
  // 23  And the next day, April 18th, 1853, he dies.  VP room: the board flips 2 -> 3 on "dies"; King fades.
  sh(23, ({ dur, w }) => {
    const di = w("dies");
    return <St dur={dur} n="vproom" k={[K(0, 1.0, 960, 560), K(di, 1.1, 1300, 560, 6)]} over={<Flash at={di} />}>
      <Board x={1500} y={600} w={560} from={2} to={3} at={di} />
      <Fade at={di + 2}><VA c={KNG} x={940} y={y0.vproom} k={SK} e={[[0, 4], [di - 6, 3]]} /></Fade>
      {qp(420, y0.vproom, [[0, "speaking_facing_right"], [di + 4, "pardon_plea"]])}
    </St>;
  }, ROOM, [fx(23, 23, "dies", 0, "sub_thump", 0.18)]),
  // 24  Forty-five days into his term.  King's ghost by the board (3); Quill sad.
  sh(24, ({ dur }) => (
    <St dur={dur} n="vproom" k={[K(0, 1.06, 1100, 560), K(4, 1.12, 1180, 560, 40, "inOut")]}>
      <Board x={1500} y={600} w={560} from={3} />
      <GhostOf><VA c={KNG} x={940} y={y0.vproom} k={SK} e={4} /></GhostOf>
      {qp(420, y0.vproom, [[0, "pardon_plea"]])}
    </St>
  )),
  // 25-26  He never presided over the Senate. / Not once.  The empty chair; push in on "once", Quill deadpan.
  sh(25, ({ dur, w }) => {
    const on = w("once", 26);
    return <St dur={dur} n="senate" k={[K(0, 1.0, 960, 560), K(on, 1.2, 1300, 460, 8)]}>
      <Pr n="senate_chair" x={1300} y={y0.senate - 210} w={360} sfx={false} />
      {qp(640, y0.senate, [[0, "speaking_facing_right"], [on, "deadpan_wings_folded"]])}
    </St>;
  }),

  /* ================= JOHN C. BRECKINRIDGE ================= */
  card(27, BRK, "John C. Breckinridge", "capitol", y0.capitol, 5),
  // 28  became the youngest vice president ever, at thirty-six.  Breckinridge proud (pose 5); Quill startled.
  sh(28, ({ dur, w }) => {
    const yo = w("youngest"), th = w("thirty-six");
    return <St dur={dur} n="capitol" k={[K(0, 1.0, 960, 560), K(th, 1.12, 1100, 520, 8)]}>
      <Swap t={yo} a={<VA c={BRK} x={1200} y={y0.capitol} k={SK} flip e={0} />} b={<VP c={BRK} p={5} x={1200} y={y0.capitol} k={SK} flip stress />} />
      {qp(560, y0.capitol, [[0, "speaking_facing_right"], [th + 4, "startled_recoil"]])}
      <Speed x={700} y={y0.capitol - 260} at={th + 4} />
    </St>;
  }, BIRDS, [fx(28, 28, "thirty-six", 4, "boing", 0.08)]),
  // 29  Then he became the Confederate Secretary of War.  Breckinridge in uniform (pose 6), stern, dim; Quill nervous.
  sh(29, ({ dur, w }) => {
    const co = w("confederate");
    return <St dur={dur} n="road" g="dark" k={[K(0, 1.0, 960, 560), K(co, 1.12, 1080, 540, 8)]}>
      <Swap t={co} a={<VA c={BRK} x={1180} y={y0.road} k={SK} flip e={0} />} b={<VP c={BRK} p={6} x={1180} y={y0.road} k={SK} flip stress />} />
      {qp(560, y0.road, [[0, "speaking_facing_right"], [co + 4, "nervous_side_glance"]])}
    </St>;
  }, NIGHT, [fx(29, 29, "confederate", 0, "sub_thump", 0.14)]),
  // 30  He fled abroad after the war, came home after an amnesty, and died in 1875, at fifty-four.  The steamship
  // leaves (fled), returns (home); he stands worried then fades on "died".
  sh(30, ({ dur, w }) => {
    const fl = w("fled"), ho = w("home"), di = w("died");
    return <St dur={dur} n="cuba" g="cold" k={[K(0, 1.0, 960, 540), K(ho, 1.04, 1000, 540, 20, "inOut"), K(di, 1.12, 1100, 560, 8)]}>
      <Swap t={ho} a={<Roll at={fl} vx={7}><Pr n="steamship" x={1300} y={470} w={240} bob={3} sfx={false} /></Roll>}
        b={<Roll at={ho} vx={-5}><Pr n="steamship" x={2000} y={470} w={240} bob={3} sfx={false} flip /></Roll>} />
      <Fade at={di + 4}><VA c={BRK} x={1300} y={y0.cuba} k={SK} flip e={[[0, 4], [ho + 2, 5], [di, 4]]} /></Fade>
      {qp(1540, y0.cuba, [[0, "speaking_facing_right"], [di + 6, "pardon_plea"]], { flip: true })}
    </St>;
  }, BIRDS, [fx(30, 30, "fled", 0, "whoosh", 0.08)]),

  /* ================= HANNIBAL HAMLIN ================= */
  card(31, HAM, "Hannibal Hamlin", "parlour", y0.parlour),
  // 32  Lincoln's first VP, Hannibal Hamlin, lived until July 4th, 1891.  Lincoln and Hamlin side by side.
  sh(32, ({ dur, w }) => {
    const li = w("lived");
    return <St dur={dur} n="capitol" k={[K(0, 1.0, 960, 560), K(li, 1.08, 1120, 560, 12, "inOut")]}>
      <VA c={LIN} x={820} y={y0.capitol} k={SK * 1.08} e={0} />
      <VA c={HAM} x={1260} y={y0.capitol} k={SK} flip e={[[0, 0], [li, 5]]} />
      {qp(1560, y0.capitol, [[0, "speaking_facing_right"]], { flip: true })}
    </St>;
  }, BIRDS),
  // 33  He collapsed during a card game at his club in Bangor, Maine.  Hamlin playing cards (pose 5), collapses on
  // the couch (pose 6) on "collapsed"... ordered: cards first, couch on "club".
  sh(33, ({ dur, w }) => {
    const ca = w("card"), cl = w("club");
    return <St dur={dur} n="parlour" g="warm" k={[K(0, 1.0, 960, 560), K(cl, 1.12, 1100, 600, 8)]} over={<Flash at={cl} />}>
      <Swap t={cl} a={<VP c={HAM} p={5} x={1100} y={y0.parlour} k={SK} />} b={<VP c={HAM} p={6} x={1100} y={y0.parlour} k={SK} />} />
      {qp(480, y0.parlour, [[0, "speaking_facing_right"], [ca, "nervous_side_glance"], [cl + 4, "startled_recoil"]])}
    </St>;
  }, ROOM, [fx(33, 33, "club", 0, "thud", 0.14)]),
  // 34  The couch he died on is on display at the Bangor Public Library.  The couch in a museum: glass case + rope.
  sh(34, ({ dur, w }) => {
    const di = w("display");
    return <St dur={dur} n="title" g="warm" k={[K(0, 1.0, 960, 560), K(di, 1.08, 1060, 560, 12, "inOut")]}>
      <Pr n="couch" x={1180} y={760} w={620} sfx={false} />
      <Pr n="rope" x={1180} y={880} w={760} at={di} pop />
      {qp(440, TL, [[0, "speaking_facing_right"]])}
    </St>;
  }),
  // 35-36  Yes. / The couch.  Quill deadpan; push in on the couch on "couch".
  sh(35, ({ dur, w }) => {
    const co = w("couch", 36);
    return <St dur={dur} n="title" g="warm" k={[K(0, 1.06, 960, 600), K(co, 1.3, 1180, 700, 8)]}>
      <Pr n="couch" x={1180} y={760} w={620} sfx={false} />
      <Pr n="rope" x={1180} y={880} w={760} sfx={false} />
      {qp(440, TL, [[0, "deadpan_wings_folded"]])}
    </St>;
  }),

  /* ================= ANDREW JOHNSON ================= */
  card(37, AJO, "Andrew Johnson", "senate", y0.senate),
  // 38  Now, Lincoln's second VP made a different kind of entrance.  Johnson wobbles in from the right; Quill side-eye.
  sh(38, ({ dur, w }) => {
    const en = w("entrance");
    return <St dur={dur} n="senate" k={[K(0, 1.0, 960, 560), K(en, 1.08, 1080, 560, 10, "inOut")]}>
      <VA c={AJO} x={1260} y={y0.senate} k={SK} flip e={[[0, 0], [en, 5]]} at={4} />
      {qp(520, y0.senate, [[0, "speaking_facing_right"], [en + 4, "nervous_side_glance"]])}
    </St>;
  }, ROOM, [[4, "whoosh", 0.08]]),
  // 39-40  March 4th, 1865. / Andrew Johnson is sick with a bad cold.  Johnson worried, sweating, handkerchief.
  sh(39, ({ dur, w }) => {
    const si = w("sick", 40);
    return <St dur={dur} n="senate" g="cold" k={[K(0, 1.0, 960, 560), K(si, 1.14, 1100, 560, 10, "inOut")]}>
      <VA c={AJO} x={1180} y={y0.senate} k={SK} flip e={[[0, 0], [si, 4]]} sweat={si + 4} />
      <Pr n="hanky" x={1000} y={y0.senate - 260} w={110} at={si} pop />
      {qp(520, y0.senate, [[0, "speaking_facing_right"]])}
    </St>;
  }),
  // 41  So that morning, he drinks three glasses of whiskey.  Three glasses pop one by one; Johnson pleased; Quill startled.
  sh(41, ({ dur, w }) => {
    const th = w("three"), wh = w("whiskey");
    return <St dur={dur} n="parlour" k={[K(0, 1.0, 960, 560), K(wh, 1.12, 1100, 560, 8)]}>
      <Pr n="whiskey" x={1560} y={640} w={360} at={th} pop />
      <VA c={AJO} x={1160} y={y0.parlour} k={SK} e={[[0, 4], [wh, 5]]} />
      {qp(520, y0.parlour, [[0, "speaking_facing_right"], [wh + 4, "startled_recoil"]])}
    </St>;
  }, ROOM, [fx(41, 41, "whiskey", 0, "glass", 0.08)]),
  // 42  Then he gives a rambling twenty-minute speech to the Senate.  Johnson talks on and on before senators.
  sh(42, ({ dur, w }) => {
    const ra = w("rambling"), sp = w("speech");
    return <St dur={dur} n="senate" k={[K(0, 1.0, 960, 560), K(ra, 1.1, 1000, 540, 12, "inOut")]}>
      <Crowd y={y0.senate - 40} x0={1300} x1={1860} n={5} h={250} rows={2} seed={11} />
      <VA c={AJO} x={980} y={y0.senate} k={SK} e={[[0, 5]]} talk={[ra, dur]} gesture={12} />
      <ClockBack x={1620} y={300} r={90} at={sp} hours={-1} frames={40} />
      {qp(400, y0.senate, [[0, "speaking_facing_right"]])}
    </St>;
  }),
  // 43  Hamlin keeps tugging on his coat.  Hamlin behind Johnson, worried, tugging (hand gesture); Johnson keeps talking.
  sh(43, ({ dur, w }) => {
    const tu = w("tugging");
    return <St dur={dur} n="senate" k={[K(0, 1.06, 1000, 560), K(tu, 1.14, 960, 560, 8)]}>
      <VA c={AJO} x={1100} y={y0.senate} k={SK} e={5} talk={[0, dur]} gesture={12} />
      <VA c={HAM} x={760} y={y0.senate} k={SK} e={[[0, 4]]} gesture={14} sweat={tu + 4} />
      {qp(1560, y0.senate, [[0, "speaking_facing_right"]], { flip: true })}
    </St>;
  }),
  // 44  Johnson keeps going.  Close on Johnson, still talking, pleased; Quill deadpan.
  sh(44, ({ dur }) => (
    <St dur={dur} n="senate" k={[K(0, 1.16, 1080, 520), K(4, 1.22, 1100, 500, 30, "inOut")]}>
      <VA c={AJO} x={1100} y={y0.senate} k={SK} e={5} talk={[0, dur]} gesture={14} />
      {qp(560, y0.senate, [[0, "deadpan_wings_folded"]])}
    </St>
  )),
  // 45  Lincoln just closes his eyes.  Lincoln, worried; Quill pleads.
  sh(45, ({ dur, w }) => {
    const cl = w("closes");
    return <St dur={dur} n="senate" g="dim" k={[K(0, 1.06, 1100, 540), K(cl, 1.18, 1160, 520, 10, "inOut")]}>
      <VA c={LIN} x={1180} y={y0.senate} k={SK * 1.08} flip e={[[0, 0], [cl, 4]]} />
      {qp(560, y0.senate, [[0, "speaking_facing_right"], [cl + 4, "pardon_plea"]])}
    </St>;
  }),
  // 46-47  Lincoln's verdict? / "Andy ain't a drunkard."  Lincoln says it himself (mouth on the line); Quill shut.
  sh(46, ({ dur, w }) => {
    const an = w("andy", 47);
    return <St dur={dur} n="senate" k={[K(0, 1.0, 960, 560), K(an, 1.14, 1120, 520, 8)]}>
      <VA c={LIN} x={1180} y={y0.senate} k={SK * 1.08} flip e={[[0, 0], [an, 5]]} talk={[an, dur]} gesture={10} />
      <Swap t={an} a={<Q pose="speaking_facing_right" x={560} y={y0.senate} h={QH} />} b={<Q pose="nervous_side_glance" x={560} y={y0.senate} h={QH} talk={false} />} />
    </St>;
  }),
  // 48  Six weeks later, Johnson was sworn in as president at a hotel.  Hotel parlour; Johnson, oath gesture.
  sh(48, ({ dur, w }) => {
    const sw = w("sworn");
    return <St dur={dur} n="parlour" g="dim" k={[K(0, 1.0, 960, 560), K(sw, 1.1, 1080, 540, 10, "inOut")]}>
      <VA c={AJO} x={1180} y={y0.parlour} k={SK} flip e={[[0, 4], [sw, 0]]} gesture={14} />
      {qp(560, y0.parlour, [[0, "speaking_facing_right"]])}
    </St>;
  }),
  // 49  His death is in our presidents video.  Quill to camera on the title plate, Johnson beside.
  sh(49, ({ dur }) => (
    <St dur={dur} n="title" k={[K(0, 1.0, 960, 560), K(4, 1.06, 900, 580, 30, "inOut")]}>
      <VA c={AJO} x={1360} y={TL} k={SK} flip e={0} />
      {qp(700, TL, [[0, "speaking_facing_right"]], { h: 460 })}
    </St>
  )),

  /* ================= SCHUYLER COLFAX ================= */
  card(50, COL, "Schuyler Colfax", "senate", y0.senate),
  // 51  went from Speaker of the House to vice president.  Colfax pleased as the VP chair pops in.
  sh(51, ({ dur, w }) => {
    const vi = w("vice");
    return <St dur={dur} n="senate" k={[K(0, 1.0, 960, 560), K(vi, 1.08, 1060, 560, 10, "inOut")]}>
      <Pr n="senate_chair" x={1560} y={y0.senate - 200} w={320} at={vi} pop />
      <VA c={COL} x={1140} y={y0.senate} k={SK} e={[[0, 0], [vi, 5]]} gesture={10} />
      {qp(500, y0.senate, [[0, "speaking_facing_right"]])}
    </St>;
  }),
  // 52  Then a bribery scandal wrecked his career.  IOU papers drop; Colfax shocked, sweating; Quill startled.
  sh(52, ({ dur, w }) => {
    const br = w("bribery"), wr = w("wrecked");
    return <St dur={dur} n="senate" g="dim" k={[K(0, 1.04, 960, 560), K(wr, 1.14, 1060, 560, 6)]}>
      <Pr n="iou" x={1560} y={460} w={320} at={br} drop />
      <VA c={COL} x={1140} y={y0.senate} k={SK} e={[[0, 5], [br + 2, 4], [wr, 3]]} sweat={wr + 4} />
      {qp(500, y0.senate, [[0, "speaking_facing_right"], [wr + 4, "startled_recoil"]])}
    </St>;
  }),
  // 53  So he became a traveling lecturer.  Colfax at a lectern (pose 5), small audience.
  sh(53, ({ dur, w }) => {
    const le = w("lecturer");
    return <St dur={dur} n="parlour" k={[K(0, 1.0, 960, 560), K(le, 1.08, 1060, 560, 12, "inOut")]}>
      <Crowd y={y0.parlour - 20} x0={300} x1={760} n={4} h={240} rows={2} seed={5} />
      <Swap t={le} a={<VA c={COL} x={1240} y={y0.parlour} k={SK} flip e={0} />} b={<VP c={COL} p={5} x={1240} y={y0.parlour} k={SK} flip />} />
      {qp(1560, y0.parlour, [[0, "speaking_facing_right"]], { flip: true })}
    </St>;
  }),
  // 54-55  January 13th, 1885. / Mankato, brutal cold, walks half a mile.  Snow-cold road: Colfax shivering in his
  // scarf (pose 6) on "cold"; Quill shivers too (nervous).
  sh(54, ({ dur, w }) => {
    const co = w("cold", 55), wa = w("walks", 55);
    return <St dur={dur} n="road" g="cold" k={[K(0, 1.0, 960, 560), K(co, 1.1, 1060, 560, 10, "inOut"), K(wa, 1.04, 1000, 560, 30, "inOut")]}>
      <Swap t={co} a={<VA c={COL} x={1160} y={y0.road} k={SK} flip e={4} />} b={<VP c={COL} p={6} x={1160} y={y0.road} k={SK} flip stress />} />
      {qp(520, y0.road, [[0, "speaking_facing_right"], [co + 4, "nervous_side_glance"]])}
    </St>;
  }, [["wind", 0.08]]),
  // 56-57  Then he collapses in a depot waiting room and dies. / Sixty-one.  Flash; Colfax fades; Quill pleads.
  sh(56, ({ dur, w }) => {
    const co = w("collapses");
    return <St dur={dur} n="road" g="cold" k={[K(0, 1.06, 1060, 560), K(co, 1.14, 1120, 580, 6)]} over={<Flash at={co} />}>
      <Fade at={co + 4}><VP c={COL} p={6} x={1160} y={y0.road} k={SK} flip /></Fade>
      {qp(520, y0.road, [[0, "speaking_facing_right"], [co + 6, "pardon_plea"]])}
    </St>;
  }, [["wind", 0.08]], [fx(56, 56, "collapses", 0, "thud", 0.14)]),

  /* ================= HENRY WILSON ================= */
  card(58, HWL, "Henry Wilson", "vproom", y0.vproom, 2),
  // 59-60  And the next one died at work. / Literally.  Wilson writing at his desk (pose 5); Quill deadpan on "Literally".
  sh(59, ({ dur, w }) => {
    const li = w("literally", 60);
    return <St dur={dur} n="vproom" k={[K(0, 1.0, 960, 560), K(li, 1.12, 1060, 600, 8)]}>
      <VP c={HWL} p={5} x={1200} y={y0.vproom} k={SK} />
      {qp(540, y0.vproom, [[0, "speaking_facing_right"], [li, "deadpan_wings_folded"]])}
    </St>;
  }),
  // 61  Henry Wilson was born Jeremiah Jones Colbath.  Sepia cottage: Wilson as he began, plain.
  sh(61, ({ dur, w }) => {
    const je = w("jeremiah");
    return <St dur={dur} n="cottage" g="sepia" k={[K(0, 1.0, 960, 560), K(je, 1.1, 1060, 560, 12, "inOut")]}>
      <VA c={HWL} x={1160} y={y0.cottage} k={SK} flip e={[[0, 0], [je, 4]]} />
      {qp(560, y0.cottage, [[0, "speaking_facing_right"]])}
    </St>;
  }, BIRDS),
  // 62  He was so poor as a kid, he was indentured to a farmer.  Shovel in hand (prop beside), worried, sweating.
  sh(62, ({ dur, w }) => {
    const ind = w("indentured");
    return <St dur={dur} n="cottage" g="sepia" k={[K(0, 1.04, 1000, 560), K(ind, 1.14, 1100, 560, 8)]}>
      <Pr n="shovel" x={1460} y={y0.cottage - 200} w={150} at={ind} pop />
      <VA c={HWL} x={1160} y={y0.cottage} k={SK} flip e={[[0, 4]]} sweat={ind + 4} />
      {qp(560, y0.cottage, [[0, "speaking_facing_right"], [ind + 4, "pardon_plea"]])}
    </St>;
  }, BIRDS),
  // 63  At twenty-one, he changed his name.  The ink quill signs; Wilson pleased.
  sh(63, ({ dur, w }) => {
    const na = w("name");
    return <St dur={dur} n="cottage" k={[K(0, 1.0, 960, 560), K(na, 1.1, 1060, 540, 8)]}>
      <Pr n="inkquill" x={1520} y={520} w={220} at={na - 6} pop />
      <VA c={HWL} x={1160} y={y0.cottage} k={SK} flip e={[[0, 0], [na, 5]]} gesture={10} />
      {qp(560, y0.cottage, [[0, "speaking_facing_right"]])}
    </St>;
  }, BIRDS),
  // 64  He became a senator, and then Grant's vice president.  Wilson speaking in the Senate (pose 7).
  sh(64, ({ dur, w }) => {
    const se = w("senator"), vi = w("vice");
    return <St dur={dur} n="senate" k={[K(0, 1.0, 960, 560), K(vi, 1.08, 1080, 560, 10, "inOut")]}>
      <Pr n="senate_chair" x={1560} y={y0.senate - 200} w={320} at={vi} pop />
      <Swap t={se} a={<VA c={HWL} x={1140} y={y0.senate} k={SK} e={0} />} b={<VP c={HWL} p={7} x={1140} y={y0.senate} k={SK} />} />
      {qp(500, y0.senate, [[0, "speaking_facing_right"]])}
    </St>;
  }),
  // 65  busy writing a three-volume history of slavery.  Desk with the three volumes (pose 5), push in.
  sh(65, ({ dur, w }) => {
    const th = w("three-volume");
    return <St dur={dur} n="vproom" g="warm" k={[K(0, 1.0, 960, 560), K(th, 1.2, 1300, 560, 12, "inOut")]}>
      <VP c={HWL} p={5} x={1200} y={y0.vproom} k={SK} />
      {qp(540, y0.vproom, [[0, "speaking_facing_right"]])}
    </St>;
  }),
  // 66  But soon after taking office, he got sick.  Wilson stands, worried, sweat; handkerchief.
  sh(66, ({ dur, w }) => {
    const si = w("sick");
    return <St dur={dur} n="vproom" g="dim" k={[K(0, 1.04, 1000, 560), K(si, 1.14, 1100, 560, 8)]}>
      <VA c={HWL} x={1160} y={y0.vproom} k={SK} flip e={[[0, 0], [si, 4]]} sweat={si + 4} />
      {qp(560, y0.vproom, [[0, "speaking_facing_right"], [si + 4, "nervous_side_glance"]])}
    </St>;
  }),
  // 67  And on November 22nd, 1875, he had a stroke... in the vice president's room inside the US Capitol.  Wilson
  // slumps in the armchair (pose 6) on "stroke"; the board flips 3 -> 4 on "room".
  sh(67, ({ dur, w }) => {
    const st = w("stroke"), ro = w("room");
    return <St dur={dur} n="vproom" g="dim" k={[K(0, 1.0, 960, 560), K(st, 1.12, 1000, 580, 6), K(ro, 1.0, 960, 560, 14, "inOut")]} over={<Flash at={st} />}>
      <Board x={1440} y={600} w={500} from={3} to={4} at={ro} />
      <Swap t={st} a={<VP c={HWL} p={5} x={880} y={y0.vproom} k={SK} />} b={<VP c={HWL} p={6} x={880} y={y0.vproom} k={SK} />} />
      {qp(360, y0.vproom, [[0, "speaking_facing_right"], [st + 4, "pardon_plea"]])}
    </St>;
  }, ROOM, [fx(67, 67, "stroke", 0, "sub_thump", 0.16)]),
  // 68  Making him the only vice president to die in the Capitol building.  Capitol outside; Wilson's ghost; Quill sad.
  sh(68, ({ dur, w }) => {
    const on = w("only");
    return <St dur={dur} n="capitol" g="dim" k={[K(0, 1.0, 960, 540), K(on, 1.08, 1060, 540, 12, "inOut")]}>
      <GhostOf><VA c={HWL} x={1240} y={y0.capitol} k={SK} flip e={0} /></GhostOf>
      {qp(600, y0.capitol, [[0, "pardon_plea"]])}
    </St>;
  }, BIRDS),
  // 69  And here's the twist nobody tells you.  Quill to camera, leaning in (nervous glance), push.
  sh(69, ({ dur, w }) => {
    const tw = w("twist");
    return <St dur={dur} n="title" k={[K(0, 1.0, 960, 560), K(tw, 1.16, 900, 600, 8)]}>
      {qp(900, TL, [[0, "speaking_facing_right"], [tw, "nervous_side_glance"]], { h: 520 })}
    </St>;
  }, ROOM, [fx(69, 69, "twist", 0, "whoosh", 0.08)]),
  // 70-71  When a vice president died back then... nobody replaced him. / The office just stayed empty...  The VP
  // chair alone in the dim room; the clock runs on "until".
  sh(70, ({ dur, w }) => {
    const no = w("nobody", 70), em = w("empty", 71);
    return <St dur={dur} n="vproom" g="dim" k={[K(0, 1.0, 960, 560), K(no, 1.12, 1100, 520, 10, "inOut"), K(em, 1.2, 1140, 500, 30, "inOut")]}>
      <Pr n="senate_chair" x={1140} y={y0.vproom - 220} w={380} sfx={false} />
      <ClockBack x={1620} y={300} r={90} at={em} hours={-12} frames={40} />
      {qp(480, y0.vproom, [[0, "speaking_facing_right"], [no + 4, "pardon_plea"]])}
    </St>;
  }),
  // 72-73  Remember that. / It comes back in a minute.  Quill close, talking; side-glance on "minute".
  sh(72, ({ dur, w }) => {
    const mi = w("minute", 73);
    return <St dur={dur} n="title" k={[K(0, 1.1, 900, 600), K(mi, 1.18, 860, 620, 8)]}>
      {qp(900, TL, [[0, "speaking_facing_right"], [mi, "nervous_side_glance"]], { h: 520 })}
    </St>;
  }),

  /* ================= WILLIAM WHEELER ================= */
  card(74, WHE, "William Wheeler", "parlour", y0.parlour),
  // 75  died in New York on June 4th, 1887.  Wheeler holds the JUNE 4 calendar (pose 5), then fades.
  sh(75, ({ dur, w }) => {
    const ju = w("june"), yr = w("1887");
    return <St dur={dur} n="parlour" g="dim" k={[K(0, 1.0, 960, 560), K(ju, 1.12, 1100, 540, 8)]}>
      <Fade at={yr + 6}><Swap t={ju} a={<VA c={WHE} x={1160} y={y0.parlour} k={SK} flip e={4} />} b={<VP c={WHE} p={5} x={1160} y={y0.parlour} k={SK} flip />} /></Fade>
      {qp(540, y0.parlour, [[0, "speaking_facing_right"], [yr + 6, "pardon_plea"]])}
    </St>;
  }),

  /* ================= CHESTER ARTHUR ================= */
  card(76, ART, "Chester Arthur", "parlour", y0.parlour, 0, "night"),
  // 77  Arthur was home in New York when Garfield died.  Night parlour by the lamp; Arthur shocked on "died".
  sh(77, ({ dur, w }) => {
    const di = w("died");
    return <St dur={dur} n="parlour" g="night" k={[K(0, 1.0, 960, 560), K(di, 1.12, 1100, 540, 6)]}>
      <Pr n="lamp" x={1620} y={700} w={150} sfx={false} />
      <VA c={ART} x={1160} y={y0.parlour} k={SK} flip e={[[0, 0], [di, 3]]} />
      {qp(540, y0.parlour, [[0, "speaking_facing_right"], [di + 4, "startled_recoil"]])}
    </St>;
  }, NIGHT),
  // 78  He took the oath in his own parlor in the middle of the night, with the blinds drawn to keep reporters out.
  // Arthur raises his hand (gesture) by lamplight; reporters' silhouettes kept outside at right; Quill peeks.
  sh(78, ({ dur, w }) => {
    const oa = w("oath"), re = w("reporters");
    return <St dur={dur} n="parlour" g="night" k={[K(0, 1.0, 960, 560), K(oa, 1.1, 1000, 560, 10, "inOut"), K(re, 1.04, 1060, 560, 12, "inOut")]}>
      <Pr n="lamp" x={760} y={700} w={150} sfx={false} />
      <Swap t={re} a={null} b={<g opacity={0.5}><Crowd y={y0.parlour - 40} x0={1560} x1={1880} n={3} h={240} rows={1} seed={2} /></g>} />
      <VA c={ART} x={1080} y={y0.parlour} k={SK} e={[[0, 0], [oa, 5]]} gesture={16} />
      {qp(380, y0.parlour, [[0, "nervous_side_glance"]])}
    </St>;
  }, NIGHT),

  /* ================= THOMAS HENDRICKS ================= */
  card(79, HEN, "Thomas Hendricks", "capitol", y0.capitol),
  // 80  ran for vice president in 1876 and lost.  Campaign wave (pose 5), then angry on "lost".
  sh(80, ({ dur, w }) => {
    const lo = w("lost");
    return <St dur={dur} n="capitol" k={[K(0, 1.0, 960, 560), K(lo, 1.12, 1100, 540, 6)]}>
      <Swap t={lo} a={<VP c={HEN} p={5} x={1160} y={y0.capitol} k={SK} flip />} b={<VA c={HEN} x={1160} y={y0.capitol} k={SK} flip e={2} vein={lo + 4} />} />
      {qp(540, y0.capitol, [[0, "speaking_facing_right"], [lo + 4, "pardon_plea"]])}
    </St>;
  }, BIRDS),
  // 81  Ran again in 1884 and won.  The crowd cheers; Hendricks pleased.
  sh(81, ({ dur, w }) => {
    const wo = w("won");
    return <St dur={dur} n="capitol" k={[K(0, 1.04, 1000, 560), K(wo, 1.1, 1060, 560, 8)]}>
      <Crowd y={y0.capitol - 50} x0={1400} x1={1880} n={5} h={250} rows={2} seed={4} hop={16} at={wo} />
      <Swap t={wo} a={<VA c={HEN} x={1100} y={y0.capitol} k={SK} flip e={0} />} b={<VP c={HEN} p={5} x={1100} y={y0.capitol} k={SK} flip stress />} />
      {qp(500, y0.capitol, [[0, "speaking_facing_right"], [wo + 4, "closing_hoo"]])}
    </St>;
  }, BIRDS, [fx(81, 81, "won", 2, "cheer", 0.1)]),
  // 82  Then on November 25th, 1885, less than nine months in, he died at home in Indianapolis.  In bed (pose 6), fades.
  sh(82, ({ dur, w }) => {
    const di = w("died");
    return <St dur={dur} n="parlour" g="night" k={[K(0, 1.0, 960, 560), K(di, 1.1, 1060, 600, 8)]}>
      <Fade at={di + 4}><VP c={HEN} p={6} x={1120} y={y0.parlour} k={SK} /></Fade>
      {qp(480, y0.parlour, [[0, "speaking_facing_right"], [di + 4, "pardon_plea"]])}
    </St>;
  }, NIGHT),
  // 83  That's five.  VP room: the board flips 4 -> 5; Quill holds it, nervous.
  sh(83, ({ dur, w }) => {
    const fi = w("five");
    return <St dur={dur} n="vproom" k={[K(0, 1.0, 1100, 560), K(fi, 1.12, 1260, 540, 6)]}>
      <Board x={1340} y={620} w={680} from={4} to={5} at={fi} />
      {qp(560, y0.vproom, [[0, "speaking_facing_right"], [fi + 4, "nervous_side_glance"]])}
    </St>;
  }, ROOM, [fx(83, 83, "five", 8, "sub_thump", 0.16)]),
  // 84  And we haven't even hit the 1900s yet.  Quill recoils beside the board.
  sh(84, ({ dur, w }) => {
    const hi = w("hit");
    return <St dur={dur} n="vproom" k={[K(0, 1.06, 1000, 560), K(hi, 1.12, 900, 580, 6)]}>
      <Board x={1340} y={620} w={680} from={5} />
      {qp(560, y0.vproom, [[0, "speaking_facing_right"], [hi, "startled_recoil"]])}
      <Speed x={720} y={y0.vproom - 260} at={hi} />
    </St>;
  }, ROOM, [fx(84, 84, "hit", 0, "boing", 0.08)]),
  // 85  And with no VP, Grover Cleveland's line of succession was looking very thin.  Cleveland beside the empty VP
  // chair, worried.
  sh(85, ({ dur, w }) => {
    const th = w("thin");
    return <St dur={dur} n="vproom" k={[K(0, 1.0, 960, 560), K(th, 1.1, 1100, 560, 10, "inOut")]}>
      <Pr n="senate_chair" x={1540} y={y0.vproom - 210} w={330} sfx={false} />
      <VA c={CLE} x={1040} y={y0.vproom} k={SK * 1.05} e={[[0, 0], [th, 4]]} sweat={th + 4} />
      {qp(420, y0.vproom, [[0, "speaking_facing_right"]])}
    </St>;
  }),
  // 86  So he told Congress to fix it.  Cleveland, angry gesture, talking at the senators.
  sh(86, ({ dur, w }) => {
    const fi = w("fix");
    return <St dur={dur} n="senate" k={[K(0, 1.0, 960, 560), K(fi, 1.1, 1000, 560, 6)]}>
      <Crowd y={y0.senate - 40} x0={1340} x1={1860} n={5} h={250} rows={2} seed={8} />
      <VA c={CLE} x={980} y={y0.senate} k={SK * 1.05} e={[[0, 0], [fi, 2]]} gesture={14} />
      {qp(420, y0.senate, [[0, "speaking_facing_right"]])}
    </St>;
  }),
  // 87  In 1886, they put the cabinet in line instead.  The 1886 SUCCESSION ACT pops; cabinet silhouettes line up.
  sh(87, ({ dur, w }) => {
    const ac = w("1886"), ca = w("cabinet");
    return <St dur={dur} n="senate" k={[K(0, 1.0, 960, 540), K(ca, 1.04, 960, 560, 12, "inOut")]}>
      <Pr n="act1886" x={560} y={420} w={320} at={ac} pop />
      <Crowd y={y0.senate - 30} x0={900} x1={1820} n={7} h={260} rows={1} seed={6} at={ca} />
      {qp(260, y0.senate, [[0, "speaking_facing_right"]], { h: 380 })}
    </St>;
  }, ROOM, [fx(87, 87, "cabinet", 0, "pop", 0.08)]),
  // 88  That law lasted until 1947.  Close on the act; Quill nods.
  sh(88, ({ dur }) => (
    <St dur={dur} n="senate" g="dim" k={[K(0, 1.1, 800, 480), K(4, 1.16, 780, 470, 40, "inOut")]}>
      <Pr n="act1886" x={760} y={440} w={380} sfx={false} />
      {qp(1300, y0.senate, [[0, "speaking_facing_right"]], { flip: true })}
    </St>
  )),

  /* ================= LEVI MORTON ================= */
  card(89, MOR, "Levi Morton", "parlour", y0.parlour),
  // 90  Levi Morton was born on May 16th, 1824.  Morton pleased; Quill presents.
  sh(90, ({ dur, w }) => {
    const bo = w("born");
    return <St dur={dur} n="parlour" g="warm" k={[K(0, 1.0, 960, 560), K(bo, 1.08, 1060, 560, 12, "inOut")]}>
      <VA c={MOR} x={1160} y={y0.parlour} k={SK} flip e={[[0, 0], [bo, 5]]} />
      {qp(540, y0.parlour, [[0, "speaking_facing_right"]])}
    </St>;
  }),
  // 91  And on May 16th, 1920, he died.  Flash; Morton fades.
  sh(91, ({ dur, w }) => {
    const di = w("died");
    return <St dur={dur} n="parlour" g="dim" k={[K(0, 1.04, 1000, 560), K(di, 1.12, 1100, 560, 6)]} over={<Flash at={di} />}>
      <Fade at={di + 2}><VA c={MOR} x={1160} y={y0.parlour} k={SK} flip e={[[0, 5], [di - 4, 3]]} /></Fade>
      {qp(540, y0.parlour, [[0, "speaking_facing_right"], [di + 4, "pardon_plea"]])}
    </St>;
  }, ROOM, [fx(91, 91, "died", 0, "sub_thump", 0.14)]),
  // 92  On his ninety-sixth birthday.  Morton blowing out the 96 candles (pose 5) as a ghost; Quill startled.
  sh(92, ({ dur, w }) => {
    const bi = w("birthday");
    return <St dur={dur} n="parlour" g="warm" k={[K(0, 1.0, 960, 560), K(bi, 1.12, 1100, 560, 6)]}>
      <Pr n="cake96" x={1560} y={640} w={300} at={0} pop />
      <GhostOf><VP c={MOR} p={5} x={1140} y={y0.parlour} k={SK} /></GhostOf>
      {qp(500, y0.parlour, [[0, "speaking_facing_right"], [bi, "startled_recoil"]])}
    </St>;
  }, ROOM, [fx(92, 92, "birthday", 0, "boing", 0.08)]),
  // 93  Happy birthday, sir.  Quill, sad and polite, beside the cake.
  sh(93, ({ dur }) => (
    <St dur={dur} n="parlour" g="warm" k={[K(0, 1.12, 1200, 600), K(4, 1.18, 1200, 610, 30, "inOut")]}>
      <Pr n="cake96" x={1560} y={640} w={300} sfx={false} />
      {qp(1080, y0.parlour, [[0, "pardon_plea"]])}
    </St>
  )),

  /* ================= ADLAI STEVENSON ================= */
  card(94, STE, "Adlai Stevenson", "parlour", y0.parlour),
  // 95  Adlai Stevenson, the first one, died in Chicago in 1914.  Reading (pose 6), fades on "died".
  sh(95, ({ dur, w }) => {
    const di = w("died");
    return <St dur={dur} n="parlour" g="dim" k={[K(0, 1.0, 960, 560), K(di, 1.08, 1060, 580, 8)]}>
      <Fade at={di + 4}><VP c={STE} p={6} x={1160} y={y0.parlour} k={SK} flip /></Fade>
      {qp(540, y0.parlour, [[0, "speaking_facing_right"], [di + 6, "pardon_plea"]])}
    </St>;
  }),
  // 96  His grandson ran for president twice.  Stevenson's ghost holding the grandson's portrait (pose 5).
  sh(96, ({ dur, w }) => {
    const gr = w("grandson");
    return <St dur={dur} n="parlour" k={[K(0, 1.0, 960, 560), K(gr, 1.1, 1100, 540, 10, "inOut")]}>
      <GhostOf><VP c={STE} p={5} x={1160} y={y0.parlour} k={SK} flip /></GhostOf>
      {qp(540, y0.parlour, [[0, "speaking_facing_right"]])}
    </St>;
  }),

  /* ================= GARRET HOBART ================= */
  card(97, HOB, "Garret Hobart", "capitol", y0.capitol),
  // 98  so close to President McKinley, people called him the "Assistant President."  Hobart greets McKinley (pose 5);
  // both pleased; hearts of friendship.
  sh(98, ({ dur, w }) => {
    const cl = w("close"), as = w("assistant");
    return <St dur={dur} n="capitol" k={[K(0, 1.0, 960, 560), K(as, 1.08, 1000, 540, 10, "inOut")]}>
      <VA c={MCK} x={760} y={y0.capitol} k={SK * 1.04} e={[[0, 0], [cl + 4, 5]]} />
      <Swap t={cl} a={<VA c={HOB} x={1180} y={y0.capitol} k={SK} flip e={0} />} b={<VP c={HOB} p={5} x={1180} y={y0.capitol} k={SK} flip />} />
      <Hearts x={970} y={300} at={cl} until={cl + 40} />
      {qp(1560, y0.capitol, [[0, "speaking_facing_right"]], { flip: true })}
    </St>;
  }, BIRDS),
  // 99  Then his heart started giving out.  Hobart, hand on chest (pose 6); Quill nervous.
  sh(99, ({ dur, w }) => {
    const he = w("heart");
    return <St dur={dur} n="capitol" g="dim" k={[K(0, 1.04, 1000, 560), K(he, 1.14, 1120, 560, 8)]}>
      <Swap t={he} a={<VA c={HOB} x={1180} y={y0.capitol} k={SK} flip e={4} />} b={<VP c={HOB} p={6} x={1180} y={y0.capitol} k={SK} flip stress />} />
      {qp(580, y0.capitol, [[0, "speaking_facing_right"], [he + 4, "nervous_side_glance"]])}
    </St>;
  }, BIRDS),
  // 100  On November 21st, 1899, he died at home in Paterson, New Jersey.  Board 5 -> 6; Hobart fades.
  sh(100, ({ dur, w }) => {
    const di = w("died");
    return <St dur={dur} n="vproom" k={[K(0, 1.0, 960, 560), K(di, 1.1, 1300, 560, 6)]} over={<Flash at={di} />}>
      <Board x={1500} y={600} w={560} from={5} to={6} at={di} />
      <Fade at={di + 2}><VP c={HOB} p={6} x={940} y={y0.vproom} k={SK} /></Fade>
      {qp(400, y0.vproom, [[0, "speaking_facing_right"], [di + 4, "pardon_plea"]])}
    </St>;
  }, ROOM, [fx(100, 100, "died", 0, "sub_thump", 0.18)]),
  // 101  He was fifty-five.  Quill sad beside the board (6).
  sh(101, ({ dur }) => (
    <St dur={dur} n="vproom" k={[K(0, 1.08, 1100, 560), K(4, 1.12, 1120, 560, 30, "inOut")]}>
      <Board x={1500} y={600} w={560} from={6} />
      {qp(900, y0.vproom, [[0, "pardon_plea"]])}
    </St>
  )),
  // 102  So in 1900, McKinley needed a new running mate.  McKinley worried, question marks over the empty spot.
  sh(102, ({ dur, w }) => {
    const ne = w("needed");
    return <St dur={dur} n="capitol" k={[K(0, 1.0, 960, 560), K(ne, 1.08, 1060, 560, 10, "inOut")]}>
      <VA c={MCK} x={860} y={y0.capitol} k={SK * 1.04} e={[[0, 0], [ne, 4]]} />
      <QMarks x={1260} y={460} at={ne + 4} />
      {qp(1560, y0.capitol, [[0, "speaking_facing_right"]], { flip: true })}
    </St>;
  }, BIRDS, [fx(102, 102, "needed", 4, "boing", 0.08)]),
  // 103  And the party picked... Theodore Roosevelt.  Roosevelt pops in beside McKinley (pleased); McKinley shocked.
  sh(103, ({ dur, w }) => {
    const th = w("theodore");
    return <St dur={dur} n="capitol" k={[K(0, 1.0, 960, 560), K(th, 1.1, 1100, 540, 6)]}>
      <VA c={MCK} x={860} y={y0.capitol} k={SK * 1.04} e={[[0, 4], [th + 4, 3]]} />
      <VA c={TR} x={1260} y={y0.capitol} k={SK * 1.02} flip e={5} at={th} />
      {qp(1560, y0.capitol, [[0, "speaking_facing_right"]], { flip: true })}
    </St>;
  }, BIRDS, [fx(103, 103, "theodore", 0, "pop", 0.1)]),

  /* ================= THEODORE ROOSEVELT ================= */
  card(104, TR, "Theodore Roosevelt", "capitol", y0.capitol, 5),
  // 105  Who became president when McKinley was shot.  Gunshot blast; Roosevelt shocked; Quill recoils.
  sh(105, ({ dur, w }) => {
    const sh2 = w("shot");
    return <St dur={dur} n="capitol" g="dim" k={[K(0, 1.0, 960, 560), K(sh2, 1.1, 1000, 560, 4)]}>
      <VA c={TR} x={1180} y={y0.capitol} k={SK * 1.02} flip e={[[0, 0], [sh2 + 2, 3]]} />
      <Blast x={1560} y={460} at={sh2} />
      <GunSmoke x={1560} y={460} at={sh2} />
      {qp(560, y0.capitol, [[0, "speaking_facing_right"], [sh2 + 4, "startled_recoil"]])}
    </St>;
  }, BIRDS, [fx(105, 105, "shot", 0, "pistol", 0.18)]),
  // 106  He died in his sleep in 1919.  Night; the boxing gloves on the wall; Roosevelt fades.
  sh(106, ({ dur, w }) => {
    const sl = w("sleep");
    return <St dur={dur} n="parlour" g="night" k={[K(0, 1.0, 960, 560), K(sl, 1.08, 1060, 560, 14, "inOut")]}>
      <Pr n="gloves" x={1600} y={420} w={220} sfx={false} />
      <Fade at={sl + 6}><VA c={TR} x={1160} y={y0.parlour} k={SK * 1.02} flip e={0} /></Fade>
      {qp(540, y0.parlour, [[0, "speaking_facing_right"], [sl + 6, "pardon_plea"]])}
    </St>;
  }, NIGHT),
  // 107  And the vice president at the time said "Death had to take him sleeping, for if Roosevelt had been awake,
  // there would have been a fight."  A mystery silhouette speaks the line (Marshall, revealed later); the gloves.
  sh(107, ({ dur, w }) => {
    const de = w("death");
    return <St dur={dur} n="senate" g="dim" k={[K(0, 1.0, 960, 560), K(de, 1.1, 1100, 520, 10, "inOut")]}>
      <Pr n="gloves" x={1600} y={380} w={200} sfx={false} />
      <Sil id="mystery"><VA c={MAR} x={1180} y={y0.senate} k={SK} flip e={0} talk={[de, dur]} gesture={10} /></Sil>
      <Swap t={de} a={<Q pose="speaking_facing_right" x={560} y={y0.senate} h={QH} />} b={<Q pose="nervous_side_glance" x={560} y={y0.senate} h={QH} talk={false} />} />
    </St>;
  }),
  // 108-109  Hold on to who said that. / We'll meet him in a second.  Quill to camera; side glance at the silhouette.
  sh(108, ({ dur, w }) => {
    const me = w("meet", 109);
    return <St dur={dur} n="senate" g="dim" k={[K(0, 1.1, 900, 580), K(me, 1.04, 960, 560, 12, "inOut")]}>
      <Sil id="mystery2"><VA c={MAR} x={1380} y={y0.senate} k={SK} flip e={0} /></Sil>
      {qp(760, y0.senate, [[0, "speaking_facing_right"], [me, "nervous_side_glance"]], { h: 470 })}
    </St>;
  }),

  /* ================= CHARLES FAIRBANKS ================= */
  card(110, FAI, "Charles Fairbanks", "parlour", y0.parlour),
  // 111  Charles Fairbanks died on June 4th, 1918.  Seated with the JUNE 4 calendar (pose 6); fades.
  sh(111, ({ dur, w }) => {
    const ju = w("june"), yr = w("1918");
    return <St dur={dur} n="parlour" g="dim" k={[K(0, 1.0, 960, 560), K(ju, 1.1, 1100, 560, 8)]}>
      <Fade at={yr + 6}><VP c={FAI} p={6} x={1160} y={y0.parlour} k={SK} flip /></Fade>
      {qp(540, y0.parlour, [[0, "speaking_facing_right"], [yr + 6, "pardon_plea"]])}
    </St>;
  }),
  // 112-113  Same date as Wheeler. / Thirty-one years apart.  Wheeler and Fairbanks, each with a JUNE 4 calendar
  // (pose 5), side by side as ghosts; Quill startled then deadpan.
  sh(112, ({ dur, w }) => {
    const wh = w("wheeler", 112), ap = w("apart", 113);
    return <St dur={dur} n="title" k={[K(0, 1.0, 960, 560), K(ap, 1.06, 960, 560, 10, "inOut")]}>
      <GhostOf><VP c={FAI} p={5} x={1300} y={TL} k={SK} flip /></GhostOf>
      <Swap t={wh} a={null} b={<GhostOf at={wh}><VP c={WHE} p={5} x={720} y={TL} k={SK} /></GhostOf>} />
      {qp(1560, TL, [[0, "speaking_facing_right"], [wh + 4, "startled_recoil"], [ap, "deadpan_wings_folded"]], { flip: true, h: 380 })}
    </St>;
  }, ROOM, [fx(112, 112, "wheeler", 0, "pop", 0.1)]),

  /* ================= JAMES SHERMAN ================= */
  card(114, SHR, "James Sherman", "senate", y0.senate),
  // 115  And now, the strangest election in VP history.  Quill to camera; the 1912 ballot pops beside him.
  sh(115, ({ dur, w }) => {
    const st = w("strangest");
    return <St dur={dur} n="title" k={[K(0, 1.0, 960, 560), K(st, 1.1, 1060, 540, 8)]}>
      <Pr n="ballot_1912" x={1320} y={480} w={520} at={st} pop />
      {qp(640, TL, [[0, "speaking_facing_right"], [st + 4, "nervous_side_glance"]], { h: 460 })}
    </St>;
  }),
  // 116  James Sherman was Taft's vice president.  Taft and Sherman side by side, pleased.
  sh(116, ({ dur, w }) => {
    const ta = w("taft's");
    return <St dur={dur} n="capitol" k={[K(0, 1.0, 960, 560), K(ta, 1.06, 1000, 560, 12, "inOut")]}>
      <VA c={TAF} x={780} y={y0.capitol} k={SK * 1.1} e={[[0, 0], [ta, 5]]} />
      <VA c={SHR} x={1180} y={y0.capitol} k={SK} flip e={[[0, 0], [ta + 4, 5]]} />
      {qp(1560, y0.capitol, [[0, "speaking_facing_right"]], { flip: true })}
    </St>;
  }, BIRDS),
  // 117  And in 1912, they ran again together.  Sherman with his campaign sign (pose 5); crowd cheering.
  sh(117, ({ dur, w }) => {
    const ra = w("ran");
    return <St dur={dur} n="capitol" k={[K(0, 1.0, 960, 560), K(ra, 1.08, 1060, 560, 10, "inOut")]}>
      <Crowd y={y0.capitol - 50} x0={1420} x1={1880} n={5} h={250} rows={2} seed={12} hop={14} at={ra} />
      <VA c={TAF} x={700} y={y0.capitol} k={SK * 1.1} e={5} />
      <VP c={SHR} p={5} x={1080} y={y0.capitol} k={SK} />
      {qp(300, y0.capitol, [[0, "speaking_facing_right"]], { h: 380 })}
    </St>;
  }, BIRDS, [fx(117, 117, "ran", 4, "cheer", 0.08)]),
  // 118  But Sherman had a kidney disease, so bad he couldn't campaign.  Sherman sick in bed (pose 6); Quill pleads.
  sh(118, ({ dur, w }) => {
    const ki = w("kidney");
    return <St dur={dur} n="parlour" g="night" k={[K(0, 1.0, 960, 560), K(ki, 1.1, 1100, 600, 10, "inOut")]}>
      <VP c={SHR} p={6} x={1160} y={y0.parlour} k={SK} />
      {qp(520, y0.parlour, [[0, "speaking_facing_right"], [ki + 4, "pardon_plea"]])}
    </St>;
  }, NIGHT),
  // 119  On October 30th, 1912, he died in Utica, New York.  OCT 30 calendar; board 6 -> 7; Sherman fades.
  sh(119, ({ dur, w }) => {
    const oc = w("october"), di = w("died");
    return <St dur={dur} n="vproom" k={[K(0, 1.0, 960, 560), K(di, 1.1, 1300, 560, 6)]} over={<Flash at={di} />}>
      <Pr n="cal_oct30_1912" x={560} y={360} w={240} at={oc} pop />
      <Board x={1500} y={600} w={560} from={6} to={7} at={di} />
      <Fade at={di + 2}><VA c={SHR} x={960} y={y0.vproom} k={SK} e={[[0, 4], [di - 4, 3]]} /></Fade>
      {qp(380, y0.vproom, [[0, "speaking_facing_right"], [di + 4, "pardon_plea"]], { h: 380 })}
    </St>;
  }, ROOM, [fx(119, 119, "died", 0, "sub_thump", 0.18)]),
  // 120  Six days before the election.  OCT 30 and NOV 5 calendars side by side; Quill startled.
  sh(120, ({ dur, w }) => {
    const el = w("election");
    return <St dur={dur} n="title" k={[K(0, 1.0, 960, 540), K(el, 1.08, 1060, 520, 8)]}>
      <Pr n="cal_oct30_1912" x={900} y={420} w={300} sfx={false} />
      <Pr n="cal_nov5_1912" x={1360} y={420} w={300} at={el - 6} pop />
      {qp(400, TL, [[0, "speaking_facing_right"], [el, "startled_recoil"]], { h: 400 })}
    </St>;
  }),
  // 121  His name was still on the ballot.  The ballot fills the frame; push to SHERMAN.
  sh(121, ({ dur, w }) => {
    const ba = w("ballot");
    return <St dur={dur} n="title" k={[K(0, 1.0, 960, 540), K(ba, 1.2, 1000, 600, 12, "inOut")]}>
      <Pr n="ballot_1912" x={1000} y={540} w={760} sfx={false} />
      {qp(1520, TL, [[0, "speaking_facing_right"]], { flip: true, h: 380 })}
    </St>;
  }),
  // 122  So people voted for a dead man.  Ticks land on the ballot; Sherman's ghost rises; voters behind; Quill shocked.
  sh(122, ({ dur, w }) => {
    const vo = w("voted"), de = w("dead");
    return <St dur={dur} n="title" k={[K(0, 1.0, 960, 540), K(de, 1.06, 1000, 520, 8)]}>
      <Pr n="ballot_1912" x={760} y={520} w={600} sfx={false} />
      <Tick x={600} y={600} s={0.8} at={vo} />
      <Tick x={600} y={690} s={0.8} at={vo + 6} />
      <Swap t={de} a={null} b={<GhostOf at={de}><VA c={SHR} x={1340} y={TL} k={SK} flip e={5} /></GhostOf>} />
      {qp(1540, TL, [[0, "speaking_facing_right"], [de + 4, "startled_recoil"]], { flip: true, h: 380 })}
    </St>;
  }, ROOM, [fx(122, 122, "voted", 0, "scribble", 0.12)]),
  // 123  Taft lost anyway.  Taft, worried.
  sh(123, ({ dur, w }) => {
    const lo = w("lost");
    return <St dur={dur} n="capitol" g="dim" k={[K(0, 1.06, 1000, 560), K(lo, 1.14, 1060, 540, 6)]}>
      <VA c={TAF} x={1100} y={y0.capitol} k={SK * 1.1} flip e={[[0, 0], [lo, 4]]} sweat={lo + 4} />
      {qp(520, y0.capitol, [[0, "deadpan_wings_folded"]])}
    </St>;
  }, BIRDS),
  // 124-125  He won two states. / Utah and Vermont.  Quill, deadpan, with Taft's dismal tally.
  sh(124, ({ dur, w }) => {
    const ut = w("utah", 125);
    return <St dur={dur} n="capitol" g="dim" k={[K(0, 1.1, 1000, 560), K(ut, 1.16, 860, 580, 8)]}>
      <VA c={TAF} x={1240} y={y0.capitol} k={SK * 1.1} flip e={4} />
      {qp(700, y0.capitol, [[0, "speaking_facing_right"], [ut, "deadpan_wings_folded"]])}
    </St>;
  }, BIRDS),
  // 126  And the eight electoral votes Sherman would have gotten went to a replacement, Nicholas Murray Butler.  The
  // "8: BUTLER" tally card; Butler pops in beside it.
  sh(126, ({ dur, w }) => {
    const ei = w("eight"), bu = w("butler");
    return <St dur={dur} n="senate" k={[K(0, 1.0, 960, 540), K(bu, 1.08, 1100, 540, 8)]}>
      <Pr n="butler_card" x={720} y={420} w={480} at={ei} pop />
      <VA c={BUT} x={1300} y={y0.senate} k={SK} flip e={5} at={bu} />
      {qp(1540, y0.senate, [[0, "speaking_facing_right"]], { flip: true, h: 380 })}
    </St>;
  }, ROOM, [fx(126, 126, "butler", 0, "pop", 0.1)]),

  /* ================= THOMAS MARSHALL ================= */
  card(127, MAR, "Thomas Marshall", "senate", y0.senate),
  // 128-129  Remember that quote about Teddy? / It came from this guy.  The mystery silhouette, then a flash reveals
  // Marshall (pleased).
  sh(128, ({ dur, w }) => {
    const gu = w("guy", 129);
    return <St dur={dur} n="senate" k={[K(0, 1.0, 960, 560), K(gu, 1.12, 1100, 520, 6)]} over={<Flash at={gu} />}>
      <Pr n="gloves" x={1640} y={380} w={200} sfx={false} />
      <Swap t={gu} a={<Sil id="mystery3"><VA c={MAR} x={1180} y={y0.senate} k={SK} flip e={0} /></Sil>} b={<VA c={MAR} x={1180} y={y0.senate} k={SK} flip e={5} />} />
      {qp(560, y0.senate, [[0, "speaking_facing_right"]])}
    </St>;
  }, ROOM, [fx(128, 129, "guy", 0, "ding", 0.1)]),
  // 130  Thomas Marshall, Woodrow Wilson's vice president.  Wilson and Marshall together.
  sh(130, ({ dur, w }) => {
    const wo = w("woodrow");
    return <St dur={dur} n="capitol" k={[K(0, 1.0, 960, 560), K(wo, 1.06, 1000, 560, 12, "inOut")]}>
      <VA c={WWI} x={780} y={y0.capitol} k={SK * 1.04} e={0} />
      <VA c={MAR} x={1180} y={y0.capitol} k={SK} flip e={[[0, 0], [wo + 4, 5]]} />
      {qp(1560, y0.capitol, [[0, "speaking_facing_right"]], { flip: true })}
    </St>;
  }, BIRDS),
  // 131-132  His most famous line? / "What this country needs is a really good five-cent cigar."  Marshall says it with
  // his cigar (pose 5); the cigar box pops; Quill listens.
  sh(131, ({ dur, w }) => {
    const wh = w("what", 132), ci = w("cigar", 132);
    return <St dur={dur} n="senate" g="warm" k={[K(0, 1.0, 960, 560), K(wh, 1.1, 1080, 540, 10, "inOut")]}>
      <Pr n="cigar_box" x={1600} y={640} w={320} at={ci} pop />
      <Swap t={wh} a={<VA c={MAR} x={1160} y={y0.senate} k={SK} flip e={0} />} b={<VA c={MAR} x={1160} y={y0.senate} k={SK} flip e={5} talk={[wh, dur]} gesture={10} />} />
      <Swap t={wh} a={<Q pose="speaking_facing_right" x={560} y={y0.senate} h={QH} />} b={<Q pose="deadpan_wings_folded" x={560} y={y0.senate} h={QH} talk={false} />} />
    </St>;
  }),
  // 133  Then in 1919, Wilson has a stroke.  Flash; Wilson shocked, then slumps (fades to pale).
  sh(133, ({ dur, w }) => {
    const st = w("stroke");
    return <St dur={dur} n="parlour" g="dim" k={[K(0, 1.0, 960, 560), K(st, 1.12, 1100, 560, 6)]} over={<Flash at={st} />}>
      <VA c={WWI} x={1160} y={y0.parlour} k={SK * 1.04} flip e={[[0, 0], [st, 3]]} />
      {qp(540, y0.parlour, [[0, "speaking_facing_right"], [st + 4, "startled_recoil"]])}
    </St>;
  }, ROOM, [fx(133, 133, "stroke", 0, "sub_thump", 0.14)]),
  // 134  Marshall refuses to take over without a request in writing from Wilson's wife, his doctor, and Congress.
  // Marshall, arms folded-angry; the envelope, Edith Wilson, a doctor silhouette and the senators line up.
  sh(134, ({ dur, w }) => {
    const re = w("refuses"), wr = w("writing"), wi = w("wife"), dc = w("doctor"), co = w("congress");
    return <St dur={dur} n="senate" k={[K(0, 1.0, 960, 560), K(wr, 1.04, 1000, 540, 10, "inOut")]}>
      <VA c={MAR} x={560} y={y0.senate} k={SK} e={[[0, 0], [re, 2]]} gesture={8} />
      <Pr n="envelope" x={980} y={360} w={240} at={wr} pop />
      <VA c={EWI} x={1080} y={y0.senate} k={SK} flip e={0} at={wi} />
      <Swap t={dc} a={null} b={<Sil id="doc"><P c="vd_king" p={0} x={1380} y={y0.senate} k={SK} flip /></Sil>} />
      <Swap t={co} a={null} b={<Crowd y={y0.senate - 30} x0={1580} x1={1880} n={3} h={250} rows={1} seed={9} />} />
      {qp(200, y0.senate, [[0, "speaking_facing_right"]], { h: 340 })}
    </St>;
  }, ROOM, [fx(134, 134, "wife", 0, "pop", 0.08), fx(134, 134, "doctor", 0, "pop", 0.08), fx(134, 134, "congress", 0, "pop", 0.08)]),
  // 135  He did not want anyone to think he was longing for the job.  Marshall nervous (pose 6) beside the VP... the
  // president's empty chair; sweat.
  sh(135, ({ dur, w }) => {
    const lo = w("longing");
    return <St dur={dur} n="vproom" k={[K(0, 1.0, 960, 560), K(lo, 1.1, 1060, 540, 8)]}>
      <Pr n="senate_chair" x={1560} y={y0.vproom - 210} w={330} sfx={false} />
      <Swap t={lo} a={<VA c={MAR} x={1100} y={y0.vproom} k={SK} e={4} />} b={<VP c={MAR} p={6} x={1100} y={y0.vproom} k={SK} />} />
      {qp(480, y0.vproom, [[0, "speaking_facing_right"]])}
    </St>;
  }),
  // 136  He also told a joke about two brothers.  Marshall grinning, telling it (talking gesture pose 7).
  sh(136, ({ dur, w }) => {
    const jo = w("joke");
    return <St dur={dur} n="senate" g="warm" k={[K(0, 1.0, 960, 560), K(jo, 1.08, 1060, 540, 10, "inOut")]}>
      <Swap t={jo} a={<VA c={MAR} x={1160} y={y0.senate} k={SK} flip e={5} />} b={<VP c={MAR} p={7} x={1160} y={y0.senate} k={SK} flip />} />
      {qp(540, y0.senate, [[0, "speaking_facing_right"]])}
    </St>;
  }),
  // 137  One ran away to sea.  The sailing ship crosses the sea.
  sh(137, ({ dur, w }) => {
    const se = w("sea");
    return <St dur={dur} n="cuba" k={[K(0, 1.0, 960, 540), K(se, 1.04, 1000, 520, 30, "inOut")]}>
      <Roll at={0} vx={3}><Pr n="ship" x={1080} y={470} w={180} bob={3} sfx={false} /></Roll>
      {qp(1560, y0.cuba, [[0, "speaking_facing_right"]], { flip: true })}
    </St>;
  }, BIRDS, [[0, "whoosh", 0.08]]),
  // 138  The other was elected vice president.  Marshall plops into the VP chair... seated (pose 4) beside it, pleased.
  sh(138, ({ dur, w }) => {
    const el = w("elected");
    return <St dur={dur} n="vproom" k={[K(0, 1.0, 960, 560), K(el, 1.08, 1060, 560, 10, "inOut")]}>
      <Pr n="senate_chair" x={1520} y={y0.vproom - 210} w={330} sfx={false} />
      <VA c={MAR} x={1100} y={y0.vproom} k={SK} e={[[0, 0], [el, 5]]} gesture={10} />
      {qp(480, y0.vproom, [[0, "speaking_facing_right"]])}
    </St>;
  }),
  // 139  And nothing was ever heard of either of them again.  Punchline: Marshall pleased; Quill laughs (closing_hoo).
  sh(139, ({ dur, w }) => {
    const ag = w("again");
    return <St dur={dur} n="vproom" k={[K(0, 1.06, 1000, 560), K(ag, 1.14, 1000, 540, 6)]}>
      <Pr n="senate_chair" x={1520} y={y0.vproom - 210} w={330} sfx={false} />
      <VA c={MAR} x={1100} y={y0.vproom} k={SK} e={[[0, 5]]} />
      {qp(480, y0.vproom, [[0, "deadpan_wings_folded"], [ag + 4, "closing_hoo"]])}
    </St>;
  }),
  // 140-141  He died in Washington on June 1st, 1925. / Seventy-one.  Capitol; Marshall fades; Quill pleads.
  sh(140, ({ dur, w }) => {
    const di = w("died");
    return <St dur={dur} n="capitol" g="dim" k={[K(0, 1.0, 960, 560), K(di, 1.08, 1060, 560, 10, "inOut")]}>
      <Fade at={di + 6}><VA c={MAR} x={1160} y={y0.capitol} k={SK} flip e={[[0, 0], [di, 4]]} /></Fade>
      {qp(540, y0.capitol, [[0, "speaking_facing_right"], [di + 6, "pardon_plea"]])}
    </St>;
  }, BIRDS),

  /* ================= CALVIN COOLIDGE ================= */
  card(142, COO, "Calvin Coolidge", "cottage", y0.cottage, 0, "night"),
  // 143  at his dad's farmhouse in Vermont when Harding died.  Night farmhouse; Coolidge shocked on "died".
  sh(143, ({ dur, w }) => {
    const di = w("died");
    return <St dur={dur} n="cottage" g="night" k={[K(0, 1.0, 960, 560), K(di, 1.1, 1080, 540, 6)]}>
      <VA c={COO} x={1160} y={y0.cottage} k={SK} flip e={[[0, 0], [di, 3]]} />
      {qp(540, y0.cottage, [[0, "speaking_facing_right"], [di + 4, "startled_recoil"]])}
    </St>;
  }, NIGHT),
  // 144  So his father, a notary, swore him in as president.  Father with the notary book; Coolidge's oath.
  sh(144, ({ dur, w }) => {
    const no = w("notary"), sw = w("swore");
    return <St dur={dur} n="parlour" g="night" k={[K(0, 1.0, 960, 560), K(sw, 1.08, 1000, 560, 10, "inOut")]}>
      <Pr n="notary_book" x={760} y={600} w={200} at={no} pop />
      <VA c={CJC} x={700} y={y0.parlour} k={SK} e={0} />
      <VA c={COO} x={1180} y={y0.parlour} k={SK} flip e={[[0, 0], [sw, 5]]} gesture={14} />
      {qp(1560, y0.parlour, [[0, "speaking_facing_right"]], { flip: true })}
    </St>;
  }, NIGHT),
  // 145  The only light was a kerosene lamp.  Dark room, the lamp glowing; push in.
  sh(145, ({ dur, w }) => {
    const la = w("lamp");
    return <St dur={dur} n="parlour" g="night" k={[K(0, 1.0, 960, 560), K(la, 1.24, 960, 600, 14, "inOut")]}>
      <Pr n="lamp" x={960} y={640} w={200} at={0} pop />
      <VA c={COO} x={1340} y={y0.parlour} k={SK} flip e={0} />
      <VA c={CJC} x={580} y={y0.parlour} k={SK} e={0} />
    </St>;
  }, NIGHT),
  // 146  The whole town had about twenty-nine people.  A tiny crowd; Quill deadpan.
  sh(146, ({ dur, w }) => {
    const tw = w("twenty-nine");
    return <St dur={dur} n="road" g="warm" k={[K(0, 1.0, 960, 560), K(tw, 1.06, 1060, 560, 10, "inOut")]}>
      <Crowd y={y0.road - 60} x0={980} x1={1820} n={6} h={240} rows={2} seed={13} />
      {qp(520, y0.road, [[0, "speaking_facing_right"], [tw, "deadpan_wings_folded"]])}
    </St>;
  }, BIRDS),

  /* ================= CHARLES DAWES ================= */
  card(147, DAW, "Charles Dawes", "parlour", y0.parlour),
  // 148  Charles Dawes won the Nobel Peace Prize.  Holding the Nobel medal (pose 5), proud; Quill impressed.
  sh(148, ({ dur, w }) => {
    const no = w("nobel");
    return <St dur={dur} n="parlour" g="warm" k={[K(0, 1.0, 960, 560), K(no, 1.1, 1080, 540, 8)]}>
      <Swap t={no} a={<VA c={DAW} x={1160} y={y0.parlour} k={SK} flip e={0} />} b={<VP c={DAW} p={5} x={1160} y={y0.parlour} k={SK} flip stress />} />
      {qp(540, y0.parlour, [[0, "speaking_facing_right"], [no + 4, "closing_hoo"]])}
    </St>;
  }, ROOM, [fx(148, 148, "nobel", 0, "ding", 0.08)]),
  // 149  He also wrote a song in 1911.  Dawes at the piano (pose 6).
  sh(149, ({ dur, w }) => {
    const so = w("song");
    return <St dur={dur} n="parlour" k={[K(0, 1.0, 960, 560), K(so, 1.08, 1060, 560, 12, "inOut")]}>
      <VP c={DAW} p={6} x={1160} y={y0.parlour} k={SK} />
      {qp(500, y0.parlour, [[0, "speaking_facing_right"]])}
    </St>;
  }),
  // 150  Decades later, someone added lyrics, and it became "It's All in the Game."  The record player and the record.
  sh(150, ({ dur, w }) => {
    const ly = w("lyrics");
    return <St dur={dur} n="parlour" g="warm" k={[K(0, 1.0, 960, 560), K(ly, 1.08, 1060, 560, 10, "inOut")]}>
      <Pr n="record_box" x={1240} y={760} w={420} sfx={false} />
      <Pr n="vinyl" x={1240} y={520} w={260} at={ly} pop rot={0} />
      {qp(560, y0.parlour, [[0, "speaking_facing_right"]])}
    </St>;
  }),
  // 151  Dawes died in 1951.  Dawes fades by the piano.
  sh(151, ({ dur, w }) => {
    const di = w("died");
    return <St dur={dur} n="parlour" g="dim" k={[K(0, 1.04, 1000, 560), K(di, 1.1, 1060, 560, 8)]}>
      <Fade at={di + 4}><VP c={DAW} p={6} x={1160} y={y0.parlour} k={SK} /></Fade>
      {qp(500, y0.parlour, [[0, "speaking_facing_right"], [di + 6, "pardon_plea"]])}
    </St>;
  }),
  // 152  Seven years later, his song hit number one.  The No.1 1958 card drops; Dawes' ghost beams; Quill recoils.
  sh(152, ({ dur, w }) => {
    const nu = w("number");
    return <St dur={dur} n="title" k={[K(0, 1.0, 960, 560), K(nu, 1.1, 1060, 540, 6)]}>
      <Pr n="no1_1958" x={1360} y={400} w={420} at={nu - 4} drop />
      <GhostOf><VA c={DAW} x={980} y={TL} k={SK} e={[[0, 0], [nu + 6, 5]]} /></GhostOf>
      {qp(420, TL, [[0, "speaking_facing_right"], [nu + 6, "startled_recoil"]], { h: 400 })}
    </St>;
  }),

  /* ================= CHARLES CURTIS ================= */
  card(153, CUR, "Charles Curtis", "capitol", y0.capitol, 5),
  // 154  was proud of his Kaw heritage.  Proud with the ancestor portrait (pose 5).
  sh(154, ({ dur, w }) => {
    const pr = w("proud");
    return <St dur={dur} n="parlour" g="warm" k={[K(0, 1.0, 960, 560), K(pr, 1.1, 1080, 540, 10, "inOut")]}>
      <Swap t={pr} a={<VA c={CUR} x={1160} y={y0.parlour} k={SK} flip e={5} />} b={<VP c={CUR} p={5} x={1160} y={y0.parlour} k={SK} flip />} />
      {qp(540, y0.parlour, [[0, "speaking_facing_right"]])}
    </St>;
  }),
  // 155  His great-great-grandfather was a Kaw chief who helped Lewis and Clark.  Sepia: the portrait close; the
  // explorers' boat on the river.
  sh(155, ({ dur, w }) => {
    const le = w("lewis");
    return <St dur={dur} n="cuba" g="sepia" k={[K(0, 1.0, 960, 540), K(le, 1.06, 1000, 540, 16, "inOut")]}>
      <Swap t={le} a={null} b={<Roll at={le} vx={3}><Pr n="ship" x={1060} y={470} w={170} bob={3} sfx={false} /></Roll>} />
      <VP c={CUR} p={5} x={1260} y={y0.cuba} k={SK} flip />
      {qp(1540, y0.cuba, [[0, "speaking_facing_right"]], { flip: true, h: 380 })}
    </St>;
  }, BIRDS),
  // 156  He liked to call himself "one-eighth Kaw Indian and one hundred percent Republican."  Curtis says it, grinning.
  sh(156, ({ dur, w }) => {
    const on = w("one-eighth");
    return <St dur={dur} n="capitol" k={[K(0, 1.0, 960, 560), K(on, 1.12, 1100, 520, 10, "inOut")]}>
      <Swap t={on} a={<VA c={CUR} x={1160} y={y0.capitol} k={SK} flip e={0} />} b={<VA c={CUR} x={1160} y={y0.capitol} k={SK} flip e={5} talk={[on, dur]} gesture={12} />} />
      <Swap t={on} a={<Q pose="speaking_facing_right" x={560} y={y0.capitol} h={QH} />} b={<Q pose="deadpan_wings_folded" x={560} y={y0.capitol} h={QH} talk={false} />} />
    </St>;
  }, BIRDS),
  // 157  After he lost in 1932, he quietly practiced law in Washington.  Working at his desk (pose 6) with the law book.
  sh(157, ({ dur, w }) => {
    const la = w("law");
    return <St dur={dur} n="parlour" k={[K(0, 1.0, 960, 560), K(la, 1.08, 1060, 560, 12, "inOut")]}>
      <VP c={CUR} p={6} x={1160} y={y0.parlour} k={SK} />
      <Pr n="lawbook" x={1600} y={520} w={220} at={la} pop />
      {qp(500, y0.parlour, [[0, "speaking_facing_right"]])}
    </St>;
  }),
  // 158-159  on February 8th, 1936, a heart attack killed him there. / He was seventy-six.  Flash; fades at the desk.
  sh(158, ({ dur, w }) => {
    const he = w("heart");
    return <St dur={dur} n="parlour" g="dim" k={[K(0, 1.04, 1000, 560), K(he, 1.12, 1100, 560, 6)]} over={<Flash at={he} />}>
      <Fade at={he + 4}><VP c={CUR} p={6} x={1160} y={y0.parlour} k={SK} /></Fade>
      {qp(500, y0.parlour, [[0, "speaking_facing_right"], [he + 6, "pardon_plea"]])}
    </St>;
  }, ROOM, [fx(158, 158, "heart", 0, "sub_thump", 0.14)]),

  /* ================= JOHN NANCE GARNER ================= */
  card(160, GAN, "John Nance Garner", "parlour", y0.parlour),
  // 161  John Nance Garner was born on November 22nd, 1868.  Garner pleased.
  sh(161, ({ dur, w }) => {
    const bo = w("born");
    return <St dur={dur} n="parlour" g="warm" k={[K(0, 1.0, 960, 560), K(bo, 1.08, 1060, 560, 12, "inOut")]}>
      <VA c={GAN} x={1160} y={y0.parlour} k={SK} flip e={[[0, 0], [bo, 5]]} />
      {qp(540, y0.parlour, [[0, "speaking_facing_right"]])}
    </St>;
  }),
  // 162  ...the morning of his ninety-fifth birthday, the phone rang.  Birthday cake (pose 6), then the phone pops.
  sh(162, ({ dur, w }) => {
    const bi = w("birthday"), ph = w("phone");
    return <St dur={dur} n="parlour" g="warm" k={[K(0, 1.0, 960, 560), K(ph, 1.08, 1100, 560, 8)]}>
      <VP c={GAN} p={6} x={1100} y={y0.parlour} k={SK} at={0} />
      <Pr n="phone" x={1620} y={640} w={220} at={ph} pop bob={0} />
      {qp(480, y0.parlour, [[0, "speaking_facing_right"], [bi, "closing_hoo"], [ph, "nervous_side_glance"]])}
    </St>;
  }, ROOM, [fx(162, 162, "rang", 0, "telegraph", 0.1)]),
  // 163  It was President Kennedy, calling from Texas to wish him a happy birthday.  Garner on the telephone (pose 5),
  // pleased; Kennedy on the other side.
  sh(163, ({ dur, w }) => {
    const ke = w("kennedy");
    return <St dur={dur} n="parlour" g="warm" k={[K(0, 1.0, 960, 560), K(ke, 1.06, 960, 560, 12, "inOut")]}>
      <VP c={GAN} p={5} x={700} y={y0.parlour} k={SK} />
      <VA c={JFK} x={1300} y={y0.parlour} k={SK} flip e={5} at={ke} talk={[ke, dur]} />
      <Pr n="receiver" x={1180} y={y0.parlour - 500} w={90} at={ke} sfx={false} />
      {qp(1540, y0.parlour, [[0, "speaking_facing_right"]], { flip: true, h: 380 })}
    </St>;
  }),
  // 164  A few hours later, Kennedy was shot in Dallas.  Blast; Kennedy shocked; dark.
  sh(164, ({ dur, w }) => {
    const sh2 = w("shot");
    return <St dur={dur} n="road" g="dark" k={[K(0, 1.0, 960, 560), K(sh2, 1.1, 1060, 560, 4)]}>
      <VA c={JFK} x={1160} y={y0.road} k={SK} flip e={[[0, 0], [sh2 + 2, 3]]} />
      <Blast x={1560} y={480} at={sh2} />
      <GunSmoke x={1560} y={480} at={sh2} />
      {qp(540, y0.road, [[0, "speaking_facing_right"], [sh2 + 4, "startled_recoil"]])}
    </St>;
  }, NIGHT, [fx(164, 164, "shot", 0, "pistol", 0.18)]),
  // 165  Garner died in 1967, fifteen days short of ninety-nine.  Garner fades; Quill pleads.
  sh(165, ({ dur, w }) => {
    const di = w("died");
    return <St dur={dur} n="parlour" g="dim" k={[K(0, 1.0, 960, 560), K(di, 1.08, 1060, 560, 10, "inOut")]}>
      <Fade at={di + 4}><VA c={GAN} x={1160} y={y0.parlour} k={SK} flip e={4} /></Fade>
      {qp(540, y0.parlour, [[0, "speaking_facing_right"], [di + 6, "pardon_plea"]])}
    </St>;
  }),

  /* ================= HENRY WALLACE ================= */
  card(166, WAL, "Henry Wallace", "senate", y0.senate),
  // 167  Henry Wallace got dropped from the ticket in 1944.  Holding his farm report (pose 5); shocked on "dropped".
  sh(167, ({ dur, w }) => {
    const dr = w("dropped");
    return <St dur={dur} n="senate" k={[K(0, 1.0, 960, 560), K(dr, 1.1, 1080, 540, 6)]}>
      <Swap t={dr} a={<VP c={WAL} p={5} x={1160} y={y0.senate} k={SK} flip />} b={<VA c={WAL} x={1160} y={y0.senate} k={SK} flip e={3} sweat={dr + 4} />} />
      {qp(540, y0.senate, [[0, "speaking_facing_right"], [dr + 4, "nervous_side_glance"]])}
    </St>;
  }),
  // 168  He died of ALS in 1965.  Calm seated (pose 6), fades.
  sh(168, ({ dur, w }) => {
    const di = w("died");
    return <St dur={dur} n="parlour" g="dim" k={[K(0, 1.0, 960, 560), K(di, 1.08, 1060, 580, 10, "inOut")]}>
      <Fade at={di + 10}><VP c={WAL} p={6} x={1160} y={y0.parlour} k={SK} flip /></Fade>
      {qp(540, y0.parlour, [[0, "speaking_facing_right"], [di + 10, "pardon_plea"]])}
    </St>;
  }),

  /* ================= HARRY TRUMAN ================= */
  card(169, TRU, "Harry Truman", "vproom", y0.vproom),
  // 170-171  His replacement was Harry Truman. / VP for just eighty-two days.  Truman beside the VP chair; the clock spins.
  sh(170, ({ dur, w }) => {
    const ei = w("eighty-two", 171);
    return <St dur={dur} n="vproom" k={[K(0, 1.0, 960, 560), K(ei, 1.08, 1100, 540, 10, "inOut")]}>
      <Pr n="senate_chair" x={1560} y={y0.vproom - 210} w={330} sfx={false} />
      <VA c={TRU} x={1120} y={y0.vproom} k={SK} e={[[0, 5], [ei, 0]]} />
      <ClockBack x={1560} y={300} r={90} at={ei} hours={-6} frames={30} />
      {qp(500, y0.vproom, [[0, "speaking_facing_right"]])}
    </St>;
  }),
  // 172  he gets called to the White House, and Eleanor Roosevelt tells him the president is dead.  Eleanor and Truman
  // face each other; Truman shocked on "dead".
  sh(172, ({ dur, w }) => {
    const el = w("eleanor"), de = w("dead");
    return <St dur={dur} n="parlour" g="dim" k={[K(0, 1.0, 960, 560), K(de, 1.1, 1100, 540, 6)]}>
      <VA c={ELE} x={760} y={y0.parlour} k={SK} e={[[0, 4]]} at={el} />
      <VA c={TRU} x={1220} y={y0.parlour} k={SK} flip e={[[0, 0], [de, 3]]} />
      {qp(1560, y0.parlour, [[0, "speaking_facing_right"], [de + 4, "pardon_plea"]], { flip: true, h: 380 })}
    </St>;
  }),
  // 173  Truman asks if there's anything he can do for her.  Truman, worried, gestures toward her.
  sh(173, ({ dur, w }) => {
    const an = w("anything");
    return <St dur={dur} n="parlour" g="dim" k={[K(0, 1.06, 1060, 560), K(an, 1.12, 1100, 540, 10, "inOut")]}>
      <VA c={ELE} x={760} y={y0.parlour} k={SK} e={4} />
      <VA c={TRU} x={1220} y={y0.parlour} k={SK} flip e={[[0, 4]]} gesture={12} />
      {qp(1560, y0.parlour, [[0, "speaking_facing_right"]], { flip: true, h: 380 })}
    </St>;
  }),
  // 174-175  And she says, "Is there anything we can do for you? / You are the one in trouble now."  Eleanor speaks;
  // close on Truman going pale on "trouble".
  sh(174, ({ dur, w }) => {
    const is = w("is", 174), tr = w("trouble", 175);
    return <St dur={dur} n="parlour" g="dim" k={[K(0, 1.06, 960, 560), K(tr, 1.2, 1200, 500, 8)]}>
      <VA c={ELE} x={760} y={y0.parlour} k={SK} e={[[0, 4]]} talk={[is, dur]} gesture={8} />
      <VA c={TRU} x={1220} y={y0.parlour} k={SK} flip e={[[0, 4], [tr + 4, 3]]} sweat={tr + 8} />
      {qp(1560, y0.parlour, [[0, "speaking_facing_right"], [is, "nervous_side_glance"]], { flip: true, h: 380, talk: undefined })}
    </St>;
  }),
  // 176-177  Truman died on December 26th, 1972. / Remember that date.  Truman fades; Quill to camera on "remember".
  sh(176, ({ dur, w }) => {
    const di = w("died"), re = w("remember", 177);
    return <St dur={dur} n="vproom" g="dim" k={[K(0, 1.0, 960, 560), K(re, 1.12, 700, 600, 8)]}>
      <Fade at={di + 6}><VA c={TRU} x={1200} y={y0.vproom} k={SK} flip e={4} /></Fade>
      {qp(620, y0.vproom, [[0, "pardon_plea"], [re, "speaking_facing_right"]], { h: 470 })}
    </St>;
  }),

  /* ================= ALBEN BARKLEY ================= */
  card(178, BAR, "Alben Barkley", "senate", y0.senate, 5),
  // 179-180  Alben Barkley loved giving speeches. / Like, really loved it.  Orating at the lectern (pose 5); Quill deadpan.
  sh(179, ({ dur, w }) => {
    const sp = w("speeches"), re = w("really", 180);
    return <St dur={dur} n="senate" k={[K(0, 1.0, 960, 560), K(sp, 1.08, 1060, 540, 8), K(re, 1.16, 1120, 520, 8)]}>
      <Crowd y={y0.senate - 40} x0={1480} x1={1880} n={4} h={240} rows={2} seed={14} />
      <Swap t={sp} a={<VA c={BAR} x={1080} y={y0.senate} k={SK} e={5} />} b={<VP c={BAR} p={5} x={1080} y={y0.senate} k={SK} stress />} />
      {qp(500, y0.senate, [[0, "speaking_facing_right"], [re, "deadpan_wings_folded"]])}
    </St>;
  }),
  // 181  After serving as Truman's vice president, he went right back to the Senate.  Barkley walks in to the chamber.
  sh(181, ({ dur, w }) => {
    const ba = w("back");
    return <St dur={dur} n="senate" k={[K(0, 1.0, 960, 560), K(ba, 1.06, 1000, 560, 12, "inOut")]}>
      <VA c={BAR} x={1160} y={y0.senate} k={SK} flip e={[[0, 0], [ba, 5]]} gesture={10} />
      {qp(520, y0.senate, [[0, "speaking_facing_right"]])}
    </St>;
  }),
  // 182-183  April 30th, 1956. / He's seventy-eight, giving the keynote at a mock convention...  Lectern, students.
  sh(182, ({ dur, w }) => {
    const ke = w("keynote", 183);
    return <St dur={dur} n="senate" g="warm" k={[K(0, 1.0, 960, 560), K(ke, 1.06, 960, 560, 14, "inOut")]}>
      <Crowd y={y0.senate - 30} x0={260} x1={760} n={4} h={240} rows={2} seed={15} />
      <VP c={BAR} p={5} x={1200} y={y0.senate} k={SK} flip />
      {qp(1540, y0.senate, [[0, "speaking_facing_right"]], { flip: true, h: 380 })}
    </St>;
  }, [["crowd", 0.05]]),
  // 184  "I would rather be a servant in the House of the Lord than sit in the seat of the mighty."  Barkley speaks it.
  sh(184, ({ dur, w }) => {
    const wo = w("would");
    return <St dur={dur} n="senate" g="warm" k={[K(0, 1.06, 1100, 540), K(wo, 1.16, 1160, 500, 20, "inOut")]}>
      <Crowd y={y0.senate - 30} x0={260} x1={760} n={4} h={240} rows={2} seed={15} />
      <VA c={BAR} x={1200} y={y0.senate} k={SK} flip e={5} talk={[wo, dur]} gesture={12} />
      {qp(1540, y0.senate, [[0, "deadpan_wings_folded"]], { flip: true, h: 380, talk: false })}
    </St>;
  }, [["crowd", 0.05]]),
  // 185-186  Then he collapsed. / And died.  Slumped beside the lectern (pose 6); flash; fades on "died".
  sh(185, ({ dur, w }) => {
    const co = w("collapsed"), di = w("died", 186);
    return <St dur={dur} n="senate" g="dim" k={[K(0, 1.06, 1100, 560), K(co, 1.14, 1160, 600, 4)]} over={<Flash at={co} />}>
      <Fade at={di + 2}><VP c={BAR} p={6} x={1200} y={y0.senate} k={SK} flip /></Fade>
      {qp(1540, y0.senate, [[0, "startled_recoil"], [di, "pardon_plea"]], { flip: true, h: 380 })}
    </St>;
  }, ROOM, [fx(185, 185, "collapsed", 0, "thud", 0.14)]),
  // 187  He went out doing exactly what he loved.  The empty lectern; Quill speaks softly.
  sh(187, ({ dur }) => (
    <St dur={dur} n="senate" g="warm" k={[K(0, 1.06, 1100, 560), K(4, 1.12, 1140, 560, 40, "inOut")]}>
      <Pr n="lectern" x={1200} y={y0.senate - 180} w={260} sfx={false} />
      {qp(640, y0.senate, [[0, "pardon_plea"]])}
    </St>
  )),

  /* ================= RICHARD NIXON ================= */
  card(188, NIX, "Richard Nixon", "vproom", y0.vproom),
  // 189  VP for eight years before he was president.  Nixon pleased beside the chair.
  sh(189, ({ dur, w }) => {
    const ei = w("eight");
    return <St dur={dur} n="vproom" k={[K(0, 1.0, 960, 560), K(ei, 1.08, 1060, 560, 10, "inOut")]}>
      <Pr n="senate_chair" x={1560} y={y0.vproom - 210} w={330} sfx={false} />
      <VA c={NIX} x={1120} y={y0.vproom} k={SK} e={[[0, 0], [ei, 5]]} gesture={10} />
      {qp(500, y0.vproom, [[0, "speaking_facing_right"]])}
    </St>;
  }),
  // 190-192  His death is in the presidents video. / But he shows up again in a minute. / At a funeral.  Quill to
  // camera; Nixon behind; the wreath pops on "funeral".
  sh(190, ({ dur, w }) => {
    const ag = w("again", 191), fu = w("funeral", 192);
    return <St dur={dur} n="title" k={[K(0, 1.0, 960, 560), K(fu, 1.08, 1060, 540, 8)]}>
      <VA c={NIX} x={1340} y={TL} k={SK} flip e={[[0, 0], [ag, 4]]} />
      <Pr n="wreath" x={1660} y={420} w={280} at={fu} pop />
      {qp(680, TL, [[0, "speaking_facing_right"], [ag + 4, "nervous_side_glance"]], { h: 460 })}
    </St>;
  }),

  /* ================= LYNDON B. JOHNSON ================= */
  card(193, LBJ, "Lyndon B. Johnson", "vproom", y0.vproom),
  // 194  Lyndon Johnson took the oath on Air Force One.  LBJ raises his hand, grim; dim cabin light.
  sh(194, ({ dur, w }) => {
    const oa = w("oath");
    return <St dur={dur} n="vproom" g="dark" k={[K(0, 1.0, 960, 560), K(oa, 1.1, 1060, 540, 10, "inOut")]}>
      <VA c={LBJ} x={1160} y={y0.vproom} k={SK * 1.06} flip e={[[0, 4]]} gesture={16} />
      {qp(540, y0.vproom, [[0, "speaking_facing_right"]])}
    </St>;
  }, ROOM),
  // 195  He died of a heart attack on January 22nd, 1973.  Flash; fades.
  sh(195, ({ dur, w }) => {
    const he = w("heart");
    return <St dur={dur} n="parlour" g="dim" k={[K(0, 1.04, 1000, 560), K(he, 1.12, 1100, 560, 6)]} over={<Flash at={he} />}>
      <Fade at={he + 4}><VA c={LBJ} x={1160} y={y0.parlour} k={SK * 1.06} flip e={[[0, 0], [he - 2, 3]]} /></Fade>
      {qp(540, y0.parlour, [[0, "speaking_facing_right"], [he + 6, "pardon_plea"]])}
    </St>;
  }, ROOM, [fx(195, 195, "heart", 0, "sub_thump", 0.14)]),
  // 196  One day before the Paris Peace Accords that ended the Vietnam War.  The signed accord (envelope seal) pops
  // beside LBJ's ghost; Quill sad.
  sh(196, ({ dur, w }) => {
    const pe = w("peace");
    return <St dur={dur} n="title" k={[K(0, 1.0, 960, 560), K(pe, 1.08, 1060, 540, 10, "inOut")]}>
      <GhostOf><VA c={LBJ} x={1000} y={TL} k={SK * 1.06} e={4} /></GhostOf>
      <Pr n="envelope" x={1460} y={460} w={300} at={pe} pop />
      {qp(440, TL, [[0, "pardon_plea"]], { h: 400 })}
    </St>;
  }),

  /* ================= HUBERT HUMPHREY ================= */
  card(197, HUM, "Hubert Humphrey", "capitol", y0.capitol),
  // 198  had bladder cancer that he kept quiet for years.  Humphrey smiling outside, sweat drop of the secret.
  sh(198, ({ dur, w }) => {
    const qu = w("quiet");
    return <St dur={dur} n="capitol" k={[K(0, 1.0, 960, 560), K(qu, 1.1, 1080, 540, 10, "inOut")]}>
      <VA c={HUM} x={1160} y={y0.capitol} k={SK} flip e={[[0, 5], [qu, 4]]} sweat={qu + 4} />
      {qp(540, y0.capitol, [[0, "speaking_facing_right"], [qu + 4, "nervous_side_glance"]])}
    </St>;
  }, BIRDS),
  // 199  By the summer of 1977, it was terminal.  Tired, seated (pose 6); Quill pleads.
  sh(199, ({ dur, w }) => {
    const te = w("terminal");
    return <St dur={dur} n="parlour" g="dim" k={[K(0, 1.0, 960, 560), K(te, 1.1, 1080, 580, 10, "inOut")]}>
      <VP c={HUM} p={6} x={1160} y={y0.parlour} k={SK} flip />
      {qp(540, y0.parlour, [[0, "speaking_facing_right"], [te + 4, "pardon_plea"]])}
    </St>;
  }),
  // 200  So in his last weeks, he picked up the phone and called his old rival, Richard Nixon.  Humphrey on the phone
  // (pose 5); Nixon answers on the right, surprised.
  sh(200, ({ dur, w }) => {
    const ph = w("phone"), ni = w("nixon");
    return <St dur={dur} n="parlour" k={[K(0, 1.0, 960, 560), K(ni, 1.06, 1000, 560, 10, "inOut")]}>
      <VP c={HUM} p={5} x={700} y={y0.parlour} k={SK} at={ph} />
      <Swap t={ph} a={<VA c={HUM} x={700} y={y0.parlour} k={SK} e={0} />} b={null} />
      <VA c={NIX} x={1300} y={y0.parlour} k={SK} flip e={[[0, 0], [ni + 4, 3]]} at={ni} />
      {qp(1540, y0.parlour, [[0, "speaking_facing_right"]], { flip: true, h: 380 })}
    </St>;
  }, ROOM, [fx(200, 200, "phone", 0, "telegraph", 0.08)]),
  // 201  Humphrey invited him to his funeral.  The sealed invitation pops; Nixon shocked; Quill startled.
  sh(201, ({ dur, w }) => {
    const fu = w("funeral");
    return <St dur={dur} n="parlour" k={[K(0, 1.04, 1100, 560), K(fu, 1.12, 1200, 540, 6)]}>
      <Pr n="envelope" x={1000} y={420} w={240} at={fu - 6} pop />
      <VA c={NIX} x={1300} y={y0.parlour} k={SK} flip e={[[0, 3], [fu + 4, 3]]} sweat={fu + 6} />
      {qp(560, y0.parlour, [[0, "speaking_facing_right"], [fu + 4, "startled_recoil"]])}
    </St>;
  }),
  // 202-203  He died on January 13th, 1978. / He lay in state in the Capitol Rotunda.  Flag-draped casket behind the rope.
  sh(202, ({ dur, w }) => {
    const la = w("lay", 203);
    return <St dur={dur} n="capitol" g="dim" k={[K(0, 1.0, 960, 560), K(la, 1.08, 1000, 580, 14, "inOut")]}>
      <Pr n="flag_casket" x={1060} y={860} w={560} at={la} pop={false} />
      <Swap t={la} a={<Fade at={6}><VP c={HUM} p={6} x={1060} y={y0.capitol} k={SK} flip /></Fade>} b={<Pr n="rope" x={1060} y={930} w={760} sfx={false} />} />
      {qp(440, y0.capitol, [[0, "pardon_plea"]])}
    </St>;
  }, BIRDS),
  // 204  And when the funeral came, Nixon walked in, and people gasped.  Mourners turn; Nixon walks in; all shocked.
  sh(204, ({ dur, w }) => {
    const wa = w("walked"), ga = w("gasped");
    return <St dur={dur} n="capitol" g="dim" k={[K(0, 1.0, 960, 560), K(ga, 1.08, 1100, 560, 6)]}>
      <Pr n="flag_casket" x={560} y={860} w={460} sfx={false} />
      <Crowd y={y0.capitol - 40} x0={860} x1={1360} n={4} h={240} rows={2} seed={16} hop={6} at={ga} />
      <VA c={NIX} x={1580} y={y0.capitol} k={SK} flip e={[[0, 0], [ga + 8, 4]]} at={wa} sweat={ga + 10} />
    </St>;
  }, [["crowd", 0.05]], [fx(204, 204, "walked", 0, "whoosh", 0.08), fx(204, 204, "gasped", 0, "boing", 0.06)]),
  // 205  It was his first return to Washington since he resigned.  The RESIGNATION letter; Nixon worried.
  sh(205, ({ dur, w }) => {
    const re = w("resigned");
    return <St dur={dur} n="capitol" g="dim" k={[K(0, 1.04, 1100, 560), K(re, 1.12, 1100, 540, 8)]}>
      <Pr n="resignation" x={760} y={440} w={300} at={re} pop />
      <VA c={NIX} x={1240} y={y0.capitol} k={SK} flip e={4} />
      {qp(1540, y0.capitol, [[0, "speaking_facing_right"]], { flip: true, h: 380 })}
    </St>;
  }, BIRDS),
  // 206  At the service, Vice President Walter Mondale said Humphrey "taught us all how to hope..."  Mondale at the
  // lectern speaks the eulogy; the casket beside.
  sh(206, ({ dur, w }) => {
    const ta = w("taught");
    return <St dur={dur} n="capitol" g="dim" k={[K(0, 1.0, 960, 560), K(ta, 1.12, 1100, 520, 14, "inOut")]}>
      <Pr n="flag_casket" x={560} y={860} w={460} sfx={false} />
      <Pr n="lectern" x={1300} y={y0.capitol - 170} w={240} sfx={false} />
      <VA c={MON} x={1160} y={y0.capitol} k={SK} e={[[0, 4]]} talk={[ta, dur]} gesture={8} />
      {qp(1540, y0.capitol, [[0, "speaking_facing_right"], [ta, "pardon_plea"]], { flip: true, h: 380, talk: undefined })}
    </St>;
  }, BIRDS),

  /* ================= SPIRO AGNEW ================= */
  card(207, AGN, "Spiro Agnew", "vproom", y0.vproom),
  // 208  resigned in 1973 and pleaded no contest to tax evasion.  Resignation letter + law book; Agnew sweating.
  sh(208, ({ dur, w }) => {
    const re = w("resigned"), ta = w("tax");
    return <St dur={dur} n="senate" g="dim" k={[K(0, 1.0, 960, 560), K(ta, 1.1, 1080, 540, 8)]}>
      <Pr n="resignation" x={1580} y={420} w={280} at={re} pop />
      <Pr n="lawbook" x={1600} y={720} w={220} at={ta} pop />
      <VA c={AGN} x={1140} y={y0.senate} k={SK} flip e={[[0, 0], [re, 4], [ta, 3]]} sweat={ta + 4} />
      {qp(540, y0.senate, [[0, "speaking_facing_right"], [ta + 4, "nervous_side_glance"]])}
    </St>;
  }),
  // 209  His exit is what put the 25th Amendment to its first test.  The 25th Amendment scroll pops.
  sh(209, ({ dur, w }) => {
    const am = w("25th");
    return <St dur={dur} n="senate" k={[K(0, 1.0, 960, 560), K(am, 1.08, 1060, 520, 8)]}>
      <Pr n="amend25" x={1260} y={440} w={420} at={am} pop />
      <VA c={AGN} x={1700} y={y0.senate} k={SK} flip e={4} />
      {qp(520, y0.senate, [[0, "speaking_facing_right"]])}
    </St>;
  }),
  // 210  He died in 1996 of leukemia nobody had diagnosed.  Fades; question marks on "nobody".
  sh(210, ({ dur, w }) => {
    const di = w("died"), no = w("nobody");
    return <St dur={dur} n="parlour" g="dim" k={[K(0, 1.0, 960, 560), K(no, 1.1, 1080, 540, 8)]}>
      <Fade at={di + 6}><VA c={AGN} x={1160} y={y0.parlour} k={SK} flip e={4} /></Fade>
      <QMarks x={1160} y={320} at={no} />
      {qp(540, y0.parlour, [[0, "speaking_facing_right"], [no + 4, "nervous_side_glance"]])}
    </St>;
  }, ROOM, [fx(210, 210, "nobody", 0, "boing", 0.06)]),

  /* ================= GERALD FORD ================= */
  card(211, FOR, "Gerald Ford", "vproom", y0.vproom),
  // 212-213  So remember the twist? / The empty VP office?  Quill nervous; the empty chair.
  sh(212, ({ dur, w }) => {
    const em = w("empty", 213);
    return <St dur={dur} n="vproom" g="dim" k={[K(0, 1.0, 960, 560), K(em, 1.12, 1200, 520, 10, "inOut")]}>
      <Pr n="senate_chair" x={1260} y={y0.vproom - 220} w={380} sfx={false} />
      {qp(560, y0.vproom, [[0, "nervous_side_glance"], [em, "speaking_facing_right"]])}
    </St>;
  }),
  // 214  By 1967, the 25th Amendment fixed it.  The sealed 25th Amendment roll drops on the chair; Quill cheers.
  sh(214, ({ dur, w }) => {
    const fi = w("fixed");
    return <St dur={dur} n="vproom" k={[K(0, 1.0, 960, 560), K(fi, 1.08, 1100, 520, 6)]}>
      <Pr n="senate_chair" x={1260} y={y0.vproom - 220} w={380} sfx={false} />
      <Pr n="amend_roll" x={1260} y={360} w={420} at={w("25th") - 4} drop />
      {qp(560, y0.vproom, [[0, "speaking_facing_right"], [fi + 4, "closing_hoo"]])}
    </St>;
  }),
  // 215  Now a president can just nominate a new one.  Nixon points to the chair (gesture).
  sh(215, ({ dur, w }) => {
    const no = w("nominate");
    return <St dur={dur} n="vproom" k={[K(0, 1.0, 960, 560), K(no, 1.06, 1000, 560, 10, "inOut")]}>
      <Pr n="senate_chair" x={1460} y={y0.vproom - 210} w={340} sfx={false} />
      <VA c={NIX} x={1000} y={y0.vproom} k={SK} e={[[0, 0], [no, 5]]} gesture={16} />
      {qp(440, y0.vproom, [[0, "speaking_facing_right"]], { h: 400 })}
    </St>;
  }),
  // 216  And the first guy picked that way was Gerald Ford.  Ford steps up to the chair, pleased.
  sh(216, ({ dur, w }) => {
    const fo = w("ford");
    return <St dur={dur} n="vproom" k={[K(0, 1.0, 960, 560), K(fo, 1.1, 1240, 540, 6)]}>
      <Pr n="senate_chair" x={1600} y={y0.vproom - 210} w={330} sfx={false} />
      <VA c={NIX} x={720} y={y0.vproom} k={SK} e={5} />
      <VA c={FOR} x={1200} y={y0.vproom} k={SK} flip e={5} at={fo} />
      {qp(260, y0.vproom, [[0, "speaking_facing_right"]], { h: 360 })}
    </St>;
  }, ROOM, [fx(216, 216, "ford", 0, "pop", 0.1)]),
  // 217  He's the only person to be VP and president without being elected to either.  Empty ballot box... Ford with
  // question marks; Quill startled.
  sh(217, ({ dur, w }) => {
    const wi = w("without");
    return <St dur={dur} n="title" k={[K(0, 1.0, 960, 560), K(wi, 1.1, 1100, 540, 8)]}>
      <VA c={FOR} x={1160} y={TL} k={SK} flip e={[[0, 5], [wi + 4, 3]]} />
      <QMarks x={1160} y={300} at={wi + 4} />
      {qp(560, TL, [[0, "speaking_facing_right"], [wi + 4, "startled_recoil"]])}
    </St>;
  }, ROOM, [fx(217, 217, "without", 4, "boing", 0.06)]),
  // 218-219  He died at ninety-three. / On December 26th, 2006.  Ford fades.
  sh(218, ({ dur, w }) => {
    const di = w("died");
    return <St dur={dur} n="vproom" g="dim" k={[K(0, 1.0, 960, 560), K(di, 1.08, 1060, 560, 10, "inOut")]}>
      <Fade at={di + 6}><VA c={FOR} x={1160} y={y0.vproom} k={SK} flip e={4} /></Fade>
      {qp(540, y0.vproom, [[0, "speaking_facing_right"], [di + 6, "pardon_plea"]])}
    </St>;
  }),
  // 220  The same date as Truman.  Truman's and Ford's ghosts side by side; Quill startled.
  sh(220, ({ dur, w }) => {
    const tr = w("truman");
    return <St dur={dur} n="title" k={[K(0, 1.0, 960, 560), K(tr, 1.06, 960, 560, 8)]}>
      <GhostOf><VA c={FOR} x={1260} y={TL} k={SK} flip e={0} /></GhostOf>
      <Swap t={tr} a={null} b={<GhostOf at={tr}><VA c={TRU} x={760} y={TL} k={SK} e={3} /></GhostOf>} />
      {qp(1540, TL, [[0, "speaking_facing_right"], [tr + 4, "startled_recoil"]], { flip: true, h: 380 })}
    </St>;
  }, ROOM, [fx(220, 220, "truman", 0, "pop", 0.1)]),

  /* ================= NELSON ROCKEFELLER ================= */
  card(221, ROC, "Nelson Rockefeller", "vproom", y0.vproom),
  // 222  Ford picked Nelson Rockefeller as his vice president.  Ford and Rockefeller (folder, pose 5).
  sh(222, ({ dur, w }) => {
    const ro = w("rockefeller");
    return <St dur={dur} n="vproom" k={[K(0, 1.0, 960, 560), K(ro, 1.06, 1000, 560, 10, "inOut")]}>
      <VA c={FOR} x={760} y={y0.vproom} k={SK} e={[[0, 0], [ro, 5]]} gesture={10} />
      <Swap t={ro} a={<VA c={ROC} x={1180} y={y0.vproom} k={SK} flip e={0} />} b={<VP c={ROC} p={5} x={1180} y={y0.vproom} k={SK} flip />} />
      {qp(1560, y0.vproom, [[0, "speaking_facing_right"]], { flip: true })}
    </St>;
  }),
  // 223-224  The second VP ever chosen under the 25th Amendment. / So two in a row nobody voted for.  The amendment
  // scroll; Quill deadpan on "nobody".
  sh(223, ({ dur, w }) => {
    const am = w("25th", 223), no = w("nobody", 224);
    return <St dur={dur} n="vproom" k={[K(0, 1.0, 960, 560), K(no, 1.1, 1060, 560, 8)]}>
      <Pr n="amend25" x={1560} y={400} w={360} at={am} pop />
      <VA c={FOR} x={760} y={y0.vproom} k={SK} e={5} />
      <VA c={ROC} x={1140} y={y0.vproom} k={SK} flip e={5} />
      <QMarks x={950} y={300} at={no} />
      {qp(300, y0.vproom, [[0, "speaking_facing_right"], [no, "deadpan_wings_folded"]], { h: 360 })}
    </St>;
  }, ROOM, [fx(223, 224, "nobody", 0, "boing", 0.06)]),
  // 225-226  On the night of January 26th, 1979, Rockefeller had a heart attack at his townhouse... / He was seventy.
  sh(225, ({ dur, w }) => {
    const he = w("heart", 225);
    return <St dur={dur} n="parlour" g="night" k={[K(0, 1.0, 960, 560), K(he, 1.1, 1080, 560, 6)]} over={<Flash at={he} />}>
      <Fade at={he + 4}><VP c={ROC} p={6} x={1160} y={y0.parlour} k={SK} flip /></Fade>
      {qp(540, y0.parlour, [[0, "speaking_facing_right"], [he + 6, "pardon_plea"]])}
    </St>;
  }, NIGHT, [fx(225, 225, "heart", 0, "sub_thump", 0.14)]),
  // 227  The family's spokesman first said he died at his desk, with only a bodyguard nearby.  Spokesman silhouette at
  // a lectern; the desk story (Rockefeller seated, a bodyguard silhouette).
  sh(227, ({ dur, w }) => {
    const de = w("desk"), bo = w("bodyguard");
    return <St dur={dur} n="parlour" g="night" k={[K(0, 1.0, 960, 560), K(de, 1.06, 1060, 560, 10, "inOut")]}>
      <Sil id="spokes"><P c="vd_king" p={0} x={420} y={y0.parlour} k={SK} /></Sil>
      <Pr n="lectern" x={520} y={y0.parlour - 170} w={220} sfx={false} />
      <g opacity={0.9}><VP c={ROC} p={6} x={1160} y={y0.parlour} k={SK} flip at={de} /></g>
      <Swap t={bo} a={null} b={<Sil id="guard"><P c="vd_hwilson" p={1} x={1560} y={y0.parlour} k={SK} flip /></Sil>} />
    </St>;
  }, NIGHT),
  // 228  That turned out to be wrong.  Quill deadpan; the scene crosses out (dim).
  sh(228, ({ dur, w }) => {
    const wr = w("wrong");
    return <St dur={dur} n="parlour" g="dark" k={[K(0, 1.06, 960, 580), K(wr, 1.14, 860, 600, 6)]}>
      {qp(860, y0.parlour, [[0, "speaking_facing_right"], [wr, "deadpan_wings_folded"]], { h: 480 })}
    </St>;
  }, NIGHT),
  // 229  His aide, Megan Marshack, was with him.  Marshack silhouette appears beside Rockefeller.
  sh(229, ({ dur, w }) => {
    const me = w("megan");
    return <St dur={dur} n="parlour" g="night" k={[K(0, 1.0, 960, 560), K(me, 1.08, 1060, 560, 8)]}>
      <VP c={ROC} p={6} x={1000} y={y0.parlour} k={SK} />
      <Swap t={me} a={null} b={<VA c={MEG} x={1420} y={y0.parlour} k={SK * 0.95} flip e={4} />} />
      {qp(420, y0.parlour, [[0, "nervous_side_glance"]], { h: 380 })}
    </St>;
  }, NIGHT, [fx(229, 229, "megan", 0, "pop", 0.08)]),
  // 230  And the emergency call wasn't made until about an hour after the heart attack.  The phone; the clock runs an hour.
  sh(230, ({ dur, w }) => {
    const ca = w("call"), ho = w("hour");
    return <St dur={dur} n="parlour" g="night" k={[K(0, 1.0, 960, 560), K(ho, 1.1, 1100, 500, 10, "inOut")]}>
      <Pr n="phone" x={760} y={620} w={240} at={ca} pop />
      <ClockBack x={1240} y={420} r={140} at={ho} hours={-1} frames={30} />
      {qp(1540, y0.parlour, [[0, "speaking_facing_right"], [ho + 4, "nervous_side_glance"]], { flip: true, h: 380 })}
    </St>;
  }, NIGHT),
  // 231-232  No autopsy was done. / The family said nothing more.  Quill, deadpan, slow push into close-up.
  sh(231, ({ dur, w }) => {
    const no = w("nothing", 232);
    return <St dur={dur} n="parlour" g="dark" k={[K(0, 1.04, 900, 580), K(no, 1.2, 860, 620, 20, "inOut")]}>
      {qp(860, y0.parlour, [[0, "nervous_side_glance"], [no, "deadpan_wings_folded"]], { h: 480 })}
    </St>;
  }, NIGHT),

  /* ================= WALTER MONDALE ================= */
  card(233, MON, "Walter Mondale", "parlour", y0.parlour),
  // 234  died at home in Minneapolis in 2021, at ninety-three.  Mondale seated (pose 4), fades.
  sh(234, ({ dur, w }) => {
    const di = w("died");
    return <St dur={dur} n="parlour" g="dim" k={[K(0, 1.0, 960, 560), K(di, 1.08, 1060, 580, 10, "inOut")]}>
      <Fade at={di + 8}><VP c={MON} p={4} x={1160} y={y0.parlour} k={SK} flip /></Fade>
      {qp(540, y0.parlour, [[0, "speaking_facing_right"], [di + 8, "pardon_plea"]])}
    </St>;
  }),
  // 235  His staff got a final email he'd written in advance.  At the laptop, warm smile (pose 5).
  sh(235, ({ dur, w }) => {
    const em = w("email");
    return <St dur={dur} n="parlour" g="warm" k={[K(0, 1.0, 960, 560), K(em, 1.1, 1080, 560, 10, "inOut")]}>
      <GhostOf><VP c={MON} p={5} x={1160} y={y0.parlour} k={SK} /></GhostOf>
      {qp(500, y0.parlour, [[0, "speaking_facing_right"]])}
    </St>;
  }),
  // 236  It started, "Well my time has come."  Holding the final email (pose 6); push in.
  sh(236, ({ dur, w }) => {
    const ti = w("time");
    return <St dur={dur} n="parlour" g="warm" k={[K(0, 1.06, 1060, 540), K(ti, 1.18, 1120, 500, 14, "inOut")]}>
      <GhostOf><VP c={MON} p={6} x={1160} y={y0.parlour} k={SK} flip /></GhostOf>
      {qp(560, y0.parlour, [[0, "pardon_plea"]])}
    </St>;
  }),

  /* ================= GEORGE H. W. BUSH ================= */
  card(237, BUS, "George H. W. Bush", "capitol", y0.capitol),
  // 238-239  died in 2018, at ninety-four. / And his service dog, Sully, lay down next to his casket.  The flag casket;
  // Sully walks in and lies down on "lay"; Quill sad.
  sh(238, ({ dur, w }) => {
    const su = w("sully", 239), la = w("lay", 239);
    return <St dur={dur} n="capitol" g="dim" k={[K(0, 1.0, 960, 560), K(su, 1.08, 1000, 640, 12, "inOut")]}>
      <Pr n="flag_casket" x={900} y={860} w={560} sfx={false} />
      <Swap t={la} a={<Swap t={su} a={null} b={<Pr n="sully_stand" x={1360} y={900} w={300} at={su} pop />} />} b={<Pr n="sully_lie" x={1300} y={930} w={300} sfx={false} />} />
      {qp(400, y0.capitol, [[0, "speaking_facing_right"], [su + 4, "pardon_plea"]])}
    </St>;
  }, BIRDS),

  /* ================= QUAYLE / GORE ================= */
  card(240, QUA, "Dan Quayle", "title", TL, 5),
  // 242  Still with us.  The ALIVE tag pops; Quayle waves (pose 5).
  sh(242, ({ dur, w }) => {
    const st = w("still");
    return <St dur={dur} n="title" k={[K(0, 1.0, 960, 560), K(st, 1.06, 1000, 560, 8)]}>
      <Pr n="alive" x={1500} y={400} w={360} at={st} pop />
      <VP c={QUA} p={5} x={1100} y={TL} k={SK} flip />
      {qp(520, TL, [[0, "speaking_facing_right"]])}
    </St>;
  }, ROOM, [fx(242, 242, "still", 0, "ding", 0.08)]),
  card(243, GOR, "Al Gore", "title", TL, 5),
  // 245  Also still with us.  ALIVE tag; Gore waves.
  sh(245, ({ dur, w }) => {
    const st = w("still");
    return <St dur={dur} n="title" k={[K(0, 1.0, 960, 560), K(st, 1.06, 1000, 560, 8)]}>
      <Pr n="alive" x={1500} y={400} w={360} at={st} pop />
      <VP c={GOR} p={5} x={1100} y={TL} k={SK} flip />
      {qp(520, TL, [[0, "speaking_facing_right"]])}
    </St>;
  }, ROOM, [fx(245, 245, "still", 0, "ding", 0.08)]),
  // 246  And like Charles Dawes, he has a Nobel Peace Prize.  Gore with his Nobel medal (pose 6); Dawes' ghost with his.
  sh(246, ({ dur, w }) => {
    const da = w("dawes"), no = w("nobel");
    return <St dur={dur} n="title" k={[K(0, 1.0, 960, 560), K(no, 1.06, 960, 560, 10, "inOut")]}>
      <Swap t={da} a={null} b={<GhostOf at={da}><VP c={DAW} p={5} x={700} y={TL} k={SK} /></GhostOf>} />
      <Swap t={no} a={<VA c={GOR} x={1220} y={TL} k={SK} flip e={0} />} b={<VP c={GOR} p={6} x={1220} y={TL} k={SK} flip stress />} />
      {qp(1560, TL, [[0, "speaking_facing_right"]], { flip: true, h: 380 })}
    </St>;
  }, ROOM, [fx(246, 246, "nobel", 0, "ding", 0.08)]),

  /* ================= DICK CHENEY ================= */
  card(247, CHE, "Dick Cheney", "vproom", y0.vproom),
  // 248  survived five heart attacks and got a heart transplant.  Holding the heart card (pose 5); Quill startled.
  sh(248, ({ dur, w }) => {
    const fi = w("five"), tr = w("transplant");
    return <St dur={dur} n="vproom" k={[K(0, 1.0, 960, 560), K(tr, 1.1, 1080, 540, 8)]}>
      <Swap t={tr} a={<VA c={CHE} x={1160} y={y0.vproom} k={SK} flip e={[[0, 0], [fi, 4]]} sweat={fi + 4} />} b={<VP c={CHE} p={5} x={1160} y={y0.vproom} k={SK} flip stress />} />
      {qp(540, y0.vproom, [[0, "speaking_facing_right"], [tr + 4, "startled_recoil"]])}
    </St>;
  }),
  // 249  He even had the wireless on his defibrillator turned off, in case terrorists tried to hack it.  The defib +
  // laptop; Cheney deadpan; question marks on "hack".
  sh(249, ({ dur, w }) => {
    const de = w("defibrillator"), ha = w("hack");
    return <St dur={dur} n="vproom" k={[K(0, 1.0, 960, 560), K(de, 1.08, 1100, 520, 10, "inOut")]}>
      <Pr n="defib" x={1560} y={460} w={300} at={de} pop />
      <Pr n="laptop" x={1580} y={780} w={300} at={ha - 6} pop />
      <VA c={CHE} x={1100} y={y0.vproom} k={SK} flip e={[[0, 0], [ha, 2]]} />
      {qp(480, y0.vproom, [[0, "speaking_facing_right"], [ha + 4, "nervous_side_glance"]])}
    </St>;
  }),
  // 250  He died on November 3rd, 2025, at eighty-four...  Quiet seated (pose 6), fades.
  sh(250, ({ dur, w }) => {
    const di = w("died");
    return <St dur={dur} n="vproom" g="dim" k={[K(0, 1.0, 960, 560), K(di, 1.08, 1060, 580, 10, "inOut")]}>
      <Fade at={di + 8}><VP c={CHE} p={6} x={1160} y={y0.vproom} k={SK} flip /></Fade>
      {qp(540, y0.vproom, [[0, "speaking_facing_right"], [di + 8, "pardon_plea"]])}
    </St>;
  }),
  // 251-252  And at his funeral, at Washington National Cathedral, every living former vice president showed up. /
  // All in one room.  The living former VPs line up beside the casket; pull out on "room".
  sh(251, ({ dur, w }) => {
    const ev = w("every", 251), ro = w("room", 252);
    const row = [QUA, GOR, BID, PEN, HRS];
    return <St dur={dur} n="capitol" g="dim" k={[K(0, 1.06, 700, 600), K(ev, 1.0, 960, 560, 14, "inOut"), K(ro, 0.94, 960, 540, 12, "inOut")]}>
      <Pr n="flag_casket" x={420} y={880} w={460} sfx={false} />
      {row.map((c, j) => <VA key={c} c={c} x={820 + j * 230} y={y0.capitol} k={SK * 0.9} flip e={c === BID ? 4 : 0} at={ev + j * 3} />)}
    </St>;
  }, BIRDS),

  /* ================= BIDEN / PENCE / HARRIS / VANCE ================= */
  card(253, BID, "Joe Biden", "title", TL, 5),
  // 255-257  VP for eight years. / Then president. / Alive.  Biden by the VP chair, then the big chair, ALIVE tag.
  sh(255, ({ dur, w }) => {
    const pr = w("president", 256), al = w("alive", 257);
    return <St dur={dur} n="vproom" k={[K(0, 1.0, 960, 560), K(pr, 1.06, 1000, 560, 10, "inOut")]}>
      <Pr n="senate_chair" x={1560} y={y0.vproom - 210} w={330} sfx={false} />
      <VA c={BID} x={1120} y={y0.vproom} k={SK} e={[[0, 0], [pr, 5]]} gesture={10} />
      <Pr n="alive" x={700} y={360} w={360} at={al} pop />
      {qp(400, y0.vproom, [[0, "speaking_facing_right"]], { h: 380 })}
    </St>;
  }, ROOM, [fx(255, 257, "alive", 0, "ding", 0.08)]),
  card(258, PEN, "Mike Pence", "title", TL, 5),
  // 260  Alive.
  sh(260, ({ dur }) => (
    <St dur={dur} n="title" k={[K(0, 1.0, 960, 560), K(3, 1.06, 1000, 560, 10)]}>
      <Pr n="alive" x={1500} y={400} w={360} at={0} pop />
      <VP c={PEN} p={5} x={1100} y={TL} k={SK} flip />
      {qp(520, TL, [[0, "speaking_facing_right"]])}
    </St>
  ), ROOM, [[0, "ding", 0.08]]),
  card(261, HRS, "Kamala Harris", "title", TL, 5),
  // 263  Alive.
  sh(263, ({ dur }) => (
    <St dur={dur} n="title" k={[K(0, 1.0, 960, 560), K(3, 1.06, 1000, 560, 10)]}>
      <Pr n="alive" x={1500} y={400} w={360} at={0} pop />
      <VP c={HRS} p={5} x={1100} y={TL} k={SK} flip />
      {qp(520, TL, [[0, "speaking_facing_right"]])}
    </St>
  ), ROOM, [[0, "ding", 0.08]]),
  card(264, VAN, "JD Vance", "senate", y0.senate, 5),
  // 266  The current vice president.  Vance at the VP chair, waving (pose 5).
  sh(266, ({ dur, w }) => {
    const cu = w("current");
    return <St dur={dur} n="senate" k={[K(0, 1.0, 960, 560), K(cu, 1.08, 1060, 540, 10, "inOut")]}>
      <Pr n="senate_chair" x={1560} y={y0.senate - 200} w={320} sfx={false} />
      <VP c={VAN} p={5} x={1120} y={y0.senate} k={SK} />
      {qp(500, y0.senate, [[0, "speaking_facing_right"]])}
    </St>;
  }),

  /* ================= SCOREBOARD + ENDING ================= */
  // 267  Which brings the list to fifty.  Eight period silhouettes beside Quill.
  sh(267, ({ dur, w }) => {
    const fi = w("fifty");
    return <St dur={dur} n="title" k={[K(0, 1.0, 960, 560), K(fi, 1.04, 960, 560, 20, "inOut")]}>
      <Crowd y={TL - 50} x0={1000} x1={1760} n={8} h={250} rows={2} />
      {qp(520, TL, [[0, "speaking_facing_right"]])}
    </St>;
  }),
  // 268  So here's the scoreboard.  Quill with his slate beside the board (7).
  sh(268, ({ dur, w }) => {
    const sc = w("scoreboard");
    return <St dur={dur} n="vproom" k={[K(0, 1.0, 960, 560), K(sc, 1.06, 1060, 560, 10, "inOut")]}>
      <Board x={1400} y={600} w={640} from={7} />
      {qp(640, y0.vproom, [[0, "speaking_facing_right"], [sc, "scoreboard_facing_left"]], { flip: true })}
    </St>;
  }),
  // 269  Seven vice presidents died in office.  Push in on the 7 tile.
  sh(269, ({ dur, w }) => {
    const se = w("seven");
    return <St dur={dur} n="vproom" k={[K(0, 1.06, 1100, 560), K(se, 1.24, 1400, 760, 8)]}>
      <Board x={1400} y={600} w={640} from={7} />
      {qp(640, y0.vproom, [[0, "scoreboard_facing_left"]], { flip: true })}
    </St>;
  }),
  // 270  One in his lodgings, one on the way to work, one after taking the oath in Cuba, one inside the Capitol, one at
  // home, one with his heart giving out, and one six days before an election.  The seven ghosts pop in one by one.
  sh(270, ({ dur, w }) => {
    const beats: [string, string][] = [[CLN, "lodgings"], [GER, "way"], [KNG, "cuba"], [HWL, "capitol"], [HEN, "home"], [HOB, "heart"], [SHR, "election"]];
    return <St dur={dur} n="title" k={[K(0, 1.0, 960, 560), K(w("election"), 0.98, 960, 560, 20, "inOut")]}>
      {beats.map(([c, word], j) => {
        const a = w(word);
        return <Swap key={c} t={a} a={null} b={<GhostOf at={a}><VA c={c} x={240 + j * 240} y={TL - 20} k={SK * 0.72} e={5} /></GhostOf>} />;
      })}
    </St>;
  }, ROOM, [fx(270, 270, "lodgings", 0, "pop", 0.08), fx(270, 270, "way", 0, "pop", 0.08), fx(270, 270, "cuba", 0, "pop", 0.08), fx(270, 270, "capitol", 0, "pop", 0.08),
    fx(270, 270, "home", 0, "pop", 0.08), fx(270, 270, "heart", 0, "pop", 0.08), fx(270, 270, "election", 0, "pop", 0.08)]),
  // 271  So if you guessed seven, nice work.  Quill celebrates with his slate.
  sh(271, ({ dur, w }) => {
    const ni = w("nice");
    return <St dur={dur} n="title" k={[K(0, 1.0, 960, 560), K(ni, 1.08, 960, 560, 8)]}>
      {qp(960, TL, [[0, "speaking_facing_right"], [ni, "scoreboard_celebration"]], { h: 520 })}
    </St>;
  }, ROOM, [fx(271, 271, "nice", 0, "cheer", 0.08)]),
  // 272  And since James Sherman in 1912... nobody.  Sherman's ghost alone; push in on "nobody".
  sh(272, ({ dur, w }) => {
    const no = w("nobody");
    return <St dur={dur} n="vproom" g="dim" k={[K(0, 1.0, 960, 560), K(no, 1.12, 1400, 600, 10, "inOut")]}>
      <Board x={1400} y={600} w={640} from={7} />
      <GhostOf><VA c={SHR} x={760} y={y0.vproom} k={SK} e={0} /></GhostOf>
      {qp(300, y0.vproom, [[0, "speaking_facing_right"]], { h: 380 })}
    </St>;
  }),
  // 273  The counter has been stuck at seven for over a hundred years.  The board, the clock spinning a century.
  sh(273, ({ dur, w }) => {
    const st = w("stuck");
    return <St dur={dur} n="vproom" k={[K(0, 1.04, 1200, 560), K(st, 1.1, 1300, 560, 10, "inOut")]}>
      <Board x={1400} y={600} w={640} from={7} />
      <ClockBack x={760} y={340} r={120} at={st} hours={-100} frames={50} />
      {qp(500, y0.vproom, [[0, "speaking_facing_right"]], { h: 380 })}
    </St>;
  }),
  // 274  And thanks to the 25th Amendment, if it ever moves again, the chair won't sit empty.  The amendment, and the
  // VP chair; Quill pleased.
  sh(274, ({ dur, w }) => {
    const am = w("25th"), ch = w("chair");
    return <St dur={dur} n="vproom" k={[K(0, 1.0, 960, 560), K(ch, 1.1, 1200, 520, 10, "inOut")]}>
      <Pr n="amend25" x={640} y={420} w={380} at={am} pop />
      <Pr n="senate_chair" x={1260} y={y0.vproom - 220} w={380} at={ch - 4} pop />
      {qp(1540, y0.vproom, [[0, "speaking_facing_right"], [ch + 6, "closing_hoo"]], { flip: true, h: 400 })}
    </St>;
  }),
  // 275  Seven died in office.  Board (7), Quill holds his slate.
  sh(275, ({ dur }) => (
    <St dur={dur} n="teal" k={[K(0, 1.0, 960, 560), K(4, 1.06, 1060, 560, 20, "inOut")]}>
      <Board x={1360} y={600} w={600} from={7} />
      {qp(620, TL, [[0, "scoreboard_facing_left"]], { flip: true })}
    </St>
  )),
  // 276  One died on his divorce day.  Burr with the divorce decree.
  sh(276, ({ dur, w }) => {
    const di = w("divorce");
    return <St dur={dur} n="teal" k={[K(0, 1.0, 960, 560), K(di, 1.08, 1060, 540, 8)]}>
      <Pr n="divorce" x={1560} y={440} w={300} at={di} pop />
      <GhostOf><VA c={BUR} x={1120} y={TL} k={SK} flip e={3} /></GhostOf>
      {qp(520, TL, [[0, "speaking_facing_right"]])}
    </St>;
  }),
  // 277  One left behind a couch.  Hamlin's couch.
  sh(277, ({ dur, w }) => {
    const co = w("couch");
    return <St dur={dur} n="teal" k={[K(0, 1.0, 960, 560), K(co, 1.08, 1100, 600, 8)]}>
      <Pr n="couch" x={1220} y={780} w={560} at={co - 4} pop />
      <GhostOf><VA c={HAM} x={1600} y={TL} k={SK} flip e={5} /></GhostOf>
      {qp(520, TL, [[0, "deadpan_wings_folded"]])}
    </St>;
  }),
  // 278  And one got votes after he was already gone.  The ballot with ticks; Sherman's ghost.
  sh(278, ({ dur, w }) => {
    const vo = w("votes");
    return <St dur={dur} n="teal" k={[K(0, 1.0, 960, 560), K(vo, 1.06, 1000, 540, 8)]}>
      <Pr n="ballot_1912" x={900} y={500} w={520} sfx={false} />
      <Tick x={760} y={570} s={0.7} at={vo} />
      <Tick x={760} y={650} s={0.7} at={vo + 6} />
      <GhostOf><VA c={SHR} x={1440} y={TL} k={SK} flip e={5} /></GhostOf>
      {qp(340, TL, [[0, "speaking_facing_right"]], { h: 380 })}
    </St>;
  }, ROOM, [fx(278, 278, "votes", 0, "scribble", 0.1)]),
  // 279  Next time, we're doing the vice presidents who almost became president.  Quill on the teal ending plate.
  sh(279, ({ dur, w }) => {
    const al = w("almost");
    return <St dur={dur} n="teal" k={[K(0, 1.0, 960, 560), K(al, 1.06, 960, 560, 12, "inOut")]}>
      {qp(960, TL, [[0, "speaking_facing_right"]], { h: 520 })}
    </St>;
  }),
  // 280  And one of them tied for the job.  Quill side-glance; question marks.
  sh(280, ({ dur, w }) => {
    const ti = w("tied");
    return <St dur={dur} n="teal" k={[K(0, 1.04, 960, 560), K(ti, 1.12, 960, 580, 8)]}>
      {qp(960, TL, [[0, "speaking_facing_right"], [ti, "nervous_side_glance"]], { h: 520 })}
      <QMarks x={1300} y={360} at={ti + 4} />
    </St>;
  }, ROOM, [fx(280, 280, "tied", 4, "boing", 0.06)]),
  // 281-282  I'm Quill. / See you next time.  Happy Quill (closing_hoo) on the teal plate.
  sh(281, ({ dur, w }) => {
    const se = w("see", 282);
    return <St dur={dur} n="teal" k={[K(0, 1.0, 960, 560), K(se, 1.08, 960, 580, 10, "inOut")]}>
      {qp(960, TL, [[0, "speaking_facing_right"], [se, "closing_hoo"]], { h: 540 })}
    </St>;
  }),
];
void Riches; void Hearts;

export const DREST = D;
export const VPD_REST_DURATION = epDuration(DREST);
export const VPDeathsRest: React.FC<{ noAudio?: boolean }> = ({ noAudio }) => <Episode data={DREST} shots={SHOTS_REST} noAudio={noAudio} />;
export const SHOTS = SHOTS_REST;

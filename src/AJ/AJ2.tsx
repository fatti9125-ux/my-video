import React from "react";
import { useCurrentFrame } from "remotion";
import { Episode, epDuration, makeAlign, Over, type Shot, Steps, Svg, Swap } from "../Thanksgiving3/Episode";
import { Cap, QMarks, Quill, Speed, Stamp } from "../Thanksgiving3/Kit";
import { Bars, Splat, Sweat, USMap } from "../VP/VKit";
import { CamK, type CK } from "../WHD/WKit";
import { Tag2 } from "../WHD/WH1Parts";
import { Fall } from "../WHD/WH2Parts";
import { AJPlate } from "./AJKit";
import { Blast, BulletBoard, Grade, GunSmoke, NameCardL, XRay, YearFlip } from "./AJ1bParts";
import { A, BigT, CardN, Crowd, Drop, FloridaFill, fc, Hop, hs, Ink, MapArrow, MapLabel, MapZoom, P, Pop, Prop, SmokeLine, sp, Teal, Volley, W, wv } from "./AJ2Parts";
import DATA from "./ep/aj2.json";

/**
 * "Andrew Jackson, but Only the Unhinged Parts", Part 2 (master VO 2:48.0-5:37.6): Number 3 The Hotel Brawl (lines 0-12),
 * Number 4 The Battle After the War (13-33), Number 5 Florida, Without Permission (34-48), Number 6 The Corrupt Bargain
 * (49-60). Every beat lands on a word (`wd`), camera keyframes (CamK) per shot, captions / tags outside the camera and
 * never over a face, Quill talks only in his studio. The BULLET COUNT board goes 1 -> 2 at the hotel.
 */
const D = DATA as unknown as Parameters<typeof makeAlign>[0];
const { ln, wd } = makeAlign(D);
const K = (at: number, z: number, x = 960, y = 540, f = 8, ease?: "out" | "inOut"): CK => ({ at, z, x, y, f, ease });
const sx = (i: number, w: string, d = 0, base = i) => Math.round((wd(i, w) - ln(base)) * 30) + d;

const JD = "aj2_duel", JG = "aj2_general", JP = "aj2_president", TB = "aj2_tbenton", JB = "aj2_jbenton", JQ = "aj2_jqadams", CLY = "aj2_clay",
  OFF = "aj2_officer", CAL = "aj2_calhoun", YTH = "aj2_youth";
const ROOM: [string, number][] = [["room", 0.07]];
const BIRDS: [string, number][] = [["birds", 0.1]];
const WAR: [string, number][] = [["wind", 0.07], ["crowd", 0.03]];
const STUDIO: [string, number][] = [["room", 0.07]];
/** Jackson (duel/brawl sheet) pose 6 aims his own pistol: muzzle in sprite units. */
const J6_MUZ: [number, number] = [906, 428];
/** Jesse Benton pose 6 aims a pistol: muzzle in sprite units. */
const JB6_MUZ: [number, number] = [938, 448];

/** Quill in his studio (beak talking on the VO), with the bullet board on the right. */
const Studio: React.FC<{ dur: number; pose?: string; board?: [number, number?, number?]; keys?: CK[]; quillX?: number }> = ({ dur, pose = "speaking_facing_right", board, keys, quillX = 620 }) => (
  <CamK dur={dur} keys={keys ?? [K(0, 1.0, 960, 560), K(4, 1.12, quillX + 80, 620, Math.max(10, dur - 6), "inOut")]}>
    <Svg bg={<AJPlate n="studio" />}>
      {board && <BulletBoard x={1360} y={1010} w={760} n={board[0]} from={board[1]} flipAt={board[2]} />}
      <Quill pose={pose} x={quillX} y={1010} h={470} talk />
    </Svg>
  </CamK>
);

/** Heart pops (friendship). */
const Hearts: React.FC<{ x: number; y: number; at: number }> = ({ x, y, at }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  return (<g>{[[-90, 0, 1], [0, -70, 1.3], [95, -10, 0.9]].map(([dx, dy, s], i) => {
    const t = f - at - i * 4;
    if (t < 0) return null;
    const k = Math.min(1, t / 6) * s, yy = y + dy - t * 1.2;
    return <path key={i} transform={`translate(${x + dx} ${yy}) scale(${k})`} d="M 0 30 C -60 -10 -40 -60 0 -30 C 40 -60 60 -10 0 30 Z" fill="#e0394a" stroke="#1d1712" strokeWidth={6} />;
  })}</g>);
};
/** Simple flag on a pole: `kind` spain (red-yellow-red) or us (stripes + blue canton); waves. */
const Flag: React.FC<{ x: number; y: number; s?: number; kind: "spain" | "us" | "uk" }> = ({ x, y, s = 1, kind }) => {
  const f = useCurrentFrame();
  const w = 150 * s, h = 96 * s, wv = Math.sin(f / 5) * 6 * s;
  const clip = `M 0 0 Q ${w / 2} ${wv} ${w} 0 L ${w} ${h} Q ${w / 2} ${h + wv} 0 ${h} Z`;
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x={-5 * s} y={-10 * s} width={9 * s} height={300 * s} fill="#6b4a2c" stroke="#1d1712" strokeWidth={3} />
      <g transform={`translate(${4 * s} ${-6 * s})`}>
        <defs><clipPath id={`flag-${kind}-${x}`}><path d={clip} /></clipPath></defs>
        <g clipPath={`url(#flag-${kind}-${x})`}>
          {kind === "spain" && <><rect width={w} height={h} fill="#c8102e" /><rect y={h * 0.25} width={w} height={h * 0.5} fill="#f1bf00" /></>}
          {kind === "us" && <>{Array.from({ length: 7 }, (_, i) => <rect key={i} y={(i * 2 * h) / 13} width={w} height={h / 13} fill="#b22234" />)}<rect y={h / 13} width={w} height={h / 13} fill="#fff" opacity={0} /><rect width={w * 0.42} height={h * 0.54} fill="#3c3b6e" /></>}
          {kind === "uk" && <><rect width={w} height={h} fill="#012169" /><path d={`M 0 0 L ${w} ${h} M ${w} 0 L 0 ${h}`} stroke="#fff" strokeWidth={h * 0.18} /><path d={`M ${w / 2} 0 V ${h} M 0 ${h / 2} H ${w}`} stroke="#fff" strokeWidth={h * 0.3} /><path d={`M ${w / 2} 0 V ${h} M 0 ${h / 2} H ${w}`} stroke="#c8102e" strokeWidth={h * 0.16} /></>}
        </g>
        <path d={clip} fill="none" stroke="#1d1712" strokeWidth={4} />
      </g>
    </g>
  );
};
/** Confetti burst falling (celebration). */
const Confetti: React.FC<{ at: number; n?: number }> = ({ at, n = 60 }) => {
  const f = useCurrentFrame();
  const t = f - at;
  if (t < 0) return null;
  const C = ["#e0394a", "#f2c94c", "#3d7fb3", "#fff", "#4caf50"];
  return <g>{Array.from({ length: n }, (_, i) => {
    const x = (i * 157) % 1920 + Math.sin((t + i * 7) / 9) * 30, y = -40 + ((t * (6 + (i % 5)) + i * 41) % 1180);
    return <rect key={i} x={x} y={y} width={18} height={10} fill={C[i % 5]} transform={`rotate(${(t * 9 + i * 40) % 360} ${x + 9} ${y + 5})`} stroke="#1d1712" strokeWidth={2} />;
  })}</g>;
};

// hotel staging: Jackson left (faces right), the Bentons right (flipped, face left)
const HK = 0.62, HY = 1000;
const JX = 560, TX = 1260, BX = 1560;

export const SHOTS_2: Shot[] = [
  // 0 Number 3: The Hotel Brawl. Nashville, 1813.  Chapter card over the dim hotel lobby; card off on "Nashville" -> caption.
  { a: ln(0), el: (t, dur) => {
    const na = t(wd(0, "nashville"));
    return (<>
      <CamK dur={dur} keys={[K(0, 1.0), K(2, 1.12, 960, 560, 60, "inOut"), K(na, 1.2, 960, 600, 30, "inOut")]}>
        <Svg bg={<AJPlate n="hotel" />}>
          <Grade color="#d88a2a" o={0.1} />
        </Svg>
      </CamK>
      <Steps s={[[0, <CardN n={3} title="The Hotel Brawl" />], [na, <Cap text="Nashville, 1813" />]]} />
    </>);
  }, amb: ROOM, sfx: [[0, "whoosh", 0.12], [2, "sub_thump", 0.22]] },

  // 1 This time, it's a feud with two brothers,  Jackson glares across the lobby (angry on "feud") at the two brothers.
  { a: ln(1), el: (t, dur) => {
    const fe = t(wd(1, "feud")), br = t(wd(1, "brothers"));
    const jf = fc(JD, JX, HY, HK);
    return (
      <CamK dur={dur} keys={[K(0, 1.6, jf[0] + 80, jf[1] + 60), K(fe, 1.9, jf[0] + 40, jf[1] + 30, 6), K(br, 1.05, 1050, 600, 10, "inOut")]}>
        <Svg bg={<AJPlate n="hotel" />}>
          <A c={JD} x={JX} y={HY} k={HK} e={[[0, 0], [fe, 2]]} vein={fe + 2} />
          <A c={TB} x={TX} y={HY} k={HK} flip e={[[0, 0], [br + 4, 2]]} />
          <A c={JB} x={BX} y={HY + 10} k={HK} flip e={[[0, 0], [br + 6, 2]]} />
        </Svg>
      </CamK>
    );
  }, amb: ROOM, sfx: [[sx(1, "feud"), "sub_thump", 0.16]] },

  // 2 Thomas Hart Benton and Jesse Benton.  Camera on each brother as he is named; name tag above his head.
  { a: ln(2), el: (t, dur) => {
    const je = t(wd(2, "jesse"));
    const tf = fc(TB, TX, HY, HK, true), bf = fc(JB, BX, HY + 10, HK, true);
    return (<>
      <Steps s={[
        [0, <CamK dur={dur} keys={[K(0, 1.75, tf[0] - 170, tf[1] + 70), K(4, 1.8, tf[0] - 160, tf[1] + 60, 40, "inOut")]}>
          <Svg bg={<AJPlate n="hotel" />}>
            <A c={TB} x={TX} y={HY} k={HK} flip e={2} />
            <A c={JB} x={BX} y={HY + 10} k={HK} flip e={2} />
          </Svg>
        </CamK>],
        // hard cut to a solo Jesse close-up framed so he sits right of centre: the left name card never covers a face
        [je, <CamK dur={dur} keys={[K(0, 1.75, bf[0] - 300, bf[1] + 70), K(4, 1.8, bf[0] - 290, bf[1] + 60, 30, "inOut")]}>
          <Svg bg={<AJPlate n="hotel" />}>
            <A c={JB} x={BX} y={HY + 10} k={HK} flip e={[[0, 2], [4, 5]]} />
          </Svg>
        </CamK>],
      ]} />
      <Steps s={[[0, <NameCardL name="Thomas Hart Benton" sub="the older brother" />], [je, <NameCardL name="Jesse Benton" sub="the younger brother" />]]} />
    </>);
  }, amb: ROOM, sfx: [[0, "pop", 0.1], [sx(2, "jesse"), "pop", 0.1]] },

  // 3 The two sides run into each other at a Nashville hotel,  Jackson walks in from the left, the brothers from the
  // stairs side; they stop face to face on "hotel".
  { a: ln(3), el: (t, dur) => {
    const ru = t(wd(3, "run")), ho = t(wd(3, "hotel"));
    const v = wv(JD, HK);
    const jx0 = JX - v * ho;
    return (
      <CamK dur={dur} keys={[K(0, 1.0, 960, 560), K(ho, 1.25, 1000, 620, 8)]}>
        <Svg bg={<AJPlate n="hotel" />}>
          <Swap t={ho} a={<W c={JD} x={jx0} y={HY} k={HK} walk={1} />} b={<A c={JD} x={JX} y={HY} k={HK} e={2} />} />
          {/* the brothers' side pose has both legs drawn as one shape (no rig), so they walk in their rigged 3/4 pose 0,
              each at his own stride speed (no foot sliding) */}
          <Swap t={ho} a={<W c={TB} pose={0} x={TX + wv(TB, HK, 0) * ho} y={HY} k={HK} flip walk={-1} />} b={<A c={TB} x={TX} y={HY} k={HK} flip e={2} />} />
          <Swap t={ho} a={<W c={JB} pose={0} x={BX + wv(JB, HK, 0) * ho} y={HY + 10} k={HK} flip walk={-1} />} b={<A c={JB} x={BX} y={HY + 10} k={HK} flip e={3} />} />
          <QMarks x={1060} y={330} at={ho + 2} />
        </Svg>
      </CamK>
    );
  }, amb: ROOM, sfx: [[sx(3, "run"), "whoosh", 0.1], [sx(3, "hotel"), "boing", 0.12]] },

  // 4 and that's when everyone starts shooting.  Everyone draws: Jackson aims (pose 6), Jesse aims (pose 6); blasts on
  // "everyone" and "shooting", smoke, a shake.
  { a: ln(4), el: (t, dur) => {
    const ev = t(wd(4, "everyone")), sh = t(wd(4, "shooting"));
    const jm = sp(JD, 6, JX + 40, HY, HK, J6_MUZ[0], J6_MUZ[1]);
    const bm = sp(JB, 6, BX, HY + 10, HK, JB6_MUZ[0], JB6_MUZ[1], true);
    return (
      <CamK dur={dur} keys={[K(0, 1.25, 1000, 620), K(ev, 1.12, 960, 580, 6)]} shake={[[ev, 6, 8], [sh, 8, 10]]}>
        <Svg bg={<AJPlate n="hotel" />}>
          <Swap t={ev} a={<A c={JD} x={JX} y={HY} k={HK} e={2} />} b={<P c={JD} p={6} x={JX + 40} y={HY} k={HK} stress />} />
          <A c={TB} x={TX} y={HY} k={HK} flip e={[[0, 2], [ev + 4, 3]]} />
          <Swap t={ev} a={<A c={JB} x={BX} y={HY + 10} k={HK} flip e={3} />} b={<P c={JB} p={6} x={BX} y={HY + 10} k={HK} flip stress />} />
          <Blast x={jm[0]} y={jm[1]} at={ev + 2} s={0.8} />
          <Blast x={bm[0]} y={bm[1]} at={sh} s={0.8} dir={-1} />
          <GunSmoke x={jm[0]} y={jm[1]} at={ev + 2} s={0.8} />
          <GunSmoke x={bm[0]} y={bm[1]} at={sh} s={0.8} dir={-1} />
          <Blast x={jm[0]} y={jm[1] + 10} at={sh + 5} s={0.7} />
        </Svg>
      </CamK>
    );
  }, amb: ROOM, sfx: [[sx(4, "everyone", 2), "pistol", 0.28], [sx(4, "shooting"), "pistol", 0.28], [sx(4, "shooting", 5), "pistol", 0.22], [sx(4, "shooting", 8), "glass", 0.12]] },

  // 5 Jesse Benton fires from a doorway.  The right-hand doorway of the lobby: Jesse half in it, aiming left; blast on "fires".
  { a: ln(5), el: (t, dur) => {
    const fi = t(wd(5, "fires")), dw = t(wd(5, "doorway"));
    const x = 1790, y = 810, k = 0.42;
    const m = sp(JB, 6, x, y, k, JB6_MUZ[0], JB6_MUZ[1], true);
    return (
      <CamK dur={dur} keys={[K(0, 1.6, 1650, 560), K(fi, 1.9, 1620, 560, 5), K(dw, 1.35, 1640, 560, 10, "inOut")]} shake={[[fi, 6, 8]]}>
        <Svg bg={<AJPlate n="hotel" />}>
          <Grade color="#2e2620" o={0.12} />
          <P c={JB} p={6} x={x} y={y} k={k} flip />
          <Blast x={m[0]} y={m[1]} at={fi} s={0.6} dir={-1} />
          <GunSmoke x={m[0]} y={m[1]} at={fi} s={0.6} dir={-1} />
          <Speed x={m[0] - 260} y={m[1]} at={fi} frames={4} dir={-1} />
        </Svg>
      </CamK>
    );
  }, amb: ROOM, sfx: [[sx(5, "fires"), "pistol", 0.3]] },

  // 6 Jackson's left shoulder is shattered,  Close on Jackson: red splat on the shoulder on "shoulder", shocked face, shake.
  { a: ln(6), el: (t, dur) => {
    const so = t(wd(6, "shoulder")), sa = t(wd(6, "shattered"));
    const jf = fc(JD, 800, 1080, 0.9);
    const sh = sp(JD, 0, 800, 1080, 0.9, 150, 600);
    return (
      <CamK dur={dur} keys={[K(0, 1.4, jf[0] + 40, jf[1] + 90), K(so, 1.5, sh[0] + 160, sh[1] - 120, 5)]} shake={[[so, 8, 10], [sa, 6, 8]]}>
        <Svg bg={<AJPlate n="hotel" zoom={1.4} ox={600} oy={700} />}>
          <A c={JD} x={800} y={1080} k={0.9} e={[[0, 2], [so + 1, 3], [sa + 4, 4]]} sweat={sa + 6} />
          <Splat x={sh[0]} y={sh[1]} at={so} r={110} />
        </Svg>
      </CamK>
    );
  }, amb: ROOM, sfx: [[sx(6, "shoulder"), "whack", 0.3], [sx(6, "shattered"), "crumble", 0.14]] },

  // 7 a bullet lodges in his arm, he almost loses the arm.  X-ray on the arm: the ball lodges on "lodges"; worried + sweat
  // on "almost"; then the studio board flips 1 -> 2 on the last "arm".
  { a: ln(7), el: (t, dur) => {
    const lo = t(wd(7, "lodges")), al = t(wd(7, "almost")), ar2 = t(wd(7, "arm", 1));
    const ap = sp(JD, 0, 800, 1080, 0.9, 95, 680);
    return (
      <Steps s={[
        [0, <CamK dur={dur} keys={[K(0, 1.4, ap[0] + 160, ap[1] - 120), K(lo, 1.6, ap[0] + 120, ap[1] - 80, 5), K(al, 1.35, ap[0] + 200, ap[1] - 200, 8)]}>
          <Svg bg={<AJPlate n="hotel" zoom={1.4} ox={600} oy={700} />}>
            <A c={JD} x={800} y={1080} k={0.9} e={[[0, 3], [al, 4]]} sweat={al + 3} />
            <XRay x={ap[0]} y={ap[1]} r={120} at={lo} />
          </Svg>
        </CamK>],
        [ar2 - 8, <Studio dur={dur} pose="nervous_side_glance" board={[2, 1, ar2]} keys={[K(0, 1.25, 1250, 650), K(ar2, 1.45, 1330, 700, 6)]} />],
      ]} />
    );
  }, amb: ROOM, sfx: [[sx(7, "lodges"), "thud", 0.18], [sx(7, "almost"), "boing", 0.08], [sx(7, "arm", 0, 7), "ding", 0.15]] },

  // 8 And here's the twist.  Studio: Quill to camera, push in on "twist".
  { a: ln(8), el: (t, dur) => <Studio dur={dur} board={[2]} keys={[K(0, 1.05, 900, 580), K(t(wd(8, "twist")), 1.4, 720, 640, 6)]} />, amb: STUDIO, sfx: [[sx(8, "twist"), "whoosh", 0.1]] },

  // 9 Years later, Thomas Hart Benton becomes a senator  Years flip 1813 -> 1821, then Thomas in the chamber with his book
  // (pose 6), tag SENATOR on "senator".
  { a: ln(9), el: (t, dur) => {
    const ye = t(wd(9, "years")), be = t(wd(9, "becomes")), se = t(wd(9, "senator"));
    return (<>
      <Steps s={[
        [0, <CamK dur={dur} keys={[K(0, 1.0), K(2, 1.15, 960, 520, 30, "inOut")]}>
          <Svg bg={<AJPlate n="house" />} dim={0.35}><YearFlip x={960} y={330} s={0.9} from={1813} to={1821} at={ye} end={be} /></Svg>
        </CamK>],
        [be, <CamK dur={dur} keys={[K(0, 1.1, 960, 560), K(se - be, 1.5, 1020, 470, 6)]}>
          <Svg bg={<AJPlate n="house" />}>
            <P c={TB} p={6} x={1020} y={1040} k={0.7} stress />
          </Svg>
        </CamK>],
      ]} />
      <Over><Tag2 x={1500} y={260} text="SENATOR" at={se} size={110} color="#f2c94c" rot={-6} /></Over>
    </>);
  }, amb: ROOM, sfx: [[sx(9, "years"), "paper", 0.12], [sx(9, "becomes"), "whoosh", 0.12], [sx(9, "senator"), "ding", 0.15]] },

  // 10 and Jackson's most loyal ally in Washington.  Capitol steps: President Jackson and Senator Benton side by side,
  // both pleased on "loyal"; caption Washington.
  { a: ln(10), el: (t, dur) => {
    const lo = t(wd(10, "loyal")), wa = t(wd(10, "washington"));
    return (<>
      <CamK dur={dur} keys={[K(0, 1.0, 960, 560), K(lo, 1.35, 960, 520, 8)]}>
        <Svg bg={<AJPlate n="capitol" />}>
          <A c={JP} x={760} y={1040} k={0.62} e={[[0, 0], [lo + 4, 5]]} />
          <A c={TB} x={1180} y={1040} k={0.62} flip e={[[0, 0], [lo, 5]]} />
          <Hearts x={970} y={330} at={lo + 2} />
        </Svg>
      </CamK>
      <Over><Tag2 x={970} y={190} text="LOYAL ALLY" at={lo} size={90} color="#f2c94c" /></Over>
      <Cap text="Washington" at={wa} />
    </>);
  }, amb: BIRDS, sfx: [[sx(10, "loyal"), "pop", 0.12]] },

  // 11 So getting shot by someone's brother  Flashback (sepia): Jesse in the doorway fires; Jackson hit.
  { a: ln(11), el: (t, dur) => {
    const sh = t(wd(11, "shot")), br = t(wd(11, "brother"));
    const m = sp(JB, 6, 1480, 1000, 0.6, JB6_MUZ[0], JB6_MUZ[1], true);
    const s = sp(JD, 0, 520, 1000, 0.6, 150, 600);
    return (
      <CamK dur={dur} keys={[K(0, 1.05, 960, 560), K(sh, 1.15, 900, 560, 5), K(br, 1.4, 1360, 520, 8)]} shake={[[sh, 6, 8]]}>
        <Svg bg={<AJPlate n="hotel" grade="sepia" />}>
          <A c={JD} x={520} y={1000} k={0.6} e={[[0, 2], [sh + 2, 3]]} />
          <P c={JB} p={6} x={1480} y={1000} k={0.6} flip />
          <Blast x={m[0]} y={m[1]} at={sh} s={0.6} dir={-1} />
          <Splat x={s[0]} y={s[1]} at={sh + 3} r={80} />
          <Grade color="#5a3e1e" o={0.15} />
        </Svg>
      </CamK>
    );
  }, amb: ROOM, sfx: [[sx(11, "shot"), "pistol", 0.22]] },

  // 12 is apparently a great basis for friendship.  Back to colour: Jackson and Thomas grinning at each other, hearts;
  // Quill peeks bottom-left, sweating, on "friendship".
  { a: ln(12), el: (t, dur) => {
    const gr = t(wd(12, "great")), fr = t(wd(12, "friendship"));
    return (
      <CamK dur={dur} keys={[K(0, 1.1, 960, 560), K(gr, 1.3, 960, 520, 8), K(fr, 1.2, 860, 600, 6)]}>
        <Svg bg={<AJPlate n="capitol" />}>
          <A c={JP} x={760} y={1040} k={0.62} e={5} />
          <A c={TB} x={1180} y={1040} k={0.62} flip e={5} />
          <Hearts x={970} y={320} at={gr} />
          <Quill pose="nervous_side_glance" x={250} y={1180} h={420} at={fr} enter={{ from: "bottom", frames: 5 }} />
        </Svg>
      </CamK>
    );
  }, amb: BIRDS, sfx: [[sx(12, "great"), "pop", 0.1]] },

  // ------------------------------------------------------------------------------------------------ Number 4
  // 13 Number 4: The Battle After the War.
  { a: ln(13), el: (_t, dur) => (<>
    <CamK dur={dur} keys={[K(0, 1.0), K(2, 1.12, 960, 600, 60, "inOut")]}>
      <Svg bg={<AJPlate n="neworleans" />}><SmokeLine x0={300} x1={1600} y={560} at={-40} n={7} s={0.8} /></Svg>
    </CamK>
    <CardN n={4} title="The Battle After the War" />
  </>), amb: WAR, sfx: [[0, "whoosh", 0.12], [2, "sub_thump", 0.22]] },

  // 14 Remember the hatred of the British?  Flashback (sepia prison): the boy Jackson, scarred, glaring; vein on "hatred".
  { a: ln(14), el: (t, dur) => {
    const ha = t(wd(14, "hatred")), bri = t(wd(14, "british"));
    const f = fc(YTH, 900, 1080, 0.85);
    return (
      <CamK dur={dur} keys={[K(0, 1.4, f[0] + 60, f[1] + 100), K(ha, 1.75, f[0] + 20, f[1] + 40, 6)]}>
        <Svg bg={<AJPlate n="prison" grade="sepia" />}>
          <A c={YTH} x={900} y={1080} k={0.85} e={[[0, 0], [ha, 2]]} vein={ha + 3} />
          <P c={OFF} p={0} x={1430} y={1080} k={0.85} flip at={bri} enter={{ from: "right", frames: 5 }} />
        </Svg>
      </CamK>
    );
  }, amb: [["wind", 0.06]], sfx: [[sx(14, "hatred"), "sub_thump", 0.14]] },

  // 15 Here it comes.  Hard cut: General Jackson's angry glare, fast push.
  { a: ln(15), el: (t, dur) => {
    const f = fc(JG, 900, 1080, 0.9);
    return (
      <CamK dur={dur} keys={[K(0, 1.4, f[0] + 40, f[1] + 90), K(t(wd(15, "comes")), 1.9, f[0] + 10, f[1] + 30, 5)]}>
        <Svg bg={<AJPlate n="neworleans" zoom={1.3} ox={900} oy={700} />}>
          <A c={JG} x={900} y={1080} k={0.9} e={2} vein={4} />
        </Svg>
      </CamK>
    );
  }, amb: WAR, sfx: [[0, "whoosh", 0.12], [sx(15, "comes"), "drums", 0.16]] },

  // 16 It's the War of 1812, and the British want New Orleans.  Map of the Gulf: "1812" on its word; the British fleet
  // arrow from the Gulf to the New Orleans pin on "want".
  { a: ln(16), el: (t, dur) => {
    const yr = t(wd(16, "1812")), wa = t(wd(16, "want")), no = t(wd(16, "new"));
    return (<>
      <CamK dur={dur} keys={[K(0, 1.0), K(wa, 1.12, 960, 600, 20, "inOut")]}>
        <Svg bg={<MapZoom lon={-88} lat={31} z={2.6}><USMap pins={[{ lon: -90.07, lat: 29.95, at: no, name: "", dy: 0 }]} /></MapZoom>}>
          <MapZoom lon={-88} lat={31} z={2.6}>
            <MapArrow a={[-86, 26.2]} b={[-89.6, 29.6]} at={wa} frames={14} w={6} bend={-0.25} />
            <MapLabel lon={-90.1} lat={30.6} text="NEW ORLEANS" at={no} size={16} />
          </MapZoom>
        </Svg>
      </CamK>
      <Over><BigT x={960} y={210} text="WAR OF 1812" at={yr} size={100} fill="#f2c94c" /></Over>
    </>);
  }, amb: WAR, sfx: [[sx(16, "1812"), "sub_thump", 0.16], [sx(16, "want"), "whoosh", 0.14], [sx(16, "new"), "pop", 0.12]] },

  // 17 Jackson is now a general, still half healed.  General Jackson at the lines (pose 5 pointing -> Act); on "half healed"
  // a wince and the X-ray shows the Benton ball still in his arm.
  { a: ln(17), el: (t, dur) => {
    const ge = t(wd(17, "general")), ha = t(wd(17, "half"));
    const f = fc(JG, 820, 1060, 0.72);
    const arm = sp(JG, 0, 820, 1060, 0.72, 95, 660);
    return (<>
      <CamK dur={dur} keys={[K(0, 1.0, 960, 560), K(ge, 1.4, f[0] + 120, f[1] + 160, 8), K(ha, 1.55, arm[0] + 120, arm[1] - 150, 6)]}>
        <Svg bg={<AJPlate n="neworleans" />}>
          <A c={JG} x={820} y={1060} k={0.72} e={[[0, 0], [ge, 5], [ha, 4]]} sweat={ha + 4} />
          <XRay x={arm[0]} y={arm[1]} r={95} at={ha + 2} label={false} />
        </Svg>
      </CamK>
      <Over><Tag2 x={1450} y={300} text="GENERAL" at={ge} size={96} color="#f2c94c" rot={-5} /></Over>
    </>);
  }, amb: WAR, sfx: [[sx(17, "general"), "ding", 0.12], [sx(17, "half"), "boing", 0.08]] },

  // 18 January 8th, 1815.  The battlefield at dawn, slow glide, caption.
  { a: ln(18), el: (_t, dur) => (<>
    <CamK dur={dur} keys={[K(0, 1.3, 700, 560), K(2, 1.15, 1200, 560, 80, "inOut")]}>
      <Svg bg={<AJPlate n="neworleans" />}><Grade color="#7a3410" o={0.15} /><SmokeLine x0={200} x1={1700} y={600} at={-60} n={6} s={0.7} /></Svg>
    </CamK>
    <Cap text="January 8, 1815 · New Orleans" />
  </>), amb: WAR, sfx: [[0, "drums", 0.12]] },

  // 19 The British march straight at his lines.  Two ranks of redcoats march in from the right toward the earthworks.
  { a: ln(19), el: (t, dur) => {
    const ma = t(wd(19, "march")), li = t(wd(19, "lines"));
    const k1 = 0.3, k2 = 0.36;
    return (
      <CamK dur={dur} keys={[K(0, 1.2, 1300, 620), K(ma, 1.1, 1100, 600, 30, "inOut"), K(li, 1.25, 760, 600, 10)]}>
        <Svg bg={<AJPlate n="neworleans" />}>
          {[0, 1, 2, 3, 4].map((i) => <W key={`a${i}`} c={OFF} x={1250 + i * 130} y={860} k={k1} flip walk={-1} walkFrom={-i * 3} />)}
          {[0, 1, 2, 3, 4].map((i) => <W key={`b${i}`} c={OFF} x={1320 + i * 150} y={960} k={k2} flip walk={-1} walkFrom={-i * 5 - 2} />)}
          <Scroll v={wv(OFF, k2)}><Flag x={1900} y={660} s={0.8} kind="uk" /></Scroll>
        </Svg>
      </CamK>
    );
  }, amb: WAR, sfx: [[0, "drums", 0.2], [sx(19, "lines"), "drums", 0.16]] },

  // 20 It's over fast.  Volley from the earthworks; smoke rolls over; the redcoats go down.
  { a: ln(20), el: (t, dur) => {
    const ov = t(wd(20, "over")), fa = t(wd(20, "fast"));
    const k = 0.34;
    return (
      <CamK dur={dur} keys={[K(0, 1.0, 960, 560), K(ov, 1.08, 960, 560, 4)]} shake={[[ov, 10, 10]]}>
        <Svg bg={<AJPlate n="neworleans" />}>
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <Fall key={i} at={fa + (i % 3) * 2} px={1000 + i * 150} py={930} ang={-80} frames={5}>
              <P c={OFF} p={2} x={1000 + i * 150} y={930} k={k} flip />
            </Fall>))}
          <Volley xs={[700, 840, 1090, 1240]} y={470} ts={[ov, ov + 6]} s={0.8} dir={1} />
          <SmokeLine x0={600} x1={1400} y={520} at={ov} n={8} s={0.9} />
        </Svg>
      </CamK>
    );
  }, amb: WAR, sfx: [[sx(20, "over"), "gunburst", 0.25], [sx(20, "over", 4), "boom", 0.2], [sx(20, "fast"), "thud", 0.16]] },

  // 21 The British lose more than 2,000 men,  Teal chart: the British bar counts up to 2,000+.
  { a: ln(21), el: (t, dur) => {
    const lo = t(wd(21, "lose"));
    return (
      <CamK dur={dur} keys={[K(0, 1.0), K(lo, 1.04, 960, 540, 30)]}>
        <Svg bg={<Bars title="NEW ORLEANS: BRITISH LOSSES" rows={[{ name: "BRITISH", v: 2000, color: "#d62828" }]} max={2100} at={lo - 3} />}>
        </Svg>
      </CamK>
    );
  }, amb: WAR, sfx: [[sx(21, "lose"), "whoosh", 0.1], [sx(21, "2000"), "ding", 0.12]] },

  // 22 including their commanding general.  The British general topples; his bicorne drops and rolls.
  { a: ln(22), el: (t, dur) => {
    const co = t(wd(22, "commanding")), ge = t(wd(22, "general"));
    const f = fc(OFF, 960, 1060, 0.66);
    return (<>
      <CamK dur={dur} keys={[K(0, 1.3, f[0], f[1] + 120), K(ge, 1.0, 960, 600, 8)]} shake={[[ge + 4, 6, 8]]}>
        <Svg bg={<AJPlate n="neworleans" grade="smoke" />}>
          <Swap t={ge} a={<A c={OFF} x={960} y={1060} k={0.66} e={[[0, 0], [co, 3]]} />}
            b={<Fall at={ge} px={960} py={1060} ang={-88} frames={6}><P c={OFF} p={1} x={960} y={1060} k={0.66} /></Fall>} />
          <SmokeLine x0={200} x1={1700} y={700} at={-30} n={6} s={0.7} />
        </Svg>
      </CamK>
      <Over><Tag2 x={1500} y={230} text="GENERAL PAKENHAM" at={co} size={70} color="#fff" rot={-4} /></Over>
    </>);
  }, amb: WAR, sfx: [[sx(22, "general"), "whoosh", 0.12], [sx(22, "general", 6), "thud", 0.26]] },

  // 23 Jackson loses 13 dead.  The chart again with the American bar: a sliver, "13".
  { a: ln(23), el: (t, dur) => {
    const th = t(wd(23, "13"));
    return (
      <CamK dur={dur} keys={[K(0, 1.0), K(th, 1.3, 600, 700, 8)]}>
        <Svg bg={<Bars title="NEW ORLEANS: LOSSES" rows={[{ name: "BRITISH", v: 2000, color: "#d62828" }, { name: "AMERICANS", v: 13, color: "#3d7fb3" }]} max={2100} at={-40} />} />
      </CamK>
    );
  }, amb: WAR, sfx: [[sx(23, "13"), "ding", 0.15]] },

  // 24 America goes wild.  A cheering crowd hops in front of the city; confetti.
  { a: ln(24), el: (t, dur) => {
    const wi = t(wd(24, "wild"));
    return (
      <CamK dur={dur} keys={[K(0, 1.25, 700, 500), K(wi, 1.05, 960, 560, 6)]}>
        <Svg bg={<AJPlate n="neworleans" zoom={1.5} ox={500} oy={300} />}>
          <Crowd y={980} x0={120} x1={1880} n={9} h={420} rows={2} hop={34} at={wi - 6} />
          <Confetti at={wi} />
        </Svg>
      </CamK>
    );
  }, amb: [["crowd", 0.12]], sfx: [[sx(24, "wild"), "cheer", 0.2]] },

  // 25 Jackson is a national hero overnight.  General Jackson pleased, golden rays, HERO OF NEW ORLEANS tag.
  { a: ln(25), el: (t, dur) => {
    const he = t(wd(25, "hero")), ov = t(wd(25, "overnight"));
    const f = fc(JG, 960, 1060, 0.7);
    return (<>
      <CamK dur={dur} keys={[K(0, 1.1, 960, 560), K(he, 1.35, f[0], f[1] + 160, 8)]}>
        <Svg bg={<AJPlate n="neworleans" zoom={1.5} ox={500} oy={300} />}>
          <Rays x={f[0]} y={f[1]} at={he} />
          <Crowd y={1010} x0={100} x1={1820} n={6} h={330} rows={1} hop={26} at={0} />
          <A c={JG} x={960} y={1060} k={0.7} e={[[0, 0], [he, 5]]} gesture={10} stress />
        </Svg>
      </CamK>
      <Over><Tag2 x={960} y={160} text="NATIONAL HERO" at={he} size={100} color="#f2c94c" /></Over>
      <Cap text="Overnight" at={ov} />
    </>);
  }, amb: [["crowd", 0.1]], sfx: [[sx(25, "hero"), "ding", 0.16], [sx(25, "hero", 2), "cheer", 0.12]] },

  // 26 Just one tiny problem.  Studio, deadpan Quill.
  { a: ln(26), el: (t, dur) => <Studio dur={dur} pose="deadpan_wings_folded" board={[2]} keys={[K(0, 1.1, 820, 600), K(t(wd(26, "problem")), 1.5, 680, 660, 6)]} />, amb: STUDIO },

  // 27 The peace treaty had been signed two weeks earlier,  The treaty (pack prop "24 DEC 1814") drops onto a desk;
  // a two-date timeline: TREATY Dec 24 / BATTLE Jan 8.
  { a: ln(27), el: (t, dur) => {
    const tr = t(wd(27, "treaty")), si = t(wd(27, "signed")), tw = t(wd(27, "two"));
    return (
      <CamK dur={dur} keys={[K(0, 1.05, 960, 520), K(tw, 1.0, 960, 560, 10)]}>
        <Svg bg={<Teal />}>
          <Drop at={tr - 4} cx={960} cy={460}><Prop k="aj_props2" p={5} x={960} y={420} w={560} rot={-4} /></Drop>
          <Pop at={si} cx={560} cy={860}><BigT x={560} y={880} text="TREATY: DEC 24" size={66} fill="#f2c94c" /></Pop>
          <Pop at={tw} cx={1380} cy={860}><BigT x={1380} y={880} text="BATTLE: JAN 8" size={66} fill="#ff8a7a" /></Pop>
          <ArrowH x0={880} x1={1090} y={858} at={tw + 4} />
        </Svg>
      </CamK>
    );
  }, amb: STUDIO, sfx: [[sx(27, "treaty", 4), "paper", 0.18], [sx(27, "signed"), "scribble", 0.12], [sx(27, "two"), "pop", 0.1]] },

  // 28 in Belgium.  Caption + Ghent pin on a tiny Europe inset (the treaty in the corner).
  { a: ln(28), el: (t, dur) => (<>
    <CamK dur={dur} keys={[K(0, 1.0), K(2, 1.1, 960, 520, 40, "inOut")]}>
      <Svg bg={<Teal />}>
        <Prop k="aj_props2" p={5} x={960} y={420} w={560} rot={-4} />
        <BigT x={960} y={880} text="GHENT, BELGIUM" size={96} fill="#fff" at={t(wd(28, "belgium"))} />
      </Svg>
    </CamK>
  </>), amb: STUDIO, sfx: [[sx(28, "belgium"), "ding", 0.12]] },

  // 29 Nobody in New Orleans knew yet.  The general at the lines, pointing, oblivious; Quill peeks with "?" marks.
  { a: ln(29), el: (t, dur) => {
    const kn = t(wd(29, "knew"));
    return (
      <CamK dur={dur} keys={[K(0, 1.05, 960, 560), K(kn, 1.2, 900, 600, 8)]}>
        <Svg bg={<AJPlate n="neworleans" />}>
          <P c={JG} p={5} x={1000} y={1040} k={0.66} stress />
          <Quill pose="nervous_side_glance" x={260} y={1170} h={430} />
          <QMarks x={340} y={620} at={kn} />
        </Svg>
      </CamK>
    );
  }, amb: WAR, sfx: [[sx(29, "knew"), "boing", 0.1]] },

  // 30 Technically, it wasn't official  Studio: Quill presenting, the treaty pinned on the board with NOT YET OFFICIAL.
  { a: ln(30), el: (t, dur) => {
    const of = t(wd(30, "official"));
    return (
      <CamK dur={dur} keys={[K(0, 1.0, 960, 560), K(of, 1.2, 1150, 520, 8)]}>
        <Svg bg={<AJPlate n="studio" />}>
          <Prop k="aj_props2" p={5} x={1500} y={330} w={420} rot={-3} />
          <Quill pose="speaking_facing_right" x={620} y={1010} h={470} talk />
          <Tag2 x={1500} y={620} text="NOT OFFICIAL" at={of} size={64} color="#ff8a7a" rot={-4} />
        </Svg>
      </CamK>
    );
  }, amb: STUDIO },

  // 31 until both sides ratified it.  RATIFIED stamp slams on the treaty.
  { a: ln(31), el: (t, dur) => {
    const ra = t(wd(31, "ratified"));
    return (<>
      <CamK dur={dur} keys={[K(0, 1.2, 1300, 480), K(ra, 1.45, 1500, 400, 5)]}>
        <Svg bg={<AJPlate n="studio" />}>
          <Prop k="aj_props2" p={5} x={1500} y={330} w={420} rot={-3} />
          <Quill pose="speaking_facing_right" x={620} y={1010} h={470} talk />
        </Svg>
      </CamK>
      <Stamp lines={["RATIFIED"]} at={ra} x={1480} y={380} rot={-10} variant="red" darken={false} />
    </>);
  }, amb: STUDIO },

  // 32 But imagine winning the biggest battle of your life  The general triumphant, crowd hopping, BIGGEST WIN tag.
  { a: ln(32), el: (t, dur) => {
    const bi = t(wd(32, "biggest"));
    const f = fc(JG, 960, 1060, 0.7);
    return (<>
      <CamK dur={dur} keys={[K(0, 1.05, 960, 560), K(bi, 1.3, f[0], f[1] + 160, 8)]}>
        <Svg bg={<AJPlate n="neworleans" />}>
          <Rays x={f[0]} y={f[1]} at={bi} />
          <Crowd y={1010} x0={100} x1={1820} n={6} h={330} rows={1} hop={26} at={bi} />
          <A c={JG} x={960} y={1060} k={0.7} e={5} gesture={12} stress />
        </Svg>
      </CamK>
      <Over><Tag2 x={1460} y={260} text="BIGGEST WIN" at={bi} size={96} color="#f2c94c" rot={-5} /></Over>
    </>);
  }, amb: [["crowd", 0.1]], sfx: [[sx(32, "biggest"), "cheer", 0.14]] },

  // 33 in a war that had basically already ended.  Crowd stops; close on the general: shocked -> worried + sweat; stamp.
  { a: ln(33), el: (t, dur) => {
    const ba = t(wd(33, "basically")), en = t(wd(33, "ended"));
    const f = fc(JG, 960, 1060, 0.7);
    return (<>
      <CamK dur={dur} keys={[K(0, 1.3, f[0] + 200, f[1] + 160), K(ba, 1.5, f[0] + 300, f[1] + 70, 6)]}>
        <Svg bg={<AJPlate n="neworleans" />}>
          <A c={JG} x={960} y={1060} k={0.7} e={[[0, 5], [ba, 3], [en + 4, 4]]} sweat={en + 6} />
        </Svg>
      </CamK>
      <Stamp lines={["ALREADY", "OVER"]} at={en} x={1450} y={420} rot={-8} variant="red" />
    </>);
  }, amb: WAR },

  // ------------------------------------------------------------------------------------------------ Number 5
  // 34 Number 5: Florida, Without Permission.
  { a: ln(34), el: (_t, dur) => (<>
    <CamK dur={dur} keys={[K(0, 1.0), K(2, 1.12, 960, 600, 60, "inOut")]}><Svg bg={<AJPlate n="florida" />} /></CamK>
    <CardN n={5} title="Florida, Without Permission" />
  </>), amb: BIRDS, sfx: [[0, "whoosh", 0.12], [2, "sub_thump", 0.22]] },

  // 35 In 1818, Jackson is sent south  Map: Tennessee pin, arrow drawing south on "south"; caption 1818.
  { a: ln(35), el: (t, dur) => {
    const so = t(wd(35, "south"));
    return (<>
      <CamK dur={dur} keys={[K(0, 1.0), K(so, 1.1, 960, 620, 20, "inOut")]}>
        <Svg bg={<MapZoom lon={-84.5} lat={32.6} z={2.2}><USMap pins={[{ lon: -86.8, lat: 36.2, at: 0 }]} /></MapZoom>}>
          <MapZoom lon={-84.5} lat={32.6} z={2.2}>
            <MapLabel lon={-86.8} lat={35.4} text="TENNESSEE" size={18} />
            <MapArrow a={[-86.6, 35.8]} b={[-84.6, 31.4]} at={so} frames={14} w={6} />
          </MapZoom>
        </Svg>
      </CamK>
      <Cap text="1818" />
    </>);
  }, amb: BIRDS, sfx: [[sx(35, "south"), "whoosh", 0.14]] },

  // 36 to deal with Seminole raids along the border.  The Georgia-Florida border flashes; raid bursts along it.
  { a: ln(36), el: (t, dur) => {
    const ra = t(wd(36, "raids")), bo = t(wd(36, "border"));
    return (
      <CamK dur={dur} keys={[K(0, 1.1, 960, 620), K(bo, 1.3, 960, 560, 8)]}>
        <Svg bg={<MapZoom lon={-84.5} lat={31.5} z={2.4}><USMap /></MapZoom>}>
          <MapZoom lon={-84.5} lat={31.5} z={2.4}>
            <Border at={bo} />
            <MapLabel lon={-82.6} lat={29.6} text="SEMINOLE LANDS" size={14} at={t(wd(36, "seminole"))} />
            <MapLabel lon={-83.2} lat={31.6} text="GEORGIA" size={14} />
            {[[-85, 31], [-83.6, 30.8], [-82.2, 30.7]].map(([lo, la], i) => <Burst key={i} lon={lo} lat={la} at={ra + i * 4} />)}
          </MapZoom>
        </Svg>
      </CamK>
    );
  }, amb: BIRDS, sfx: [[sx(36, "raids"), "pop", 0.1], [sx(36, "raids", 4), "pop", 0.1], [sx(36, "raids", 8), "pop", 0.1]] },

  // 37 His orders are vague.  The general studies his Florida map (pose 6); "?" marks on "vague".
  { a: ln(37), el: (t, dur) => {
    const va = t(wd(37, "vague"));
    return (
      <CamK dur={dur} keys={[K(0, 1.1, 960, 520), K(va, 1.35, 960, 470, 6)]}>
        <Svg bg={<AJPlate n="florida" zoom={1.3} ox={700} oy={700} />}>
          <P c={JG} p={6} x={960} y={1060} k={0.68} />
          <QMarks x={960} y={250} at={va} />
        </Svg>
      </CamK>
    );
  }, amb: BIRDS, sfx: [[sx(37, "vague"), "boing", 0.1]] },

  // 38 Jackson reads vague as invade Spain.  Close: a slow grin on "invade"; INVADE SPAIN tag.
  { a: ln(38), el: (t, dur) => {
    const re = t(wd(38, "reads")), inv = t(wd(38, "invade"));
    const f = fc(JG, 900, 1080, 0.88);
    return (<>
      <CamK dur={dur} keys={[K(0, 1.4, f[0] + 60, f[1] + 100), K(inv, 1.75, f[0] + 30, f[1] + 40, 5)]}>
        <Svg bg={<AJPlate n="florida" zoom={1.3} ox={700} oy={700} />}>
          <A c={JG} x={900} y={1080} k={0.88} e={[[0, 0], [re, 4], [inv, 5]]} />
        </Svg>
      </CamK>
      <Over><Tag2 x={1580} y={700} text="INVADE SPAIN" at={inv} size={82} color="#ff8a7a" rot={-6} /></Over>
    </>);
  }, amb: BIRDS, sfx: [[sx(38, "invade"), "sub_thump", 0.16]] },

  // 39 Spanish Florida, to be exact.  Map: Spanish Florida fills gold, Spanish flag on it.
  { a: ln(39), el: (t, dur) => {
    const sp0 = t(wd(39, "spanish"));
    return (
      <CamK dur={dur} keys={[K(0, 1.0, 960, 600), K(sp0, 1.12, 1000, 680, 12)]}>
        <Svg bg={<MapZoom lon={-84.5} lat={30} z={2.6}><USMap /></MapZoom>}>
          <MapZoom lon={-84.5} lat={30} z={2.6}>
            <FloridaFill at={sp0} />
            <MapLabel lon={-82.2} lat={28.4} text="SPANISH FLORIDA" size={17} at={sp0} />
          </MapZoom>
          <Flag x={1400} y={640} s={0.8} kind="spain" />
        </Svg>
      </CamK>
    );
  }, amb: BIRDS, sfx: [[sx(39, "spanish"), "ding", 0.12]] },

  // 40 He marches in, takes Spanish towns.  St. Augustine-style plaza: the general marches in from the left; on "takes"
  // the Spanish flag on the fort drops and the US flag pops up.
  { a: ln(40), el: (t, dur) => {
    const ma = t(wd(40, "marches")), ta = t(wd(40, "takes"));
    const k = 0.6, v = wv(JG, k);
    return (
      <CamK dur={dur} keys={[K(0, 1.05, 900, 560), K(ta, 1.3, 1350, 420, 8)]}>
        <Svg bg={<AJPlate n="florida" />}>
          <Swap t={ta} a={<Flag x={1430} y={260} s={0.8} kind="spain" />} b={<Pop at={ta} cx={1430} cy={330}><Flag x={1430} y={260} s={0.8} kind="us" /></Pop>} />
          <W c={JG} x={720 - v * 1.5 * (ta - ma + 6)} y={1030} k={k} walk={1.5} walkFrom={ma - 6} walkUntil={ta} />
        </Svg>
      </CamK>
    );
  }, amb: BIRDS, sfx: [[sx(40, "marches"), "drums", 0.16], [sx(40, "takes"), "pop", 0.14], [sx(40, "takes", 2), "ding", 0.12]] },

  // 41 Then he catches two British men he accuses  Two British traders (shocked) face the general, who points at them.
  { a: ln(41), el: (t, dur) => {
    const ca = t(wd(41, "catches")), ac = t(wd(41, "accuses"));
    return (<>
      <CamK dur={dur} keys={[K(0, 1.05, 960, 560), K(ac, 1.25, 1000, 520, 8)]}>
        <Svg bg={<AJPlate n="florida" />}>
          <Swap t={ac} a={<A c={JG} x={560} y={1040} k={0.62} e={2} />} b={<P c={JG} p={5} x={600} y={1040} k={0.62} stress />} />
          <A c={OFF} x={1240} y={1030} k={0.58} flip e={[[0, 0], [ca + 4, 3]]} sweat={ac + 4} />
          <A c={OFF} x={1540} y={1040} k={0.58} flip e={[[0, 0], [ca + 6, 4]]} />
        </Svg>
      </CamK>
      <Over><Tag2 x={1400} y={190} text="TWO BRITISH MEN" at={ca} size={70} /></Over>
    </>);
  }, amb: BIRDS, sfx: [[sx(41, "catches"), "whoosh", 0.12], [sx(41, "accuses"), "sub_thump", 0.14]] },

  // 42 of helping the Seminoles, and has both of them executed  Accusation (vein), then a hard cut to dusk: two hats on
  // the sand, a drum roll (no violence on screen).
  { a: ln(42), el: (t, dur) => {
    const ex = t(wd(42, "executed"));
    return (
      <Steps s={[
        [0, <CamK dur={dur} keys={[K(0, 1.25, 700, 500), K(8, 1.35, 680, 480, 20, "inOut")]}>
          <Svg bg={<AJPlate n="florida" />}>
            <P c={JG} p={5} x={600} y={1040} k={0.62} />
            <A c={OFF} x={1240} y={1030} k={0.58} flip e={3} sweat={0} />
            <A c={OFF} x={1540} y={1040} k={0.58} flip e={4} />
          </Svg>
        </CamK>],
        [ex, <CamK dur={dur} keys={[K(0, 1.0, 960, 600), K(4, 1.12, 960, 700, 40, "inOut")]}>
          <Svg bg={<AJPlate n="florida" grade="dusk" />}>
            <Prop k="aj_props2" p={0} x={860} y={980} w={230} rot={-10} />
            <Prop k="aj_props2" p={0} x={1100} y={995} w={220} rot={12} />
            <Grade color="#120c08" o={0.25} />
          </Svg>
        </CamK>],
      ]} />
    );
  }, amb: BIRDS, sfx: [[sx(42, "executed"), "drums", 0.18]] },

  // 43 without asking anyone.  The general dusts off his hands, pleased; Quill peeks, sweating.
  { a: ln(43), el: (t, dur) => {
    const an = t(wd(43, "anyone"));
    const f = fc(JG, 960, 1060, 0.72);
    return (
      <CamK dur={dur} keys={[K(0, 1.3, f[0], f[1] + 140), K(an, 1.1, 900, 600, 8)]}>
        <Svg bg={<AJPlate n="florida" />}>
          <A c={JG} x={960} y={1060} k={0.72} e={5} gesture={10} stress />
          <Quill pose="nervous_side_glance" x={260} y={1170} h={430} at={an} enter={{ from: "bottom", frames: 5 }} />
        </Svg>
      </CamK>
    );
  }, amb: BIRDS },

  // 44 Washington is furious.  The House: Clay and Calhoun furious, veins, shouting.
  { a: ln(44), el: (t, dur) => {
    const fu = t(wd(44, "furious"));
    return (<>
      <CamK dur={dur} keys={[K(0, 1.05, 960, 560), K(fu, 1.25, 960, 520, 5)]} shake={[[fu, 6, 6]]}>
        <Svg bg={<AJPlate n="house" />}>
          <A c={CLY} x={720} y={1040} k={0.6} e={[[0, 0], [fu, 2]]} vein={fu + 2} talk={[fu, dur]} />
          <A c={CAL} x={1200} y={1040} k={0.6} flip e={[[0, 0], [fu + 4, 2]]} vein={fu + 6} />
        </Svg>
      </CamK>
      <Cap text="Washington" pos="top" />
    </>);
  }, amb: ROOM, sfx: [[sx(44, "furious"), "sub_thump", 0.18]] },

  // 45 But Secretary of State John Quincy Adams backs him,  Adams steps in, calm; name card left.
  { a: ln(45), el: (t, dur) => {
    const jo = t(wd(45, "john")), ba = t(wd(45, "backs"));
    return (<>
      <CamK dur={dur} keys={[K(0, 1.1, 1200, 560), K(ba, 1.35, 1250, 480, 8)]}>
        <Svg bg={<AJPlate n="house" />}>
          <A c={JQ} x={1300} y={1040} k={0.66} flip e={[[0, 0], [ba, 5]]} gesture={10} stress />
        </Svg>
      </CamK>
      <NameCardL name="John Quincy Adams" sub="Secretary of State" at={jo} />
    </>);
  }, amb: ROOM, sfx: [[sx(45, "backs"), "pop", 0.1]] },

  // 46 and a year later, Spain gives up Florida.  Map: the gold Spanish fill changes to US beige; flag swap; 1819.
  { a: ln(46), el: (t, dur) => {
    const ye = t(wd(46, "year")), gi = t(wd(46, "gives"));
    return (<>
      <CamK dur={dur} keys={[K(0, 1.05, 1000, 680), K(gi, 1.15, 1000, 680, 12)]}>
        <Svg bg={<MapZoom lon={-84.5} lat={30} z={2.6}><USMap /></MapZoom>}>
          <MapZoom lon={-84.5} lat={30} z={2.6}>
            <Swap t={gi} a={<FloridaFill at={-30} />} b={<FloridaFill at={gi} color="#8cc084" />} />
            <MapLabel lon={-82.2} lat={28.4} text="FLORIDA" size={17} />
          </MapZoom>
          <Swap t={gi} a={<Flag x={1400} y={640} s={0.8} kind="spain" />} b={<Pop at={gi} cx={1400} cy={700}><Flag x={1400} y={640} s={0.8} kind="us" /></Pop>} />
        </Svg>
      </CamK>
      <Cap text="1819" pos="top" at={ye} />
    </>);
  }, amb: BIRDS, sfx: [[sx(46, "gives"), "ding", 0.14]] },

  // 47 So Jackson's unauthorized invasion kind of worked.  The general beaming; KIND OF WORKED stamp.
  { a: ln(47), el: (t, dur) => {
    const un = t(wd(47, "unauthorized")), wo = t(wd(47, "worked"));
    const f = fc(JG, 760, 1080, 0.85);
    return (<>
      <CamK dur={dur} keys={[K(0, 1.3, f[0] + 140, f[1] + 120), K(un, 1.5, f[0] + 160, f[1] + 80, 6), K(wo, 1.6, f[0] + 220, f[1] + 60, 5)]}>
        <Svg bg={<AJPlate n="florida" zoom={1.2} ox={700} oy={760} />}>
          <A c={JG} x={760} y={1080} k={0.85} e={[[0, 0], [un, 2], [wo, 5]]} />
        </Svg>
      </CamK>
      <Stamp lines={["KIND OF", "WORKED"]} at={wo} x={1430} y={430} rot={-8} variant="red" />
    </>);
  }, amb: BIRDS },

  // 48 Please do not try this at work.  Studio: Quill straight to camera, wings folded; push in.
  { a: ln(48), el: (t, dur) => <Studio dur={dur} pose="deadpan_wings_folded" board={[2]} keys={[K(0, 1.05, 900, 580), K(t(wd(48, "not")), 1.45, 700, 650, 8)]} />, amb: STUDIO },

  // ------------------------------------------------------------------------------------------------ Number 6
  // 49 Number 6: The Corrupt Bargain.
  { a: ln(49), el: (_t, dur) => (<>
    <CamK dur={dur} keys={[K(0, 1.0), K(2, 1.12, 960, 600, 60, "inOut")]}><Svg bg={<AJPlate n="house" />} /></CamK>
    <CardN n={6} title="The Corrupt Bargain" />
  </>), amb: ROOM, sfx: [[0, "whoosh", 0.12], [2, "sub_thump", 0.22]] },

  // 50 In 1824, Jackson runs for president.  Jackson (now the white-haired president sheet) by a ballot box, pointing ahead.
  { a: ln(50), el: (t, dur) => {
    const ru = t(wd(50, "runs")), pr = t(wd(50, "president"));
    return (<>
      <CamK dur={dur} keys={[K(0, 1.05, 960, 560), K(ru, 1.25, 900, 520, 8)]}>
        <Svg bg={<AJPlate n="whExt" />}>
          <Swap t={ru} a={<A c={JP} x={820} y={1040} k={0.64} e={0} />} b={<P c={JP} p={5} x={850} y={1040} k={0.64} stress />} />
          <Prop k="aj_props3" p={0} x={1440} y={900} w={300} at={pr} />
        </Svg>
      </CamK>
      <Cap text="1824" pos="top" />
    </>);
  }, amb: BIRDS, sfx: [[sx(50, "runs"), "whoosh", 0.12], [sx(50, "president"), "pop", 0.12]] },

  // 51 He wins the most popular votes.  Popular vote bars.
  { a: ln(51), el: (t, dur) => (
    <CamK dur={dur} keys={[K(0, 1.0), K(t(wd(51, "popular")), 1.05, 900, 540, 20)]}>
      <Svg bg={<Bars title="1824 POPULAR VOTE" rows={[{ name: "JACKSON", v: 151271, color: "#e9b23c" }, { name: "ADAMS", v: 113122, color: "#8fb3d9" }, { name: "CLAY", v: 47531, color: "#b9b2a6" }]} max={165000} at={2} />} />
    </CamK>
  ), amb: STUDIO, sfx: [[4, "whoosh", 0.1], [sx(51, "votes"), "ding", 0.12]] },

  // 52 He wins the most electoral votes, but not a majority.  Electoral bars with the NEED 131 marker on "majority".
  { a: ln(52), el: (t, dur) => {
    const ma = t(wd(52, "majority"));
    return (
      <CamK dur={dur} keys={[K(0, 1.0), K(ma, 1.08, 960, 600, 8)]}>
        <Svg bg={<Bars title="1824 ELECTORAL VOTES" rows={[{ name: "JACKSON", v: 99, color: "#e9b23c" }, { name: "ADAMS", v: 84, color: "#8fb3d9" }, { name: "CLAY", v: 37, color: "#b9b2a6" }]} max={140} at={2} gap={{ text: "NEEDED 131 TO WIN", at: ma }} />}>
          <MajorityLine x={260 + 1300 * (131 / 140)} at={ma} />
        </Svg>
      </CamK>
    );
  }, amb: STUDIO, sfx: [[4, "whoosh", 0.1], [sx(52, "majority"), "boing", 0.12]] },

  // 53 So the House of Representatives picks the winner.  The House: ballots drop into the ballot box.
  { a: ln(53), el: (t, dur) => {
    const ho = t(wd(53, "house")), pi = t(wd(53, "picks"));
    return (<>
      <CamK dur={dur} keys={[K(0, 1.0, 960, 560), K(pi, 1.35, 960, 640, 8)]}>
        <Svg bg={<AJPlate n="house" />}>
          {[0, 1, 2].map((i) => <Drop key={i} at={pi + i * 5} cx={960} cy={740} dist={600}><Prop k="aj_props3" p={1} x={960 + (i - 1) * 30} y={720} w={90} rot={(i - 1) * 12} until={pi + i * 5 + 10} /></Drop>)}
          <Prop k="aj_props3" p={0} x={960} y={860} w={360} />
        </Svg>
      </CamK>
      <Cap text="House of Representatives" at={ho} />
    </>);
  }, amb: ROOM, sfx: [[sx(53, "picks"), "paper", 0.14], [sx(53, "picks", 5), "paper", 0.12], [sx(53, "picks", 10), "paper", 0.12]] },

  // 54 And they pick John Quincy Adams,  Adams in a spotlight, pleased; WINNER tag.
  { a: ln(54), el: (t, dur) => {
    const jo = t(wd(54, "john"));
    const f = fc(JQ, 960, 1060, 0.74);
    return (<>
      <CamK dur={dur} keys={[K(0, 1.1, 960, 560), K(jo, 1.4, f[0], f[1] + 160, 8)]}>
        <Svg bg={<AJPlate n="house" grade="dark" />}>
          <ellipse cx={960} cy={1040} rx={330} ry={70} fill="#fff3c4" opacity={0.35} />
          <path d="M 860 0 L 1060 0 L 1290 1040 L 630 1040 Z" fill="#fff3c4" opacity={0.18} />
          <A c={JQ} x={960} y={1060} k={0.74} e={[[0, 0], [jo, 5]]} gesture={10} stress />
        </Svg>
      </CamK>
      <Over><Tag2 x={1480} y={260} text="WINNER" at={jo} size={110} color="#f2c94c" rot={-6} /></Over>
    </>);
  }, amb: ROOM, sfx: [[sx(54, "john"), "ding", 0.15]] },

  // 55 the same guy who defended him over Florida.  Two-shot: Adams pleased, Jackson facing him, shocked -> angry.
  { a: ln(55), el: (t, dur) => {
    const sa = t(wd(55, "same")), fl = t(wd(55, "florida"));
    const jf = fc(JP, 680, 1040, 0.64);
    return (
      <CamK dur={dur} keys={[K(0, 1.05, 960, 560), K(sa, 1.15, 960, 540, 8), K(fl, 1.6, jf[0] + 60, jf[1] + 80, 6)]}>
        <Svg bg={<AJPlate n="house" />}>
          <A c={JP} x={680} y={1040} k={0.64} e={[[0, 3], [fl, 2]]} vein={fl + 3} />
          <A c={JQ} x={1260} y={1040} k={0.64} flip e={5} />
          <Prop k="aj_props2" p={4} x={1560} y={360} w={260} at={fl - 6} rot={6} />
        </Svg>
      </CamK>
    );
  }, amb: ROOM, sfx: [[sx(55, "florida"), "sub_thump", 0.14]] },

  // 56 Then Adams names Henry Clay his Secretary of State.  Clay with the sealed appointment (pose 6), name card left.
  { a: ln(56), el: (t, dur) => {
    const he = t(wd(56, "henry")), se = t(wd(56, "secretary"));
    return (<>
      <CamK dur={dur} keys={[K(0, 1.05, 1150, 560), K(he, 1.3, 1250, 500, 8), K(se, 1.2, 980, 520, 6)]}>
        <Svg bg={<AJPlate n="parlor" />}>
          <A c={JQ} x={1000} y={1040} k={0.6} e={5} />
          <P c={CLY} p={6} x={1430} y={1040} k={0.6} flip at={he} enter={{ from: "right", frames: 6 }} />
        </Svg>
      </CamK>
      <NameCardL name="Henry Clay" sub="Secretary of State" at={se} />
    </>);
  }, amb: ROOM, sfx: [[sx(56, "henry"), "whoosh", 0.12], [sx(56, "secretary"), "paper", 0.12]] },

  // 57 Clay had helped swing the House vote to Adams.  Teal: Clay's head -> arrow -> Adams's head; the ballot pile
  // slides across with the arrow on "swing".
  { a: ln(57), el: (t, dur) => {
    const sw = t(wd(57, "swing")), ad = t(wd(57, "adams"));
    return (
      <CamK dur={dur} keys={[K(0, 1.0), K(ad, 1.08, 1100, 540, 8)]}>
        <Svg bg={<Teal />}>
          <P c={CLY} p={8} x={480} y={720} k={0.42} />
          <P c={JQ} p={8} x={1440} y={720} k={0.42} at={0} />
          <ArrowH x0={700} x1={1220} y={470} at={sw} w={30} />
          <BigT x={960} y={330} text="HOUSE VOTE" size={70} at={sw} fill="#f2c94c" />
          <Pop at={ad} cx={1440} cy={860}><BigT x={1440} y={900} text="ADAMS WINS" size={64} /></Pop>
        </Svg>
      </CamK>
    );
  }, amb: STUDIO, sfx: [[sx(57, "swing"), "whoosh", 0.14], [sx(57, "adams"), "ding", 0.12]] },

  // 58 Jackson's supporters call it a corrupt bargain.  Angry supporters hop behind Jackson (vein); CORRUPT BARGAIN stamp.
  { a: ln(58), el: (t, dur) => {
    const su = t(wd(58, "supporters")), co = t(wd(58, "corrupt"));
    const f = fc(JP, 960, 1060, 0.7);
    return (<>
      <CamK dur={dur} keys={[K(0, 1.05, 960, 560), K(co, 1.4, f[0] + 200, f[1] + 120, 6)]}>
        <Svg bg={<AJPlate n="whExt" />}>
          <Crowd y={1000} x0={120} x1={1800} n={7} h={380} rows={2} hop={22} at={su} />
          <A c={JP} x={960} y={1060} k={0.7} e={[[0, 0], [su, 2]]} vein={co} />
        </Svg>
      </CamK>
      <Stamp lines={["CORRUPT", "BARGAIN"]} at={co} x={1450} y={400} rot={-9} variant="red" />
    </>);
  }, amb: [["crowd", 0.1]], sfx: [[sx(58, "supporters"), "cheer", 0.08]] },

  // 59 Jackson doesn't sulk. He spends four years campaigning.  Deadpan close (no sulk), then a tracking walk with the
  // years flipping 1825 -> 1828.
  { a: ln(59), el: (t, dur) => {
    const sp1 = t(wd(59, "spends")), ye = t(wd(59, "years")), ca = t(wd(59, "campaigning"));
    const f = fc(JP, 960, 1080, 0.9);
    const k = 0.6, v = wv(JP, k);
    return (
      <Steps s={[
        [0, <CamK dur={dur} keys={[K(0, 1.5, f[0], f[1] + 100), K(6, 1.6, f[0], f[1] + 80, 20, "inOut")]}>
          <Svg bg={<AJPlate n="whExt" zoom={1.3} ox={960} oy={800} />}><A c={JP} x={960} y={1080} k={0.9} e={0} /></Svg>
        </CamK>],
        [sp1, <CamK dur={dur} keys={[K(0, 1.0, 960, 560)]}>
          <Svg bg={<Scroll v={v}><AJPlate n="hermitage" zoom={1.0} />
            {/* soft 360 px cross-blend from the Hermitage into the White House lawn (no hard plate seam while scrolling) */}
            <defs><linearGradient id="aj2s59g" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stopColor="#fff" stopOpacity={0} /><stop offset="0.19" stopColor="#fff" stopOpacity={1} /></linearGradient>
              <mask id="aj2s59m" maskUnits="userSpaceOnUse" x={1560} y={0} width={1920} height={1080}><rect x={1560} y={0} width={1920} height={1080} fill="url(#aj2s59g)" /></mask></defs>
            <g mask="url(#aj2s59m)"><g transform="translate(1560 0)"><AJPlate n="whExt" /></g></g></Scroll>}>
            <Scroll v={v}><W c={JP} x={820} y={1030} k={k} walk={1} /></Scroll>
            <YearFlip x={1560} y={250} s={0.7} from={1825} to={1828} at={ye} end={ca + 10} />
          </Svg>
        </CamK>],
      ]} />
    );
  }, amb: BIRDS, sfx: [[sx(59, "years"), "paper", 0.12], [sx(59, "campaigning"), "paper", 0.12]] },

  // 60 And in 1828, he wins easily.  1828 bars, then Jackson beaming with confetti (to the end of Part 2).
  { a: ln(60), el: (t, dur) => {
    const wi = t(wd(60, "wins")), ea = t(wd(60, "easily"));
    const f = fc(JP, 960, 1060, 0.74);
    return (
      <Steps s={[
        [0, <CamK dur={dur} keys={[K(0, 1.0)]}>
          <Svg bg={<Bars title="1828 ELECTORAL VOTES" rows={[{ name: "JACKSON", v: 178, color: "#e9b23c" }, { name: "ADAMS", v: 83, color: "#8fb3d9" }]} max={190} at={0} />} />
        </CamK>],
        [ea, <CamK dur={dur} keys={[K(0, 1.1, 960, 560), K(4, 1.3, f[0], f[1] + 160, 10)]}>
          <Svg bg={<AJPlate n="whExt" />}>
            <Crowd y={1010} x0={120} x1={1800} n={7} h={360} rows={1} hop={28} at={0} />
            <A c={JP} x={960} y={1060} k={0.74} e={5} gesture={12} stress />
            <Confetti at={0} />
          </Svg>
        </CamK>],
      ]} />
    );
  }, amb: [["crowd", 0.1]], sfx: [[sx(60, "wins"), "ding", 0.14], [sx(60, "easily"), "cheer", 0.18]] },
];

// ---- small local graphics ----
function Rays({ x, y, at }: { x: number; y: number; at: number }) {
  const f = useCurrentFrame();
  if (f < at) return null;
  const o = Math.min(1, (f - at) / 6) * 0.35;
  return <g opacity={o} transform={`rotate(${(f - at) * 0.4} ${x} ${y})`}>{Array.from({ length: 16 }, (_, i) => {
    const a = (i / 16) * Math.PI * 2, b = a + 0.12;
    return <path key={i} d={`M ${x} ${y} L ${x + Math.cos(a) * 1600} ${y + Math.sin(a) * 1600} L ${x + Math.cos(b) * 1600} ${y + Math.sin(b) * 1600} Z`} fill="#ffe27a" />;
  })}</g>;
}
function ArrowH({ x0, x1, y, at, w = 22 }: { x0: number; x1: number; y: number; at: number; w?: number }) {
  const f = useCurrentFrame();
  if (f < at) return null;
  const p = Math.min(1, (f - at) / 8);
  const x = x0 + (x1 - x0) * p;
  return (
    <g>
      <line x1={x0} y1={y} x2={x - w * 1.6} y2={y} stroke="#1d1712" strokeWidth={w + 10} strokeLinecap="round" />
      <line x1={x0} y1={y} x2={x - w * 1.6} y2={y} stroke="#f2c94c" strokeWidth={w} strokeLinecap="round" />
      <path d={`M ${x} ${y} L ${x - w * 2.6} ${y - w * 1.9} L ${x - w * 2.6} ${y + w * 1.9} Z`} fill="#f2c94c" stroke="#1d1712" strokeWidth={5} />
    </g>
  );
}
function Border({ at }: { at: number }) {
  const f = useCurrentFrame();
  if (f < at) return null;
  const o = 0.6 + 0.4 * Math.sin((f - at) / 3);
  const pts: [number, number][] = [[-87.6, 31], [-85, 31], [-84.9, 30.7], [-82, 30.6], [-81.4, 30.7]];
  return <path d={"M " + pts.map(([lo, la]) => `${(lo + 126) * 27.5 + 130} ${(50.5 - la) * 33 + 120}`).join(" L ")} fill="none" stroke="#d62828" strokeWidth={6} strokeDasharray="12 8" opacity={o} />;
}
function Burst({ lon, lat, at }: { lon: number; lat: number; at: number }) {
  const f = useCurrentFrame();
  const d = f - at;
  if (d < 0 || d > 8) return null;
  const x = (lon + 126) * 27.5 + 130, y = (50.5 - lat) * 33 + 120, r = 10 + d * 2;
  return <polygon points={Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * Math.PI * 2, rr = i % 2 ? r * 0.45 : r; return `${x + Math.cos(a) * rr},${y + Math.sin(a) * rr}`; }).join(" ")} fill="#e8322a" stroke="#1d1712" strokeWidth={2} />;
}
function MajorityLine({ x, at }: { x: number; at: number }) {
  const f = useCurrentFrame();
  if (f < at) return null;
  return <line x1={x} y1={300} x2={x} y2={1000} stroke="#ff8a7a" strokeWidth={8} strokeDasharray="20 14" />;
}
function Scroll({ v, children }: { v: number; children: React.ReactNode }) {
  const f = useCurrentFrame();
  return <g transform={`translate(${-v * f} 0)`}>{children}</g>;
}

export const D2 = DATA as unknown as Parameters<typeof makeAlign>[0];
export const AJ2_DURATION = epDuration(D2);
export const AndrewJackson2: React.FC<{ noAudio?: boolean }> = ({ noAudio }) => <Episode data={D2} shots={SHOTS_2} noAudio={noAudio} />;
void Hop; void hs; void Ink; void Sweat; void Fall;

import React from "react";
import { useCurrentFrame as useFrame } from "remotion";
import { Episode, epDuration, makeAlign, Shot, Steps, Svg, Swap } from "../Thanksgiving3/Episode";
import { Cap, Card, Puff, QMarks, Quill, Rig, Speed, Stamp } from "../Thanksgiving3/Kit";
import { Zzz } from "../VP/Pilot";
import { Act, V } from "../VP/VKit";
import { CamK, type CK, DisasterCard, Flames, Meter, P, Plate, Smoke, Stink } from "./WKit";
import {
  ArrowSign, BandAid, BigQ, CampDavid, CellBars, Crack, Crop, CropP, CostChart, DaysBoard, DialMeter, DropIn, Dust, EvidenceTable, Feast,
  Fingerprint, Fly, Folder, Ghosts, Glints, Half, Helix, Hop, Lawsuits, LightsOff, Lineup, Mob, MuseumHall, Muzzle, Placard, PlaceCard, PlanTable,
  Podium, PopG, Portrait, Quote, ROOF_NEAR, Radar, Ropes, Shake, Sign, Steam, StorageRoom, Strikes, TVFootball, Tablecloth, Tag2, TarSweep, Thumb,
  Travel, Twinkle, Walker, Win, WaterTherm, WreckingBall, crowdRows, dinerRow, FEAST4, FZ, fz,
} from "./WH4Parts";
import DATA from "./ep/wh4.json";

/**
 * "Every White House Disaster Explained", Part 4 (VO wh4, 3:58 incl. the 2 s heading beats): Disaster 9 The Solar
 * Panels (1979-), 10 The Cessna (1994), 11 The Fence (1994), 12 The Mystery Bag (2023), 13 The East Wing (2025) and
 * the ending (callbacks to 1814, final score 42/120, sign-off). House style per production/WHD_BRIEF.md: a pack plate
 * per place, varied shot sizes, one camera move per shot, 1-frame swaps on the motivating word (listeners +4 f),
 * whole sheet drawings / rigs only, rigged walks, captions in the top/bottom bands, stamps in the empty half.
 * Quill (the original Thanksgiving Quill) talks only in his studio (meter lines + sign-off); silent in the story.
 * People not in the pack (Reagan, Clinton, Trump) are shown only through places, captions and props.
 */
const D = DATA as unknown as Parameters<typeof makeAlign>[0];
const { ln, wd } = makeAlign(D);
export const WH4_DURATION = epDuration(D);
const R = 4;
/** Frame of an absolute time `s` inside the shot that starts at line `line`. */
const T = (line: number, s: number) => Math.round((s - ln(line)) * 30);

/** Frame of word `w` (n-th occurrence) of line `i` inside its own shot (sfx timing). */
const S = (i: number, w: string, n = 0) => T(i, wd(i, w, n));
/** Camera key (CamK): zoom z centred on frame point x,y, reached over f frames. */
const k = (at: number, z: number, x = 960, y = 540, f = 8, ease?: "inOut"): CK => ({ at, z, x, y, f, ease });

/** Quill's studio (meter beats): plate framing + keyed camera (punch-ins on the meter / Quill's face). */
const StudioK: React.FC<{ dur: number; keys: CK[]; shake?: [number, number, number][]; zoom?: number; ox?: number; oy?: number; flip?: boolean; children: React.ReactNode }> =
  ({ dur, keys, shake, zoom, ox, oy, flip, children }) => (
    <CamK dur={dur} keys={keys} shake={shake}><Svg bg={<Plate n="studio" zoom={zoom} ox={ox} oy={oy} flip={flip} />}>{children}</Svg></CamK>
  );

/** Face centre (frame px) of a seated Feast diner (plate-px seat from dinerRow, drawn at the FZ framing). */
const dinerFace = (d: { x: number; y: number; h: number; flip: boolean }): [number, number] => {
  const [X, Y] = fz(d.x, d.y), H = d.h * FZ;
  return [X + (d.flip ? 0.14 : -0.14) * H, Y - 0.56 * H];
};

// ---- recurring framings
const ROOF_MID = { n: "roofSolar" as const, zoom: 1.3, ox: 960, oy: 1080 };
const PANEL_GLINTS: [number, number][] = [[690, 370], [990, 360], [1290, 345], [800, 450], [1110, 440], [1400, 420]];
// the roof panels as a prop row on the near roof (ROOF_NEAR framing: roof floor from frame y ~440 down)
const ROW = { x: 960, y: 780, h: 330 };
const UNITY_PANELS = { n: "unityRoof" as const, zoom: 1.8, ox: 1250, oy: 420 };
const uz = (x: number, y: number): [number, number] => [1250 + (x - 1250) * 1.8, 420 + (y - 420) * 1.8];
const FENCE_MID = { n: "fence" as const, zoom: 1.5, ox: 1300, oy: 980 };
const CUBBY_CLOSE = { n: "phoneCubby" as const, zoom: 2.0, ox: 1700, oy: 420 };
const CUBBY_MED = { n: "phoneCubby" as const, zoom: 1.4, ox: 1500, oy: 800 };
const WING = { n: "eastWingBefore" as const, zoom: 1.8, ox: 300, oy: 700 };
const LAWN_NIGHT_RES = { zoom: 1.5, ox: 830, oy: 520 };
const lz = (x: number, y: number, w: number, h: number): [number, number, number, number] => [830 + (x - 830) * 1.5, 520 + (y - 520) * 1.5, w * 1.5, h * 1.5];
const WINDOWS: [number, number, number, number][] = [
  ...[370, 463, 556].map((x) => [x - 2, 484, 32, 58] as [number, number, number, number]),
  [738, 505, 30, 36], [826, 500, 33, 34], [820, 594, 46, 66],
  ...[1080, 1172, 1265].map((x) => [x - 2, 484, 32, 58] as [number, number, number, number]),
  ...[370, 463, 556, 1080, 1172, 1265].map((x) => [x - 2, 589, 32, 63] as [number, number, number, number]),
];
// the residence's lit windows in the north plate (TV glow)
const TV_WIN = { zoom: 2.2, ox: 960, oy: 520 };

/** The tackle pile (sil_modern 0) at the medium fence framing: three passersby on Duran. */
const PILE = { x: 1360, y: 985, h: 360 };
const pileHead = (sx: number, sy: number): [number, number] => {
  const s = PILE.h / 935;
  return [PILE.x - (1684 * s) / 2 + sx * s, PILE.y - PILE.h + sy * s];
};

/** Protester (sil_modern 9) holding a placard at the raised fist. */
const Protester: React.FC<{ x: number; y: number; h: number; flip?: boolean; text: string[]; seed: number }> = ({ x, y, h, flip, text, seed }) => {
  const s = h / 889;
  const hx = flip ? x + (260.5 - 470) * s : x + (470 - 260.5) * s, hy = y - h + 440 * s;
  return (
    <Hop amp={h * 0.03} period={10 + (seed % 4)} at={seed}>
      <Placard x={hx} y={hy + 30 * s} text={text} w={330} s={h / 520} seed={seed} />
      <V c="wh_sil_modern" p={9} x={x} y={y} h={h} flip={flip} />
    </Hop>
  );
};

// line 73's list words collapse in the aligner ("cheesed/goated/gutted" share one time): measured from the VO envelope
// (round 4: shifted -10 s to the round-3 timing without heading gaps; the old values put every cut after the shot)
const L73 = { burned: 193.95, mobbed: 194.46, cheesed: 195.08, goated: 195.62, gutted: 196.27, rebuilt: 196.9 };

export const SHOTS: Shot[] = [
  // ================================================================ DISASTER 9: THE SOLAR PANELS
  // 0 Disaster number 9: The Solar Panels (+2 s beat)
  { a: ln(0), el: (_t, dur) => (<>
    <CamK dur={dur} keys={[k(0, 1.0), k(4, 1.18, 990, 430, 60, "inOut")]}><Svg bg={<Plate n="roofSolar" />}>
      <Glints pts={PANEL_GLINTS.slice(0, 3)} at={8} every={16} r={30} />
    </Svg></CamK>
    <DisasterCard n={9} title="The Solar Panels" />
  </>) },
  // 1 June 20th, 1979.
  { a: ln(1), el: (_t, dur) => (<>
    {/* establishing: slow push onto Carter walking out on the roof */}
    <CamK dur={dur} keys={[k(0, 1.0), k(4, 1.3, 560, 640, 55, "inOut")]}><Svg bg={<Plate n="roofSolar" />}>
      <Rig c="vp_wh_jimmy_carter" pose="1" x={360} y={1000} h={430} walk={1} />
    </Svg></CamK>
    <Cap text="June 20, 1979" />
  </>) },
  // 2 Jimmy Carter installs 32 solar panels on the White House roof to heat water.
  { a: ln(2), el: (t, dur) => {
    const n32 = t(wd(2, "32")), heat = t(wd(2, "heat"));
    return (<>
      <Steps s={[
        // under the centred name card: a slow push only (the card would sit on a face close-up)
        [0, <CamK dur={dur} keys={[k(0, 1.0), k(2, 1.15, 600, 600, 30, "inOut")]}><Svg bg={<Plate {...ROOF_MID} />}>
          <V c="wh_jimmy_carter" p={6} x={480} y={1030} h={560} stress />
        </Svg></CamK>],
        // Carter's grin close-up on "32", then push onto the glinting panel row on "solar"
        [n32, <CamK dur={dur} keys={[k(0, 1.0), k(n32, 1.5, 420, 730, 6), k(t(wd(2, "solar")) + 2, 1.3, 1000, 430, 20, "inOut")]}><Svg bg={<Plate n="roofSolar" />}>
          <Glints pts={PANEL_GLINTS} at={2} every={3} r={34} />
          <Act c="wh_jimmy_carter" x={420} y={1010} h={400} e={5} gesture={10} stress />
        </Svg></CamK>],
        // heat water: two-shot Carter + steam
        [heat, <CamK dur={dur} keys={[k(0, 1.0), k(t(wd(2, "water")), 1.45, 1000, 580, 8)]}><Svg bg={<Plate {...ROOF_MID} />}>
          <V c="wh_jimmy_carter" p={10} x={900} y={1030} h={580} />
          <Steam x={1110} y={520} s={1.0} />
        </Svg></CamK>],
      ]} />
      <Card text="Jimmy Carter" sub="President, 1977-1981" until={n32} />
      <Cap text="32 solar panels" pos="top" at={n32} until={heat} />
    </>);
  }, sfx: [[S(2, "32"), "ding", 0.12], [S(2, "heat") + 4, "sizzle", 0.07]] },
  // 3 He says that in the year 2000 they will "still be here."
  { a: ln(3), el: (t, dur) => {
    const st = t(wd(3, "still"));
    return (<>
      {/* face close-up on the grin ("2000"), then a two-shot with the quote */}
      <CamK dur={dur} keys={[k(0, 1.05, 700, 600), k(t(wd(3, "2000")) - 2, 1.75, 560, 590, 6), k(st - 2, 1.2, 960, 600, 10, "inOut")]}><Svg bg={<Plate {...ROOF_MID} />}>
        <Act c="wh_jimmy_carter" x={540} y={1030} h={580} e={[[0, 0], [t(wd(3, "2000")), 5]]} talk={[st, dur]} gesture={10} stress />
        <Quote x={1330} y={690} w={760} lines={["“Still be here.”"]} at={st} size={86} by="- Carter, 1979" />
      </Svg></CamK>
      <Cap text="In the year 2000..." pos="top" at={t(wd(3, "year"))} until={st} />
    </>);
  } },
  // 4 In 1986, under Ronald Reagan, the roof is resurfaced and the panels come off.
  { a: ln(4), el: (t, dur) => {
    const rf = t(wd(4, "roof")), co = t(wd(4, "come"));
    return (<>
      <Steps s={[
        [0, <CamK dur={dur} keys={[k(0, 1.15, 960, 470), k(4, 1.0, 960, 540, 60, "inOut")]}><Svg bg={<Plate n="roofSolar" grade="dusk" />} /></CamK>],
        // down to the tar sweep, back up to the panel row, pull out as it is yanked away
        [rf, <CamK dur={dur} keys={[k(0, 1.0), k(t(wd(4, "resurfaced")) - 2, 1.25, 960, 760, 10, "inOut"), k(co - 4, 1.3, 960, 620, 4), k(co + 4, 1.0, 960, 540, 16, "inOut")]} shake={[[co, 8, 6]]}><Svg bg={<Plate {...ROOF_NEAR} />}>
          <TarSweep at={t(wd(4, "resurfaced"))} frames={18} y0={440} y1={1080} />
          <Fly at={co} frames={14} dx={0} dy={-1100} cx={ROW.x} cy={ROW.y} ease="in">
            <Ropes x0={ROW.x - 380} x1={ROW.x + 380} y={ROW.y - ROW.h + 40} />
            <V c="wh_props_1974" p={14} x={ROW.x} y={ROW.y} h={ROW.h} />
          </Fly>
        </Svg></CamK>],
      ]} />
      <Cap text="1986" at={t(wd(4, "1986"))} until={t(wd(4, "under"))} />
      <Cap text="Under Ronald Reagan" at={t(wd(4, "under"))} until={rf} />
    </>);
  }, sfx: [[S(4, "resurfaced"), "scribble", 0.1], [S(4, "come"), "whoosh", 0.18], [S(4, "come"), "rattle", 0.2]] },
  // 5 They don't go back on.  6 Where did they go?
  { a: ln(5), el: (t, dur) => {
    const wh = T(5, wd(6, "where")), go = T(5, wd(6, "go"));
    return (
      // gentle push on the empty outlines, then Quill's side glance close-up on "where"
      <CamK dur={dur} keys={[k(0, 1.0), k(4, 1.15, 1100, 760, 24, "inOut"), k(wh - 2, 1.8, 1560, 760, 6)]}><Svg bg={<Plate {...ROOF_NEAR} />}>
        <rect x={0} y={440} width={1920} height={640} fill="#2e2c2c" opacity={0.75} />
        <Ghosts rects={[[640, 740, 230, 60], [920, 730, 520, 60]]} />
        <Swap t={wh} a={<Quill pose="deadpan_wings_folded" x={1560} y={1010} h={420} />} b={<Quill pose="nervous_side_glance" x={1560} y={1010} h={420} />} />
        <QMarks x={1560} y={560} at={go} spread={170} />
      </Svg></CamK>
    );
  } },
  // 7 Into storage.
  { a: ln(7), el: (_t, dur) => (
    // close on the crate landing, then pull back to reveal the storage room
    <CamK dur={dur} keys={[k(0, 1.5, 960, 720), k(8, 1.6, 960, 740, 3), k(14, 1.0, 960, 540, 20, "inOut")]} shake={[[8, 8, 10]]}><Svg bg={<StorageRoom />}>
      <Dust x={960} y={900} at={8} s={0.4} n={7} />
      <DropIn at={2} frames={6}>
        <V c="wh_props_1974" p={15} x={960} y={930} h={380} />
        <g transform="rotate(-3 900 700)"><rect x={810} y={668} width={180} height={64} fill="#f4f1ea" stroke="#1d1712" strokeWidth={5} />
          <text x={900} y={712} textAnchor="middle" fontFamily="Montserrat, sans-serif" fontWeight={800} fontSize={30} fill="#1d1712">W.H. SOLAR</text></g>
      </DropIn>
    </Svg></CamK>
  ), sfx: [[8, "thud", 0.18], [8, "rattle", 0.1]] },
  // 8 Then Unity College in Maine got them, and in 1992 put sixteen of them on its cafeteria roof.
  { a: ln(8), el: (t, dur) => {
    const sx = t(wd(8, "sixteen")), gt = t(wd(8, "got"));
    const pts: [number, number][] = Array.from({ length: 16 }, (_, i) => uz(1000 + (i % 8) * 64 + Math.floor(i / 8) * 22, 345 + Math.floor(i / 8) * 70 + (i % 8) * 6));
    return (<>
      <Steps s={[
        // the crate lands at the college -> glide up to the cafeteria roof on "1992"
        [0, <CamK dur={dur} keys={[k(0, 1.0), k(gt - 2, 1.5, 620, 860, 6), k(t(wd(8, "1992")), 1.15, 1100, 560, 24, "inOut")]} shake={[[gt + 6, 8, 8]]}><Svg bg={<Plate n="unityRoof" />}>
          <V c="wh_props_1974" p={11} x={1480} y={1010} h={300} />
          <Dust x={560} y={975} at={gt + 6} s={0.25} n={7} />
          <DropIn at={gt} frames={6}><V c="wh_props_1974" p={15} x={560} y={1000} h={220} /></DropIn>
        </Svg></CamK>],
        [sx, <CamK dur={dur} keys={[k(0, 1.0), k(sx + 2, 1.3, 960, 480, 24, "inOut")]}><Svg bg={<Plate {...UNITY_PANELS} />}>
          <Glints pts={pts} at={2} every={2} r={26} />
        </Svg></CamK>],
      ]} />
      <Cap text="Unity College, Maine" pos="top" at={t(wd(8, "unity"))} until={t(wd(8, "1992"))} />
      <Cap text="1992" pos="top" at={t(wd(8, "1992"))} until={sx} />
      <Cap text="16 panels" pos="top" at={sx} />
    </>);
  }, sfx: [[S(8, "got") + 6, "thud", 0.15], [S(8, "sixteen"), "ding", 0.12]] },
  // 9 Heating water.
  { a: ln(9), el: (_t, dur) => (
    <CamK dur={dur} keys={[k(0, 1.05), k(2, 1.3, 700, 420, 30, "inOut")]}><Svg bg={<Plate {...UNITY_PANELS} />}>
      <Steam x={uz(905, 315)[0]} y={uz(905, 315)[1]} s={1.1} />
      <Steam x={uz(1520, 330)[0]} y={uz(1520, 330)[1]} s={0.9} n={2} />
    </Svg></CamK>
  ), sfx: [[0, "sizzle", 0.06]] },
  // 10 For students.
  { a: ln(10), el: (_t, dur) => (
    <CamK dur={dur} keys={[k(0, 1.0), k(2, 1.3, 420, 780, 34, "inOut")]}><Svg bg={<Plate n="unityRoof" />}>
      <Rig c="vp_wh_sil_modern" pose="7" x={330} y={905} h={300} walk={1} />
      <Rig c="vp_wh_sil_modern" pose="8" x={110} y={940} h={300} walk={1} />
      <Rig c="vp_wh_sil_modern" pose="7" x={600} y={1010} h={360} walk={1} />
    </Svg></CamK>
  ) },
  // 11 One panel later went to the Smithsonian.
  { a: ln(11), el: (t, dur) => (<>
    {/* reveal: start close on the panel in its case, pull back to the museum hall */}
    <CamK dur={dur} keys={[k(0, 1.8, 880, 660), k(t(wd(11, "went")), 1.0, 960, 540, 24, "inOut")]}><Svg bg={<MuseumHall />}>
      <V c="wh_props_1974" p={12} x={860} y={900} h={600} />
      <V c="wh_props_1974" p={13} x={905} y={750} h={190} />
      <path d="M 700 420 L 760 420 L 680 700 L 620 700 Z" fill="#fff" opacity={0.25} />
    </Svg></CamK>
    <Cap text="The Smithsonian" at={t(wd(11, "smithsonian"))} />
  </>), amb: [["crowd", 0.06]] },
  // 12 So technically, they did make it to the year 2000.
  { a: ln(12), el: (t, dur) => (<>
    {/* Quill's deadpan close-up on "technically", ease out to include the YEAR 2000 tag */}
    <CamK dur={dur} keys={[k(0, 1.04), k(t(wd(12, "technically")), 1.7, 1450, 780, 8), k(t(wd(12, "2000")) - 2, 1.35, 1400, 640, 10, "inOut")]}><Svg bg={<MuseumHall />}>
      <V c="wh_props_1974" p={12} x={860} y={900} h={600} />
      <V c="wh_props_1974" p={13} x={905} y={750} h={190} />
      <path d="M 700 420 L 760 420 L 680 700 L 620 700 Z" fill="#fff" opacity={0.25} />
      <Quill pose="deadpan_wings_folded" x={1450} y={1000} h={380} />
      <Tag2 x={1440} y={520} text="YEAR 2000" at={t(wd(12, "2000"))} size={70} rot={-6} />
    </Svg></CamK>
    <Cap text="Technically" pos="top" at={t(wd(12, "technically"))} until={t(wd(12, "2000"))} />
  </>), amb: [["crowd", 0.06]], sfx: [[S(12, "2000"), "pop", 0.1]] },
  // 13 Just not on the White House.
  { a: ln(13), el: (t, dur) => (<>
    <CamK dur={dur} keys={[k(0, 1.0), k(t(wd(13, "on")), 1.6, 420, 760, 8)]}><Svg bg={<Plate {...ROOF_NEAR} />}>
      <rect x={0} y={440} width={1920} height={640} fill="#2e2c2c" opacity={0.75} />
      <Ghosts rects={[[640, 740, 230, 60], [920, 730, 520, 60]]} />
      <Quill pose="deadpan_wings_folded" x={420} y={1010} h={420} />
    </Svg></CamK>
    <Stamp lines={["NOT ON THE", "WHITE HOUSE"]} at={t(wd(13, "not"))} x={1330} y={290} rot={-8} variant="dark" />
  </>) },
  // 14 Damage Meter: zero.
  { a: ln(14), el: (t, dur) => {
    const zr = t(wd(14, "zero"));
    return (
      <StudioK dur={dur} keys={[k(0, 1.0), k(t(wd(14, "meter")), 1.4, 1260, 620, 8), k(zr, 1.55, 1260, 640, 4)]}>
        <Quill pose="speaking_facing_right" x={480} y={1010} h={540} talk />
        <Meter x={1260} y={700} w={840} score={0} at={Math.max(0, zr - 12)} />
      </StudioK>
    );
  }, sfx: [[S(14, "zero") - 12, "rattle", 0.1]] },
  // 15 Water: briefly lukewarm.
  { a: ln(15), el: (t, dur) => (
    // the thermometer on "briefly", then Quill's deadpan face after "lukewarm"
    <StudioK dur={dur} zoom={1.5} ox={1630} oy={900} keys={[k(0, 1.0), k(t(wd(15, "briefly")) - 2, 1.8, 1500, 330, 8), k(t(wd(15, "lukewarm")) + 9, 1.6, 640, 670, 5)]}>
      <Quill pose="deadpan_wings_folded" x={640} y={1050} h={620} talk />
      <WaterTherm x={1630} y={528} s={0.95} warmAt={t(wd(15, "briefly"))} coolAt={t(wd(15, "lukewarm")) + 18} />
      <Tag2 x={1630} y={130} text="LUKEWARM" at={t(wd(15, "lukewarm"))} size={70} rot={-5} />
    </StudioK>
  ), sfx: [[S(15, "lukewarm"), "pop", 0.1]] },

  // ================================================================ DISASTER 10: THE CESSNA
  // 16 Disaster number 10: The Cessna (+2 s beat)
  { a: ln(16), el: (_t, dur) => (<>
    <CamK dur={dur} keys={[k(0, 1.0), k(4, 1.15, 960, 480, 50, "inOut")]}><Svg bg={<Plate n="southLawnNight" />}>
      <Twinkle pts={[[160, 60], [470, 150], [900, 90], [1300, 40], [1700, 110], [640, 60]]} />
    </Svg></CamK>
    <DisasterCard n={10} title="The Cessna" />
  </>), amb: [["night", 0.08]] },
  // 17 September 12th, 1994, 1:49 in the morning.
  { a: ln(17), el: (t, dur) => {
    const tm = t(wd(17, "149"));
    return (<>
      {/* glide over the night sky, push onto the radar as the blip appears */}
      <CamK dur={dur} keys={[k(0, 1.0), k(4, 1.12, 800, 600, 50, "inOut"), k(tm - 4, 1.8, 1700, 860, 8)]}><Svg bg={<Plate n="nightRadar" />}>
        <Radar cx={1752} cy={896} r={135} blip={[1690, 850]} blipAt={tm} />
      </Svg></CamK>
      <Cap text="September 12, 1994" pos="top" until={tm} />
      <Cap text="1:49 a.m." pos="top" at={tm} />
    </>);
  }, amb: [["night", 0.08]], sfx: [[S(17, "149"), "ding", 0.12]] },
  // 18 A man named Frank Corder takes a Cessna 150 from an airport in Maryland, flies it to Washington, and crashes it onto the South Lawn.
  { a: ln(18), el: (t, dur) => {
    const cs = t(wd(18, "cessna")), fl = t(wd(18, "flies")), cr = t(wd(18, "crashes")), lw = t(wd(18, "lawn"));
    return (<>
      <Steps s={[
        // close on the pilot's face on his name, following him as he walks
        [0, <CamK dur={dur} keys={[k(0, 1.0), k(t(wd(18, "frank")) - 2, 1.45, 1060, 500, 10), k(t(wd(18, "corder")), 1.45, 940, 500, 22, "inOut")]}><Svg bg={<Plate n="nightRadar" zoom={1.6} ox={960} oy={200} />}>
          <circle cx={1060} cy={520} r={300} fill="#f1ead0" stroke="#1d1712" strokeWidth={6} /><circle cx={980} cy={440} r={46} fill="#ddd3b3" /><circle cx={1180} cy={610} r={30} fill="#ddd3b3" />
          <Travel at={0} frames={cs} dx={-260} bump={3}><Crop c="pilot" x={1150} y={760} h={420} /></Travel>
        </Svg></CamK>],
        // track the plane across the sky
        [cs, <CamK dur={dur} keys={[k(0, 1.0), k(cs, 1.35, 1450, 420, 1), k(cs + 2, 1.35, 700, 420, fl - cs - 4, "inOut")]}><Svg bg={<Plate n="nightRadar" />}>
          <Travel at={cs} frames={fl - cs} dx={-900} dy={60}><V c="wh_props_1974" p={7} x={1500} y={330} h={110} /></Travel>
          <Radar cx={1752} cy={896} r={135} blip={[1700, 840]} blipAt={cs} />
        </Svg></CamK>],
        // follow the dive
        [fl, <CamK dur={dur} keys={[k(0, 1.0), k(fl, 1.3, 1450, 450, 1), k(fl + 2, 1.3, 1000, 800, cr - fl - 2, "inOut")]}><Svg bg={<Plate n="nightRadar" />}>
          <Fly at={fl} frames={cr - fl} dx={-560} dy={460} rot={-12} cx={1500} cy={380} ease="inout"><V c="wh_props_1974" p={7} x={1500} y={420} h={120} /></Fly>
        </Svg></CamK>],
        // wide lawn -> slam close-up on the impact -> settle
        [cr, <CamK dur={dur} keys={[k(0, 1.0), k(lw - 8, 1.35, 900, 740, 8), k(lw, 1.8, 880, 780, 4), k(lw + 16, 1.4, 880, 700, 14, "inOut")]} shake={[[lw, 14, 16]]}><Svg bg={<Plate n="southLawnNight" />}>
          <Shake at={lw} until={lw + 10} amp={10}>
            <Swap t={lw} a={<Fly at={cr} frames={lw - cr} dx={-820} dy={600} rot={-18} cx={1700} cy={200} ease="in"><g transform="rotate(-16 1700 200)"><V c="wh_props_1974" p={7} x={1700} y={250} h={150} /></g></Fly>}
              b={<V c="wh_props_1974" p={5} x={880} y={840} h={170} />} />
          </Shake>
          <Dust x={880} y={830} at={lw} s={0.6} n={8} color="#8a8a80" />
        </Svg></CamK>],
      ]} />
      <Cap text="Frank Corder" pos="top" at={t(wd(18, "frank"))} until={cs} />
      <Cap text="Cessna 150" pos="top" at={cs} until={t(wd(18, "from"))} />
      <Cap text="From Maryland" pos="top" at={t(wd(18, "maryland"))} until={fl} />
      <Cap text="Washington" pos="top" at={t(wd(18, "washington"))} until={cr} />
      <Cap text="The South Lawn" pos="top" at={lw} />
    </>);
  }, amb: [["night", 0.08]], sfx: [[S(18, "cessna") + 8, "plane", 0.35], [S(18, "lawn") - 14, "whoosh", 0.25], [S(18, "lawn"), "crash", 0.55], [S(18, "lawn"), "thud", 0.2], [S(18, "lawn") + 2, "debris", 0.3]] },
  // 19 He is killed. (quiet, respectful beat: the wreck from a distance, no gag)
  { a: ln(19), el: (_t, dur) => (
    <CamK dur={dur} keys={[k(0, 1.0), k(2, 1.25, 880, 760, 32, "inOut")]} drift={0}><Svg bg={<Plate n="southLawnNight" />}>
      <V c="wh_props_1974" p={5} x={880} y={840} h={170} />
      <Smoke x={880} y={800} s={0.45} color="#6a6560" n={4} />
      <rect width={1920} height={1080} fill="#0b0f1c" opacity={0.25} />
    </Svg></CamK>
  ), amb: [["night", 0.08]] },
  // 20 No one else is hurt.
  { a: ln(20), el: (t, dur) => (
    // reveal: from the wreck out to the people running in
    <CamK dur={dur} keys={[k(0, 1.3, 880, 760), k(t(wd(20, "one")), 1.0, 960, 540, 24, "inOut")]}><Svg bg={<Plate n="southLawnNight" />}>
      <V c="wh_props_1974" p={5} x={880} y={840} h={170} />
      <Smoke x={880} y={800} s={0.45} color="#6a6560" n={4} />
      <Rig c="vp_wh_sil_modern" pose="10" x={260} y={900} h={280} walk={1.2} />
      <Rig c="vp_wh_sil_modern" pose="10" x={1680} y={930} h={300} flip walk={-1.2} />
    </Svg></CamK>
  ), amb: [["night", 0.08]], sfx: [[S(20, "else"), "siren", 0.1]] },
  // 21 President Clinton isn't in the house.
  { a: ln(21), el: (t, dur) => (<>
    <CamK dur={dur} keys={[k(0, 1.0), k(t(wd(21, "isn't")) - 2, 1.3, 960, 580, 10, "inOut")]}><Svg bg={<Plate n="southLawnNight" {...LAWN_NIGHT_RES} />}>
      <LightsOff rects={WINDOWS.map(([x, y, w, h]) => lz(x, y, w, h))} at={t(wd(21, "isn't"))} every={2} />
    </Svg></CamK>
    <Cap text="President Clinton" pos="top" until={t(wd(21, "isn't"))} />
    <Cap text="Not home" pos="top" at={t(wd(21, "isn't"))} />
  </>), amb: [["night", 0.08]], sfx: [[S(21, "isn't"), "type_tick", 0.25], [S(21, "isn't") + 8, "type_tick", 0.2]] },
  // 22 The family is staying across the street at Blair House.
  { a: ln(22), el: (t, dur) => (<>
    {/* push onto the window with the sleeping Zzz on "staying", glide out over the house on "Blair" */}
    <CamK dur={dur} keys={[k(0, 1.0), k(t(wd(22, "staying")) - 2, 1.6, 880, 430, 10), k(t(wd(22, "blair")), 1.1, 960, 480, 24, "inOut")]}><Svg bg={<Plate n="blairHouse" grade="night" />}>
      {[[565, 228], [828, 228], [1088, 228], [1338, 228], [565, 398], [1338, 398]].map(([x, y], i) => <rect key={i} x={x} y={y} width={78} height={90} fill="#ffd77a" opacity={0.55} />)}
      <Zzz x={880} y={400} at={t(wd(22, "staying"))} />
    </Svg></CamK>
    <Cap text="Across the street" pos="top" at={t(wd(22, "across"))} until={t(wd(22, "blair"))} />
    <Cap text="Blair House" pos="top" at={t(wd(22, "blair"))} />
  </>), amb: [["night", 0.08]] },
  // 23 The plane damages the base of the Jackson Magnolia, a tree that legend says Andrew Jackson planted.
  { a: ln(23), el: (t, dur) => {
    const dm = t(wd(23, "damages")), lg = t(wd(23, "legend")), an = t(wd(23, "andrew"));
    return (<>
      <Steps s={[
        // punch onto the wreck at the trunk, pull back to the whole tree
        [0, <CamK dur={dur} keys={[k(0, 1.0), k(dm - 2, 1.5, 780, 860, 4), k(t(wd(23, "jackson")), 1.1, 620, 620, 20, "inOut")]} shake={[[dm, 10, 10]]}><Svg bg={<Plate n="southLawnNight" zoom={1.6} ox={300} oy={820} />}>
          <V c="wh_props_1974" p={1} x={560} y={960} h={700} />
          <Shake at={dm} until={dm + 8} amp={6}><V c="wh_props_1974" p={5} x={860} y={985} h={210} /></Shake>
          {[0, 1, 2, 3].map((i) => <Fly key={i} at={dm + i * 5} frames={40} dx={(i % 2 ? 1 : -1) * 90} dy={420} rot={200} cx={420 + i * 90} cy={420}><ellipse cx={420 + i * 90} cy={420 + (i % 2) * 60} rx={22} ry={12} fill="#4c8a3c" stroke="#1d1712" strokeWidth={4} /></Fly>)}
        </Svg></CamK>],
        // Jackson's proud face on his name, then Jackson + his tree on "planted"
        [lg, <CamK dur={dur} keys={[k(0, 1.0), k(an - 2, 1.7, 720, 580, 8), k(t(wd(23, "planted")), 1.25, 950, 640, 14, "inOut")]}><Svg bg={<Plate n="southLawn" grade="sepia" zoom={1.3} ox={960} oy={900} />}>
          <Act c="wh_andrew_jackson" x={720} y={1010} h={560} e={5} gesture={10} stress />
          <V c="wh_props_1974" p={1} x={1180} y={1010} h={300} />
        </Svg></CamK>],
      ]} />
      <Cap text="The Jackson Magnolia" pos="top" at={t(wd(23, "jackson"))} until={lg} />
      <Cap text="Legend says..." pos="top" at={lg} until={an} />
      <Cap text="Andrew Jackson" pos="top" at={an} />
    </>);
  }, amb: [["night", 0.07]], sfx: [[S(23, "damages"), "thud", 0.15], [S(23, "damages"), "wood_crack", 0.35]] },
  // 24 Days Since Last Disaster: reset to zero.
  { a: ln(24), el: (t, dur) => (
    // push onto the board as it resets, cut to Quill's nervous face on "zero"
    <StudioK dur={dur} zoom={1.35} ox={1920} oy={900} flip keys={[k(0, 1.0), k(t(wd(24, "reset")) - 4, 1.55, 420, 520, 8), k(t(wd(24, "zero")) + 2, 1.6, 1320, 690, 4)]}>
      <DaysBoard x={391} y={566} w={560} from={["2", "9", "7"]} to={["0", "0", "0"]} at={t(wd(24, "reset"))} flash={t(wd(24, "zero"))} />
      <Quill pose="nervous_side_glance" x={1320} y={1050} h={600} talk />
    </StudioK>
  ), sfx: [[S(24, "reset"), "rattle", 0.2], [S(24, "zero"), "ding", 0.12]] },
  // 25 Damage Meter: three.
  { a: ln(25), el: (t, dur) => {
    const th = t(wd(25, "three"));
    return (
      <StudioK dur={dur} zoom={1.3} ox={700} oy={600} keys={[k(0, 1.0), k(t(wd(25, "meter")), 1.35, 800, 600, 8), k(th + 12, 1.6, 1580, 720, 5)]}>
        <Meter x={800} y={700} w={1000} score={3} at={Math.max(0, th - 12)} />
        <Quill pose="deadpan_wings_folded" x={1580} y={1060} h={560} talk />
      </StudioK>
    );
  }, sfx: [[S(25, "three") - 12, "rattle", 0.12]] },

  // ================================================================ DISASTER 11: THE FENCE
  // 26 Disaster number 11: The Fence (+2 s beat)
  { a: ln(26), el: (_t, dur) => (<>
    <CamK dur={dur} keys={[k(0, 1.0), k(4, 1.15, 960, 560, 55, "inOut")]}><Svg bg={<Plate n="fence" />}>
      <Rig c="vp_wh_sil_modern" pose="8" x={300} y={930} h={330} walk={1} />
      <Rig c="vp_wh_sil_modern" pose="7" x={1560} y={965} h={345} flip walk={-1} />
    </Svg></CamK>
    <DisasterCard n={11} title="The Fence" />
  </>), amb: [["crowd", 0.05]] },
  // 27 Six weeks later.  28 October 29th, 1994.
  { a: ln(27), el: (t, dur) => {
    const oc = T(27, wd(28, "october"));
    return (<>
      {/* lateral glide along the fence (establishing) */}
      <CamK dur={dur} keys={[k(0, 1.2, 800, 600), k(2, 1.2, 1120, 600, dur - 6, "inOut")]}><Svg bg={<Plate n="fence" zoom={1.2} ox={960} oy={1000} />}>
        <Rig c="vp_wh_sil_modern" pose="8" x={1500} y={960} h={380} flip walk={-1} />
        <Rig c="vp_wh_sil_modern" pose="7" x={200} y={990} h={390} walk={1} />
      </Svg></CamK>
      <Cap text="Six weeks later" until={oc} />
      <Cap text="October 29, 1994" at={oc} />
    </>);
  }, amb: [["crowd", 0.05]] },
  // 29 A man named Francisco Martin Duran stands on the sidewalk on Pennsylvania Avenue and fires 29 rounds at the White House with a semi-automatic rifle.
  { a: ln(29), el: (t, dur) => {
    const sd = t(wd(29, "stands")), fi = t(wd(29, "fires"));
    // the muzzle of the silhouette's gun (sprite px 0,120) at the medium framing
    const s = 430 / 856, mx = 1450 - (585 * s) / 2 + 4, my = 965 - 430 + 338 * s;
    return (<>
      <Steps s={[
        [0, <CamK dur={dur} keys={[k(0, 1.0), k(t(wd(29, "francisco")), 1.25, 960, 620, 30, "inOut")]}><Svg bg={<Plate n="fence" />}>
          <Rig c="vp_wh_sil_modern" pose="8" x={500} y={940} h={330} walk={1} />
          <Rig c="vp_wh_sil_modern" pose="7" x={1300} y={970} h={345} flip walk={-1} />
        </Svg></CamK>],
        // close on Duran -> slam onto the muzzle as he fires -> pull back to the passerby fleeing
        [sd, <CamK dur={dur} keys={[k(0, 1.0), k(sd, 1.0, 960, 540, 1), k(sd + 2, 1.6, 1470, 650, 10), k(fi - 2, 1.9, 1390, 680, 4), k(t(wd(29, "rounds")), 1.35, 1350, 650, 16, "inOut")]} shake={[[fi, 10, 12], [t(wd(29, "rounds")), 8, 6], [t(wd(29, "semi")), 8, 6]]}><Svg bg={<Plate {...FENCE_MID} />}>
          <V c="wh_sil_modern" p={1} x={1450} y={965} h={430} />
          <Muzzle x={mx} y={my} h={70} at={fi} until={t(wd(29, "rifle")) + 12} />
          <Rig c="vp_wh_sil_modern" pose="8" x={1700} y={1000} h={440} walk={2.5} at={fi + R} />
        </Svg></CamK>],
      ]} />
      <Cap text="Francisco Martin Duran" pos="top" at={t(wd(29, "francisco"))} until={sd} />
      <Cap text="Pennsylvania Avenue" pos="top" at={t(wd(29, "pennsylvania"))} until={t(wd(29, "29"))} />
      <Cap text="29 rounds" pos="top" at={t(wd(29, "29"))} />
    </>);
  }, amb: [["crowd", 0.05]], sfx: [[S(29, "fires"), "gunburst", 0.45], [S(29, "29") + 3, "gunburst", 0.4], [S(29, "rounds"), "gunburst", 0.4], [S(29, "white"), "gunburst", 0.35],
    [S(29, "semi"), "gunburst", 0.35], [S(29, "rifle") - 8, "gunburst", 0.3], [S(29, "fires") + R, "stampede", 0.15]] },
  // 30 Bullets hit the stone wall and a window near the West Wing.
  { a: ln(30), el: (t, dur) => {
    const ht = t(wd(30, "hit")), wn = t(wd(30, "window"));
    return (<>
      <CamK dur={dur} keys={[k(0, 1.0), k(ht, 1.15, 1200, 540, 6), k(wn - 2, 1.5, 1190, 520, 4)]} shake={[[ht, 6, 6], [ht + 8, 6, 6], [ht + 16, 6, 6], [wn, 8, 8]]}><Svg bg={<Plate n="north" zoom={2.0} ox={1400} oy={560} />}>
        <Strikes pts={[[1100, 410], [1290, 600], [960, 640], [1290, 360], [1110, 720], [1480, 640]]} at={ht} every={4} s={1.7} />
        <Crack x={1190} y={470} at={wn} s={1.6} />
      </Svg></CamK>
      <Cap text="Near the West Wing" pos="top" at={t(wd(30, "west"))} />
    </>);
  }, sfx: [[0, "gunburst", 0.25], [S(30, "hit"), "crumble", 0.25], [S(30, "hit") + 8, "debris", 0.2], [S(30, "window"), "glass", 0.4]] },
  // 31 Then three passersby tackle him.
  { a: ln(31), el: (t, dur) => {
    const th = t(wd(31, "three")), tk = t(wd(31, "tackle"));
    const s = 430 / 856, mx = 1450 - (585 * s) / 2 + 4, my = 965 - 430 + 338 * s;
    return (<>
      <Steps s={[
        [0, <CamK dur={dur} keys={[k(0, 1.3, 1400, 650)]}><Svg bg={<Plate {...FENCE_MID} />}>
          <V c="wh_sil_modern" p={1} x={1450} y={965} h={430} />
          <Muzzle x={mx} y={my} h={70} at={0} until={th} />
        </Svg></CamK>],
        // run with the three passersby
        [th, <CamK dur={dur} keys={[k(0, 1.0), k(th, 1.25, 600, 720, 1), k(th + 2, 1.3, 1000, 720, tk - th - 2, "inOut")]}><Svg bg={<Plate n="fence" zoom={1.5} ox={500} oy={980} />}>
          <Rig c="vp_wh_sil_modern" pose="10" x={300} y={990} h={430} walk={2} at={th} />
          <Rig c="vp_wh_sil_modern" pose="7" x={620} y={1010} h={440} walk={3} at={th} />
          <Rig c="vp_wh_sil_modern" pose="10" x={900} y={1000} h={420} walk={2} at={th} />
        </Svg></CamK>],
        // slam onto the tackle, settle
        [tk, <CamK dur={dur} keys={[k(0, 1.0), k(tk, 1.15, 1360, 800, 1), k(tk + 1, 1.6, 1360, 800, 4), k(tk + 14, 1.3, 1300, 760, 16, "inOut")]} shake={[[tk + 1, 12, 14]]}><Svg bg={<Plate {...FENCE_MID} />}>
          <Crop c="tackle" x={PILE.x} y={PILE.y} h={PILE.h} shake={3} />
          <Puff x={PILE.x} y={PILE.y} at={tk + 1} />
          <Speed x={PILE.x - 380} y={PILE.y - 180} at={tk} frames={5} dir={1} />
        </Svg></CamK>],
      ]} />
      <Cap text="Three passersby" pos="top" at={t(wd(31, "passersby"))} until={tk} />
    </>);
  }, amb: [["crowd", 0.05]], sfx: [[0, "gunburst", 0.3], [S(31, "three"), "stampede", 0.25], [S(31, "tackle") + 1, "thud", 0.3], [S(31, "tackle") + 1, "debris", 0.3]] },
  // 32 Harry Rakosky, Robert Haines and Kenneth Davis.
  { a: ln(32), el: (t, dur) => {
    const rb = t(wd(32, "robert")), kn = t(wd(32, "kenneth"));
    const h1 = pileHead(318, 60), h2 = pileHead(805, 0), h3 = pileHead(1310, 110);
    return (<>
      {/* cut from hero to hero on each name */}
      <CamK dur={dur} keys={[k(0, 1.6, h1[0], h1[1] + 70), k(rb - 2, 1.6, h2[0], h2[1] + 70, 6), k(kn - 2, 1.6, h3[0], h3[1] + 70, 6)]}><Svg bg={<Plate {...FENCE_MID} />}>
        <Crop c="tackle" x={PILE.x} y={PILE.y} h={PILE.h} bob />
        <Glints pts={[[h1[0], h1[1] - 40]]} at={2} r={56} />
        <Glints pts={[[h2[0], h2[1] - 40]]} at={rb} r={56} />
        <Glints pts={[[h3[0], h3[1] - 40]]} at={kn} r={56} />
      </Svg></CamK>
      <Cap text="Harry Rakosky" pos="top" until={rb} />
      <Cap text="Robert Haines" pos="top" at={rb} until={kn} />
      <Cap text="Kenneth Davis" pos="top" at={kn} />
    </>);
  }, amb: [["crowd", 0.05]], sfx: [[2, "ding", 0.1], [S(32, "robert"), "ding", 0.1], [S(32, "kenneth"), "ding", 0.1]] },
  // 33 No one is hurt.
  { a: ln(33), el: (t, dur) => (
    <CamK dur={dur} keys={[k(0, 1.0), k(t(wd(33, "one")), 1.3, 1300, 820, 24, "inOut")]}><Svg bg={<Plate n="fence" />}>
      <Crop c="tackle" x={1420} y={955} h={240} bob />
      <Rig c="vp_wh_sil_modern" pose="10" x={560} y={950} h={300} walk={2} />
    </Svg></CamK>
  ), amb: [["crowd", 0.05]], sfx: [[4, "siren", 0.12]] },
  // 34 The President is in the residence, watching football.
  { a: ln(34), el: (t, dur) => {
    const wt = t(wd(34, "watching"));
    const fl = (f: number) => 0.55 + (Math.floor(f / 3) % 3) * 0.15;
    return (<>
      <Steps s={[
        // push into the flickering window...
        [0, <CamK dur={dur} keys={[k(0, 1.0), k(t(wd(34, "residence")) - 6, 1.4, 760, 480, 16, "inOut")]}><Svg bg={<Plate n="north" {...TV_WIN} />}>
          <TVGlow fl={fl} />
        </Svg></CamK>],
        // ...and onto the TV
        [wt, <CamK dur={dur} keys={[k(0, 1.0), k(t(wd(34, "football")) - 2, 1.3, 960, 480, 10)]}><Svg bg={<TVFootball at={wt} />} /></CamK>],
      ]} />
      <Cap text="The residence" pos="top" at={t(wd(34, "residence"))} until={wt} />
    </>);
  }, sfx: [[S(34, "football"), "cheer", 0.15]] },
  // 35 Duran is sentenced to 40 years in prison.
  { a: ln(35), el: (t, dur) => {
    const sn = t(wd(35, "sentenced"));
    return (<>
      <CamK dur={dur} keys={[k(0, 1.0), k(sn + 6, 1.35, 960, 520, 4), k(t(wd(35, "years")), 1.15, 960, 540, 20, "inOut")]} shake={[[sn + 8, 8, 10]]}><Svg bg={<rect width={1920} height={1080} fill="#4c5058" />}>
        <rect y={880} width={1920} height={200} fill="#3b3e44" />
        <V c="wh_sil_modern" p={9} x={960} y={890} h={600} />
        <CellBars at={sn} />
      </Svg></CamK>
      <Cap text="40 years" at={t(wd(35, "40"))} />
    </>);
  }, sfx: [[S(35, "sentenced") + 8, "thud", 0.12], [S(35, "sentenced") + 8, "clang", 0.35]] },
  // 36 Damage Meter: two.
  { a: ln(36), el: (t, dur) => {
    const tw = t(wd(36, "two"));
    return (
      <StudioK dur={dur} flip keys={[k(0, 1.0), k(Math.max(1, tw - 12), 1.35, 700, 620, 8), k(tw + 8, 1.6, 1480, 660, 4)]}>
        <Meter x={700} y={700} w={820} score={2} at={Math.max(0, tw - 12)} />
        <Quill pose="speaking_facing_right" x={1440} y={1010} h={520} flip talk />
      </StudioK>
    );
  }, sfx: [[S(36, "two") - 12, "rattle", 0.1]] },
  // 37 Bystanders: ten out of ten.
  { a: ln(37), el: (t, dur) => {
    const tn = t(wd(37, "ten"));
    return (
      <StudioK dur={dur} zoom={1.2} ox={1300} oy={700} keys={[k(0, 1.0), k(tn - 12, 1.35, 1240, 600, 8), k(t(wd(37, "out")), 1.6, 400, 680, 4)]}>
        <Quill pose="speaking_facing_right" x={420} y={1060} h={620} talk />
        <Meter x={1240} y={680} w={900} score={10} title="BYSTANDERS" at={Math.max(0, tn - 10)} />
      </StudioK>
    );
  }, sfx: [[S(37, "ten") - 10, "rattle", 0.1], [S(37, "ten"), "applause", 0.18], [S(37, "ten", 1), "cheer", 0.12]] },

  // ================================================================ DISASTER 12: THE MYSTERY BAG
  // 38 Disaster number 12: The Mystery Bag (+2 s beat)
  { a: ln(38), el: (_t, dur) => (<>
    <CamK dur={dur} keys={[k(0, 1.0), k(4, 1.15, 960, 520, 55, "inOut")]}><Svg bg={<Plate n="phoneCubby" />} /></CamK>
    <DisasterCard n={12} title="The Mystery Bag" />
  </>) },
  // 39 July 2nd, 2023.
  { a: ln(39), el: (_t, dur) => (<>
    <CamK dur={dur} keys={[k(0, 1.25, 768, 540), k(2, 1.25, 1152, 540, dur - 4, "inOut")]}><Svg bg={<Plate n="phoneCubby" />} /></CamK>
    <Cap text="July 2, 2023" />
  </>) },
  // 40 The President and his family are at Camp David.
  { a: ln(40), el: (t, dur) => (<>
    <CamK dur={dur} keys={[k(0, 1.0), k(4, 1.1, 1000, 560, 40, "inOut"), k(t(wd(40, "camp")) - 4, 1.6, 1400, 820, 10)]}><Svg bg={<CampDavid />}>
      <CropP k="wh_props_1974" p={0} box={[0, 0, 2691, 966]} poly={[[0, 0], [2691, 0], [2691, 720], [2480, 720], [2480, 966], [0, 966]]} x={1430} y={905} h={230} />
    </Svg></CamK>
    <Cap text="Camp David" pos="top" at={t(wd(40, "camp"))} />
  </>), amb: [["wind", 0.06]] },
  // 41 In the West Wing, near the Situation Room, there are little cubbies where visitors leave their phones.
  { a: ln(41), el: (t, dur) => {
    const cb = t(wd(41, "cubbies")), vs = t(wd(41, "visitors"));
    return (<>
      <Steps s={[
        // push down the corridor to the Situation Room doors
        [0, <CamK dur={dur} keys={[k(0, 1.0), k(t(wd(41, "situation")) - 4, 1.3, 960, 520, 30, "inOut")]}><Svg bg={<Plate n="phoneCubby" />} /></CamK>],
        [cb, <CamK dur={dur} keys={[k(0, 1.0), k(cb + 1, 1.2, 1000, 560, 16, "inOut")]}><Svg bg={<Plate {...CUBBY_CLOSE} />} /></CamK>],
        // follow the visitor walking up to the cubbies
        [vs, <CamK dur={dur} keys={[k(0, 1.0), k(vs, 1.3, 960, 700, 1), k(vs + 2, 1.3, 1140, 700, 40, "inOut")]}><Svg bg={<Plate n="phoneCubby" />}>
          <Rig c="vp_wh_sil_modern" pose="8" x={880} y={990} h={440} walk={1} at={vs} />
        </Svg></CamK>],
      ]} />
      <Cap text="The West Wing" pos="top" at={t(wd(41, "west"))} until={t(wd(41, "situation"))} />
      <Cap text="Near the Situation Room" pos="top" at={t(wd(41, "situation"))} until={cb} />
      <Cap text="Phone cubbies" pos="top" at={cb} until={vs} />
    </>);
  } },
  // 42 During a routine sweep, Secret Service agents find a small bag in one of them.
  { a: ln(42), el: (t, dur) => {
    const fd = t(wd(42, "find")), sm = t(wd(42, "small"));
    const beam = (f: number) => Math.sin(f / 7) * 6;
    return (<>
      <Steps s={[
        // two-shot on the agents' faces, walking with them
        [0, <CamK dur={dur} keys={[k(0, 1.0), k(t(wd(42, "secret")) - 4, 1.5, 560, 660, 10), k(t(wd(42, "agents")) - 6, 1.5, 700, 660, 16, "inOut")]}><Svg bg={<Plate n="phoneCubby" />}>
          <Walker c="vp_wh_agent" pose={1} x={520} y={960} h={450} walk={1} />
          <Walker c="vp_wh_agent" pose={1} x={260} y={1010} h={490} walk={1} walkFrom={-8} />
        </Svg></CamK>],
        // the beam finds it: push onto the bag
        [fd, <CamK dur={dur} keys={[k(0, 1.0), k(sm - 2, 1.8, 1420, 700, 6)]}><Svg bg={<Plate {...CUBBY_CLOSE} />}>
          <PopG at={sm} x={1420} y={710}><V c="wh_props_2023" p={4} x={1420} y={745} h={70} /></PopG>
          <Glints pts={[[1460, 650]]} at={sm + 6} r={28} />
          <Beam rot={beam} />
        </Svg></CamK>],
      ]} />
      <Cap text="Secret Service" pos="top" at={t(wd(42, "secret"))} until={fd} />
    </>);
  }, sfx: [[S(42, "small"), "pop", 0.12], [S(42, "small") + 6, "ding", 0.15]] },
  // 43 It's cocaine.
  { a: ln(43), el: (_t, dur) => (
    // the bag under the lens -> whip to Quill's startled face
    <CamK dur={dur} keys={[k(0, 1.6, 926, 780), k(5, 1.7, 1640, 760, 3)]} shake={[[6, 8, 8]]}><Svg bg={<EvidenceTable />}>
      <V c="wh_props_2023" p={4} x={960} y={880} h={150} />
      <Lens x={906} y={1150} />
      <Quill pose="startled_recoil" x={1640} y={1100} h={440} at={6} />
    </Svg></CamK>
  ), sfx: [[5, "whoosh", 0.15], [6, "sub_thump", 0.3]] },
  // 44 The complex is briefly evacuated.
  { a: ln(44), el: (t, dur) => (<>
    {/* close on the fleeing staff, pull back on "evacuated" */}
    <CamK dur={dur} keys={[k(0, 1.35, 1300, 700), k(t(wd(44, "evacuated")) - 4, 1.0, 960, 540, 20, "inOut")]}><Svg bg={<Plate n="phoneCubby" />}>
      <Rig c="vp_wh_sil_modern" pose="10" x={1350} y={960} h={420} flip walk={-2} />
      <Rig c="vp_wh_sil_modern" pose="8" x={1600} y={1010} h={450} flip walk={-2.5} />
      <Rig c="vp_wh_sil_modern" pose="7" x={1150} y={1040} h={470} flip walk={-2.5} />
      <Alarm />
    </Svg></CamK>
    <Cap text="Evacuated" pos="top" at={t(wd(44, "evacuated"))} />
  </>), sfx: [[0, "siren", 0.22], [2, "stampede", 0.25]] },
  // 45 The FBI tests it.
  { a: ln(45), el: (t, dur) => (
    <CamK dur={dur} keys={[k(0, 1.0), k(t(wd(45, "tests")) - 2, 1.5, 960, 780, 10)]}><Svg bg={<EvidenceTable label="FBI" />}>
      <V c="wh_props_2023" p={4} x={960} y={880} h={150} />
      <Travel at={t(wd(45, "tests"))} frames={14} dx={-120} dy={-20}><Lens x={1060} y={1150} /></Travel>
    </Svg></CamK>
  ), sfx: [[S(45, "tests") + 4, "shutter", 0.2], [S(45, "it"), "shutter", 0.15]] },
  // 46 Not enough fingerprints.
  { a: ln(46), el: (t, dur) => {
    const x = t(wd(46, "fingerprints")) + 6;
    return (<>
      <CamK dur={dur} keys={[k(0, 1.0), k(2, 1.25, 960, 540, 10), k(x - 1, 1.45, 960, 540, 4)]} shake={[[x, 6, 6]]}><Svg bg={<rect width={1920} height={1080} fill="#1f2a3e" />}>
        <Fingerprint x={960} y={560} s={1.1} xAt={x} />
      </Svg></CamK>
      <Cap text="Not enough fingerprints" />
    </>);
  }, sfx: [[S(46, "fingerprints") + 6, "thud", 0.15]] },
  // 47 Not enough DNA.
  { a: ln(47), el: (t, dur) => {
    const x = t(wd(47, "dna")) + 4;
    return (<>
      <CamK dur={dur} keys={[k(0, 1.0), k(2, 1.25, 960, 520, 10), k(x - 1, 1.45, 960, 520, 4)]} shake={[[x, 6, 6]]}><Svg bg={<rect width={1920} height={1080} fill="#1f2a3e" />}>
        <Helix x={960} y={560} s={1.1} xAt={x} />
      </Svg></CamK>
      <Cap text="Not enough DNA" />
    </>);
  }, sfx: [[S(47, "dna") + 4, "thud", 0.15]] },
  // 48 The Secret Service closes the case.
  { a: ln(48), el: (t, dur) => (<>
    <CamK dur={dur} keys={[k(0, 1.0), k(t(wd(48, "closes")) - 4, 1.5, 760, 760, 8)]}><Svg bg={<EvidenceTable />}>
      <Folder x={700} y={820} s={0.9} closeAt={t(wd(48, "closes"))} />
    </Svg></CamK>
    <Stamp lines={["CASE CLOSED"]} at={t(wd(48, "case"))} x={1380} y={300} rot={-8} variant="red" />
  </>), sfx: [[S(48, "closes"), "paper", 0.18], [S(48, "closes") + 3, "thud", 0.1]] },
  // 49 No suspect is identified.
  { a: ln(49), el: (t, dur) => (
    <CamK dur={dur} keys={[k(0, 1.0), k(t(wd(49, "suspect")), 1.35, 960, 500, 4), k(t(wd(49, "identified")), 1.15, 960, 520, 14, "inOut")]} shake={[[t(wd(49, "suspect")) + 2, 6, 6]]}><Svg bg={<Lineup />}>
      <BigQ x={960} y={520} at={t(wd(49, "suspect"))} size={420} />
    </Svg></CamK>
  ), sfx: [[S(49, "suspect"), "boing", 0.12]] },
  // 50 To this day, nobody knows whose it was.
  { a: ln(50), el: (t, dur) => (
    // the agent's shrug in close-up, ease out for the question marks
    <CamK dur={dur} keys={[k(0, 1.0), k(t(wd(50, "nobody")), 1.75, 1090, 610, 6), k(t(wd(50, "knows")), 1.4, 1080, 480, 12, "inOut")]}><Svg bg={<Plate {...CUBBY_MED} />}>
      <Swap t={t(wd(50, "nobody")) + R} a={<V c="wh_agent" p={0} x={1080} y={1030} h={600} />} b={<V c="wh_agent" p={8} x={1080} y={1030} h={580} />} />
      <QMarks x={1080} y={360} at={t(wd(50, "knows"))} spread={220} />
    </Svg></CamK>
  ) },
  // 51 Damage Meter: zero.
  { a: ln(51), el: (t, dur) => {
    const zr = t(wd(51, "zero"));
    return (
      <StudioK dur={dur} zoom={1.25} ox={700} oy={800} keys={[k(0, 1.0), k(zr - 14, 1.35, 760, 680, 8), k(zr + 11, 1.6, 1580, 770, 5)]}>
        <Meter x={760} y={780} w={1000} score={0} at={Math.max(0, zr - 12)} />
        <Quill pose="deadpan_wings_folded" x={1600} y={1060} h={460} talk />
      </StudioK>
    );
  }, sfx: [[S(51, "zero") - 12, "rattle", 0.1]] },
  // 52 Mystery Meter: ten.
  { a: ln(52), el: (t, dur) => {
    const tn = t(wd(52, "ten"));
    return (
      <StudioK dur={dur} zoom={1.3} ox={700} oy={600} keys={[k(0, 1.0), k(t(wd(52, "meter")), 1.3, 800, 560, 8), k(tn + 8, 1.6, 1580, 720, 4)]}>
        <Meter x={800} y={700} w={1000} score={10} title="MYSTERY METER" at={Math.max(0, tn - 10)} />
        <Quill pose="nervous_side_glance" x={1580} y={1060} h={560} talk />
        <QMarks x={800} y={250} at={t(wd(52, "mystery"))} spread={420} size={140} />
      </StudioK>
    );
  }, sfx: [[S(52, "ten") - 10, "rattle", 0.12], [S(52, "ten"), "rumble", 0.15]] },

  // ================================================================ DISASTER 13: THE EAST WING
  // 53 Disaster number 13: The East Wing (+2 s beat)
  { a: ln(53), el: (_t, dur) => (<>
    <CamK dur={dur} keys={[k(0, 1.0), k(4, 1.15, 1100, 520, 70, "inOut")]}><Svg bg={<Plate n="eastWingBefore" />} /></CamK>
    <DisasterCard n={13} title="The East Wing" />
  </>) },
  // 54 And finally, it's not a disaster exactly.
  { a: ln(54), el: (t, dur) => (
    <CamK dur={dur} keys={[k(0, 1.0), k(t(wd(54, "finally")), 1.2, 1300, 700, 24, "inOut"), k(t(wd(54, "not")) + 2, 1.8, 1560, 770, 6)]}><Svg bg={<Plate n="eastWingBefore" />}>
      <Swap t={t(wd(54, "not")) + R} a={<Quill pose="speaking_facing_right" x={1560} y={1000} h={380} flip />} b={<Quill pose="deadpan_wings_folded" x={1560} y={1000} h={380} />} />
    </Svg></CamK>
  ) },
  // 55 It's a demolition.
  { a: ln(55), el: (_t, dur) => (
    <CamK dur={dur} keys={[k(0, 1.0), k(4, 1.4, 1300, 620, 4)]} shake={[[4, 12, 14]]}><Svg bg={<Plate n="eastWingDemolition" />}>
      <Dust x={1250} y={640} at={-10} s={0.45} n={8} />
    </Svg></CamK>
  ), sfx: [[4, "crash", 0.45], [6, "crumble", 0.35]] },
  // 56 But it's the newest chapter in the building's story, so it's on the list.
  { a: ln(56), el: (t, dur) => {
    const ls = t(wd(56, "list"));
    const pins: [React.ComponentProps<typeof Thumb>["n"], number, number][] = [["burning", 1400, 200], ["eastRoom", 1575, 205], ["westWingFire", 1750, 195], ["pianoCutaway", 1400, 320], ["southLawnNight", 1575, 325], ["fence", 1750, 315], ["phoneCubby", 1400, 440], ["roofSolar", 1575, 445]];
    return (
      <StudioK dur={dur} keys={[k(0, 1.5, 1216, 432), k(t(wd(56, "newest")), 1.6, 1300, 400, 30, "inOut"), k(ls - 2, 1.9, 1500, 360, 6)]}>
        {pins.map(([n, x, y], i) => <Thumb key={n} n={n} x={x} y={y} w={140} rot={(i % 3 - 1) * 4} />)}
        <Thumb n="eastWingDemolition" x={1750} y={440} w={140} at={ls} rot={5} />
      </StudioK>
    );
  }, sfx: [[S(56, "list"), "paper", 0.14]] },
  // 57 The East Wing first appears as an entrance in 1902.
  { a: ln(57), el: (t, dur) => (<>
    <CamK dur={dur} keys={[k(0, 1.0), k(4, 1.15, 700, 560, 40, "inOut"), k(t(wd(57, "entrance")) - 2, 1.4, 900, 700, 8)]}><Svg bg={<Plate {...WING} grade="sepia" />}>
      <ArrowSign x={1000} y={760} text="ENTRANCE" dir={-1} at={t(wd(57, "entrance"))} s={0.9} />
    </Svg></CamK>
    <Cap text="1902" pos="top" at={t(wd(57, "1902"))} />
  </>), sfx: [[S(57, "appears"), "engine", 0.08], [S(57, "entrance"), "pop", 0.1]] },
  // 58 It gets a second floor in 1942.
  { a: ln(58), el: (t, dur) => {
    const sc = t(wd(58, "second"));
    return (<>
      <CamK dur={dur} keys={[k(0, 1.0), k(sc, 1.4, 400, 560, 8)]}><Svg bg={<Plate {...WING} />}>
        <Win from={sc}><rect x={20} y={470} width={660} height={150} rx={10} fill="none" stroke="#f2c94c" strokeWidth={12} strokeDasharray="34 20" /></Win>
        <Tag2 x={350} y={420} text="+1 FLOOR" at={sc} size={74} rot={-4} color="#f2c94c" />
      </Svg></CamK>
      <Cap text="1942" at={t(wd(58, "1942"))} />
    </>);
  }, sfx: [[S(58, "second"), "ding", 0.1]] },
  // 59 It holds the First Lady's offices.
  { a: ln(59), el: (t, dur) => (
    <CamK dur={dur} keys={[k(0, 1.0), k(t(wd(59, "first")) - 2, 1.4, 1180, 600, 8)]}><Svg bg={<Plate {...WING} />}>
      <Sign x={1180} y={640} w={620} lines={["OFFICE OF THE", "FIRST LADY"]} at={t(wd(59, "first"))} post={280} size={56} />
      <Rig c="vp_wh_sil_modern" pose="8" x={240} y={1010} h={400} walk={1} />
    </Svg></CamK>
  ), sfx: [[S(59, "first"), "pop", 0.1]] },
  // 60 In July 2025, President Trump announces a new ballroom.
  { a: ln(60), el: (t, dur) => {
    const an = t(wd(60, "announces")), br = t(wd(60, "ballroom"));
    return (<>
      <Steps s={[
        [0, <CamK dur={dur} keys={[k(0, 1.0), k(4, 1.15, 960, 520, 60, "inOut")]}><Svg bg={<Plate n="eastWingBefore" />} /></CamK>],
        // the podium, then whip to the ballroom model as it pops up
        [an, <CamK dur={dur} keys={[k(0, 1.0), k(an, 1.0, 960, 540, 1), k(an + 2, 1.4, 700, 760, 10), k(br - 2, 1.45, 1260, 760, 5)]}><Svg bg={<Plate n="eastWingBefore" zoom={1.5} ox={960} oy={1000} />}>
          <Podium x={620} y={1010} s={0.9} />
          <PopG at={br} x={1260} y={800}><V c="wh_props_2023" p={10} x={1260} y={1010} h={440} /></PopG>
          <Glints pts={[[1110, 680], [1260, 670], [1410, 680]]} at={br + 8} every={3} r={22} />
        </Svg></CamK>],
      ]} />
      <Cap text="July 2025" pos="top" at={t(wd(60, "july"))} until={t(wd(60, "president"))} />
      <Cap text="President Trump" pos="top" at={t(wd(60, "president"))} until={br} />
      <Cap text="A new ballroom" pos="top" at={br} />
    </>);
  }, sfx: [[S(60, "announces"), "applause", 0.12], [S(60, "ballroom"), "pop", 0.12], [S(60, "ballroom") + 8, "ding", 0.12]] },
  // 61 90,000 square feet.
  { a: ln(61), el: (_t, dur) => (<>
    <CamK dur={dur} keys={[k(0, 1.0), k(4, 1.2, 960, 500, 20, "inOut")]}><Svg bg={<PlanTable dimAt={4} />} /></CamK>
    <Cap text="90,000 square feet" />
  </>), sfx: [[4, "scribble", 0.12]] },
  // 62 The original plan seats 650; later, he says 999.
  { a: ln(62), el: (t, dur) => {
    const lt = t(wd(62, "later")), nn = t(wd(62, "999"));
    return (
      // close on the 650 card, pull out as it flies, punch on the 999 card landing
      <CamK dur={dur} keys={[k(0, 1.0), k(t(wd(62, "plan")), 1.5, 960, 700, 10), k(lt, 1.0, 960, 540, 10, "inOut"), k(nn + 5, 1.3, 960, 700, 4)]} shake={[[nn + 6, 8, 8]]}><Svg bg={<Tablecloth />}>
        <Fly at={lt} frames={10} dx={-1300} dy={-200} rot={-40} cx={960} cy={700} ease="in"><PlaceCard x={960} y={780} w={760} text="650 SEATS" /></Fly>
        <DropIn at={nn} frames={6} height={800}><V c="wh_props_2023" p={12} x={960} y={790} h={290} /></DropIn>
      </Svg></CamK>
    );
  }, sfx: [[S(62, "later"), "whoosh", 0.15], [S(62, "999") + 6, "thud", 0.16]] },
  // 63 It's announced as privately funded, with cost estimates rising from 200 million dollars upward.
  { a: ln(63), el: (t, dur) => {
    const cs = t(wd(63, "cost")), up = t(wd(63, "upward"));
    return (<>
      {/* start of the line, ride it up, punch as it shoots off the top */}
      <CamK dur={dur} keys={[k(0, 1.0), k(cs - 2, 1.3, 700, 700, 10), k(cs + 30, 1.2, 1050, 560, 30, "inOut"), k(up, 1.4, 1400, 380, 6)]} shake={[[up + 6, 6, 6]]}><Svg bg={<CostChart at={cs} upAt={up} />} /></CamK>
      <Cap text="Privately funded" pos="top" at={t(wd(63, "privately"))} />
    </>);
  }, sfx: [[S(63, "upward"), "whoosh", 0.18]] },
  // 64 On October 20th, 2025, demolition begins.
  { a: ln(64), el: (t, dur) => {
    const dm = t(wd(64, "demolition")), bg = t(wd(64, "begins"));
    return (<>
      {/* follow the excavator in, slam onto the wrecking ball's hit, settle */}
      <CamK dur={dur} keys={[k(0, 1.0), k(dm - 20, 1.25, 1100, 760, 24, "inOut"), k(bg - 2, 1.7, 620, 620, 4), k(bg + 12, 1.3, 700, 600, 12, "inOut")]} shake={[[bg, 14, 16]]}><Svg bg={<Plate n="eastWingBefore" zoom={1.4} ox={300} oy={800} />}>
        <Travel at={dm - 20} frames={30} dx={-260} bump={2}><Crop c="excavator" x={1500} y={1010} h={320} flip /></Travel>
        <WreckingBall px={900} py={-200} len={900} hit={bg} from={-40} to={19.5} r={80} />
        <Dust x={560} y={620} at={bg} s={0.9} n={9} />
      </Svg></CamK>
      <Cap text="October 20, 2025" until={dm} />
    </>);
  }, sfx: [[S(64, "demolition") - 20, "engine", 0.22], [S(64, "begins") - 12, "whoosh", 0.12], [S(64, "begins"), "crash", 0.5], [S(64, "begins"), "rattle", 0.15], [S(64, "begins") + 3, "crumble", 0.35]] },
  // 65 Within days, the entire East Wing is gone.
  { a: ln(65), el: (t, dur) => {
    const gn = t(wd(65, "gone"));
    return (<>
      <CamK dur={dur} keys={[k(0, 1.0), k(4, 1.15, 1250, 560, 50, "inOut"), k(gn, 1.5, 1300, 620, 5)]} shake={[[gn, 10, 10]]}><Svg bg={<Plate n="eastWingDemolition" />}>
        <Dust x={1300} y={640} at={-20} s={0.5} n={8} />
      </Svg></CamK>
      <Cap text="Within days" pos="top" until={gn} />
      <Cap text="Gone" pos="top" at={gn} />
    </>);
  }, sfx: [[0, "rumble", 0.22], [S(65, "gone"), "crumble", 0.35]] },
  // 66 Preservation groups object.
  { a: ln(66), el: (t, dur) => (<>
    <CamK dur={dur} keys={[k(0, 1.0), k(t(wd(66, "object")) - 2, 1.35, 960, 700, 8)]}><Svg bg={<Plate n="eastWingDemolition" zoom={1.3} ox={1300} oy={1000} />}>
      {[[520, false, ["SAVE", "IT!"]], [900, true, ["HISTORY", "MATTERS"]], [1280, false, ["NO!"]], [1660, true, ["SAVE THE", "EAST WING"]]].map(([x, fl, tx], i) => (
        <Protester key={`b${i}`} x={x as number} y={890} h={330} flip={fl as boolean} text={tx as string[]} seed={i * 5} />
      ))}
      {[[300, true, ["PRESERVE!"]], [760, false, ["STOP!"]], [1180, true, ["SAVE IT!"]], [1600, false, ["HANDS OFF"]]].map(([x, fl, tx], i) => (
        <Protester key={`f${i}`} x={x as number} y={1060} h={440} flip={fl as boolean} text={tx as string[]} seed={i * 7 + 3} />
      ))}
    </Svg></CamK>
    <Cap text="Preservation groups" pos="top" at={t(wd(66, "preservation"))} />
  </>), amb: [["crowd", 0.14]], sfx: [[S(66, "object"), "cheer", 0.12]] },
  // 67 There are lawsuits.
  { a: ln(67), el: (t, dur) => (
    <CamK dur={dur} keys={[k(0, 1.0), k(t(wd(67, "lawsuits")) - 2, 1.25, 960, 640, 10)]} shake={[[26, 6, 5]]}><Svg bg={<Lawsuits at={2} n={4} />} /></CamK>
  ), sfx: [[8, "paper", 0.1], [8, "thud", 0.08], [14, "thud", 0.08], [20, "thud", 0.08], [26, "thud", 0.12]] },
  // 68 And construction goes ahead.
  { a: ln(68), el: (t, dur) => (
    <CamK dur={dur} keys={[k(0, 1.0), k(4, 1.3, 1300, 750, 40, "inOut")]} shake={[[t(wd(68, "goes")), 6, 5]]}><Svg bg={<Plate n="eastWingDemolition" />}>
      <Travel at={0} frames={dur} dx={-320} bump={2}><Crop c="excavator" x={1700} y={1020} h={300} flip /></Travel>
      <Dust x={1150} y={650} at={t(wd(68, "goes"))} s={0.5} n={8} />
    </Svg></CamK>
  ), sfx: [[0, "engine", 0.25], [S(68, "goes"), "crumble", 0.2]] },
  // 69 The stated opening date is around September 2028.
  { a: ln(69), el: (t, dur) => (<>
    <CamK dur={dur} keys={[k(0, 1.0), k(t(wd(69, "opening")) - 2, 1.35, 1260, 620, 10)]}><Svg bg={<Plate n="eastWingDemolition" zoom={1.5} ox={1300} oy={720} />}>
      <Sign x={1260} y={700} w={760} lines={["NEW BALLROOM", "OPENING ~ SEPT. 2028"]} at={t(wd(69, "opening"))} size={60} fill="#f4f1ea" post={150} />
    </Svg></CamK>
    <Cap text="Around September 2028" pos="top" at={t(wd(69, "september"))} />
  </>), sfx: [[S(69, "opening"), "pop", 0.1]] },
  // 70 Damage Meter: depends who you ask.
  { a: ln(70), el: (t, dur) => {
    const dp = t(wd(70, "depends"));
    return (
      <StudioK dur={dur} zoom={1.2} ox={700} oy={800} keys={[k(0, 1.0), k(dp - 2, 1.35, 760, 680, 8), k(t(wd(70, "ask")), 1.6, 1580, 770, 5)]}>
        <DialMeter x={760} y={790} w={960} v={(f) => (f < dp ? 0 : 5 - 5 * Math.cos((f - dp) / 4))} plate={13} plate2={23} plateAt={t(wd(70, "ask"))} />
        <Quill pose="deadpan_wings_folded" x={1600} y={1060} h={480} talk />
      </StudioK>
    );
  }, sfx: [[S(70, "depends"), "rattle", 0.15], [S(70, "depends") + 12, "rattle", 0.12]] },
  // 71 Officially, Quill does not rate that one.
  { a: ln(71), el: (t, dur) => (
    // Quill's pleading face on "not", ease out to the UNRATED plate on "rate"
    <StudioK dur={dur} flip keys={[k(0, 1.0), k(t(wd(71, "not")) - 2, 1.7, 1460, 730, 6), k(t(wd(71, "rate")) + 4, 1.2, 1100, 620, 14, "inOut")]}>
      <DialMeter x={720} y={720} w={820} v={() => 0} plate={23} plate2={22} plateAt={t(wd(71, "rate"))} />
      <Quill pose="pardon_plea" x={1460} y={1010} h={520} talk />
    </StudioK>
  ) },

  // ================================================================ ENDING
  // 72 So, that's the White House.
  { a: ln(72), el: (_t, dur) => (
    <CamK dur={dur} keys={[k(0, 1.3, 960, 500), k(2, 1.0, 960, 540, 45, "inOut")]}><Svg bg={<Plate n="north" />} /></CamK>
  ) },
  // 73 Burned, mobbed, cheesed, goated, gutted, and rebuilt. (callbacks at the earlier framings, each with a quick punch-in)
  { a: ln(73), el: (_t, dur) => {
    const M = (kk: keyof typeof L73) => T(73, L73[kk]);
    const mb = M("mobbed"), ch = M("cheesed"), go = M("goated"), gu = M("gutted"), rb = M("rebuilt");
    return (<>
      <Steps s={[
        [0, <CamK dur={dur} keys={[k(0, 1.15, 960, 440), k(1, 1.35, 960, 420, 10)]}><Svg bg={<Plate n="burning" />}>
          <Flames x={700} y={410} s={1.0} seed={2} /><Flames x={1250} y={410} s={0.95} seed={4} />
        </Svg></CamK>],
        [mb, <CamK dur={dur} keys={[k(0, 1.1), k(mb + 1, 1.3, 960, 640, 10)]}><Svg bg={<Plate n="eastRoom" />}>
          <Mob rows={crowdRows(1120)} jostle={14} />
        </Svg></CamK>],
        [ch, <CamK dur={dur} keys={[k(0, 1.1, 960, 700), k(ch + 1, 1.3, 960, 740, 6)]} shake={[[ch, 6, 8]]}><Svg bg={<Plate n="north" zoom={1.6} ox={960} oy={800} />}>
          <P k="wh_props_1814" p={11} x={960} y={1050} h={560} />
          <Stink x={960} y={560} s={1.4} />
        </Svg></CamK>],
        [go, <CamK dur={dur} keys={[k(0, 1.1, 1000, 700), k(go + 1, 1.3, 1000, 720, 10)]}><Svg bg={<Plate n="southLawn" />}>
          <V c="wh_nanny" p={14} x={700} y={1020} h={470} />
          <V c="wh_nanko" p={10} x={1300} y={1030} h={470} flip />
        </Svg></CamK>],
        [gu, <CamK dur={dur} keys={[k(0, 1.1), k(gu + 1, 1.3, 960, 520, 10)]}><Svg bg={<Plate n="gutted" />} /></CamK>],
        // rebuilt: pull back to the whole house
        [rb, <CamK dur={dur} keys={[k(0, 1.3, 960, 500), k(rb + 1, 1.0, 960, 540, 18, "inOut")]}><Svg bg={<Plate n="rebuild" />} /></CamK>],
      ]} />
      <Cap text="Burned" pos="top" until={mb} />
      <Cap text="Mobbed" pos="top" at={mb} until={ch} />
      <Cap text="Cheesed" pos="top" at={ch} until={go} />
      <Cap text="Goated" pos="top" at={go} until={gu} />
      <Cap text="Gutted" pos="top" at={gu} until={rb} />
      <Cap text="Rebuilt" pos="top" at={rb} />
    </>);
  }, sfx: [[0, "boom", 0.25], [T(73, L73.mobbed), "cheer", 0.2], [T(73, L73.cheesed), "thud", 0.25], [T(73, L73.goated), "goats", 0.18], [T(73, L73.gutted), "crumble", 0.25], [T(73, L73.rebuilt), "ding", 0.12]] },
  // 74 More than once.
  { a: ln(74), el: (_t, dur) => (
    <CamK dur={dur} keys={[k(0, 1.0), k(10, 1.12, 960, 560, 20, "inOut")]}><Svg bg={<rect width={1920} height={1080} fill="#1d1712" />}>
      <Half x0={0} x1={955} id="wh4-l74a"><Plate n="rebuild" /><Tag2 x={480} y={980} text="1815" size={90} /></Half>
      <Half x0={965} x1={1920} id="wh4-l74b"><Plate n="gutted" /><Tag2 x={1440} y={980} text="1949" size={90} at={6} /></Half>
    </Svg></CamK>
  ), sfx: [[6, "pop", 0.1]] },
  // 75 And every single time, it was patched up and lived in again.
  { a: ln(75), el: (t, dur) => {
    const pt = t(wd(75, "patched")), lv = t(wd(75, "lived"));
    return (
      // push onto the band-aids, pull back as people move back in
      <CamK dur={dur} keys={[k(0, 1.0), k(pt - 2, 1.35, 930, 520, 8), k(lv - 6, 1.0, 960, 540, 20, "inOut")]}><Svg bg={<Plate n="north" />}>
        <BandAid x={560} y={560} at={pt} rot={-22} />
        <BandAid x={1300} y={600} at={pt + 4} rot={18} />
        <BandAid x={900} y={420} at={pt + 8} rot={-8} s={0.8} />
        <Rig c="vp_wh_sil_modern" pose="8" x={420} y={880} h={260} walk={1} at={lv - 6} />
        <Rig c="vp_wh_sil_modern" pose="7" x={240} y={900} h={270} walk={1} at={lv} />
        <Rig c="vp_wh_sil_period" pose="9" x={1500} y={890} h={260} flip walk={-1} at={lv + 4} />
      </Svg></CamK>
    );
  }, sfx: [[S(75, "patched"), "pop", 0.12], [S(75, "patched") + 4, "pop", 0.12], [S(75, "patched") + 8, "pop", 0.12]] },
  // 76 The final Damage Meter score?
  { a: ln(76), el: (t, dur) => (
    <StudioK dur={dur} zoom={1.2} ox={1300} oy={700} keys={[k(0, 1.0), k(t(wd(76, "score")) - 4, 1.35, 1240, 520, 8)]}>
      <Quill pose="speaking_facing_right" x={420} y={1060} h={620} talk />
      <DialMeter x={1240} y={680} w={900} v={(f) => 2 + 1.5 * Math.sin(f / 3)} />
      <QMarks x={1240} y={240} at={20} spread={260} />
    </StudioK>
  ), sfx: [[0, "rumble", 0.15], [4, "rattle", 0.1]] },
  // 77 Forty-two.  78 Out of a possible one hundred and twenty.
  { a: ln(77), el: (t, dur) => {
    const ou = T(77, wd(78, "out")), hu = T(77, wd(78, "one"));
    return (
      // punch on the 42 as it lands -> Quill's nervous face on "out of" -> back to the score on "one hundred and twenty"
      <StudioK dur={dur} keys={[k(0, 1.0), k(2, 1.5, 1630, 440, 5), k(ou, 1.7, 450, 650, 3), k(hu - 2, 1.4, 1630, 440, 5)]} shake={[[4, 8, 8]]}>
        <PopG at={2} x={1630} y={420}><Crop c="score42" x={1630} y={652} h={460} /></PopG>
        <Swap t={ou} a={<Quill pose="speaking_facing_right" x={460} y={1010} h={540} talk />} b={<Quill pose="nervous_side_glance" x={460} y={1010} h={540} talk />} />
      </StudioK>
    );
  }, sfx: [[4, "sub_thump", 0.25], [T(77, wd(78, "one")), "ding", 0.1]] },
  // 79 For a house that's been on fire twice, that's honestly pretty good.
  { a: ln(79), el: (t, dur) => (
    <StudioK dur={dur} keys={[k(0, 1.0), k(t(wd(79, "fire")) - 2, 1.7, 1570, 380, 8), k(t(wd(79, "honestly")), 1.6, 580, 690, 5)]}>
      <Thumb n="burning" x={1440} y={260} w={300} at={t(wd(79, "fire"))} rot={-4} />
      <Thumb n="westWingFire" x={1700} y={300} w={300} at={t(wd(79, "twice"))} rot={5} />
      <Crop c="score42" x={1630} y={652} h={330} />
      <Glints pts={[[1440, 360], [1820, 400], [1630, 640]]} at={t(wd(79, "pretty"))} every={3} r={34} />
      <Quill pose="speaking_facing_right" x={640} y={1010} h={500} talk />
    </StudioK>
  ), sfx: [[S(79, "fire"), "paper", 0.12], [S(79, "twice"), "paper", 0.12], [S(79, "pretty"), "ding", 0.1]] },
  // 80 And remember how this all started?
  { a: ln(80), el: (t, dur) => (
    <StudioK dur={dur} flip keys={[k(0, 1.0), k(t(wd(80, "remember")), 1.5, 1300, 680, 8), k(t(wd(80, "started")) - 2, 1.75, 560, 380, 8)]}>
      <Thumb n="dining" grade="warm" x={420} y={300} w={420} at={t(wd(80, "started"))} rot={-3} />
      <Quill pose="deadpan_wings_folded" x={1300} y={1010} h={540} talk />
    </StudioK>
  ), sfx: [[S(80, "started"), "paper", 0.12]] },
  // 81 Forty guests, one dinner, and the wrong people eating it. (callback: Part 1's dining room framings)
  { a: ln(81), el: (t, dur) => {
    const on = t(wd(81, "one")), wr = t(wd(81, "wrong")), ea = t(wd(81, "eating")), it = t(wd(81, "it"));
    // toasting faces (FEAST4 seats: 3 = right row middle raises first, 0 = left row far 4 f later)
    const [f3x, f3y] = dinerFace(FEAST4[3]), [f0x, f0y] = dinerFace(FEAST4[0]);
    return (<>
      <Steps s={[
        [0, <CamK dur={dur} keys={[k(0, 1.0), k(2, 1.2, 1100, 420, 30, "inOut")]}><Svg bg={<Plate n="dining" grade="warm" />}><Portrait x={1265} y={480} h={250} /></Svg></CamK>],
        [on, <CamK dur={dur} keys={[k(0, 1.0), k(on + 1, 1.2, 960, 640, 20, "inOut")]}><Svg bg={<Plate n="dining" grade="warm" zoom={2.4} ox={960} oy={980} />}>
          <P k="wh_props_1814" p={5} x={960} y={930} h={430} />
          <Steam x={960} y={560} s={1.3} />
        </Svg></CamK>],
        // the redcoats at the table: close-ups on the toasts, then the roast vanishing
        [wr, <CamK dur={dur} keys={[k(0, 1.0), k(wr, 1.0, 960, 540, 1), k(ea - 3, 1.75, f3x, f3y + 30, 5), k(ea + 3, 1.75, f0x, f0y + 30, 4), k(it + 2, 1.6, 960, 650, 4)]}><Svg bg={null}>
          <Feast grade="warm" id="l81" chewFrom={wr} toast={ea} eaten={it + 6} />
        </Svg></CamK>],
      ]} />
      <Cap text="40 guests" at={t(wd(81, "forty"))} until={on} />
    </>);
  }, amb: [["crowd", 0.09]], sfx: [[S(81, "eating"), "ding", 0.15], [S(81, "eating") + 4, "ding", 0.1], [S(81, "it") + 6, "pop", 0.1]] },
  // 82 Well, good news.
  { a: ln(82), el: (t, dur) => (
    <StudioK dur={dur} zoom={1.3} ox={700} oy={700} keys={[k(0, 1.0), k(t(wd(82, "good")), 1.4, 680, 640, 5)]}>
      <Quill pose="speaking_facing_right" x={760} y={1080} h={640} talk />
    </StudioK>
  ) },
  // 83 The new ballroom seats 999.
  { a: ln(83), el: (t, dur) => (
    <CamK dur={dur} keys={[k(0, 1.0), k(t(wd(83, "ballroom")), 1.35, 820, 780, 8), k(t(wd(83, "999")) - 2, 1.6, 1480, 860, 5)]}><Svg bg={<Plate n="eastWingDemolition" zoom={1.5} ox={960} oy={1000} />}>
      <V c="wh_props_2023" p={10} x={820} y={1010} h={470} />
      <Glints pts={[[680, 650], [830, 640], [980, 650]]} at={4} every={3} r={22} />
      <PopG at={t(wd(83, "999"))} x={1480} y={880}><V c="wh_props_2023" p={12} x={1480} y={960} h={200} /></PopG>
    </Svg></CamK>
  ), sfx: [[S(83, "999"), "pop", 0.12], [S(83, "999") + 4, "ding", 0.1]] },
  // 84 So if the British ever come back... at least this time, there'll be room for everyone at dinner.
  { a: ln(84), el: (t, dur) => {
    const at = t(wd(84, "at")), rm = t(wd(84, "room")), ev = t(wd(84, "everyone"));
    const diners = dinerRow([653, 682, 716, 762]);
    const [qx, qy] = fz(diners[7].x, diners[7].y);
    // left row toasting faces (seats 2, 4, 6) and Quill's face in seat 7
    const lf = [2, 4, 6].map((i) => dinerFace(diners[i]));
    const lx = (lf[0][0] + lf[1][0] + lf[2][0]) / 3, ly = (lf[0][1] + lf[1][1] + lf[2][1]) / 3;
    return (
      <Steps s={[
        // the redcoats marching back: push in on the front faces on "British", walk with them
        [0, <CamK dur={dur} keys={[k(0, 1.0), k(t(wd(84, "british")) - 2, 1.4, 900, 700, 8), k(t(wd(84, "ever")), 1.4, 1150, 700, 30, "inOut")]}><Svg bg={<Plate n="north" grade="dusk" />}>
          <Walker c="vp_wh_redcoat" pose={2} x={260} y={985} h={420} walk={1} walkFrom={-20} />
          <Walker c="vp_wh_redcoat" pose={2} x={600} y={1000} h={430} walk={1} walkFrom={-12} />
          <Walker c="vp_wh_redcoat" pose={2} x={940} y={1015} h={440} walk={1} walkFrom={-4} />
        </Svg></CamK>],
        // reveal from the 999 card to the full table, then the toasting faces, then Quill in his seat
        [at, <CamK dur={dur} keys={[k(0, 1.0), k(at, 1.7, 960, 760, 1), k(at + 6, 1.0, 960, 540, 24, "inOut"), k(rm - 3, 1.6, lx, ly + 40, 5), k(ev - 2, 1.7, qx, qy - 180, 4), k(t(wd(84, "dinner")) - 2, 1.25, 1250, 620, 16, "inOut")]}><Svg bg={null}>
          <Feast grade="warm" id="l84" diners={diners} chewFrom={at} toast={rm} toastEvery={3} card={at + 4} roast={0}
            seat={{ i: 7, node: (<g><Quill pose="speaking_facing_right" x={qx + 10} y={qy + 40} h={360} flip /><V c="wh_meter" p={21} x={qx + 4} y={qy - 25} h={100} /></g>) }} />
        </Svg></CamK>],
      ]} />
    );
  }, amb: [["crowd", 0.09]], sfx: [[S(84, "at") + 4, "pop", 0.12], [S(84, "room"), "ding", 0.15], [S(84, "room") + 6, "ding", 0.12], [S(84, "room") + 4, "cheer", 0.16]] },
  // 85 I'm Quill.  86 See you in the next one.
  { a: ln(85), el: (t, dur) => {
    const end = T(85, 226.95);
    return (
      <StudioK dur={dur} keys={[k(0, 1.0), k(t(wd(85, "quill")), 1.5, 680, 660, 6), k(end - 4, 1.15, 760, 600, 16, "inOut")]}>
        <Swap t={end} a={<Quill pose="speaking_facing_right" x={760} y={1010} h={560} talk />} b={<Quill pose="closing_hoo" x={760} y={1010} h={560} />} />
      </StudioK>
    );
  } },
];

/** A window of the residence flickering blue with TV light (north plate, TV_WIN framing). */
const TVGlow: React.FC<{ fl: (f: number) => number }> = ({ fl }) => {
  const f = useFrame();
  // the residence's upper-floor windows left of the portico (plate px ~ 555,500 and 650,500) at zoom 2.2 about 960,520
  const r = (x: number, y: number, w: number, h: number) => <rect x={960 + (x - 960) * 2.2} y={520 + (y - 520) * 2.2} width={w * 2.2} height={h * 2.2} fill="#8fd3ff" opacity={fl(f)} />;
  return <g>{r(818, 478, 28, 50)}{r(1057, 478, 28, 50)}</g>;
};
/** Magnifying glass (bottom-centre x,y) with the small bag seen enlarged through its lens. */
const Lens: React.FC<{ x: number; y: number }> = ({ x, y }) => {
  const cx = x + 20, cy = y - 339, id = `lens-${Math.round(x)}`;
  return (<g>
    <Crop c="magnifier" x={x} y={y} h={540} rot={-6} />
    <clipPath id={id}><circle cx={cx} cy={cy} r={116} /></clipPath>
    <g clipPath={`url(#${id})`}><circle cx={cx} cy={cy} r={116} fill="#e9f4fb" /><V c="wh_props_2023" p={4} x={cx} y={cy + 95} h={190} /><circle cx={cx} cy={cy} r={116} fill="#cfe8f7" opacity={0.25} /></g>
  </g>);
};
/** Red alarm light pulsing over the room (evacuation). */
const Alarm: React.FC = () => {
  const f = useFrame();
  return <rect width={1920} height={1080} fill="#d62828" opacity={Math.floor(f / 6) % 2 ? 0.16 : 0.04} />;
};
/** The searching agent's flashlight beam (pack wh_props_1974/10) reaching in from the left edge, sweeping. */
const Beam: React.FC<{ rot: (f: number) => number }> = ({ rot }) => {
  const f = useFrame();
  return <g transform={`rotate(${rot(f)} 0 820)`}><path d="M -10 795 L -10 845 L 1420 840 A 70 140 0 0 0 1420 560 Z" fill="#fff2a8" opacity={0.35} /><ellipse cx={1420} cy={700} rx={80} ry={150} fill="#fff2a8" opacity={0.25} /></g>;
};

export const WhiteHouse4: React.FC<{ noAudio?: boolean }> = ({ noAudio }) => <Episode data={D} shots={SHOTS} noAudio={noAudio} />;

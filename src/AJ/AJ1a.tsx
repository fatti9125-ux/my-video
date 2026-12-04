import React from "react";
import { makeAlign, Shot, Svg } from "../Thanksgiving3/Episode";
import { Cap } from "../Thanksgiving3/Kit";
import { AJPlate } from "./AJKit";
import DATA from "./ep/aj1.json";

const D = DATA as unknown as Parameters<typeof makeAlign>[0];
const { ln } = makeAlign(D);
const L = D.lines;
// PLACEHOLDER shots (one per line) until this half is built
export const SHOTS_A: Shot[] = L.map((l, i) => i).filter((i) => i < 32).map((i) => ({
  a: ln(i), el: () => <><Svg bg={<AJPlate n={"cabin"} />} /><Cap text={L[i][1].slice(0, 40)} /></>,
}));

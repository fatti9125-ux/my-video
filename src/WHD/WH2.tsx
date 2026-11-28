import React from "react";
import { Episode, epDuration, makeAlign, Shot, Svg } from "../Thanksgiving3/Episode";
import { Cam } from "../Thanksgiving3/Kit";
import { Plate } from "./WKit";
import DATA from "./ep/wh2.json";

const D = DATA as unknown as Parameters<typeof makeAlign>[0];
const { ln } = makeAlign(D);
export const WH2_DURATION = epDuration(D);

export const SHOTS: Shot[] = [
  { a: ln(0), el: (_t, dur) => <Cam dur={dur}><Svg bg={<Plate n="north" />} /></Cam> },
];

export const WhiteHouse2: React.FC<{ noAudio?: boolean }> = ({ noAudio }) => <Episode data={D} shots={SHOTS} noAudio={noAudio} />;

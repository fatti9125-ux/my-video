import React from "react";
import { Episode, epDuration, makeAlign, Shot, Svg } from "../Thanksgiving3/Episode";
import { Cam } from "../Thanksgiving3/Kit";
import { Plate } from "./WKit";
import DATA from "./ep/wh4.json";

/** Part 4 (VO wh4). SKELETON: replaced by the full build. */
const D = DATA as unknown as Parameters<typeof makeAlign>[0];
const { ln } = makeAlign(D);
export const WH4_DURATION = epDuration(D);

export const SHOTS: Shot[] = [
  { a: ln(0), el: (_t, dur) => <Cam dur={dur}><Svg bg={<Plate n="north" />}>{null}</Svg></Cam> },
];

export const WhiteHouse4: React.FC<{ noAudio?: boolean }> = ({ noAudio }) => <Episode data={D} shots={SHOTS} noAudio={noAudio} />;

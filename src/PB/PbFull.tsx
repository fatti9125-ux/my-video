import React from "react";
import { Episode, epDuration, type EpData } from "../Thanksgiving3/Episode";
import DATA from "./ep/pbfull.json";
import { shotsA } from "./Pb1";
import { shotsB } from "./Pb2";
import { shotsC } from "./Pb3";
import { shotsD } from "./Pb4";
import { shotsE } from "./Pb5";
import { shotsF } from "./Pb6";
/** "Presidents Who Almost Died in Battle", complete (18:42) */
const D = DATA as unknown as EpData;
export const PBFULL_FRAMES = epDuration(D);
export const PBSHOTS = [...shotsA, ...shotsB, ...shotsC, ...shotsD, ...shotsE, ...shotsF];
/** soundOnly: the sound pass never needs the picture, so nothing is painted (many times faster) */
export const PbFull: React.FC<{ noAudio?: boolean; soundOnly?: boolean; css?: string }> = ({ noAudio, soundOnly, css }) => <div style={soundOnly ? { visibility: "hidden", width: 1920, height: 1080, contain: "strict" } : { width: 1920, height: 1080 }}>{css && <style>{css}</style>}<Episode data={D} shots={PBSHOTS} noAudio={noAudio} /></div>;

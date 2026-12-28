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
export const PbFull: React.FC<{ noAudio?: boolean }> = ({ noAudio }) => <Episode data={D} shots={PBSHOTS} noAudio={noAudio} />;

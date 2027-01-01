import React from "react";
import { Episode, epDuration, type EpData } from "../Thanksgiving3/Episode";
import DATA from "./ep/wwf.json";
import { wwShots } from "./Ww1";
import { ww2Shots } from "./Ww2";
import { ww3Shots } from "./Ww3";
import { ww4Shots } from "./Ww4";
import { ww5Shots } from "./Ww5";
/** "What If America Had Lost Every War It Won", the complete film */
const D = DATA as unknown as EpData, SHOTS = [...wwShots, ...ww2Shots, ...ww3Shots, ...ww4Shots, ...ww5Shots];
export const WWF_FRAMES = epDuration(D);
export const WwFull: React.FC<{ noAudio?: boolean; soundOnly?: boolean }> = ({ noAudio, soundOnly }) => <div style={soundOnly ? { visibility: "hidden", width: 1920, height: 1080, contain: "strict" } : { width: 1920, height: 1080 }}><Episode data={D} shots={SHOTS} noAudio={noAudio} /></div>;

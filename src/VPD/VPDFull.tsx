import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile } from "remotion";
import { VPD5_DURATION, VPDeaths5 } from "./VPD5";
import { VPD_REST_DURATION, VPDeathsRest } from "./VPDRest";

/**
 * The complete "Every US Vice President's Death, Explained" on ONE continuous voiceover (tg2/vo/vpd_full.mp3: the
 * master VO with the duplicated title reading cut out). VPD5 is timed on its first 299.0 s and VPDRest on the rest
 * from 299.0 s, so each part sits at its offset and the master plays once (skill rule 32).
 */
const REST_AT = Math.round(299.0 * 30);
export const VPD_FULL_DURATION = REST_AT + VPD_REST_DURATION;
export const VPDeathsFull: React.FC = () => (
  <AbsoluteFill style={{ background: "#000" }}>
    <Sequence from={0} durationInFrames={Math.min(VPD5_DURATION, REST_AT)}><VPDeaths5 noAudio /></Sequence>
    <Sequence from={REST_AT} durationInFrames={VPD_REST_DURATION}><VPDeathsRest noAudio /></Sequence>
    <Audio src={staticFile("tg2/vo/vpd_full.mp3")} />
  </AbsoluteFill>
);

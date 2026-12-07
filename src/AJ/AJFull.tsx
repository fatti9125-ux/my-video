import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile } from "remotion";
import { AndrewJackson1 } from "./AJ1";
import { AJ2_DURATION, AndrewJackson2 } from "./AJ2";
import { AJ3_DURATION, AndrewJackson3 } from "./AJ3";
import { AJ4_DURATION, AndrewJackson4 } from "./AJ4";

/**
 * Full film (rule 32): every part sits at its offset in the master VO (aj_full.mp3, 652.43 s) and plays without its
 * own VO slice; the master plays once, so there are no gaps or doubled pauses at the joins.
 * Part 1 is cut at 168.0 s (its slice ran 1.4 s past the Number 3 heading). Offsets measured by cross-correlation.
 */
const P2 = 5040, P3 = P2 + 5088, P4 = P3 + 4056; // 168.0 s, 337.6 s, 472.8 s
export const AJ_FULL_DURATION = Math.max(P4 + AJ4_DURATION, Math.ceil(652.43 * 30));
export const AndrewJacksonFull: React.FC = () => (
  <AbsoluteFill style={{ background: "#000" }}>
    <Sequence from={0} durationInFrames={P2}><AndrewJackson1 noAudio /></Sequence>
    <Sequence from={P2} durationInFrames={Math.min(AJ2_DURATION, P3 - P2)}><AndrewJackson2 noAudio /></Sequence>
    <Sequence from={P3} durationInFrames={Math.min(AJ3_DURATION, P4 - P3)}><AndrewJackson3 noAudio /></Sequence>
    <Sequence from={P4} durationInFrames={AJ4_DURATION}><AndrewJackson4 noAudio /></Sequence>
    <Audio src={staticFile("aj/vo/aj_full.mp3")} />
  </AbsoluteFill>
);

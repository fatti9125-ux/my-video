import React from "react";
import { Episode, epDuration, makeAlign } from "../Thanksgiving3/Episode";
import DATA from "./ep/aj1.json";
import { SHOTS_A } from "./AJ1a";
import { SHOTS_B } from "./AJ1b";

/**
 * "Andrew Jackson, but Only the Unhinged Parts", Part 1 (VO 0:00-2:48 of the master + 1.4 s tail):
 * cold open, Number 1 "The Angry Orphan" (lines 13-31, AJ1a), Number 2 "The Duel" (lines 32-56, AJ1b).
 */
export const D1 = DATA as unknown as Parameters<typeof makeAlign>[0];
export const AJ1_DURATION = epDuration(D1);
export const AndrewJackson1: React.FC<{ noAudio?: boolean }> = ({ noAudio }) => <Episode data={D1} shots={[...SHOTS_A, ...SHOTS_B]} noAudio={noAudio} />;

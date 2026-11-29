import React from "react";
import { Chain } from "./WKit";
import { WH1_DURATION, WhiteHouse1 } from "./WH1";
import { WH2_DURATION, WhiteHouse2 } from "./WH2";
import { WH3_DURATION, WhiteHouse3 } from "./WH3";
import { WH4_DURATION, WhiteHouse4 } from "./WH4";

/** "Every White House Disaster Explained in 11 Minutes": the full film, VO files 1-4 (2 s beat after each heading). */
export const WH_FULL_DURATION = WH1_DURATION + WH2_DURATION + WH3_DURATION + WH4_DURATION;
export const WhiteHouseFull: React.FC = () => (
  <Chain parts={[
    { C: WhiteHouse1, dur: WH1_DURATION }, { C: WhiteHouse2, dur: WH2_DURATION },
    { C: WhiteHouse3, dur: WH3_DURATION }, { C: WhiteHouse4, dur: WH4_DURATION },
  ]} />
);

import React from "react";
import { Chain } from "./WKit";
import { WH1_DURATION, WhiteHouse1 } from "./WH1";
import { WH2_DURATION, WhiteHouse2 } from "./WH2";

/** "Every White House Disaster Explained": the first part (cold open to Disaster 5), VO files 1 + 2. */
export const WH_FIRST_DURATION = WH1_DURATION + WH2_DURATION;
export const WhiteHouseFirst: React.FC = () => <Chain parts={[{ C: WhiteHouse1, dur: WH1_DURATION }, { C: WhiteHouse2, dur: WH2_DURATION }]} />;

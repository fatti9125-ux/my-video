import React from "react";
import { AbsoluteFill } from "remotion";
import { Svg } from "../Thanksgiving3/Episode";
import { Act } from "../VP/VKit";
import { Plate, Storm } from "./WKit";

export const WHKitTest: React.FC = () => (
  <AbsoluteFill>
    <Svg bg={<Plate n="storm" />}>
      <Act c="wh_redcoat" x={900} y={1010} h={420} e={3} />
      <Storm groundY={840} />
    </Svg>
  </AbsoluteFill>
);

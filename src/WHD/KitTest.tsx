import React from "react";
import { AbsoluteFill } from "remotion";
import { Svg } from "../Thanksgiving3/Episode";
import { Quill } from "../Thanksgiving3/Kit";
import { Act } from "../VP/VKit";
import { Meter, P, Plate, Flames, Smoke, Stink } from "./WKit";

export const WHKitTest: React.FC = () => (
  <AbsoluteFill>
    <Svg bg={<Plate n="studio" />}>
      <Meter x={1180} y={760} w={760} score={7} at={0} />
      <Quill pose="speaking_facing_right" x={470} y={1010} h={520} talk />
      <Act c="wh_andrew_jackson" x={1700} y={1010} h={420} e={3} />
      <P k="wh_props_1814" p={13} x={300} y={1040} h={150} />
      <Stink x={300} y={900} at={0} />
      <Flames x={900} y={1060} at={0} />
      <Smoke x={900} y={900} at={0} />
    </Svg>
  </AbsoluteFill>
);

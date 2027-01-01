import { Pb7, PB7_FRAMES } from "./PB/Pb2";
import { PbFull, PBFULL_FRAMES } from "./PB/PbFull";
import { WCAST, WFaces } from "./WW/Faces";
import { WwFull, WWF_FRAMES } from "./WW/WwFull";
import { Army5, Cast5, CAST5, Strip5 } from "./PB/MotionTest";
import { ActTest, ACT_FRAMES } from "./HATE/ActTest";
import { Hate1, HATE1_FRAMES } from "./HATE/Hate1";
import { Hate2, HATE2_FRAMES } from "./HATE/Hate2";
import { Hate3, HATE3_FRAMES } from "./HATE/Hate3";
import { Hate4, HATE4_FRAMES } from "./HATE/Hate4";
import { HateCast, CAST_FRAMES } from "./HATE/Cast";
import { Sample40, SAMPLE40_DURATION } from "./VPD/Sample40";
import { Composition } from "remotion";
import { HelloWorld } from "./HelloWorld";
import { MotionDemo } from "./MotionDemo";
import { EmuWar, EMU_WAR_DURATION } from "./EmuWar";
import { RigTest } from "./rig/RigTest";
import { HandTest } from "./rig/HandTest";
import { PuppetTest, QuillTest } from "./Thanksgiving/PuppetTest";
import { BgTest } from "./Thanksgiving/BgTest";
import { Thanksgiving, TG_DURATION } from "./Thanksgiving";
import { Thanksgiving2, TG2_DURATION } from "./Thanksgiving2";
import { WalkTest } from "./Thanksgiving3/WalkTest";
import { Thanksgiving3, TG3_DURATION } from "./Thanksgiving3";
import { CH4_6_DURATION, ThanksgivingCh4to6 } from "./Thanksgiving3/Ch4to6";
import { CH7_DURATION, ThanksgivingCh7 } from "./Thanksgiving3/Ch7";
import { CH8_10_DURATION, ThanksgivingCh8to10 } from "./Thanksgiving3/Ch8to10";
import { CH11_13_DURATION, ThanksgivingCh11to13 } from "./Thanksgiving3/Ch11to13";
import { CH14_END_DURATION, ThanksgivingCh14toEnd } from "./Thanksgiving3/Ch14toEnd";
import { FINAL_DURATION, ThanksgivingFinal } from "./Thanksgiving3/Final";
import { VP1_DURATION, VicePresidents1 } from "./VP/VP1";
import { VP1_BG, VP1_FX, VP2_BG, VP2_FX, VP3_BG, VP3_FX, VPD1_BG, VPD1_FX, VPD5_BG, VPD5_FX } from "./VP/ExportPasses";
import { VP3_DURATION, VicePresidents3 } from "./VP/VP3";
import { VP4_DURATION, VicePresidents4 } from "./VP/VP4";
import { VP5_DURATION, VicePresidents5 } from "./VP/VP5";
import { VP_FULL_DURATION, VicePresidentsFull } from "./VP/Full";
import { PILOT_DURATION, VPPilot } from "./VP/Pilot";
import { WHKitTest } from "./WHD/KitTest";
import { WALK_PAGES, WalkTest as WHWalkTest } from "./WHD/WalkTest";
import { QuillBeakTest } from "./WHD/QuillBeakTest";
import { WH1_DURATION, WhiteHouse1 } from "./WHD/WH1";
import { AJ1_DURATION, AndrewJackson1 } from "./AJ/AJ1";
import { AJ2_DURATION, AndrewJackson2 } from "./AJ/AJ2";
import { AJ3_DURATION, AndrewJackson3 } from "./AJ/AJ3";
import { AJ4_DURATION, AndrewJackson4 } from "./AJ/AJ4";
import { AJ_FULL_DURATION, AndrewJacksonFull } from "./AJ/AJFull";
import { VPD1_DURATION, VPDeaths1 } from "./VPD/VPD1";
import { VPD5_DURATION, VPDeaths5 } from "./VPD/VPD5";
import { VPD_REST_DURATION, VPDeathsRest } from "./VPD/VPDRest";
import { VPD_FULL_DURATION, VPDeathsFull } from "./VPD/VPDFull";
import { VPDThumb } from "./VPD/Thumb";
import { HATE_THUMB, HateThumb } from "./HATE/Thumb";
import { HateThumb3 } from "./HATE/Thumb3";
import { HateThumb4, THUMB4 } from "./HATE/Thumb4";
import { USDTest, USDCast, USDFxTest } from "./USD/Test";
import { USD1_DURATION, USDPart1 } from "./USD/USD1";
import { USD2_DURATION, USDPart2 } from "./USD/USD2";
import { USD3_DURATION, USDPart3 } from "./USD/USD3";
import { USD4_DURATION, USDPart4 } from "./USD/USD4";
import { USD5_DURATION, USDPart5 } from "./USD/USD5";
import { WH2_DURATION, WhiteHouse2 } from "./WHD/WH2";
import { WH_FIRST_DURATION, WhiteHouseFirst } from "./WHD/First";
import { WH3_DURATION, WhiteHouse3 } from "./WHD/WH3";
import { WH4_DURATION, WhiteHouse4 } from "./WHD/WH4";
import { WH_FULL_DURATION, WhiteHouseFull } from "./WHD/Full";
import { VP2_DURATION, VicePresidents2 } from "./VP/VP2";

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="HelloWorld" component={HelloWorld} durationInFrames={90} fps={30} width={1920} height={1080} />
    <Composition id="MotionDemo" component={MotionDemo} durationInFrames={235} fps={30} width={1920} height={1080} />
    <Composition id="RigTest" component={RigTest} durationInFrames={120} fps={30} width={1920} height={1080} />
    <Composition id="HandTest" component={HandTest} durationInFrames={60} fps={30} width={1920} height={1080} />
    <Composition id="TgPuppetTest" component={PuppetTest} durationInFrames={60} fps={30} width={1920} height={1080} />
    <Composition id="TgQuillTest" component={QuillTest} durationInFrames={60} fps={30} width={1920} height={1080} />
    <Composition id="TgBgTest" component={BgTest} durationInFrames={10} fps={30} width={1920} height={1080} />
    <Composition id="ThanksgivingCh1to3" component={Thanksgiving} durationInFrames={TG_DURATION} fps={30} width={1920} height={1080} />
    <Composition id="ThanksgivingColdOpenCh1" component={Thanksgiving2} durationInFrames={TG2_DURATION} fps={30} width={1920} height={1080} />
    <Composition id="TgWalkTest" component={WalkTest} durationInFrames={64} fps={30} width={1920} height={1080} />
    <Composition id="ThanksgivingFull" component={Thanksgiving3} durationInFrames={TG3_DURATION} fps={30} width={1920} height={1080} />
    <Composition id="ThanksgivingCh4to6" component={ThanksgivingCh4to6} durationInFrames={CH4_6_DURATION} fps={30} width={1920} height={1080} />
    <Composition id="VPPilot" component={VPPilot} durationInFrames={PILOT_DURATION} fps={30} width={1920} height={1080} />
    <Composition id="WHKitTest" component={WHKitTest} durationInFrames={60} fps={30} width={1920} height={1080} />
    <Composition id="WHWalkTest" component={WHWalkTest} durationInFrames={32 * WALK_PAGES} fps={30} width={1920} height={1080} />
    <Composition id="QuillBeakTest" component={QuillBeakTest} durationInFrames={1} fps={30} width={1920} height={1080} />
    <Composition id="AndrewJackson1" component={AndrewJackson1} durationInFrames={AJ1_DURATION} fps={30} width={1920} height={1080} />
    <Composition id="AndrewJackson2" component={AndrewJackson2} durationInFrames={AJ2_DURATION} fps={30} width={1920} height={1080} />
    <Composition id="AndrewJackson3" component={AndrewJackson3} durationInFrames={AJ3_DURATION} fps={30} width={1920} height={1080} />
    <Composition id="AndrewJackson4" component={AndrewJackson4} durationInFrames={AJ4_DURATION} fps={30} width={1920} height={1080} />
    <Composition id="AndrewJacksonFull" component={AndrewJacksonFull} durationInFrames={AJ_FULL_DURATION} fps={30} width={1920} height={1080} />
    <Composition id="VPDeaths5" component={VPDeaths5} durationInFrames={VPD5_DURATION} fps={30} width={1920} height={1080} />
    <Composition id="VPDeaths5-BG" component={VPD5_BG} durationInFrames={VPD5_DURATION} fps={30} width={1920} height={1080} />
    <Composition id="VPDeaths5-FX" component={VPD5_FX} durationInFrames={VPD5_DURATION} fps={30} width={1920} height={1080} />
    <Composition id="VPDeathsRest" component={VPDeathsRest} durationInFrames={VPD_REST_DURATION} fps={30} width={1920} height={1080} />
    <Composition id="USDPart1" component={USDPart1} durationInFrames={USD1_DURATION} fps={30} width={1920} height={1080} />
      <Composition id="USDPart2" component={USDPart2} durationInFrames={USD2_DURATION} fps={30} width={1920} height={1080} />
      <Composition id="USDPart3" component={USDPart3} durationInFrames={USD3_DURATION} fps={30} width={1920} height={1080} />
      <Composition id="USDPart4" component={USDPart4} durationInFrames={USD4_DURATION} fps={30} width={1920} height={1080} />
      <Composition id="USDPart5" component={USDPart5} durationInFrames={USD5_DURATION} fps={30} width={1920} height={1080} />
      <Composition id="USDCast" component={USDCast} durationInFrames={1} fps={30} width={1920} height={1080} defaultProps={{ cs: ["elbridge_gerry"] }} />
      <Composition id="USDFxTest" component={USDFxTest} durationInFrames={60} fps={30} width={1920} height={1080} />
      <Composition id="USDTest" component={USDTest} durationInFrames={1} fps={30} width={1920} height={1080} defaultProps={{ c: "elbridge_gerry" }} />
    <Composition id="HateThumb4" component={HateThumb4} defaultProps={THUMB4} durationInFrames={60} fps={30} width={1920} height={1080} />
    <Composition id="HateThumb3" component={HateThumb3} durationInFrames={60} fps={30} width={1920} height={1080} />
    <Composition id="HateThumb" component={HateThumb} defaultProps={HATE_THUMB} durationInFrames={30} fps={30} width={1920} height={1080} />
    <Composition id="VPDThumb" component={VPDThumb} durationInFrames={1} fps={30} width={1920} height={1080} />
    <Composition id="PbFull" component={PbFull} durationInFrames={PBFULL_FRAMES} fps={30} width={1920} height={1080} />
    <Composition id="WFaces" component={WFaces} durationInFrames={WCAST.length} fps={30} width={1920} height={1080} />
    <Composition id="WwFull" component={WwFull} durationInFrames={WWF_FRAMES} fps={30} width={1920} height={1080} />
    <Composition id="Pb7" component={Pb7} durationInFrames={PB7_FRAMES} fps={30} width={1920} height={1080} />
    <Composition id="Cast5" component={Cast5} durationInFrames={400} fps={30} width={1920} height={1080} />
    <Composition id="Strip5" component={Strip5} durationInFrames={400} fps={30} width={1920} height={1080} defaultProps={{ c: "George_Washington_1755" }} />
    <Composition id="Army5" component={Army5} durationInFrames={400} fps={30} width={1920} height={1080} defaultProps={{ c: "Virginia_Continental_1776" }} />
    <Composition id="ActTest" component={ActTest} durationInFrames={ACT_FRAMES} fps={30} width={1920} height={1080} />
    <Composition id="Hate1" component={Hate1} durationInFrames={HATE1_FRAMES} fps={30} width={1920} height={1080} />
    <Composition id="Hate2" component={Hate2} durationInFrames={HATE2_FRAMES} fps={30} width={1920} height={1080} />
    <Composition id="Hate3" component={Hate3} durationInFrames={HATE3_FRAMES} fps={30} width={1920} height={1080} />
    <Composition id="Hate4" component={Hate4} durationInFrames={HATE4_FRAMES} fps={30} width={1920} height={1080} />
    <Composition id="HateCast" component={HateCast} durationInFrames={CAST_FRAMES} fps={30} width={1920} height={1080} />
    <Composition id="Sample40" component={Sample40} durationInFrames={SAMPLE40_DURATION} fps={30} width={1920} height={1080} />
    <Composition id="VPDeathsFull" component={VPDeathsFull} durationInFrames={VPD_FULL_DURATION} fps={30} width={1920} height={1080} />
    <Composition id="VPDeaths1" component={VPDeaths1} durationInFrames={VPD1_DURATION} fps={30} width={1920} height={1080} />
    <Composition id="VPDeaths1-BG" component={VPD1_BG} durationInFrames={VPD1_DURATION} fps={30} width={1920} height={1080} />
    <Composition id="VPDeaths1-FX" component={VPD1_FX} durationInFrames={VPD1_DURATION} fps={30} width={1920} height={1080} />
    <Composition id="WhiteHouse1" component={WhiteHouse1} durationInFrames={WH1_DURATION} fps={30} width={1920} height={1080} />
    <Composition id="WhiteHouse2" component={WhiteHouse2} durationInFrames={WH2_DURATION} fps={30} width={1920} height={1080} />
    <Composition id="WhiteHouseFirst" component={WhiteHouseFirst} durationInFrames={WH_FIRST_DURATION} fps={30} width={1920} height={1080} />
    <Composition id="WhiteHouse3" component={WhiteHouse3} durationInFrames={WH3_DURATION} fps={30} width={1920} height={1080} />
    <Composition id="WhiteHouse4" component={WhiteHouse4} durationInFrames={WH4_DURATION} fps={30} width={1920} height={1080} />
    <Composition id="WhiteHouseFull" component={WhiteHouseFull} durationInFrames={WH_FULL_DURATION} fps={30} width={1920} height={1080} />
    <Composition id="VicePresidents1" component={VicePresidents1} durationInFrames={VP1_DURATION} fps={30} width={1920} height={1080} />
    <Composition id="VicePresidents1-BG" component={VP1_BG} durationInFrames={VP1_DURATION} fps={30} width={1920} height={1080} />
    <Composition id="VicePresidents1-FX" component={VP1_FX} durationInFrames={VP1_DURATION} fps={30} width={1920} height={1080} />
    <Composition id="VicePresidents2" component={VicePresidents2} durationInFrames={VP2_DURATION} fps={30} width={1920} height={1080} />
    <Composition id="VicePresidents2-BG" component={VP2_BG} durationInFrames={VP2_DURATION} fps={30} width={1920} height={1080} />
    <Composition id="VicePresidents2-FX" component={VP2_FX} durationInFrames={VP2_DURATION} fps={30} width={1920} height={1080} />
    <Composition id="VicePresidents3" component={VicePresidents3} durationInFrames={VP3_DURATION} fps={30} width={1920} height={1080} />
    <Composition id="VicePresidents3-BG" component={VP3_BG} durationInFrames={VP3_DURATION} fps={30} width={1920} height={1080} />
    <Composition id="VicePresidents4" component={VicePresidents4} durationInFrames={VP4_DURATION} fps={30} width={1920} height={1080} />
    <Composition id="VicePresidents5" component={VicePresidents5} durationInFrames={VP5_DURATION} fps={30} width={1920} height={1080} />
    <Composition id="VicePresidentsFull" component={VicePresidentsFull} durationInFrames={VP_FULL_DURATION} fps={30} width={1920} height={1080} />
    <Composition id="VicePresidents3-FX" component={VP3_FX} durationInFrames={VP3_DURATION} fps={30} width={1920} height={1080} />
    <Composition id="ThanksgivingCh7" component={ThanksgivingCh7} durationInFrames={CH7_DURATION} fps={30} width={1920} height={1080} />
    <Composition id="ThanksgivingCh8to10" component={ThanksgivingCh8to10} durationInFrames={CH8_10_DURATION} fps={30} width={1920} height={1080} />
    <Composition id="ThanksgivingCh11to13" component={ThanksgivingCh11to13} durationInFrames={CH11_13_DURATION} fps={30} width={1920} height={1080} />
    <Composition id="ThanksgivingCh14toEnd" component={ThanksgivingCh14toEnd} durationInFrames={CH14_END_DURATION} fps={30} width={1920} height={1080} />
    <Composition id="ThanksgivingFinal" component={ThanksgivingFinal} durationInFrames={FINAL_DURATION} fps={30} width={1920} height={1080} />
    <Composition id="EmuWar" component={EmuWar} durationInFrames={EMU_WAR_DURATION} fps={30} width={1920} height={1080} />
  </>
);

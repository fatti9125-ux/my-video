import { bundle } from "@remotion/bundler";
import { renderFrames, selectComposition } from "@remotion/renderer";
import path from "path";
import fs from "fs";
// quick look at a whole comp: COMP=<id> [N=45] [SCALE=0.4] [FROM=0 TO=..] node _sweep.mjs <outdir>
const B = "/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell";
const out = process.argv[2], N = Number(process.env.N || 45); fs.mkdirSync(out, { recursive: true });
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts"), symlinkPublicDir: true });
try {
  const composition = await selectComposition({ serveUrl, id: process.env.COMP, browserExecutable: B, inputProps: {} });
  const a = Number(process.env.FROM || 0), b = Math.min(composition.durationInFrames - 1, Number(process.env.TO || 1e9));
  await renderFrames({ serveUrl, composition, inputProps: {}, outputDir: out, imageFormat: "jpeg", jpegQuality: 90, everyNthFrame: N, frameRange: [a, b], concurrency: Number(process.env.CONC || 4), scale: Number(process.env.SCALE || 0.4), browserExecutable: B, muted: true, onStart: () => {}, onFrameUpdate: () => {}, timeoutInMilliseconds: 120000 });
  console.log("SWEPT");
} finally { fs.rmSync(serveUrl, { recursive: true, force: true }); }

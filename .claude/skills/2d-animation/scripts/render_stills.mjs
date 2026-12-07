import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import path from "path";
// 4K stills of given frames: COMP=<id> node render_stills.mjs <outdir> f1 f2 ...
const B = "/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell";
const [out, ...fr] = process.argv.slice(2);
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts"), symlinkPublicDir: true });
const composition = await selectComposition({ serveUrl, id: process.env.COMP || "AndrewJackson1", browserExecutable: B });
for (const f of fr.map(Number)) {
  await renderStill({ serveUrl, composition, frame: f, output: `${out}/s${String(f).padStart(5, "0")}.png`, scale: 2, browserExecutable: B, timeoutInMilliseconds: 180000 });
  console.log("STILL", f);
}

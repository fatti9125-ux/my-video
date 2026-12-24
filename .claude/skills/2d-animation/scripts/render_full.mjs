import { bundle } from "@remotion/bundler";
import { renderMedia, selectComposition } from "@remotion/renderer";
import path from "path"; import fs from "fs";
// full film in resumable ranges: node _rfull.mjs <outdir> Comp:frames[:from-to] ...   (AUDIO=1: sfx-only wavs instead)
const B = "/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell";
const [out, ...jobs] = process.argv.slice(2), STEP = Number(process.env.STEP || 1500), AU = !!process.env.AUDIO, log = (s) => { fs.appendFileSync(`${out}/progress.log`, `${s} ${new Date().toTimeString().slice(0, 8)}\n`); };
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts"), symlinkPublicDir: true });
try {
  for (const j of jobs) {
    const [id, n, rg] = j.split(":"), inputProps = AU ? { noAudio: true } : {};
    const composition = await selectComposition({ serveUrl, id, browserExecutable: B, inputProps }), N = Math.min(+n, composition.durationInFrames); log(`${id} comp ${composition.durationInFrames} use ${N}`);
    const rs = rg ? [rg.split("-").map(Number)] : Array.from({ length: Math.ceil(N / STEP) }, (_, i) => [i * STEP, Math.min(N, (i + 1) * STEP) - 1]);
    for (const [a, b] of rs) {
      const x = AU ? "wav" : "mp4", f = `${out}/${id}_${String(a).padStart(5, "0")}.${x}`; if (fs.existsSync(f)) continue;
      for (let t = 0; t < 3; t++) try {
        await renderMedia({ serveUrl, composition, inputProps, codec: AU ? "wav" : "h264", ...(AU ? {} : { crf: 13, muted: true, x264Preset: process.env.PRESET || "medium", scale: Number(process.env.SCALE || 1) }), frameRange: [a, b], concurrency: Number(process.env.CONC || 4), outputLocation: `${out}/tmp.${id}.${x}`, browserExecutable: B, logLevel: "error", timeoutInMilliseconds: 120000 });
        fs.renameSync(`${out}/tmp.${id}.${x}`, f); log(`DONE ${id} ${a}-${b}`); break;
      } catch (e) { log(`ERR ${id} ${a} try${t}: ${String(e).slice(0, 200)}`); }
    }
  }
  log("ALL");
} finally { fs.rmSync(serveUrl, { recursive: true, force: true }); }

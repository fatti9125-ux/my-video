import { bundle } from "@remotion/bundler";
import { renderMedia, selectComposition } from "@remotion/renderer";
import { execFileSync } from "child_process";
import fs from "fs";
import path from "path";
// usage (repo root): COMP=<id> OUT=out/<dir> [SUB=150] [CONC=1] node render_chunks.mjs  (wrap in a run.sh with 3 retries, then concat + audio + loudnorm)
// Full film, disk-lean: each 600-frame chunk is rendered at 4K (crf 18), immediately encoded to the
// upload-safe delivery format (yuv420p tv range, High@5.1, keyint 60, bt709), and the raw chunk deleted.
// Encoded chunks share identical settings, so they concat with -c copy. Re-run resumes from existing e*.mp4.
const B = "/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell";
const COMP = process.env.COMP || "AndrewJackson1", OUT = process.env.OUT || "out/ajfull";
const D = `${OUT}/chunks`; fs.mkdirSync(D, { recursive: true });
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts"), symlinkPublicDir: true })  // a copied public/ is 2 GB and filled the disk;
const composition = await selectComposition({ serveUrl, id: COMP, browserExecutable: B });
const N = composition.durationInFrames;
console.log("DURATION", N);
const only = process.env.ONLY ? process.env.ONLY.split(",").map(Number) : null;
for (let a = 0, k = 0; a < N; a += 600, k++) {
  const enc = `${D}/e${String(k).padStart(3, "0")}.mp4`;
  if (fs.existsSync(enc) || (only && !only.includes(k))) continue;
  const raw = `${D}/r${String(k).padStart(3, "0")}.mp4`;
  const b = Math.min(N - 1, a + 599);
  // sub-ranges of SUB frames, each in a fresh browser (one 600-frame run crashed the page on memory), joined with -c copy
  const SUB = process.env.SUB ? Number(process.env.SUB) : 600, subs = [];
  for (let s = a; s <= b; s += SUB) {
    const sp = `${raw}.${s}.mp4`; subs.push(sp);
    if (fs.existsSync(sp)) continue;
    await renderMedia({ serveUrl, composition, codec: "h264", crf: 18, scale: 2, muted: true, frameRange: [s, Math.min(b, s + SUB - 1)],
      outputLocation: sp + ".tmp.mp4", concurrency: process.env.CONC ? Number(process.env.CONC) : null, browserExecutable: B, timeoutInMilliseconds: 180000 });
    fs.renameSync(sp + ".tmp.mp4", sp);
    console.log("SUB", k, s);
  }
  fs.writeFileSync(`${raw}.txt`, subs.map((p) => `file '${path.resolve(p)}'`).join("\n") + "\n");
  execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", `${raw}.txt`, "-c", "copy", raw]);
  for (const p of subs) fs.rmSync(p); fs.rmSync(`${raw}.txt`);
  execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-i", raw, "-vf", "scale=in_range=pc:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709,format=yuv420p", "-c:v", "libx264",
    "-preset", "slow", "-tune", "animation", "-profile:v", "high", "-level:v", "5.1", "-crf", "20", "-maxrate", process.env.MAXR || "12000k", "-bufsize", process.env.BUFS || "24000k",
    "-x264-params", "keyint=60:min-keyint=1:scenecut=40:ref=4", "-color_range", "tv", "-colorspace", "bt709", "-color_primaries", "bt709",
    "-color_trc", "bt709", "-an", enc + ".tmp.mp4"]);
  fs.renameSync(enc + ".tmp.mp4", enc); fs.rmSync(raw);
  console.log("CHUNK", k, "done", Math.round(fs.statSync(enc).size / 1e6), "MB");
}
// Audio in 3000-frame slices (whole-film mixing needs a full-length temp wav per sound asset and runs out of disk);
// 48 kHz / 30 fps = 1600 samples per frame, so the slices join sample-exact.
if (!fs.existsSync(`${OUT}/audio.wav`)) {
  const parts = [];
  for (let a = 0, k = 0; a < N; a += 3000, k++) {
    const w = `${OUT}/a${String(k).padStart(2, "0")}.wav`; parts.push(w);
    if (fs.existsSync(w)) continue;
    await renderMedia({ serveUrl, composition, codec: "wav", frameRange: [a, Math.min(N - 1, a + 2999)], outputLocation: w + ".tmp.wav",
      browserExecutable: B, timeoutInMilliseconds: 180000 });
    fs.renameSync(w + ".tmp.wav", w);
    for (const d of fs.readdirSync("/tmp")) if (d.startsWith("remotion-v4") && d.includes("assets")) fs.rmSync("/tmp/" + d, { recursive: true, force: true });
    console.log("AUDIO", k, "done");
  }
  fs.writeFileSync(`${OUT}/alist.txt`, parts.map((p) => `file '${path.resolve(p)}'`).join("\n") + "\n");
  execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", `${OUT}/alist.txt`, "-c", "copy", `${OUT}/audio.wav`]);
  for (const p of parts) fs.rmSync(p);
}
fs.rmSync(serveUrl, { recursive: true, force: true });
console.log("RENDER DONE");

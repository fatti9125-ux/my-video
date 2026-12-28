import { bundle } from "@remotion/bundler";
import { openBrowser, renderStill, selectComposition } from "@remotion/renderer";
import path from "path"; import fs from "fs";
// many stills, one bundle, N browsers: COMP=<id> SCALE=.5 [N=3] [BUNDLE=dir keep/reuse] node _rq.mjs <absdir> f1 f2 ...
const B = "/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell";
const [out, ...fr] = process.argv.slice(2), N = Number(process.env.N || 3), scale = Number(process.env.SCALE || 0.5), inputProps = process.env.PROPS ? JSON.parse(process.env.PROPS) : { noAudio: true };
fs.mkdirSync(out, { recursive: true });
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts"), symlinkPublicDir: true });
const q = fr.map(Number);
try {
  await Promise.all(Array.from({ length: N }, async () => {
    const b = await openBrowser("chrome", { browserExecutable: B });
    const composition = await selectComposition({ serveUrl, id: process.env.COMP || "PbFull", puppeteerInstance: b, inputProps, logLevel: "error" });
    for (let f; (f = q.shift()) !== undefined;) try { await renderStill({ serveUrl, composition, frame: f, inputProps, puppeteerInstance: b, output: `${out}/s${String(f).padStart(5, "0")}.png`, overwrite: true, scale, timeoutInMilliseconds: 60000, logLevel: "error" }); } catch (e) { console.log("ERR", f, String(e).slice(0, 200)); }
    await b.close({ silent: true });
  }));
} finally { fs.rmSync(serveUrl, { recursive: true, force: true }); }

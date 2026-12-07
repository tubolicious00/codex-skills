import { muxAudio } from "./mux.mjs";
import { bundle } from "@remotion/bundler";
import {
  openBrowser,
  renderMedia,
  selectComposition,
  renderStill,
} from "@remotion/renderer";
import { existsSync, mkdirSync, readFileSync, renameSync } from "node:fs";
import { resolve } from "node:path";
import { validate } from "./plan.mjs";
const films = JSON.parse(readFileSync("src/films.json", "utf8"));
const selection = process.argv[2],
  still = process.argv.includes("--still");
const plans = films.filter(
  (p) =>
    !selection || selection === "all" || selection.split(",").includes(p.id),
);
if (!plans.length) throw Error("Unknown composition " + selection);
const browserExecutable =
  process.env.ERA_CHROME ||
  (existsSync("C:/Program Files/Google/Chrome/Application/chrome.exe")
    ? "C:/Program Files/Google/Chrome/Application/chrome.exe"
    : undefined);
mkdirSync("out", { recursive: true });
mkdirSync("qa", { recursive: true });
const serveUrl = await bundle({ entryPoint: resolve("src/index.tsx") });
const browser = await openBrowser("chrome", { browserExecutable });
try {
  for (const plan of plans) {
    validate(plan);
    const options = {
      serveUrl,
      puppeteerInstance: browser,
      browserExecutable,
      inputProps: { plan },
    };
    const composition = await selectComposition({ ...options, id: plan.id });
    if (still) {
      await renderStill({
        ...options,
        composition,
        frame: 90,
        output: "qa/" + plan.id + ".png",
      });
      continue;
    }
    let last = -1;
    const pending = resolve("out/" + plan.id + ".working.mp4");
    await renderMedia({
      ...options,
      composition,
      outputLocation: pending,
      codec: "h264",
      pixelFormat: "yuv420p",
      audioCodec: "aac",
      audioBitrate: "320k",
      sampleRate: 48000,
      crf: 17,
      x264Preset: "veryfast",
      concurrency: Number(process.env.ERA_CONCURRENCY || 6),
      imageFormat: "jpeg",
      jpegQuality: 94,
      onProgress: ({ progress }) => {
        const n = Math.floor(progress * 10);
        if (n !== last) {
          last = n;
          console.log(plan.id, n * 10 + "%");
        }
      },
    });
    if (plan.audioPath === undefined && !plan.voice) muxAudio(pending, resolve("public/audio",String(plan.film),"master.wav"));
    renameSync(pending, resolve("out/apollo-v2-" + plan.id + ".mp4"));
  }
} finally {
  await browser.close({ silent: true });
}


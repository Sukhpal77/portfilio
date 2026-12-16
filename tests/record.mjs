// Run against a production server on port 3101. Requires ffmpeg.
import { chromium } from "@playwright/test";
import { spawn } from "node:child_process";
import { writeFileSync, mkdirSync } from "node:fs";
import { once } from "node:events";
const out = process.env.CAPTURE_DIR || "recording";
mkdirSync(out, { recursive: true });
const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
const page = await b.newPage({ viewport: { width: 1120, height: 700 } });
const start = new Date("2026-01-01T12:00:00.000Z");
await page.clock.install({ time: start });
await page.clock.pauseAt(new Date(+start + 1000));
await page.goto("http://127.0.0.1:3101/");
await page.waitForSelector("[data-stop]", { state: "attached" });
await page.evaluate(() => document.fonts.ready);
const cdp = await page.context().newCDPSession(page);
const fps = 24;
const encoder = spawn(
  "ffmpeg",
  [
    "-loglevel",
    "error",
    "-y",
    "-f",
    "image2pipe",
    "-framerate",
    String(fps),
    "-i",
    "-",
    "-an",
    "-pix_fmt",
    "yuv420p",
    "-c:v",
    "libx264",
    "-preset",
    "veryfast",
    "-crf",
    "16",
    "-movflags",
    "+faststart",
    out + "/portfolio-scroll.mp4",
  ],
  { stdio: ["pipe", "inherit", "inherit"] },
);
const stops = [3, 7.63, 10.5, 11.0575, 11.615, 12.1725, 12.73, 14.09, 17.35];
let ms = 0;
const rows = [
  "seconds,scroll_y,pass_x_percent,pass_y_percent,turn,scan,active",
];
for (let frame = 0; frame < 474; frame++) {
  const t = frame / fps;
  let n = stops.findLastIndex((x) => x <= t);
  if (n >= 0) {
    const y = Math.round(
      700 * (n + (n === 8 ? 0 : (t - stops[n]) / (stops[n + 1] - stops[n]))),
    );
    await page.evaluate((y) => window.scrollTo(0, y), y);
  }
  const next = Math.round(t * 1000);
  if (next !== ms) await page.clock.runFor(next - ms);
  ms = next;
  const state = await page.evaluate(() => {
    const style = document.querySelector(".pass").style;
    return [
      scrollY,
      style.left,
      style.top,
      style.getPropertyValue("--flip"),
      document.querySelector(".percent").textContent,
      document.querySelector(".stage").dataset.stop,
    ];
  });
  rows.push([t.toFixed(3), ...state].join(","));
  const result = await cdp.send("Page.captureScreenshot", {
    format: "jpeg",
    quality: 92,
    optimizeForSpeed: true,
  });
  const img = Buffer.from(result.data, "base64");
  if (!encoder.stdin.write(img)) await once(encoder.stdin, "drain");
  if (
    frame % 24 === 0 ||
    [
      26, 52, 69, 86, 98, 110, 146, 182, 196, 230, 252, 269, 287, 305, 340, 387,
      393, 396, 412,
    ].includes(frame)
  ) {
    writeFileSync(out + "/" + frame + ".jpg", img);
    console.log(rows.at(-1));
  }
}
writeFileSync(out + "/motion.csv", rows.join("\n"));
encoder.stdin.end();
await once(encoder, "close");
await b.close();

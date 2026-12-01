#!/usr/bin/env node
// Render the profile banner to assets/banner-light.gif and assets/banner-dark.gif.
//
//   NODE_PATH="$(npm root -g)" node tools/banner/render.cjs
//
// Needs Playwright (with Chromium) and ffmpeg. Frames go to a temp folder and are deleted afterwards.
const fs = require("fs");
const os = require("os");
const path = require("path");
const { execFileSync } = require("child_process");
const { chromium } = require("playwright");

const HERE = __dirname;
const ROOT = path.resolve(HERE, "..", "..");
const FPS = 20;
const WIDTH = 1200;
const HEIGHT = 300;

function page(theme) {
  const avatar = "data:image/jpeg;base64," + fs.readFileSync(path.join(HERE, "avatar.jpg")).toString("base64");
  const logo = fs.readFileSync(path.join(HERE, "remodule.svg"), "utf8").replace(/ width="\d+" height="\d+"/, "");
  return fs
    .readFileSync(path.join(HERE, "banner.html"), "utf8")
    .replaceAll("{{THEME}}", theme)
    .replaceAll("{{AVATAR}}", avatar)
    .replaceAll("{{LOGO}}", logo);
}

async function main() {
  const browser = await chromium.launch();
  try {
    for (const theme of ["light", "dark"]) {
      const tab = await browser.newPage({ viewport: { width: WIDTH, height: HEIGHT }, deviceScaleFactor: 2 });
      await tab.setContent(page(theme), { waitUntil: "load" });
      const loop = await tab.evaluate(() => window.LOOP);
      const frames = fs.mkdtempSync(path.join(os.tmpdir(), `banner-${theme}-`));
      const count = Math.round(loop * FPS);
      for (let i = 0; i < count; i++) {
        await tab.evaluate((t) => window.seek(t), i / FPS);
        await tab.screenshot({ path: path.join(frames, `f${String(i).padStart(4, "0")}.png`) });
      }
      await tab.close();
      const out = path.join(ROOT, "assets", `banner-${theme}.gif`);
      const input = ["-framerate", String(FPS), "-i", path.join(frames, "f%04d.png")];
      const palette = path.join(frames, "palette.png");
      execFileSync("ffmpeg", ["-v", "error", "-y", ...input, "-vf", "palettegen=max_colors=128:stats_mode=full", palette]);
      execFileSync("ffmpeg", [
        "-v", "error", "-y", ...input, "-i", palette,
        "-lavfi", "paletteuse=dither=sierra2_4a:diff_mode=rectangle",
        "-loop", "0", out,
      ]);
      fs.rmSync(frames, { recursive: true, force: true });
      console.log(`banner: ${path.relative(ROOT, out)} (${count} frames, ${(fs.statSync(out).size / 1024).toFixed(0)} KB)`);
    }
  } finally {
    await browser.close();
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});

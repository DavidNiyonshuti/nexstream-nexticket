#!/usr/bin/env node
/**
 * Renders the animated SVG logos to transparent PNG frame sequences by
 * driving headless Chrome over the DevTools protocol (no npm deps).
 * Each frame seeks every CSS animation to an exact time, so output is
 * frame-accurate regardless of machine speed.
 *
 *   node tools/render_video.mjs <out-dir>
 * then: bash tools/encode_video.sh <out-dir>
 */
import { spawn } from "node:child_process";
import { readFileSync, mkdirSync, writeFileSync } from "node:fs";
import { join, dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const OUT = resolve(process.argv[2] || join(ROOT, "video-frames"));
const CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const FPS = 60;
const LEAD_IN = 0.4;   // s of empty frame before the logo starts
const ANIM = 3.6;      // s, CSS animation length
const HOLD = 1.0;      // s, logo held after the animation ends
const WIDTH = 2400;    // px, rendered logo width (native for 4K; scaled down by ffmpeg otherwise)

const JOBS = [
  { name: "nexstream-light", file: "logos/nexstream/nexstream-logo-animated.svg", vb: [1690, 315] },
  { name: "nexstream-dark", file: "logos/nexstream/nexstream-logo-animated-dark.svg", vb: [1690, 315] },
  { name: "nexticket-light", file: "logos/nexticket/nexticket-logo-animated.svg", vb: [1320, 275] },
  { name: "nexticket-dark", file: "logos/nexticket/nexticket-logo-animated-dark.svg", vb: [1320, 275] },
];

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function cdpConnect(port) {
  for (let i = 0; i < 50; i++) {
    try {
      const list = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
      const page = list.find((t) => t.type === "page");
      if (page) {
        const ws = new WebSocket(page.webSocketDebuggerUrl);
        await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
        let id = 0; const pending = new Map();
        ws.onmessage = (ev) => {
          const msg = JSON.parse(ev.data);
          if (msg.id && pending.has(msg.id)) {
            const { res, rej } = pending.get(msg.id); pending.delete(msg.id);
            msg.error ? rej(new Error(msg.error.message)) : res(msg.result);
          }
        };
        const send = (method, params = {}) => new Promise((res, rej) => {
          const mid = ++id; pending.set(mid, { res, rej });
          ws.send(JSON.stringify({ id: mid, method, params }));
        });
        return { send, close: () => ws.close() };
      }
    } catch { /* not up yet */ }
    await sleep(200);
  }
  throw new Error("Chrome DevTools did not come up");
}

async function main() {
  const port = 9300 + Math.floor(Math.random() * 500);
  const chrome = spawn(CHROME, [
    "--headless=new", `--remote-debugging-port=${port}`, "--disable-gpu",
    "--hide-scrollbars", `--user-data-dir=${join(OUT, ".chrome-profile")}`, "about:blank",
  ], { stdio: "ignore" });
  mkdirSync(OUT, { recursive: true });
  try {
    const cdp = await cdpConnect(port);
    await cdp.send("Page.enable");
    await cdp.send("Runtime.enable");
    await cdp.send("Emulation.setDefaultBackgroundColorOverride", { color: { r: 0, g: 0, b: 0, a: 0 } });

    for (const job of JOBS) {
      const h = Math.round(WIDTH * job.vb[1] / job.vb[0] / 2) * 2; // even height for yuv420
      await cdp.send("Emulation.setDeviceMetricsOverride", { width: WIDTH, height: h, deviceScaleFactor: 1, mobile: false });
      const svg = readFileSync(join(ROOT, job.file), "utf8")
        .replace(/width="\d+" height="\d+"/, `width="${WIDTH}" height="${h}" preserveAspectRatio="xMidYMid meet"`);
      const html = `<!doctype html><html><body style="margin:0;background:transparent;overflow:hidden">${svg}</body></html>`;
      const htmlPath = join(OUT, `${job.name}.html`);
      writeFileSync(htmlPath, html);
      await cdp.send("Page.navigate", { url: "file://" + htmlPath });
      await sleep(600);
      // pause everything so we control the clock
      await cdp.send("Runtime.evaluate", { expression: "document.getAnimations().forEach(a=>a.pause()); true" });

      const dir = join(OUT, job.name); mkdirSync(dir, { recursive: true });
      const total = Math.round((LEAD_IN + ANIM + HOLD) * FPS);
      for (let f = 0; f < total; f++) {
        const t = f / FPS - LEAD_IN;
        // before the lead-in ends, hold the very first animation frame (logo hidden)
        const ms = Math.max(0, t) * 1000;
        // after ANIM, animations with fill "both" hold their final state
        await cdp.send("Runtime.evaluate", {
          expression: `document.getAnimations().forEach(a=>{a.currentTime=${Math.min(ms, ANIM * 1000 + 600)}}); true`,
          awaitPromise: false,
        });
        const shot = await cdp.send("Page.captureScreenshot", { format: "png", captureBeyondViewport: false });
        writeFileSync(join(dir, `f${String(f).padStart(4, "0")}.png`), Buffer.from(shot.data, "base64"));
      }
      console.log(`${job.name}: ${total} frames @ ${WIDTH}x${h}`);
    }
    cdp.close();
  } finally {
    chrome.kill();
  }
}

main().catch((e) => { console.error(e); process.exit(1); });

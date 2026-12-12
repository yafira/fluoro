// animated riso: turn one image into a short loop of printed frames, then export it
// import from "fluoro-riso/animate". kept out of the main build so the script tag stays small

import { printImage, PRINT_DEFAULTS } from "./print.js";
import { GIFEncoder, quantize, applyPalette } from "gifenc";

export const ANIMATE_DEFAULTS = {
  ...PRINT_DEFAULTS,
  motion: "wobble", // wobble | press | screen | all
  frames: 12,
  delay: 90, // ms per frame
  wobble: 2 // how far the second ink swings, in px
};

const tick = () => new Promise((r) => setTimeout(r, 0));

// settings for frame k of n: the loop goes once around, so the last frame leads back to the first
function frameOptions(o, k) {
  const t = k / o.frames;
  const a = t * Math.PI * 2;
  const out = { ...o };
  if (o.motion === "wobble" || o.motion === "all") {
    // the second ink swings around its registration point
    out.direction = [Math.cos(a), Math.sin(a)];
    out.misregistration = o.wobble;
  }
  if (o.motion === "press" || o.motion === "all") {
    // a new grain pattern each frame, like the jitter of a press run
    out.seed = o.seed + k;
  }
  if (o.motion === "screen" || o.motion === "all") {
    // the halftone dots slide across the page
    const s = o.cell * t;
    out.phase = [[s, s * 0.5], [-s, 0]];
  }
  return out;
}

// render every frame of the loop; returns the canvases and the timing
export async function animateImage(source, options = {}) {
  const o = { ...ANIMATE_DEFAULTS, ...options };
  const frames = [];
  for (let k = 0; k < o.frames; k++) {
    frames.push(printImage(source, frameOptions(o, k)));
    await tick();
  }
  return { frames, delay: Math.max(20, o.delay) };
}

// an animated gif that loops forever
export function toGif(frames, delay) {
  const enc = GIFEncoder();
  frames.forEach((c) => {
    const { width, height } = c;
    const data = c.getContext("2d").getImageData(0, 0, width, height).data;
    const palette = quantize(data, 256);
    const index = applyPalette(data, palette);
    enc.writeFrame(index, width, height, { palette, delay, repeat: 0 });
  });
  enc.finish();
  return new Blob([enc.bytes()], { type: "image/gif" });
}

// a short video, recorded in real time from the canvas. webm where the browser has it, mp4 elsewhere (safari)
export function toVideo(frames, delay) {
  return new Promise((resolve, reject) => {
    if (typeof MediaRecorder === "undefined") {
      reject(new Error("fluoro: this browser can't record video"));
      return;
    }
    const type = ["video/webm;codecs=vp9", "video/webm", "video/mp4"].find((t) => MediaRecorder.isTypeSupported(t));
    const { width, height } = frames[0];
    const cv = document.createElement("canvas");
    cv.width = width;
    cv.height = height;
    const g = cv.getContext("2d");
    const rec = new MediaRecorder(cv.captureStream(1000 / delay), type ? { mimeType: type } : undefined);
    const chunks = [];
    rec.ondataavailable = (e) => chunks.push(e.data);
    rec.onerror = (e) => reject(e.error || new Error("fluoro: recording failed"));
    rec.onstop = () => resolve(new Blob(chunks, { type: (type || "video/webm").split(";")[0] }));
    rec.start();
    let i = 0;
    const step = () => {
      if (i >= frames.length) {
        rec.stop();
        return;
      }
      g.drawImage(frames[i++], 0, 0);
      setTimeout(step, delay);
    };
    step();
  });
}

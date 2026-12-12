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

// wait until a video has shown the frame at time t
function seekTo(video, t) {
  return new Promise((resolve) => {
    if (Math.abs(video.currentTime - t) < 0.01) {
      resolve();
      return;
    }
    const done = () => {
      video.removeEventListener("seeked", done);
      resolve();
    };
    video.addEventListener("seeked", done);
    video.currentTime = t;
  });
}

// clips are short by design: only the first CLIP_SECONDS are used
export const CLIP_SECONDS = 4;

// print a video clip: sample frames evenly across the first few seconds, so the clip itself is the loop
export async function animateVideo(video, options = {}) {
  const o = { ...ANIMATE_DEFAULTS, ...options };
  const span = Math.min(video.duration, CLIP_SECONDS);
  const frames = [];
  for (let k = 0; k < o.frames; k++) {
    await seekTo(video, (k / o.frames) * span);
    frames.push(printImage(video, o));
    await tick();
  }
  // play at the clip's own speed: one loop lasts as long as the section it uses
  return {
    frames,
    delay: Math.max(20, Math.round((span * 1000) / o.frames)),
    truncated: video.duration > CLIP_SECONDS
  };
}

// print an animated gif, frame by frame. needs the ImageDecoder api (chromium browsers for now)
export async function animateGif(bytes, options = {}) {
  if (typeof ImageDecoder === "undefined") {
    throw new Error("fluoro: this browser can't read gif frames yet, try a video or a chromium browser");
  }
  const o = { ...ANIMATE_DEFAULTS, ...options };
  const decoder = new ImageDecoder({ data: bytes, type: "image/gif" });
  await decoder.tracks.ready;
  const count = decoder.tracks.selectedTrack.frameCount;
  const frames = [];
  for (let k = 0; k < o.frames; k++) {
    const index = Math.floor((k * count) / o.frames);
    const { image } = await decoder.decode({ frameIndex: index });
    const c = document.createElement("canvas");
    c.width = image.displayWidth;
    c.height = image.displayHeight;
    c.getContext("2d").drawImage(image, 0, 0);
    image.close();
    frames.push(printImage(c, o));
    await tick();
  }
  decoder.close();
  return { frames, delay: Math.max(20, o.delay) };
}

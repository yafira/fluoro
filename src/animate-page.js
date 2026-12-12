// the upload page for animated riso: pick a gif or a short video, preview the loop, download it

import { animateVideo, animateGif, toGif, toVideo } from "./animate.js";
import { INKS } from "./defaults.js";

const $ = (id) => document.getElementById("loop-" + id);
const preview = $("preview");
const pctx = preview.getContext("2d");
const status = $("status");
const btnGif = $("dl-gif");
const btnVideo = $("dl-video");

let loop = null; // { frames, delay, truncated }
let timer = null;
let runId = 0;
// the upload, kept apart from the page so a new file can't change a loop that's still printing:
// { kind: "video" | "gif", source }
let picture = null;

function setStatus(msg) {
  status.textContent = msg || "";
}

function play() {
  clearInterval(timer);
  if (!loop) return;
  preview.width = loop.frames[0].width;
  preview.height = loop.frames[0].height;
  let i = 0;
  const draw = () => {
    pctx.drawImage(loop.frames[i], 0, 0);
    i = (i + 1) % loop.frames.length;
  };
  draw();
  timer = setInterval(draw, loop.delay);
}

function options() {
  const inks = INKS[$("inks").value] || INKS["pink-blue"];
  return {
    frames: parseInt($("frames").value, 10),
    delay: parseInt($("speed").value, 10),
    inkA: inks[0],
    inkB: inks[1],
    paper: $("paper").value
  };
}

// a video plays at its own speed, so the speed slider is off for it
function setControls(kind) {
  $("speed").disabled = kind === "video";
}

async function render() {
  const id = ++runId;
  if (!picture) return;
  setStatus("printing frames…");
  btnGif.disabled = true;
  btnVideo.disabled = true;
  try {
    const o = options();
    const result = picture.kind === "video"
      ? await animateVideo(picture.source, o)
      : await animateGif(picture.source, o);
    if (id !== runId) return; // a newer change took over
    loop = result;
    play();
    btnGif.disabled = false;
    btnVideo.disabled = false;
    setStatus(result.truncated ? "using the first 4 seconds of this clip" : "");
  } catch (err) {
    setStatus(err.message);
  }
}

// read the file as a gif or a video and keep it apart from the page
$("file").addEventListener("change", async (e) => {
  const file = e.target.files[0];
  if (!file) return;
  picture = null;
  loop = null;
  try {
    if (file.type.startsWith("video/")) {
      const video = document.createElement("video");
      video.muted = true;
      video.playsInline = true;
      video.preload = "auto";
      video.src = URL.createObjectURL(file);
      await new Promise((resolve, reject) => {
        video.onloadeddata = resolve;
        video.onerror = () => reject(new Error("that video didn't load, try an mp4 or a webm"));
      });
      picture = { kind: "video", source: video };
      setControls("video");
    } else if (file.type === "image/gif") {
      picture = { kind: "gif", source: new Uint8Array(await file.arrayBuffer()) };
      setControls("gif");
    } else {
      setStatus("this page takes gifs and videos. still images are in the fluoro tool");
      return;
    }
    render();
  } catch (err) {
    setStatus(err.message || "that file didn't load");
  }
});

["frames", "speed"].forEach((id) => {
  $(id).addEventListener("input", () => {
    $(id + "O") && ($(id + "O").textContent = $(id).value);
    render();
  });
});

// the ink and paper pickers re-print the same clip with new colors
["inks", "paper"].forEach((id) => {
  $(id).addEventListener("input", render);
  $(id).addEventListener("change", render);
});

function download(blob, name) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

btnGif.addEventListener("click", () => {
  if (!loop) return;
  setStatus("encoding gif…");
  setTimeout(() => {
    download(toGif(loop.frames, loop.delay), "fluoro.gif");
    setStatus("");
  }, 20);
});

btnVideo.addEventListener("click", async () => {
  if (!loop) return;
  setStatus("recording video (one loop, in real time)…");
  btnVideo.disabled = true;
  try {
    const blob = await toVideo(loop.frames, loop.delay);
    const ext = blob.type.includes("mp4") ? "mp4" : "webm";
    download(blob, `fluoro.${ext}`);
    setStatus("");
  } catch (err) {
    setStatus(err.message);
  }
  btnVideo.disabled = false;
});

// the upload page for animated riso: pick an image, preview the loop, download it

import { animateImage, toGif, toVideo } from "./animate.js";

const $ = (id) => document.getElementById(id);
const preview = $("preview");
const pctx = preview.getContext("2d");
const status = $("status");
const btnGif = $("dl-gif");
const btnVideo = $("dl-video");

let loop = null; // { frames, delay }
let timer = null;
let runId = 0;

function setStatus(msg) {
  status.textContent = msg || "";
}

function play() {
  clearInterval(timer);
  if (!loop) return;
  let i = 0;
  const draw = () => {
    const f = loop.frames[i];
    preview.width = f.width;
    preview.height = f.height;
    pctx.drawImage(f, 0, 0);
    i = (i + 1) % loop.frames.length;
  };
  draw();
  timer = setInterval(draw, loop.delay);
}

function options() {
  return {
    motion: $("motion").value,
    frames: parseInt($("frames").value, 10),
    delay: parseInt($("speed").value, 10),
    wobble: parseFloat($("wobble").value)
  };
}

async function render() {
  const id = ++runId;
  const source = $("src").dataset.ready ? $("src") : null;
  if (!source) return;
  setStatus("printing frames…");
  btnGif.disabled = true;
  btnVideo.disabled = true;
  try {
    const result = await animateImage(source, options());
    if (id !== runId) return; // a newer change took over
    loop = result;
    play();
    btnGif.disabled = false;
    btnVideo.disabled = false;
    setStatus("");
  } catch (err) {
    setStatus(err.message);
  }
}

// the image lives in a hidden <img>, so the pipeline can read its pixels
$("file").addEventListener("change", async (e) => {
  const file = e.target.files[0];
  if (!file) return;
  const src = $("src");
  src.dataset.ready = "";
  src.src = URL.createObjectURL(file);
  try {
    await src.decode();
    src.dataset.ready = "1";
    render();
  } catch (err) {
    setStatus("that file didn't load as an image");
  }
});

["motion", "frames", "speed", "wobble"].forEach((id) => {
  $(id).addEventListener("input", () => {
    $(id + "O") && ($(id + "O").textContent = $(id).value);
    render();
  });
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

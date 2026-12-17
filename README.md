# Fluoro

[![npm](https://img.shields.io/npm/v/fluoro-riso)](https://www.npmjs.com/package/fluoro-riso)

Riso-fy (almost) anything.

<table>
  <tr>
    <td><img src="https://raw.githubusercontent.com/yafira/fluoro/main/docs/images/original.png" alt="The sample image before processing"><br>Before</td>
    <td><img src="https://raw.githubusercontent.com/yafira/fluoro/main/docs/images/result.png" alt="The sample image after riso processing with pink and blue halftone layers"><br>After: pink + blue, halftone dots, 2px misregistration</td>
  </tr>
</table>

Fluoro fakes risograph prints in the browser. It rebuilds the print process instead of applying a filter: one layer per ink, each screened to 1-bit, then overprinted on paper with a little misregistration and grain. It works on images, and on live web pages, so any site can add a Riso-fy button with one line of HTML. The core package has no dependencies. The animation helpers use one small GIF encoder, `gifenc`, and only load it when you import from `fluoro-riso/animate`.

```html
<script src="https://cdn.jsdelivr.net/npm/fluoro-riso" defer></script>
```

- [Add it to your site](#add-it-to-your-site)
- [Try the tool](#try-the-tool)
- [What's new in 0.5.0](#whats-new-in-050)
- [What's new in 0.4.4](#whats-new-in-044)
- [What's new in 0.4.3](#whats-new-in-043)
- [What's new in 0.4.1](#whats-new-in-041)
- [Fluoro Print](#fluoro-print)
- [Fluoro Loop](#fluoro-loop)
- [How it works](#how-it-works)
- [Limits](#limits)

## What's new in 0.5.0

- **Five new ink presets**: yellow and blue, red and green, yellow and purple, teal and pink, and black and orange. They work in Fluoro Print, on live pages, in Fluoro Loop, and in the `inks` option of the animation helpers.

## What's new in 0.4.4

- **Print controls on Fluoro Loop**: choose the screen (halftone dots, Bayer dither, or noise), then adjust the cell size, contrast, misregistration and grain. Each change reprints the loop.
- **Heading and tag**: the homepage section is now "Make a loop", the blinking "new" tag sits on the Loop tab, and the Fluoro heading links back to the homepage.

## What's new in 0.4.3

- **Drop zone**: the Fluoro Loop preview takes a dropped GIF or video, or a click to browse.
- **One download**: the Download button saves a GIF for a GIF upload and a video for a video upload.
- **Drag out**: drag the finished loop from the preview as a GIF file.
- **Loop tab tag**: a blinking "new" tag sits on the Loop tab.
- **Clean URL**: the loop page is at [fluoro.ink/animate](https://www.fluoro.ink/animate).

## What's new in 0.4.1

- **Fluoro Loop**: a new page at [fluoro.ink/animate](https://www.fluoro.ink/animate) that turns a GIF or a short video into a looping riso print. Drop a file onto the box, pick the inks and paper, and download one loop: a GIF comes back as a GIF, and a video as a video. It's also on the homepage. Clips are capped at four seconds.
- **Print and Loop tabs**: the homepage now switches between Fluoro Print and Fluoro Loop.
- **`fluoro-riso/animate`**: a new entry point for the animation helpers: `animateVideo`, `animateGif`, `animateImage`, `toGif` and `toVideo`. It's kept out of the main bundle, so the script tag doesn't grow.
- **Fluoro Print** is the name of the still-image tool on fluoro.ink.
- The site moved to [fluoro.ink](https://www.fluoro.ink). The old `fluoro-riso.vercel.app` address redirects there.

## Add it to your site

Fluoro is on npm as [`fluoro-riso`](https://www.npmjs.com/package/fluoro-riso). It can print a whole page, chosen sections, or single images, and it works on sites you didn't build with it.

### With a script tag

No install needed. Paste this before the closing `</body>` tag:

```html
<script src="https://cdn.jsdelivr.net/npm/fluoro-riso" defer></script>
```

A Riso-fy button appears in the bottom-right corner. Clicking it prints the page in two inks, pink and blue unless you pick others, and clicking Show original restores it. The choice is remembered on the next visit. Text stays live, so links, forms and text selection keep working while the page is printed.

Settings go on the script tag as attributes:

| Attribute | What it does | Example |
| --- | --- | --- |
| `data-inks` | Picks an ink preset: `pink-blue` (default), `orange-teal`, `green-purple`, `yellow-blue`, `red-green`, `yellow-purple`, `teal-pink` or `black-orange`. | `data-inks="orange-teal"` |
| `data-ink-a`, `data-ink-b` | Sets each ink to any color, overriding the preset. | `data-ink-a="#ff48b0"` |
| `data-paper` | Sets the paper color. | `data-paper="#fdf6e3"` |
| `data-grain` | Sets the grain strength. The default is `1.5`; lower is cleaner. | `data-grain="1"` |
| `data-mode` | `"filter"` swaps the fast default print for the SVG filter, with real 1-bit separations and misregistration. See [Two print modes](#two-print-modes). | `data-mode="filter"` |
| `data-misregistration` | Sets how far the second ink is offset, in pixels, in filter mode. The default is `2`. | `data-misregistration="4"` |
| `data-target` | Prints only the elements matching a CSS selector instead of the whole page. This uses filter mode. | `data-target=".hero"` |
| `data-button` | `"false"` hides the corner button, so you can use your own. | `data-button="false"` |

To use your own button, hide the default one and call `Fluoro.toggle()`:

```html
<button type="button" onclick="Fluoro.toggle()">Print this page</button>
<script src="https://cdn.jsdelivr.net/npm/fluoro-riso" data-button="false" defer></script>
```

The corner button is styled at zero specificity, so any rule for `.fluoro-button` in your own CSS overrides it.

To lock a version so updates never change your site, add it to the URL: `https://cdn.jsdelivr.net/npm/fluoro-riso@0.1`.

### With npm

```sh
npm install fluoro-riso
```

```js
import { apply, remove, toggle, printImage } from "fluoro-riso";

// print the whole page in your own inks, or only some elements
apply({ inkA: "#ff6c2f", inkB: "#00838a" });
apply({ target: ".hero" });

// print an image with real halftone dots; returns a canvas
const print = printImage(document.querySelector("img"), { screen: "halftone", cell: 6 });
```

In React or Next.js, call it from a client component:

```jsx
"use client";

import { toggle } from "fluoro-riso";

export default function RisoButton() {
  return (
    <button type="button" onClick={() => toggle()}>
      Riso-fy
    </button>
  );
}
```

The package doesn't touch the page until you call it, so importing it during server rendering is safe.

| Export | What it does |
| --- | --- |
| `apply(options)` / `remove(options)` / `toggle(options)` | Print or restore the whole page, or a `target` selector or element. |
| `isOn()` / `onChange(fn)` | Read whether the page is printed, or get called with `true` or `false` when it changes. |
| `createButton(options)` | A ready-made toggle button. `remember: false` stops it saving the choice. |
| `buttonStyles(options)` | Default CSS for that button. |
| `printImage(source, options)` | Runs the canvas pipeline on an image, canvas or video frame. |
| `filterMarkup(options)` / `svgMarkup(options)` | The SVG filter as a string, with no DOM access, for server rendering or custom setups. |
| `applyLite(options)` / `removeLite()` | Lite mode on its own, without the page state. |
| `INKS` / `PAPER` | The ink presets and the default paper color. |

Options use the same names as the script-tag attributes, in camel case: `inkA`, `inkB`, `paper`, `grain`, `mode`, `misregistration` and `target`.

### Two print modes

**Lite** is the default. It lays three fixed blend layers over the page: it pushes the midtones toward ink A, turns the darks into the overprint color of both inks, and puts everything on paper with a scatter of ink A grain. Nothing on the page is filtered, and all three blend modes run on the GPU, so scrolling stays fast, videos and animations keep playing smoothly, and fixed headers keep working in every browser. It's a tint rather than a true separation, so it has no misregistration or halftone dots.

**Filter** runs an SVG filter over the page instead, with real 1-bit separations, grain and misregistration. It re-runs on every repaint, so long or animated pages can scroll slowly, and Safari and Firefox print the body rather than the whole page (see [Browser support](#browser-support)). It's also what prints single sections with `target`.

```js
apply();                   // lite
apply({ mode: "filter" }); // svg filter
apply({ target: ".hero" }); // filter, on that section only
```

In lite mode, anything with a `z-index` above `2147482000` sits above the layers and stays unprinted, which is how the Riso-fy button stays in its own colors; a site's own toggle button can do the same. Lite options: `inkA`, `inkB`, `paper`, `mids` (how strongly the midtones take ink A, default `0.7`), `grain` (default `1.5`), `desaturate` and `zIndex`.

`desaturate: true` adds a fourth layer that strips the page's own colors first, which helps very colorful sites print cleanly in two inks. It uses the `saturation` blend mode, which Safari draws in software, so leave it off on long or animated pages.

### Browser support

Lite mode, the default, prints the whole page the same way in every current browser, with fixed headers staying fixed.

Filter mode also works everywhere, but how it handles fixed elements differs:

| Browser | What gets printed | Fixed headers and sticky elements |
| --- | --- | --- |
| Chrome, Edge, Arc, Brave | The whole page, from the root element | Stay fixed and are printed too |
| Safari, Firefox, Zen, and all iOS browsers | The page body | Scroll with the page while it is printed, and some fixed or animated elements keep their original colors |

The difference comes from how browsers draw fixed elements: Safari and Firefox drop a filter on the root element when the page contains one, so outside Chrome-based browsers Fluoro prints the body and keeps its own button outside it.

`printImage` can only read images from your own site, or from other sites that send CORS headers. Both page modes work on everything the browser draws, including video.

## Fluoro Print

Fluoro Print is at [fluoro.ink](https://www.fluoro.ink): load your own image, pick inks and a screen, pull reprints, and see the same print applied to a live page layout. Images are downscaled to 640px on the long side and never leave the browser.

![Demo: loading an image, cycling ink presets, switching screens, and adjusting the print-flaw sliders in Fluoro](https://raw.githubusercontent.com/yafira/fluoro/main/docs/images/demo.gif)

To run it locally, open `index.html` in a browser; it works from `file://`. To work on the package too, run `npm install` once, then `npm run dev` and open http://127.0.0.1:5173, which serves the site and rebuilds `dist/fluoro.js` on every reload.

## Fluoro Loop

[Fluoro Loop](https://www.fluoro.ink/animate) turns a GIF or a short video into a looping riso print in the browser. Drop a file onto the box, or click it to browse. Pick the inks and paper, then download one loop: a GIF comes back as a GIF, and a video as a video. You can also drag the loop straight out of the preview as a GIF. Choose the screen (halftone dots, Bayer dither, or noise), then adjust the cell size, contrast, misregistration and grain to change the print. Clips are capped at the first four seconds, and a video plays back at its own speed. Your file stays on your computer.

![A riso loop made with Fluoro Loop](examples/riso-loop-example.gif)

The same features are in `fluoro-riso/animate`:

```js
import { animateVideo, animateGif, animateImage, toGif, toVideo } from "fluoro-riso/animate";

// a video element that has loaded its metadata
const { frames, delay } = await animateVideo(video, { frames: 12, inkA: "#ff6c2f", inkB: "#00838a" });

// the bytes of a gif; needs the ImageDecoder api, so chromium browsers for now
const clip = await animateGif(gifBytes, { frames: 12, delay: 90 });

const gif = toGif(frames, delay);              // a looping gif, as a Blob
const video = await toVideo(frames, delay);    // one loop recorded in real time: webm, or mp4 in Safari
```

`animateVideo` samples frames evenly across the first four seconds (the constant `CLIP_SECONDS`), and sets the loop speed to match the clip. `animateGif` uses every frame of the GIF, spread across the number of frames you ask for, and plays at `delay` milliseconds per frame.

`animateImage` loops a still image instead. It takes a `motion` option:

- `"wobble"`: the second ink swings around its registration point.
- `"press"`: the grain changes on every frame, like the jitter of a press run.
- `"screen"`: the halftone dots slide across the image.
- `"all"`: all three together.

Other options: `frames` (default `12`), `delay` (milliseconds per frame, default `90`), `wobble` (how far the second ink swings, in pixels, default `2`). Any `printImage` option also works, such as `inkA`, `inkB`, `paper`, `cell` and `grain`.

The source has to be same-origin or served with CORS headers, the same as `printImage`. `toVideo` needs `MediaRecorder`, which most current browsers have, and it records in real time, so a 12-frame loop at 90 ms takes just over a second.

## How it works

Each ink is matched to the color channel it absorbs, that channel becomes a coverage map, the map is screened to 1-bit with halftone dots, a Bayer dither or grain, and the layers are multiplied onto paper with the second ink slightly offset. Filter mode does the same separation on the page inside an SVG filter, and lite mode, the default, approximates it with blend layers.

The full write-up, with figures for every stage, the decisions behind it, the tool's settings and the project structure, is in [How Fluoro works](https://github.com/yafira/fluoro/blob/main/docs/process.md).

## Limits

- Filter mode re-runs on every repaint, so long pages with many animations can scroll less smoothly while printed. Lite mode, the default, doesn't have this problem.
- In filter mode, outside Chrome-based browsers, fixed headers scroll with the page while it is printed. See [Browser support](#browser-support).
- The filter produces grain rather than true halftone dots. Use the canvas pipeline when you need dots.
- Two inks cannot reproduce every color. Pick inks that suit the image.
- In `"screen"` motion the dots can jump slightly where the loop restarts, because the halftone lattice isn't aligned with a whole cell shift.
- `animateVideo` and Fluoro Loop use only the first four seconds of a clip. Longer clips are cut short, not sped up.
- `animateGif` needs the `ImageDecoder` api, which Chromium browsers have. Safari and Firefox can't read GIF frames yet, so use a video there.
- Video support depends on the browser's codecs. Safari opens most iPhone `.mov` files, and an `.mp4` works in the most browsers.

## License

MIT

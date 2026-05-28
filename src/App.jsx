import React, { useState, useRef, useCallback, useEffect } from "react";

/* ============================================================
   CAT COLLECTOR — full app (catavator integrated)
   ------------------------------------------------------------
   Three tabs: Journal · Add (+) · Settings
   Cat Detail is a child screen of Journal.

   Add Cat flow (Flow A — inline, single screen):
     upload photo
       -> CROP MODAL opens (drag a box over the cat)
       -> back on the Add Cat screen, inline:
            extracted colors · suggested pattern + correction
            chips · live catavator preview
       -> name / date / location / memo fields -> Save

   On save, each cat record stores colors[], pattern, palette{}
   so the catavator renders in the Journal grid and Cat Detail.

   Sprite: layered cat-sprite.json (6 layers, 14x20, index|null).
   Color extraction is reliable; the pattern guess is a best
   effort and is meant to be corrected by the user.
   ============================================================ */

// ---- Layered sprite asset (cat-sprite.json, embedded) ---------------
const SPRITE = {"width":20,"height":14,"paletteIndices":{"outline":0,"base":1,"belly":2,"markings":3,"patchA":4,"patchB":5,"eyes":6},"layerOrder":["base","belly","markings","patches","lineart","eyes"],"layers":{"base":[[null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null],[null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null],[null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null],[null,null,1,1,null,null,null,null,1,1,null,null,null,null,null,null,null,null,null,null],[null,null,1,1,1,1,1,1,1,1,null,null,null,null,null,null,1,null,null,null],[null,null,1,1,1,1,1,1,1,1,null,null,null,null,null,null,1,null,null,null],[null,null,1,null,1,1,1,1,null,1,null,null,null,null,null,null,1,null,null,null],[null,null,1,1,1,null,1,1,1,1,null,null,null,null,null,null,1,null,null,null],[null,null,1,1,1,1,1,1,1,1,1,1,1,1,1,1,null,null,null,null],[null,null,null,1,1,1,1,1,1,1,1,1,1,1,1,1,null,null,null,null],[null,null,null,1,1,1,1,1,1,1,1,1,1,1,1,null,null,null,null,null],[null,null,null,1,null,1,null,1,null,1,null,1,1,1,null,null,null,null,null,null],[null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null],[null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null]],"belly":[[null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null],[null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null],[null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null],[null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null],[null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null],[null,null,null,2,2,null,null,2,2,null,null,null,null,null,null,null,null,null,null,null],[null,null,null,null,2,null,null,2,null,null,null,null,null,null,null,null,null,null,null,null],[null,null,null,2,2,null,2,2,2,null,null,null,null,null,null,null,null,null,null,null],[null,null,null,null,null,null,null,2,2,2,2,null,null,null,null,null,null,null,null,null],[null,null,null,null,null,null,null,2,2,2,2,2,null,null,null,null,null,null,null,null],[null,null,null,null,null,null,2,2,2,2,2,2,null,null,null,null,null,null,null,null],[null,null,null,2,null,2,null,2,null,2,null,2,2,2,null,null,null,null,null,null],[null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null],[null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null]],"markings":[[null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null],[null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null],[null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null],[null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null],[null,null,null,3,null,3,null,3,null,null,null,null,null,null,null,null,3,null,null,null],[null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null],[null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,3,null,null,null],[null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null],[null,null,null,3,null,3,null,null,null,3,null,3,null,3,null,null,null,null,null,null],[null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null],[null,null,null,null,3,null,3,null,3,null,3,null,3,null,null,null,null,null,null,null],[null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null],[null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null],[null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null]],"patches":[[null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null],[null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null],[null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null],[null,null,null,4,null,null,null,null,null,5,null,null,null,null,null,null,null,null,null,null],[null,null,null,4,4,4,null,null,5,5,null,null,null,null,null,null,5,null,null,null],[null,null,null,null,null,4,null,null,null,null,null,null,null,null,null,null,5,null,null,null],[null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null],[null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null],[null,null,null,4,4,4,null,null,null,null,null,5,5,5,5,null,null,null,null,null],[null,null,null,null,4,4,null,null,null,null,null,null,5,5,5,null,null,null,null,null],[null,null,null,null,null,null,null,null,null,null,null,null,5,5,null,null,null,null,null,null],[null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null],[null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null],[null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null]],"lineart":[[null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null],[null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,0,0,null,null],[null,null,0,0,null,null,null,null,0,0,null,null,null,null,null,0,null,null,0,null],[null,0,null,null,0,null,null,0,null,null,0,null,null,null,null,0,null,0,0,null],[null,0,null,null,null,null,null,null,null,null,0,null,null,null,null,0,null,0,null,null],[null,0,null,null,null,null,null,null,null,null,0,null,null,null,null,0,null,0,null,null],[null,0,null,null,null,null,null,null,null,null,0,null,null,null,null,0,null,0,null,null],[null,0,null,null,null,0,null,null,null,null,0,0,0,0,0,0,null,0,null,null],[null,0,null,null,null,null,null,null,null,null,null,null,null,null,null,null,0,null,null,null],[null,null,0,null,null,null,null,null,null,null,null,null,null,null,null,null,0,null,null,null],[null,null,0,null,null,null,null,null,null,null,null,null,null,null,null,0,null,null,null,null],[null,null,0,null,0,null,0,null,0,null,0,null,null,null,0,null,null,null,null,null],[null,null,null,0,null,0,0,null,0,0,null,0,0,0,null,null,null,null,null,null],[null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null]],"eyes":[[null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null],[null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null],[null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null],[null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null],[null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null],[null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null],[null,null,null,6,null,null,null,null,6,null,null,null,null,null,null,null,null,null,null,null],[null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null],[null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null],[null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null],[null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null],[null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null],[null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null],[null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null]]}};

// ---- Design tokens --------------------------------------------------
const C = {
  bg: "#FFFFFF", card: "#FFFFFF", ink: "#3A332B", inkSoft: "#8A7E6E",
  accent: "#E08D54", accentSoft: "#F6D9C2", line: "#E9E0CF",
  chipActiveBg: "#3A332B", chipActiveInk: "#FBF6EC",
};
const RADIUS = 8;
const display = "'Fredoka','Trebuchet MS',sans-serif";
const body = "'Nunito','Segoe UI',sans-serif";

const PATTERNS = {
  solid:  { label: "Solid",  layers: ["base", "lineart", "eyes"] },
  tuxedo: { label: "Tuxedo", layers: ["base", "belly", "lineart", "eyes"] },
  tabby:  { label: "Tabby",  layers: ["base", "markings", "lineart", "eyes"] },
  calico: { label: "Calico", layers: ["base", "belly", "patches", "lineart", "eyes"] },
};

// ---- Icons (inline SVG, Lucide paths) -------------------------------
// Inlined instead of the Iconify CDN web component: renders instantly,
// no network fetch, nothing to fail in a new environment.
const ICON_PATHS = {
  "notebook-pen": (
    <>
      <path d="M13.4 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7.4" />
      <path d="M2 6h4M2 10h4M2 14h4M2 18h4" />
      <path d="M18.4 2.6a2 2 0 0 1 3 3L16 11l-4 1 1-4Z" />
    </>
  ),
  plus: <path d="M5 12h14M12 5v14" />,
  settings: (
    <>
      <path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2Z" />
      <circle cx="12" cy="12" r="3" />
    </>
  ),
  camera: (
    <>
      <path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3Z" />
      <circle cx="12" cy="13" r="3" />
    </>
  ),
  heart: <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />,
  "chevron-left": <path d="m15 18-6-6 6-6" />,
  eyedropper: (
    <>
      <path d="m2 22 1-1h3l9-9" />
      <path d="M3 21v-3l9-9" />
      <path d="m15 6 3.4-3.4a2.1 2.1 0 1 1 3 3L18 9l.4.4a2.1 2.1 0 1 1-3 3l-3.8-3.8a2.1 2.1 0 1 1 3-3l.4.4Z" />
    </>
  ),
  "trash-2": (
    <>
      <path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
      <path d="M10 11v6M14 11v6" />
    </>
  ),
  cat: (
    <>
      <path d="M12 5c.67 0 1.35.09 2 .26 1.78-2 5.03-2.84 6.42-2.26 1.4.58-.42 7-.42 7 .57 1.07 1 2.24 1 3.44C21 17.9 16.97 21 12 21s-9-3-9-7.56c0-1.25.5-2.4 1-3.44 0 0-1.89-6.42-.5-7 1.39-.58 4.72.23 6.5 2.23A9.04 9.04 0 0 1 12 5Z" />
      <path d="M8 14v.5M16 14v.5" />
      <path d="M11.25 16.25h1.5L12 17l-.75-.75Z" />
    </>
  ),
};
function Icon({ name, size = 22, color = "currentColor", fill = "none" }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill={fill}
      stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
      style={{ display: "inline-flex", flexShrink: 0 }} aria-hidden="true">
      {ICON_PATHS[name] || null}
    </svg>
  );
}

// ---- Cat detection (TF.js COCO-SSD, lazy-loaded) --------------------
// Model and load-promise are module-level so they survive re-renders.
let _cocoModel = null;
let _cocoLoadPromise = null;

async function loadCocoModel() {
  if (_cocoModel) return _cocoModel;
  if (_cocoLoadPromise) return _cocoLoadPromise;
  _cocoLoadPromise = (async () => {
    await import("@tensorflow/tfjs");
    const cocoSsd = await import("@tensorflow-models/coco-ssd");
    // lite_mobilenet_v2 is ~1.5 MB — faster first load than the default (~8 MB)
    _cocoModel = await cocoSsd.load({ base: "lite_mobilenet_v2" });
    return _cocoModel;
  })();
  return _cocoLoadPromise;
}

// Returns { x, y, w, h } (0-1 fractions) of the best cat bbox, or null.
async function detectCatInCanvas(canvas) {
  const model = await loadCocoModel();
  const predictions = await model.detect(canvas);
  const cats = predictions
    .filter((p) => p.class === "cat" && p.score > 0.4)
    .sort((a, b) => b.score - a.score);
  if (!cats.length) return null;
  const [bx, by, bw, bh] = cats[0].bbox;
  const W = canvas.width;
  const H = canvas.height;
  const pad = 0.06;
  const x = Math.max(0, bx / W - pad);
  const y = Math.max(0, by / H - pad);
  return {
    x,
    y,
    w: Math.min(1 - x, bw / W + pad * 2),
    h: Math.min(1 - y, bh / H + pad * 2),
  };
}

// ---- Color helpers --------------------------------------------------
const toHex = (r, g, b) =>
  "#" + [r, g, b].map((v) =>
    Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0")).join("");
const fromHex = (h) => {
  const n = parseInt(h.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};
const lum = ([r, g, b]) => 0.2126 * r + 0.7152 * g + 0.0722 * b;
const darken = ([r, g, b], f) => [r * f, g * f, b * f];
const lighten = ([r, g, b], f) => [r + (255 - r) * f, g + (255 - g) * f, b + (255 - b) * f];

// ---- Cat color classification ----------------------------------------
function toHsl(r, g, b) {
  // Avoid mutating params — use separate normalized vars
  const rn = r / 255, gn = g / 255, bn = b / 255;
  const max = Math.max(rn, gn, bn), min = Math.min(rn, gn, bn);
  const l = (max + min) / 2;
  if (max === min) return [0, 0, l * 100];
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  // Use if/else instead of switch to avoid minifier variable-renaming edge cases
  let h;
  if (max === rn)      h = ((gn - bn) / d + (gn < bn ? 6 : 0)) / 6;
  else if (max === gn) h = ((bn - rn) / d + 2) / 6;
  else                 h = ((rn - gn) / d + 4) / 6;
  return [h * 360, s * 100, l * 100];
}

// Named color buckets relevant to cat coats, each with a label + representative swatch.
const CAT_COLOR_BUCKETS = {
  "black":       { label: "Black",       swatch: "#1C1C1C" },
  "dark-grey":   { label: "Dark grey",   swatch: "#4A4A4A" },
  "grey":        { label: "Grey",        swatch: "#888888" },
  "light-grey":  { label: "Light grey",  swatch: "#C2C2C2" },
  "white":       { label: "White",       swatch: "#F2F0EB" },
  "orange":      { label: "Orange",      swatch: "#D4782A" },
  "brown":       { label: "Brown",       swatch: "#6B3C1E" },
  "light-brown": { label: "Light brown", swatch: "#A8713A" },
  "cream":       { label: "Cream",       swatch: "#E8D5A8" },
};

function classifyCatColor(hex) {
  const [r, g, b] = fromHex(hex);
  const [h, s, l] = toHsl(r, g, b);

  // Achromatic — low saturation → grey family
  if (s < 14) {
    if (l < 18) return "black";
    if (l < 38) return "dark-grey";
    if (l < 60) return "grey";
    if (l < 80) return "light-grey";
    return "white";
  }

  // Warm cream/buff — low-medium sat, light
  if (s < 32 && l > 68) return "cream";

  // Warm hues (reds, oranges, yellows — the whole cat-brown/ginger band)
  if (h <= 60 || h >= 330) {
    if (l < 30) return "brown";
    if (l < 50) return "brown";
    if (l < 68 && s >= 30) return "light-brown";
    if (l >= 68 && s >= 30) return "orange";
    return "cream";
  }

  // Non-warm hues (rare for cats) — treat as grey family
  if (l < 35) return "dark-grey";
  if (l < 62) return "grey";
  return "light-grey";
}

// ---- Median-cut dominant color extraction ---------------------------
// `crop` is {x,y,w,h} in 0..1 fractions of the source image, or null.
function extractColors(img, count = 3, crop = null) {
  const S = 64;
  const cv = document.createElement("canvas");
  cv.width = S; cv.height = S;
  const ctx = cv.getContext("2d");
  const c = crop || { x: 0, y: 0, w: 1, h: 1 };
  ctx.drawImage(
    img,
    c.x * img.naturalWidth, c.y * img.naturalHeight,
    c.w * img.naturalWidth, c.h * img.naturalHeight,
    0, 0, S, S
  );
  const data = ctx.getImageData(0, 0, S, S).data;

  let pixels = [];
  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] < 128) continue;
    pixels.push([data[i], data[i + 1], data[i + 2]]);
  }
  if (!pixels.length) return ["#888888"];

  const boxes = [pixels];
  while (boxes.length < count) {
    let bi = 0, best = -1;
    boxes.forEach((box, idx) => {
      const r = channelRange(box);
      if (r.range > best) { best = r.range; bi = idx; }
    });
    const box = boxes[bi];
    if (box.length < 2) break;
    const { axis } = channelRange(box);
    box.sort((a, b) => a[axis] - b[axis]);
    const mid = box.length >> 1;
    boxes.splice(bi, 1, box.slice(0, mid), box.slice(mid));
  }
  return boxes
    .map((box) => {
      const s = box.reduce((a, p) => [a[0] + p[0], a[1] + p[1], a[2] + p[2]], [0, 0, 0]);
      return box.length ? [s[0] / box.length, s[1] / box.length, s[2] / box.length] : [136, 136, 136];
    })
    .sort((a, b) => lum(a) - lum(b))
    .map(([r, g, b]) => toHex(r, g, b));
}
function channelRange(box) {
  const min = [255, 255, 255], max = [0, 0, 0];
  for (const p of box)
    for (let c = 0; c < 3; c++) {
      if (p[c] < min[c]) min[c] = p[c];
      if (p[c] > max[c]) max[c] = p[c];
    }
  const d = [max[0] - min[0], max[1] - min[1], max[2] - min[2]];
  const range = Math.max(...d);
  return { range, axis: d.indexOf(range) };
}

// ---- Pattern heuristic (best guess; user corrects) ------------------
function guessPattern(hexes) {
  if (hexes.length < 2) return "solid";
  const lums = hexes.map((h) => lum(fromHex(h)));
  const spread = Math.max(...lums) - Math.min(...lums);
  if (spread < 60) return "solid";
  if (hexes.length >= 3 && spread > 110) return "calico";
  if (spread > 150) return "tuxedo";
  return "tabby";
}

// ---- 7-slot palette from extracted colors ---------------------------
function buildPalette(hexes, pattern) {
  const c1 = fromHex(hexes[0] || "#7a7a7a");
  const c2 = fromHex(hexes[1] || hexes[0] || "#cccccc");
  const c3 = fromHex(hexes[2] || hexes[1] || hexes[0] || "#e6e6e6");
  return {
    0: toHex(...darken(c1, 0.35)),
    1: hexes[0] || "#7a7a7a",
    2: pattern === "solid" ? toHex(...lighten(c1, 0.45)) : toHex(...c2),
    3: toHex(...darken(c1, 0.6)),
    4: toHex(...c2),
    5: toHex(...c3),
    6: "#F2C14E",
  };
}

// ---- Render sprite to a canvas --------------------------------------
function renderSprite(canvas, pattern, palette, scale) {
  const { width: W, height: H, layers } = SPRITE;
  canvas.width = W * scale;
  canvas.height = H * scale;
  const ctx = canvas.getContext("2d");
  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  for (const name of PATTERNS[pattern].layers) {
    const grid = layers[name];
    if (!grid) continue;
    for (let y = 0; y < H; y++)
      for (let x = 0; x < W; x++) {
        const idx = grid[y][x];
        if (idx == null) continue;
        ctx.fillStyle = palette[idx] || "#ff00ff";
        ctx.fillRect(x * scale, y * scale, scale, scale);
      }
  }
}

// ---- Catavator preview component ------------------------------------
function Catavator({ pattern, palette, scale = 8 }) {
  const ref = useRef(null);
  useEffect(() => {
    if (ref.current && palette) renderSprite(ref.current, pattern, palette, scale);
  }, [pattern, palette, scale]);
  if (!palette) return null;
  return <canvas ref={ref} style={{ imageRendering: "pixelated" }} />;
}

// ---- Crop modal -----------------------------------------------------
// Drag a box over the cat. Returns {x,y,w,h} as 0..1 fractions.
// Uses a real <img> tag so the photo keeps its natural aspect ratio —
// no squishing or stretching regardless of portrait/landscape/square.
function CropModal({ src, onConfirm, onCancel, initialRect = null, catDetected = false }) {
  const containerRef = useRef(null);
  const [rect, setRect] = useState(initialRect || { x: 0.15, y: 0.15, w: 0.7, h: 0.7 });
  const drag = useRef(null);

  const startDrag = (e) => {
    e.preventDefault();
    const b = containerRef.current.getBoundingClientRect();
    const pt = e.touches ? e.touches[0] : e;
    drag.current = {
      ox: (pt.clientX - b.left) / b.width,
      oy: (pt.clientY - b.top) / b.height,
      start: { ...rect },
    };
  };
  const onMove = (e) => {
    if (!drag.current) return;
    const b = containerRef.current.getBoundingClientRect();
    const pt = e.touches ? e.touches[0] : e;
    const dx = (pt.clientX - b.left) / b.width  - drag.current.ox;
    const dy = (pt.clientY - b.top)  / b.height - drag.current.oy;
    const s = drag.current.start;
    setRect({
      x: Math.max(0, Math.min(1 - s.w, s.x + dx)),
      y: Math.max(0, Math.min(1 - s.h, s.y + dy)),
      w: s.w, h: s.h,
    });
  };
  const endDrag = () => { drag.current = null; };
  const resize = (delta) => setRect((r) => {
    const w = Math.max(0.2, Math.min(1, r.w + delta));
    const h = Math.max(0.2, Math.min(1, r.h + delta));
    return { x: Math.min(r.x, 1 - w), y: Math.min(r.y, 1 - h), w, h };
  });

  const dark = "rgba(0,0,0,0.48)";

  return (
    <div style={{
      position: "absolute", inset: 0, background: "rgba(0,0,0,0.6)", zIndex: 20,
      display: "flex", flexDirection: "column", justifyContent: "center", padding: 20,
    }}>
      <div style={{ background: C.bg, borderRadius: 16, padding: 16 }}>
        <div style={{ fontFamily: display, fontWeight: 600, fontSize: 16, color: C.ink, marginBottom: 4 }}>
          Frame the cat
        </div>
        <div style={{ fontFamily: body, fontSize: 12, color: C.inkSoft, marginBottom: 12 }}>
          Drag the box over the cat so the background isn't picked up.
        </div>

        {/* Detection result badge */}
        {catDetected !== null && (
          <div style={{
            display: "flex", alignItems: "center", gap: 6, marginBottom: 8,
            padding: "6px 10px", borderRadius: 8,
            background: catDetected ? "#EAF6EC" : "#FFF4E5",
            border: `1px solid ${catDetected ? "#A8D5AE" : "#F0C080"}`,
          }}>
            <span style={{ fontSize: 15 }}>{catDetected ? "🐱" : "🔍"}</span>
            <span style={{ fontFamily: body, fontSize: 12, color: catDetected ? "#2E7D32" : "#8A6200", fontWeight: 700 }}>
              {catDetected
                ? "Cat detected — crop box set automatically"
                : "No cat detected — frame the cat manually"}
            </span>
          </div>
        )}

        {/* Container uses natural image aspect ratio — zero distortion */}
        <div
          ref={containerRef}
          onMouseMove={onMove} onMouseUp={endDrag} onMouseLeave={endDrag}
          onTouchMove={onMove} onTouchEnd={endDrag}
          style={{ position: "relative", width: "100%", borderRadius: 10, overflow: "hidden",
                   userSelect: "none", touchAction: "none" }}
        >
          <img src={src} draggable={false}
            style={{ width: "100%", display: "block", borderRadius: 10 }} />

          {/* Four dark strips around the crop box — no background tricks needed */}
          {/* Top */}
          <div style={{ position: "absolute", inset: 0,
            bottom: `${(1 - rect.y) * 100}%`, background: dark }} />
          {/* Bottom */}
          <div style={{ position: "absolute", inset: 0,
            top: `${(rect.y + rect.h) * 100}%`, background: dark }} />
          {/* Left */}
          <div style={{ position: "absolute",
            top: `${rect.y * 100}%`, height: `${rect.h * 100}%`,
            left: 0, width: `${rect.x * 100}%`, background: dark }} />
          {/* Right */}
          <div style={{ position: "absolute",
            top: `${rect.y * 100}%`, height: `${rect.h * 100}%`,
            left: `${(rect.x + rect.w) * 100}%`, right: 0, background: dark }} />

          {/* Drag handle — just a border, image shows through cleanly */}
          <div
            onMouseDown={startDrag} onTouchStart={startDrag}
            style={{
              position: "absolute",
              left: `${rect.x * 100}%`, top: `${rect.y * 100}%`,
              width: `${rect.w * 100}%`, height: `${rect.h * 100}%`,
              border: `2.5px solid ${C.accent}`, borderRadius: 6,
              cursor: "grab", boxSizing: "border-box",
            }}
          >
            {/* Corner accents */}
            {[["top","left"],["top","right"],["bottom","left"],["bottom","right"]].map(([v,h]) => (
              <div key={v+h} style={{
                position: "absolute", [v]: -1, [h]: -1,
                width: 14, height: 14,
                borderTop:    v === "top"    ? `3px solid ${C.accent}` : "none",
                borderBottom: v === "bottom" ? `3px solid ${C.accent}` : "none",
                borderLeft:   h === "left"   ? `3px solid ${C.accent}` : "none",
                borderRight:  h === "right"  ? `3px solid ${C.accent}` : "none",
              }} />
            ))}
          </div>
        </div>

        <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
          <button onClick={() => resize(-0.1)} style={miniBtn}>– smaller</button>
          <button onClick={() => resize(0.1)} style={miniBtn}>+ larger</button>
        </div>

        <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
          <button onClick={onCancel}
            style={{ ...modalBtn, background: C.card, color: C.inkSoft, border: `1.5px solid ${C.line}` }}>
            Skip crop
          </button>
          <button onClick={() => onConfirm(rect)}
            style={{ ...modalBtn, background: C.accent, color: "#fff", border: "none" }}>
            Use this
          </button>
        </div>
      </div>
    </div>
  );
}
const miniBtn = {
  flex: 1, padding: "7px", borderRadius: RADIUS, border: `1.5px solid ${C.line}`,
  background: C.card, color: C.inkSoft, fontFamily: body, fontWeight: 700, fontSize: 12, cursor: "pointer",
};
const modalBtn = {
  flex: 1, padding: "11px", borderRadius: RADIUS, fontFamily: display,
  fontWeight: 600, fontSize: 14, cursor: "pointer",
};

// ---- Reusable field -------------------------------------------------
function Field({ label, value, onChange, placeholder, multiline }) {
  const shared = {
    width: "100%", boxSizing: "border-box", border: `1.5px solid ${C.line}`,
    borderRadius: RADIUS, padding: "11px 13px", fontFamily: body, fontSize: 15,
    color: C.ink, background: C.card, outline: "none",
  };
  return (
    <label style={{ display: "block", marginBottom: 14 }}>
      <span style={{ fontFamily: body, fontSize: 12.5, fontWeight: 700, color: C.inkSoft, letterSpacing: 0.3 }}>
        {label.toUpperCase()}
      </span>
      <div style={{ height: 6 }} />
      {multiline ? (
        <textarea value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder}
          rows={3} style={{ ...shared, resize: "vertical" }} />
      ) : (
        <input value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} style={shared} />
      )}
    </label>
  );
}

function Chip({ label, active, onClick }) {
  return (
    <button onClick={onClick}
      style={{
        flexShrink: 0, padding: "6px 14px", borderRadius: 999,
        border: `1.5px solid ${active ? C.chipActiveBg : C.line}`,
        background: active ? C.chipActiveBg : C.card,
        color: active ? C.chipActiveInk : C.inkSoft,
        fontFamily: body, fontSize: 13, fontWeight: 700, cursor: "pointer", whiteSpace: "nowrap",
      }}>
      {label}
    </button>
  );
}

// Labels describing what each extracted color drives in the sprite
const COLOR_PART_LABELS = ["Base fur", "Belly", "Patches"];

// ---- Color swatch editor (picker + eyedropper) ----------------------
function ColorSwatchEditor({ colors, onChange }) {
  const [editing, setEditing] = useState(null); // index being edited
  const pickerRef = useRef();

  const applyDropper = async (i) => {
    if (!window.EyeDropper) return;
    try {
      const dropper = new window.EyeDropper();
      const result = await dropper.open();
      const updated = colors.map((c, idx) => idx === i ? result.sRGBHex : c);
      onChange(updated);
    } catch { /* user cancelled */ }
    setEditing(null);
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 8, marginBottom: 14 }}>
      {colors.map((hex, i) => {
        // Pick label text color based on luminance of the swatch
        const pillTextColor = lum(fromHex(hex)) > 140
          ? "rgba(0,0,0,0.72)"
          : "rgba(255,255,255,0.93)";
        const label = COLOR_PART_LABELS[i] ?? `Color ${i + 1}`;

        return (
          <div key={i} style={{ position: "relative" }}>
            {/* Pill swatch */}
            <div
              onClick={() => setEditing(editing === i ? null : i)}
              title="Tap to edit this color"
              style={{
                display: "inline-flex", alignItems: "center", justifyContent: "space-between",
                width: "100%", boxSizing: "border-box",
                height: 40, borderRadius: 999, background: hex,
                border: editing === i ? `2.5px solid ${C.accent}` : `1.5px solid ${C.line}`,
                cursor: "pointer", padding: "0 14px 0 12px",
              }}
            >
              <span style={{
                fontFamily: body, fontSize: 13, fontWeight: 700,
                color: pillTextColor, letterSpacing: 0.2,
              }}>
                {label}
              </span>
              <span style={{
                fontFamily: body, fontSize: 11,
                color: pillTextColor, opacity: 0.75,
              }}>
                {hex}
              </span>
            </div>

            {/* Edit popover */}
            {editing === i && (
              <div style={{
                position: "absolute", top: 46, left: 0, right: 0, zIndex: 50,
                background: C.card, border: `1.5px solid ${C.line}`,
                borderRadius: 10, padding: 10, display: "flex", flexDirection: "column", gap: 8,
                boxShadow: "0 4px 16px rgba(0,0,0,0.18)",
              }}>
                <div style={{ fontFamily: body, fontSize: 11, fontWeight: 700, color: C.inkSoft }}>
                  EDIT — {label.toUpperCase()}
                </div>
                {/* Native color picker */}
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <input
                    ref={editing === i ? pickerRef : null}
                    type="color"
                    value={hex}
                    onChange={(e) => {
                      const updated = colors.map((c, idx) => idx === i ? e.target.value : c);
                      onChange(updated);
                    }}
                    style={{ width: 34, height: 34, border: "none", borderRadius: 7, cursor: "pointer", padding: 0, flexShrink: 0 }}
                  />
                  <span style={{ fontFamily: body, fontSize: 13, color: C.ink }}>{hex}</span>
                </div>
                {/* Eyedropper (only shown if API is available) */}
                {window.EyeDropper && (
                  <button
                    onClick={() => applyDropper(i)}
                    style={{
                      display: "flex", alignItems: "center", gap: 6,
                      background: C.accentSoft, border: "none", borderRadius: 7,
                      padding: "6px 10px", cursor: "pointer", fontFamily: body,
                      fontSize: 12, color: C.accent, fontWeight: 700,
                    }}
                  >
                    <Icon name="eyedropper" size={14} color={C.accent} />
                    Pick from screen
                  </button>
                )}
                <button
                  onClick={() => setEditing(null)}
                  style={{
                    background: "none", border: "none", fontSize: 11, color: C.inkSoft,
                    cursor: "pointer", fontFamily: body, textAlign: "left", padding: 0,
                  }}
                >
                  Done
                </button>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

// ---- Screen: Add Cat (Flow A — inline catavator) --------------------
function AddCat({ nextNumber, onSave }) {
  const [photo, setPhoto] = useState(null);
  const [imgEl, setImgEl] = useState(null);
  const [showCrop, setShowCrop] = useState(false);
  const [colors, setColors] = useState(null);
  const [autoGuess, setAutoGuess] = useState(null);
  const [pattern, setPattern] = useState("solid");
  const [name, setName] = useState("");
  const [date, setDate] = useState("");
  const [location, setLocation] = useState("");
  const [memo, setMemo] = useState("");
  const fileRef = useRef();
  // Cat detection state: null | "detecting" | { found: bool, rect: obj|null }
  const [detection, setDetection] = useState(null);
  const detectCanvas = useRef(null); // canvas used for detection

  const pickPhoto = (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    // Pre-fill date from the file's last-modified timestamp
    if (f.lastModified) {
      const d = new Date(f.lastModified);
      const yyyy = d.getFullYear();
      const mm = String(d.getMonth() + 1).padStart(2, "0");
      const dd = String(d.getDate()).padStart(2, "0");
      setDate(`${yyyy}-${mm}-${dd}`);
    }
    const url = URL.createObjectURL(f);
    const img = new Image();
    img.onload = async () => {
      // Convert to a compressed data URL so the photo survives localStorage across reloads
      const MAX = 800;
      const scale = Math.min(1, MAX / Math.max(img.naturalWidth, img.naturalHeight));
      const canvas = document.createElement("canvas");
      canvas.width  = Math.round(img.naturalWidth  * scale);
      canvas.height = Math.round(img.naturalHeight * scale);
      canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);
      const dataURL = canvas.toDataURL("image/jpeg", 0.82);
      setPhoto(dataURL);
      setImgEl(img);
      detectCanvas.current = canvas;

      // Run cat detection — show spinner on the photo, then open crop modal
      setDetection("detecting");
      try {
        const rect = await detectCatInCanvas(canvas);
        setDetection({ found: rect !== null, rect });
        setShowCrop(true);
      } catch {
        setDetection({ found: false, rect: null });
        setShowCrop(true);
      }
    };
    img.src = url;
  };

  const runExtraction = (rect) => {
    const extracted = extractColors(imgEl, 3, rect);
    const guess = guessPattern(extracted);
    setColors(extracted);
    setAutoGuess(guess);
    setPattern(guess);
  };
  const applyCrop = (rect) => { setShowCrop(false); runExtraction(rect); };
  const cancelCrop = () => { setShowCrop(false); runExtraction(null); };

  const palette = colors ? buildPalette(colors, pattern) : null;

  const save = () => {
    if (!photo || !palette) return;
    onSave({
      id: Date.now(),
      number: nextNumber,
      name: name.trim() || `Cat #${nextNumber}`,
      photo,
      date: date ? new Date(date + "T00:00:00").toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" }) : "Not recorded",
      location: location.trim() || "Unknown",
      memo: memo.trim(),
      isFavorite: false,
      colors,
      pattern,
      palette,
    });
    setPhoto(null); setImgEl(null); setColors(null); setAutoGuess(null);
    setPattern("solid"); setName(""); setDate(""); setLocation(""); setMemo("");
    setDetection(null); detectCanvas.current = null;
  };

  return (
    <div style={{ padding: "8px 20px 24px" }}>
      <h2 style={{ fontFamily: display, fontSize: 26, color: C.ink, margin: "6px 0 16px" }}>Add a Cat</h2>

      <div onClick={() => detection !== "detecting" && fileRef.current.click()}
        style={{
          height: 200, borderRadius: 18,
          cursor: detection === "detecting" ? "default" : "pointer",
          border: `2px dashed ${photo ? "transparent" : C.accent}`,
          background: photo ? `center/cover no-repeat url(${photo})` : C.accentSoft,
          display: "flex", alignItems: "center", justifyContent: "center",
          flexDirection: "column", gap: 6, marginBottom: 16,
          position: "relative", overflow: "hidden",
        }}>
        {!photo && (
          <>
            <Icon name="camera" size={30} color={C.accent} />
            <span style={{ fontFamily: display, color: C.accent, fontWeight: 600 }}>Upload Photo</span>
          </>
        )}
        {/* Detecting overlay */}
        {detection === "detecting" && (
          <div style={{
            position: "absolute", inset: 0,
            background: "rgba(0,0,0,0.55)",
            display: "flex", flexDirection: "column",
            alignItems: "center", justifyContent: "center", gap: 10,
          }}>
            <div style={{
              width: 32, height: 32, border: `3px solid rgba(255,255,255,0.3)`,
              borderTop: `3px solid #fff`, borderRadius: "50%",
              animation: "spin 0.8s linear infinite",
            }} />
            <span style={{ fontFamily: display, fontSize: 14, color: "#fff", fontWeight: 600 }}>
              Detecting cat…
            </span>
          </div>
        )}
      </div>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      <input ref={fileRef} type="file" accept="image/*" onChange={pickPhoto} style={{ display: "none" }} />

      {colors && palette && (
        <div style={{
          background: C.card, border: `1.5px solid ${C.line}`, borderRadius: RADIUS,
          padding: 14, marginBottom: 16,
        }}>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8, marginBottom: 14 }}>
            <Catavator pattern={pattern} palette={palette} scale={7} />
            <div style={{ textAlign: "center" }}>
              <div style={{ fontFamily: display, fontWeight: 600, color: C.ink, fontSize: 15 }}>
                Your cat avatar
              </div>
              <div style={{ fontFamily: body, fontSize: 12, color: C.inkSoft }}>
                Generated from the photo
              </div>
            </div>
          </div>

          <div style={{ fontFamily: body, fontSize: 11, fontWeight: 700, color: C.inkSoft, marginBottom: 2 }}>
            COLORS FROM PHOTO
          </div>
          <div style={{ fontFamily: body, fontSize: 11, color: C.inkSoft, marginBottom: 6 }}>
            Tap a swatch to correct it
          </div>
          <ColorSwatchEditor colors={colors} onChange={(updated) => {
            setColors(updated);
            setPattern(guessPattern(updated));
          }} />

          <div style={{ fontFamily: body, fontSize: 11, fontWeight: 700, color: C.inkSoft, marginBottom: 4 }}>
            COAT PATTERN
          </div>
          <div style={{ fontFamily: body, fontSize: 11.5, color: C.inkSoft, marginBottom: 8 }}>
            Suggested <strong style={{ color: C.accent }}>{PATTERNS[autoGuess].label}</strong> — change if wrong
          </div>
          <div style={{ display: "flex", gap: 7, flexWrap: "wrap" }}>
            {Object.entries(PATTERNS).map(([key, def]) => (
              <Chip key={key} label={def.label} active={pattern === key} onClick={() => setPattern(key)} />
            ))}
          </div>
        </div>
      )}

      <div style={{
        fontFamily: body, fontSize: 13, color: C.inkSoft, marginBottom: 14,
        background: C.card, border: `1.5px solid ${C.line}`, borderRadius: RADIUS, padding: "8px 12px",
      }}>
        Saved as <strong style={{ color: C.accent }}>Cat #{nextNumber}</strong>
      </div>

      <Field label="Cat Name" value={name} onChange={setName} placeholder="e.g. Mittens" />
      <label style={{ display: "block", marginBottom: 14 }}>
        <span style={{ fontFamily: body, fontSize: 12.5, fontWeight: 700, color: C.inkSoft, letterSpacing: 0.3 }}>
          FIRST DATE NOTICED
        </span>
        <div style={{ height: 6 }} />
        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          style={{
            width: "100%", boxSizing: "border-box", border: `1.5px solid ${C.line}`,
            borderRadius: RADIUS, padding: "11px 13px", fontFamily: body, fontSize: 15,
            color: date ? C.ink : C.inkSoft, background: C.card, outline: "none",
            appearance: "none", WebkitAppearance: "none",
          }}
        />
      </label>
      <Field label="Location" value={location} onChange={setLocation} placeholder="e.g. Front porch" />
      <Field label="Memo" value={memo} onChange={setMemo} placeholder="Anything memorable?" multiline />

      <button onClick={save} disabled={!photo || !palette}
        style={{
          width: "100%", padding: "14px", borderRadius: RADIUS, border: "none",
          fontFamily: display, fontSize: 16, fontWeight: 600,
          cursor: photo && palette ? "pointer" : "not-allowed",
          background: photo && palette ? C.accent : C.line,
          color: photo && palette ? "#fff" : C.inkSoft,
        }}>
        Save to Journal
      </button>

      {showCrop && photo && (
        <CropModal
          src={photo}
          onConfirm={applyCrop}
          onCancel={cancelCrop}
          initialRect={detection?.rect ?? null}
          catDetected={detection?.found ?? null}
        />
      )}
    </div>
  );
}

// ---- Color distance (Euclidean RGB) ---------------------------------
function colorDist(h1, h2) {
  const [r1, g1, b1] = fromHex(h1);
  const [r2, g2, b2] = fromHex(h2);
  return Math.sqrt((r1 - r2) ** 2 + (g1 - g2) ** 2 + (b1 - b2) ** 2);
}

// ---- Screen: Cat Journal --------------------------------------------
function Journal({ cats, onOpen }) {
  const [filter, setFilter] = useState("all");
  const [colorFilter, setColorFilter] = useState(null); // bucket key or null
  const WEEK = 7 * 24 * 60 * 60 * 1000;
  const now = Date.now();

  // Collect which color buckets are present, based only on base fur (colors[0])
  // Preserve the order defined in CAT_COLOR_BUCKETS so chips are always in the same order.
  const presentBuckets = Object.keys(CAT_COLOR_BUCKETS).filter((key) =>
    cats.some((cat) => cat.colors?.[0] && classifyCatColor(cat.colors[0]) === key)
  );

  const filtered = cats.filter((c) => {
    if (filter === "recent" && now - c.id >= WEEK) return false;
    if (filter === "favorites" && !c.isFavorite) return false;
    if (colorFilter && classifyCatColor(c.colors?.[0] || "#888888") !== colorFilter) return false;
    return true;
  });

  return (
    <div style={{ padding: "8px 20px 24px" }}>
      <h2 style={{ fontFamily: display, fontSize: 26, color: C.ink, margin: "6px 0 4px" }}>Cat Journal</h2>
      <p style={{ fontFamily: body, fontSize: 13, color: C.inkSoft, margin: "0 0 12px" }}>
        {cats.length} {cats.length === 1 ? "cat" : "cats"} collected
      </p>

      <div style={{ display: "flex", gap: 8, overflowX: "auto", paddingBottom: 4, marginBottom: presentBuckets.length ? 10 : 16 }}>
        <Chip label="All" active={filter === "all"} onClick={() => setFilter("all")} />
        <Chip label="Recently added" active={filter === "recent"} onClick={() => setFilter("recent")} />
        <Chip label="Favorites" active={filter === "favorites"} onClick={() => setFilter("favorites")} />
      </div>

      {presentBuckets.length > 0 && (
        <div style={{ marginBottom: 16 }}>
          <div style={{ fontFamily: body, fontSize: 11, fontWeight: 700, color: C.inkSoft, marginBottom: 6, letterSpacing: 0.3 }}>
            FILTER BY COLOR
          </div>
          <div style={{ display: "flex", gap: 7, overflowX: "auto", paddingBottom: 4, alignItems: "center" }}>
            {/* "All" reset chip */}
            <button
              onClick={() => setColorFilter(null)}
              style={{
                flexShrink: 0, display: "flex", alignItems: "center", gap: 5,
                padding: "5px 12px", borderRadius: 999, cursor: "pointer",
                border: `1.5px solid ${colorFilter === null ? C.chipActiveBg : C.line}`,
                background: colorFilter === null ? C.chipActiveBg : C.card,
                color: colorFilter === null ? C.chipActiveInk : C.inkSoft,
                fontFamily: body, fontSize: 12, fontWeight: 700, whiteSpace: "nowrap",
              }}
            >
              All
            </button>

            {presentBuckets.map((key) => {
              const { label, swatch } = CAT_COLOR_BUCKETS[key];
              const active = colorFilter === key;
              return (
                <button
                  key={key}
                  onClick={() => setColorFilter(active ? null : key)}
                  style={{
                    flexShrink: 0, display: "flex", alignItems: "center", gap: 6,
                    padding: "5px 12px 5px 8px", borderRadius: 999, cursor: "pointer",
                    border: `1.5px solid ${active ? C.chipActiveBg : C.line}`,
                    background: active ? C.chipActiveBg : C.card,
                    color: active ? C.chipActiveInk : C.inkSoft,
                    fontFamily: body, fontSize: 12, fontWeight: 700, whiteSpace: "nowrap",
                  }}
                >
                  <span style={{
                    width: 12, height: 12, borderRadius: "50%", flexShrink: 0,
                    background: swatch,
                    border: `1px solid ${active ? "rgba(255,255,255,0.3)" : C.line}`,
                    display: "inline-block",
                  }} />
                  {label}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {filtered.length === 0 ? (
        <div style={{ textAlign: "center", padding: "52px 20px", color: C.inkSoft, fontFamily: body }}>
          <Icon name="cat" size={40} color={C.inkSoft} />
          <div style={{ marginTop: 8 }}>
            {cats.length === 0
              ? <>No cats yet. Tap the <strong style={{ color: C.accent }}>+</strong> to add your first one.</>
              : colorFilter
              ? "No cats match that color. Try a different swatch."
              : `No cats match "${filter === "recent" ? "Recently added" : "Favorites"}".`}
          </div>
        </div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
          {filtered.map((cat) => (
            <div key={cat.id} onClick={() => onOpen(cat)}
              style={{
                background: C.card, border: `1.5px solid ${C.line}`, borderRadius: RADIUS,
                overflow: "hidden", cursor: "pointer",
              }}>
              <div style={{
                height: 120, background: `center/cover no-repeat url(${cat.photo})`, position: "relative",
              }}>
                {cat.isFavorite && (
                  <div style={{
                    position: "absolute", top: 6, left: 6, background: "rgba(255,255,255,0.92)",
                    borderRadius: 999, width: 24, height: 24, display: "flex",
                    alignItems: "center", justifyContent: "center",
                  }}>
                    <Icon name="heart" size={13} color={C.accent} fill={C.accent} />
                  </div>
                )}
                <div style={{
                  position: "absolute", bottom: 4, right: 4, background: "rgba(255,255,255,0.85)",
                  borderRadius: 6, padding: 2, lineHeight: 0,
                }}>
                  <Catavator pattern={cat.pattern} palette={cat.palette} scale={3} />
                </div>
              </div>
              <div style={{ padding: "8px 10px" }}>
                <div style={{ fontFamily: display, fontWeight: 600, color: C.ink, fontSize: 14 }}>
                  {cat.name}
                </div>
                <div style={{ fontFamily: body, fontSize: 11.5, color: C.inkSoft }}>
                  Cat #{cat.number} · {PATTERNS[cat.pattern]?.label || "—"}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ---- Screen: Cat Detail ---------------------------------------------
function CatDetail({ cat, onBack, onToggleFavorite, onAddPhoto, onDelete, onUpdate }) {
  const fileRef = useRef();
  const [heroIdx, setHeroIdx] = useState(0);
  const allPhotos = [cat.photo, ...(cat.extraPhotos || [])];
  const heroPhoto = allPhotos[Math.min(heroIdx, allPhotos.length - 1)];

  const [editing, setEditing] = useState(false);
  const [editPattern, setEditPattern] = useState(cat.pattern);
  const [editDate, setEditDate] = useState("");
  const [editLocation, setEditLocation] = useState("");
  const [editMemo, setEditMemo] = useState("");

  const startEdit = () => {
    setEditPattern(cat.pattern);
    const d = new Date(cat.date);
    if (!isNaN(d)) {
      const yyyy = d.getFullYear();
      const mm = String(d.getMonth() + 1).padStart(2, "0");
      const dd = String(d.getDate()).padStart(2, "0");
      setEditDate(`${yyyy}-${mm}-${dd}`);
    } else {
      setEditDate("");
    }
    setEditLocation(cat.location === "Unknown" ? "" : cat.location);
    setEditMemo(cat.memo || "");
    setEditing(true);
  };

  const saveEdit = () => {
    onUpdate(cat.id, {
      pattern: editPattern,
      palette: buildPalette(cat.colors, editPattern),
      date: editDate
        ? new Date(editDate + "T00:00:00").toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })
        : cat.date,
      location: editLocation.trim() || "Unknown",
      memo: editMemo.trim(),
    });
    setEditing(false);
  };

  const pickPhoto = (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    e.target.value = "";
    const url = URL.createObjectURL(f);
    const img = new Image();
    img.onload = () => {
      const MAX = 800;
      const scale = Math.min(1, MAX / Math.max(img.naturalWidth, img.naturalHeight));
      const canvas = document.createElement("canvas");
      canvas.width  = Math.round(img.naturalWidth  * scale);
      canvas.height = Math.round(img.naturalHeight * scale);
      canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);
      onAddPhoto(cat.id, canvas.toDataURL("image/jpeg", 0.82));
    };
    img.src = url;
  };

  return (
    <div style={{ padding: "8px 20px 24px" }}>
      <button onClick={onBack}
        style={{
          background: "none", border: "none", color: C.accent, fontFamily: display,
          fontWeight: 600, fontSize: 15, cursor: "pointer", padding: 0, marginBottom: 10,
          display: "flex", alignItems: "center", gap: 2,
        }}>
        <Icon name="chevron-left" size={18} color={C.accent} /> Journal
      </button>

      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <h2 style={{ fontFamily: display, fontSize: 26, color: C.ink, margin: "0 0 14px" }}>{cat.name}</h2>
        <button onClick={() => onToggleFavorite(cat.id)}
          style={{ background: "none", border: "none", cursor: "pointer", padding: 4 }}
          aria-label={cat.isFavorite ? "Remove favorite" : "Add favorite"}>
          <Icon name="heart" size={24} color={cat.isFavorite ? C.accent : C.inkSoft} fill={cat.isFavorite ? C.accent : "none"} />
        </button>
      </div>

      {/* Hero photo */}
      <div style={{
        height: 230, borderRadius: 18, marginBottom: 10,
        background: `center/cover no-repeat url(${heroPhoto})`,
      }} />

      {/* Photo strip */}
      <div style={{ display: "flex", gap: 8, overflowX: "auto", marginBottom: 14, paddingBottom: 2 }}>
        {allPhotos.map((p, i) => (
          <div key={i} onClick={() => setHeroIdx(i)} style={{
            width: 58, height: 58, flexShrink: 0, borderRadius: 10, cursor: "pointer",
            background: `center/cover no-repeat url(${p})`,
            border: i === heroIdx ? `2.5px solid ${C.accent}` : `2px solid ${C.line}`,
            boxSizing: "border-box",
          }} />
        ))}
        <input ref={fileRef} type="file" accept="image/*" style={{ display: "none" }} onChange={pickPhoto} />
        <button onClick={() => fileRef.current.click()} style={{
          width: 58, height: 58, flexShrink: 0, borderRadius: 10, cursor: "pointer",
          border: `2px dashed ${C.accent}`, background: C.accentSoft,
          display: "flex", alignItems: "center", justifyContent: "center",
        }}>
          <Icon name="plus" size={22} color={C.accent} />
        </button>
      </div>

      <div style={{
        display: "flex", flexDirection: "column", alignItems: "center", gap: 8, marginBottom: 16,
        background: C.card, border: `1.5px solid ${C.line}`, borderRadius: RADIUS, padding: 14,
      }}>
        <Catavator pattern={editing ? editPattern : cat.pattern} palette={editing ? buildPalette(cat.colors, editPattern) : cat.palette} scale={6} />
        <div style={{ textAlign: "center" }}>
          <div style={{ fontFamily: display, fontWeight: 600, color: C.ink, fontSize: 15 }}>
            {PATTERNS[editing ? editPattern : cat.pattern]?.label} cat avatar
          </div>
          <div style={{ display: "flex", gap: 5, marginTop: 6, justifyContent: "center" }}>
            {(cat.colors || []).map((hex, i) => (
              <div key={i} style={{
                width: 20, height: 20, borderRadius: 5, background: hex,
                border: `1px solid ${C.line}`,
              }} />
            ))}
          </div>
        </div>
      </div>

      {/* Cat Number — always read-only */}
      <div style={{ display: "flex", justifyContent: "space-between", gap: 16, padding: "12px 0", borderBottom: `1px solid ${C.line}` }}>
        <span style={{ fontFamily: body, fontWeight: 700, fontSize: 13, color: C.inkSoft }}>Cat Number</span>
        <span style={{ fontFamily: body, fontSize: 14, color: C.ink }}>{`#${cat.number}`}</span>
      </div>

      {editing ? (
        <>
          {/* Coat Pattern */}
          <div style={{ padding: "12px 0", borderBottom: `1px solid ${C.line}` }}>
            <div style={{ fontFamily: body, fontWeight: 700, fontSize: 13, color: C.inkSoft, marginBottom: 8 }}>COAT PATTERN</div>
            <div style={{ display: "flex", gap: 7, flexWrap: "wrap" }}>
              {Object.entries(PATTERNS).map(([key, def]) => (
                <Chip key={key} label={def.label} active={editPattern === key} onClick={() => setEditPattern(key)} />
              ))}
            </div>
          </div>

          {/* Date Spotted */}
          <div style={{ padding: "12px 0", borderBottom: `1px solid ${C.line}` }}>
            <div style={{ fontFamily: body, fontWeight: 700, fontSize: 13, color: C.inkSoft, marginBottom: 6 }}>DATE SPOTTED</div>
            <input
              type="date" value={editDate} onChange={(e) => setEditDate(e.target.value)}
              style={{
                width: "100%", boxSizing: "border-box", border: `1.5px solid ${C.line}`,
                borderRadius: RADIUS, padding: "9px 12px", fontFamily: body, fontSize: 14,
                color: editDate ? C.ink : C.inkSoft, background: C.card, outline: "none",
                appearance: "none", WebkitAppearance: "none",
              }}
            />
          </div>

          {/* Location */}
          <div style={{ padding: "12px 0", borderBottom: `1px solid ${C.line}` }}>
            <div style={{ fontFamily: body, fontWeight: 700, fontSize: 13, color: C.inkSoft, marginBottom: 6 }}>LOCATION</div>
            <input
              value={editLocation} onChange={(e) => setEditLocation(e.target.value)} placeholder="e.g. Front porch"
              style={{
                width: "100%", boxSizing: "border-box", border: `1.5px solid ${C.line}`,
                borderRadius: RADIUS, padding: "9px 12px", fontFamily: body, fontSize: 14,
                color: C.ink, background: C.card, outline: "none",
              }}
            />
          </div>

          {/* Memo */}
          <div style={{ padding: "12px 0", borderBottom: `1px solid ${C.line}` }}>
            <div style={{ fontFamily: body, fontWeight: 700, fontSize: 13, color: C.inkSoft, marginBottom: 6 }}>MEMO</div>
            <textarea
              value={editMemo} onChange={(e) => setEditMemo(e.target.value)} placeholder="Anything memorable?"
              rows={3}
              style={{
                width: "100%", boxSizing: "border-box", border: `1.5px solid ${C.line}`,
                borderRadius: RADIUS, padding: "9px 12px", fontFamily: body, fontSize: 14,
                color: C.ink, background: C.card, outline: "none", resize: "vertical",
              }}
            />
          </div>
        </>
      ) : (
        <>
          {[
            ["Coat Pattern", PATTERNS[cat.pattern]?.label || "—"],
            ["Date Spotted", cat.date],
            ["Location", cat.location],
            ["Memo", cat.memo || "—"],
          ].map(([k, v]) => (
            <div key={k} style={{ display: "flex", justifyContent: "space-between", gap: 16, padding: "12px 0", borderBottom: `1px solid ${C.line}` }}>
              <span style={{ fontFamily: body, fontWeight: 700, fontSize: 13, color: C.inkSoft }}>{k}</span>
              <span style={{ fontFamily: body, fontSize: 14, color: C.ink, textAlign: "right" }}>{v}</span>
            </div>
          ))}
        </>
      )}

      <div style={{ display: "flex", gap: 10, marginTop: 24 }}>
        {editing ? (
          <>
            <button onClick={() => setEditing(false)}
              style={{
                flex: 1, padding: "13px", borderRadius: RADIUS, border: `1.5px solid ${C.line}`,
                background: C.card, color: C.inkSoft, fontFamily: display, fontWeight: 600,
                fontSize: 15, cursor: "pointer",
              }}>
              Cancel
            </button>
            <button onClick={saveEdit}
              style={{
                flex: 1, padding: "13px", borderRadius: RADIUS, border: "none",
                background: C.accent, color: "#fff", fontFamily: display, fontWeight: 600,
                fontSize: 15, cursor: "pointer",
              }}>
              Save Changes
            </button>
          </>
        ) : (
          <>
            <button onClick={startEdit}
              style={{
                flex: 1, padding: "13px", borderRadius: RADIUS, border: `1.5px solid ${C.line}`,
                background: C.card, color: C.ink, fontFamily: display, fontWeight: 600,
                fontSize: 15, cursor: "pointer",
              }}>
              Edit
            </button>
            <button onClick={() => { if (window.confirm(`Delete ${cat.name}?`)) { onDelete(cat.id); onBack(); } }}
              style={{
                flex: 1, padding: "13px", borderRadius: RADIUS, border: "none",
                background: "#E5D6D0", color: "#9A5A4A", fontFamily: display, fontWeight: 600,
                fontSize: 15, cursor: "pointer", display: "flex", alignItems: "center",
                justifyContent: "center", gap: 6,
              }}>
              <Icon name="trash-2" size={16} color="#9A5A4A" /> Delete Cat
            </button>
          </>
        )}
      </div>
    </div>
  );
}

// ---- Screen: Settings -----------------------------------------------
function Settings({ onReset, count }) {
  const row = (label, value) => (
    <div style={{
      display: "flex", justifyContent: "space-between",
      padding: "14px 0", borderBottom: `1px solid ${C.line}`,
      fontFamily: body, fontSize: 14, color: C.ink,
    }}>
      <span>{label}</span><span style={{ color: C.inkSoft }}>{value}</span>
    </div>
  );
  return (
    <div style={{ padding: "8px 20px 24px" }}>
      <h2 style={{ fontFamily: display, fontSize: 26, color: C.ink, margin: "6px 0 16px" }}>Settings</h2>
      {row("Cats collected", count)}
      {row("Version", "0.2 prototype")}
      {row("Cat avatar engine", "Live")}
      <button onClick={onReset}
        style={{
          width: "100%", marginTop: 22, padding: "13px", borderRadius: RADIUS, border: "none",
          background: "#E5D6D0", color: "#9A5A4A", fontFamily: display, fontWeight: 600,
          fontSize: 15, cursor: "pointer", display: "flex", alignItems: "center",
          justifyContent: "center", gap: 6,
        }}>
        <Icon name="trash-2" size={16} color="#9A5A4A" /> Reset all data
      </button>
      <p style={{ fontFamily: body, fontSize: 11.5, color: C.inkSoft, marginTop: 10, textAlign: "center" }}>
        Data is saved in your browser and persists across reloads.
      </p>
      <p style={{ fontFamily: body, fontSize: 11.5, color: C.inkSoft, marginTop: 24, textAlign: "center" }}>
        Jocelyn Horng 2026
      </p>
    </div>
  );
}

// ---- Tab bar --------------------------------------------------------
function TabBar({ tab, setTab }) {
  const [width, setWidth] = useState(() => window.innerWidth);
  useEffect(() => {
    const onResize = () => setWidth(window.innerWidth);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  const barH = 62;
  const btnR = 32;
  const nr   = btnR + 6; // notch radius = 38 (6px negative-space gap)
  const cx   = width / 2;

  // True SVG arc: clockwise semicircle centered at (cx, 0) with radius nr.
  // sweep-flag=1 → clockwise → arc goes DOWN through the bar interior.
  const barPath = [
    `M 0 0`,
    `L ${cx - nr} 0`,
    `A ${nr} ${nr} 0 0 1 ${cx + nr} 0`,
    `L ${width} 0`,
    `L ${width} ${barH}`,
    `L 0 ${barH} Z`,
  ].join(" ");

  // Icon centres: midpoint between screen edge and nearest button edge.
  // Left:  iconCX = (0 + (cx - btnR)) / 2
  // Right: width - iconCX  (by symmetry)
  const iconCX   = (cx - btnR) / 2;
  const iconSize = 28;

  const iconBtn = (id, icon, leftPos) => (
    <button onClick={() => setTab(id)} style={{
      position: "absolute", bottom: 0, height: barH,          // full bar height → flex centres icon
      left: leftPos, transform: "translateX(-50%)",
      display: "flex", alignItems: "center",
      border: "none", background: "none", cursor: "pointer", padding: "0 10px",
    }}>
      <Icon name={icon} size={iconSize} color={tab === id ? C.accent : C.inkSoft} />
    </button>
  );

  return (
    <div style={{ position: "fixed", bottom: 0, left: 0, right: 0, height: 100, zIndex: 100, pointerEvents: "none" }}>
      {/* Bar shape with true circular notch; drop-shadow replaces stroke border */}
      <svg width={width} height={barH} viewBox={`0 0 ${width} ${barH}`}
        style={{ position: "absolute", bottom: 0, left: 0, overflow: "visible", pointerEvents: "none",
                 filter: "drop-shadow(0 -2px 6px rgba(0,0,0,0.07))" }}>
        <path d={barPath} fill={C.card} />
      </svg>

      <div style={{ position: "absolute", inset: 0, pointerEvents: "auto" }}>
        {iconBtn("journal",  "notebook-pen", iconCX)}
        {iconBtn("settings", "settings",     width - iconCX)}

        {/* Floating centre button — centre sits exactly at bar top */}
        <button onClick={() => setTab("add")} style={{
          position: "absolute", left: "50%", bottom: barH - btnR,
          transform: "translateX(-50%)",
          width: btnR * 2, height: btnR * 2, borderRadius: btnR,
          background: C.accent, border: "none", cursor: "pointer",
          boxShadow: "0 6px 24px rgba(224,141,84,0.65)",
          display: "flex", alignItems: "center", justifyContent: "center",
        }}>
          <Icon name="plus" size={30} color="#fff" />
        </button>
      </div>
    </div>
  );
}

// ---- App shell ------------------------------------------------------
export default function CatCollector() {
  const [tab, setTab] = useState("journal");
  const [cats, setCats] = useState(() => {
    try { return JSON.parse(localStorage.getItem("cat-collector-cats")) || []; }
    catch { return []; }
  });
  const [openCatId, setOpenCatId] = useState(null);
  const openCat = openCatId ? cats.find((c) => c.id === openCatId) ?? null : null;

  useEffect(() => {
    localStorage.setItem("cat-collector-cats", JSON.stringify(cats));
  }, [cats]);

  const addCat = (cat) => { setCats((p) => [...p, cat]); setTab("journal"); };
  const toggleFavorite = (id) => {
    setCats((p) => p.map((c) => (c.id === id ? { ...c, isFavorite: !c.isFavorite } : c)));
  };
  const addPhoto = (id, dataURL) => {
    setCats((p) => p.map((c) => c.id === id
      ? { ...c, extraPhotos: [...(c.extraPhotos || []), dataURL] }
      : c));
  };
  const deleteCat = (id) => {
    setCats((p) => p.filter((c) => c.id !== id));
  };
  const updateCat = (id, updates) => {
    setCats((p) => p.map((c) => c.id === id ? { ...c, ...updates } : c));
  };

  return (
    <div style={{ minHeight: "100vh", background: C.bg, display: "flex", flexDirection: "column", fontFamily: body }}>
      <link href="https://fonts.googleapis.com/css2?family=Fredoka:wght@500;600&family=Nunito:wght@400;700&display=swap" rel="stylesheet" />

        <div style={{ flex: 1, overflowY: "auto", paddingBottom: 90 }}>
          {tab === "journal" && !openCat && <Journal cats={cats} onOpen={(c) => setOpenCatId(c.id)} />}
          {tab === "journal" && openCat && (
            <CatDetail cat={openCat} onBack={() => setOpenCatId(null)} onToggleFavorite={toggleFavorite} onAddPhoto={addPhoto} onDelete={deleteCat} onUpdate={updateCat} />
          )}
          {tab === "add" && <AddCat nextNumber={cats.length + 1} onSave={addCat} />}
          {tab === "settings" && (
            <Settings count={cats.length} onReset={() => { setCats([]); setOpenCatId(null); }} />
          )}
        </div>

        <TabBar tab={tab} setTab={(t) => { setOpenCatId(null); setTab(t); }} />
    </div>
  );
}

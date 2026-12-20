import * as THREE from "three";

/**
 * Procedural textures drawn on <canvas>. No network assets: the 3D rooms render
 * immediately, work offline and never fail on a CDN. Textures are cached and shared
 * between the hero and the configurator canvases.
 */

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function makeCanvas(w: number, h = w) {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d")!;
  return { canvas, ctx };
}

/** Cheap multi-octave value noise: small random grids upscaled with smoothing. */
function fbm(size: number, seed: number, octaves: Array<[number, number]>): HTMLCanvasElement {
  const rand = mulberry32(seed);
  const { canvas, ctx } = makeCanvas(size);
  ctx.fillStyle = "#808080";
  ctx.fillRect(0, 0, size, size);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  for (const [cells, alpha] of octaves) {
    const { canvas: small, ctx: sctx } = makeCanvas(cells);
    const img = sctx.createImageData(cells, cells);
    for (let i = 0; i < img.data.length; i += 4) {
      const v = Math.floor(rand() * 256);
      img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
      img.data[i + 3] = 255;
    }
    sctx.putImageData(img, 0, 0);
    ctx.globalAlpha = alpha;
    ctx.drawImage(small, 0, 0, size, size);
  }
  ctx.globalAlpha = 1;
  return canvas;
}

/** Remap a greyscale canvas into [lo, hi] so it multiplies material colour gently. */
function levels(canvas: HTMLCanvasElement, lo: number, hi: number) {
  const ctx = canvas.getContext("2d")!;
  const img = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const d = img.data;
  const range = hi - lo;
  for (let i = 0; i < d.length; i += 4) {
    const v = lo + (d[i] / 255) * range;
    d[i] = d[i + 1] = d[i + 2] = v;
  }
  ctx.putImageData(img, 0, 0);
}

function toTexture(canvas: HTMLCanvasElement, opts: { srgb?: boolean; repeat?: [number, number] } = {}) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = 8;
  tex.colorSpace = opts.srgb === false ? THREE.NoColorSpace : THREE.SRGBColorSpace;
  if (opts.repeat) tex.repeat.set(opts.repeat[0], opts.repeat[1]);
  tex.needsUpdate = true;
  return tex;
}

const cache = new Map<string, THREE.CanvasTexture>();
function cached(key: string, build: () => THREE.CanvasTexture) {
  let tex = cache.get(key);
  if (!tex) {
    tex = build();
    cache.set(key, tex);
  }
  return tex;
}

/** Returns a clone that shares pixels but owns its own repeat. */
function withRepeat(tex: THREE.CanvasTexture, x: number, y: number) {
  const c = tex.clone();
  c.repeat.set(x, y);
  c.needsUpdate = true;
  return c;
}

/* ---------- Walls ---------- */

function buildConcrete() {
  const size = 512;
  const base = fbm(size, 11, [
    [6, 0.9],
    [16, 0.7],
    [48, 0.5],
    [128, 0.35],
    [256, 0.25],
  ]);
  levels(base, 188, 255);
  const ctx = base.getContext("2d")!;
  const rand = mulberry32(5);
  // Pits and air holes
  for (let i = 0; i < 260; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 0.6 + rand() * 1.8;
    ctx.fillStyle = `rgba(40,38,34,${0.12 + rand() * 0.28})`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  // Board-formed lines
  const boards = 8;
  for (let i = 1; i < boards; i++) {
    const y = (i / boards) * size + (rand() - 0.5) * 3;
    ctx.fillStyle = "rgba(30,28,26,0.16)";
    ctx.fillRect(0, y, size, 1.5);
    ctx.fillStyle = "rgba(255,255,255,0.12)";
    ctx.fillRect(0, y + 1.5, size, 1);
  }
  // Vertical board joints, staggered
  for (let r = 0; r < boards; r++) {
    const x = rand() * size;
    ctx.fillStyle = "rgba(30,28,26,0.12)";
    ctx.fillRect(x, (r / boards) * size, 1.2, size / boards);
  }
  // Form-tie holes
  ctx.fillStyle = "rgba(30,28,26,0.38)";
  for (const [px, py] of [
    [0.25, 0.25],
    [0.75, 0.25],
    [0.25, 0.75],
    [0.75, 0.75],
  ]) {
    ctx.beginPath();
    ctx.arc(px * size, py * size, 3.2, 0, Math.PI * 2);
    ctx.fill();
  }
  return toTexture(base);
}

function buildPlaster() {
  const size = 512;
  const base = fbm(size, 29, [
    [4, 0.9],
    [10, 0.75],
    [24, 0.5],
    [96, 0.25],
  ]);
  levels(base, 214, 255);
  const ctx = base.getContext("2d")!;
  const rand = mulberry32(8);
  // Soft trowel strokes
  for (let i = 0; i < 70; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const w = 60 + rand() * 160;
    const grad = ctx.createLinearGradient(x, y, x + w, y + (rand() - 0.5) * 40);
    const light = rand() > 0.5;
    grad.addColorStop(0, "rgba(255,255,255,0)");
    grad.addColorStop(0.5, light ? "rgba(255,255,255,0.12)" : "rgba(60,50,40,0.07)");
    grad.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = grad;
    ctx.fillRect(x - 10, y - 16, w + 20, 32);
  }
  return toTexture(base);
}

export function wallTexture(finish: "concrete" | "plaster", repeatX: number, repeatY: number) {
  const base = cached(`wall-${finish}`, finish === "concrete" ? buildConcrete : buildPlaster);
  return withRepeat(base, repeatX, repeatY);
}

/* ---------- Floors ---------- */

function buildOak(dark: boolean) {
  const size = 512;
  const { canvas, ctx } = makeCanvas(size);
  const rand = mulberry32(dark ? 91 : 71);
  const rows = 16;
  const rowH = size / rows;
  for (let r = 0; r < rows; r++) {
    const y = r * rowH;
    // each row consists of two planks with a staggered seam
    const seam = (0.25 + rand() * 0.5) * size;
    for (const [x0, x1] of [
      [0, seam],
      [seam, size],
    ]) {
      const tone = 214 + Math.floor(rand() * 41);
      ctx.fillStyle = `rgb(${tone},${tone},${tone})`;
      ctx.fillRect(x0, y, x1 - x0, rowH);
      // grain
      for (let g = 0; g < 14; g++) {
        const gy = y + rand() * rowH;
        ctx.strokeStyle = `rgba(${dark ? "255,235,215" : "90,60,30"},${0.05 + rand() * 0.1})`;
        ctx.lineWidth = 0.5 + rand() * 1.1;
        ctx.beginPath();
        ctx.moveTo(x0, gy);
        const segs = 5;
        for (let s = 1; s <= segs; s++) {
          ctx.lineTo(x0 + ((x1 - x0) * s) / segs, gy + (rand() - 0.5) * 3);
        }
        ctx.stroke();
      }
      // knot occasionally
      if (rand() > 0.82) {
        const kx = x0 + rand() * (x1 - x0);
        const ky = y + rowH * 0.5;
        ctx.strokeStyle = "rgba(60,40,20,0.3)";
        for (let k = 1; k < 4; k++) {
          ctx.lineWidth = 0.7;
          ctx.beginPath();
          ctx.ellipse(kx, ky, k * 3.5, k * 1.6, 0, 0, Math.PI * 2);
          ctx.stroke();
        }
      }
      // plank edge
      ctx.fillStyle = "rgba(25,18,10,0.55)";
      ctx.fillRect(x0, y + rowH - 1.4, x1 - x0, 1.4);
      ctx.fillRect(x0, y, 1.4, rowH);
    }
  }
  return toTexture(canvas);
}

function buildTravertine() {
  const size = 512;
  const base = fbm(size, 47, [
    [4, 0.8],
    [12, 0.5],
    [40, 0.35],
  ]);
  levels(base, 215, 255);
  const ctx = base.getContext("2d")!;
  const rand = mulberry32(13);
  // Horizontal sediment banding
  for (let i = 0; i < 90; i++) {
    const y = rand() * size;
    const h = 1 + rand() * 7;
    ctx.fillStyle = rand() > 0.5 ? `rgba(120,100,70,${0.04 + rand() * 0.08})` : `rgba(255,255,255,${0.1 + rand() * 0.1})`;
    ctx.fillRect(0, y, size, h);
  }
  // Elongated pits
  for (let i = 0; i < 160; i++) {
    const x = rand() * size;
    const y = rand() * size;
    ctx.fillStyle = `rgba(90,72,48,${0.15 + rand() * 0.3})`;
    ctx.beginPath();
    ctx.ellipse(x, y, 2 + rand() * 7, 0.6 + rand() * 1.1, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // 2x2 tile grout
  ctx.fillStyle = "rgba(70,58,40,0.45)";
  ctx.fillRect(0, 0, size, 1.6);
  ctx.fillRect(0, size / 2 - 0.8, size, 1.6);
  ctx.fillRect(0, 0, 1.6, size);
  ctx.fillRect(size / 2 - 0.8, 0, 1.6, size);
  return toTexture(base);
}

function buildTerrazzo() {
  const size = 512;
  const { canvas, ctx } = makeCanvas(size);
  const rand = mulberry32(61);
  ctx.fillStyle = "#f0ede6";
  ctx.fillRect(0, 0, size, size);
  const noise = fbm(size, 17, [
    [16, 0.5],
    [64, 0.4],
  ]);
  ctx.globalAlpha = 0.18;
  ctx.drawImage(noise, 0, 0);
  ctx.globalAlpha = 1;
  const palette = ["#ffffff", "#2b2b2b", "#8e8a82", "#cfc9bb", "#ff5a1f", "#5a5650", "#e9dfcc"];
  const weights = [0.2, 0.2, 0.2, 0.2, 0.04, 0.1, 0.06];
  for (let i = 0; i < 380; i++) {
    let roll = rand();
    let idx = 0;
    for (let w = 0; w < weights.length; w++) {
      roll -= weights[w];
      if (roll <= 0) {
        idx = w;
        break;
      }
    }
    const cx = rand() * size;
    const cy = rand() * size;
    const r = 2 + Math.pow(rand(), 2.2) * 15;
    ctx.fillStyle = palette[idx];
    ctx.globalAlpha = 0.9;
    ctx.beginPath();
    const points = 5 + Math.floor(rand() * 3);
    for (let p = 0; p < points; p++) {
      const ang = (p / points) * Math.PI * 2 + rand() * 0.6;
      const rr = r * (0.55 + rand() * 0.6);
      const px = cx + Math.cos(ang) * rr;
      const py = cy + Math.sin(ang) * rr * 0.8;
      if (p === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  return toTexture(canvas);
}

function buildPolishedConcrete() {
  const size = 512;
  const base = fbm(size, 83, [
    [3, 0.9],
    [8, 0.7],
    [24, 0.4],
    [96, 0.18],
  ]);
  levels(base, 205, 255);
  const ctx = base.getContext("2d")!;
  // control joints
  ctx.fillStyle = "rgba(30,28,26,0.35)";
  ctx.fillRect(0, 0, size, 1.8);
  ctx.fillRect(0, 0, 1.8, size);
  return toTexture(base);
}

export function floorTexture(kind: "oak" | "smoked" | "travertine" | "terrazzo" | "concrete") {
  switch (kind) {
    case "oak":
      return withRepeat(cached("floor-oak", () => buildOak(false)), 2, 2);
    case "smoked":
      return withRepeat(cached("floor-smoked", () => buildOak(true)), 2, 2);
    case "travertine":
      return withRepeat(cached("floor-travertine", buildTravertine), 2, 2);
    case "terrazzo":
      return withRepeat(cached("floor-terrazzo", buildTerrazzo), 2.5, 2.5);
    case "concrete":
      return withRepeat(cached("floor-concrete", buildPolishedConcrete), 2, 2);
  }
}

export function travertineBlock(repeatX: number, repeatY: number) {
  const base = cached("floor-travertine", buildTravertine);
  const c = withRepeat(base, repeatX, repeatY);
  return c;
}

/* ---------- Soft goods ---------- */

function buildBoucle() {
  const size = 256;
  const { canvas, ctx } = makeCanvas(size);
  const rand = mulberry32(103);
  ctx.fillStyle = "#cfcfcf";
  ctx.fillRect(0, 0, size, size);
  for (let i = 0; i < 5200; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 1 + rand() * 2.6;
    const a = rand() * Math.PI * 2;
    const light = rand() > 0.45;
    ctx.strokeStyle = light ? `rgba(255,255,255,${0.35 + rand() * 0.4})` : `rgba(70,66,60,${0.2 + rand() * 0.3})`;
    ctx.lineWidth = 0.8 + rand() * 1.1;
    ctx.beginPath();
    ctx.arc(x, y, r, a, a + Math.PI * (0.9 + rand() * 0.9));
    ctx.stroke();
  }
  const tex = toTexture(canvas);
  tex.repeat.set(4, 4);
  return tex;
}

export function boucleTexture(repeatX = 4, repeatY = 4) {
  return withRepeat(cached("boucle", buildBoucle), repeatX, repeatY);
}

function buildRug() {
  const size = 512;
  const { canvas, ctx } = makeCanvas(size);
  const rand = mulberry32(211);
  ctx.fillStyle = "#e9e4d8";
  ctx.fillRect(0, 0, size, size);
  const c = size / 2;
  // fibre speckle
  for (let i = 0; i < 9000; i++) {
    const x = rand() * size;
    const y = rand() * size;
    ctx.fillStyle = rand() > 0.5 ? "rgba(255,255,255,0.35)" : "rgba(80,70,55,0.16)";
    ctx.fillRect(x, y, 1.4, 1.4);
  }
  // concentric bands
  const bands: Array<[number, number, string]> = [
    [0.96, 0.92, "#2b2b2b"],
    [0.86, 0.84, "#2b2b2b"],
    [0.52, 0.47, "#2b2b2b"],
    [0.22, 0.0, "#ff5a1f"],
  ];
  for (const [outer, inner, color] of bands) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(c, c, outer * c, 0, Math.PI * 2);
    if (inner > 0) ctx.arc(c, c, inner * c, 0, Math.PI * 2, true);
    ctx.fill("evenodd");
  }
  return toTexture(canvas);
}

export function rugTexture() {
  return cached("rug", buildRug);
}

/* ---------- Art ---------- */

function buildArt() {
  const w = 480;
  const h = 600;
  const { canvas, ctx } = makeCanvas(w, h);
  ctx.fillStyle = "#cfcbc2";
  ctx.fillRect(0, 0, w, h);
  const noise = fbm(512, 5, [
    [8, 0.5],
    [48, 0.3],
  ]);
  ctx.globalAlpha = 0.22;
  ctx.drawImage(noise, 0, 0, w, h);
  ctx.globalAlpha = 1;
  // ink arch
  ctx.fillStyle = "#2b2b2b";
  ctx.beginPath();
  ctx.moveTo(60, h - 70);
  ctx.lineTo(60, 330);
  ctx.arc(190, 330, 130, Math.PI, 0);
  ctx.lineTo(320, h - 70);
  ctx.closePath();
  ctx.fill();
  // signal sun
  ctx.fillStyle = "#ff5a1f";
  ctx.beginPath();
  ctx.arc(325, 175, 78, 0, Math.PI * 2);
  ctx.fill();
  // slab
  ctx.fillStyle = "#9d998f";
  ctx.fillRect(250, 360, 150, 170);
  ctx.fillStyle = "#e7e4de";
  ctx.fillRect(120, 440, 90, 90);
  return toTexture(canvas);
}

export function artTexture() {
  return cached("art", buildArt);
}

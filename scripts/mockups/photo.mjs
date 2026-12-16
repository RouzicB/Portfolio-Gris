// Mockups photo : un seul visuel par projet, incrusté dans une vraie situation (Vibes sur un portable posé sur la console
// de mixage d'une salle de concert, Slift encadré à l'accueil d'une salle d'escalade…). Aucun personnage dans les scènes.
// Les photos de scène (scripts/mockups/scenes/{slug}.webp, sans perte visible) ont été générées avec une surface vierge d'une couleur de
// découpe (vert ou magenta pur) à l'endroit du visuel. Le script :
//   1. repère cette surface (masque doux de la couleur de découpe, plus grande zone d'un seul tenant, ses 4 coins) ;
//   2. y projette le visuel en perspective (homographie des 4 coins, recadré pour garder ses proportions) ;
//   3. lui donne la lumière de la scène : l'ombrage de la surface vierge (pénombre, dégradés) est reporté sur le visuel,
//      atténué pour un écran (qui émet sa propre lumière), entier pour un tirage papier ;
//   4. pour un écran, ajoute le halo de sa lumière sur la scène ; ce qui passe devant la surface (une pince, un bord
//      d'objet) reste devant, puisque seule la couleur de découpe est remplacée.
// Usage : node scripts/mockups/photo.mjs [slugs…]
import { existsSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import { writeMockupVersions } from "./versions.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, "../..");

/**
 * Chaque projet : sa scène, son visuel, la couleur de découpe, et la nature de la surface.
 * `screen` : un écran (lumineux, halo) ; `print` : une affiche ou un livret (éclairé par la scène).
 * `region` : partie du fichier à prendre comme visuel : l'affiche de Delta, tirée de son ancien mockup, ou un visuel
 *   recadré aux proportions de l'écran de la scène (vu de face, un écran plus large que le visuel l'étirerait).
 * Vert par défaut ; magenta quand la scène est déjà pleine de vert (herbe, plantes).
 */
const PHOTOS = {
  vibes: { dir: "vibes", visual: "vibes/ecrans/01.webp", key: "green", kind: "screen" },
  slift: { dir: "slift", visual: "slift/charte/p01.webp", key: "green", kind: "print" },
  // Écran à 1,91:1 : la slide (16:9) perd une fine bande en haut et en bas, les ornements des coins restent
  "chronicles-of-elyndor": {
    dir: "elyndor",
    scene: "elyndor",
    visual: "elyndor/slides/01.webp",
    region: { left: 0, top: 31, width: 1600, height: 838 },
    key: "green",
    kind: "screen",
  },
  "ia-robotique-industrielle": { dir: "affiche-ia", scene: "affiche-ia", visual: "affiche-ia/details/01.webp", key: "green", kind: "print" },
  delta: {
    dir: "delta",
    visual: "delta/mockup-affiche.webp",
    region: { left: 430, top: 286, width: 354, height: 576 },
    key: "green",
    kind: "print",
  },
  "pluies-de-juillet": { dir: "pluies-de-juillet", visual: "pluies-de-juillet/ecrans/07.webp", key: "magenta", kind: "screen" },
  bambou: { dir: "bambou", visual: "bambou/livret-couverture.webp", key: "magenta", kind: "print" },
  // Écran à 1,87:1 : la maquette (16:10) est gardée du menu jusqu'au bas de « clothes », la bande photo du bas saute
  holograph: {
    dir: "holograph",
    visual: "holograph/maquette.webp",
    region: { left: 0, top: 36, width: 1400, height: 749 },
    key: "green",
    kind: "screen",
  },
  lokali: { dir: "lokali", visual: "lokali/lokali-explorer.webp", key: "green", kind: "screen" },
  meetsign: { dir: "meetsign", visual: "meetsign/meetsign-suivi.webp", key: "magenta", kind: "screen" },
};

// ─── Outils ──────────────────────────────────────────────────────────────────────────────────────────
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (a, b, v) => {
  const t = clamp((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};

/** Force de la couleur de découpe en un pixel (0 = rien, plus grand = plus pur) */
const keyness = {
  green: (r, g, b) => g - Math.max(r, b),
  magenta: (r, g, b) => Math.min(r, b) - g,
};

/** Homographie qui envoie les 4 points `from` sur les 4 points `to` (résolution 8 × 8, pivot de Gauss) */
function homography(from, to) {
  const A = [];
  const B = [];
  for (let i = 0; i < 4; i++) {
    const [x, y] = from[i];
    const [u, v] = to[i];
    A.push([x, y, 1, 0, 0, 0, -u * x, -u * y]);
    B.push(u);
    A.push([0, 0, 0, x, y, 1, -v * x, -v * y]);
    B.push(v);
  }
  for (let c = 0; c < 8; c++) {
    let p = c;
    for (let r = c + 1; r < 8; r++) if (Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r;
    [A[c], A[p]] = [A[p], A[c]];
    [B[c], B[p]] = [B[p], B[c]];
    for (let r = 0; r < 8; r++) {
      if (r === c) continue;
      const f = A[r][c] / A[c][c];
      for (let k = c; k < 8; k++) A[r][k] -= f * A[c][k];
      B[r] -= f * B[c];
    }
  }
  const h = B.map((v, i) => v / A[i][i]);
  return (x, y) => {
    const w = h[6] * x + h[7] * y + 1;
    return [(h[0] * x + h[1] * y + h[2]) / w, (h[3] * x + h[4] * y + h[5]) / w];
  };
}

/** Droite ajustée à un nuage de points (axe principal) : un point et la normale unitaire */
function fitLine(pts) {
  const n = pts.length;
  const mx = pts.reduce((a, p) => a + p[0], 0) / n;
  const my = pts.reduce((a, p) => a + p[1], 0) / n;
  let sxx = 0, syy = 0, sxy = 0;
  for (const [x, y] of pts) {
    sxx += (x - mx) ** 2;
    syy += (y - my) ** 2;
    sxy += (x - mx) * (y - my);
  }
  const angle = 0.5 * Math.atan2(2 * sxy, sxx - syy);
  return { px: mx, py: my, nx: -Math.sin(angle), ny: Math.cos(angle) };
}

/** Intersection de deux droites (point + normale) */
function intersect(a, b) {
  const ca = a.nx * a.px + a.ny * a.py;
  const cb = b.nx * b.px + b.ny * b.py;
  const det = a.nx * b.ny - a.ny * b.nx;
  return [(ca * b.ny - a.ny * cb) / det, (a.nx * cb - ca * b.nx) / det];
}

/** Plus grande zone d'un seul tenant d'un masque binaire (remplissage par pile) */
function largestComponent(mask, W, H) {
  const label = new Int32Array(W * H);
  let best = { id: 0, size: 0 };
  let id = 0;
  const stack = [];
  for (let i = 0; i < W * H; i++) {
    if (!mask[i] || label[i]) continue;
    id++;
    let size = 0;
    stack.push(i);
    label[i] = id;
    while (stack.length) {
      const p = stack.pop();
      size++;
      const x = p % W;
      for (const q of [p - 1, p + 1, p - W, p + W]) {
        if (q < 0 || q >= W * H || label[q] || !mask[q]) continue;
        if ((q === p - 1 && x === 0) || (q === p + 1 && x === W - 1)) continue;
        label[q] = id;
        stack.push(q);
      }
    }
    if (size > best.size) best = { id, size };
  }
  return { label, id: best.id, size: best.size };
}

// ─── Rendu ───────────────────────────────────────────────────────────────────────────────────────────
async function render(slug, cfg) {
  const scenePath = resolve(here, "scenes", `${cfg.scene ?? slug}.webp`);
  if (!existsSync(scenePath)) throw new Error(`Scène manquante : scripts/mockups/scenes/${cfg.scene ?? slug}.webp`);
  const { data: scene, info } = await sharp(scenePath).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const W = info.width;
  const H = info.height;
  const key = keyness[cfg.key];

  // 1. Masque doux de la couleur de découpe, et la surface (plus grande zone franche)
  const alpha = new Float32Array(W * H);
  const hard = new Uint8Array(W * H);
  for (let i = 0; i < W * H; i++) {
    const k = key(scene[i * 3], scene[i * 3 + 1], scene[i * 3 + 2]);
    alpha[i] = smooth(25, 90, k);
    hard[i] = k > 70 ? 1 : 0;
  }
  const { label, id, size } = largestComponent(hard, W, H);
  if (size < W * H * 0.02) throw new Error(`${slug} : surface de découpe introuvable`);

  // Coins : les points extrêmes de la zone selon les diagonales
  let tl, tr, br, bl;
  let mins = Infinity, maxs = -Infinity, mind = Infinity, maxd = -Infinity;
  let x0 = W, y0 = H, x1 = 0, y1 = 0;
  for (let i = 0; i < W * H; i++) {
    if (label[i] !== id) continue;
    const x = i % W;
    const y = (i - x) / W;
    x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
    if (x + y < mins) { mins = x + y; tl = [x, y]; }
    if (x + y > maxs) { maxs = x + y; br = [x, y]; }
    if (x - y > maxd) { maxd = x - y; tr = [x, y]; }
    if (x - y < mind) { mind = x - y; bl = [x, y]; }
  }
  // Ces points extrêmes ne sont qu'une première approximation : une pince, une main ou un angle masqué les déplacent.
  // Chaque bord est donc recalé par une droite ajustée sur son contour, hors des coins, et les coins sont les
  // intersections de ces droites.
  const rough = [tl, tr, br, bl];
  const inside = (x, y) => x >= 0 && y >= 0 && x < W && y < H && label[y * W + x] === id;
  const boundary = [];
  for (let y = y0; y <= y1; y++)
    for (let x = x0; x <= x1; x++)
      if (inside(x, y) && (!inside(x - 1, y) || !inside(x + 1, y) || !inside(x, y - 1) || !inside(x, y + 1))) boundary.push([x + 0.5, y + 0.5]);
  const lines = rough.map((A, e) => {
    const B = rough[(e + 1) % 4];
    const dx = B[0] - A[0], dy = B[1] - A[1];
    const len = Math.hypot(dx, dy);
    let pts = boundary.filter(([x, y]) => {
      const t = ((x - A[0]) * dx + (y - A[1]) * dy) / (len * len);
      return t > 0.15 && t < 0.85 && Math.abs((x - A[0]) * dy - (y - A[1]) * dx) / len < 40;
    });
    let line = fitLine(pts);
    for (let it = 0; it < 3; it++) {
      const res = pts.map((p) => Math.abs((p[0] - line.px) * line.nx + (p[1] - line.py) * line.ny));
      const med = [...res].sort((a, b) => a - b)[res.length >> 1];
      pts = pts.filter((_, k) => res[k] <= Math.max(1.5, med * 2.5));
      line = fitLine(pts);
    }
    return line;
  });
  const corners = [3, 0, 1, 2].map((prev, e) => intersect(lines[prev], lines[e]));
  // Un pixel et demi de débord : le bord antialiasé de la surface est couvert par le visuel
  const cx = corners.reduce((a, p) => a + p[0], 0) / 4;
  const cy = corners.reduce((a, p) => a + p[1], 0) / 4;
  const quad = corners.map(([x, y]) => {
    const d = Math.hypot(x - cx, y - cy);
    return [x + ((x - cx) / d) * 1.5, y + ((y - cy) / d) * 1.5];
  });

  // 2. Le visuel garde ses proportions : la surface a été demandée aux mêmes (16:9, A1…), et vue de biais sa largeur
  //    apparente ne dit pas sa vraie largeur. Un écran vu de face plus large que le visuel est traité par `region`.
  const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  const src = cfg.region
    ? sharp(await sharp(resolve(root, "public/projets", cfg.visual)).extract(cfg.region).png().toBuffer())
    : sharp(resolve(root, "public/projets", cfg.visual));
  const meta = await src.metadata();
  const ratio = meta.width / meta.height;
  // Assez de pixels pour la surface, sans plus
  const outW = Math.min(meta.width, Math.round(Math.max(dist(quad[0], quad[1]), dist(quad[3], quad[2])) * 1.5));
  const outH = Math.round(outW / ratio);
  const { data: vis } = await src
    .resize(outW, outH, { fit: "fill" })
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const toVisual = homography(quad, [[0, 0], [outW, 0], [outW, outH], [0, outH]]);
  const sample = (u, v, c) => {
    const x = clamp(u - 0.5, 0, outW - 1.001);
    const y = clamp(v - 0.5, 0, outH - 1.001);
    const xi = Math.floor(x), yi = Math.floor(y);
    const ax = x - xi, ay = y - yi;
    const p = (xx, yy) => vis[(yy * outW + xx) * 3 + c];
    return (p(xi, yi) * (1 - ax) + p(xi + 1, yi) * ax) * (1 - ay) + (p(xi, yi + 1) * (1 - ax) + p(xi + 1, yi + 1) * ax) * ay;
  };

  // 3. Ombrage de la surface vierge : la luminosité de la couleur de découpe, relative à son niveau franc (90e centile)
  const keyChannel = cfg.key === "green" ? (i) => scene[i * 3 + 1] : (i) => (scene[i * 3] + scene[i * 3 + 2]) / 2;
  const levels = [];
  for (let i = 0; i < W * H; i += 7) if (label[i] === id) levels.push(keyChannel(i));
  levels.sort((a, b) => a - b);
  const ref = levels[Math.floor(levels.length * 0.9)] || 255;
  const shadeAmount = cfg.kind === "screen" ? 0.35 : 1;

  // 4. Composition : le visuel là où était la couleur de découpe, la scène partout ailleurs
  const out = Buffer.from(scene);
  const glow = Buffer.alloc(W * H * 3);
  const pad = 4;
  for (let y = Math.max(0, y0 - pad); y <= Math.min(H - 1, y1 + pad); y++) {
    for (let x = Math.max(0, x0 - pad); x <= Math.min(W - 1, x1 + pad); x++) {
      const i = y * W + x;
      const a = alpha[i];
      if (a <= 0) continue;
      const [u, v] = toVisual(x + 0.5, y + 0.5);
      const r = scene[i * 3], g = scene[i * 3 + 1], b = scene[i * 3 + 2];
      // Bord : la couleur de découpe mêlée à la scène est retirée (despill) avant le mélange
      const sr = cfg.key === "magenta" ? Math.min(r, g) : r;
      const sg = cfg.key === "green" ? Math.min(g, Math.max(r, b)) : g;
      const sb = cfg.key === "magenta" ? Math.min(b, g) : b;
      if (u < -2 || v < -2 || u > outW + 2 || v > outH + 2) {
        // Juste hors de la surface (frange) : seulement la couleur de découpe retirée
        out[i * 3] = sr;
        out[i * 3 + 1] = sg;
        out[i * 3 + 2] = sb;
        continue;
      }
      const shade = 1 - shadeAmount * (1 - clamp(keyChannel(i) / ref, 0.25, 1.08));
      for (let c = 0; c < 3; c++) {
        const vc = clamp(sample(u, v, c) * shade, 0, 255);
        out[i * 3 + c] = Math.round([sr, sg, sb][c] * (1 - a) + vc * a);
        glow[i * 3 + c] = Math.round(vc * a);
      }
    }
  }

  let img = sharp(out, { raw: { width: W, height: H, channels: 3 } });
  if (cfg.kind === "screen") {
    // Halo : la lumière de l'écran diffusée dans l'air de la scène (flou large, en mode écran, discret)
    const halo = await sharp(glow, { raw: { width: W, height: H, channels: 3 } }).blur(42).linear(0.55, 0).png().toBuffer();
    img = sharp(await img.png().toBuffer()).composite([{ input: halo, blend: "screen" }]);
  }
  const file = resolve(root, "public/projets", cfg.dir, "mockup.webp");
  await sharp(await img.png().toBuffer()).resize({ width: 1200 }).webp({ quality: 84 }).toFile(file);
  console.log(`${slug} : public/projets/${cfg.dir}/mockup.webp (surface ${x1 - x0}×${y1 - y0}, coins ${quad.map((p) => p.map(Math.round).join(",")).join(" ")})`);
}

const wanted = process.argv.slice(2);
for (const slug of wanted.length ? wanted : Object.keys(PHOTOS)) {
  if (!PHOTOS[slug]) throw new Error(`Pas de photo pour « ${slug} »`);
  await render(slug, PHOTOS[slug]);
}
writeMockupVersions(root);

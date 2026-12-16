// L'essentiel — la nuit d'encre, hors du voyage. Un monde sans couleur : une trouée de lumière s'ouvre dans la brume,
// en couronnes de nuages de plus en plus claires vers le cœur. À droite, un arbre nu penché vers elle, dont les rameaux
// se défont en gouttes d'encre ; les gouttes montent en essaim et passent devant la lumière en silhouettes. À gauche,
// des herbes hautes et des fleurs d'encre penchées. Le texte de la page passe au centre, sur du verre : la lumière y
// devient une lueur.
import { blob, brush, canvas, rough, sample, smooth } from "../paint.mjs";

export const SEED = 23;

/** Écart signé entre deux angles, ramené dans ]-π, π] */
const turn = (to, from) => Math.atan2(Math.sin(to - from), Math.cos(to - from));

export default function scene({ portrait = false } = {}) {
  const c = canvas(SEED);
  const { rand } = c;
  const out = [];
  const add = (s) => out.push(s);
  const f1 = (n) => n.toFixed(1);
  const ink = "#050506";
  // Cœur de la lumière. Cadre large : décalé à droite, contre l'arbre, pour ne pas tomber derrière la gouttière centrale
  // de la page (entre deux colonnes de verre, il dessinait une ligne blanche). Téléphone : au centre, une seule colonne.
  const LX = portrait ? 820 : 1060;
  const LY = 312;

  // ── La nuit se referme dans les coins : la lumière n'en paraît que plus vive ──
  add(`<g fill="#030304" filter="url(#bloom)">${[
    [60, 40, 420, 260, 0.85],
    [1660, 0, 340, 210, 0.8],
    [-20, 560, 260, 300, 0.6],
    [1640, 540, 240, 300, 0.6],
  ]
    .map(([x, y, rx, ry, o], i) => `<path d="${blob(x, y, rx, ry, { seed: 90 + i, lumps: 11 })}" opacity="${o}"/>`)
    .join("")}</g>`);

  // ── La lumière : un halo large, des couronnes de nuages sombres au bord et claires au cœur, un cœur diffus ──
  add(`<ellipse cx="${LX}" cy="${LY}" rx="760" ry="470" fill="${c.radial([[0, "#ffffff", 0.2], [0.45, "#cfcfd3", 0.07], [1, "#cfcfd3", 0]])}"/>`);
  const billows = (count, dist, size, squash, seedBase) =>
    Array.from({ length: count }, (_, i) => {
      const a = (i / count) * Math.PI * 2 + rand() * 0.6;
      const d = dist[0] + rand() * (dist[1] - dist[0]);
      const s = size[0] + rand() * (size[1] - size[0]);
      return `<path d="${blob(LX + Math.cos(a) * d * 1.25, LY + Math.sin(a) * d * squash, s, s * 0.7, { seed: seedBase + i, lumps: 10, irregular: 0.34 })}"/>`;
    }).join("");
  add(`<g fill="#2a2a30" opacity="0.8" filter="url(#bloom)">${billows(13, [260, 360], [120, 190], 0.62, 100)}</g>`);
  add(`<g fill="#6c6c73" opacity="0.62" filter="url(#bloom)">${billows(11, [160, 250], [100, 150], 0.64, 130)}</g>`);
  add(`<g fill="#cfcfd2" opacity="0.8" filter="url(#bloom)">${billows(11, [70, 170], [84, 136], 0.66, 160)}</g>`);
  add(`<g fill="#eeeeec" opacity="0.88" filter="url(#bloom)">${billows(7, [10, 80], [70, 110], 0.7, 175)}</g>`);
  add(`<ellipse cx="${LX}" cy="${LY}" rx="250" ry="170" fill="${c.radial([[0, "#ffffff", 0.9], [0.3, "#f6f6f4", 0.78], [0.65, "#e2e2e2", 0.3], [1, "#e2e2e2", 0]])}"/>`);

  // Traînées de nuit qui passent devant la lumière : elles la découpent, comme une fumée
  add(`<g fill="#09090b" filter="url(#bloom)">${[
    [-130, 116, 300, 26, -7, 0.75],
    [180, -76, 230, 20, 6, 0.6],
    [-230, -68, 170, 16, -12, 0.55],
    [130, 140, 190, 18, 4, 0.5],
    [-20, -132, 120, 12, -3, 0.35],
  ]
    .map(([dx, dy, rx, ry, r, o]) => [LX + dx, LY + dy, rx, ry, r, o])
    .map(([x, y, rx, ry, r, o], i) => `<path d="${blob(x, y, rx, ry, { seed: 200 + i, lumps: 12, irregular: 0.35 })}" opacity="${o}" transform="rotate(${r} ${x} ${y})"/>`)
    .join("")}</g>`);

  // ── Collines lointaines, puis une bande de brume au ras du sol ──
  const hill = rough([[-40, 900], [-40, 716], [180, 688], [380, 712], [560, 682], [760, 704], [980, 686], [1180, 710], [1380, 680], [1640, 700], [1640, 900]], { seed: 31, wobble: 3, step: 60 });
  add(`<path d="${hill}" fill="#141417" filter="url(#solid)"/>`);
  add(`<path d="${hill}" fill="#1c1c20" filter="url(#wash-dark)"/>`);
  add(`<path d="${blob(800, 744, 960, 46, { seed: 33, lumps: 14 })}" fill="#2c2c32" opacity="0.6" filter="url(#bloom)"/>`);

  // ── Le sol : une crête d'encre opaque ──
  const ridge = [[-40, 772], [160, 752], [360, 770], [560, 792], [800, 806], [1040, 798], [1240, 778], [1420, 760], [1640, 770]];
  const ridgeY = (x) => {
    for (let i = 1; i < ridge.length; i++) {
      const [x0, y0] = ridge[i - 1];
      const [x1, y1] = ridge[i];
      if (x <= x1) return y0 + ((y1 - y0) * (x - x0)) / (x1 - x0);
    }
    return ridge[ridge.length - 1][1];
  };
  const ground = rough([...ridge, [1640, 940], [-40, 940]], { seed: 41, wobble: 3, step: 50 });
  add(`<path d="${ground}" fill="#08080a" filter="url(#solid)"/>`);
  add(`<path d="${ground}" fill="${c.linear([[0, "#141417"], [1, "#050506"]])}" filter="url(#wash-dark)"/>`);
  add(c.mottle(ground, [-40, 750, 1640, 940], ["#202025", "#010101"], { count: 4, seed: 42, opacity: 0.4, size: 0.3 }));
  // Lumière rasante sur la crête, seulement face à la trouée
  add(`<path d="${brush(ridge.slice(2, 7), { w: 1.8, seed: 43, peak: 0.5, start: 0.02, end: 0.02 })}" fill="#a9a9ae" opacity="0.18" filter="url(#ink)"/>`);

  // ── L'arbre nu, penché vers la lumière (au bord du cadre téléphone en portrait) ──
  const TX = portrait ? 1016 : 1404;
  const base = ridgeY(TX);
  const limbs = [];
  const tips = [];
  // Chaque branche se courbe un peu, puis se divise ; les rameaux sont tirés vers la lumière
  const grow = (x, y, ang, len, w, depth) => {
    const bend = (rand() - 0.5) * 0.6;
    const pts = [[x, y]];
    let a = ang;
    let px = x;
    let py = y;
    for (let s = 1; s <= 3; s++) {
      a += bend / 3 + (rand() - 0.5) * 0.18;
      px += (Math.cos(a) * len) / 3;
      py += (Math.sin(a) * len) / 3;
      pts.push([px, py]);
    }
    limbs.push({ pts, w, depth });
    if (depth === 0) {
      tips.push([px, py, a]);
      return;
    }
    const kids = depth >= 3 ? 3 : 2;
    for (let k = 0; k < kids; k++) {
      const t = kids === 3 ? [0.5, 0.72, 0.98][k] : [0.6, 0.98][k];
      const [fx, fy] = sample(pts, t);
      let na = a + (k - (kids - 1) / 2) * 0.62 + (rand() - 0.5) * 0.3;
      na += turn(Math.atan2(LY - fy, LX - fx), na) * 0.2;
      grow(fx, fy, na, len * (0.64 + rand() * 0.14), w * 0.6, depth - 1);
    }
  };
  grow(TX, base + 10, -Math.PI / 2 - 0.16, 250, 30, 4);
  // Écorce : une encre continue (une jonction cassée détacherait la branche), liserée d'un rien de lumière côté trouée
  const limbPath = ({ pts, w }, i, dx = 0, dy = 0) =>
    brush(
      pts.map(([x, y]) => [x + dx, y + dy]),
      { w, start: 1, end: w > 8 ? 0.55 : 0.12, peak: 0.04, seed: 500 + i, jitter: 0.04 },
    );
  add(`<g fill="#bfbfc4" opacity="0.22" filter="url(#ink-wet)">${limbs.map((l, i) => `<path d="${limbPath(l, i, -1.6, -1.2)}"/>`).join("")}</g>`);
  add(`<g fill="${ink}" filter="url(#ink-wet)">${limbs.map((l, i) => `<path d="${limbPath(l, i)}"/>`).join("")}</g>`);
  // Racines qui boivent le sol
  add(`<g fill="${ink}" filter="url(#ink-wet)">${[[-46, 16], [-22, 20], [30, 18], [56, 12]]
    .map(([dx, dy], i) => `<path d="${brush([[TX, base - 6], [TX + dx * 0.6, base + dy * 0.5], [TX + dx, base + dy]], { w: 10, start: 1, end: 0.1, peak: 0.05, seed: 70 + i })}"/>`)
    .join("")}</g>`);
  // Au bout de chaque rameau, l'encre se défait en points, dans le prolongement du geste
  add(`<g fill="${ink}" filter="url(#ink-wet)">${tips
    .filter(() => rand() < 0.55)
    .map(([x, y, a]) =>
      Array.from({ length: 1 + Math.floor(rand() * 2) }, (_, j) => {
        const d = 8 + j * 12 + rand() * 10;
        const aa = a + (rand() - 0.5) * 0.7;
        return `<circle cx="${f1(x + Math.cos(aa) * d)}" cy="${f1(y + Math.sin(aa) * d)}" r="${f1(1.4 + j * 1.2 + rand() * 1.2)}"/>`;
      }).join(""),
    )
    .join("")}</g>`);
  // Gouttes qui pendent sous les grosses branches
  add(`<g fill="${ink}" filter="url(#ink-wet)">${limbs
    .filter((l) => l.depth === 2 || l.depth === 3)
    .slice(0, 6)
    .map(({ pts }, i) => {
      const [x, y] = sample(pts, 0.55);
      const h = 10 + rand() * 16;
      return `<path d="${smooth([[x - 2, y], [x + 2, y], [x + 3.4, y + h * 0.8], [x, y + h], [x - 3.4, y + h * 0.8]])}"/><circle cx="${f1(x)}" cy="${f1(y + h + 9 + i * 2)}" r="2.6"/>`;
    })
    .join("")}</g>`);

  // ── L'essaim : des gouttes qui montent des rameaux vers la trouée, plus petites en s'éloignant ──
  const orbs = [];
  const far = [...tips].sort((a, b) => a[0] - b[0]).filter((_, i) => i % 4 === 1).slice(0, 5);
  far.forEach(([x0, y0]) => {
    const tx = LX - (portrait ? 320 : 560) + rand() * (portrait ? 600 : 620);
    const ty = LY - 240 + rand() * 300;
    const bend = (rand() - 0.5) * 220;
    const len = Math.hypot(tx - x0, ty - y0) || 1;
    const nx = -(ty - y0) / len;
    const ny = (tx - x0) / len;
    const n = 7 + Math.floor(rand() * 5);
    // Positions tirées au hasard le long du chemin, écartées de part et d'autre : l'essaim s'élargit en montant
    const ts = Array.from({ length: n }, () => 0.08 + rand() * 0.86).sort((a, b) => a - b);
    ts.forEach((t) => {
      const spread = (rand() - 0.5) * (16 + t * 110);
      const x = x0 + (tx - x0) * t + Math.sin(Math.PI * t) * bend * 0.6 + nx * spread;
      const y = y0 + (ty - y0) * t - Math.sin(Math.PI * t) * bend * 0.3 + ny * spread;
      // Surtout des petites, parfois une grosse
      const big = rand() < 0.14;
      orbs.push({ x, y, r: big ? 12 + rand() * 9 : 2.4 + Math.pow(rand(), 1.6) * 9 });
    });
  });
  // Quelques grosses gouttes isolées, dont certaines floues (plus près de nous)
  [
    [604, 210, 22],
    [1060, 150, 28, true],
    [470, 396, 14],
    [292, 170, 20],
    [150, 470, 12],
    [1180, 430, 17],
    [722, 112, 10],
    [880, 560, 9],
    [236, 590, 15],
    [646, 470, 24, true],
    [1544, 260, 16],
    [1330, 116, 11],
    [90, 262, 9],
    [420, 520, 7],
  ].forEach(([x, y, r, soft]) => orbs.push({ x, y, r, soft }));
  // Le cadre téléphone ne voit que le centre : quelques gouttes de plus de ce côté
  if (portrait) [[584, 520, 13], [646, 640, 8], [560, 168, 15]].forEach(([x, y, r, soft]) => orbs.push({ x, y, r, soft }));

  add(
    orbs
      .map(({ x, y, r, soft }, i) => {
        const body = blob(x, y, r, r * 0.96, { seed: 300 + i, lumps: 7, irregular: 0.07 });
        if (soft) return `<path d="${body}" fill="#0b0b0d" opacity="0.9" filter="url(#glow-sm)"/>`;
        // Loin de la trouée, une goutte se perdrait dans la nuit : un liseré du côté de la lumière la dessine
        const dx = LX - x;
        const dy = LY - y;
        const d = Math.hypot(dx, dy) || 1;
        const lit = Math.min(0.3, Math.max(0, (d - 260) / 560));
        const k = r * 0.11;
        const rim = lit
          ? `<path d="${blob(x + (dx / d) * k, y + (dy / d) * k, r, r * 0.96, { seed: 300 + i, lumps: 7, irregular: 0.07 })}" fill="#d6d6da" opacity="${lit.toFixed(2)}"/>`
          : "";
        return `<g filter="url(#ink-wet)">${rim}<path d="${body}" fill="${ink}"/></g>`;
      })
      .join(""),
  );
  // Gouttelettes qui suivent les plus grosses, comme une traînée (du côté de l'arbre)
  add(`<g fill="${ink}" filter="url(#ink-wet)">${orbs
    .filter((o) => o.r > 11 && !o.soft)
    .map(({ x, y, r }) => {
      const len = Math.hypot(TX - x, base - 300 - y) || 1;
      const ux = (TX - x) / len;
      const uy = (base - 300 - y) / len;
      return `<circle cx="${f1(x + ux * r * 1.7)}" cy="${f1(y + uy * r * 1.7)}" r="${f1(r * 0.28)}"/><circle cx="${f1(x + ux * r * 2.4)}" cy="${f1(y + uy * r * 2.4)}" r="${f1(r * 0.14)}"/>`;
    })
    .join("")}</g>`);

  // ── Herbes hautes et fleurs d'encre penchées, à gauche (et au centre bas en portrait) ──
  const blades = [];
  const meadow = (x0, x1, count, hMin, hMax, seed) => {
    for (let i = 0; i < count; i++) {
      const x = x0 + rand() * (x1 - x0);
      const y = ridgeY(x) + 6;
      const h = hMin + rand() * (hMax - hMin);
      const lean = (rand() - 0.35) * h * 0.4;
      blades.push(brush([[x, y], [x + lean * 0.3, y - h * 0.5], [x + lean, y - h]], { w: 2.6 + rand() * 1.8, start: 1, end: 0.04, peak: 0.08, seed: seed + i }));
    }
  };
  meadow(-30, 440, 80, 30, 160, 400);
  meadow(440, 1240, 46, 12, 56, 500);
  meadow(TX - 140, TX + 160, 26, 20, 96, 600);
  if (portrait) meadow(520, 780, 34, 30, 140, 700);
  add(`<g fill="${ink}" filter="url(#ink-wet)">${blades.map((d) => `<path d="${d}"/>`).join("")}</g>`);

  const flowers = [
    [92, 262, 1, 1.15],
    [166, 318, -1, 1],
    [232, 214, 1, 0.9],
    [316, 286, 1, 1.05],
    [384, 180, -1, 0.8],
    ...(portrait ? [[590, 250, 1, 1], [676, 196, -1, 0.85]] : []),
  ];
  add(`<g fill="${ink}" filter="url(#ink-wet)">${flowers
    .map(([x, h, side, s], i) => {
      const y = ridgeY(x) + 6;
      // Tige qui monte puis se penche : la fleur pend au bout, tournée vers le sol
      const stem = [[x, y], [x + side * 8, y - h * 0.55], [x + side * 30, y - h * 0.94], [x + side * 52, y - h * 0.86]];
      const [hx, hy] = stem[stem.length - 1];
      // Clochette : un bouton qui s'évase en trois pétales pointus
      const bell = smooth([
        [hx - 4 * s, hy - 2],
        [hx + 4 * s, hy - 2],
        [hx + 12 * s, hy + 14 * s],
        [hx + 15 * s, hy + 27 * s],
        [hx + 5 * s, hy + 21 * s],
        [hx, hy + 30 * s],
        [hx - 5 * s, hy + 21 * s],
        [hx - 15 * s, hy + 27 * s],
        [hx - 12 * s, hy + 14 * s],
      ]);
      const drop = `<circle cx="${f1(hx + 1)}" cy="${f1(hy + 30 * s + 12 + rand() * 18)}" r="${f1(2.2 + rand() * 1.4)}"/>`;
      return `<path d="${brush(stem, { w: 4.4, start: 1, end: 0.6, peak: 0.1, seed: 810 + i })}"/><path d="${bell}"/>${drop}`;
    })
    .join("")}</g>`);

  // ── Poussière de lumière autour de la trouée ──
  const motes = [];
  while (motes.length < 40) {
    const a = rand() * Math.PI * 2;
    const d = 90 + Math.pow(rand(), 0.8) * 540;
    motes.push([LX + Math.cos(a) * d * 1.2, LY + Math.sin(a) * d * 0.7, 0.7 + rand() * rand() * 2.2]);
  }
  add(`<g fill="#f4f4f1">${motes.map(([x, y, r]) => `<circle cx="${f1(x)}" cy="${f1(y)}" r="${r.toFixed(2)}" opacity="${(0.35 + r / 5).toFixed(2)}"/>`).join("")}</g>`);
  add(`<g fill="#f4f4f1" filter="url(#glow-sm)" opacity="0.6">${motes
    .filter(([, , r]) => r > 1.7)
    .map(([x, y, r]) => `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r * 2.4)}"/>`)
    .join("")}</g>`);

  return { body: out.join("\n"), defs: c.defs.join("") };
}

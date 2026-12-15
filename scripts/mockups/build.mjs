// Mises en scène (mockups) des projets, pour les cartes de la galerie : public/projets/{dossier}/mockup.webp
// Chaque projet a sa propre scène, dans son univers : la nuit et les lasers de Vibes, les roses et la pluie des Pluies
// de Juillet, le métal holographique de Holograph', l'or et les braises d'Elyndor, les triangles de Slift, l'ombre
// des bambous, le soleil de Marseille pour Delta, le plan technique de l'affiche IA, et pour les deux applications,
// leurs écrans réels mis en scène (plan d'usine nocturne pour Lokali, signature manuscrite pour MeetSign).
// Ce qui reste commun, pour que la galerie tienne ensemble : le même cadre (1600 × 1280), la même caméra
// (perspective et inclinaison des objets), la même qualité d'ombre douce et le grain du site.
// Le sujet reste centré et bas : la fenêtre des cartes est une arche (le haut est rogné en plein cintre).
// Usage : node scripts/mockups/build.mjs [slugs…]   (chemin de Chrome : variable CHROME, sinon les emplacements habituels)
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import sharp from "sharp";

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, "../..");
const url = (p) => pathToFileURL(resolve(root, p)).href;
const pub = (p) => url(`public/projets/${p}`);
const work = mkdtempSync(join(tmpdir(), "mockups-"));

const chrome = [
  process.env.CHROME,
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/usr/bin/google-chrome",
  "/usr/bin/chromium",
]
  .filter(Boolean)
  .find((p) => existsSync(p));
if (!chrome) throw new Error("Chrome introuvable : indiquez son chemin dans la variable CHROME.");

const W = 1600;
const H = 1280;

/** Pseudo-hasard déterministe (braises, étoiles…) : la même scène se rend à l'identique */
const rng = (seed) => () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;

// ─── Objets communs ──────────────────────────────────────────────────────────────────────────────────
// `at` : position et taille { x, y, w, h } ; `tilt` : inclinaison (la caméra commune, ajustable par objet)
const CAM = "perspective(2600px) rotateX(8deg) rotateY(-16deg) rotateZ(1deg)";
const place = ({ x, y, w, h }, t = CAM, z = 1) => `left:${x}px;top:${y}px;width:${w}px;height:${h}px;transform:${t};z-index:${z}`;
const img = (src, pos = "50% 0%", fit = "cover") => `<img src="${src}" style="width:100%;height:100%;object-fit:${fit};object-position:${pos};display:block">`;

const browser = (at, inner, { tilt = CAM, dark = false, z = 1 } = {}) =>
  `<div class="obj browser ${dark ? "dark" : ""}" style="${place(at, tilt, z)}"><div class="bar"><i></i><i></i><i></i><span></span></div><div class="view">${inner}</div></div>`;
const phone = (at, inner, { tilt = CAM, z = 2 } = {}) => `<div class="obj phone" style="${place(at, tilt, z)}"><div class="view">${inner}</div></div>`;
const paper = (at, inner, { tilt = CAM, z = 1, cls = "" } = {}) => `<div class="obj paper ${cls}" style="${place(at, tilt, z)}">${inner}</div>`;

const BASE_CSS = `
  @font-face { font-family: "Josefin Sans"; src: url("${url("node_modules/@fontsource-variable/josefin-sans/files/josefin-sans-latin-wght-normal.woff2")}"); font-weight: 100 700; }
  @font-face { font-family: "Quicksand"; src: url("${url("node_modules/@fontsource-variable/quicksand/files/quicksand-latin-wght-normal.woff2")}"); font-weight: 300 700; }
  @font-face { font-family: "Quicksand"; src: url("${url("node_modules/@fontsource-variable/quicksand/files/quicksand-latin-ext-wght-normal.woff2")}"); font-weight: 300 700; unicode-range: U+0100-024F, U+2000-206F; }
  * { margin: 0; box-sizing: border-box; }
  html, body { width: ${W}px; height: ${H}px; overflow: hidden; }
  body { position: relative; font-family: "Quicksand", sans-serif; }
  .abs { position: absolute; }
  .obj { position: absolute; overflow: hidden; transform-origin: 50% 50%;
    box-shadow: 0 2px 0 rgba(255,255,255,.25) inset, 0 70px 90px -40px rgba(10,8,6,.6), 0 24px 34px -14px rgba(10,8,6,.4); }
  .browser { border-radius: 16px; background: #f7f6f4; }
  .browser .bar { height: 36px; display: flex; align-items: center; gap: 8px; padding: 0 16px; background: #efedea; }
  .browser .bar i { width: 11px; height: 11px; border-radius: 50%; background: #d6d1cb; }
  .browser .bar span { margin-left: 18px; height: 18px; width: 36%; border-radius: 9px; background: #e2ded9; }
  .browser.dark { background: #121217; } .browser.dark .bar { background: #1b1b22; } .browser.dark .bar i { background: #34343f; } .browser.dark .bar span { background: #26262f; }
  .browser .view { position: absolute; inset: 36px 0 0; overflow: hidden; }
  /* Rayons emboîtés : coque 44 px, marge 11 px, écran 33 px */
  .phone { border-radius: 44px; background: #111; padding: 11px; }
  .phone .view { width: 100%; height: 100%; border-radius: 33px; overflow: hidden; position: relative; }
  .paper { border-radius: 3px; background: #fff; }
  .grain { position: absolute; inset: 0; opacity: .45; mix-blend-mode: multiply; pointer-events: none; z-index: 50;
    background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='g'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 0.3 0 0 0 0 0.28 0 0 0 0 0.26 0 0 0 0.35 -0.12'/%3E%3C/filter%3E%3Crect width='180' height='180' filter='url(%23g)'/%3E%3C/svg%3E"); }
  .josefin { font-family: "Josefin Sans", sans-serif; }
`;

// ─── Scènes ──────────────────────────────────────────────────────────────────────────────────────────
const SCENES = {
  /** Vibes : la nuit d'un concert, deux lasers qui se croisent, la brume ; le site, l'appli, un billet */
  vibes: () => ({
    dir: "vibes",
    css: `body { background: radial-gradient(55% 45% at 52% 48%, rgba(115,90,162,.5), transparent 70%), radial-gradient(35% 35% at 85% 12%, rgba(70,90,230,.35), transparent 70%), linear-gradient(#06060a, #120d1c); }
      .laser { position: absolute; width: 5px; height: 2200px; top: -400px; background: linear-gradient(transparent, rgba(170,140,255,.95) 45%, rgba(120,150,255,.9) 55%, transparent); filter: blur(1.5px); box-shadow: 0 0 30px 8px rgba(140,110,255,.5); }
      .beam { position: absolute; width: 360px; height: 2200px; top: -400px; background: linear-gradient(90deg, transparent, rgba(150,120,255,.12), transparent); filter: blur(10px); }
      .ticket { background: linear-gradient(135deg, #17151f, #0e0d13); color: #ece8ff; border-radius: 18px; padding: 26px 32px; display: flex; gap: 28px; align-items: center;
        -webkit-mask: radial-gradient(circle 16px at 70% 0, transparent 98%, #000) top/100% 51% no-repeat, radial-gradient(circle 16px at 70% 100%, transparent 98%, #000) bottom/100% 51% no-repeat;
        box-shadow: 0 0 0 1px rgba(160,130,255,.35) inset, 0 40px 60px -20px #000; }
      .bars { width: 90px; height: 86px; background: repeating-linear-gradient(90deg, #ece8ff 0 3px, transparent 3px 6px, #ece8ff 6px 7px, transparent 7px 11px); opacity: .8; }`,
    html: `<div class="beam" style="left:520px;rotate:24deg"></div><div class="beam" style="left:980px;rotate:-26deg"></div>
      <div class="laser" style="left:640px;rotate:24deg"></div><div class="laser" style="left:900px;rotate:-26deg"></div>
      <div class="abs" style="inset:0;background:url('${pub("vibes/motif.webp")}') center/700px;opacity:.22;mix-blend-mode:screen"></div>
      ${browser({ x: 190, y: 330, w: 920, h: 575 }, img(pub("vibes/ecrans/01.webp")), { dark: true })}
      ${phone({ x: 1040, y: 470, w: 250, h: 540 }, img(pub("vibes/ecrans/03.webp"), "22% 0%"))}
      <div class="abs subj ticket" style="${place({ x: 170, y: 905, w: 470, h: 150 }, "perspective(2600px) rotateX(8deg) rotateY(-16deg) rotateZ(-7deg)", 3)}">
        <div><img src="${pub("vibes/logo.svg")}" style="height:30px"><p class="josefin" style="margin-top:14px;letter-spacing:.3em;font-size:14px;opacity:.75">ADMIT ONE · LIVE 2026</p></div>
        <div class="bars" style="margin-left:auto"></div>
      </div>`,
  }),

  /** Pluies de Juillet : le vert du festival, des roses comme des autocollants, une pluie fine ; le site, l'appli, un bracelet */
  "pluies-de-juillet": () => ({
    dir: "pluies-de-juillet",
    css: `body { background: radial-gradient(50% 45% at 55% 50%, rgba(249,208,222,.42), transparent 72%), linear-gradient(160deg, #3d5d4c, #23392d); }
      .rain { position: absolute; inset: 0; background: repeating-linear-gradient(104deg, transparent 0 34px, rgba(255,255,255,.16) 34px 35px); -webkit-mask: linear-gradient(#000, transparent 85%); }
      .rose { position: absolute; filter: drop-shadow(0 18px 18px rgba(0,0,0,.35)); }
      .band { background: #f9d0de; color: #24533d; border-radius: 10px; display: flex; align-items: center; gap: 18px; padding: 0 28px; font-weight: 700; letter-spacing: .18em; font-size: 17px; }
      .band b { width: 46px; height: 46px; border-radius: 8px; background: #24533d; margin-left: auto; }`,
    html: `<div class="rain"></div>
            ${browser({ x: 230, y: 350, w: 920, h: 575 }, img(pub("pluies-de-juillet/ecrans/07.webp")))}
      <img class="rose subj" src="${pub("pluies-de-juillet/rose.webp")}" style="left:340px;top:290px;width:150px;rotate:-14deg;z-index:4">
      ${phone({ x: 1190, y: 470, w: 240, h: 520 }, img(pub("pluies-de-juillet/ecrans/12.webp"), "2% 30%"))}
      <div class="abs subj band josefin" style="${place({ x: 170, y: 990, w: 700, h: 64 }, "perspective(2600px) rotateX(8deg) rotateY(-16deg) rotateZ(-5deg)", 3)}">LES PLUIES DE JUILLET · 17 · 18 · 19 JUILLET<b></b></div>
      <img class="rose subj" src="${pub("pluies-de-juillet/rose.webp")}" style="left:1240px;top:930px;width:250px;rotate:18deg;z-index:4">`,
  }),

  /** Holograph' : le noir, des reflets holographiques, des étoiles ; le site posé de travers (anti-design), une étiquette irisée */
  holograph: () => {
    const r = rng(7);
    const stars = Array.from({ length: 9 }, () => ({ x: 80 + r() * 1440, y: 60 + r() * 1100, s: 18 + r() * 46 }));
    return {
      dir: "holograph",
      css: `body { background: #0b0b0d; }
        .holo { position: absolute; border-radius: 50%; filter: blur(70px); opacity: .55; background: conic-gradient(from 200deg, #ff9de2, #a3f0ff, #c2a8ff, #fff3b0, #ff9de2); }
        .star { position: absolute; background: #f2c3aa; clip-path: polygon(50% 0, 60% 40%, 100% 50%, 60% 60%, 50% 100%, 40% 60%, 0 50%, 40% 40%); filter: drop-shadow(0 0 10px #ffa9ff); }
        .tag { border-radius: 26px; padding: 70px 30px 30px; display: grid; place-items: center;
          background: linear-gradient(135deg, #ffb3ec, #b5f3ff 30%, #d6c2ff 55%, #fff1b8 80%, #ffb3ec); }
        .tag::before { content: ""; position: absolute; top: 26px; left: 50%; translate: -50% 0; width: 22px; height: 22px; border-radius: 50%; background: #0b0b0d; }
        .tag .plate { width: 100%; height: 100%; border-radius: 12px; background: #111; display: grid; place-items: center; padding: 20px; }`,
      html: `<div class="holo" style="left:260px;top:180px;width:820px;height:640px"></div><div class="holo" style="left:980px;top:620px;width:520px;height:460px;opacity:.4"></div>
        ${stars.map((s) => `<span class="star" style="left:${s.x}px;top:${s.y}px;width:${s.s}px;height:${s.s}px"></span>`).join("")}
        ${browser({ x: 180, y: 300, w: 950, h: 594 }, img(pub("holograph/maquette.webp")), { dark: true, tilt: "perspective(2600px) rotateX(8deg) rotateY(-16deg) rotateZ(-5deg)" })}
        <div class="abs subj" style="left:1258px;top:420px;width:2px;height:240px;background:linear-gradient(#fff0,#e8d6ff);z-index:3;rotate:9deg"></div>
        <div class="obj tag" style="${place({ x: 1090, y: 600, w: 300, h: 430 }, "perspective(2600px) rotateX(8deg) rotateY(-16deg) rotateZ(9deg)", 3)}"><div class="plate">${img(pub("holograph/logo.webp"), "50% 50%", "contain")}</div></div>`,
    };
  },

  /** Elyndor : la nuit d'un jeu de rôle, l'or, des braises ; l'écran titre dans un cadre doré, l'inventaire, la légende des raretés */
  "chronicles-of-elyndor": () => {
    const r = rng(11);
    const embers = Array.from({ length: 26 }, () => ({ x: r() * 1600, y: 200 + r() * 1080, s: 3 + r() * 6, o: 0.4 + r() * 0.6 }));
    return {
      dir: "elyndor",
      css: `body { background: radial-gradient(55% 50% at 50% 55%, #2c2416, transparent 75%), radial-gradient(90% 80% at 50% 50%, #15141a, #08080b); }
        .ember { position: absolute; border-radius: 50%; background: #ffb347; box-shadow: 0 0 14px 4px rgba(255,150,60,.55); }
        .ornate { position: absolute; inset: 70px 70px 56px; border: 1px solid rgba(217,164,65,.35); border-radius: 730px 730px 0 0; }
        .ornate::after { content: ""; position: absolute; inset: 10px; border: 1px solid rgba(217,164,65,.18); border-radius: 720px 720px 0 0; }
        .gem { position: absolute; width: 14px; height: 14px; rotate: 45deg; background: #d9a441; box-shadow: 0 0 16px #d9a441; }
        /* Cadre doré : 12 px de dorure, l'image à 2 px (rayons emboîtés : 14 − 12) */
        .gilt { border-radius: 14px; padding: 12px; background: linear-gradient(135deg, #7a5a22, #f3d27e 30%, #a37a2e 55%, #f0cf7a 80%, #6e5020); }
        .gilt img { border-radius: 2px; }
        .tablet { border-radius: 26px; background: #0d0d10; padding: 14px; box-shadow: 0 0 0 1px rgba(217,164,65,.35) inset, 0 60px 80px -30px #000; }
        .tablet img { border-radius: 12px; }`,
      html: `<div class="ornate"></div>${[[800, 70], [70, 1224], [1530, 1224]].map(([x, y]) => `<span class="gem" style="left:${x - 7}px;top:${y - 7}px"></span>`).join("")}
        ${embers.map((e) => `<span class="ember" style="left:${e.x.toFixed(0)}px;top:${e.y.toFixed(0)}px;width:${e.s.toFixed(1)}px;height:${e.s.toFixed(1)}px;opacity:${e.o.toFixed(2)}"></span>`).join("")}
        <div class="obj gilt" style="${place({ x: 210, y: 330, w: 940, h: 553 })}">${img(pub("elyndor/slides/01.webp"), "50% 50%")}</div>
        <div class="obj tablet" style="${place({ x: 960, y: 700, w: 520, h: 352 }, CAM, 2)}">${img(pub("elyndor/maquette.webp"), "50% 50%")}</div>
        <div class="obj" style="${place({ x: 150, y: 900, w: 340, h: 212 }, "perspective(2600px) rotateX(8deg) rotateY(-16deg) rotateZ(-6deg)", 3)};border-radius:10px;box-shadow:0 0 0 1px rgba(217,164,65,.45) inset,0 40px 60px -20px #000">${img(pub("elyndor/raretes.webp"), "50% 50%")}</div>`,
    };
  },

  /** Slift : le rouge de la salle, les triangles blancs de la marque ; la charte, l'affiche du mur d'escalade, la carte de membre */
  slift: () => ({
    dir: "slift",
    css: `body { background: linear-gradient(160deg, #cf4c4a, #a8302f); }
      .tri { position: absolute; background: #f4f1ee; }
      .card { border-radius: 22px; background: #161616; padding: 30px 34px; display: flex; flex-direction: column; justify-content: space-between; color: #f4f1ee; }
      .card .stripe { position: absolute; left: 0; right: 0; bottom: 56px; height: 8px; background: #c14443; }`,
    html: `<div class="tri" style="left:250px;top:290px;width:300px;height:245px;clip-path:polygon(0 0,100% 0,0 100%)"></div>
      <div class="tri" style="left:1090px;top:265px;width:250px;height:210px;clip-path:polygon(100% 0,100% 100%,0 40%);opacity:.92"></div>
      <div class="tri" style="left:1060px;top:1000px;width:620px;height:320px;clip-path:polygon(30% 0,100% 100%,0 100%);background:#1a1a1a;opacity:.85"></div>
      <div class="tri" style="left:-40px;top:980px;width:420px;height:340px;clip-path:polygon(0 20%,100% 100%,0 100%);opacity:.9"></div>
      ${paper({ x: 150, y: 380, w: 400, h: 540 }, img(pub("slift/photo.webp"), "60% 50%"), { tilt: "perspective(2600px) rotateX(8deg) rotateY(-16deg) rotateZ(-4deg)", cls: "poster" })}
      ${paper({ x: 480, y: 330, w: 820, h: 461 }, img(pub("slift/charte/p01.webp"), "50% 50%"), { z: 2 })}
      <div class="obj card" style="${place({ x: 1030, y: 800, w: 400, h: 250 }, "perspective(2600px) rotateX(8deg) rotateY(-16deg) rotateZ(6deg)", 3)}">
        <img src="${pub("slift/logo-blanc.webp")}" style="height:70px;width:auto;align-self:flex-start">
        <span class="stripe"></span>
        <p class="josefin" style="font-size:15px;letter-spacing:.3em">MEMBRE · SAISON 2026</p>
      </div>`,
  }),

  /** Bambou : la lumière à travers les bambous (ombres portées) ; le livret ouvert, sa couverture, l'étiquette de la plante */
  bambou: () => {
    const r = rng(5);
    const leaves = Array.from({ length: 14 }, () => ({ x: r() * 1700 - 50, y: r() * 700 - 120, w: 160 + r() * 160, rot: -60 + r() * 50 }));
    return {
      dir: "bambou",
      css: `body { background: radial-gradient(70% 60% at 60% 55%, #f6f6ef, #dfe5d6); }
        .stalk { position: absolute; top: -100px; width: 34px; height: 1600px; background: rgba(17,45,35,.13); filter: blur(10px); rotate: 14deg; }
        .leaf { position: absolute; height: 34px; border-radius: 50%; background: rgba(17,45,35,.12); filter: blur(9px); }
        .fold { position: absolute; inset: 0; background: linear-gradient(90deg, transparent 47%, rgba(0,0,0,.18) 50%, transparent 53%); pointer-events: none; }
        .badge { border-radius: 50%; background: #112d23; display: grid; place-items: center; }`,
      html: `${[180, 460, 980, 1340].map((x) => `<div class="stalk" style="left:${x}px"></div>`).join("")}
        ${leaves.map((l) => `<div class="leaf" style="left:${l.x.toFixed(0)}px;top:${l.y.toFixed(0)}px;width:${l.w.toFixed(0)}px;rotate:${l.rot.toFixed(0)}deg"></div>`).join("")}
        <div class="obj paper" style="${place({ x: 220, y: 420, w: 980, h: 695 }, "perspective(2200px) rotateX(30deg) rotateY(-8deg) rotateZ(-5deg)")}">${img(pub("bambou/livret/02.webp"), "50% 50%")}<span class="fold"></span></div>
        ${paper({ x: 1040, y: 470, w: 360, h: 511 }, img(pub("bambou/livret/01.webp"), "50% 50%"), { tilt: "perspective(2600px) rotateX(8deg) rotateY(-16deg) rotateZ(7deg)", z: 2 })}
        <div class="obj badge" style="${place({ x: 160, y: 250, w: 200, h: 200 }, "rotateZ(-8deg)", 3)}"><img src="${pub("bambou/logo.svg")}" style="width:72%"></div>`,
    };
  },

  /** Delta : le soleil de Marseille, la mer ; l'affiche éco-conçue, le flyer sur papier ensemencé */
  delta: () => ({
    dir: "delta",
    css: `body { background: linear-gradient(#f6efe6 0%, #f9dccb 52%, #f3997b 100%); }
      .sun { position: absolute; border-radius: 50%; background: radial-gradient(circle, #f7b79c, #f3997b 70%); opacity: .85; }
      .sea { position: absolute; left: -100px; right: -100px; height: 46px; border-radius: 50%; border-top: 5px solid rgba(255,255,255,.55); }
      .bird { position: absolute; width: 30px; height: 12px; border-top: 3px solid #e9826a; border-radius: 50% 50% 0 0; }
      .frame { border-radius: 8px; background: #2b2420; padding: 10px; }
      .frame img { border-radius: 0; }
      .seed { border-radius: 6px; background: #fbf4ea radial-gradient(circle, rgba(120,90,60,.35) 1.5px, transparent 2px) 0 0/22px 22px; padding: 34px; display: flex; flex-direction: column; justify-content: space-between; }`,
    html: `<div class="sun" style="left:760px;top:170px;width:420px;height:420px"></div>
      ${[[1000, 140], [1060, 190], [1120, 150], [380, 230]].map(([x, y]) => `<span class="bird" style="left:${x}px;top:${y}px"></span>`).join("")}
      ${[1050, 1110, 1170].map((y) => `<div class="sea" style="top:${y}px"></div>`).join("")}
      <div class="obj frame" style="${place({ x: 360, y: 270, w: 460, h: 760 })}"><img src="${pathToFileURL(join(work, "delta-affiche.png")).href}" style="width:100%;height:100%;object-fit:cover;display:block"></div>
      <div class="obj seed" style="${place({ x: 880, y: 640, w: 420, h: 330 }, "perspective(2600px) rotateX(8deg) rotateY(-16deg) rotateZ(7deg)", 2)}">
        <img src="${pub("delta/logo.svg")}" style="height:120px;width:auto;align-self:flex-start">
        <p class="josefin" style="color:#e9826a;font-weight:700;letter-spacing:.16em;font-size:16px">LINE UP 2025 · PLAGES DU PRADO</p>
        <p style="color:#a0705a;font-size:14px">Papier ensemencé · imprimé à Marseille</p>
      </div>`,
    prepare: () =>
      sharp(resolve(root, "public/projets/delta/slides/05.webp"))
        .extract({ left: 196, top: 214, width: 262, height: 436 })
        .resize({ width: 920 })
        .toFile(join(work, "delta-affiche.png")),
  }),

  /** Affiche IA : un plan technique (grille, pistes de circuit), l'affiche pincée, les chiffres clés */
  "ia-robotique-industrielle": () => ({
    dir: "affiche-ia",
    css: `body { background:
        linear-gradient(rgba(255,255,255,.09) 1px, transparent 1px) 0 0/160px 160px,
        linear-gradient(90deg, rgba(255,255,255,.09) 1px, transparent 1px) 0 0/160px 160px,
        linear-gradient(rgba(255,255,255,.04) 1px, transparent 1px) 0 0/32px 32px,
        linear-gradient(90deg, rgba(255,255,255,.04) 1px, transparent 1px) 0 0/32px 32px,
        radial-gradient(60% 55% at 50% 50%, #1f6fa8, #0c2742); }
      .clip { position: absolute; width: 70px; height: 26px; background: #1b1b1f; border-radius: 6px; box-shadow: 0 6px 10px rgba(0,0,0,.4); z-index: 3; }
      .hud { position: absolute; width: 60px; height: 60px; border: 3px solid #7fd0ff; opacity: .7; }`,
    html: `<svg class="abs" style="inset:0" viewBox="0 0 1600 1280" fill="none" stroke="#7fd0ff" stroke-width="3" opacity=".35">
        <path d="M0 220H300L360 280V520"/><path d="M1600 300H1300L1240 360V600H1180"/><path d="M80 1280V1000H260L300 960"/><path d="M1600 1060H1380L1330 1010V900"/>
        <circle cx="360" cy="520" r="9" fill="#7fd0ff"/><circle cx="1180" cy="600" r="9" fill="#7fd0ff"/><circle cx="300" cy="960" r="9" fill="#7fd0ff"/><circle cx="1330" cy="900" r="9" fill="#7fd0ff"/></svg>
      <span class="hud subj" style="left:330px;top:240px;border-right:0;border-bottom:0"></span><span class="hud subj" style="left:910px;top:240px;border-left:0;border-bottom:0"></span>
      <span class="hud subj" style="left:330px;top:1010px;border-right:0;border-top:0"></span><span class="hud subj" style="left:910px;top:1010px;border-left:0;border-top:0"></span>
      ${paper({ x: 380, y: 280, w: 560, h: 792 }, img(pub("affiche-ia/details/01.webp")), { tilt: "rotateZ(-1.5deg)" })}
      <span class="clip subj" style="left:470px;top:262px;rotate:-1.5deg"></span><span class="clip subj" style="left:790px;top:256px;rotate:-1.5deg"></span>
      <div class="obj" style="${place({ x: 900, y: 640, w: 460, h: 391 }, "perspective(2600px) rotateX(8deg) rotateY(-16deg) rotateZ(5deg)", 2)};border-radius:20px;background:#fff;padding:14px">${img(pub("affiche-ia/chiffres.webp"), "50% 50%", "contain")}</div>`,
  }),

  /** Lokali : un plan de site nocturne (lignes de niveau, grille), des repères aux couleurs des statuts ; l'explorateur,
   *  le placement d'un point sur une tablette, le logo au premier plan */
  lokali: () => {
    const pins = [["#3fb37f", 330, 330], ["#f0a33c", 1200, 260], ["#e0544b", 1380, 520], ["#4c9be8", 190, 660], ["#3fb37f", 1360, 1060]];
    return {
      dir: "lokali",
      css: `body { background:
          repeating-radial-gradient(circle at 30% 60%, transparent 0 46px, rgba(127,182,214,.10) 46px 48px),
          linear-gradient(rgba(127,182,214,.07) 1px, transparent 1px) 0 0/40px 40px,
          linear-gradient(90deg, rgba(127,182,214,.07) 1px, transparent 1px) 0 0/40px 40px,
          radial-gradient(60% 55% at 50% 50%, #2a5272, #0b1a27); }
        .pin { position: absolute; width: 46px; height: 46px; border-radius: 50% 50% 50% 0; rotate: -45deg; box-shadow: 0 10px 18px rgba(0,0,0,.45); }
        .pin::after { content: ""; position: absolute; inset: 14px; border-radius: 50%; background: #fff; }
        .tablet { border-radius: 30px; background: #0d1117; padding: 14px; }
        .tablet .view { width: 100%; height: 100%; border-radius: 16px; overflow: hidden; }`,
      html: `${pins.map(([c, x, y]) => `<span class="pin" style="left:${x}px;top:${y}px;background:${c}"></span>`).join("")}
        ${browser({ x: 170, y: 300, w: 1000, h: 598 }, img(pub("lokali/lokali-explorer.webp"), "50% 30%"), { dark: true })}
        <div class="obj tablet" style="${place({ x: 980, y: 640, w: 470, h: 330 }, CAM, 2)}"><div class="view">${img(pub("lokali/lokali-placer.webp"), "0% 0%")}</div></div>
        <img class="abs subj" src="${pub("lokali/logo.svg")}" style="left:170px;top:960px;width:330px;z-index:3;filter:drop-shadow(0 12px 18px rgba(0,0,0,.5));rotate:-4deg">`,
    };
  },

  /** MeetSign : l'indigo de l'application, un grand trait de signature manuscrite ; le suivi des signatures,
   *  l'assistant de campagne sur une tablette, un tampon « signé » */
  meetsign: () => ({
    dir: "meetsign",
    css: `body { background: radial-gradient(50% 45% at 55% 50%, rgba(154,166,224,.45), transparent 72%), radial-gradient(circle, rgba(154,166,224,.16) 1.5px, transparent 2px) 0 0/28px 28px, linear-gradient(160deg, #2e3454, #161929); }
      .tablet { border-radius: 30px; background: #0f1020; padding: 14px; }
      .tablet .view { width: 100%; height: 100%; border-radius: 16px; overflow: hidden; }
      .stamp { border-radius: 50%; border: 5px solid #8fe0b0; color: #8fe0b0; display: grid; place-items: center; font: 700 22px "Josefin Sans"; letter-spacing: .14em; }`,
    html: `<svg class="abs" style="left:-40px;top:120px;width:1700px;height:900px" viewBox="0 0 300 160" fill="none" stroke="#9aa6e0" stroke-width="2.4" stroke-linecap="round" opacity=".35"><path d="M8 120C40 40 62 28 70 56S52 134 92 112 132 30 154 58s-10 54 18 46 30-46 52-42-6 38 18 38 46-52 70-48"/></svg>
      ${browser({ x: 170, y: 300, w: 1000, h: 598 }, img(pub("meetsign/meetsign-suivi.webp"), "50% 0%"))}
      <div class="obj tablet" style="${place({ x: 980, y: 640, w: 470, h: 330 }, CAM, 2)}"><div class="view">${img(pub("meetsign/meetsign-campagne.webp"), "0% 0%")}</div></div>
      <img class="abs subj" src="${pub("meetsign/logo.svg")}" style="left:170px;top:980px;width:380px;z-index:3;filter:drop-shadow(0 12px 18px rgba(0,0,0,.5))">
      <div class="abs subj stamp" style="left:1060px;top:230px;width:170px;height:170px;rotate:-14deg;z-index:3">SIGNÉ</div>`,
  }),
};

// ─── Mise au centre dans l'arche ──────────────────────────────────────────────────────────────────────
// La fenêtre des cartes est une arche au format de l'image (5:4) : tout le haut est un demi-cercle de rayon W/2.
// Une fois la scène chargée, les sujets (.obj, .subj) passent dans une même scène, mesurée puis recentrée et mise à
// l'échelle pour tenir dans la zone sûre : centrés sur le centre visuel de l'arche (un peu sous le milieu), sans
// toucher la moulure, leurs coins hauts à l'intérieur du plein cintre. Le décor de fond, lui, reste plein cadre.
const SAFE = { cx: W / 2, cy: [690, 750], side: 130, radius: W / 2 - 95, bottom: H - 100, maxScale: 1.2 };
const FIT = `addEventListener("load", () => {
  const S = ${JSON.stringify(SAFE)}, W = ${W};
  const els = [...document.querySelectorAll(".obj, .subj")];
  const rects = els.map((e) => e.getBoundingClientRect());
  const x0 = Math.min(...rects.map((r) => r.left)), x1 = Math.max(...rects.map((r) => r.right));
  const y0 = Math.min(...rects.map((r) => r.top)), y1 = Math.max(...rects.map((r) => r.bottom));
  const mx = (x0 + x1) / 2, my = (y0 + y1) / 2;
  // Chaque objet (pas seulement leur rectangle commun) : dans les marges, et ses coins hauts sous le plein cintre
  const fits = (s, cy) => rects.every((r) => {
    const L = S.cx + s * (r.left - mx), R = S.cx + s * (r.right - mx), T = cy + s * (r.top - my), B = cy + s * (r.bottom - my);
    if (L < S.side || R > W - S.side || B > S.bottom) return false;
    const dy = Math.max(0, W / 2 - T);
    return Math.max((L - W / 2) ** 2, (R - W / 2) ** 2) + dy ** 2 <= S.radius ** 2;
  });
  let best = { s: 0, cy: 720 };
  for (let cy = S.cy[0]; cy <= S.cy[1]; cy += 10) {
    let s = S.maxScale;
    while (!fits(s, cy) && s > 0.3) s *= 0.99;
    // À échelle presque égale, le centre le plus proche du centre visuel de l'arche (720)
    if (s > best.s * 1.01 || (s >= best.s * 0.99 && Math.abs(cy - 720) < Math.abs(best.cy - 720))) best = { s, cy };
  }
  const stage = document.createElement("div");
  stage.style.cssText = "position:absolute;inset:0;z-index:1;transform-origin:0 0";
  document.body.insertBefore(stage, document.querySelector(".grain"));
  for (const e of els) stage.appendChild(e);
  stage.style.transform = "translate(" + (S.cx - best.s * mx) + "px," + (best.cy - best.s * my) + "px) scale(" + best.s + ")";
});`;

// ─── Rendu ───────────────────────────────────────────────────────────────────────────────────────────
const wanted = process.argv.slice(2);
const slugs = wanted.length ? wanted : Object.keys(SCENES);
sharp.cache(false);
for (const slug of slugs) {
  const make = SCENES[slug];
  if (!make) throw new Error(`Pas de mise en scène pour « ${slug} »`);
  const scene = make();
  if (scene.prepare) await scene.prepare();
  const html = join(work, `${slug}.html`);
  const png = join(work, `${slug}.png`);
  writeFileSync(html, `<!doctype html><html><head><meta charset="utf-8"><style>${BASE_CSS}${scene.css}</style></head><body>${scene.html}<div class="grain"></div><script>${FIT}</script></body></html>`);
  execFileSync(
    chrome,
    ["--headless=new", "--disable-gpu", "--allow-file-access-from-files", "--virtual-time-budget=5000", "--hide-scrollbars", `--window-size=${W},${H}`, `--screenshot=${png}`, pathToFileURL(html).href],
    { stdio: ["ignore", "ignore", "ignore"] },
  );
  mkdirSync(resolve(root, "public/projets", scene.dir), { recursive: true });
  const out = resolve(root, "public/projets", scene.dir, "mockup.webp");
  await sharp(png).resize({ width: 1200 }).webp({ quality: 82 }).toFile(out);
  console.log(`${slug} : public/projets/${scene.dir}/mockup.webp`);
}
rmSync(work, { recursive: true, force: true });

// Version de chaque mockup (empreinte de son contenu), ajoutée à son adresse : /projets/ est gardé un mois par le
// navigateur, et sans elle un visiteur déjà venu continuerait de voir l'ancienne mise en scène.
const versions = {};
for (const dir of readdirSync(resolve(root, "public/projets")).sort()) {
  const file = resolve(root, "public/projets", dir, "mockup.webp");
  if (existsSync(file)) versions[`/projets/${dir}/mockup.webp`] = createHash("sha1").update(readFileSync(file)).digest("hex").slice(0, 10);
}
writeFileSync(
  resolve(root, "app/data/mockup-versions.ts"),
  `// Généré par scripts/mockups/build.mjs : ne pas modifier à la main
export const MOCKUP_VERSIONS: Record<string, string> = ${JSON.stringify(versions, null, 2)};
`,
);
console.log(`Versions : app/data/mockup-versions.ts (${Object.keys(versions).length} mockups)`);

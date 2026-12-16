import type { Palette, StageId, Sun } from "../types";

/**
 * Les ambiances du décor. Le monde part du gris puis se teinte au fil du scroll ;
 * aucune section ne l'annonce, la couleur fait simplement partie du paysage.
 */
export const palettes: Record<StageId, Palette> = {
  /** Monde blanc et gris (Accueil, et la page Crédits) : arche brisée, nuages lourds, sol pâle */
  gris: {
    skyTop: "#d4d3d1",
    skyBottom: "#f3f2f0",
    accent: "#66625e",
    ink: "#2f2e2d",
    inkSoft: "#4c4946",
    veil: "rgba(250, 249, 248, 0.72)",
    washNear: "#a9a6a3",
    washFar: "#d9d7d4",
    sun: "#fbfaf8",
  },
  /** Désert rouge : montagnes triangulaires, rochers à facettes, arbre en peigne */
  rouge: {
    skyTop: "#f8f0ea",
    skyBottom: "#efdad2",
    accent: "#a8283a",
    ink: "#3a1418",
    inkSoft: "#683640",
    veil: "rgba(253, 246, 243, 0.76)",
    washNear: "#c43b4a",
    washFar: "#ecc7c0",
    sun: "#fff8f2",
  },
  /** Forêt verte : troncs-colonnes, triangles suspendus, tronc en arche */
  vert: {
    skyTop: "#f1f6ed",
    skyBottom: "#d5e5d1",
    accent: "#2a6a45",
    ink: "#14291c",
    inkSoft: "#33503c",
    veil: "rgba(246, 251, 244, 0.76)",
    washNear: "#5e9970",
    washFar: "#cfe3c4",
    sun: "#fbfff6",
  },
  /** Grotte bleue : arbre lumineux, rais de lumière, eau */
  bleu: {
    skyTop: "#081a2b",
    skyBottom: "#1d5677",
    accent: "#7fd3ea",
    ink: "#eaf7fc",
    inkSoft: "#c6e3ef",
    veil: "rgba(8, 28, 44, 0.64)",
    washNear: "#2b6f8f",
    washFar: "#4f93b3",
    sun: "#d9f4ff",
  },
  /** Nuit dorée : grande lune, tours à dômes, lianes */
  jaune: {
    skyTop: "#1c160a",
    skyBottom: "#4d3c17",
    accent: "#f2c14e",
    ink: "#fff6dc",
    inkSoft: "#f0e0b8",
    veil: "rgba(36, 28, 10, 0.64)",
    washNear: "#8a6a26",
    washFar: "#c9a24a",
    sun: "#fff1c2",
  },
  /** Lac miroir au crépuscule (Projets, et la page L'essentiel) : montagnes lilas très pâles, reflétées dans une eau immobile */
  lilas: {
    skyTop: "#c6c3f0",
    skyBottom: "#f4d3ec",
    accent: "#7448b8",
    ink: "#2a2450",
    inkSoft: "#4a4370",
    veil: "rgba(251, 249, 255, 0.72)",
    washNear: "#a996e0",
    washFar: "#e6d9f6",
    sun: "#fffafd",
  },
  /**
   * Nuit d'encre (Contact) : un monde sans couleur, une trouée de lumière dans la brume,
   * des gouttes d'encre qui montent. Verre plus couvrant que les autres nuits : la lumière passe derrière le texte.
   */
  encre: {
    skyTop: "#0a0a0c",
    skyBottom: "#202024",
    accent: "#e8e5df",
    ink: "#f4f2ee",
    inkSoft: "#d0cdc8",
    veil: "rgba(14, 14, 17, 0.74)",
    washNear: "#45454b",
    washFar: "#8c8b90",
    sun: "#f7f6f2",
  },
};

export const stageIds = Object.keys(palettes) as StageId[];

/** Position du soleil (ou de la lune) par défaut pour chaque ambiance — utilisée par les pages projet */
export const stageSuns: Record<StageId, Sun> = {
  gris: { x: 50, y: 30, size: 150 },
  rouge: { x: 74, y: 14, size: 90 },
  vert: { x: 22, y: 20, size: 110 },
  bleu: { x: 67, y: 6, size: 0 }, // grotte : pas d'astre, la lumière vient de l'arbre
  jaune: { x: 84, y: 10, size: 200 },
  lilas: { x: 74, y: 18, size: 120 },
  encre: { x: 50, y: 34, size: 0 }, // pas d'astre : la lumière est peinte dans la brume
};

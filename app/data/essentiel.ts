import type { IconName } from "../types";

/**
 * Page « L'essentiel » (/essentiel) : le portfolio en une page, pour qui n'a pas le temps du voyage.
 * Les trois points à retenir, sous l'en-tête. Le reste de la page reprend les données des sections
 * (profil, projets, parcours, aptitudes, convictions) : rien n'y est écrit deux fois.
 */
export const highlights: { icon: IconName; title: string; text: string }[] = [
  {
    icon: "interface",
    title: "Du design au code",
    text: "Je fais le design des interfaces, puis je les développe : mes maquettes arrivent en ligne telles que je les ai pensées.",
  },
  {
    icon: "outils",
    title: "En alternance chez Renault Group",
    text: "Depuis 2025 : deux applications web conçues et développées seul, de l'échange avec les équipes jusqu'à la mise en production.",
  },
  {
    icon: "formation",
    title: "Mastère UX/UI, 5e année",
    text: "Normandie Web School, spécialité création graphique : certification « Expert en design d'expérience utilisateur » en 2027.",
  },
];

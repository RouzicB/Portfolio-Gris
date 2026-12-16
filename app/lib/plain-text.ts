/**
 * Les textes du site collent leurs mots composés avec un gluon invisible (U+2060, « full-\u2060stack ») pour que la ligne
 * ne se coupe jamais sur le trait d'union. Utile à l'écran, inutile ailleurs : on le retire de tout ce qui part vers
 * les machines (balises meta, données structurées, /llms.txt).
 */
export const plainText = (s: string) => s.replace(/\u2060/g, "");

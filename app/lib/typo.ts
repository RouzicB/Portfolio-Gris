/**
 * Petites règles de typographie pour les retours à la ligne (le reste est en CSS : text-wrap-style dans globals.css,
 * et les espaces insécables de la ponctuation, écrites dans les données).
 */

/** Remplace la dernière espace ordinaire du texte par une insécable */
const tieLast = (s: string) => s.replace(/ (?=[^ ]*$)/, "\u00a0");

/**
 * Lie les derniers mots d'un long texte par des espaces insécables : trois s'ils tiennent en 30 signes, deux sinon.
 * Jusqu'à 6 lignes, le texte est de toute façon équilibré (balance) ; au-delà, Chrome coupe au plus simple,
 * et cette attache garantit qu'aucune dernière ligne ne porte un ou deux mots seuls.
 */
export const tieEnd = (s: string) => {
  const two = tieLast(s);
  const three = tieLast(two);
  return three.slice(three.lastIndexOf(" ") + 1).length <= 30 ? three : two;
};

/** Assemble une liste en collant chaque séparateur au mot qui le précède : « Figma · Webflow », jamais « ⏎ · Webflow » */
export const sepList = (items: readonly string[], sep = "·") => items.join(`\u00a0${sep} `);

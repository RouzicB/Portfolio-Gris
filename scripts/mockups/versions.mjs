// Version de chaque mockup (empreinte de son contenu), ajoutée à son adresse : /projets/ est gardé un mois par le
// navigateur, et sans elle un visiteur déjà venu continuerait de voir l'ancienne mise en scène.
import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

export function writeMockupVersions(root) {
  const versions = {};
  for (const dir of readdirSync(resolve(root, "public/projets")).sort()) {
    const file = resolve(root, "public/projets", dir, "mockup.webp");
    if (existsSync(file)) versions[`/projets/${dir}/mockup.webp`] = createHash("sha1").update(readFileSync(file)).digest("hex").slice(0, 10);
  }
  writeFileSync(
    resolve(root, "app/data/mockup-versions.ts"),
    `// Généré par scripts/mockups/photo.mjs : ne pas modifier à la main\nexport const MOCKUP_VERSIONS: Record<string, string> = ${JSON.stringify(versions, null, 2)};\n`,
  );
  console.log(`Versions : app/data/mockup-versions.ts (${Object.keys(versions).length} mockups)`);
}

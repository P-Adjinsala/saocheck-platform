/*
 * Exporte les cours d'exemple de l'espace EMI (textes français de src/data/courses) vers l'API :
 *   backend/app/data/emi_courses.json  (titre, description, rubrique, icône, présentation, modules)
 *   backend/app/data/emi_photos/*.jpg   (photo à la une et photos placées dans les leçons)
 * La migration 0007 de l'API les enregistre dans la base, comme des cours publiés depuis le tableau de bord.
 * Les photos sont notées « {{media:nom}} » : l'API les remplace par l'adresse du fichier enregistré.
 *
 * Usage, depuis frontend : node scripts/export-emi-courses.mjs
 */
import { copyFileSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { createServer } from "vite";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const backendData = resolve(root, "../backend/app/data");

const server = await createServer({ root, logLevel: "error", server: { middlewareMode: true }, appType: "custom" });
try {
  const { COURSES_FR } = await server.ssrLoadModule("/src/data/courses/fr.ts");
  const { COURSE_META } = await server.ssrLoadModule("/src/data/courses/meta.ts");
  const { photoAlt } = await server.ssrLoadModule("/src/data/activityPhotos.ts");

  const photos = new Set();
  // Adresse d'une photo des activités dans le HTML des leçons → marque remplacée par l'API.
  const withMarks = (html) =>
    html.replace(/src="[^"]*\/assets\/activites\/([\w-]+?)(?:-sm)?\.jpg[^"]*"/g, (_, name) => {
      photos.add(name);
      return `src="{{media:${name}}}"`;
    });

  const courses = COURSE_META.map((meta, order) => {
    const text = COURSES_FR[meta.slug];
    photos.add(meta.photo);
    return {
      slug: meta.slug,
      order,
      title: text.title,
      summary: text.description,
      category: meta.category,
      icon: meta.icon,
      image: { photo: meta.photo, alt: photoAlt(meta.photo, "fr") },
      intro: text.intro.map((paragraph) => `<p>${paragraph}</p>`).join(""),
      blocks: text.blocks.map((block) => ({ title: block.title, paras: withMarks(block.html ?? ""), highlight: block.highlight ?? "" })),
    };
  });

  mkdirSync(resolve(backendData, "emi_photos"), { recursive: true });
  for (const name of photos) {
    copyFileSync(resolve(root, `src/assets/activites/${name}.jpg`), resolve(backendData, `emi_photos/${name}.jpg`));
  }
  writeFileSync(resolve(backendData, "emi_courses.json"), `${JSON.stringify({ lang: "fr", courses }, null, 2)}\n`);
  console.log(`${courses.length} cours, ${photos.size} photos exportés vers backend/app/data`);
} finally {
  await server.close();
}

import type { Language } from "../../i18n";
import { photoAlt, photoFile } from "../activityPhotos";
import { chartHtml, videoHtml, type ChartData } from "../../utils/richMedia";

/*
 * Petites fonctions pour écrire les cours d'exemple de l'espace EMI dans le même HTML que l'éditeur
 * du tableau de bord : un cours rédigé ici et un cours publié depuis le tableau de bord s'affichent pareil.
 */

export const p = (...texts: string[]) => texts.map((text) => `<p>${text}</p>`).join("");
export const h3 = (text: string) => `<h3>${text}</h3>`;
export const ul = (items: string[]) => `<ul>${items.map((item) => `<li>${item}</li>`).join("")}</ul>`;

export function table(head: string[], rows: string[][]): string {
  return `<table><thead><tr>${head.map((cell) => `<th>${cell}</th>`).join("")}</tr></thead><tbody>${rows
    .map((row) => `<tr>${row.map((cell) => `<td>${cell}</td>`).join("")}</tr>`)
    .join("")}</tbody></table>`;
}

/** Photo des activités de SaoCheck (src/assets/activites), avec sa description dans la langue du cours. */
export function photo(name: string, language: Language, caption: string, align: "center" | "right" = "center"): string {
  // Classe de taille construite (et non écrite en entier) : voir components/richTextStyles.ts.
  const width = align === "right" ? 50 : 100;
  return `<figure class="align-${align} size-${width}"><img src="${photoFile(name)}" alt="${photoAlt(name, language)}"><figcaption>${caption}</figcaption></figure>`;
}

export const chart = (data: ChartData) => chartHtml(data);
export const video = (url: string, caption: string) => videoHtml(url, caption);

/** Vidéo « Tous FactCheckeurs » (Rue89 MOOC et Le Monde), référencée par la plateforme EMI de l'UNESCO et de l'UNAOC. */
export const VIDEO_TOUS_FACTCHECKEURS = "https://www.youtube.com/watch?v=_clveDAqaYQ";

/*
 * Vidéos et graphiques insérés dans le texte riche (cours, guides, articles).
 *
 * Ils sont enregistrés en HTML simple, gardé par la liste blanche de l'API (app/core/html.py) :
 *  - vidéo : <figure class="is-video"><a href="https://…">légende</a></figure>
 *    → le portail en tire un lecteur intégré (YouTube, Vimeo, Dailymotion) ou un lecteur vidéo pour un fichier .mp4/.webm ;
 *  - graphique : <figure class="is-chart chart-column"><table>…</table><figcaption><strong>Titre</strong> Source</figcaption></figure>
 *    → le tableau porte les données (1re colonne : libellés, colonnes suivantes : séries) et reste lisible tel quel ;
 *      le portail dessine le graphique et garde le tableau dans « Voir les données ».
 * Aucun script, aucun iframe dans le HTML enregistré : le lecteur est construit par le portail à partir d'une adresse reconnue.
 */

/* ------------------------------------------------------------------ */
/* Vidéos                                                              */
/* ------------------------------------------------------------------ */

export type VideoSource =
  | { kind: "embed"; provider: "YouTube" | "Vimeo" | "Dailymotion"; embedUrl: string; url: string }
  | { kind: "file"; provider: string; url: string }
  | { kind: "link"; provider: string; url: string };

const YOUTUBE_ID = /^[\w-]{11}$/;

/** Reconnaît l'adresse d'une vidéo ; seules des adresses construites ici sont intégrées dans la page. */
export function parseVideoUrl(raw: string): VideoSource | null {
  let url: URL;
  try {
    url = new URL(raw.trim());
  } catch {
    return null;
  }
  if (url.protocol !== "https:" && url.protocol !== "http:") return null;
  const host = url.hostname.replace(/^(www|m)\./, "");
  const path = url.pathname.split("/").filter(Boolean);

  if (host === "youtube.com" || host === "youtube-nocookie.com" || host === "youtu.be") {
    const id = host === "youtu.be" ? path[0] : url.searchParams.get("v") ?? (["embed", "shorts", "live"].includes(path[0]) ? path[1] : undefined);
    if (id && YOUTUBE_ID.test(id)) {
      const start = Number.parseInt(url.searchParams.get("t") ?? url.searchParams.get("start") ?? "", 10);
      const query = Number.isFinite(start) && start > 0 ? `?start=${start}` : "";
      return { kind: "embed", provider: "YouTube", embedUrl: `https://www.youtube-nocookie.com/embed/${id}${query}`, url: `https://www.youtube.com/watch?v=${id}` };
    }
  }
  if (host === "vimeo.com" || host === "player.vimeo.com") {
    const id = path.find((part) => /^\d{6,12}$/.test(part));
    if (id) return { kind: "embed", provider: "Vimeo", embedUrl: `https://player.vimeo.com/video/${id}?dnt=1`, url: `https://vimeo.com/${id}` };
  }
  if (host === "dailymotion.com" || host === "dai.ly") {
    const id = host === "dai.ly" ? path[0] : path[0] === "video" || path[0] === "embed" ? path[path[0] === "embed" ? 2 : 1] : undefined;
    if (id && /^[a-z0-9]{5,10}$/i.test(id)) {
      return { kind: "embed", provider: "Dailymotion", embedUrl: `https://www.dailymotion.com/embed/video/${id}`, url: `https://www.dailymotion.com/video/${id}` };
    }
  }
  if (/\.(mp4|webm|ogg)$/i.test(url.pathname)) return { kind: "file", provider: host, url: url.href };
  return { kind: "link", provider: host, url: url.href };
}

/* ------------------------------------------------------------------ */
/* Graphiques                                                          */
/* ------------------------------------------------------------------ */

export const CHART_TYPES = ["column", "bar", "line"] as const;
export type ChartType = (typeof CHART_TYPES)[number];

export interface ChartData {
  type: ChartType;
  title: string;
  source: string;
  /** Première ligne : en-têtes (libellé de la 1re colonne, puis nom de chaque série). Lignes suivantes : libellé, valeurs. */
  rows: string[][];
}

export interface ParsedChart {
  labels: string[];
  series: { name: string; values: (number | null)[] }[];
}

/** Lit un nombre écrit à la française ou à l'anglaise (« 1 250,5 », « 1,250.5 », « 42 % »). */
export function readNumber(raw: string): number | null {
  let text = raw.replace(/[\s  %]/g, "");
  if (!text) return null;
  if (/,\d{1,2}$/.test(text) && !/\.\d/.test(text)) text = text.replace(/\./g, "").replace(",", ".");
  else text = text.replace(/,/g, "");
  const value = Number(text);
  return Number.isFinite(value) ? value : null;
}

export function chartSeries(rows: string[][]): ParsedChart {
  const [header = [], ...body] = rows;
  const columns = Math.max(header.length, ...body.map((row) => row.length));
  const series = Array.from({ length: Math.max(0, columns - 1) }, (_, index) => ({
    name: header[index + 1]?.trim() || `Série ${index + 1}`,
    values: body.map((row) => readNumber(row[index + 1] ?? "")),
  }));
  return { labels: body.map((row) => row[0]?.trim() ?? ""), series };
}

/** Lit un graphique enregistré (figure.is-chart). */
export function readChartFigure(figure: Element): ChartData {
  const type = (CHART_TYPES as readonly string[]).find((name) => figure.classList.contains(`chart-${name}`)) as ChartType | undefined;
  const rows = Array.from(figure.querySelectorAll("tr")).map((row) =>
    Array.from(row.querySelectorAll("th, td")).map((cell) => cell.textContent?.trim() ?? ""),
  );
  const caption = figure.querySelector("figcaption");
  const title = caption?.querySelector("strong")?.textContent?.trim() ?? "";
  const source = (caption?.textContent ?? "").replace(title, "").trim();
  return { type: type ?? "column", title, source, rows: rows.length ? rows : [["", ""]] };
}

export const emptyChart = (labels: { category: string; series: string }): ChartData => ({
  type: "column",
  title: "",
  source: "",
  rows: [
    [labels.category, labels.series],
    ["A", "10"],
    ["B", "20"],
    ["C", "15"],
  ],
});

/* ------------------------------------------------------------------ */
/* Écriture du HTML (exemples du site, tests)                          */
/* ------------------------------------------------------------------ */

const escape = (text: string) => text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export function chartHtml({ type, title, source, rows }: ChartData): string {
  const [header = [], ...body] = rows;
  const cells = (row: string[], tag: "th" | "td") => row.map((cell) => `<${tag}>${escape(cell)}</${tag}>`).join("");
  const caption = title || source ? `<figcaption>${title ? `<strong>${escape(title)}</strong>` : ""}${source ? ` ${escape(source)}` : ""}</figcaption>` : "";
  return `<figure class="is-chart chart-${type}"><table><thead><tr>${cells(header, "th")}</tr></thead><tbody>${body
    .map((row) => `<tr>${cells(row, "td")}</tr>`)
    .join("")}</tbody></table>${caption}</figure>`;
}

export function videoHtml(url: string, caption: string): string {
  return `<figure class="is-video"><a href="${escape(url)}">${escape(caption || url)}</a></figure>`;
}

import { useMemo } from "react";
import { richTextStyles } from "../richTextStyles";
import { readChartFigure, type ChartData } from "../../utils/richMedia";
import ChartFigure from "./ChartFigure";
import VideoFigure from "./VideoFigure";

/*
 * Texte mis en forme saisi dans l'éditeur du tableau de bord (contexte, conclusion, cours, articles).
 *
 * Le HTML vient de l'API, qui le nettoie à l'enregistrement avec une liste blanche de balises
 * (titres, listes, citations, liens sûrs, images placées et légendées, tableaux) : il peut donc être inséré tel quel.
 * Deux éléments sont remplacés à l'affichage (utils/richMedia.ts) :
 *  - figure.is-video → lecteur vidéo chargé au clic ;
 *  - figure.is-chart → graphique dessiné à partir du tableau de données.
 * Les styles reprennent la typographie des pages du portail.
 */
// Mise en forme commune avec l'éditeur du tableau de bord (titres, citations, images placées, tableaux…).
const styles = richTextStyles;

/** Lettrine sur le premier paragraphe (rubrique « Le contexte »). */
const dropCap =
  "[&>p:first-child]:first-letter:float-left [&>p:first-child]:first-letter:mr-3 [&>p:first-child]:first-letter:font-display [&>p:first-child]:first-letter:text-6xl [&>p:first-child]:first-letter:font-extrabold [&>p:first-child]:first-letter:leading-[0.85] [&>p:first-child]:first-letter:text-brand-red";

type Segment = { kind: "html"; html: string } | { kind: "video"; url: string; caption: string } | { kind: "chart"; chart: ChartData };

const HAS_MEDIA = /class="[^"]*\bis-(video|chart)\b/;

/** Découpe le HTML : morceaux de texte tels quels, vidéos et graphiques à part. */
function segment(html: string): Segment[] {
  if (!HAS_MEDIA.test(html) || typeof DOMParser === "undefined") return [{ kind: "html", html }];
  const body = new DOMParser().parseFromString(html, "text/html").body;
  const segments: Segment[] = [];
  let buffer = "";
  const flush = () => {
    if (buffer.trim()) segments.push({ kind: "html", html: buffer });
    buffer = "";
  };
  body.childNodes.forEach((node) => {
    if (node instanceof HTMLElement && node.tagName === "FIGURE" && node.classList.contains("is-video")) {
      const link = node.querySelector("a");
      const url = link?.getAttribute("href") ?? "";
      const text = link?.textContent?.trim() ?? "";
      flush();
      segments.push({ kind: "video", url, caption: text === url ? "" : text });
    } else if (node instanceof HTMLElement && node.tagName === "FIGURE" && node.classList.contains("is-chart")) {
      flush();
      segments.push({ kind: "chart", chart: readChartFigure(node) });
    } else if (node instanceof HTMLElement) {
      buffer += node.outerHTML;
    } else if (node.textContent?.trim()) {
      buffer += node.textContent.replace(/&/g, "&amp;").replace(/</g, "&lt;");
    }
  });
  flush();
  return segments;
}

export default function RichText({
  html,
  lang,
  className = "",
  withDropCap = false,
}: {
  html: string;
  lang?: string;
  className?: string;
  withDropCap?: boolean;
}) {
  const segments = useMemo(() => segment(html), [html]);

  if (segments.length === 1 && segments[0].kind === "html") {
    return (
      <div
        lang={lang}
        className={`${styles} ${withDropCap ? dropCap : ""} ${className}`}
        dangerouslySetInnerHTML={{ __html: segments[0].html }}
      />
    );
  }

  return (
    <div lang={lang} className={`${styles} ${className}`}>
      {segments.map((part, index) =>
        part.kind === "html" ? (
          // « contents » : les paragraphes restent dans la même mise en page (images flottantes comprises).
          <div key={index} className="contents" dangerouslySetInnerHTML={{ __html: part.html }} />
        ) : part.kind === "video" ? (
          <VideoFigure key={index} url={part.url} caption={part.caption} />
        ) : (
          <ChartFigure key={index} chart={part.chart} />
        ),
      )}
    </div>
  );
}

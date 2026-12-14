import { Extension, Node, NodeViewWrapper, ReactNodeViewRenderer, type NodeViewProps } from "@tiptap/react";
import type { DOMOutputSpec } from "@tiptap/pm/model";
import type { MouseEvent } from "react";
import ChartFigure from "../public/ChartFigure";
import { CHART_TYPES, parseVideoUrl, readChartFigure, type ChartType } from "../../utils/richMedia";
import { useTr } from "./useTr";

/*
 * Extensions de l'éditeur propres à SaoCheck.
 * Elles écrivent des classes (jamais de style en ligne) : l'API ne garde que cette courte liste,
 * et le portail les met en forme avec les mêmes règles que l'éditeur (components/richTextStyles.ts).
 */

export const TEXT_ALIGNS = ["left", "center", "right", "justify"] as const;
export type TextAlign = (typeof TEXT_ALIGNS)[number];

/** Alignement des paragraphes et des titres : classe has-text-align-…. */
export const TextAlignClass = Extension.create({
  name: "textAlignClass",
  addGlobalAttributes() {
    return [
      {
        types: ["paragraph", "heading"],
        attributes: {
          textAlign: {
            default: null,
            parseHTML: (element) => {
              const fromClass = element.className.match(/has-text-align-(left|center|right|justify)/)?.[1];
              const fromStyle = element.style.textAlign;
              const value = fromClass ?? fromStyle;
              return (TEXT_ALIGNS as readonly string[]).includes(value) && value !== "left" ? value : null;
            },
            renderHTML: (attributes) => (attributes.textAlign ? { class: `has-text-align-${attributes.textAlign}` } : {}),
          },
        },
      },
    ];
  },
});

/**
 * Variantes de citation : citation mise en avant (is-pullquote, grande citation centrée) et encadrés
 * pédagogiques des cours EMI (is-case : étude de cas, is-example : exemple, is-exercise : exercice,
 * is-tip : point important). Une seule classe par citation, gardée telle quelle par l'API.
 */
export const QUOTE_VARIANTS = ["pullquote", "case", "example", "exercise", "tip"] as const;
export type QuoteVariant = (typeof QUOTE_VARIANTS)[number];
export const PullQuote = Extension.create({
  name: "pullQuote",
  addGlobalAttributes() {
    return [
      {
        types: ["blockquote"],
        attributes: {
          variant: {
            default: null,
            parseHTML: (element) => QUOTE_VARIANTS.find((variant) => element.classList.contains(`is-${variant}`)) ?? null,
            renderHTML: (attributes) => (QUOTE_VARIANTS.includes(attributes.variant) ? { class: `is-${attributes.variant}` } : {}),
          },
        },
      },
    ];
  },
});

/* ------------------------------------------------------------------ */
/* Image légendée : position et taille réglables                       */
/* ------------------------------------------------------------------ */

const IMAGE_ALIGNS = ["left", "center", "right", "wide"] as const;
const IMAGE_SIZES = ["25", "33", "50", "66", "75", "100"] as const;
export type ImageAlign = (typeof IMAGE_ALIGNS)[number];
export type ImageSize = (typeof IMAGE_SIZES)[number];

function classValue<T extends string>(element: Element, prefix: string, allowed: readonly T[], fallback: T): T {
  const found = Array.from(element.classList)
    .find((name) => name.startsWith(prefix))
    ?.slice(prefix.length);
  return (allowed as readonly string[]).includes(found ?? "") ? (found as T) : fallback;
}

export const FigureImage = Node.create({
  name: "figureImage",
  group: "block",
  atom: true,
  draggable: true,
  selectable: true,

  addAttributes() {
    return {
      src: { default: "" },
      alt: { default: "" },
      caption: { default: "" },
      align: { default: "center" },
      size: { default: "100" },
    };
  },

  parseHTML() {
    return [
      {
        tag: "figure",
        getAttrs: (element) => {
          const img = element.querySelector("img");
          if (!img?.getAttribute("src")) return false;
          return {
            src: img.getAttribute("src"),
            alt: img.getAttribute("alt") ?? "",
            caption: element.querySelector("figcaption")?.textContent?.trim() ?? "",
            align: classValue(element, "align-", IMAGE_ALIGNS, "center"),
            size: classValue(element, "size-", IMAGE_SIZES, "100"),
          };
        },
      },
      {
        tag: "img[src]",
        getAttrs: (element) => ({ src: element.getAttribute("src"), alt: element.getAttribute("alt") ?? "" }),
      },
    ];
  },

  renderHTML({ node }) {
    const { src, alt, caption, align, size } = node.attrs as { src: string; alt: string; caption: string; align: ImageAlign; size: ImageSize };
    const img = ["img", { src, alt }];
    return caption
      ? ["figure", { class: `align-${align} size-${size}` }, img, ["figcaption", {}, caption]]
      : ["figure", { class: `align-${align} size-${size}` }, img];
  },

  addNodeView() {
    return ReactNodeViewRenderer(FigureView);
  },
});

const ALIGN_ICONS: Record<ImageAlign, string> = {
  left: "fa-align-left",
  center: "fa-align-center",
  right: "fa-align-right",
  wide: "fa-expand",
};

function FigureView({ node, updateAttributes, deleteNode, selected, editor }: NodeViewProps) {
  const tr = useTr();
  const { src, alt, caption, align, size } = node.attrs as { src: string; alt: string; caption: string; align: ImageAlign; size: ImageSize };
  const editable = editor.isEditable;
  const alignLabels: Record<ImageAlign, string> = {
    left: tr("editor.img.left", "Image à gauche, texte à droite"),
    center: tr("editor.img.center", "Image centrée"),
    right: tr("editor.img.right", "Image à droite, texte à gauche"),
    wide: tr("editor.img.wide", "Pleine largeur"),
  };
  // Garde la sélection de l'image quand on clique sur un bouton de la barre.
  const keep = (event: MouseEvent) => event.preventDefault();

  return (
    <NodeViewWrapper
      as="figure"
      className={`align-${align} size-${size} relative ${selected ? "rounded-lg ring-4 ring-brand-red/30" : ""}`}
      data-drag-handle
    >
      {selected && editable && (
        <div
          contentEditable={false}
          className="absolute left-2 top-2 z-10 flex flex-wrap items-center gap-1 rounded-xl bg-white/95 p-1 shadow-lg ring-1 ring-gray-200"
        >
          {IMAGE_ALIGNS.map((value) => (
            <button
              key={value}
              type="button"
              title={alignLabels[value]}
              aria-label={alignLabels[value]}
              aria-pressed={align === value}
              onMouseDown={keep}
              onClick={() => updateAttributes({ align: value, size: value === "wide" ? "100" : size })}
              className={`flex h-8 w-8 items-center justify-center rounded-lg text-xs transition ${
                align === value ? "bg-gray-900 text-white" : "text-gray-600 hover:bg-gray-100"
              }`}
            >
              <i className={`fa-solid ${ALIGN_ICONS[value]}`} aria-hidden="true" />
            </button>
          ))}
          <span className="mx-1 h-5 w-px bg-gray-200" aria-hidden="true" />
          <label className="sr-only" htmlFor={`size-${src}`}>
            {tr("editor.img.size", "Taille de l'image")}
          </label>
          <select
            id={`size-${src}`}
            value={size}
            disabled={align === "wide"}
            onChange={(event) => updateAttributes({ size: event.target.value })}
            title={tr("editor.img.size", "Taille de l'image")}
            className="h-8 w-auto rounded-lg border-0 bg-gray-100 pl-2 pr-7 text-xs font-bold text-gray-800 outline-none disabled:opacity-50"
          >
            {IMAGE_SIZES.map((value) => (
              <option key={value} value={value}>
                {value === "100" ? tr("editor.img.full", "100 % (largeur du texte)") : `${value} %`}
              </option>
            ))}
          </select>
          <span className="mx-1 h-5 w-px bg-gray-200" aria-hidden="true" />
          <button
            type="button"
            title={tr("editor.img.remove", "Supprimer l'image")}
            aria-label={tr("editor.img.remove", "Supprimer l'image")}
            onMouseDown={keep}
            onClick={() => deleteNode()}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-xs text-gray-600 transition hover:bg-brand-light hover:text-brand-red"
          >
            <i className="fa-solid fa-trash" aria-hidden="true" />
          </button>
        </div>
      )}
      <img src={src} alt={alt} draggable={false} />
      {selected && editable ? (
        <div contentEditable={false} className="mt-2 grid gap-2 sm:grid-cols-2">
          <input
            value={alt}
            onChange={(event) => updateAttributes({ alt: event.target.value })}
            placeholder={tr("editor.altPlaceholder", "Description de l'image (obligatoire)")}
            aria-label={tr("editor.alt", "Texte alternatif")}
            className={`rounded-lg bg-white px-3 py-1.5 text-sm not-italic text-gray-900 outline-none ring-1 focus:ring-brand-red/40 ${
              alt.trim() ? "ring-gray-200" : "ring-brand-red/40"
            }`}
          />
          <input
            value={caption}
            onChange={(event) => updateAttributes({ caption: event.target.value })}
            placeholder={tr("editor.captionPlaceholder", "Légende et crédit (facultatif)")}
            aria-label={tr("editor.caption", "Légende")}
            className="rounded-lg bg-white px-3 py-1.5 text-sm not-italic text-gray-900 outline-none ring-1 ring-gray-200 focus:ring-brand-red/40"
          />
        </div>
      ) : (
        caption && <figcaption>{caption}</figcaption>
      )}
    </NodeViewWrapper>
  );
}

/* ------------------------------------------------------------------ */
/* Vidéo : adresse YouTube, Vimeo, Dailymotion ou fichier .mp4        */
/* ------------------------------------------------------------------ */

export const VideoEmbed = Node.create({
  name: "videoEmbed",
  group: "block",
  atom: true,
  draggable: true,
  selectable: true,

  addAttributes() {
    return { url: { default: "" }, caption: { default: "" } };
  },

  parseHTML() {
    return [
      {
        tag: "figure.is-video",
        priority: 60,
        getAttrs: (element) => {
          const link = element.querySelector("a");
          const url = link?.getAttribute("href")?.trim();
          if (!url) return false;
          const text = link?.textContent?.trim() ?? "";
          return { url, caption: text === url ? "" : text };
        },
      },
    ];
  },

  renderHTML({ node }) {
    const { url, caption } = node.attrs as { url: string; caption: string };
    return ["figure", { class: "is-video" }, ["a", { href: url }, caption || url]];
  },

  addNodeView() {
    return ReactNodeViewRenderer(VideoView);
  },
});

function VideoView({ node, updateAttributes, deleteNode, selected, editor }: NodeViewProps) {
  const tr = useTr();
  const { url, caption } = node.attrs as { url: string; caption: string };
  const source = parseVideoUrl(url);
  const editable = editor.isEditable;

  return (
    <NodeViewWrapper as="div" className={`my-6 ${selected ? "rounded-lg ring-4 ring-brand-red/30" : ""}`} data-drag-handle>
      <div contentEditable={false} className="flex aspect-video max-h-72 w-full flex-col items-center justify-center gap-3 rounded-lg bg-gradient-to-br from-gray-900 to-gray-700 p-6 text-center text-white">
        <span aria-hidden="true" className="flex h-12 w-12 items-center justify-center rounded-full bg-white text-gray-900">
          <i className="fa-solid fa-play ms-0.5" />
        </span>
        <span className="font-bold">{caption || tr("editor.video.untitled", "Vidéo sans légende")}</span>
        <span className="max-w-full truncate text-xs text-white/70">
          {source ? `${source.provider} · ${url}` : tr("editor.video.invalid", "Adresse non reconnue : vérifiez le lien de la vidéo.")}
        </span>
      </div>
      {selected && editable ? (
        <div contentEditable={false} className="mt-2 grid gap-2 sm:grid-cols-[1fr_1fr_auto]">
          <input
            value={url}
            onChange={(event) => updateAttributes({ url: event.target.value })}
            placeholder="https://www.youtube.com/watch?v=…"
            aria-label={tr("editor.video.url", "Adresse de la vidéo")}
            className={`rounded-lg bg-white px-3 py-1.5 text-sm text-gray-900 outline-none ring-1 focus:ring-brand-red/40 ${source ? "ring-gray-200" : "ring-brand-red/40"}`}
          />
          <input
            value={caption}
            onChange={(event) => updateAttributes({ caption: event.target.value })}
            placeholder={tr("editor.video.caption", "Titre ou légende de la vidéo")}
            aria-label={tr("editor.video.caption", "Titre ou légende de la vidéo")}
            className="rounded-lg bg-white px-3 py-1.5 text-sm text-gray-900 outline-none ring-1 ring-gray-200 focus:ring-brand-red/40"
          />
          <button
            type="button"
            onClick={() => deleteNode()}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold text-gray-600 ring-1 ring-gray-200 hover:bg-brand-light hover:text-brand-red"
          >
            <i className="fa-solid fa-trash" aria-hidden="true" />
            {tr("editor.remove", "Supprimer")}
          </button>
        </div>
      ) : (
        <p contentEditable={false} className="mt-2 text-xs text-gray-400">
          {tr("editor.video.hint", "Cliquez sur la vidéo pour modifier son adresse ou sa légende.")}
        </p>
      )}
    </NodeViewWrapper>
  );
}

/* ------------------------------------------------------------------ */
/* Graphique : données saisies dans un petit tableau                    */
/* ------------------------------------------------------------------ */

export const ChartBlock = Node.create({
  name: "chartBlock",
  group: "block",
  atom: true,
  draggable: true,
  selectable: true,

  addAttributes() {
    return {
      chartType: { default: "column" },
      title: { default: "" },
      source: { default: "" },
      rows: { default: [["", ""]] },
    };
  },

  parseHTML() {
    return [
      {
        tag: "figure.is-chart",
        priority: 60,
        getAttrs: (element) => {
          const chart = readChartFigure(element);
          return { chartType: chart.type, title: chart.title, source: chart.source, rows: chart.rows };
        },
      },
    ];
  },

  renderHTML({ node }) {
    const { chartType, title, source, rows } = node.attrs as { chartType: ChartType; title: string; source: string; rows: string[][] };
    const [header = [], ...body] = rows;
    const caption: unknown[] = [];
    if (title) caption.push(["strong", {}, title]);
    if (source) caption.push(` ${source}`);
    const figure: unknown[] = [
      "figure",
      { class: `is-chart chart-${chartType}` },
      [
        "table",
        {},
        ["thead", {}, ["tr", {}, ...header.map((cell) => ["th", {}, cell])]],
        ["tbody", {}, ...body.map((row) => ["tr", {}, ...row.map((cell) => ["td", {}, cell])])],
      ],
    ];
    if (caption.length) figure.push(["figcaption", {}, ...caption]);
    return figure as unknown as DOMOutputSpec;
  },

  addNodeView() {
    return ReactNodeViewRenderer(ChartView);
  },
});

function ChartView({ node, updateAttributes, deleteNode, selected, editor }: NodeViewProps) {
  const tr = useTr();
  const { chartType, title, source, rows } = node.attrs as { chartType: ChartType; title: string; source: string; rows: string[][] };
  const editable = editor.isEditable;
  const columns = Math.max(2, ...rows.map((row) => row.length));
  const grid = rows.map((row) => Array.from({ length: columns }, (_, index) => row[index] ?? ""));
  const setRows = (next: string[][]) => updateAttributes({ rows: next });
  const setCell = (rowIndex: number, cellIndex: number, value: string) =>
    setRows(grid.map((row, r) => (r === rowIndex ? row.map((cell, c) => (c === cellIndex ? value : cell)) : row)));
  const typeLabels: Record<ChartType, { label: string; icon: string }> = {
    column: { label: tr("editor.chart.column", "Colonnes"), icon: "fa-chart-column" },
    bar: { label: tr("editor.chart.bar", "Barres"), icon: "fa-chart-bar" },
    line: { label: tr("editor.chart.line", "Courbe"), icon: "fa-chart-line" },
  };
  const small = "rounded-full px-2.5 py-1 text-xs font-bold ring-1 ring-gray-200 text-gray-700 hover:bg-gray-50 disabled:opacity-40";

  return (
    <NodeViewWrapper as="div" className={`my-6 rounded-lg ${selected ? "ring-4 ring-brand-red/30" : ""}`} data-drag-handle>
      <div contentEditable={false} className="rounded-lg bg-white p-4 ring-1 ring-gray-200">
        <ChartFigure chart={{ type: chartType, title, source, rows: grid }} preview />
      </div>

      {selected && editable ? (
        <div contentEditable={false} className="mt-2 space-y-3 rounded-lg bg-gray-50 p-4 ring-1 ring-gray-200">
          <div className="flex flex-wrap items-center gap-2">
            {CHART_TYPES.map((type) => (
              <button
                key={type}
                type="button"
                aria-pressed={chartType === type}
                onClick={() => updateAttributes({ chartType: type })}
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold transition ${
                  chartType === type ? "bg-gray-900 text-white" : "bg-white text-gray-600 ring-1 ring-gray-200 hover:text-gray-900"
                }`}
              >
                <i className={`fa-solid ${typeLabels[type].icon}`} aria-hidden="true" />
                {typeLabels[type].label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => deleteNode()}
              className="ms-auto inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold text-gray-600 ring-1 ring-gray-200 hover:bg-brand-light hover:text-brand-red"
            >
              <i className="fa-solid fa-trash" aria-hidden="true" />
              {tr("editor.chart.remove", "Supprimer le graphique")}
            </button>
          </div>
          <div className="grid gap-2 sm:grid-cols-2">
            <input
              value={title}
              onChange={(event) => updateAttributes({ title: event.target.value })}
              placeholder={tr("editor.chart.title", "Titre du graphique")}
              aria-label={tr("editor.chart.title", "Titre du graphique")}
              className="rounded-lg bg-white px-3 py-1.5 text-sm text-gray-900 outline-none ring-1 ring-gray-200 focus:ring-brand-red/40"
            />
            <input
              value={source}
              onChange={(event) => updateAttributes({ source: event.target.value })}
              placeholder={tr("editor.chart.source", "Source des données (ex. : Source : INSEED, 2024)")}
              aria-label={tr("editor.chart.sourceLabel", "Source des données")}
              className="rounded-lg bg-white px-3 py-1.5 text-sm text-gray-900 outline-none ring-1 ring-gray-200 focus:ring-brand-red/40"
            />
          </div>
          <p className="text-xs text-gray-500">
            {tr("editor.chart.hint", "Première ligne : intitulés. Première colonne : catégories (années, régions…). Colonnes suivantes : une série de valeurs chacune.")}
          </p>
          <div className="overflow-x-auto">
            <table className="border-collapse text-sm">
              <tbody>
                {grid.map((row, rowIndex) => (
                  <tr key={rowIndex}>
                    {row.map((cell, cellIndex) => (
                      <td key={cellIndex} className="p-0.5">
                        <input
                          value={cell}
                          onChange={(event) => setCell(rowIndex, cellIndex, event.target.value)}
                          aria-label={tr("editor.chart.cell", "Cellule") + ` ${rowIndex + 1}-${cellIndex + 1}`}
                          inputMode={rowIndex > 0 && cellIndex > 0 ? "decimal" : "text"}
                          className={`w-28 rounded-md px-2 py-1 outline-none ring-1 focus:ring-brand-red/40 ${
                            rowIndex === 0 || cellIndex === 0 ? "bg-gray-100 font-semibold ring-gray-200" : "bg-white ring-gray-200"
                          }`}
                        />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="button" className={small} onClick={() => setRows([...grid, Array.from({ length: columns }, () => "")])}>
              {tr("editor.chart.addRow", "+ catégorie")}
            </button>
            <button type="button" className={small} disabled={grid.length <= 2} onClick={() => setRows(grid.slice(0, -1))}>
              {tr("editor.chart.delRow", "− catégorie")}
            </button>
            <button type="button" className={small} disabled={columns >= 5} onClick={() => setRows(grid.map((row) => [...row, ""]))}>
              {tr("editor.chart.addSeries", "+ série")}
            </button>
            <button type="button" className={small} disabled={columns <= 2} onClick={() => setRows(grid.map((row) => row.slice(0, -1)))}>
              {tr("editor.chart.delSeries", "− série")}
            </button>
          </div>
        </div>
      ) : (
        <p contentEditable={false} className="mt-2 text-xs text-gray-400">
          {tr("editor.chart.clickHint", "Cliquez sur le graphique pour modifier ses données.")}
        </p>
      )}
    </NodeViewWrapper>
  );
}

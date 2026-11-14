import { Extension, Node, NodeViewWrapper, ReactNodeViewRenderer, type NodeViewProps } from "@tiptap/react";
import type { MouseEvent } from "react";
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

/** Citation mise en avant (grande citation centrée) : classe is-pullquote sur la citation. */
export const PullQuote = Extension.create({
  name: "pullQuote",
  addGlobalAttributes() {
    return [
      {
        types: ["blockquote"],
        attributes: {
          variant: {
            default: null,
            parseHTML: (element) => (element.classList.contains("is-pullquote") ? "pullquote" : null),
            renderHTML: (attributes) => (attributes.variant === "pullquote" ? { class: "is-pullquote" } : {}),
          },
        },
      },
    ];
  },
});

/* ------------------------------------------------------------------ */
/* Image légendée : position et taille réglables                       */
/* ------------------------------------------------------------------ */

export const IMAGE_ALIGNS = ["left", "center", "right", "wide"] as const;
export const IMAGE_SIZES = ["25", "33", "50", "66", "75", "100"] as const;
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

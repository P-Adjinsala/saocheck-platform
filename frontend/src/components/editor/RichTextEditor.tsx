import { useEffect, useRef, useState, type ChangeEvent, type ReactNode } from "react";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { Placeholder } from "@tiptap/extensions";
import Highlight from "@tiptap/extension-highlight";
import Subscript from "@tiptap/extension-subscript";
import Superscript from "@tiptap/extension-superscript";
import { TableKit } from "@tiptap/extension-table";
import { useTr } from "./useTr";
import { countWords, htmlToText } from "../../utils/html";
import { api, isApiError } from "../../services/api";
import { richTextStyles } from "../richTextStyles";
import { ChartBlock, FigureImage, PullQuote, TEXT_ALIGNS, TextAlignClass, VideoEmbed, type TextAlign } from "./editorExtensions";
import { emptyChart, parseVideoUrl } from "../../utils/richMedia";

/**
 * Éditeur de texte riche, sur le modèle de l'éditeur de WordPress (moteur TipTap / ProseMirror).
 *
 * « full » : paragraphes et titres (H2 à H4), gras, italique, souligné, barré, surligné, exposant,
 * indice, alignement, listes, citation et citation mise en avant, lien, séparateur, tableau,
 * images (position à gauche, à droite, centrée ou pleine largeur ; taille de 25 à 100 %).
 * « compact » : mise en forme du texte, listes et liens.
 * Avec allowEmbeds : vidéos (YouTube, Vimeo, Dailymotion, fichier .mp4) et graphiques (colonnes, barres, courbe)
 * saisis dans un petit tableau de données. Ils sont toujours relus s'ils figurent déjà dans le texte.
 *
 * Le HTML produit est nettoyé par l'API (liste blanche) puis affiché tel quel par le portail,
 * avec la même mise en forme que dans l'éditeur (components/richTextStyles.ts).
 */

interface RichTextEditorProps {
  value: string;
  onChange: (html: string) => void;
  placeholder?: string;
  variant?: "full" | "compact";
  minHeight?: number;
  ariaLabel: string;
  invalid?: boolean;
  /** Images dans le texte : envoi d'un fichier ou adresse web, glisser-déposer, texte alternatif obligatoire. */
  allowImages?: boolean;
  /** Vidéos et graphiques (cours, guides, articles). */
  allowEmbeds?: boolean;
  /** Compteur de mots sous la zone de saisie. */
  showWordCount?: boolean;
}

const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];

// Fonctions partagées avec le portail (affichage du HTML enregistré).
export { countWords, htmlToText };

/** Styles propres à la saisie : texte d'aide, cellule de tableau sélectionnée. */
const editingStyles = [
  "outline-none",
  "[&_p.is-editor-empty:first-child]:before:pointer-events-none [&_p.is-editor-empty:first-child]:before:float-left [&_p.is-editor-empty:first-child]:before:h-0 [&_p.is-editor-empty:first-child]:before:text-gray-400 [&_p.is-editor-empty:first-child]:before:content-[attr(data-placeholder)]",
  "[&_.selectedCell]:bg-brand-light/60 [&_table]:table-fixed",
].join(" ");

export default function RichTextEditor({
  value,
  onChange,
  placeholder,
  variant = "full",
  minHeight = 160,
  ariaLabel,
  invalid = false,
  allowImages = false,
  allowEmbeds = false,
  showWordCount = true,
}: RichTextEditorProps) {
  const tr = useTr();
  const full = variant === "full";
  const [panel, setPanel] = useState<"link" | "image" | "video" | null>(null);
  const [video, setVideo] = useState({ url: "", caption: "", error: "" });
  const [link, setLink] = useState("");
  const [image, setImage] = useState({ url: "", alt: "", caption: "" });
  const [imageError, setImageError] = useState("");
  const [uploading, setUploading] = useState(false);
  const [focused, setFocused] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  // Position où placer une image glissée dans le texte.
  const dropAt = useRef<number | null>(null);
  const changeRef = useRef(onChange);
  changeRef.current = onChange;

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3, 4] },
        code: false,
        codeBlock: false,
        link: { openOnClick: false, autolink: true, defaultProtocol: "https", HTMLAttributes: { target: null, rel: null } },
      }),
      Placeholder.configure({ placeholder: placeholder ?? "" }),
      Highlight,
      Subscript,
      Superscript,
      TextAlignClass,
      PullQuote,
      ...(full ? [TableKit.configure({ table: { resizable: false } })] : []),
      ...(allowImages ? [FigureImage] : []),
      // Toujours chargés : un texte qui contient déjà une vidéo ou un graphique les garde intacts.
      VideoEmbed,
      ChartBlock,
    ],
    content: value || "",
    shouldRerenderOnTransaction: true,
    editorProps: {
      attributes: {
        "aria-label": ariaLabel,
        "aria-multiline": "true",
        role: "textbox",
        class: `${richTextStyles} ${editingStyles} px-4 py-3 text-[0.9375rem] leading-7 text-gray-800`,
        style: `min-height:${minHeight}px`,
      },
      handleDrop: (view, event) => {
        const file = allowImages ? Array.from(event.dataTransfer?.files ?? []).find((item) => item.type.startsWith("image/")) : undefined;
        if (!file) return false;
        event.preventDefault();
        dropAt.current = view.posAtCoords({ left: event.clientX, top: event.clientY })?.pos ?? null;
        setImage({ url: "", alt: "", caption: "" });
        setPanel("image");
        void upload(file);
        return true;
      },
    },
    onUpdate: ({ editor: current }) => changeRef.current(current.isEmpty ? "" : current.getHTML()),
    onFocus: () => setFocused(true),
    onBlur: () => setFocused(false),
  });

  // Valeur changée de l'extérieur (chargement, bascule d'éditeur) : on la reprend sans perdre la saisie en cours.
  useEffect(() => {
    if (!editor || editor.isFocused) return;
    const current = editor.isEmpty ? "" : editor.getHTML();
    if ((value || "") !== current) editor.commands.setContent(value || "", { emitUpdate: false });
  }, [editor, value]);

  /* ---------- Lien ---------- */
  function openLink() {
    if (!editor) return;
    setLink((editor.getAttributes("link").href as string | undefined) ?? "");
    setPanel(panel === "link" ? null : "link");
  }
  function applyLink() {
    if (!editor) return;
    const url = link.trim();
    if (!url) editor.chain().focus().extendMarkRange("link").unsetLink().run();
    else editor.chain().focus().extendMarkRange("link").setLink({ href: /^(https?:|mailto:)/i.test(url) ? url : `https://${url}` }).run();
    setPanel(null);
  }

  /* ---------- Image ---------- */
  function openImage() {
    dropAt.current = null;
    setImage({ url: "", alt: "", caption: "" });
    setImageError("");
    setPanel(panel === "image" ? null : "image");
  }
  async function upload(file: File) {
    if (!IMAGE_TYPES.includes(file.type)) {
      setImageError(tr("editor.imageType", "Choisissez une image JPG, PNG, WEBP ou GIF."));
      return;
    }
    setImageError("");
    setUploading(true);
    try {
      const data = new FormData();
      data.append("file", file);
      const { url } = await api.post<{ url: string }>("/media/images", data);
      setImage((current) => ({ ...current, url }));
    } catch (failure) {
      setImageError(isApiError(failure, 422) ? failure.message : tr("editor.imageUploadFailed", "L'envoi de l'image a échoué. Réessayez."));
    } finally {
      setUploading(false);
    }
  }
  function handleFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (file) void upload(file);
  }
  function insertImage() {
    if (!editor) return;
    const url = image.url.trim();
    if (!/^https?:\/\/\S+$/i.test(url)) {
      setImageError(tr("editor.imageMissing", "Ajoutez une image : un fichier ou une adresse web (https://…)."));
      return;
    }
    if (!image.alt.trim()) {
      setImageError(tr("editor.altMissing", "Décrivez l'image en quelques mots (texte alternatif)."));
      return;
    }
    const node = { type: "figureImage", attrs: { src: url, alt: image.alt.trim(), caption: image.caption.trim(), align: "center", size: "100" } };
    const chain = editor.chain().focus();
    (dropAt.current !== null ? chain.insertContentAt(dropAt.current, node) : chain.insertContent(node)).run();
    dropAt.current = null;
    setPanel(null);
  }

  /* ---------- Vidéo et graphique ---------- */
  function openVideo() {
    setVideo({ url: "", caption: "", error: "" });
    setPanel(panel === "video" ? null : "video");
  }
  function insertVideo() {
    if (!editor) return;
    const source = parseVideoUrl(video.url);
    if (!source || source.kind === "link") {
      setVideo({ ...video, error: tr("editor.video.invalidUrl", "Collez l'adresse d'une vidéo YouTube, Vimeo ou Dailymotion, ou d'un fichier .mp4.") });
      return;
    }
    editor.chain().focus().insertContent({ type: "videoEmbed", attrs: { url: source.url, caption: video.caption.trim() } }).run();
    setPanel(null);
  }
  function insertChart() {
    if (!editor) return;
    const chart = emptyChart({ category: tr("editor.chart.category", "Catégorie"), series: tr("editor.chart.series", "Valeur") });
    editor.chain().focus().insertContent({ type: "chartBlock", attrs: { chartType: chart.type, title: "", source: "", rows: chart.rows } }).run();
    // Sélectionne le graphique inséré pour ouvrir directement sa saisie.
    const { from } = editor.state.selection;
    const before = editor.state.doc.resolve(from).nodeBefore;
    if (before?.type.name === "chartBlock") editor.commands.setNodeSelection(from - before.nodeSize);
  }

  if (!editor) return null;

  /* ---------- Alignement du texte ---------- */
  const blockType = editor.isActive("heading") ? "heading" : "paragraph";
  const currentAlign = (editor.getAttributes(blockType).textAlign as TextAlign | null) ?? "left";
  const setAlign = (align: TextAlign) =>
    editor
      .chain()
      .focus()
      .updateAttributes(blockType, { textAlign: align === "left" ? null : align })
      .run();

  /* ---------- Style de bloc ---------- */
  const block = editor.isActive("heading", { level: 2 })
    ? "h2"
    : editor.isActive("heading", { level: 3 })
      ? "h3"
      : editor.isActive("heading", { level: 4 })
        ? "h4"
        : "p";
  function setBlock(next: string) {
    if (!editor) return;
    const chain = editor.chain().focus();
    if (next === "p") chain.setParagraph().run();
    else chain.setHeading({ level: Number(next.slice(1)) as 2 | 3 | 4 }).run();
  }

  const quote = editor.isActive("blockquote");
  const quoteVariant: string | null = quote ? (editor.getAttributes("blockquote").variant ?? null) : null;
  const pullquote = quoteVariant === "pullquote";
  const callout = quote && quoteVariant !== null && quoteVariant !== "pullquote" ? quoteVariant : "";
  function toggleQuote(variant: "quote" | "pullquote") {
    if (!editor) return;
    if (quote && (variant === "pullquote" ? pullquote : quoteVariant === null)) {
      editor.chain().focus().lift("blockquote").run();
      return;
    }
    const chain = editor.chain().focus();
    if (!quote) chain.wrapIn("blockquote");
    chain.updateAttributes("blockquote", { variant: variant === "pullquote" ? "pullquote" : null }).run();
  }
  /** Encadré pédagogique (cours EMI) : étude de cas, exemple, exercice ou point important. */
  function setCallout(variant: string) {
    if (!editor) return;
    if (!variant) {
      if (callout) editor.chain().focus().lift("blockquote").run();
      return;
    }
    const chain = editor.chain().focus();
    if (!quote) chain.wrapIn("blockquote");
    chain.updateAttributes("blockquote", { variant }).run();
  }

  const inTable = full && editor.isActive("table");
  const words = countWords(editor.getText());

  return (
    <div
      className={`rounded-lg border bg-white transition ${
        invalid ? "border-brand-red/40 ring-2 ring-brand-red/20" : focused ? "border-brand-red/30 ring-2 ring-brand-red/10" : "border-gray-200"
      }`}
    >
      {/* Barre d'outils et panneaux : restent visibles en haut pendant la rédaction d'un long texte. */}
      <div className="sticky top-0 z-20 rounded-t-lg bg-white">
      {/* ===================== Barre d'outils ===================== */}
      <div role="toolbar" aria-label={tr("editor.toolbar", "Mise en forme")} className="flex flex-wrap items-center gap-0.5 rounded-t-lg border-b border-gray-100 bg-gray-50 px-2 py-1.5">
        {full && (
          <>
            <select
              value={block}
              onChange={(event) => setBlock(event.target.value)}
              aria-label={tr("editor.blockStyle", "Style du paragraphe")}
              className="mr-1 h-8 rounded-lg border-0 bg-white pl-2 pr-7 text-xs font-bold text-gray-800 outline-none ring-1 ring-gray-200 focus:ring-brand-red/40"
            >
              <option value="p">{tr("editor.paragraph", "Paragraphe")}</option>
              <option value="h2">{tr("editor.h2", "Titre 2")}</option>
              <option value="h3">{tr("editor.h3", "Titre 3")}</option>
              <option value="h4">{tr("editor.h4", "Titre 4")}</option>
            </select>
            <Sep />
          </>
        )}
        <Btn label={tr("editor.bold", "Gras (Ctrl+B)")} icon="fa-bold" on={editor.isActive("bold")} onClick={() => editor.chain().focus().toggleBold().run()} />
        <Btn label={tr("editor.italic", "Italique (Ctrl+I)")} icon="fa-italic" on={editor.isActive("italic")} onClick={() => editor.chain().focus().toggleItalic().run()} />
        <Btn label={tr("editor.underline", "Souligné (Ctrl+U)")} icon="fa-underline" on={editor.isActive("underline")} onClick={() => editor.chain().focus().toggleUnderline().run()} />
        <Btn label={tr("editor.strike", "Barré")} icon="fa-strikethrough" on={editor.isActive("strike")} onClick={() => editor.chain().focus().toggleStrike().run()} />
        {full && (
          <>
            <Btn label={tr("editor.rt.highlight", "Surligner")} icon="fa-highlighter" on={editor.isActive("highlight")} onClick={() => editor.chain().focus().toggleHighlight().run()} />
            <Btn label={tr("editor.superscript", "Exposant")} icon="fa-superscript" on={editor.isActive("superscript")} onClick={() => editor.chain().focus().toggleSuperscript().run()} />
            <Btn label={tr("editor.subscript", "Indice")} icon="fa-subscript" on={editor.isActive("subscript")} onClick={() => editor.chain().focus().toggleSubscript().run()} />
            <Sep />
            {TEXT_ALIGNS.map((align) => (
              <Btn
                key={align}
                label={
                  {
                    left: tr("editor.alignLeft", "Aligner à gauche"),
                    center: tr("editor.alignCenter", "Centrer"),
                    right: tr("editor.alignRight", "Aligner à droite"),
                    justify: tr("editor.justify", "Justifier"),
                  }[align]
                }
                icon={`fa-align-${align}`}
                on={currentAlign === align}
                onClick={() => setAlign(align)}
              />
            ))}
          </>
        )}
        <Sep />
        <Btn label={tr("editor.bullets", "Liste à puces")} icon="fa-list-ul" on={editor.isActive("bulletList")} onClick={() => editor.chain().focus().toggleBulletList().run()} />
        <Btn label={tr("editor.numbers", "Liste numérotée")} icon="fa-list-ol" on={editor.isActive("orderedList")} onClick={() => editor.chain().focus().toggleOrderedList().run()} />
        {full && (
          <>
            <Btn label={tr("editor.quote", "Citation")} icon="fa-quote-left" on={quote && quoteVariant === null} onClick={() => toggleQuote("quote")} />
            <Btn label={tr("editor.pullquote", "Citation mise en avant")} icon="fa-quote-right" on={pullquote} onClick={() => toggleQuote("pullquote")} />
            <select
              value={callout}
              onChange={(event) => setCallout(event.target.value)}
              aria-label={tr("editor.callout", "Encadré pédagogique")}
              title={tr("editor.callout", "Encadré pédagogique")}
              className="rounded-md border border-transparent bg-transparent px-1.5 py-1 text-xs font-semibold text-gray-600 outline-none hover:bg-white focus:ring-2 focus:ring-brand-red/20"
            >
              <option value="">{tr("editor.calloutNone", "Encadré…")}</option>
              <option value="case">{tr("editor.calloutCase", "Étude de cas")}</option>
              <option value="example">{tr("editor.calloutExample", "Exemple")}</option>
              <option value="exercise">{tr("editor.calloutExercise", "Exercice")}</option>
              <option value="tip">{tr("editor.calloutTip", "Point important")}</option>
            </select>
          </>
        )}
        <Sep />
        <Btn label={tr("editor.link", "Lien")} icon="fa-link" on={editor.isActive("link") || panel === "link"} onClick={openLink} />
        {allowImages && <Btn label={tr("editor.insertImage", "Insérer une image")} icon="fa-image" on={panel === "image"} onClick={openImage} />}
        {allowEmbeds && (
          <>
            <Btn label={tr("editor.insertVideo", "Insérer une vidéo")} icon="fa-video" on={panel === "video"} onClick={openVideo} />
            <Btn label={tr("editor.insertChart", "Insérer un graphique")} icon="fa-chart-column" onClick={insertChart} />
          </>
        )}
        {full && (
          <>
            <Btn
              label={tr("editor.table", "Insérer un tableau")}
              icon="fa-table"
              on={inTable}
              onClick={() => editor.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()}
            />
            <Btn label={tr("editor.separator", "Séparateur")} icon="fa-minus" onClick={() => editor.chain().focus().setHorizontalRule().run()} />
          </>
        )}
        <Btn label={tr("editor.clear", "Effacer la mise en forme")} icon="fa-text-slash" onClick={() => editor.chain().focus().unsetAllMarks().clearNodes().run()} />
        <span className="ml-auto flex items-center gap-0.5">
          <Btn label={tr("editor.undo", "Annuler (Ctrl+Z)")} icon="fa-rotate-left" disabled={!editor.can().undo()} onClick={() => editor.chain().focus().undo().run()} />
          <Btn label={tr("editor.redo", "Rétablir (Ctrl+Y)")} icon="fa-rotate-right" disabled={!editor.can().redo()} onClick={() => editor.chain().focus().redo().run()} />
        </span>
      </div>

      {/* Outils du tableau, quand le curseur est dedans */}
      {inTable && (
        <div className="flex flex-wrap items-center gap-1 border-b border-gray-100 bg-white px-3 py-1.5 text-xs">
          <span className="mr-1 font-bold text-gray-500">{tr("editor.tableTools", "Tableau :")}</span>
          <TableBtn onClick={() => editor.chain().focus().addRowAfter().run()}>{tr("editor.addRow", "+ ligne")}</TableBtn>
          <TableBtn onClick={() => editor.chain().focus().addColumnAfter().run()}>{tr("editor.addCol", "+ colonne")}</TableBtn>
          <TableBtn onClick={() => editor.chain().focus().deleteRow().run()}>{tr("editor.delRow", "− ligne")}</TableBtn>
          <TableBtn onClick={() => editor.chain().focus().deleteColumn().run()}>{tr("editor.delCol", "− colonne")}</TableBtn>
          <TableBtn onClick={() => editor.chain().focus().toggleHeaderRow().run()}>{tr("editor.headerRow", "Ligne d'en-tête")}</TableBtn>
          <TableBtn danger onClick={() => editor.chain().focus().deleteTable().run()}>
            {tr("editor.delTable", "Supprimer le tableau")}
          </TableBtn>
        </div>
      )}

      {/* Lien */}
      {panel === "link" && (
        <div className="flex flex-wrap items-center gap-2 border-b border-gray-100 bg-gray-50 px-3 py-2">
          <input
            type="url"
            autoFocus
            value={link}
            onChange={(event) => setLink(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault();
                applyLink();
              }
              if (event.key === "Escape") setPanel(null);
            }}
            placeholder="https://…"
            aria-label={tr("editor.linkUrl", "Adresse du lien")}
            className="min-w-0 flex-1 rounded-lg bg-white px-3 py-1.5 text-sm outline-none ring-1 ring-gray-200 focus:ring-brand-red/40"
          />
          <button type="button" onClick={applyLink} className="rounded-full bg-gray-900 px-3 py-1.5 text-xs font-bold text-white">
            {tr("editor.apply", "Appliquer")}
          </button>
          {editor.isActive("link") && (
            <button
              type="button"
              onClick={() => {
                editor.chain().focus().extendMarkRange("link").unsetLink().run();
                setPanel(null);
              }}
              className="rounded-full px-2 py-1.5 text-xs font-bold text-gray-500 hover:text-brand-red"
            >
              {tr("editor.unlink", "Retirer le lien")}
            </button>
          )}
        </div>
      )}

      {/* Image */}
      {panel === "image" && (
        <div className="space-y-3 border-b border-gray-100 bg-gray-50 px-3 py-3">
          <div className="flex flex-wrap items-center gap-2">
            <input ref={fileRef} type="file" accept={IMAGE_TYPES.join(",")} onChange={handleFile} className="hidden" />
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              disabled={uploading}
              className="inline-flex items-center gap-2 rounded-full bg-gray-900 px-3 py-1.5 text-xs font-bold text-white disabled:opacity-60"
            >
              <i className={`fa-solid ${uploading ? "fa-spinner fa-spin" : "fa-upload"}`} aria-hidden="true" />
              {uploading ? tr("editor.uploading", "Envoi de l'image…") : tr("editor.chooseFile", "Choisir un fichier")}
            </button>
            <span className="text-xs text-gray-400">{tr("editor.or", "ou")}</span>
            <input
              type="url"
              value={image.url}
              onChange={(event) => setImage({ ...image, url: event.target.value })}
              placeholder="https://…"
              aria-label={tr("editor.imageUrl", "Adresse de l'image")}
              className="min-w-0 flex-1 rounded-lg bg-white px-3 py-1.5 text-sm outline-none ring-1 ring-gray-200 focus:ring-brand-red/40"
            />
          </div>
          {image.url && <img src={image.url} alt="" className="max-h-40 rounded-lg ring-1 ring-gray-200" />}
          <div className="grid gap-2 sm:grid-cols-2">
            <input
              value={image.alt}
              onChange={(event) => setImage({ ...image, alt: event.target.value })}
              placeholder={tr("editor.altPlaceholder", "Description de l'image (obligatoire)")}
              aria-label={tr("editor.alt", "Texte alternatif")}
              className="rounded-lg bg-white px-3 py-1.5 text-sm outline-none ring-1 ring-gray-200 focus:ring-brand-red/40"
            />
            <input
              value={image.caption}
              onChange={(event) => setImage({ ...image, caption: event.target.value })}
              placeholder={tr("editor.captionPlaceholder", "Légende et crédit (facultatif)")}
              aria-label={tr("editor.caption", "Légende")}
              className="rounded-lg bg-white px-3 py-1.5 text-sm outline-none ring-1 ring-gray-200 focus:ring-brand-red/40"
            />
          </div>
          <p className="text-xs text-gray-500">
            {tr("editor.imageHint", "Après l'insertion, cliquez sur l'image pour la placer à gauche, à droite ou au centre, et choisir sa taille.")}
          </p>
          {imageError && <p className="text-xs font-semibold text-brand-red">{imageError}</p>}
          <div className="flex gap-2">
            <button type="button" onClick={insertImage} disabled={uploading} className="rounded-full bg-brand-red px-3 py-1.5 text-xs font-bold text-white disabled:opacity-60">
              {tr("editor.insert", "Insérer")}
            </button>
            <button type="button" onClick={() => setPanel(null)} className="rounded-full px-2 py-1.5 text-xs font-bold text-gray-500 hover:text-gray-900">
              {tr("editor.cancel", "Annuler")}
            </button>
          </div>
        </div>
      )}

      {/* Vidéo */}
      {panel === "video" && (
        <div className="space-y-3 border-b border-gray-100 bg-gray-50 px-3 py-3">
          <div className="grid gap-2 sm:grid-cols-2">
            <input
              type="url"
              autoFocus
              value={video.url}
              onChange={(event) => setVideo({ ...video, url: event.target.value, error: "" })}
              placeholder="https://www.youtube.com/watch?v=…"
              aria-label={tr("editor.video.url", "Adresse de la vidéo")}
              className="rounded-lg bg-white px-3 py-1.5 text-sm outline-none ring-1 ring-gray-200 focus:ring-brand-red/40"
            />
            <input
              value={video.caption}
              onChange={(event) => setVideo({ ...video, caption: event.target.value })}
              placeholder={tr("editor.video.caption", "Titre ou légende de la vidéo")}
              aria-label={tr("editor.video.caption", "Titre ou légende de la vidéo")}
              className="rounded-lg bg-white px-3 py-1.5 text-sm outline-none ring-1 ring-gray-200 focus:ring-brand-red/40"
            />
          </div>
          <p className="text-xs text-gray-500">
            {tr("editor.video.help", "YouTube, Vimeo, Dailymotion ou fichier .mp4 / .webm. Sur le site, la vidéo ne se charge qu'au clic du lecteur.")}
          </p>
          {video.error && <p className="text-xs font-semibold text-brand-red">{video.error}</p>}
          <div className="flex gap-2">
            <button type="button" onClick={insertVideo} className="rounded-full bg-brand-red px-3 py-1.5 text-xs font-bold text-white">
              {tr("editor.insert", "Insérer")}
            </button>
            <button type="button" onClick={() => setPanel(null)} className="rounded-full px-2 py-1.5 text-xs font-bold text-gray-500 hover:text-gray-900">
              {tr("editor.cancel", "Annuler")}
            </button>
          </div>
        </div>
      )}

      </div>

      <EditorContent editor={editor} />

      {showWordCount && (
        <div className="flex justify-end border-t border-gray-100 px-3 py-1.5 text-[0.6875rem] font-semibold text-gray-400">
          {words} {tr("editor.words", "mots")}
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Boutons                                                             */
/* ------------------------------------------------------------------ */

function Btn({ label, icon, on, disabled, onClick }: { label: string; icon: string; on?: boolean; disabled?: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      aria-pressed={on}
      disabled={disabled}
      // Ne pas retirer le focus de l'éditeur : la sélection reste en place.
      onMouseDown={(event) => event.preventDefault()}
      onClick={onClick}
      className={`flex h-8 w-8 items-center justify-center rounded-lg text-[0.8125rem] transition disabled:opacity-30 ${
        on ? "bg-gray-900 text-white" : "text-gray-600 hover:bg-white hover:text-gray-900 hover:shadow-sm"
      }`}
    >
      <i className={`fa-solid ${icon}`} aria-hidden="true" />
    </button>
  );
}

function Sep() {
  return <span className="mx-1 h-5 w-px bg-gray-200" aria-hidden="true" />;
}

function TableBtn({ children, danger, onClick }: { children: ReactNode; danger?: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      onMouseDown={(event) => event.preventDefault()}
      onClick={onClick}
      className={`rounded-full px-2.5 py-1 font-bold ring-1 transition ${
        danger ? "text-brand-red ring-brand-red/20 hover:bg-brand-light" : "text-gray-700 ring-gray-200 hover:bg-gray-50"
      }`}
    >
      {children}
    </button>
  );
}


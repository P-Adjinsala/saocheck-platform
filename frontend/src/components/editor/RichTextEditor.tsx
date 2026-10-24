import { useEffect, useRef, useState, type ClipboardEvent, type KeyboardEvent } from "react";
import { useTr } from "./useTr";

/**
 * Éditeur de texte riche léger (sans dépendance).
 * Produit du HTML simple : p, strong, em, u, s, h2, h3, blockquote, ul, ol, a.
 *
 * Important : avant d'afficher ce HTML sur le portail public, il doit être
 * nettoyé (par exemple avec DOMPurify) côté serveur ou côté client.
 */

type Command =
  | "bold"
  | "italic"
  | "underline"
  | "strikeThrough"
  | "insertUnorderedList"
  | "insertOrderedList"
  | "removeFormat"
  | "undo"
  | "redo"
  | "unlink";

interface RichTextEditorProps {
  value: string;
  onChange: (html: string) => void;
  placeholder?: string;
  /** "full" : titres, citation, listes, liens. "compact" : mise en forme du texte et listes. */
  variant?: "full" | "compact";
  minHeight?: number;
  ariaLabel: string;
  invalid?: boolean;
}

export function htmlToText(html: string): string {
  return html
    .replace(/<(br|\/p|\/h[1-6]|\/li|\/blockquote)[^>]*>/gi, " ")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/\s+/g, " ")
    .trim();
}

export function countWords(html: string): number {
  const text = htmlToText(html);
  return text ? text.split(" ").length : 0;
}

export default function RichTextEditor({
  value,
  onChange,
  placeholder,
  variant = "full",
  minHeight = 160,
  ariaLabel,
  invalid = false,
}: RichTextEditorProps) {
  const tr = useTr();
  const ref = useRef<HTMLDivElement>(null);
  const savedRange = useRef<Range | null>(null);
  const [active, setActive] = useState<Record<string, boolean>>({});
  const [block, setBlock] = useState("p");
  const [linkOpen, setLinkOpen] = useState(false);
  const [linkUrl, setLinkUrl] = useState("https://");
  const [focused, setFocused] = useState(false);

  // Synchronise le contenu affiché quand la valeur change de l'extérieur.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (el.innerHTML !== value && document.activeElement !== el) {
      el.innerHTML = value;
    }
  }, [value]);

  // Met à jour l'état des boutons selon la sélection.
  useEffect(() => {
    function refresh() {
      const el = ref.current;
      const selection = document.getSelection();
      if (!el || !selection || !selection.anchorNode || !el.contains(selection.anchorNode)) return;
      setActive({
        bold: document.queryCommandState("bold"),
        italic: document.queryCommandState("italic"),
        underline: document.queryCommandState("underline"),
        strikeThrough: document.queryCommandState("strikeThrough"),
        insertUnorderedList: document.queryCommandState("insertUnorderedList"),
        insertOrderedList: document.queryCommandState("insertOrderedList"),
      });
      setBlock(String(document.queryCommandValue("formatBlock") || "p").toLowerCase().replace(/[<>]/g, ""));
    }
    document.addEventListener("selectionchange", refresh);
    return () => document.removeEventListener("selectionchange", refresh);
  }, []);

  function emit() {
    const el = ref.current;
    if (!el) return;
    // Un éditeur vide renvoie une chaîne vide plutôt que « <br> ».
    const hasContent = Boolean(htmlToText(el.innerHTML)) || Boolean(el.querySelector("img"));
    onChange(hasContent ? el.innerHTML : "");
  }

  function run(command: Command) {
    ref.current?.focus();
    document.execCommand(command, false);
    emit();
  }

  function formatBlock(tag: "p" | "h2" | "h3" | "blockquote") {
    ref.current?.focus();
    const next = block === tag ? "p" : tag;
    document.execCommand("formatBlock", false, next.toUpperCase());
    emit();
  }

  function openLink() {
    const selection = document.getSelection();
    if (selection && selection.rangeCount > 0) savedRange.current = selection.getRangeAt(0).cloneRange();
    setLinkUrl("https://");
    setLinkOpen(true);
  }

  function applyLink() {
    const url = linkUrl.trim();
    ref.current?.focus();
    const selection = document.getSelection();
    if (savedRange.current && selection) {
      selection.removeAllRanges();
      selection.addRange(savedRange.current);
    }
    if (url && url !== "https://") {
      if (selection && selection.isCollapsed) {
        document.execCommand("insertHTML", false, `<a href="${url.replace(/"/g, "&quot;")}">${url}</a>`);
      } else {
        document.execCommand("createLink", false, url);
      }
    }
    setLinkOpen(false);
    emit();
  }

  // Collage en texte brut : évite d'importer les styles d'autres sites.
  function handlePaste(event: ClipboardEvent<HTMLDivElement>) {
    event.preventDefault();
    const text = event.clipboardData.getData("text/plain");
    document.execCommand("insertText", false, text);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (!(event.ctrlKey || event.metaKey)) return;
    const key = event.key.toLowerCase();
    if (key === "k") {
      event.preventDefault();
      openLink();
    }
  }

  const isEmpty = !htmlToText(value);
  const words = countWords(value);

  const Btn = ({
    label,
    icon,
    on,
    onClick,
  }: {
    label: string;
    icon: string;
    on?: boolean;
    onClick: () => void;
  }) => (
    <button
      type="button"
      title={label}
      aria-label={label}
      aria-pressed={on}
      onMouseDown={(e) => e.preventDefault()}
      onClick={onClick}
      className={`flex h-8 min-w-8 items-center justify-center rounded-lg px-1.5 text-xs transition ${
        on ? "bg-gray-900 text-white" : "text-gray-600 hover:bg-white hover:text-brand-red hover:shadow-sm"
      }`}
    >
      <i className={`fa-solid ${icon}`} aria-hidden="true" />
    </button>
  );

  const Sep = () => <span className="mx-1 h-5 w-px bg-gray-300" aria-hidden="true" />;

  return (
    <div
      className={`overflow-hidden rounded-2xl bg-white ring-1 transition ${
        invalid ? "ring-2 ring-brand-red/40" : focused ? "ring-2 ring-brand-red/25" : "ring-gray-200"
      }`}
    >
      {/* Barre d'outils */}
      <div role="toolbar" aria-label={tr("editor.toolbar", "Mise en forme")} className="flex flex-wrap items-center gap-0.5 border-b border-gray-100 bg-gray-50 px-2 py-1.5">
        {variant === "full" && (
          <>
            <Btn label={tr("editor.h2", "Titre de section")} icon="fa-heading" on={block === "h2"} onClick={() => formatBlock("h2")} />
            <button
              type="button"
              title={tr("editor.h3", "Sous-titre")}
              aria-label={tr("editor.h3", "Sous-titre")}
              aria-pressed={block === "h3"}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => formatBlock("h3")}
              className={`flex h-8 items-center justify-center rounded-lg px-2 text-[11px] font-extrabold transition ${
                block === "h3" ? "bg-gray-900 text-white" : "text-gray-600 hover:bg-white hover:text-brand-red hover:shadow-sm"
              }`}
            >
              H3
            </button>
            <Btn label={tr("editor.quote", "Citation")} icon="fa-quote-right" on={block === "blockquote"} onClick={() => formatBlock("blockquote")} />
            <Sep />
          </>
        )}
        <Btn label={`${tr("editor.bold", "Gras")} (Ctrl+B)`} icon="fa-bold" on={active.bold} onClick={() => run("bold")} />
        <Btn label={`${tr("editor.italic", "Italique")} (Ctrl+I)`} icon="fa-italic" on={active.italic} onClick={() => run("italic")} />
        <Btn label={`${tr("editor.underline", "Souligné")} (Ctrl+U)`} icon="fa-underline" on={active.underline} onClick={() => run("underline")} />
        <Btn label={tr("editor.strike", "Barré")} icon="fa-strikethrough" on={active.strikeThrough} onClick={() => run("strikeThrough")} />
        <Sep />
        <Btn label={tr("editor.bullets", "Liste à puces")} icon="fa-list-ul" on={active.insertUnorderedList} onClick={() => run("insertUnorderedList")} />
        <Btn label={tr("editor.numbers", "Liste numérotée")} icon="fa-list-ol" on={active.insertOrderedList} onClick={() => run("insertOrderedList")} />
        <Sep />
        <Btn label={`${tr("editor.link", "Lien")} (Ctrl+K)`} icon="fa-link" onClick={openLink} />
        <Btn label={tr("editor.unlink", "Retirer le lien")} icon="fa-link-slash" onClick={() => run("unlink")} />
        <Btn label={tr("editor.clear", "Effacer la mise en forme")} icon="fa-text-slash" onClick={() => run("removeFormat")} />
        <span className="ml-auto flex items-center gap-0.5">
          <Btn label={tr("editor.undo", "Annuler")} icon="fa-rotate-left" onClick={() => run("undo")} />
          <Btn label={tr("editor.redo", "Rétablir")} icon="fa-rotate-right" onClick={() => run("redo")} />
        </span>
      </div>

      {/* Saisie d'un lien */}
      {linkOpen && (
        <div className="flex items-center gap-2 border-b border-gray-100 bg-brand-light/60 px-3 py-2">
          <i className="fa-solid fa-link text-xs text-brand-red" aria-hidden="true" />
          <input
            autoFocus
            type="url"
            value={linkUrl}
            onChange={(e) => setLinkUrl(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                applyLink();
              }
              if (e.key === "Escape") setLinkOpen(false);
            }}
            aria-label={tr("editor.linkUrl", "Adresse du lien")}
            className="min-w-0 flex-1 rounded-lg bg-white px-3 py-1.5 text-sm outline-none ring-1 ring-gray-200 focus:ring-brand-red/40"
          />
          <button type="button" onClick={applyLink} className="rounded-full bg-brand-red px-3 py-1.5 text-xs font-bold text-white">
            {tr("editor.apply", "Appliquer")}
          </button>
          <button type="button" onClick={() => setLinkOpen(false)} className="rounded-full px-2 py-1.5 text-xs font-bold text-gray-500 hover:text-gray-900">
            {tr("editor.cancel", "Annuler")}
          </button>
        </div>
      )}

      {/* Zone de saisie */}
      <div className="relative">
        {isEmpty && !focused && placeholder && (
          <p className="pointer-events-none absolute left-4 top-3 text-sm text-gray-400">{placeholder}</p>
        )}
        <div
          ref={ref}
          role="textbox"
          aria-multiline="true"
          aria-label={ariaLabel}
          contentEditable
          suppressContentEditableWarning
          onInput={emit}
          onBlur={() => {
            setFocused(false);
            emit();
          }}
          onFocus={() => setFocused(true)}
          onPaste={handlePaste}
          onKeyDown={handleKeyDown}
          style={{ minHeight }}
          className="max-w-none px-4 py-3 text-[15px] leading-7 text-gray-800 outline-none [&_a]:font-semibold [&_a]:text-brand-red [&_a]:underline [&_blockquote]:my-3 [&_blockquote]:border-l-4 [&_blockquote]:border-brand-red [&_blockquote]:bg-brand-light/50 [&_blockquote]:px-4 [&_blockquote]:py-2 [&_blockquote]:italic [&_h2]:mb-2 [&_h2]:mt-4 [&_h2]:font-display [&_h2]:text-xl [&_h2]:font-bold [&_h2]:text-gray-900 [&_h3]:mb-1 [&_h3]:mt-3 [&_h3]:font-display [&_h3]:text-lg [&_h3]:font-bold [&_h3]:text-gray-900 [&_li]:my-1 [&_ol]:list-decimal [&_ol]:pl-6 [&_p]:my-2 [&_ul]:list-disc [&_ul]:pl-6"
        />
      </div>

      <div className="flex justify-end border-t border-gray-100 px-3 py-1.5 text-[11px] font-semibold text-gray-400">
        {words} {tr("editor.words", "mots")}
      </div>
    </div>
  );
}

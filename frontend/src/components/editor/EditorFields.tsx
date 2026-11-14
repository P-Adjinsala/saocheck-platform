import { useRef, useState, type ChangeEvent, type ReactNode } from "react";
import { useTr } from "./useTr";
import { api, isApiError } from "../../services/api";

/* Champs réutilisables de l'espace d'édition. */

export const inputCls =
  "w-full rounded-lg border border-transparent bg-gray-100 px-4 py-3 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:bg-white focus:ring-2 focus:ring-brand-red/20";
export const invalidCls = "bg-brand-light ring-2 ring-brand-red/30";

/* ------------------------------------------------------------------ */
/* Section de formulaire                                               */
/* ------------------------------------------------------------------ */

export function EditorSection({
  id,
  icon,
  title,
  hint,
  done,
  required,
  children,
}: {
  id: string;
  icon: string;
  title: string;
  hint?: string;
  done?: boolean;
  required?: boolean;
  children: ReactNode;
}) {
  const tr = useTr();
  return (
    <section id={id} className="scroll-mt-24 rounded-xl bg-white p-6 ring-1 ring-gray-200 sm:p-7">
      <header className="flex items-start gap-4">
        <span
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-lg transition-colors ${
            done ? "bg-brand-red text-white shadow-md shadow-brand-red/25" : "bg-gray-100 text-gray-500"
          }`}
        >
          <i className={`fa-solid ${done ? "fa-check" : icon}`} aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="flex flex-wrap items-center gap-2 font-display text-lg font-bold tracking-tight text-gray-900">
            {title}
            {required && (
              <span className="rounded-full bg-brand-light px-2 py-0.5 text-[0.625rem] font-bold uppercase tracking-wider text-brand-red">
                {tr("editor.required", "Obligatoire")}
              </span>
            )}
          </h2>
          {hint && <p className="mt-0.5 text-xs leading-5 text-gray-500">{hint}</p>}
        </div>
      </header>
      <div className="mt-5 space-y-5">{children}</div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Libellé + champ                                                     */
/* ------------------------------------------------------------------ */

export function Field({
  label,
  hint,
  counter,
  error,
  children,
  className = "",
}: {
  label: string;
  hint?: string;
  counter?: string;
  error?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <label className={`block ${className}`}>
      <span className="flex items-center justify-between gap-3 text-sm font-semibold text-gray-700">
        {label}
        {counter && <span className="text-[0.6875rem] font-semibold tabular-nums text-gray-400">{counter}</span>}
      </span>
      {hint && <span className="mt-0.5 block text-xs text-gray-400">{hint}</span>}
      <span className="mt-2 block">{children}</span>
      {error && <span className="mt-1.5 block text-xs font-semibold text-brand-red">{error}</span>}
    </label>
  );
}

/* ------------------------------------------------------------------ */
/* Interrupteur                                                        */
/* ------------------------------------------------------------------ */

export function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (value: boolean) => void; label: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="inline-flex items-center gap-3 text-sm font-semibold text-gray-700"
    >
      <span className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors duration-300 ${checked ? "bg-brand-red" : "bg-gray-300"}`}>
        <span className={`inline-block h-4 w-4 rounded-full bg-white shadow transition-transform duration-300 ${checked ? "translate-x-6" : "translate-x-1"}`} />
      </span>
      {label}
    </button>
  );
}

/* ------------------------------------------------------------------ */
/* Liste de textes (étapes, éléments de liste)                         */
/* ------------------------------------------------------------------ */

export function StringListEditor({
  items,
  onChange,
  addLabel,
  placeholder,
  numbered = false,
  multiline = false,
}: {
  items: string[];
  onChange: (items: string[]) => void;
  addLabel: string;
  placeholder?: string;
  numbered?: boolean;
  multiline?: boolean;
}) {
  const tr = useTr();
  const update = (index: number, value: string) => onChange(items.map((item, i) => (i === index ? value : item)));
  const move = (index: number, delta: number) => {
    const target = index + delta;
    if (target < 0 || target >= items.length) return;
    const copy = [...items];
    [copy[index], copy[target]] = [copy[target], copy[index]];
    onChange(copy);
  };

  return (
    <div className="space-y-2">
      {items.map((item, index) => (
        <div key={index} className="group flex items-start gap-2">
          <span
            className={`mt-2.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[0.6875rem] font-bold ${
              numbered ? "bg-gray-900 text-white" : "bg-gray-100 text-gray-400"
            }`}
          >
            {numbered ? index + 1 : <i className="fa-solid fa-circle text-[0.3125rem]" aria-hidden="true" />}
          </span>
          {multiline ? (
            <textarea
              rows={2}
              value={item}
              onChange={(e) => update(index, e.target.value)}
              placeholder={placeholder}
              className={`${inputCls} resize-y`}
            />
          ) : (
            <input value={item} onChange={(e) => update(index, e.target.value)} placeholder={placeholder} className={inputCls} />
          )}
          <div className="mt-1.5 flex shrink-0 flex-col opacity-60 transition group-hover:opacity-100 sm:flex-row">
            <IconBtn label={tr("editor.moveUp", "Monter")} icon="fa-arrow-up" disabled={index === 0} onClick={() => move(index, -1)} />
            <IconBtn label={tr("editor.moveDown", "Descendre")} icon="fa-arrow-down" disabled={index === items.length - 1} onClick={() => move(index, 1)} />
            <IconBtn label={tr("editor.remove", "Retirer")} icon="fa-xmark" danger onClick={() => onChange(items.filter((_, i) => i !== index))} />
          </div>
        </div>
      ))}
      <AddButton label={addLabel} onClick={() => onChange([...items, ""])} />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Répéteur générique (sources, preuves, corrections, parties…)        */
/* ------------------------------------------------------------------ */

export function Repeater<T>({
  items,
  onChange,
  create,
  itemTitle,
  addLabel,
  emptyText,
  render,
}: {
  items: T[];
  onChange: (items: T[]) => void;
  create: () => T;
  itemTitle: (item: T, index: number) => string;
  addLabel: string;
  emptyText?: string;
  render: (item: T, update: (patch: Partial<T>) => void, index: number) => ReactNode;
}) {
  const tr = useTr();
  const [open, setOpen] = useState<number | null>(items.length ? 0 : null);

  const update = (index: number, patch: Partial<T>) => onChange(items.map((item, i) => (i === index ? { ...item, ...patch } : item)));
  const move = (index: number, delta: number) => {
    const target = index + delta;
    if (target < 0 || target >= items.length) return;
    const copy = [...items];
    [copy[index], copy[target]] = [copy[target], copy[index]];
    onChange(copy);
    setOpen(target);
  };

  return (
    <div className="space-y-3">
      {items.length === 0 && emptyText && (
        <p className="rounded-lg border-2 border-dashed border-gray-200 px-4 py-5 text-center text-sm text-gray-400">{emptyText}</p>
      )}
      {items.map((item, index) => {
        const isOpen = open === index;
        return (
          <div key={index} className={`overflow-hidden rounded-lg ring-1 transition ${isOpen ? "bg-gray-50 ring-gray-300" : "bg-white ring-gray-200 hover:ring-gray-300"}`}>
            <div className="flex items-center gap-3 px-4 py-3">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-gray-900 text-[0.6875rem] font-bold text-white">{index + 1}</span>
              <button
                type="button"
                onClick={() => setOpen(isOpen ? null : index)}
                aria-expanded={isOpen}
                className="min-w-0 flex-1 truncate text-left text-sm font-semibold text-gray-800"
              >
                {itemTitle(item, index) || <span className="text-gray-400">{tr("editor.untitled", "Sans titre")}</span>}
              </button>
              <IconBtn label={tr("editor.moveUp", "Monter")} icon="fa-arrow-up" disabled={index === 0} onClick={() => move(index, -1)} />
              <IconBtn label={tr("editor.moveDown", "Descendre")} icon="fa-arrow-down" disabled={index === items.length - 1} onClick={() => move(index, 1)} />
              <IconBtn
                label={tr("editor.remove", "Retirer")}
                icon="fa-trash-can"
                danger
                onClick={() => {
                  onChange(items.filter((_, i) => i !== index));
                  setOpen(null);
                }}
              />
              <button
                type="button"
                onClick={() => setOpen(isOpen ? null : index)}
                aria-label={isOpen ? tr("editor.collapse", "Replier") : tr("editor.expand", "Déplier")}
                className="flex h-8 w-8 items-center justify-center rounded-full text-gray-400 transition hover:bg-white hover:text-gray-900"
              >
                <i className={`fa-solid fa-chevron-down text-xs transition-transform duration-300 ${isOpen ? "rotate-180" : ""}`} aria-hidden="true" />
              </button>
            </div>
            {isOpen && <div className="space-y-4 border-t border-gray-200 px-4 pb-5 pt-4">{render(item, (patch) => update(index, patch), index)}</div>}
          </div>
        );
      })}
      <AddButton
        label={addLabel}
        onClick={() => {
          onChange([...items, create()]);
          setOpen(items.length);
        }}
      />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Image : adresse web ou fichier envoyé à l'API, texte alternatif,    */
/* légende, crédit                                                     */
/* ------------------------------------------------------------------ */

export interface ImageValue {
  url: string;
  alt: string;
  caption?: string;
  credit?: string;
}

export function ImageField({
  value,
  onChange,
  withCaption = true,
  altRequired = true,
  compact = false,
}: {
  value: ImageValue;
  onChange: (value: ImageValue) => void;
  withCaption?: boolean;
  altRequired?: boolean;
  /** Version étroite (colonne latérale) : l'image, puis sa description une fois choisie. */
  compact?: boolean;
}) {
  const tr = useTr();
  const inputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState("");
  const [uploading, setUploading] = useState(false);

  // L'image est envoyée à l'API, qui renvoie son adresse publique : le portail et les données
  // ClaimReview ont besoin d'une adresse web, pas d'un fichier intégré à l'article.
  async function handleFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size > 5 * 1024 * 1024) {
      setError(tr("editor.imageInvalid", "Image JPG, PNG ou WEBP de 5 Mo maximum."));
      return;
    }
    setError("");
    setUploading(true);
    try {
      const data = new FormData();
      data.append("file", file);
      const { url } = await api.post<{ url: string }>("/media/images", data);
      onChange({ ...value, url });
    } catch (failure) {
      setError(isApiError(failure, 422) ? failure.message : tr("editor.imageUploadFailed", "L'envoi de l'image a échoué. Réessayez."));
    } finally {
      setUploading(false);
    }
  }

  if (compact) {
    return (
      <div className="space-y-2">
        <div className="relative flex aspect-[16/10] items-center justify-center overflow-hidden rounded-lg bg-gray-100 ring-1 ring-gray-200">
          {value.url ? (
            <>
              <img src={value.url} alt={value.alt} className="h-full w-full object-cover" />
              <button
                type="button"
                onClick={() => onChange({ ...value, url: "" })}
                aria-label={tr("editor.removeImage", "Retirer l'image")}
                className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-gray-700 shadow transition hover:bg-brand-red hover:text-white"
              >
                <i className="fa-solid fa-xmark text-xs" aria-hidden="true" />
              </button>
            </>
          ) : (
            <button
              type="button"
              disabled={uploading}
              onClick={() => inputRef.current?.click()}
              className="flex h-full w-full flex-col items-center justify-center gap-2 text-gray-400 transition hover:bg-brand-light hover:text-brand-red disabled:cursor-wait"
            >
              <i className={`fa-solid ${uploading ? "fa-spinner fa-spin" : "fa-image"} text-2xl`} aria-hidden="true" />
              <span className="text-xs font-bold">
                {uploading ? tr("editor.uploading", "Envoi de l'image…") : tr("editor.setFeatured", "Définir l'image à la une")}
              </span>
            </button>
          )}
          <input ref={inputRef} type="file" accept="image/png,image/jpeg,image/webp" onChange={handleFile} className="hidden" />
        </div>
        {value.url && (
          <input
            value={value.alt}
            onChange={(e) => onChange({ ...value, alt: e.target.value })}
            placeholder={tr("editor.altPlaceholder", "Description de l'image (obligatoire)")}
            aria-label={tr("editor.altText", "Texte alternatif")}
            className={`${inputCls} ${altRequired && !value.alt.trim() ? invalidCls : ""}`}
          />
        )}
        {error && <p className="text-xs font-semibold text-brand-red">{error}</p>}
      </div>
    );
  }

  return (
    <div className="grid gap-4 sm:grid-cols-[11.25rem_minmax(0,1fr)]">
      <div className="relative flex aspect-[4/3] items-center justify-center overflow-hidden rounded-lg bg-gray-100 ring-1 ring-gray-200">
        {value.url ? (
          <>
            <img src={value.url} alt={value.alt} className="h-full w-full object-cover" />
            <button
              type="button"
              onClick={() => onChange({ ...value, url: "" })}
              aria-label={tr("editor.removeImage", "Retirer l'image")}
              className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-gray-700 shadow transition hover:bg-brand-red hover:text-white"
            >
              <i className="fa-solid fa-xmark text-xs" aria-hidden="true" />
            </button>
          </>
        ) : (
          <button
            type="button"
            disabled={uploading}
            onClick={() => inputRef.current?.click()}
            className="flex h-full w-full flex-col items-center justify-center gap-2 text-gray-400 transition hover:bg-brand-light hover:text-brand-red disabled:cursor-wait"
          >
            <i className={`fa-solid ${uploading ? "fa-spinner fa-spin" : "fa-image"} text-2xl`} aria-hidden="true" />
            <span className="text-xs font-bold">
              {uploading ? tr("editor.uploading", "Envoi de l'image…") : tr("editor.chooseImage", "Choisir une image")}
            </span>
          </button>
        )}
        <input ref={inputRef} type="file" accept="image/png,image/jpeg,image/webp" onChange={handleFile} className="hidden" />
      </div>
      <div className="space-y-3">
        <Field label={tr("editor.imageUrl", "Adresse de l'image")}>
          <input
            type="url"
            value={value.url}
            onChange={(e) => onChange({ ...value, url: e.target.value.trim() })}
            placeholder="https://…"
            className={inputCls}
          />
        </Field>
        <Field
          label={`${tr("editor.altText", "Texte alternatif")}${altRequired && value.url ? " *" : ""}`}
          hint={tr("editor.altHint", "Décrit l'image pour les personnes malvoyantes.")}
          error={error}
        >
          <input
            value={value.alt}
            onChange={(e) => onChange({ ...value, alt: e.target.value })}
            className={`${inputCls} ${altRequired && value.url && !value.alt.trim() ? invalidCls : ""}`}
          />
        </Field>
        {withCaption && (
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label={tr("editor.caption", "Légende")}>
              <input value={value.caption ?? ""} onChange={(e) => onChange({ ...value, caption: e.target.value })} className={inputCls} />
            </Field>
            <Field label={tr("editor.credit", "Crédit")}>
              <input value={value.credit ?? ""} onChange={(e) => onChange({ ...value, credit: e.target.value })} className={inputCls} />
            </Field>
          </div>
        )}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Petits boutons                                                      */
/* ------------------------------------------------------------------ */

export function IconBtn({ label, icon, onClick, disabled, danger }: { label: string; icon: string; onClick: () => void; disabled?: boolean; danger?: boolean }) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs transition disabled:pointer-events-none disabled:opacity-30 ${
        danger ? "text-gray-400 hover:bg-brand-red hover:text-white" : "text-gray-400 hover:bg-white hover:text-gray-900 hover:shadow-sm"
      }`}
    >
      <i className={`fa-solid ${icon}`} aria-hidden="true" />
    </button>
  );
}

export function AddButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-bold text-brand-red border border-dashed border-brand-red/40 transition hover:bg-brand-light"
    >
      <i className="fa-solid fa-plus" aria-hidden="true" />
      {label}
    </button>
  );
}

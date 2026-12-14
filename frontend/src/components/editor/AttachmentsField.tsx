import { useEffect, useRef, useState, type ChangeEvent, type DragEvent } from "react";
import { useTr } from "./useTr";
import { inputCls } from "./EditorFields";
import { isApiError } from "../../services/api";
import { uploadDocument, type Attachment } from "../../services/editorial";

/*
 * Documents téléchargeables d'un rapport ou d'un cours EMI (PDF ou Word .docx).
 * Chaque fichier est envoyé à l'API, qui vérifie son contenu réel et renvoie son adresse ;
 * le titre affiché aux visiteurs se modifie ici, l'ordre de la liste est celui du portail.
 */

const MAX_FILES = 20;
const MAX_MB = 20;
const ACCEPT = ".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document";

function formatSize(bytes: number): string {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} Ko`;
  return `${(bytes / (1024 * 1024)).toFixed(1).replace(".", ",")} Mo`;
}

const FORMAT_META: Record<Attachment["format"], { icon: string; label: string; tone: string }> = {
  pdf: { icon: "fa-file-pdf", label: "PDF", tone: "bg-brand-light text-brand-red" },
  docx: { icon: "fa-file-word", label: "Word", tone: "bg-gray-900 text-white" },
};

export default function AttachmentsField({ value, onChange }: { value: Attachment[]; onChange: (value: Attachment[]) => void }) {
  const tr = useTr();
  const input = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(0);
  const [error, setError] = useState("");
  const [over, setOver] = useState(false);
  // Les envois se terminent après d'autres modifications : on part toujours de la dernière liste.
  const latest = useRef(value);
  useEffect(() => {
    latest.current = value;
  }, [value]);

  async function add(files: File[]) {
    setError("");
    const room = MAX_FILES - latest.current.length;
    if (room <= 0) {
      setError(tr("editor.docs.tooMany", "20 documents au maximum."));
      return;
    }
    const accepted = files.slice(0, room).filter((file) => {
      const ok = /\.(pdf|docx)$/i.test(file.name) && file.size <= MAX_MB * 1024 * 1024;
      if (!ok) setError(tr("editor.docs.invalid", "Documents PDF ou Word (.docx) de 20 Mo maximum."));
      return ok;
    });
    for (const file of accepted) {
      setUploading((count) => count + 1);
      try {
        const document = await uploadDocument(file);
        latest.current = [...latest.current, document];
        onChange(latest.current);
      } catch (failure) {
        setError(isApiError(failure, 422) ? failure.message : tr("editor.docs.failed", "L'envoi du document a échoué. Réessayez."));
      } finally {
        setUploading((count) => count - 1);
      }
    }
  }

  function onPick(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? []);
    event.target.value = "";
    void add(files);
  }

  function onDrop(event: DragEvent<HTMLButtonElement>) {
    event.preventDefault();
    setOver(false);
    void add(Array.from(event.dataTransfer.files));
  }

  const update = (index: number, values: Partial<Attachment>) => onChange(value.map((item, i) => (i === index ? { ...item, ...values } : item)));
  const move = (index: number, offset: number) => {
    const next = [...value];
    const [moved] = next.splice(index, 1);
    next.splice(index + offset, 0, moved);
    onChange(next);
  };

  return (
    <div className="space-y-3">
      {value.length > 0 && (
        <ul className="space-y-2">
          {value.map((item, index) => {
            const meta = FORMAT_META[item.format];
            return (
              <li key={item.url} className="flex items-center gap-3 rounded-lg bg-white p-3 ring-1 ring-gray-200">
                <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-lg ${meta.tone}`}>
                  <i className={`fa-solid ${meta.icon}`} aria-hidden="true" />
                </span>
                <div className="min-w-0 flex-1">
                  <input
                    value={item.name}
                    maxLength={200}
                    onChange={(e) => update(index, { name: e.target.value })}
                    onBlur={() => !item.name.trim() && update(index, { name: tr("editor.docs.untitled", "Document") })}
                    aria-label={tr("editor.docs.title", "Titre affiché aux visiteurs")}
                    className={`${inputCls} py-2 font-semibold`}
                  />
                  <p className="mt-1 px-1 text-[0.6875rem] font-semibold uppercase tracking-wider text-gray-400">
                    {meta.label} · {formatSize(item.size)}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-1">
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={tr("editor.docs.open", "Télécharger pour vérifier")}
                    title={tr("editor.docs.open", "Télécharger pour vérifier")}
                    className="flex h-8 w-8 items-center justify-center rounded-full text-gray-400 transition hover:bg-gray-100 hover:text-gray-900"
                  >
                    <i className="fa-solid fa-download text-xs" aria-hidden="true" />
                  </a>
                  <button
                    type="button"
                    disabled={index === 0}
                    onClick={() => move(index, -1)}
                    aria-label={tr("editor.moveUp", "Monter")}
                    className="flex h-8 w-8 items-center justify-center rounded-full text-gray-400 transition hover:bg-gray-100 hover:text-gray-900 disabled:opacity-30"
                  >
                    <i className="fa-solid fa-arrow-up text-xs" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    disabled={index === value.length - 1}
                    onClick={() => move(index, 1)}
                    aria-label={tr("editor.moveDown", "Descendre")}
                    className="flex h-8 w-8 items-center justify-center rounded-full text-gray-400 transition hover:bg-gray-100 hover:text-gray-900 disabled:opacity-30"
                  >
                    <i className="fa-solid fa-arrow-down text-xs" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onChange(value.filter((_, i) => i !== index))}
                    aria-label={tr("editor.docs.remove", "Retirer le document")}
                    className="flex h-8 w-8 items-center justify-center rounded-full text-gray-400 transition hover:bg-brand-light hover:text-brand-red"
                  >
                    <i className="fa-solid fa-trash-can text-xs" aria-hidden="true" />
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <button
        type="button"
        onClick={() => input.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          setOver(true);
        }}
        onDragLeave={() => setOver(false)}
        onDrop={onDrop}
        disabled={value.length >= MAX_FILES}
        className={`flex w-full flex-col items-center justify-center gap-1 rounded-xl border-2 border-dashed px-4 py-6 text-center transition disabled:opacity-50 ${
          over ? "border-brand-red bg-brand-light/50" : "border-gray-200 hover:border-gray-900"
        }`}
      >
        <span className="flex items-center gap-2 text-sm font-bold text-gray-700">
          <i className={`fa-solid ${uploading ? "fa-spinner fa-spin" : "fa-file-arrow-up"}`} aria-hidden="true" />
          {uploading ? tr("editor.docs.uploading", "Envoi en cours…") : tr("editor.docs.add", "Ajouter des documents")}
        </span>
        <span className="text-xs text-gray-400">{tr("editor.docs.hint", "PDF ou Word (.docx), 20 Mo maximum par fichier. Glissez-déposez ou cliquez.")}</span>
      </button>
      <input ref={input} type="file" accept={ACCEPT} multiple onChange={onPick} className="hidden" />
      {error && (
        <p role="alert" className="text-sm font-semibold text-brand-red">
          {error}
        </p>
      )}
    </div>
  );
}

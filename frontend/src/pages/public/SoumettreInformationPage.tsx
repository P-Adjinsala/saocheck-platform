import { useEffect, useRef, useState } from "react";
import type { DragEvent, FormEvent, ReactNode } from "react";
import { Link } from "react-router-dom";
import { Reveal } from "../../components/public/motion";
import PublicLayout from "../../components/public/PublicLayout";
import { ArrowRightIcon } from "../../components/public/ui";
import usePageTitle from "../../components/public/usePageTitle";
import { ROUTES } from "../../constants/editorial";
import { usePortalCommon } from "../../content/public/common";
import { PLATFORMS, soumettreContent } from "../../content/public/soumettre";
import { useLocalized } from "../../i18n/localized";
import { api } from "../../services/api";

type Status = "idle" | "sending" | "success" | "error";

// Limites côté navigateur. Le serveur doit les appliquer lui aussi (type, taille, nombre).
const MAX_FILES = 5;
const MAX_FILE_MB = 10;
const ACCEPTED_TYPES = "image/*,application/pdf,video/*";

interface SubmissionForm {
  name: string;
  email: string;
  phone: string;
  url: string;
  platform: string;
  approximateDate: string;
  claim: string;
  reason: string;
  extra: string;
  consent: boolean;
  website: string; // champ piège anti-spam : doit rester vide
}

const initialForm: SubmissionForm = {
  name: "",
  email: "",
  phone: "",
  url: "",
  platform: "",
  approximateDate: "",
  claim: "",
  reason: "",
  extra: "",
  consent: false,
  website: "",
};

const labelClass = "mb-1 block text-xs font-medium text-gray-700";
const fieldClass =
  "w-full rounded-md border border-transparent bg-gray-100 px-3 py-2 text-sm text-gray-900 placeholder:text-gray-400 outline-none transition focus:border-brand-red focus:bg-white focus:ring-2 focus:ring-brand-red/20";

function Field({
  id,
  label,
  hint,
  className = "",
  children,
}: {
  id: string;
  label: string;
  hint?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={className}>
      <label htmlFor={id} className={labelClass}>
        {label} {hint && <span className="font-normal text-gray-500">({hint})</span>}
      </label>
      {children}
    </div>
  );
}

/* Icônes des étapes de traitement, dans l'ordre des textes de content/public/soumettre.ts. */
const STEP_ICONS = [
  <path key="send" d="M12 16V4M7 9l5-5 5 5M5 20h14" />,
  <g key="review">
    <circle cx="11" cy="11" r="7" />
    <path d="m20 20-3.5-3.5" />
  </g>,
  <path key="publish" d="m5 12 4 4L19 7" />,
];

/** Aperçus des images jointes ; les adresses temporaires sont libérées quand la liste change. */
function useImagePreviews(files: File[]): (string | null)[] {
  const [previews, setPreviews] = useState<(string | null)[]>([]);

  useEffect(() => {
    const urls = files.map((file) => (file.type.startsWith("image/") ? URL.createObjectURL(file) : null));
    setPreviews(urls);
    return () => urls.forEach((url) => url && URL.revokeObjectURL(url));
  }, [files]);

  return previews;
}

function fileIcon(file: File): string {
  if (file.type.startsWith("video/")) return "fa-solid fa-film";
  if (file.type === "application/pdf") return "fa-solid fa-file-pdf";
  return "fa-solid fa-file";
}

export default function SoumettreInformationPage() {
  const c = useLocalized(soumettreContent);
  const common = usePortalCommon();
  usePageTitle(c.title);
  const [form, setForm] = useState<SubmissionForm>(initialForm);
  const [files, setFiles] = useState<File[]>([]);
  const [status, setStatus] = useState<Status>("idle");
  const [message, setMessage] = useState("");
  const [dragging, setDragging] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const previews = useImagePreviews(files);

  function updateField<K extends keyof SubmissionForm>(field: K, value: SubmissionForm[K]) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  // Ajout de fichiers, depuis le sélecteur ou par glisser-déposer.
  function addFiles(selected: File[]) {
    if (fileInput.current) fileInput.current.value = "";
    if (selected.length === 0) return;

    const tooBig = selected.find((file) => file.size > MAX_FILE_MB * 1024 * 1024);
    if (tooBig) {
      setMessage(c.fileTooBig(tooBig.name, MAX_FILE_MB));
      return;
    }

    const next = [...files, ...selected];
    if (next.length > MAX_FILES) {
      setMessage(c.tooManyFiles(MAX_FILES));
      return;
    }

    setMessage("");
    setFiles(next);
  }

  function handleDrop(event: DragEvent<HTMLLabelElement>) {
    event.preventDefault();
    setDragging(false);
    addFiles(Array.from(event.dataTransfer.files));
  }

  function removeFile(index: number) {
    setFiles((current) => current.filter((_, position) => position !== index));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    // Un robot a rempli le champ piège : on feint le succès sans rien envoyer.
    if (form.website) {
      setStatus("success");
      return;
    }

    // Au moins un lien, un texte ou un fichier (cahier : lien, texte ou capture).
    if (!form.url.trim() && !form.claim.trim() && files.length === 0) {
      setMessage(c.missingContent);
      return;
    }

    setMessage("");
    setStatus("sending");

    try {
      const { website: _website, consent, ...fields } = form;
      const data = new FormData();
      Object.entries(fields).forEach(([key, value]) => data.append(key, value));
      data.append("consent", String(consent));
      files.forEach((file) => data.append("files", file));

      await api.post("/public/submissions", data);
      setStatus("success");
      setForm(initialForm);
      setFiles([]);
      // Le message de confirmation remplace le formulaire : on le ramène dans l'écran.
      card.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    } catch (error) {
      console.error("Erreur lors de l'envoi de la soumission :", error);
      setStatus("error");
    }
  }

  return (
    <PublicLayout>
      <main className="bg-gray-100 px-5 py-6 sm:py-8 lg:px-[2.375rem]">
        {/* Le formulaire tient sur un écran d'ordinateur : texte étroit à gauche, champs en grille à droite */}
        <div className="mx-auto w-full max-w-[100rem] rounded-lg bg-gray-50 p-5 shadow-xl ring-1 ring-gray-200 sm:p-8">
          <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,24rem)_1fr] lg:gap-10">
            {/* Texte */}
            <div className="lg:sticky lg:top-24">
              <nav aria-label={common.breadcrumb} className="mb-4 flex flex-wrap gap-2 text-xs text-gray-500">
                <Link to={ROUTES.home} className="hover:text-brand-red">
                  {common.home}
                </Link>
                <span aria-hidden="true">/</span>
                <span>{common.sections.participate}</span>
                <span aria-hidden="true">/</span>
                <span className="text-gray-800">{c.title}</span>
              </nav>

              <p className="text-xs font-semibold uppercase tracking-widest text-gray-500">{c.eyebrow}</p>
              <h1 className="mt-2 font-display text-3xl font-light leading-tight text-gray-900 sm:text-4xl">
                <span className="font-extrabold">{c.headingStrong}</span>
                {c.headingRest}
              </h1>
              <p className="mt-4 text-sm leading-6 text-gray-600">{c.intro}</p>

              <ol className="mt-6 space-y-3">
                {c.steps.map((step, index) => (
                  <Reveal as="li" key={index} delay={index * 120} className="flex items-start gap-4">
                    <span
                      aria-hidden="true"
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-white text-brand-red shadow-sm ring-1 ring-gray-200"
                    >
                      <svg
                        viewBox="0 0 24 24"
                        className="h-4 w-4"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        {STEP_ICONS[index]}
                      </svg>
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-gray-900">{step.title}</p>
                      <p className="mt-0.5 text-xs leading-5 text-gray-600">{step.text}</p>
                    </div>
                  </Reveal>
                ))}
              </ol>

              {/* Clause importante (cahier, section 41) */}
              <p className="mt-6 rounded-md border-l-4 border-brand-red bg-white p-4 text-xs font-medium leading-5 text-gray-800 shadow-sm">
                {c.disclaimer}
              </p>
            </div>

            {/* Carte du formulaire */}
            <div ref={card} className="pt-rise scroll-mt-28 rounded-lg bg-white p-5 shadow-md ring-1 ring-gray-100 sm:p-6">
              {status === "success" ? (
                <div role="status" className="py-6 text-center">
                  <span
                    className="pt-pop relative mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-green-100 text-green-700"
                    aria-hidden="true"
                  >
                    <span className="pt-pulse-ring absolute inset-0 rounded-full border-2 border-green-400/50" />
                    <svg
                      viewBox="0 0 24 24"
                      className="h-7 w-7"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="m5 12 4 4L19 7" />
                    </svg>
                  </span>
                  <p className="mt-5 text-sm font-semibold leading-7 text-gray-900">{c.success}</p>
                  <div className="mt-6 flex flex-wrap justify-center gap-3">
                    <button
                      type="button"
                      onClick={() => setStatus("idle")}
                      className="rounded-full bg-brand-red px-6 py-2.5 text-sm font-semibold text-white hover:opacity-90"
                    >
                      {c.submitAnother}
                    </button>
                    <Link
                      to={ROUTES.verifications}
                      className="rounded-full border border-gray-300 px-6 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50"
                    >
                      {c.seeVerifications}
                    </Link>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  {status === "error" && (
                    <div role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-800">
                      {c.errorBefore}
                      <Link to={ROUTES.contact} className="font-semibold underline">
                        {c.errorLink}
                      </Link>
                      {c.errorAfter}
                    </div>
                  )}
                  {message && (
                    <div role="alert" className="rounded-lg bg-amber-50 p-3 text-sm text-amber-900">
                      {message}
                    </div>
                  )}

                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    <Field id="sub-name" label={c.name}>
                      <input
                        id="sub-name"
                        type="text"
                        autoComplete="name"
                        required
                        value={form.name}
                        onChange={(event) => updateField("name", event.target.value)}
                        placeholder={c.namePlaceholder}
                        className={fieldClass}
                      />
                    </Field>
                    <Field id="sub-email" label={c.email}>
                      <input
                        id="sub-email"
                        type="email"
                        autoComplete="email"
                        required
                        value={form.email}
                        onChange={(event) => updateField("email", event.target.value)}
                        placeholder={c.emailPlaceholder}
                        className={fieldClass}
                      />
                    </Field>
                    <Field id="sub-phone" label={c.phone} hint={common.form.optional}>
                      <input
                        id="sub-phone"
                        type="tel"
                        autoComplete="tel"
                        value={form.phone}
                        onChange={(event) => updateField("phone", event.target.value)}
                        className={fieldClass}
                      />
                    </Field>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <Field id="sub-url" label={c.url} className="sm:col-span-2">
                      <input
                        id="sub-url"
                        type="url"
                        value={form.url}
                        onChange={(event) => updateField("url", event.target.value)}
                        placeholder="https://..."
                        className={fieldClass}
                      />
                    </Field>
                    <Field id="sub-platform" label={c.platform}>
                      <select
                        id="sub-platform"
                        value={form.platform}
                        onChange={(event) => updateField("platform", event.target.value)}
                        className={fieldClass}
                      >
                        <option value="">{c.platformPlaceholder}</option>
                        {PLATFORMS.map((platform) => (
                          <option key={platform} value={platform}>
                            {c.platforms[platform]}
                          </option>
                        ))}
                      </select>
                    </Field>
                    <Field id="sub-date" label={c.date} hint={common.form.optional}>
                      <input
                        id="sub-date"
                        type="date"
                        value={form.approximateDate}
                        onChange={(event) => updateField("approximateDate", event.target.value)}
                        className={fieldClass}
                      />
                    </Field>
                  </div>

                  <div className="grid gap-4 md:grid-cols-2">
                    <Field id="sub-claim" label={c.claim}>
                      <textarea
                        id="sub-claim"
                        rows={3}
                        value={form.claim}
                        onChange={(event) => updateField("claim", event.target.value)}
                        placeholder={c.claimPlaceholder}
                        className={`${fieldClass} resize-none`}
                      />
                    </Field>

                    <Field id="sub-reason" label={c.reason}>
                      <textarea
                        id="sub-reason"
                        rows={3}
                        value={form.reason}
                        onChange={(event) => updateField("reason", event.target.value)}
                        className={`${fieldClass} resize-none`}
                      />
                    </Field>
                  </div>

                  <div className="grid gap-4 md:grid-cols-2">
                    <Field id="sub-extra" label={c.extra} hint={common.form.optional}>
                      <textarea
                        id="sub-extra"
                        rows={3}
                        value={form.extra}
                        onChange={(event) => updateField("extra", event.target.value)}
                        className={`${fieldClass} resize-none`}
                      />
                    </Field>

                    {/* Pièces jointes */}
                    <div>
                      <label htmlFor="sub-files" className={labelClass}>
                        {c.files} <span className="font-normal text-gray-500">{c.filesHint(MAX_FILES, MAX_FILE_MB)}</span>
                      </label>
                      {/* Zone de dépôt : cliquer ouvre le sélecteur, on peut aussi y glisser des fichiers */}
                      <label
                        htmlFor="sub-files"
                        onDragOver={(event) => {
                          event.preventDefault();
                          setDragging(true);
                        }}
                        onDragLeave={() => setDragging(false)}
                        onDrop={handleDrop}
                        className={`flex cursor-pointer flex-col items-center justify-center gap-1 rounded-md border-2 border-dashed h-[5.75rem] px-4 text-center transition duration-300 ${
                          dragging
                            ? "scale-[1.01] border-brand-red bg-brand-light"
                            : "border-gray-200 bg-gray-50 hover:border-brand-red/50 hover:bg-white"
                        }`}
                      >
                        <span
                          aria-hidden="true"
                          className={`flex h-8 w-8 items-center justify-center rounded-full bg-white text-brand-red shadow-sm transition-transform duration-300 ${dragging ? "-translate-y-1" : ""}`}
                        >
                          <i className="fa-solid fa-cloud-arrow-up" />
                        </span>
                        <span className="text-sm font-semibold text-gray-800">{c.dropzone}</span>
                        <span className="text-xs text-gray-500">{c.fileTypes}</span>
                      </label>
                      <input
                        ref={fileInput}
                        id="sub-files"
                        type="file"
                        multiple
                        accept={ACCEPTED_TYPES}
                        onChange={(event) => addFiles(Array.from(event.target.files ?? []))}
                        className="sr-only"
                      />
                      {files.length > 0 && (
                        <ul className="mt-2 grid gap-2">
                          {files.map((file, index) => (
                            <li
                              key={`${file.name}-${index}`}
                              className="pt-fade flex items-center gap-3 rounded-md bg-gray-100 p-2 pr-3 text-sm"
                            >
                              {previews[index] ? (
                                <img
                                  src={previews[index] ?? undefined}
                                  alt=""
                                  className="h-10 w-10 shrink-0 rounded-lg object-cover"
                                />
                              ) : (
                                <span
                                  aria-hidden="true"
                                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white text-gray-500"
                                >
                                  <i className={fileIcon(file)} />
                                </span>
                              )}
                              <span className="min-w-0 flex-1">
                                <span className="block truncate font-medium text-gray-800">{file.name}</span>
                                <span className="block text-[0.6875rem] text-gray-500">
                                  {c.fileSize((file.size / (1024 * 1024)).toFixed(1))}
                                </span>
                              </span>
                              <button
                                type="button"
                                onClick={() => removeFile(index)}
                                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-gray-500 transition hover:bg-white hover:text-brand-red"
                                aria-label={c.removeFile(file.name)}
                              >
                                <i className="fa-solid fa-xmark" aria-hidden="true" />
                              </button>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </div>

                  {/* Champ piège anti-spam, invisible pour les personnes */}
                  <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
                    <label htmlFor="sub-website">{common.form.honeypot}</label>
                    <input
                      id="sub-website"
                      type="text"
                      tabIndex={-1}
                      autoComplete="off"
                      value={form.website}
                      onChange={(event) => updateField("website", event.target.value)}
                    />
                  </div>

                  {/* Consentement et envoi sur une même ligne */}
                  <div className="flex flex-col gap-4 border-t border-gray-100 pt-4 md:flex-row md:items-center md:justify-between">
                    <label className="flex max-w-2xl items-start gap-3 text-xs leading-5 text-gray-700">
                      <input
                        type="checkbox"
                        required
                        checked={form.consent}
                        onChange={(event) => updateField("consent", event.target.checked)}
                        className="mt-0.5 h-4 w-4 shrink-0 rounded border-gray-300 text-brand-red focus:ring-brand-red"
                      />
                      <span>
                        {c.consent}{" "}
                        <Link to={ROUTES.confidentialite} className="underline">
                          {common.form.privacyPolicy}
                        </Link>
                      </span>
                    </label>

                    {/* Bouton pilule avec pastille fléchée */}
                    <button
                      type="submit"
                      disabled={status === "sending"}
                      className="group inline-flex shrink-0 items-center gap-3 rounded-full bg-brand-red py-1.5 pl-1.5 pr-7 text-sm font-semibold text-white shadow-md transition duration-300 hover:-translate-y-0.5 hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      <span
                        className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-brand-red transition-transform duration-300 group-hover:translate-x-0.5"
                        aria-hidden="true"
                      >
                        {status === "sending" ? (
                          <i className="fa-solid fa-circle-notch animate-spin text-xs" />
                        ) : (
                          <ArrowRightIcon />
                        )}
                      </span>
                      {status === "sending" ? common.form.sending : c.send}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>

          <p className="mt-5 text-center text-sm text-gray-600">
            {c.errorPrompt}{" "}
            <Link to={ROUTES.signalerErreur} className="font-semibold text-brand-red hover:underline">
              {c.errorPageLink}
            </Link>
          </p>
        </div>
      </main>
    </PublicLayout>
  );
}

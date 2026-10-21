import { useRef, useState } from "react";
import type { ChangeEvent, FormEvent, ReactNode } from "react";
import { Link } from "react-router-dom";
import PublicLayout from "../../components/public/PublicLayout";
import { ROUTES } from "../../constants/editorial";
import { api } from "../../services/api";

type Status = "idle" | "sending" | "success" | "error";

// Plateformes proposées par le cahier (section 40).
const PLATFORMS = [
  "Facebook",
  "WhatsApp",
  "TikTok",
  "X",
  "Instagram",
  "YouTube",
  "Site web",
  "Autre",
];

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

const labelClass = "mb-1.5 block text-xs font-medium text-gray-700";
const fieldClass =
  "w-full rounded-md border border-transparent bg-gray-100 px-3.5 py-2.5 text-sm text-gray-900 placeholder:text-gray-400 outline-none transition focus:border-brand-red focus:bg-white focus:ring-2 focus:ring-brand-red/20";

function Field({
  id,
  label,
  hint,
  children,
}: {
  id: string;
  label: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <div>
      <label htmlFor={id} className={labelClass}>
        {label} {hint && <span className="font-normal text-gray-500">({hint})</span>}
      </label>
      {children}
    </div>
  );
}

/* Étapes de traitement, affichées à gauche avec des pastilles à icône */
const steps = [
  {
    title: "Vous nous transmettez l'information",
    text: "Un lien, un texte ou une capture d'écran suffisent.",
    icon: <path d="M12 16V4M7 9l5-5 5 5M5 20h14" />,
  },
  {
    title: "L'équipe l'examine",
    text: "Elle est étudiée selon nos critères éditoriaux et leur intérêt public.",
    icon: (
      <>
        <circle cx="11" cy="11" r="7" />
        <path d="m20 20-3.5-3.5" />
      </>
    ),
  },
  {
    title: "Une vérification peut être publiée",
    text: "Si l'information est vérifiable et que nos ressources le permettent.",
    icon: <path d="m5 12 4 4L19 7" />,
  },
];

export default function SoumettreInformationPage() {
  const [form, setForm] = useState<SubmissionForm>(initialForm);
  const [files, setFiles] = useState<File[]>([]);
  const [status, setStatus] = useState<Status>("idle");
  const [message, setMessage] = useState("");
  const fileInput = useRef<HTMLInputElement>(null);

  function updateField<K extends keyof SubmissionForm>(
    field: K,
    value: SubmissionForm[K],
  ) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  function handleFiles(event: ChangeEvent<HTMLInputElement>) {
    const selected = Array.from(event.target.files ?? []);
    if (fileInput.current) fileInput.current.value = "";
    if (selected.length === 0) return;

    const tooBig = selected.find((file) => file.size > MAX_FILE_MB * 1024 * 1024);
    if (tooBig) {
      setMessage(`Le fichier « ${tooBig.name} » dépasse ${MAX_FILE_MB} Mo.`);
      return;
    }

    const next = [...files, ...selected];
    if (next.length > MAX_FILES) {
      setMessage(`Vous pouvez joindre au maximum ${MAX_FILES} fichiers.`);
      return;
    }

    setMessage("");
    setFiles(next);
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
      setMessage(
        "Indiquez au moins un lien, le texte de l'affirmation, ou joignez un fichier.",
      );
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
      window.scrollTo({ top: 0 });
    } catch (error) {
      console.error("Erreur lors de l'envoi de la soumission :", error);
      setStatus("error");
    }
  }

  return (
    <PublicLayout>
      <main className="bg-gray-100 px-4 py-10 sm:px-6 sm:py-14 lg:px-[1cm]">
        <div className="mx-auto w-full max-w-6xl rounded-[2rem] bg-gray-50 p-6 shadow-xl ring-1 ring-gray-200 sm:p-10 lg:p-14">
          <div className="grid items-start gap-12 lg:grid-cols-[1fr_1.05fr] lg:gap-16">
            {/* Texte */}
            <div className="lg:sticky lg:top-28 lg:pt-6">
              <nav aria-label="Fil d'Ariane" className="mb-6 flex flex-wrap gap-2 text-xs text-gray-500">
                <Link to={ROUTES.home} className="hover:text-brand-red">Accueil</Link>
                <span aria-hidden="true">/</span>
                <span>Participez</span>
                <span aria-hidden="true">/</span>
                <span className="text-gray-800">Soumettre une information</span>
              </nav>

              <p className="text-xs font-semibold uppercase tracking-widest text-gray-500">
                Nous aider à vérifier
              </p>
              <h1 className="mt-3 font-display text-4xl font-light leading-tight text-gray-900 sm:text-5xl">
                <span className="font-extrabold">Soumettez</span> une information à vérifier
              </h1>
              <p className="mt-5 max-w-md text-sm leading-7 text-gray-600">
                Vous avez reçu une information dont vous doutez ? Transmettez-la
                à l'équipe SaoCheck : elle sera examinée selon nos critères
                éditoriaux.
              </p>

              <ol className="mt-8 space-y-5">
                {steps.map((step) => (
                  <li key={step.title} className="flex items-start gap-4">
                    <span
                      aria-hidden="true"
                      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white text-brand-red shadow-sm ring-1 ring-gray-200"
                    >
                      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                        {step.icon}
                      </svg>
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-gray-900">{step.title}</p>
                      <p className="mt-0.5 text-sm leading-6 text-gray-600">{step.text}</p>
                    </div>
                  </li>
                ))}
              </ol>

              {/* Clause importante (cahier, section 41) */}
              <p className="mt-8 rounded-lg border-l-4 border-brand-red bg-white p-4 text-xs font-semibold leading-6 text-gray-900 shadow-sm">
                La soumission d'une information ne garantit pas qu'elle fera
                l'objet d'une vérification. SaoCheck sélectionne les affirmations
                selon ses critères éditoriaux, leur intérêt public, leur
                caractère vérifiable et les ressources disponibles.
              </p>
            </div>

            {/* Carte du formulaire */}
            <div className="rounded-2xl bg-white p-6 shadow-xl ring-1 ring-gray-100 sm:p-8">
              {status === "success" ? (
                <div role="status" className="py-6 text-center">
                  <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-green-100 text-green-700" aria-hidden="true">
                    <svg viewBox="0 0 24 24" className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="m5 12 4 4L19 7" />
                    </svg>
                  </span>
                  <p className="mt-5 text-sm font-semibold leading-7 text-gray-900">
                    Merci pour votre signalement. Votre demande sera examinée par
                    l'équipe de SaoCheck. La soumission d'une information ne
                    garantit pas qu'elle fera nécessairement l'objet d'un
                    fact-check.
                  </p>
                  <div className="mt-6 flex flex-wrap justify-center gap-3">
                    <button
                      type="button"
                      onClick={() => setStatus("idle")}
                      className="rounded-full bg-brand-red px-6 py-2.5 text-sm font-semibold text-white hover:opacity-90"
                    >
                      Soumettre une autre information
                    </button>
                    <Link
                      to={ROUTES.verifications}
                      className="rounded-full border border-gray-300 px-6 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50"
                    >
                      Voir les vérifications
                    </Link>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5">
                  {status === "error" && (
                    <div role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-800">
                      L'envoi a échoué. Vérifiez votre connexion et réessayez. Si
                      le problème persiste, utilisez la page{" "}
                      <Link to={ROUTES.contact} className="font-semibold underline">Contact</Link>.
                    </div>
                  )}
                  {message && (
                    <div role="alert" className="rounded-lg bg-amber-50 p-3 text-sm text-amber-900">
                      {message}
                    </div>
                  )}

                  <Field id="sub-name" label="Nom et prénom">
                    <input
                      id="sub-name"
                      type="text"
                      autoComplete="name"
                      required
                      value={form.name}
                      onChange={(event) => updateField("name", event.target.value)}
                      placeholder="Votre nom"
                      className={fieldClass}
                    />
                  </Field>

                  <div className="grid gap-5 sm:grid-cols-2">
                    <Field id="sub-email" label="Adresse e-mail">
                      <input
                        id="sub-email"
                        type="email"
                        autoComplete="email"
                        required
                        value={form.email}
                        onChange={(event) => updateField("email", event.target.value)}
                        placeholder="vous@exemple.com"
                        className={fieldClass}
                      />
                    </Field>
                    <Field id="sub-phone" label="Téléphone" hint="facultatif">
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

                  <Field id="sub-url" label="Lien vers la publication">
                    <input
                      id="sub-url"
                      type="url"
                      value={form.url}
                      onChange={(event) => updateField("url", event.target.value)}
                      placeholder="https://..."
                      className={fieldClass}
                    />
                  </Field>

                  <div className="grid gap-5 sm:grid-cols-2">
                    <Field id="sub-platform" label="Plateforme">
                      <select
                        id="sub-platform"
                        value={form.platform}
                        onChange={(event) => updateField("platform", event.target.value)}
                        className={fieldClass}
                      >
                        <option value="">Choisir...</option>
                        {PLATFORMS.map((platform) => (
                          <option key={platform} value={platform}>{platform}</option>
                        ))}
                      </select>
                    </Field>
                    <Field id="sub-date" label="Date approximative" hint="facultatif">
                      <input
                        id="sub-date"
                        type="date"
                        value={form.approximateDate}
                        onChange={(event) => updateField("approximateDate", event.target.value)}
                        className={fieldClass}
                      />
                    </Field>
                  </div>

                  <Field id="sub-claim" label="Affirmation à vérifier">
                    <textarea
                      id="sub-claim"
                      rows={3}
                      value={form.claim}
                      onChange={(event) => updateField("claim", event.target.value)}
                      placeholder="Que dit exactement cette information ?"
                      className={`${fieldClass} resize-none`}
                    />
                  </Field>

                  <Field id="sub-reason" label="Pourquoi pensez-vous que cette information est douteuse ?">
                    <textarea
                      id="sub-reason"
                      rows={3}
                      value={form.reason}
                      onChange={(event) => updateField("reason", event.target.value)}
                      className={`${fieldClass} resize-none`}
                    />
                  </Field>

                  <Field id="sub-extra" label="Autres informations utiles" hint="facultatif">
                    <textarea
                      id="sub-extra"
                      rows={2}
                      value={form.extra}
                      onChange={(event) => updateField("extra", event.target.value)}
                      className={`${fieldClass} resize-none`}
                    />
                  </Field>

                  {/* Pièces jointes */}
                  <div>
                    <label htmlFor="sub-files" className={labelClass}>
                      Fichier ou capture d'écran{" "}
                      <span className="font-normal text-gray-500">
                        (jusqu'à {MAX_FILES} fichiers, {MAX_FILE_MB} Mo chacun)
                      </span>
                    </label>
                    <input
                      ref={fileInput}
                      id="sub-files"
                      type="file"
                      multiple
                      accept={ACCEPTED_TYPES}
                      onChange={handleFiles}
                      className="block w-full text-sm text-gray-600 file:mr-4 file:rounded-full file:border-0 file:bg-brand-light file:px-5 file:py-2 file:text-sm file:font-semibold file:text-brand-red hover:file:bg-red-100"
                    />
                    {files.length > 0 && (
                      <ul className="mt-3 space-y-2">
                        {files.map((file, index) => (
                          <li
                            key={`${file.name}-${index}`}
                            className="flex items-center justify-between gap-3 rounded-md bg-gray-100 px-3 py-2 text-sm"
                          >
                            <span className="truncate">{file.name}</span>
                            <button
                              type="button"
                              onClick={() => removeFile(index)}
                              className="shrink-0 font-semibold text-brand-red hover:underline"
                              aria-label={`Retirer ${file.name}`}
                            >
                              Retirer
                            </button>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>

                  {/* Champ piège anti-spam, invisible pour les personnes */}
                  <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
                    <label htmlFor="sub-website">Ne pas remplir ce champ</label>
                    <input
                      id="sub-website"
                      type="text"
                      tabIndex={-1}
                      autoComplete="off"
                      value={form.website}
                      onChange={(event) => updateField("website", event.target.value)}
                    />
                  </div>

                  {/* Consentement */}
                  <label className="flex items-start gap-3 text-xs leading-5 text-gray-700">
                    <input
                      type="checkbox"
                      required
                      checked={form.consent}
                      onChange={(event) => updateField("consent", event.target.checked)}
                      className="mt-0.5 h-4 w-4 shrink-0 rounded border-gray-300 text-brand-red focus:ring-brand-red"
                    />
                    <span>
                      J'accepte que SaoCheck utilise les informations transmises
                      dans le cadre de son travail de vérification.{" "}
                      <Link to={ROUTES.confidentialite} className="underline">
                        Politique de confidentialité
                      </Link>
                    </span>
                  </label>

                  {/* Bouton pilule avec pastille fléchée */}
                  <button
                    type="submit"
                    disabled={status === "sending"}
                    className="inline-flex items-center gap-3 rounded-full bg-brand-red py-1.5 pl-1.5 pr-7 text-sm font-semibold text-white shadow-md transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-brand-red" aria-hidden="true">
                      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M5 12h14M13 6l6 6-6 6" />
                      </svg>
                    </span>
                    {status === "sending" ? "Envoi en cours..." : "Envoyer ma soumission"}
                  </button>
                </form>
              )}
            </div>
          </div>

          <p className="mt-10 text-center text-sm text-gray-600">
            Vous pensez qu'une de nos vérifications contient une erreur ?{" "}
            <Link to={ROUTES.signalerErreur} className="font-semibold text-brand-red hover:underline">
              Signaler une erreur
            </Link>
          </p>
        </div>
      </main>
    </PublicLayout>
  );
}

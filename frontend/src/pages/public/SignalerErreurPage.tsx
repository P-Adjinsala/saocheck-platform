import { useState } from "react";
import type { FormEvent, ReactNode } from "react";
import { Link, useSearchParams } from "react-router-dom";
import PublicLayout from "../../components/public/PublicLayout";
import SocialIcon from "../../components/ui/SocialIcon";
import { LOGO_URL } from "../../constants/brand";
import { ROUTES } from "../../constants/editorial";
import { activeSocials } from "../../data/contactInfo";
import { api } from "../../services/api";

type Status = "idle" | "sending" | "success" | "error";

// Natures de problème : alignées sur « Que pouvons-nous corriger ? » de la Politique de correction.
const PROBLEM_TYPES = [
  { key: "erreur-factuelle", label: "Erreur factuelle" },
  { key: "chiffres-donnees", label: "Erreur dans les chiffres ou les données" },
  { key: "attribution", label: "Erreur d'attribution" },
  { key: "lien-reference", label: "Lien ou référence erroné" },
  { key: "information-omise", label: "Information importante omise" },
  { key: "contexte", label: "Erreur de contexte" },
  { key: "verdict", label: "Erreur susceptible d'affecter le verdict" },
  { key: "autre", label: "Autre" },
];

interface ErrorReportForm {
  articleUrl: string;
  problemType: string;
  explanation: string;
  sourceUrl: string;
  name: string;
  email: string;
  website: string; // champ piège anti-spam : doit rester vide
}

const labelClass = "block text-[11px] font-semibold uppercase tracking-wider text-brand-red/80";
const fieldClass =
  "w-full border-0 border-b border-gray-300 bg-transparent px-0 py-2 text-sm text-gray-900 placeholder:text-gray-400 outline-none transition focus:border-brand-red focus:ring-0";

function Field({ id, label, children }: { id: string; label: string; children: ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className={labelClass}>
        {label}
      </label>
      {children}
    </div>
  );
}

/* Illustration : un document, une erreur repérée et une loupe */
function Illustration() {
  return (
    <svg viewBox="0 0 360 260" className="mx-auto w-full max-w-sm" aria-hidden="true">
      <ellipse cx="70" cy="48" rx="46" ry="12" fill="#fff" fillOpacity=".12" />
      <ellipse cx="300" cy="36" rx="38" ry="10" fill="#fff" fillOpacity=".12" />
      <circle cx="190" cy="140" r="102" fill="#fff" fillOpacity=".12" />
      {/* Document */}
      <rect x="120" y="58" width="130" height="164" rx="12" fill="#fff" />
      <rect x="138" y="78" width="60" height="8" rx="4" fill="#C0392B" />
      <rect x="138" y="100" width="94" height="6" rx="3" fill="#E5E7EB" />
      <rect x="138" y="116" width="94" height="6" rx="3" fill="#E5E7EB" />
      <rect x="138" y="132" width="70" height="6" rx="3" fill="#E5E7EB" />
      <rect x="138" y="148" width="94" height="6" rx="3" fill="#E5E7EB" />
      <rect x="138" y="164" width="52" height="6" rx="3" fill="#E5E7EB" />
      {/* Ligne signalée */}
      <rect x="132" y="126" width="106" height="18" rx="4" fill="#C0392B" fillOpacity=".15" />
      {/* Pastille d'alerte */}
      <circle cx="244" cy="70" r="18" fill="#F59E0B" />
      <path d="M244 60v12" stroke="#fff" strokeWidth="4" strokeLinecap="round" />
      <circle cx="244" cy="79" r="2.4" fill="#fff" />
      {/* Loupe */}
      <circle cx="226" cy="186" r="30" fill="#fff" fillOpacity=".25" stroke="#fff" strokeWidth="7" />
      <path d="m248 208 28 28" stroke="#fff" strokeWidth="9" strokeLinecap="round" />
      <path d="m214 186 8 8 15-17" stroke="#fff" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      {/* Étincelles */}
      <circle cx="96" cy="120" r="4" fill="#fff" fillOpacity=".6" />
      <circle cx="84" cy="168" r="3" fill="#fff" fillOpacity=".5" />
      <circle cx="292" cy="130" r="4" fill="#fff" fillOpacity=".6" />
    </svg>
  );
}

export default function SignalerErreurPage() {
  // Le lien « Signaler une erreur » d'une fiche peut préremplir l'adresse : ?url=...
  const [searchParams] = useSearchParams();

  const initialForm: ErrorReportForm = {
    articleUrl: searchParams.get("url") ?? "",
    problemType: "",
    explanation: "",
    sourceUrl: "",
    name: "",
    email: "",
    website: "",
  };

  const [form, setForm] = useState<ErrorReportForm>(initialForm);
  const [status, setStatus] = useState<Status>("idle");

  function updateField<K extends keyof ErrorReportForm>(
    field: K,
    value: ErrorReportForm[K],
  ) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    // Un robot a rempli le champ piège : on feint le succès sans rien envoyer.
    if (form.website) {
      setStatus("success");
      return;
    }

    setStatus("sending");

    try {
      const { website: _website, ...payload } = form;
      await api.post("/error-reports", payload);
      setStatus("success");
      setForm({ ...initialForm, articleUrl: "" });
    } catch (error) {
      console.error("Erreur lors de l'envoi du signalement :", error);
      setStatus("error");
    }
  }

  return (
    <PublicLayout>
      <main className="bg-gray-100 px-4 py-10 sm:px-6 sm:py-14 lg:px-[1cm]">
        <div className="mx-auto grid w-full max-w-6xl overflow-hidden rounded-[2rem] bg-white shadow-2xl lg:min-h-[680px] lg:grid-cols-[0.95fr_1.1fr]">
          {/* Panneau coloré avec illustration */}
          <aside className="relative flex flex-col justify-between overflow-hidden bg-gradient-to-br from-brand-red to-red-900 px-8 py-10 text-white lg:rounded-tr-[6rem] lg:px-10">
            <span aria-hidden="true" className="absolute -left-16 -top-16 h-56 w-56 rounded-full bg-white/10" />
            <span aria-hidden="true" className="absolute -bottom-24 -right-10 h-64 w-64 rounded-full bg-black/10" />

            <div className="relative">
              <nav aria-label="Fil d'Ariane" className="flex flex-wrap gap-2 text-xs text-white/75">
                <Link to={ROUTES.home} className="hover:text-white">Accueil</Link>
                <span aria-hidden="true">/</span>
                <span className="text-white">Signaler une erreur</span>
              </nav>
            </div>

            <div className="relative my-8">
              <Illustration />
              <p className="mx-auto mt-6 max-w-xs text-center text-sm leading-6 text-white/90">
                Chaque signalement pertinent est examiné par un membre de
                l'équipe éditoriale.
              </p>
            </div>

            <div className="relative text-center">
              {activeSocials.length > 0 && (
                <ul className="mb-4 flex justify-center gap-3">
                  {activeSocials.slice(0, 4).map((social) => (
                    <li key={social.platform}>
                      <a
                        href={social.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`SaoCheck sur ${social.label}`}
                        className="flex h-9 w-9 items-center justify-center rounded-full border border-white/40 text-white transition-colors hover:bg-white hover:text-brand-red"
                      >
                        <SocialIcon platform={social.platform} className="h-4 w-4" />
                      </a>
                    </li>
                  ))}
                </ul>
              )}
              <p className="text-xs text-white/70">
                © 2026 SaoCheck, une initiative de WenakLabs.
              </p>
            </div>
          </aside>

          {/* Formulaire */}
          <section className="flex flex-col px-6 py-10 sm:px-12 lg:px-14">
            <Link to={ROUTES.home} className="mx-auto" aria-label="SaoCheck, accueil">
              <img src={LOGO_URL} alt="SaoCheck" className="h-9 w-auto" />
            </Link>

            <div className="mx-auto mt-8 w-full max-w-md flex-1">
              <h1 className="font-display text-2xl font-bold text-gray-900">
                Signaler une erreur
              </h1>
              <p className="mt-2 text-sm leading-6 text-gray-600">
                Vous pensez qu'une vérification publiée par SaoCheck contient une
                erreur ? Indiquez-nous laquelle, avec des sources publiques et
                vérifiables lorsque c'est possible.
              </p>

              {status === "success" && (
                <div role="status" className="mt-6 rounded-lg bg-green-50 p-4 text-sm leading-6 text-green-800">
                  Merci pour votre signalement. Il sera examiné par l'équipe
                  éditoriale. Recevoir une contestation ne signifie pas
                  automatiquement que l'article sera modifié : la décision
                  repose sur l'examen des éléments de preuve.{" "}
                  <Link to={ROUTES.politiqueCorrection} className="font-semibold underline">
                    Notre politique de correction
                  </Link>
                </div>
              )}
              {status === "error" && (
                <div role="alert" className="mt-6 rounded-lg bg-red-50 p-4 text-sm text-red-800">
                  L'envoi du signalement a échoué. Vérifiez votre connexion et
                  réessayez.
                </div>
              )}

              <form onSubmit={handleSubmit} className="mt-7 space-y-5">
                <Field id="report-url" label="Adresse (URL) de l'article concerné">
                  <input
                    id="report-url"
                    type="url"
                    required
                    value={form.articleUrl}
                    onChange={(event) => updateField("articleUrl", event.target.value)}
                    placeholder="https://..."
                    className={fieldClass}
                  />
                </Field>

                <Field id="report-type" label="Nature du problème">
                  <select
                    id="report-type"
                    required
                    value={form.problemType}
                    onChange={(event) => updateField("problemType", event.target.value)}
                    className={fieldClass}
                  >
                    <option value="" disabled>
                      Choisir la nature du problème
                    </option>
                    {PROBLEM_TYPES.map((item) => (
                      <option key={item.key} value={item.key}>
                        {item.label}
                      </option>
                    ))}
                  </select>
                </Field>

                <Field id="report-explanation" label="Explication">
                  <textarea
                    id="report-explanation"
                    rows={3}
                    required
                    minLength={20}
                    value={form.explanation}
                    onChange={(event) => updateField("explanation", event.target.value)}
                    placeholder="Quelle est l'erreur ? Qu'est-ce qui permet de l'établir ?"
                    className={`${fieldClass} resize-none`}
                  />
                </Field>

                <Field id="report-source" label="Source permettant de vérifier">
                  <input
                    id="report-source"
                    type="text"
                    value={form.sourceUrl}
                    onChange={(event) => updateField("sourceUrl", event.target.value)}
                    placeholder="Lien ou référence d'un document public"
                    className={fieldClass}
                  />
                </Field>

                <div className="grid gap-5 sm:grid-cols-2">
                  <Field id="report-name" label="Nom (facultatif)">
                    <input
                      id="report-name"
                      type="text"
                      autoComplete="name"
                      value={form.name}
                      onChange={(event) => updateField("name", event.target.value)}
                      className={fieldClass}
                    />
                  </Field>
                  <Field id="report-email" label="E-mail (facultatif)">
                    <input
                      id="report-email"
                      type="email"
                      autoComplete="email"
                      value={form.email}
                      onChange={(event) => updateField("email", event.target.value)}
                      className={fieldClass}
                    />
                  </Field>
                </div>

                {/* Champ piège anti-spam, invisible pour les personnes */}
                <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
                  <label htmlFor="report-website">Ne pas remplir ce champ</label>
                  <input
                    id="report-website"
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    value={form.website}
                    onChange={(event) => updateField("website", event.target.value)}
                  />
                </div>

                <p className="text-xs leading-5 text-gray-500">
                  Vos coordonnées servent uniquement à vous recontacter.{" "}
                  <Link to={ROUTES.confidentialite} className="underline">
                    Politique de confidentialité
                  </Link>
                </p>

                <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
                  <p className="text-xs text-gray-600">
                    Une information à vérifier ?{" "}
                    <Link to={ROUTES.soumettre} className="font-semibold text-brand-red hover:underline">
                      Soumettre
                    </Link>
                  </p>
                  <button
                    type="submit"
                    disabled={status === "sending"}
                    className="inline-flex items-center rounded-full bg-brand-red px-7 py-3 text-sm font-semibold text-white shadow-md transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {status === "sending" ? "Envoi en cours..." : "Envoyer"}
                    <svg viewBox="0 0 24 24" className="ml-2 h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M5 12h14M13 6l6 6-6 6" />
                    </svg>
                  </button>
                </div>
              </form>
            </div>

            {/* Liens utiles : pastilles comme les connexions sociales du modèle */}
            <div className="mt-8 flex flex-wrap items-center justify-center gap-2">
              {[
                { label: "Politique de correction", to: ROUTES.politiqueCorrection },
                { label: "Corrections publiées", to: ROUTES.corrections },
                { label: "Nous contacter", to: ROUTES.contact },
              ].map((link) => (
                <Link
                  key={link.to}
                  to={link.to}
                  className="rounded-full border border-gray-200 px-4 py-1.5 text-xs font-medium text-gray-700 transition-colors hover:border-brand-red hover:text-brand-red"
                >
                  {link.label}
                </Link>
              ))}
            </div>
          </section>
        </div>
      </main>
    </PublicLayout>
  );
}

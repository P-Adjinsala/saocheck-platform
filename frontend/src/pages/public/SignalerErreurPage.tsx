import { useState } from "react";
import type { FormEvent, ReactNode } from "react";
import { Link, useSearchParams } from "react-router-dom";
import PublicLayout from "../../components/public/PublicLayout";
import { ArrowRightIcon } from "../../components/public/ui";
import usePageTitle from "../../components/public/usePageTitle";
import SocialIcon from "../../components/ui/SocialIcon";
import { LOGO_URL } from "../../constants/brand";
import { ROUTES } from "../../constants/editorial";
import { usePortalCommon } from "../../content/public/common";
import { PROBLEM_TYPES, signalerErreurContent } from "../../content/public/signalerErreur";
import { activeSocials } from "../../data/contactInfo";
import { useLocalized } from "../../i18n/localized";
import { api } from "../../services/api";

type Status = "idle" | "sending" | "success" | "error";

interface ErrorReportForm {
  articleUrl: string;
  problemType: string;
  explanation: string;
  sourceUrl: string;
  name: string;
  email: string;
  website: string; // champ piège anti-spam : doit rester vide
}

const labelClass = "block text-[0.6875rem] font-semibold uppercase tracking-wider text-brand-red/80";
const fieldClass =
  "w-full border-0 border-b border-gray-300 bg-transparent px-0 py-2 text-sm text-gray-900 placeholder:text-gray-400 outline-none transition focus:border-brand-red focus:ring-0";

// Les éléments animés de l'illustration tournent autour de leur propre centre.
const SVG_ANIMATED = { transformBox: "fill-box", transformOrigin: "center" } as const;

function Field({ id, label, className = "", children }: { id: string; label: string; className?: string; children: ReactNode }) {
  return (
    <div className={className}>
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
    <svg viewBox="0 0 360 260" className="mx-auto w-full max-w-[17rem]" aria-hidden="true">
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
      {/* Ligne signalée (clignote doucement) */}
      <rect
        x="132"
        y="126"
        width="106"
        height="18"
        rx="4"
        fill="#C0392B"
        fillOpacity=".15"
        className="motion-safe:animate-pulse"
      />
      {/* Pastille d'alerte */}
      <g className="pt-pop" style={SVG_ANIMATED}>
        <circle cx="244" cy="70" r="18" fill="#F59E0B" />
        <path d="M244 60v12" stroke="#fff" strokeWidth="4" strokeLinecap="round" />
        <circle cx="244" cy="79" r="2.4" fill="#fff" />
      </g>
      {/* Loupe qui flotte au-dessus du document */}
      <g className="pt-float" style={SVG_ANIMATED}>
        <circle cx="226" cy="186" r="30" fill="#fff" fillOpacity=".25" stroke="#fff" strokeWidth="7" />
        <path d="m248 208 28 28" stroke="#fff" strokeWidth="9" strokeLinecap="round" />
        <path d="m214 186 8 8 15-17" stroke="#fff" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      </g>
      {/* Étincelles */}
      <g className="motion-safe:animate-pulse">
        <circle cx="96" cy="120" r="4" fill="#fff" fillOpacity=".6" />
        <circle cx="84" cy="168" r="3" fill="#fff" fillOpacity=".5" />
        <circle cx="292" cy="130" r="4" fill="#fff" fillOpacity=".6" />
      </g>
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
  const c = useLocalized(signalerErreurContent);
  const common = usePortalCommon();
  usePageTitle(c.title);

  function updateField<K extends keyof ErrorReportForm>(field: K, value: ErrorReportForm[K]) {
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
      await api.post("/public/error-reports", payload);
      setStatus("success");
      setForm({ ...initialForm, articleUrl: "" });
    } catch (error) {
      console.error("Erreur lors de l'envoi du signalement :", error);
      setStatus("error");
    }
  }

  return (
    <PublicLayout>
      <main className="bg-gray-100 px-5 py-6 sm:py-8 lg:px-[2.375rem]">
        {/* Même style qu'avant, en plus compact : la page tient sur un écran d'ordinateur */}
        <div className="mx-auto grid w-full max-w-[100rem] overflow-hidden rounded-xl bg-white shadow-2xl lg:grid-cols-[0.8fr_1.2fr]">
          {/* Panneau coloré avec illustration */}
          <aside className="relative flex flex-col justify-between overflow-hidden bg-gradient-to-br from-brand-red to-red-900 px-8 py-7 text-white lg:rounded-tr-[5rem] lg:px-10">
            <span aria-hidden="true" className="pt-float-slow absolute -left-16 -top-16 h-56 w-56 rounded-full bg-white/10" />
            <span aria-hidden="true" className="pt-float absolute -bottom-24 -right-10 h-64 w-64 rounded-full bg-black/10" />

            <div className="relative">
              <nav aria-label={common.breadcrumb} className="flex flex-wrap gap-2 text-xs text-white/75">
                <Link to={ROUTES.home} className="hover:text-white">
                  {common.home}
                </Link>
                <span aria-hidden="true">/</span>
                <span className="text-white">{c.title}</span>
              </nav>
            </div>

            <div className="relative my-5">
              <Illustration />
              <p className="mx-auto mt-3 max-w-xs text-center text-sm leading-6 text-white/90">{c.reviewNote}</p>
            </div>

            <div className="relative text-center">
              {activeSocials.length > 0 && (
                <ul className="mb-3 flex justify-center gap-3">
                  {activeSocials.slice(0, 4).map((social) => (
                    <li key={social.platform}>
                      <a
                        href={social.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={c.socialLabel(social.label)}
                        className="flex h-9 w-9 items-center justify-center rounded-full border border-white/40 text-white transition-colors hover:bg-white hover:text-brand-red"
                      >
                        <SocialIcon platform={social.platform} className="h-4 w-4" />
                      </a>
                    </li>
                  ))}
                </ul>
              )}
              <p className="text-xs text-white/70">{c.rights(new Date().getFullYear())}</p>
            </div>
          </aside>

          {/* Formulaire */}
          <section className="flex flex-col px-6 py-7 sm:px-10 lg:px-12">
            <Link to={ROUTES.home} className="mx-auto" aria-label={common.homeLink}>
              <img src={LOGO_URL} alt="SaoCheck" className="h-8 w-auto" />
            </Link>

            <div className="mx-auto mt-4 w-full max-w-2xl flex-1">
              <h1 className="font-display text-2xl font-bold text-gray-900">{c.title}</h1>
              <p className="mt-2 text-sm leading-6 text-gray-600">{c.intro}</p>

              {status === "success" && (
                <div
                  role="status"
                  className="pt-fade mt-6 flex items-start gap-3 rounded-xl bg-green-50 p-4 text-sm leading-6 text-green-800 ring-1 ring-green-200"
                >
                  <i className="fa-solid fa-circle-check mt-1 text-green-600" aria-hidden="true" />
                  <span>
                    {c.successText}{" "}
                    <Link to={ROUTES.politiqueCorrection} className="font-semibold underline">
                      {c.successLink}
                    </Link>
                  </span>
                </div>
              )}
              {status === "error" && (
                <div
                  role="alert"
                  className="pt-fade mt-6 flex items-start gap-3 rounded-xl bg-red-50 p-4 text-sm text-red-800 ring-1 ring-red-200"
                >
                  <i className="fa-solid fa-circle-exclamation mt-0.5 text-red-600" aria-hidden="true" />
                  {c.error}
                </div>
              )}

              <form onSubmit={handleSubmit} className="mt-5 space-y-4">
                <div className="grid gap-x-6 gap-y-4 sm:grid-cols-2">
                  <Field id="report-url" label={c.articleUrl}>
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

                  <Field id="report-type" label={c.problemType}>
                    <select
                      id="report-type"
                      required
                      value={form.problemType}
                      onChange={(event) => updateField("problemType", event.target.value)}
                      className={fieldClass}
                    >
                      <option value="" disabled>
                        {c.problemPlaceholder}
                      </option>
                      {PROBLEM_TYPES.map((key) => (
                        <option key={key} value={key}>
                          {c.problems[key]}
                        </option>
                      ))}
                    </select>
                  </Field>
                </div>

                <Field id="report-explanation" label={c.explanation}>
                  <textarea
                    id="report-explanation"
                    rows={2}
                    required
                    minLength={20}
                    value={form.explanation}
                    onChange={(event) => updateField("explanation", event.target.value)}
                    placeholder={c.explanationPlaceholder}
                    className={`${fieldClass} resize-none`}
                  />
                </Field>

                <Field id="report-source" label={c.source}>
                  <input
                    id="report-source"
                    type="text"
                    value={form.sourceUrl}
                    onChange={(event) => updateField("sourceUrl", event.target.value)}
                    placeholder={c.sourcePlaceholder}
                    className={fieldClass}
                  />
                </Field>

                <div className="grid gap-x-6 gap-y-4 sm:grid-cols-2">
                  <Field id="report-name" label={c.name}>
                    <input
                      id="report-name"
                      type="text"
                      autoComplete="name"
                      value={form.name}
                      onChange={(event) => updateField("name", event.target.value)}
                      className={fieldClass}
                    />
                  </Field>
                  <Field id="report-email" label={c.email}>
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
                  <label htmlFor="report-website">{common.form.honeypot}</label>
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
                  {c.privacyNote}{" "}
                  <Link to={ROUTES.confidentialite} className="underline">
                    {common.form.privacyPolicy}
                  </Link>
                </p>

                <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
                  <p className="text-xs text-gray-600">
                    {c.submitPrompt}{" "}
                    <Link to={ROUTES.soumettre} className="font-semibold text-brand-red hover:underline">
                      {c.submitLink}
                    </Link>
                  </p>
                  <button
                    type="submit"
                    disabled={status === "sending"}
                    className="group inline-flex items-center gap-2 rounded-full bg-brand-red px-7 py-3 text-sm font-semibold text-white shadow-md transition duration-300 hover:-translate-y-0.5 hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {status === "sending" ? common.form.sending : c.send}
                    {status === "sending" ? (
                      <i className="fa-solid fa-circle-notch animate-spin text-xs" aria-hidden="true" />
                    ) : (
                      <ArrowRightIcon className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                    )}
                  </button>
                </div>
              </form>
            </div>

            {/* Liens utiles : pastilles comme les connexions sociales du modèle */}
            <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
              {c.usefulLinks.map((link) => (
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

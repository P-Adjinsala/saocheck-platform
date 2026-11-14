import { useMemo, useState, type FormEvent, type ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import AppShell from "../../components/layout/AppShell";
import { useLanguage } from "../../context/LanguageContext";
import { isApiError } from "../../services/api";
import { claimsApi } from "../../services/team";

/* ================================================================== */
/* Types et constantes                                                 */
/* ================================================================== */

type Category = "politics" | "economy" | "education" | "security" | "health" | "other";
type Urgency = "normal" | "urgent";

interface SubmissionForm {
  title: string;
  url: string;
  description: string;
  category: Category;
  urgency: Urgency;
}

const categories: { id: Category; icon: string }[] = [
  { id: "politics", icon: "fa-landmark" },
  { id: "economy", icon: "fa-coins" },
  { id: "education", icon: "fa-graduation-cap" },
  { id: "security", icon: "fa-shield-halved" },
  { id: "health", icon: "fa-heart-pulse" },
  { id: "other", icon: "fa-ellipsis" },
];

// Plateformes reconnues à partir du lien collé.
const platforms: { pattern: RegExp; key: string; label: string; icon: string }[] = [
  { pattern: /(^|\.)facebook\.com$|(^|\.)fb\.watch$/, key: "facebook", label: "Facebook", icon: "fa-brands fa-facebook-f" },
  { pattern: /(^|\.)(x|twitter)\.com$/, key: "twitter", label: "X / Twitter", icon: "fa-brands fa-x-twitter" },
  { pattern: /(^|\.)tiktok\.com$/, key: "tiktok", label: "TikTok", icon: "fa-brands fa-tiktok" },
  { pattern: /(^|\.)(youtube\.com|youtu\.be)$/, key: "youtube", label: "YouTube", icon: "fa-brands fa-youtube" },
  { pattern: /(^|\.)(wa\.me|whatsapp\.com)$/, key: "whatsapp", label: "WhatsApp", icon: "fa-brands fa-whatsapp" },
  { pattern: /(^|\.)(t\.me|telegram\.org)$/, key: "telegram", label: "Telegram", icon: "fa-brands fa-telegram" },
  { pattern: /(^|\.)instagram\.com$/, key: "instagram", label: "Instagram", icon: "fa-brands fa-instagram" },
];

// Catégories du formulaire → thématiques officielles (constants/editorial).
const THEMATIQUE_OF: Record<Category, string | undefined> = {
  politics: "politique-gouvernance",
  economy: "economie",
  education: "education",
  security: "securite",
  health: "sante",
  other: undefined,
};

const TITLE_MAX = 160;
const DESCRIPTION_MAX = 2000;
const DESCRIPTION_GOOD = 80; // longueur à partir de laquelle la description est jugée utile

const field =
  "w-full rounded-lg border border-transparent bg-gray-100 px-4 py-3 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:bg-white focus:ring-2 focus:ring-brand-red/20";
const fieldError = "bg-brand-light ring-2 ring-brand-red/30";

function analyseUrl(value: string): { valid: boolean; host: string; platform?: (typeof platforms)[number] } | null {
  const raw = value.trim();
  if (!raw) return null;
  try {
    const url = new URL(raw.startsWith("http") ? raw : `https://${raw}`);
    const host = url.hostname.replace(/^www\./, "");
    if (!host.includes(".")) return { valid: false, host };
    return { valid: true, host, platform: platforms.find((p) => p.pattern.test(host)) };
  } catch {
    return { valid: false, host: raw };
  }
}

/* ================================================================== */
/* Éléments réutilisables                                              */
/* ================================================================== */

function Step({ index, title, hint, done, children }: { index: number; title: string; hint: string; done: boolean; children: ReactNode }) {
  return (
    <section className="relative pl-14">
      <span
        className={`absolute left-0 top-0 flex h-10 w-10 items-center justify-center rounded-full font-display text-sm font-extrabold transition-colors duration-300 ${
          done ? "bg-brand-red text-white shadow-md shadow-brand-red/30" : "bg-white text-gray-400 ring-2 ring-gray-200"
        }`}
        aria-hidden="true"
      >
        {done ? <i className="fa-solid fa-check" /> : index}
      </span>
      <h2 className="font-display text-lg font-bold tracking-tight text-gray-900">{title}</h2>
      <p className="mt-0.5 text-xs text-gray-500">{hint}</p>
      <div className="mt-4">{children}</div>
    </section>
  );
}

/* ================================================================== */
/* Page                                                                */
/* ================================================================== */

export default function SoumettreFaitPage() {
  const navigate = useNavigate();
  const { t } = useLanguage();

  // Traduction avec repli : affiche le texte français si la clé manque.
  const tr = (key: string, fallback: string) => {
    const value = t(key);
    return !value || value === key ? fallback : value;
  };

  const [form, setForm] = useState<SubmissionForm>({
    title: "",
    url: "",
    description: "",
    category: "other",
    urgency: "normal",
  });
  const [error, setError] = useState("");
  const [touched, setTouched] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  function update<K extends keyof SubmissionForm>(key: K, value: SubmissionForm[K]) {
    setForm((current) => ({ ...current, [key]: value }));
    if (error) setError("");
  }

  const urlInfo = useMemo(() => analyseUrl(form.url), [form.url]);
  const titleMissing = touched && !form.title.trim();
  const descriptionMissing = touched && !form.description.trim();

  // Complétude du signalement (aide l'équipe à prioriser).
  const checks = [
    { label: tr("submission.checkTitle", "Titre clair"), ok: form.title.trim().length >= 10 },
    { label: tr("submission.checkCategory", "Catégorie choisie"), ok: form.category !== "other" },
    { label: tr("submission.checkSource", "Lien vers la source"), ok: Boolean(urlInfo?.valid) },
    { label: tr("submission.checkContext", "Contexte détaillé"), ok: form.description.trim().length >= DESCRIPTION_GOOD },
  ];
  const completeness = Math.round((checks.filter((c) => c.ok).length / checks.length) * 100);
  const quality =
    completeness === 100
      ? tr("submission.qualityExcellent", "Excellent")
      : completeness >= 50
        ? tr("submission.qualityGood", "Bon")
        : tr("submission.qualityLow", "À compléter");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setTouched(true);

    if (!form.title.trim() || !form.description.trim()) {
      setError(t("submission.validation"));
      return;
    }
    if (urlInfo && !urlInfo.valid) {
      setError(tr("submission.invalidUrl", "Le lien saisi ne semble pas valide."));
      return;
    }

    setSubmitting(true);
    try {
      const url = form.url.trim();
      const claim = await claimsApi.create({
        title: form.title.trim(),
        claim_text: form.description.trim(),
        thematique: THEMATIQUE_OF[form.category],
        platform: urlInfo?.platform?.key ?? (url ? "website" : undefined),
        source_url: url ? (url.startsWith("http") ? url : `https://${url}`) : undefined,
        risk_level: form.urgency === "urgent" ? "high" : "medium",
      });
      navigate("/soumettre/confirmation", { state: { ...form, reference: claim.reference, id: claim.id } });
    } catch (failure) {
      setSubmitting(false);
      setError(
        isApiError(failure, 422)
          ? tr("submission.invalidFields", "Vérifiez les informations : description de 5 caractères au moins et lien valide.")
          : tr("submission.saveError", "L'envoi a échoué. Réessayez dans un instant."),
      );
    }
  }

  const journey = [
    { icon: "fa-paper-plane", title: tr("submission.stepSent", "Signalement reçu"), text: tr("submission.stepSentHint", "Il rejoint la file de la veille.") },
    { icon: "fa-robot", title: tr("submission.stepTriage", "Tri par l'IA"), text: tr("submission.stepTriageHint", "Score de risque et doublons détectés.") },
    { icon: "fa-user-check", title: tr("submission.stepCheck", "Vérification humaine"), text: tr("submission.stepCheckHint", "Un fact-checker enquête sur les sources.") },
    { icon: "fa-bullhorn", title: tr("submission.stepPublish", "Publication"), text: tr("submission.stepPublishHint", "Le verdict est publié sur le portail.") },
  ];

  const ring = 2 * Math.PI * 30;

  return (
    <AppShell>
      <div className="min-h-full bg-gray-100">
        <div className="space-y-6 px-3 py-4 md:px-4 md:py-5 lg:px-5 lg:py-6">
          {/* ============================ Bannière ============================ */}
          <section className="relative overflow-hidden rounded-xl bg-gradient-to-br from-brand-red via-red-800 to-red-950 p-7 text-white shadow-lg shadow-brand-red/20 sm:p-9">
            <span className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full border border-white/10" />
            <span className="pointer-events-none absolute -right-4 -top-8 h-40 w-40 rounded-full border border-white/10" />
            <span className="pointer-events-none absolute -bottom-24 left-1/4 h-56 w-56 rounded-full bg-white/5" />
            <div className="relative flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
              <div className="max-w-xl">
                <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-[0.6875rem] font-bold uppercase tracking-widest ring-1 ring-white/25">
                  <i className="fa-solid fa-bullhorn" aria-hidden="true" />
                  {tr("submission.kicker", "Nouveau signalement")}
                </span>
                <h1 className="mt-4 font-display text-3xl font-extrabold tracking-tight md:text-4xl">{t("submission.title")}</h1>
                <p className="mt-2 text-sm leading-relaxed text-white/80">{t("submission.description")}</p>
              </div>
              <div className="hidden shrink-0 items-center gap-3 md:flex" aria-hidden="true">
                {journey.map((step, i) => (
                  <div key={step.icon} className="flex items-center gap-3">
                    <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-white/15 ring-1 ring-white/25 backdrop-blur-sm">
                      <i className={`fa-solid ${step.icon}`} />
                    </span>
                    {i < journey.length - 1 && <span className="h-px w-5 bg-white/40" />}
                  </div>
                ))}
              </div>
            </div>
          </section>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_21.25rem]">
            {/* ============================ Formulaire ============================ */}
            <form onSubmit={submit} noValidate className="rounded-xl bg-white p-6 ring-1 ring-gray-200 sm:p-8">
              <div className="relative space-y-9">

                {/* 1. L'information */}
                <Step
                  index={1}
                  title={tr("submission.stepInfo", "L'information")}
                  hint={tr("submission.stepInfoHint", "Résumez en une phrase ce qui circule.")}
                  done={form.title.trim().length > 0}
                >
                  <label className="block">
                    <span className="flex items-center justify-between text-sm font-semibold text-gray-700">
                      {t("submission.factTitle")}
                      <span className={`text-[0.6875rem] font-semibold tabular-nums ${form.title.length > TITLE_MAX * 0.9 ? "text-brand-red" : "text-gray-400"}`}>
                        {form.title.length}/{TITLE_MAX}
                      </span>
                    </span>
                    <input
                      type="text"
                      value={form.title}
                      maxLength={TITLE_MAX}
                      onChange={(e) => update("title", e.target.value)}
                      aria-invalid={titleMissing}
                      className={`mt-2 ${field} ${titleMissing ? fieldError : ""}`}
                      placeholder={t("submission.factTitlePlaceholder")}
                    />
                  </label>

                  <fieldset className="mt-5">
                    <legend className="text-sm font-semibold text-gray-700">{t("submission.categoryLabel")}</legend>
                    <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3">
                      {categories.map((c) => {
                        const active = form.category === c.id;
                        return (
                          <button
                            key={c.id}
                            type="button"
                            role="radio"
                            aria-checked={active}
                            onClick={() => update("category", c.id)}
                            className={`group flex items-center gap-3 rounded-lg px-3 py-3 text-left text-sm font-semibold transition duration-300 hover:-translate-y-0.5 ${
                              active ? "bg-gray-900 text-white shadow-md" : "bg-gray-50 text-gray-700 ring-1 ring-gray-200 hover:bg-white hover:shadow-sm"
                            }`}
                          >
                            <span
                              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition ${
                                active ? "bg-brand-red text-white" : "bg-white text-gray-500 group-hover:text-brand-red"
                              }`}
                            >
                              <i className={`fa-solid ${c.icon}`} aria-hidden="true" />
                            </span>
                            <span className="truncate">{t(`submission.categories.${c.id}`)}</span>
                          </button>
                        );
                      })}
                    </div>
                  </fieldset>
                </Step>

                {/* 2. La source */}
                <Step
                  index={2}
                  title={tr("submission.stepSource", "La source")}
                  hint={tr("submission.stepSourceHint", "Où l'avez-vous vue ? Un lien accélère la vérification.")}
                  done={Boolean(urlInfo?.valid)}
                >
                  <label className="block">
                    <span className="text-sm font-semibold text-gray-700">{t("submission.urlLabel")}</span>
                    <div className="relative mt-2">
                      <i
                        className={`${urlInfo?.platform?.icon ?? "fa-solid fa-link"} pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-sm ${
                          urlInfo?.valid ? "text-brand-red" : "text-gray-400"
                        }`}
                        aria-hidden="true"
                      />
                      <input
                        type="url"
                        inputMode="url"
                        value={form.url}
                        onChange={(e) => update("url", e.target.value)}
                        aria-invalid={urlInfo ? !urlInfo.valid : undefined}
                        className={`${field} pl-11 pr-10 ${urlInfo && !urlInfo.valid ? fieldError : ""}`}
                        placeholder="https://..."
                      />
                      {form.url && (
                        <button
                          type="button"
                          onClick={() => update("url", "")}
                          aria-label={tr("submission.clear", "Effacer")}
                          className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-gray-400 transition hover:bg-gray-200 hover:text-gray-900"
                        >
                          <i className="fa-solid fa-xmark text-xs" aria-hidden="true" />
                        </button>
                      )}
                    </div>
                  </label>
                  {urlInfo && (
                    <p
                      className={`mt-2 inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold ${
                        urlInfo.valid ? "bg-green-50 text-green-700" : "bg-brand-light text-brand-red"
                      }`}
                    >
                      <i className={`fa-solid ${urlInfo.valid ? "fa-circle-check" : "fa-circle-exclamation"}`} aria-hidden="true" />
                      {urlInfo.valid
                        ? `${urlInfo.platform ? urlInfo.platform.label : tr("submission.website", "Site web")} · ${urlInfo.host}`
                        : tr("submission.invalidUrl", "Le lien saisi ne semble pas valide.")}
                    </p>
                  )}

                  <div className="mt-5">
                    <span className="text-sm font-semibold text-gray-700">{tr("submission.urgency", "Urgence")}</span>
                    <div role="radiogroup" className="mt-2 grid grid-cols-2 gap-2 rounded-lg bg-gray-100 p-1 sm:max-w-md">
                      {(["normal", "urgent"] as Urgency[]).map((u) => {
                        const active = form.urgency === u;
                        return (
                          <button
                            key={u}
                            type="button"
                            role="radio"
                            aria-checked={active}
                            onClick={() => update("urgency", u)}
                            className={`inline-flex items-center justify-center gap-2 rounded-xl px-3 py-2 text-xs font-bold transition duration-300 ${
                              active
                                ? u === "urgent"
                                  ? "bg-brand-red text-white shadow-sm"
                                  : "bg-white text-gray-900 shadow-sm"
                                : "text-gray-500 hover:text-gray-900"
                            }`}
                          >
                            <i className={`fa-solid ${u === "urgent" ? "fa-bolt" : "fa-clock"}`} aria-hidden="true" />
                            {u === "urgent" ? tr("submission.urgent", "Urgent, diffusion rapide") : tr("submission.normal", "Normale")}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </Step>

                {/* 3. Le contexte */}
                <Step
                  index={3}
                  title={tr("submission.stepContext", "Le contexte")}
                  hint={tr("submission.stepContextHint", "Qui le dit, où, quand, et pourquoi cela vous paraît douteux.")}
                  done={form.description.trim().length >= DESCRIPTION_GOOD}
                >
                  <label className="block">
                    <span className="flex items-center justify-between text-sm font-semibold text-gray-700">
                      {t("submission.descriptionLabel")}
                      <span className="text-[0.6875rem] font-semibold tabular-nums text-gray-400">
                        {form.description.length}/{DESCRIPTION_MAX}
                      </span>
                    </span>
                    <textarea
                      value={form.description}
                      maxLength={DESCRIPTION_MAX}
                      onChange={(e) => update("description", e.target.value)}
                      rows={7}
                      aria-invalid={descriptionMissing}
                      className={`mt-2 resize-none ${field} leading-relaxed ${descriptionMissing ? fieldError : ""}`}
                      placeholder={t("submission.descriptionPlaceholder")}
                    />
                  </label>
                  <div className="mt-2 h-1 overflow-hidden rounded-full bg-gray-100" aria-hidden="true">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        form.description.trim().length >= DESCRIPTION_GOOD ? "bg-green-500" : "bg-gradient-to-r from-red-300 to-brand-red"
                      }`}
                      style={{ width: `${Math.min(100, (form.description.trim().length / DESCRIPTION_GOOD) * 100)}%` }}
                    />
                  </div>
                  <p className="mt-1.5 text-[0.6875rem] text-gray-400">
                    {form.description.trim().length >= DESCRIPTION_GOOD
                      ? tr("submission.contextGood", "Contexte suffisant, merci !")
                      : tr("submission.contextMore", "Quelques détails de plus aideront l'équipe.")}
                  </p>
                </Step>

                {/* Fil vertical reliant les étapes (placé en dernier pour ne pas décaler la première) */}
                <span className="absolute bottom-10 left-5 top-10 w-px bg-gray-200" aria-hidden="true" />
              </div>

              {error && (
                <div role="alert" className="mt-7 flex items-start gap-3 rounded-lg bg-brand-light px-4 py-3 text-sm font-semibold text-brand-red">
                  <i className="fa-solid fa-circle-exclamation mt-0.5" aria-hidden="true" />
                  <span>{error}</span>
                </div>
              )}

              <div className="mt-8 flex flex-col-reverse gap-3 border-t border-gray-100 pt-6 sm:flex-row sm:items-center sm:justify-between">
                <button
                  type="button"
                  onClick={() => navigate("/dashboard")}
                  className="inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-bold text-gray-600 transition hover:bg-gray-100 hover:text-gray-900"
                >
                  <i className="fa-solid fa-arrow-left text-xs" aria-hidden="true" />
                  {t("common.cancel")}
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="group inline-flex items-center justify-center gap-3 rounded-full bg-brand-red py-2 pl-6 pr-2 text-sm font-bold text-white shadow-lg shadow-brand-red/25 transition duration-300 hover:-translate-y-0.5 hover:shadow-xl disabled:translate-y-0 disabled:opacity-70"
                >
                  {t("submission.submit")}
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-brand-red transition duration-300 group-hover:-rotate-12">
                    <i className={`fa-solid ${submitting ? "fa-spinner fa-spin" : "fa-paper-plane"} text-xs`} aria-hidden="true" />
                  </span>
                </button>
              </div>
            </form>

            {/* ============================ Panneau latéral ============================ */}
            <aside className="space-y-6 lg:sticky lg:top-6 lg:self-start">
              {/* Complétude */}
              <section className="rounded-xl bg-white p-6 ring-1 ring-gray-200">
                <div className="flex items-center gap-4">
                  <div className="relative h-20 w-20 shrink-0">
                    <svg viewBox="0 0 72 72" className="h-full w-full -rotate-90" aria-hidden="true">
                      <circle cx="36" cy="36" r="30" fill="none" stroke="#f3f4f6" strokeWidth="7" />
                      <circle
                        cx="36"
                        cy="36"
                        r="30"
                        fill="none"
                        stroke={completeness === 100 ? "#16a34a" : "#af101a"}
                        strokeWidth="7"
                        strokeLinecap="round"
                        strokeDasharray={ring}
                        strokeDashoffset={ring * (1 - completeness / 100)}
                        className="transition-all duration-700"
                      />
                    </svg>
                    <span className="absolute inset-0 flex items-center justify-center font-display text-lg font-extrabold text-gray-900">
                      {completeness}%
                    </span>
                  </div>
                  <div>
                    <p className="text-[0.6875rem] font-bold uppercase tracking-wider text-gray-400">{tr("submission.quality", "Qualité du signalement")}</p>
                    <p className="font-display text-xl font-extrabold text-gray-900">{quality}</p>
                  </div>
                </div>
                <ul className="mt-5 space-y-2">
                  {checks.map((c) => (
                    <li key={c.label} className="flex items-center gap-2.5 text-sm">
                      <span
                        className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[0.625rem] transition ${
                          c.ok ? "bg-green-500 text-white" : "bg-gray-100 text-gray-300"
                        }`}
                      >
                        <i className="fa-solid fa-check" aria-hidden="true" />
                      </span>
                      <span className={c.ok ? "font-semibold text-gray-800" : "text-gray-500"}>{c.label}</span>
                    </li>
                  ))}
                </ul>
              </section>

              {/* Aperçu en direct */}
              <section className="relative overflow-hidden rounded-xl bg-gradient-to-br from-gray-900 via-red-950 to-brand-red p-6 text-white shadow-lg">
                <span className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full border border-white/10" />
                <p className="relative text-[0.6875rem] font-bold uppercase tracking-widest text-white/60">{tr("submission.preview", "Aperçu pour l'équipe")}</p>
                <div className="relative mt-4 rounded-lg bg-white p-4 text-gray-900 shadow-xl">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-light px-2.5 py-1 text-[0.625rem] font-bold text-brand-red">
                      <i className={`fa-solid ${categories.find((c) => c.id === form.category)?.icon}`} aria-hidden="true" />
                      {t(`submission.categories.${form.category}`)}
                    </span>
                    {form.urgency === "urgent" && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-brand-red px-2.5 py-1 text-[0.625rem] font-bold text-white">
                        <i className="fa-solid fa-bolt" aria-hidden="true" />
                        {tr("submission.urgentShort", "Urgent")}
                      </span>
                    )}
                  </div>
                  <p className={`mt-3 font-display text-base font-bold leading-snug ${form.title ? "text-gray-900" : "text-gray-300"}`}>
                    {form.title || tr("submission.previewTitle", "Le titre de votre signalement")}
                  </p>
                  <p className={`mt-1.5 line-clamp-3 text-xs leading-relaxed ${form.description ? "text-gray-600" : "text-gray-300"}`}>
                    {form.description || tr("submission.previewDescription", "Le contexte apparaîtra ici au fil de la saisie.")}
                  </p>
                  {urlInfo?.valid && (
                    <p className="mt-3 flex items-center gap-2 truncate border-t border-gray-100 pt-3 text-[0.6875rem] font-semibold text-gray-500">
                      <i className={urlInfo.platform?.icon ?? "fa-solid fa-globe"} aria-hidden="true" />
                      {urlInfo.host}
                    </p>
                  )}
                </div>
              </section>

              {/* Parcours */}
              <section className="rounded-xl bg-white p-6 ring-1 ring-gray-200">
                <h2 className="font-display text-base font-bold tracking-tight text-gray-900">{tr("submission.whatNext", "Et ensuite ?")}</h2>
                <ol className="relative mt-4 space-y-4">
                  <span className="absolute bottom-3 left-[1.05rem] top-3 w-px bg-gray-200" aria-hidden="true" />
                  {journey.map((step, i) => (
                    <li key={step.icon} className="relative flex gap-3">
                      <span
                        className={`relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs ${
                          i === 0 ? "bg-brand-red text-white shadow-md shadow-brand-red/30" : "bg-white text-gray-500 ring-1 ring-gray-200"
                        }`}
                      >
                        <i className={`fa-solid ${step.icon}`} aria-hidden="true" />
                      </span>
                      <div>
                        <p className="text-sm font-bold text-gray-900">{step.title}</p>
                        <p className="text-xs text-gray-500">{step.text}</p>
                      </div>
                    </li>
                  ))}
                </ol>
              </section>
            </aside>
          </div>
        </div>
      </div>
    </AppShell>
  );
}

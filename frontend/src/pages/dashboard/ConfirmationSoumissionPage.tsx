import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import AppShell from "../../components/layout/AppShell";
import { useLanguage } from "../../context/LanguageContext";
import SuccessScene, { makeReference, rise } from "../../components/dashboard/SuccessScene";

interface SubmissionState {
  title?: string;
  url?: string;
  description?: string;
  category?: string;
  urgency?: "normal" | "urgent";
}

type StepState = "done" | "running" | "next" | "pending";

const CATEGORY_ICONS: Record<string, string> = {
  politics: "fa-landmark",
  economy: "fa-coins",
  education: "fa-graduation-cap",
  security: "fa-shield-halved",
  health: "fa-heart-pulse",
  other: "fa-ellipsis",
};

function hostOf(url?: string): string {
  if (!url) return "";
  try {
    return new URL(url.startsWith("http") ? url : `https://${url}`).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

export default function ConfirmationSoumissionPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { t, language } = useLanguage();

  // Traduction avec repli : affiche le texte français si la clé manque.
  const tr = (key: string, fallback: string) => {
    const value = t(key);
    return !value || value === key ? fallback : value;
  };

  const state = (location.state as SubmissionState | null) ?? {};
  const title = state.title?.trim();
  const category = state.category && CATEGORY_ICONS[state.category] ? state.category : "other";
  const urgent = state.urgency === "urgent";

  const [reference] = useState(() => makeReference("SIG"));
  const [receivedAt] = useState(() => new Date());
  const [copied, setCopied] = useState(false);
  // Simulation du tri automatique : en cours, puis terminé.
  const [triaged, setTriaged] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => setTriaged(true), 3600);
    return () => window.clearTimeout(timer);
  }, []);

  const message = title
    ? t("submissionConfirmation.messageWithTitle").replace("{title}", title)
    : t("submissionConfirmation.message");
  const time = new Intl.DateTimeFormat(language, { hour: "2-digit", minute: "2-digit" }).format(receivedAt);

  async function copyReference() {
    try {
      await navigator.clipboard.writeText(reference);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Presse-papiers indisponible : la référence reste lisible à l'écran.
    }
  }

  const steps: { icon: string; title: string; text: string; state: StepState }[] = [
    {
      icon: "fa-paper-plane",
      title: tr("submissionConfirmation.stepReceived", "Signalement reçu"),
      text: `${tr("submissionConfirmation.at", "Aujourd'hui à")} ${time}`,
      state: "done",
    },
    {
      icon: "fa-robot",
      title: tr("submissionConfirmation.stepTriage", "Tri par l'IA"),
      text: !triaged
        ? tr("submissionConfirmation.triageRunning", "Analyse du risque et recherche de doublons…")
        : urgent
          ? tr("submissionConfirmation.triageHigh", "Terminé · priorité haute")
          : tr("submissionConfirmation.triageNormal", "Terminé · priorité normale"),
      state: triaged ? "done" : "running",
    },
    {
      icon: "fa-user-check",
      title: tr("submissionConfirmation.stepCheck", "Vérification humaine"),
      text: triaged
        ? tr("submissionConfirmation.queued", "Dans la file de l'équipe de vérification")
        : tr("submissionConfirmation.waiting", "En attente"),
      state: triaged ? "next" : "pending",
    },
    {
      icon: "fa-bullhorn",
      title: tr("submissionConfirmation.stepPublish", "Publication du verdict"),
      text: tr("submissionConfirmation.publishHint", "Une fois vérifié, le verdict est publié sur le portail."),
      state: "pending",
    },
  ];

  return (
    <AppShell>
      <div className="min-h-full bg-gray-100">
        <div className="mx-auto max-w-5xl space-y-6 p-4 md:p-6 lg:p-8">
          <SuccessScene
            orbit={["fa-solid fa-paper-plane", "fa-solid fa-robot", "fa-solid fa-user-check", "fa-solid fa-bullhorn"]}
            kicker={tr("submissionConfirmation.kicker", "Signalement transmis")}
            title={t("submissionConfirmation.title")}
            message={message}
          >
            <div className="inline-flex max-w-full items-center gap-3 rounded-full bg-white/10 py-1.5 pl-4 pr-1.5 text-sm ring-1 ring-white/25 backdrop-blur-sm">
              <span className="hidden text-white/70 sm:inline">{tr("submissionConfirmation.reference", "Référence")}</span>
              <span className="font-mono font-bold tracking-wider">{reference}</span>
              <button
                type="button"
                onClick={copyReference}
                className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-xs font-bold text-brand-red transition hover:scale-105"
              >
                <i className={`fa-solid ${copied ? "fa-check" : "fa-copy"}`} aria-hidden="true" />
                {copied ? tr("submissionConfirmation.copied", "Copiée") : tr("submissionConfirmation.copy", "Copier")}
              </button>
            </div>
          </SuccessScene>

          <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
            {/* Récapitulatif */}
            <section className="sc-rise flex flex-col rounded-3xl bg-white p-6 ring-1 ring-gray-200" style={rise(1.0)}>
              <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400">
                {tr("submissionConfirmation.recap", "Votre signalement")}
              </p>
              <div className="mt-4 flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-light px-3 py-1 text-xs font-bold text-brand-red">
                  <i className={`fa-solid ${CATEGORY_ICONS[category]}`} aria-hidden="true" />
                  {t(`submission.categories.${category}`)}
                </span>
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${
                    urgent ? "bg-brand-red text-white" : "bg-gray-100 text-gray-600"
                  }`}
                >
                  <i className={`fa-solid ${urgent ? "fa-bolt" : "fa-clock"}`} aria-hidden="true" />
                  {urgent ? tr("submission.urgentShort", "Urgent") : tr("submissionConfirmation.normalPriority", "Priorité normale")}
                </span>
              </div>
              <h2 className="mt-4 font-display text-xl font-bold leading-snug text-gray-900">
                {title || tr("submissionConfirmation.untitled", "Signalement sans titre")}
              </h2>
              {state.description && <p className="mt-2 line-clamp-4 text-sm leading-relaxed text-gray-600">{state.description}</p>}
              <div className="mt-auto pt-5">
                {state.url ? (
                  <a
                    href={state.url.startsWith("http") ? state.url : `https://${state.url}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex items-center gap-3 rounded-2xl bg-gray-50 px-4 py-3 text-sm ring-1 ring-gray-200 transition hover:bg-white hover:shadow-md"
                  >
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-gray-500 shadow-sm transition group-hover:text-brand-red">
                      <i className="fa-solid fa-link" aria-hidden="true" />
                    </span>
                    <span className="min-w-0 flex-1 truncate font-semibold text-gray-700">{hostOf(state.url)}</span>
                    <i className="fa-solid fa-arrow-up-right-from-square text-xs text-gray-400 transition group-hover:text-brand-red" aria-hidden="true" />
                  </a>
                ) : (
                  <p className="flex items-center gap-2 rounded-2xl bg-gray-50 px-4 py-3 text-xs text-gray-500 ring-1 ring-gray-200">
                    <i className="fa-solid fa-circle-info" aria-hidden="true" />
                    {tr("submissionConfirmation.noUrl", "Aucun lien source fourni")}
                  </p>
                )}
              </div>
            </section>

            {/* Suivi en direct */}
            <section className="sc-rise rounded-3xl bg-white p-6 ring-1 ring-gray-200" style={rise(1.15)}>
              <div className="flex items-center justify-between gap-3">
                <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400">
                  {tr("submissionConfirmation.tracking", "Suivi du traitement")}
                </p>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-green-50 px-2.5 py-1 text-[10px] font-bold text-green-700">
                  <span className="h-1.5 w-1.5 rounded-full bg-green-500 motion-safe:animate-pulse" />
                  {tr("submissionConfirmation.live", "En direct")}
                </span>
              </div>
              <ol className="relative mt-5 space-y-5">
                {steps.map((step, i) => (
                  <li key={step.icon} className="sc-rise relative flex gap-4" style={rise(1.3 + i * 0.15)}>
                    {i < steps.length - 1 && (
                      <span className="absolute left-5 top-11 -ml-px h-[calc(100%-1.5rem)] w-0.5 overflow-hidden rounded-full bg-gray-100" aria-hidden="true">
                        <span
                          className="block w-full bg-brand-red transition-all duration-1000 ease-out"
                          style={{ height: step.state === "done" ? "100%" : "0%" }}
                        />
                      </span>
                    )}
                    <span
                      className={`relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm transition-all duration-500 ${
                        step.state === "done"
                          ? "bg-brand-red text-white shadow-md shadow-brand-red/30"
                          : step.state === "running"
                            ? "bg-white text-brand-red ring-2 ring-brand-red"
                            : step.state === "next"
                              ? "bg-white text-gray-900 ring-2 ring-gray-900"
                              : "bg-white text-gray-300 ring-1 ring-gray-200"
                      }`}
                    >
                      {step.state === "running" && <span className="absolute inset-0 rounded-full bg-brand-red/20 motion-safe:animate-ping" />}
                      <i className={`fa-solid ${step.state === "done" ? "fa-check" : step.icon} relative`} aria-hidden="true" />
                    </span>
                    <div className="min-w-0 flex-1 pt-1">
                      <div className="flex items-center gap-2">
                        <p className={`text-sm font-bold ${step.state === "pending" ? "text-gray-400" : "text-gray-900"}`}>{step.title}</p>
                        {step.state === "next" && (
                          <span className="rounded-full bg-gray-900 px-2 py-0.5 text-[10px] font-bold text-white">
                            {tr("submissionConfirmation.nextStep", "Prochaine étape")}
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 text-xs text-gray-500">{step.text}</p>
                      {step.state === "running" && (
                        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-gray-100">
                          <div
                            className="h-full w-full rounded-full bg-gradient-to-r from-red-300 to-brand-red"
                            style={{ animation: "sc-grow 3.4s ease-in-out both" }}
                          />
                        </div>
                      )}
                    </div>
                  </li>
                ))}
              </ol>
            </section>
          </div>

          {/* Actions */}
          <div className="sc-rise flex flex-col-reverse items-stretch gap-3 sm:flex-row sm:items-center sm:justify-center" style={rise(1.6)}>
            <button
              type="button"
              onClick={() => navigate("/soumettre")}
              className="inline-flex items-center justify-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-bold text-gray-800 ring-1 ring-gray-300 transition duration-300 hover:-translate-y-0.5 hover:ring-gray-900"
            >
              <i className="fa-solid fa-plus text-xs" aria-hidden="true" />
              {t("submissionConfirmation.another")}
            </button>
            <button
              type="button"
              onClick={() => navigate("/veille")}
              className="inline-flex items-center justify-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-bold text-gray-800 ring-1 ring-gray-300 transition duration-300 hover:-translate-y-0.5 hover:ring-gray-900"
            >
              <i className="fa-solid fa-satellite-dish text-xs" aria-hidden="true" />
              {tr("submissionConfirmation.monitoring", "Voir la veille")}
            </button>
            <button
              type="button"
              onClick={() => navigate("/dashboard")}
              className="sc-shine group relative inline-flex items-center justify-center gap-3 overflow-hidden rounded-full bg-brand-red py-2 pl-6 pr-2 text-sm font-bold text-white shadow-lg shadow-brand-red/25 transition duration-300 hover:-translate-y-0.5 hover:shadow-xl"
            >
              {t("submissionConfirmation.dashboard")}
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-brand-red transition duration-300 group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5">
                <i className="fa-solid fa-arrow-right text-xs rtl:-scale-x-100" aria-hidden="true" />
              </span>
            </button>
          </div>
        </div>
      </div>
    </AppShell>
  );
}

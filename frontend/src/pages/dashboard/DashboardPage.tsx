import { Fragment, useMemo, useState, type CSSProperties, type ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import AppShell from "../../components/layout/AppShell";
import { useLanguage } from "../../context/LanguageContext";
import { usePublicDashboard } from "../../context/PublicDashboard";
import { observatoireContent } from "../../content/public/observatoire";
import { ROUTES } from "../../constants/editorial";
import { useLocalized } from "../../i18n/localized";
import { VERDICTS_BY_KEY } from "../../constants/editorial";
import { useDashboardOverview, type AlertItem, type Period as ApiPeriod } from "../../services/team";
import { INTL_LOCALES } from "../../i18n/localized";
import { platformMeta } from "./monitoring/platforms";
import { useNumberFormat, useRelativeTime } from "./useRelativeTime";

/* ------------------------------------------------------------------ */
/* Périodes et repères visuels                                         */
/* ------------------------------------------------------------------ */

const periods = ["last24h", "last7days", "last30days"] as const;
type Period = (typeof periods)[number];
const API_PERIOD: Record<Period, ApiPeriod> = { last24h: "24h", last7days: "7d", last30days: "30d" };

const PRIORITY_RISKS = new Set(["high", "critical"]);

const FACT_CHECK_STATUS: Record<string, string> = {
  draft: "Brouillon",
  edition: "En édition",
  chief_review: "Validation du rédacteur en chef",
  published: "Publiée",
  unpublished: "Retirée",
};

const REPORT_ICONS: Record<string, string> = {
  draft: "fa-pen-ruler",
  edition: "fa-user-pen",
  chief_review: "fa-user-check",
  published: "fa-globe",
  unpublished: "fa-eye-slash",
};

/* ------------------------------------------------------------------ */
/* Éléments visuels réutilisables                                      */
/* ------------------------------------------------------------------ */

// Hachures grises (valeurs faibles), comme dans le modèle.
const hatch: CSSProperties = {
  backgroundImage: "repeating-linear-gradient(135deg, rgb(209 213 219) 0 2px, transparent 2px 8px)",
};

const card = "rounded-xl bg-white p-6 ring-1 ring-gray-200 transition-shadow duration-300 hover:shadow-lg";

function ArrowCapsule({ inverted = false }: { inverted?: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ring-1 transition duration-300 motion-safe:group-hover:-rotate-45 ${
        inverted
          ? "bg-white text-brand-red ring-white"
          : "bg-white text-gray-700 ring-gray-300 group-hover:bg-brand-red group-hover:text-white group-hover:ring-brand-red"
      }`}
    >
      <i className="fa-solid fa-arrow-right text-sm" />
    </span>
  );
}

function CardTitle({ title, subtitle, action }: { title: string; subtitle?: string; action?: ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-3">
      <div className="min-w-0">
        <h2 className="font-display text-lg font-bold tracking-tight text-gray-900">{title}</h2>
        {subtitle && <p className="mt-0.5 text-xs text-gray-500">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

function PillButton({ children, onClick }: { children: ReactNode; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold text-brand-red ring-1 ring-brand-red/40 transition duration-300 hover:bg-brand-red hover:text-white hover:ring-brand-red"
    >
      {children}
    </button>
  );
}

/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */

export default function DashboardPage({ onShowMonitoring }: { onShowMonitoring?: () => void } = {}) {
  // Sur le portail (Observatoire) : même écran, lecture seule, sans le texte des alertes.
  const publicView = usePublicDashboard();
  const pub = useLocalized(observatoireContent);
  const Shell = publicView ? Fragment : AppShell;
  const Title = publicView ? "h2" : "h1";
  const teamNavigate = useNavigate();
  // Liens internes de l'équipe → équivalents publics (onglet Veille, formulaire public, vérifications).
  const navigate = (to: string) => {
    if (!publicView) return teamNavigate(to);
    if (to === "/veille") return onShowMonitoring?.();
    if (to === "/soumettre") return teamNavigate(ROUTES.soumettre);
    if (to === "/investigations" || to === "/publications") return teamNavigate(ROUTES.verifications);
  };
  const { t, language } = useLanguage();

  // Traduction avec repli : les nouvelles clés s'affichent en français
  // tant qu'elles ne sont pas ajoutées aux fichiers de langue.
  const tr = (key: string, fallback: string) => {
    const value = t(key);
    return !value || value === key ? fallback : value;
  };

  const [period, setPeriod] = useState<Period>("last24h");
  const [search, setSearch] = useState("");
  const [priority, setPriority] = useState("all");
  const [hoveredBar, setHoveredBar] = useState<number | null>(null);

  const overview = useDashboardOverview(API_PERIOD[period]);
  const data = overview.data;
  const relativeTime = useRelativeTime();
  const formatNumber = useNumberFormat();

  const periodLabel = t(`dashboard.${period}`);
  const riskLabel = (risk: string) =>
    risk === "critical"
      ? t("dashboard.critical")
      : risk === "high"
        ? tr("dashboard.high", "Élevée")
        : risk === "medium"
          ? t("dashboard.medium")
          : tr("dashboard.low", "Faible");

  const alerts = data?.latest_alerts ?? [];
  const filteredAlerts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return alerts.filter((alert) => {
      const haystack = `${alert.title} ${alert.reference} ${alert.platform ?? ""} ${alert.source_name ?? ""}`.toLowerCase();
      const matchesPriority =
        priority === "all" || (priority === "critical" ? PRIORITY_RISKS.has(alert.risk_level) : !PRIORITY_RISKS.has(alert.risk_level));
      return (q === "" || haystack.includes(q)) && matchesPriority;
    });
  }, [alerts, search, priority]);

  const topAlert = data?.priority_alert ?? null;

  // Affirmations détectées sur les 7 derniers jours (le dernier = aujourd'hui).
  const weekly = data?.weekly ?? [];
  const weeklyCounts = weekly.map((day) => day.count);
  const weekDays = useMemo(() => {
    const fmt = new Intl.DateTimeFormat(INTL_LOCALES[language], { weekday: "narrow", timeZone: "UTC" });
    return weekly.map((day) => fmt.format(new Date(`${day.date}T00:00:00Z`)));
  }, [weekly, language]);

  const maxValue = Math.max(1, ...weeklyCounts);
  const weekTotal = weeklyCounts.reduce((a, b) => a + b, 0);
  const shownBar = hoveredBar ?? weeklyCounts.indexOf(Math.max(...weeklyCounts, 0));

  /** « Analyser » ouvre l'atelier d'investigation sur l'affirmation liée à l'alerte. */
  function handleAnalyze(alert: AlertItem) {
    if (publicView) return;
    navigate(`/investigations?claim=${encodeURIComponent(alert.claim_id)}`);
  }

  const confidence = data?.confidence;
  const confidenceValue = confidence?.average != null ? `${formatNumber(confidence.average * 100, { maximumFractionDigits: 1 })} %` : "—";
  const confidenceSplit = { high: confidence?.high ?? 0, medium: confidence?.medium ?? 0, low: confidence?.low ?? 0 };
  const change = data?.contents.change;

  const kpis = [
    {
      key: "analyzed",
      label: t("dashboard.analyzedContent"),
      value: data ? formatNumber(data.contents.value) : "—",
      trend:
        change == null
          ? tr("dashboard.noComparison", "Pas de période précédente à comparer")
          : `${change > 0 ? "+" : ""}${formatNumber(change)} % ${tr("dashboard.vsPrevious", "par rapport à la période précédente")}`,
      trendIcon: change != null && change < 0 ? "fa-arrow-trend-down" : "fa-arrow-trend-up",
      to: "/veille",
    },
    {
      key: "suspicious",
      label: t("dashboard.suspiciousContent"),
      value: data ? formatNumber(data.claims.value) : "—",
      trend: data?.claims.share != null ? `${formatNumber(data.claims.share)} % ${t("dashboard.ofTotal")}` : tr("dashboard.signalsDetected", "Signaux à vérifier"),
      trendIcon: "fa-percent",
      to: "/veille",
    },
    {
      key: "alerts",
      label: t("dashboard.activeAlerts"),
      value: data ? formatNumber(data.alerts.active) : "—",
      trend: `${data ? formatNumber(data.alerts.high) : "—"} ${t("dashboard.highSeverity")}`,
      trendIcon: "fa-triangle-exclamation",
      to: "/veille",
    },
    {
      key: "confidence",
      label: t("dashboard.averageConfidence"),
      value: confidenceValue,
      trend: confidence?.count
        ? `${formatNumber(confidence.count)} ${tr("dashboard.analysesCount", "analyses automatiques")}`
        : tr("dashboard.noAnalysis", "Aucune analyse automatique sur la période"),
      trendIcon: "fa-brain",
      to: "/investigations",
    },
  ];

  // Jauge semi-circulaire : segments en % de l'arc (pathLength = 100).
  const segments = [
    { value: confidenceSplit.high, stroke: "#7f1d1d", dot: "bg-red-900", label: tr("dashboard.confidenceHigh", "Élevée") },
    { value: confidenceSplit.medium, stroke: "currentColor", dot: "bg-brand-red", label: tr("dashboard.confidenceMedium", "Moyenne") },
    { value: confidenceSplit.low, stroke: "url(#dash-hatch)", dot: "bg-white ring-1 ring-gray-300", label: tr("dashboard.confidenceLow", "Faible") },
  ];
  const gap = 1.5;
  let cursor = 0;
  const arcs = segments.map((s) => {
    const arc = { ...s, start: cursor, length: Math.max(s.value - gap, 0) };
    cursor += s.value;
    return arc;
  });

  return (
    <Shell>
      <div className="min-h-full bg-gray-100">
        <div className="space-y-6 px-3 py-4 md:px-4 md:py-5 lg:px-5 lg:py-6">
          {/* ===================== En-tête ===================== */}
          <header className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <Title className="font-display text-3xl font-extrabold tracking-tight text-gray-900 md:text-4xl max-sm:sr-only">
                {t("dashboard.title")}
              </Title>
              <p className="mt-1.5 text-sm text-gray-500">{t("dashboard.subtitle")}</p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div
                role="radiogroup"
                aria-label={t("dashboard.period")}
                className="inline-flex rounded-full bg-white p-1 ring-1 ring-gray-200"
              >
                {periods.map((p) => (
                  <button
                    key={p}
                    type="button"
                    role="radio"
                    aria-checked={period === p}
                    onClick={() => setPeriod(p)}
                    className={`rounded-full px-4 py-2 text-xs font-bold transition duration-300 ${
                      period === p ? "bg-gray-900 text-white shadow-sm" : "text-gray-500 hover:text-gray-900"
                    }`}
                  >
                    {t(`dashboard.${p}`)}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => navigate("/veille")}
                className="rounded-full bg-white px-5 py-2.5 text-sm font-bold text-gray-800 ring-1 ring-gray-300 transition duration-300 hover:-translate-y-0.5 hover:ring-gray-900"
              >
                {t("dashboard.viewMonitoring")}
              </button>

              <button
                type="button"
                onClick={() => navigate("/soumettre")}
                className="inline-flex items-center gap-2 rounded-full bg-brand-red px-5 py-2.5 text-sm font-bold text-white shadow-md shadow-brand-red/25 transition duration-300 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-brand-red/30"
              >
                <i className="fa-solid fa-plus" aria-hidden="true" />
                {publicView ? pub.submit : tr("dashboard.submitFact", "Soumettre un fait")}
              </button>
            </div>
          </header>

          {/* Données indisponibles */}
          {overview.error ? (
            <div role="alert" className="flex items-center justify-between gap-4 rounded-lg bg-white px-5 py-3.5 text-sm text-gray-800 shadow-sm ring-1 ring-brand-red/20">
              <span className="flex items-center gap-3">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-light text-brand-red">
                  <i className="fa-solid fa-plug-circle-exclamation text-xs" aria-hidden="true" />
                </span>
                {tr("common.loadErrorText", "Le serveur ne répond pas pour le moment. Réessayez dans un instant.")}
              </span>
              <button type="button" onClick={overview.reload} className="rounded-full bg-gray-900 px-4 py-1.5 text-xs font-bold text-white">
                {tr("common.retry", "Réessayer")}
              </button>
            </div>
          ) : null}

          {/* ===================== Indicateurs ===================== */}
          <section className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {kpis.map((kpi, index) => {
              const featured = index === 0;
              return (
                <button
                  key={kpi.key}
                  type="button"
                  title={kpi.key === "confidence" ? tr("dashboard.confidenceHelp", "Probabilité que le modèle donne à sa propre prédiction (type de manipulation). C'est un indicateur interne : seule l'équipe pose un verdict.") : undefined}
                  onClick={() => navigate(kpi.to)}
                  className={`group relative overflow-hidden rounded-xl p-6 text-left transition duration-300 hover:shadow-xl motion-safe:hover:-translate-y-1.5 ${
                    featured
                      ? "bg-gradient-to-br from-gray-900 via-gray-800 to-gray-700 text-white shadow-lg shadow-gray-900/20"
                      : "bg-white text-gray-900 ring-1 ring-gray-200"
                  }`}
                >
                  {featured && (
                    <>
                      <span className="pointer-events-none absolute -right-10 -top-10 h-36 w-36 rounded-full bg-white/10" />
                      <span className="pointer-events-none absolute -bottom-16 right-12 h-32 w-32 rounded-full bg-white/5" />
                    </>
                  )}
                  <div className="relative flex items-start justify-between gap-3">
                    <p className={`text-sm font-semibold ${featured ? "text-white/90" : "text-gray-700"}`}>{kpi.label}</p>
                    <ArrowCapsule inverted={featured} />
                  </div>
                  <p className="relative mt-4 font-display text-5xl font-extrabold tracking-tight">{kpi.value}</p>
                  <p
                    className={`relative mt-4 inline-flex items-center gap-2 text-xs font-medium ${
                      featured ? "text-white/85" : "text-gray-500"
                    }`}
                  >
                    <span
                      className={`flex h-5 w-6 items-center justify-center rounded-md text-[0.625rem] ring-1 ${
                        featured ? "ring-white/40" : "text-brand-red ring-brand-red/30"
                      }`}
                    >
                      <i className={`fa-solid ${kpi.trendIcon}`} aria-hidden="true" />
                    </span>
                    {kpi.trend}
                  </p>
                </button>
              );
            })}
          </section>

          {/* ========= Ligne 2 : tendance · alerte prioritaire · rapports ========= */}
          <section className="grid grid-cols-1 gap-5 lg:grid-cols-4">
            {/* Tendance hebdomadaire */}
            <article className={`${card} lg:col-span-2`}>
              <CardTitle
                title={tr("dashboard.weeklyTrend", "Signaux détectés")}
                subtitle={`${formatNumber(weekTotal)} ${
                  weekTotal === 1
                    ? tr("dashboard.thisWeekOne", "signal sur les 7 derniers jours")
                    : tr("dashboard.thisWeek", "signaux sur les 7 derniers jours")
                }`}
              />
              <div
                className="mt-8 flex h-48 items-end justify-between gap-3 sm:gap-5"
                onMouseLeave={() => setHoveredBar(null)}
              >
                {weeklyCounts.map((value, i) => {
                  const ratio = value / maxValue;
                  const isPeak = value > 0 && value === maxValue;
                  const isLow = ratio < 0.5;
                  const active = i === shownBar;
                  const tone = isLow ? "bg-white ring-1 ring-gray-300" : isPeak ? "bg-red-950" : active ? "bg-red-400" : "bg-brand-red";
                  return (
                    <div key={i} className="flex h-full flex-1 flex-col items-center justify-end gap-2">
                      <div className="relative flex w-full flex-1 items-end justify-center">
                        <button
                          type="button"
                          aria-label={`${weekDays[i]} : ${value}`}
                          onMouseEnter={() => setHoveredBar(i)}
                          onFocus={() => setHoveredBar(i)}
                          onBlur={() => setHoveredBar(null)}
                          style={{ height: `${Math.max(ratio * 100, 12)}%`, ...(isLow ? hatch : {}) }}
                          className={`relative w-full max-w-[3.25rem] rounded-full outline-none transition duration-300 motion-safe:hover:scale-x-110 focus-visible:ring-4 focus-visible:ring-brand-red/30 ${tone}`}
                        >
                          {active && (
                            <span className="absolute -top-2 left-1/2 -translate-x-1/2 -translate-y-full whitespace-nowrap rounded-lg bg-gray-900 px-2 py-1 text-[0.625rem] font-bold text-white shadow">
                              {value}
                            </span>
                          )}
                        </button>
                      </div>
                      <span className={`text-xs font-semibold capitalize ${active ? "text-gray-900" : "text-gray-400"}`}>
                        {weekDays[i]}
                      </span>
                    </div>
                  );
                })}
              </div>
            </article>

            {/* Alerte prioritaire */}
            <article className={`${card} flex flex-col`}>
              <CardTitle title={tr("dashboard.priorityAlert", "Alerte prioritaire")} />
              {topAlert ? (
                <>
                  <span className="mt-4 inline-flex w-fit items-center gap-1.5 rounded-full bg-brand-light px-3 py-1 text-[0.6875rem] font-bold uppercase tracking-wide text-brand-red">
                    <span className="relative flex h-2 w-2">
                      <span className="absolute inline-flex h-full w-full rounded-full bg-brand-red opacity-60 motion-safe:animate-ping" />
                      <span className="relative inline-flex h-2 w-2 rounded-full bg-brand-red" />
                    </span>
                    {riskLabel(topAlert.risk_level)}
                  </span>
                  <h3 className="mt-3 font-display text-xl font-bold leading-snug tracking-tight text-gray-900">
                    {publicView ? pub.publicAlertTitle(topAlert.reference) : topAlert.title}
                  </h3>
                  <p className="mt-2 text-xs text-gray-500">
                    {topAlert.reference} · {relativeTime(topAlert.created_at)}
                  </p>
                  <p className="mt-1 text-xs text-gray-500">
                    {[topAlert.source_name, topAlert.platform && platformMeta(topAlert.platform).label].filter(Boolean).join(" · ") || topAlert.claim_reference}
                    {topAlert.confidence != null && (
                      <>
                        {" · "}
                        <span className="font-semibold text-gray-800">
                          {t("dashboard.aiScore")} {formatNumber(topAlert.confidence * 100, { maximumFractionDigits: 0 })} %
                        </span>
                      </>
                    )}
                  </p>
                  {!publicView && (
                  <div className="mt-auto pt-5">
                    <button
                      type="button"
                      onClick={() => handleAnalyze(topAlert)}
                      className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-brand-red to-red-800 px-5 py-3 text-sm font-bold text-white shadow-md shadow-brand-red/25 transition duration-300 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-brand-red/30"
                    >
                      <i className="fa-solid fa-magnifying-glass-chart" aria-hidden="true" />
                      {t("dashboard.analyze")}
                    </button>
                  </div>
                  )}
                </>
              ) : (
                <p className="mt-6 flex flex-1 flex-col items-center justify-center gap-2 rounded-lg bg-gray-50 p-6 text-center text-sm text-gray-500">
                  <i className="fa-solid fa-shield-heart text-2xl text-gray-300" aria-hidden="true" />
                  {data ? tr("dashboard.noActiveAlert", "Aucune alerte en attente.") : tr("common.loading", "Chargement…")}
                </p>
              )}
            </article>

            {/* Rapports récents */}
            <article className={card}>
              <CardTitle
                title={t("dashboard.recentReports")}
                action={<PillButton onClick={() => navigate("/investigations")}>{tr("dashboard.viewAll", "Voir tout")}</PillButton>}
              />
              <ul className="mt-4 space-y-1">
                {(data?.reports ?? []).map((report) => {
                  const verdict = report.verdict ? VERDICTS_BY_KEY[report.verdict] : undefined;
                  return (
                    <li key={report.id}>
                      <button
                        type="button"
                        onClick={() =>
                          publicView && report.slug ? teamNavigate(`${ROUTES.verifications}/${report.slug}`) : navigate("/publications")
                        }
                        className="group flex w-full items-center gap-3 rounded-lg p-2 text-left transition hover:bg-gray-50"
                      >
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-light text-brand-red transition duration-300 group-hover:bg-brand-red group-hover:text-white">
                          <i className={`fa-solid ${REPORT_ICONS[report.status] ?? "fa-file-lines"} text-sm`} aria-hidden="true" />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-semibold text-gray-900">{report.title}</span>
                          <span className="mt-0.5 block truncate text-[0.6875rem] text-gray-500">
                            {verdict && <span className="font-semibold text-gray-800">{verdict.label} · </span>}
                            {tr(`dashboard.factCheckStatus.${report.status}`, FACT_CHECK_STATUS[report.status] ?? report.status)}
                            {report.author ? ` · ${report.author}` : ""}
                          </span>
                        </span>
                        <span className="shrink-0 text-[0.6875rem] text-gray-400">{relativeTime(report.updated_at)}</span>
                      </button>
                    </li>
                  );
                })}
                {data && data.reports.length === 0 && (
                  <li className="rounded-lg bg-gray-50 p-6 text-center text-sm text-gray-500">
                    {tr("dashboard.noReport", "Aucune vérification pour le moment.")}
                  </li>
                )}
              </ul>
            </article>
          </section>

          {/* ========= Ligne 3 : alertes · confiance IA · sources ========= */}
          <section className="grid grid-cols-1 gap-5 lg:grid-cols-4">
            {/* Dernières alertes */}
            <article className={`${card} lg:col-span-2`}>
              <CardTitle
                title={t("dashboard.latestAlerts")}
                subtitle={`${t("dashboard.alertsDetected")} ${periodLabel.toLowerCase()}.`}
                action={
                  <PillButton onClick={() => navigate("/veille")}>
                    {t("dashboard.viewMonitoring")}
                    <i className="fa-solid fa-arrow-right text-[0.625rem]" aria-hidden="true" />
                  </PillButton>
                }
              />

              <div className="mt-4 flex flex-col gap-2 sm:flex-row">
                {!publicView && (
                <div className="relative flex-1">
                  <i
                    className="fa-solid fa-magnifying-glass pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-xs text-gray-400"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder={t("dashboard.searchAlert")}
                    aria-label={t("dashboard.searchAlert")}
                    className="w-full rounded-full border border-transparent bg-gray-100 py-2.5 pl-10 pr-4 text-sm outline-none transition focus:bg-white focus:ring-2 focus:ring-brand-red/20"
                  />
                </div>
                )}
                <select
                  value={priority}
                  onChange={(event) => setPriority(event.target.value)}
                  aria-label={t("dashboard.allPriorities")}
                  className="rounded-full border border-transparent bg-gray-100 px-4 py-2.5 text-sm text-gray-700 outline-none transition focus:bg-white focus:ring-2 focus:ring-brand-red/20"
                >
                  <option value="all">{t("dashboard.allPriorities")}</option>
                  <option value="critical">{t("dashboard.critical")}</option>
                  <option value="medium">{t("dashboard.medium")}</option>
                </select>
              </div>

              <ul className="mt-3 space-y-1">
                {filteredAlerts.length > 0 ? (
                  filteredAlerts.map((alert) => {
                    const critical = PRIORITY_RISKS.has(alert.risk_level);
                    return (
                      <li key={alert.id}>
                        <div className="flex items-center gap-3 rounded-lg p-2.5 transition hover:bg-gray-50">
                          <span
                            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${
                              critical ? "bg-brand-light text-brand-red" : "bg-orange-50 text-orange-600"
                            }`}
                          >
                            <i
                              className={`fa-solid ${critical ? "fa-triangle-exclamation" : "fa-circle-exclamation"} text-sm`}
                              aria-hidden="true"
                            />
                          </span>
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-semibold text-gray-900">
                              {publicView ? pub.publicAlertTitle(alert.reference) : alert.title}
                            </p>
                            <p className="mt-0.5 truncate text-[0.6875rem] text-gray-500">
                              {[alert.reference, alert.source_name ?? (alert.platform && platformMeta(alert.platform).label), relativeTime(alert.created_at)]
                                .filter(Boolean)
                                .join(" · ")}
                              {alert.confidence != null && (
                                <>
                                  {" · "}
                                  <span className="font-semibold text-gray-700">
                                    {t("dashboard.aiScore")} {formatNumber(alert.confidence * 100, { maximumFractionDigits: 0 })} %
                                  </span>
                                </>
                              )}
                            </p>
                          </div>
                          <span
                            className={`hidden shrink-0 rounded-md px-2 py-0.5 text-[0.625rem] font-bold uppercase ring-1 sm:inline ${
                              critical ? "text-brand-red ring-brand-red/30" : "text-orange-600 ring-orange-300"
                            }`}
                          >
                            {riskLabel(alert.risk_level)}
                          </span>
                          {!publicView && (
                          <button
                            type="button"
                            onClick={() => handleAnalyze(alert)}
                            className="shrink-0 rounded-full px-3.5 py-1.5 text-xs font-bold text-gray-700 ring-1 ring-gray-300 transition duration-300 hover:bg-gray-900 hover:text-white hover:ring-gray-900"
                          >
                            {t("dashboard.analyze")}
                          </button>
                          )}
                        </div>
                      </li>
                    );
                  })
                ) : (
                  <li className="rounded-lg bg-gray-50 p-8 text-center text-sm text-gray-500">
                    <i className="fa-solid fa-magnifying-glass mb-2 block text-2xl text-gray-300" aria-hidden="true" />
                    {t("dashboard.noAlertFound")}
                  </li>
                )}
              </ul>
            </article>

            {/* Confiance IA */}
            <article className={`${card} flex flex-col`}>
              <CardTitle title={t("dashboard.averageConfidence")} />
              <div className="relative mx-auto mt-6 w-full max-w-[15rem] text-brand-red">
                <svg viewBox="0 0 200 110" className="w-full" role="img" aria-label={`${t("dashboard.averageConfidence")} ${confidenceValue}`}>
                  <defs>
                    <pattern id="dash-hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
                      <rect width="6" height="6" fill="white" />
                      <line x1="0" y1="0" x2="0" y2="6" stroke="#9ca3af" strokeWidth="2.5" />
                    </pattern>
                  </defs>
                  {arcs.map((arc) => (
                    <path
                      key={arc.label}
                      d="M 20 100 A 80 80 0 0 1 180 100"
                      pathLength={100}
                      fill="none"
                      stroke={arc.stroke}
                      strokeWidth={28}
                      strokeDasharray={`${arc.length} 100`}
                      strokeDashoffset={-arc.start}
                    />
                  ))}
                </svg>
                <p className="absolute inset-x-0 bottom-0 text-center font-display text-4xl font-extrabold tracking-tight text-gray-900">
                  {confidenceValue}
                </p>
              </div>
              <ul className="mt-auto flex flex-wrap justify-center gap-x-4 gap-y-2 pt-6 text-xs text-gray-600">
                {segments.map((s, i) => (
                  <li key={s.label} className="inline-flex items-center gap-1.5">
                    <span className={`h-3 w-3 rounded-full ${s.dot}`} style={i === 2 ? hatch : undefined} />
                    {s.label} <span className="font-semibold text-gray-900">{s.value}%</span>
                  </li>
                ))}
              </ul>
            </article>

            {/* Sources actives (carte sombre, comme le « Time Tracker » du modèle) */}
            <article className="relative flex flex-col overflow-hidden rounded-xl bg-gradient-to-br from-gray-900 via-gray-800 to-gray-700 p-6 text-white shadow-lg">
              <span className="pointer-events-none absolute -right-14 -top-14 h-44 w-44 rounded-full border border-white/10" />
              <span className="pointer-events-none absolute -right-4 -top-4 h-24 w-24 rounded-full border border-white/10" />
              <span className="pointer-events-none absolute -bottom-20 -left-10 h-48 w-48 rounded-full bg-white/5" />

              <div className="relative flex items-start justify-between gap-3">
                <div>
                  <h2 className="font-display text-lg font-bold tracking-tight">{t("dashboard.activeSources")}</h2>
                  <p className="mt-0.5 text-xs text-white/60">{t("dashboard.monitoringConnections")}</p>
                </div>
                <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-1 text-[0.625rem] font-bold uppercase tracking-wide">
                  <span className="h-1.5 w-1.5 rounded-full bg-green-400 motion-safe:animate-pulse" />
                  {tr("dashboard.live", "En direct")}
                </span>
              </div>

              <ul className="relative mt-5 space-y-2">
                {(data?.sources ?? []).map((source) => {
                  const ok = source.active && source.last_status !== "error";
                  const status = !source.active
                    ? tr("dashboard.sourceStatus.paused", "En pause")
                    : source.last_status === "error"
                      ? tr("dashboard.sourceStatus.error", "Erreur de connexion")
                      : source.last_status === "never"
                        ? tr("dashboard.sourceStatus.waiting", "En attente de collecte")
                        : t("dashboard.sourceStatus.connected");
                  return (
                    <li
                      key={source.id}
                      className="flex items-center gap-3 rounded-lg bg-white/10 px-3 py-2.5 backdrop-blur-sm transition hover:bg-white/15"
                    >
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/15">
                        <i className={`${platformMeta(source.platform).icon} text-sm`} aria-hidden="true" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold">{source.name}</p>
                        <p className={`text-[0.6875rem] ${ok ? "text-green-300" : "text-orange-300"}`}>{status}</p>
                      </div>
                      <i
                        className={`fa-solid ${ok ? "fa-circle-check text-green-300" : "fa-circle-exclamation text-orange-300"} text-sm`}
                        aria-hidden="true"
                      />
                    </li>
                  );
                })}
                {data && data.sources.length === 0 && (
                  <li className="rounded-lg bg-white/10 px-3 py-4 text-center text-xs text-white/75">
                    {tr("dashboard.noSource", "Aucune source de veille configurée.")}
                  </li>
                )}
              </ul>

              {!publicView && (
              <div className="relative mt-auto pt-5">
                <button
                  type="button"
                  onClick={() => navigate("/sources")}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-bold text-gray-900 transition duration-300 hover:-translate-y-0.5 hover:bg-brand-light hover:text-brand-red"
                >
                  {t("dashboard.manage")}
                  <i className="fa-solid fa-arrow-right text-xs" aria-hidden="true" />
                </button>
              </div>
              )}
            </article>
          </section>
        </div>
      </div>
    </Shell>
  );
}

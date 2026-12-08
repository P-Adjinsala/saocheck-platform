import { Fragment, useCallback, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import AppShell from "../../components/layout/AppShell";
import { useAuth } from "../../context/AuthContext";
import { usePublicDashboard } from "../../context/PublicDashboard";
import { observatoireContent } from "../../content/public/observatoire";
import { useLocalized } from "../../i18n/localized";
import { useLanguage } from "../../context/LanguageContext";
import { THEMATIQUES_BY_KEY, VERDICTS_BY_KEY } from "../../constants/editorial";
import { INTL_LOCALES } from "../../i18n/localized";
import { isApiError } from "../../services/api";
import { keywordsApi, useDashboardStats, useKeywords, useMonitoringOverview, useSignals, type RiskLevel, type Signal } from "../../services/team";
import { useDebouncedValue } from "../../utils/useDebouncedValue";
import { PLATFORM_FILTERS, platformMeta } from "./monitoring/platforms";
import { useNumberFormat, useRelativeTime } from "./useRelativeTime";

/* ================================================================== */
/* Configuration                                                       */
/* ================================================================== */

// Couleurs des courbes des trois plateformes les plus actives (contraste fort entre les séries).
const lineColors = [
  { stroke: "#450a0a", dot: "bg-red-950" },
  { stroke: "#af101a", dot: "bg-brand-red" },
  { stroke: "#9ca3af", dot: "bg-gray-400" },
];

const riskOptions: { value: RiskLevel | "all"; labelKey: string }[] = [
  { value: "all", labelKey: "all" },
  { value: "critical", labelKey: "critical" },
  { value: "high", labelKey: "high" },
  { value: "medium", labelKey: "medium" },
  { value: "low", labelKey: "low" },
];

const riskStyle: Record<RiskLevel, { chip: string; dot: string; icon: string; tile: string }> = {
  critical: { chip: "bg-red-950 text-white", dot: "bg-white", icon: "fa-skull-crossbones", tile: "bg-red-950 text-white" },
  high: { chip: "bg-brand-light text-brand-red", dot: "bg-brand-red", icon: "fa-triangle-exclamation", tile: "bg-brand-light text-brand-red" },
  medium: { chip: "bg-amber-50 text-amber-700", dot: "bg-amber-500", icon: "fa-eye", tile: "bg-amber-50 text-amber-600" },
  low: { chip: "bg-gray-100 text-gray-600", dot: "bg-gray-400", icon: "fa-circle-info", tile: "bg-gray-100 text-gray-500" },
};

const keywordTone: Record<string, { bubble: string; bar: string }> = {
  high: { bubble: "bg-red-950 text-white", bar: "bg-red-950" },
  medium: { bubble: "bg-brand-red text-white", bar: "bg-brand-red" },
  low: { bubble: "bg-red-300 text-red-950", bar: "bg-red-300" },
};

// Position des bulles (en % du conteneur), de la plus grosse à la plus petite.
const bubbleSpots = [
  { left: 27, top: 48 },
  { left: 68, top: 30 },
  { left: 77, top: 73 },
  { left: 50, top: 82 },
];

/* ================================================================== */
/* Éléments visuels réutilisables                                      */
/* ================================================================== */

const dots: CSSProperties = {
  backgroundImage: "radial-gradient(circle, rgb(229 231 235) 1.6px, transparent 1.7px)",
  backgroundSize: "16px 16px",
  maskImage: "linear-gradient(to left, black, transparent)",
  WebkitMaskImage: "linear-gradient(to left, black, transparent)",
};

const card = "rounded-xl bg-white p-6 ring-1 ring-gray-200 transition-shadow duration-300 hover:shadow-lg";

/** Courbe lissée (Catmull-Rom → Bézier) passant par tous les points. */
function smoothPath(points: { x: number; y: number }[]) {
  if (points.length === 0) return "";
  let d = `M ${points[0].x} ${points[0].y}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i - 1] ?? points[i];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[i + 2] ?? p2;
    const c1x = p1.x + (p2.x - p0.x) / 6;
    const c1y = p1.y + (p2.y - p0.y) / 6;
    const c2x = p2.x - (p3.x - p1.x) / 6;
    const c2y = p2.y - (p3.y - p1.y) / 6;
    d += ` C ${c1x} ${c1y}, ${c2x} ${c2y}, ${p2.x} ${p2.y}`;
  }
  return d;
}

/** Bandeau de section : pictogramme, titre et chiffres clés en ligne. */
function SectionBand({
  icon,
  title,
  stats,
  aside,
}: {
  icon: string;
  title: string;
  stats: { label: string; value: string; tone?: string }[];
  aside?: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-3 rounded-lg bg-white px-5 py-3.5 ring-1 ring-gray-200 lg:flex-row lg:items-center lg:justify-between">
      <div className="flex items-center gap-3">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-red text-white shadow-md shadow-brand-red/25">
          <i className={`fa-solid ${icon} text-sm`} aria-hidden="true" />
        </span>
        <h2 className="font-display text-lg font-bold tracking-tight text-gray-900">{title}</h2>
        {aside}
      </div>
      <dl className="flex flex-wrap items-baseline gap-x-6 gap-y-1.5">
        {stats.map((s) => (
          <div key={s.label} className="flex items-baseline gap-2">
            <dt className="text-xs text-gray-500">{s.label} :</dt>
            <dd className={`font-display text-xl font-extrabold tabular-nums ${s.tone ?? "text-gray-900"}`}>{s.value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

function CardTitle({ title, subtitle, action }: { title: string; subtitle?: string; action?: ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-3">
      <div className="min-w-0">
        <h3 className="font-display text-lg font-bold tracking-tight text-gray-900">{title}</h3>
        {subtitle && <p className="mt-0.5 text-xs text-gray-500">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

function Legend({ items: entries }: { items: { label: string; dot: string }[] }) {
  return (
    <ul className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-[0.6875rem] text-gray-500">
      {entries.map((e) => (
        <li key={e.label} className="inline-flex items-center gap-1.5">
          <span className={`h-2.5 w-2.5 rounded-full ${e.dot}`} />
          {e.label}
        </li>
      ))}
    </ul>
  );
}

function TrendBadge({ value, inverted = false }: { value: number | null; inverted?: boolean }) {
  if (value === null) return null;
  const up = value >= 0;
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[0.6875rem] font-bold ${
        inverted ? "bg-white/15 text-white ring-1 ring-white/30" : up ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"
      }`}
    >
      <i className={`fa-solid ${up ? "fa-arrow-trend-up" : "fa-arrow-trend-down"} text-[0.5625rem]`} aria-hidden="true" />
      {up ? "+" : ""}
      {value}%
    </span>
  );
}

/* ================================================================== */
/* Page                                                                */
/* ================================================================== */

/** Nombre de signaux visibles d'emblée ; les suivants défilent dans la liste. */
const VISIBLE_SIGNALS = 4;

/**
 * Limite la hauteur d'une liste à ses `rows` premiers éléments (hauteur réelle, mesurée),
 * pour faire défiler le reste dans la liste plutôt que d'allonger la page.
 */
function useRowsHeight<T extends HTMLElement>(rows: number, deps: unknown) {
  const ref = useRef<T>(null);
  const [maxHeight, setMaxHeight] = useState<number | undefined>(undefined);

  const measure = useCallback(() => {
    const list = ref.current;
    if (!list) return;
    const last = list.children[rows - 1] as HTMLElement | undefined;
    if (list.children.length <= rows || !last) {
      setMaxHeight(undefined);
      return;
    }
    const paddingBottom = Number.parseFloat(getComputedStyle(list).paddingBottom) || 0;
    setMaxHeight(Math.ceil(last.offsetTop + last.offsetHeight + paddingBottom));
  }, [rows]);

  useLayoutEffect(() => {
    const list = ref.current;
    if (!list) return;
    list.scrollTop = 0;
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(list);
    Array.from(list.children).forEach((child) => observer.observe(child));
    return () => observer.disconnect();
  }, [measure, deps]);

  return { ref, maxHeight };
}

export default function VeillePage() {
  // Sur le portail (Observatoire) : même écran, lecture seule, sans le texte des signaux.
  const publicView = usePublicDashboard();
  const pub = useLocalized(observatoireContent);
  const Shell = publicView ? Fragment : AppShell;
  const Title = publicView ? "h2" : "h1";
  const [params] = useSearchParams();
  const { t, language } = useLanguage();

  // Traduction avec repli : les nouvelles clés s'affichent en français
  // tant qu'elles ne sont pas ajoutées aux fichiers de langue.
  const tr = (key: string, fallback: string) => {
    const value = t(key);
    return !value || value === key ? fallback : value;
  };

  const navigate = useNavigate();
  const isAdmin = useAuth().hasRole("administrator") && !publicView;
  const relativeTime = useRelativeTime();
  const formatNumber = useNumberFormat();
  const fmtNumber = (n: number) => formatNumber(n);
  const platformLabel = (platform: string | null) => platformMeta(platform, tr("monitoring.otherPlatform", "Autre")).label;

  const [query, setQuery] = useState(params.get("q") ?? "");
  const [riskFilter, setRiskFilter] = useState<RiskLevel | "all">("all");
  const [channelFilter, setChannelFilter] = useState<string>("all");
  const [notice, setNotice] = useState("");
  const [newKeyword, setNewKeyword] = useState("");
  const [hoveredBar, setHoveredBar] = useState<number | null>(null);
  const [hoveredSlice, setHoveredSlice] = useState<string | null>(null);
  const [hoveredDay, setHoveredDay] = useState<number | null>(null);

  // Chiffres des dernières 24 h et flux des derniers signaux (filtres appliqués par l'API).
  const overviewQuery = useMonitoringOverview("24h");
  const stats = useDashboardStats().data;
  const overview = overviewQuery.data;
  const keywordsQuery = useKeywords("24h");
  const search = useDebouncedValue(query.trim(), 350);
  const signalsQuery = useSignals({
    q: search || undefined,
    risk: riskFilter === "all" ? undefined : riskFilter,
    platform: channelFilter === "all" ? undefined : channelFilter,
    limit: 30,
  });
  const filtered: Signal[] = signalsQuery.data?.items ?? [];
  const { ref: signalListRef, maxHeight: signalListHeight } = useRowsHeight<HTMLUListElement>(VISIBLE_SIGNALS, filtered);
  const totalSignals = signalsQuery.data?.total ?? 0;

  const riskTotals: Record<RiskLevel, number> = overview?.risk_totals ?? { critical: 0, high: 0, medium: 0, low: 0 };
  const allRisks = Object.values(riskTotals).reduce((a, b) => a + b, 0);

  const hasFilters = query !== "" || riskFilter !== "all" || channelFilter !== "all";
  const confidences = filtered.map((item) => item.confidence).filter((value): value is number => value !== null);
  const avgConfidence = confidences.length ? Math.round((confidences.reduce((a, b) => a + b, 0) / confidences.length) * 1000) / 10 : null;
  // Compteurs des filtres : mêmes signaux que la liste (recherche et plateforme comprises), pas les seules 24 h.
  const listRisks = signalsQuery.data?.risk_counts ?? null;
  const riskCount = (r: RiskLevel | "all") =>
    listRisks ? (r === "all" ? Object.values(listRisks).reduce((a, b) => a + b, 0) : listRisks[r]) : r === "all" ? allRisks : riskTotals[r];

  const locale = INTL_LOCALES[language];

  const today = useMemo(
    () => new Intl.DateTimeFormat(locale, { weekday: "long", day: "numeric", month: "long", year: "numeric" }).format(new Date()),
    [locale],
  );

  // Tranches de 24 h : heures ; volume en % de la tranche la plus chargée pour la hauteur des barres.
  const trendRaw = overview?.trend ?? [];
  const trendMax = Math.max(1, ...trendRaw.map((bar) => bar.total));
  const hourFmt = useMemo(() => new Intl.DateTimeFormat(locale, { hour: "2-digit", minute: "2-digit" }), [locale]);
  const trendBars = trendRaw.map((bar, i) => ({
    label: i === trendRaw.length - 1 ? "now" : hourFmt.format(new Date(bar.start)),
    total: (bar.total / trendMax) * 100,
    priority: (bar.priority / trendMax) * 100,
    rawTotal: bar.total,
    rawPriority: bar.priority,
  }));
  const trendSum = trendRaw.reduce((s, b) => s + b.total, 0);
  const trendPriority = trendRaw.reduce((s, b) => s + b.priority, 0);
  const peak = trendBars.length ? trendBars.reduce((best, bar) => (bar.rawTotal > best.rawTotal ? bar : best), trendBars[0]) : null;

  const platformSplit = (overview?.platforms ?? []).map((p) => ({ source: p.platform, share: p.share, volume: p.volume, trend: p.change }));
  const platformVolume = platformSplit.reduce((s, p) => s + p.volume, 0);

  const weeklyByPlatform = (overview?.weekly_by_platform ?? []).map((serie) => ({ source: serie.platform, values: serie.values }));
  const weeklyTotals = (overview?.weekly_days ?? []).map((_, i) => weeklyByPlatform.reduce((s, serie) => s + (serie.values[i] ?? 0), 0));
  const weekDays = useMemo(() => {
    const fmt = new Intl.DateTimeFormat(locale, { weekday: "short", timeZone: "UTC" });
    return (overview?.weekly_days ?? []).map((day) => fmt.format(new Date(`${day}T00:00:00Z`)).replace(".", ""));
  }, [overview?.weekly_days, locale]);

  const byThematique = (overview?.by_thematique ?? []).map((item) => ({ key: item.thematique, value: item.value }));
  const recentAnalyses = overview?.recent_analyses ?? [];
  const processing = {
    detected: overview?.processing.detected ?? 0,
    analysed: overview?.processing.analysed ?? 0,
    inProgress: overview?.processing.in_progress ?? 0,
    confirmed: overview?.processing.confirmed ?? 0,
    dismissed: overview?.processing.dismissed ?? 0,
  };

  // Mots-clés : tous ceux qui sont actifs, du plus cité au moins cité ; les bulles montrent les quatre premiers.
  const allKeywords = keywordsQuery.data ?? [];
  const keywords = [...allKeywords]
    .filter((k) => k.active)
    .sort((a, b) => b.hits - a.hits || a.term.localeCompare(b.term))
    .map((k, i) => ({ id: k.id, label: k.term, hits: k.hits, status: i === 0 ? "high" : i === 1 ? "medium" : "low" }));
  const bubbles = keywords.slice(0, 4);

  /** « Analyser » ouvre l'atelier d'investigation sur le signal. */
  function handleAnalyse(item: Signal) {
    if (publicView) return;
    navigate(item.investigation_id ? `/investigations?id=${encodeURIComponent(item.investigation_id)}` : `/investigations?claim=${encodeURIComponent(item.id)}`);
  }

  /** Export CSV des signaux affichés (ouvrable dans un tableur). */
  function handleExport() {
    const header = ["reference", "date", "risque", "plateforme", "source", "thematique", "titre", "partages", "vues", "confiance", "statut", "lien"];
    const escape = (value: unknown) => `"${String(value ?? "").replace(/"/g, '""')}"`;
    const rows = filtered.map((item) =>
      [
        item.reference,
        item.created_at,
        item.risk_level,
        item.platform,
        item.source_name,
        item.thematique,
        item.title,
        item.shares,
        item.views,
        item.confidence === null ? "" : Math.round(item.confidence * 100),
        item.status,
        item.url,
      ]
        .map(escape)
        .join(";"),
    );
    const blob = new Blob([`\ufeff${[header.join(";"), ...rows].join("\r\n")}`], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `saocheck-veille-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    setNotice(t("monitoring.exportPrepared"));
  }

  function handleReset() {
    setQuery("");
    setRiskFilter("all");
    setChannelFilter("all");
  }

  function toggleRiskFilter() {
    setRiskFilter(riskFilter === "all" ? "high" : "all");
  }

  async function handleAddKeyword() {
    const term = newKeyword.trim();
    if (!term) return;
    try {
      await keywordsApi.add(term);
      keywordsQuery.reload();
      overviewQuery.reload();
      setNewKeyword("");
      setNotice(tr("monitoring.keywordAdded", "Mot-clé ajouté à la veille : {term}").replace("{term}", term));
    } catch (error) {
      setNotice(
        isApiError(error, 409)
          ? tr("monitoring.keywordExists", "Ce mot-clé est déjà surveillé.")
          : isApiError(error, 403)
            ? tr("monitoring.keywordForbidden", "Seuls les éditeurs et les administrateurs gèrent les mots-clés.")
            : tr("monitoring.keywordError", "Le mot-clé n'a pas pu être ajouté."),
      );
    }
  }

  /* ---------- Indicateurs ---------- */
  const kpis = [
    { key: "volume", label: t("monitoring.volume24h"), value: fmtNumber(processing.detected), trend: null, hint: tr("monitoring.collectedContents", "contenus collectés"), icon: "fa-wave-square" },
    { key: "alerts", label: t("monitoring.alerts"), value: fmtNumber(riskTotals.critical + riskTotals.high), trend: null, hint: t("monitoring.actionRequired"), icon: "fa-bell" },
    {
      key: "confidence",
      label: t("monitoring.aiConfidence"),
      value: avgConfidence === null ? "—" : `${formatNumber(avgConfidence)} %`,
      trend: null,
      hint: tr("monitoring.feedAverage", "moyenne du flux"),
      icon: "fa-brain",
    },
    { key: "keywords", label: t("monitoring.monitoredKeywords"), value: fmtNumber(allKeywords.filter((k) => k.active).length), trend: null, hint: t("monitoring.currentlyMonitored"), icon: "fa-key" },
  ];

  /* ---------- Anneau des plateformes ---------- */
  let cursor = 0;
  const slices = platformSplit.map((p) => {
    const slice = { ...p, start: cursor };
    cursor += p.share;
    return slice;
  });
  const focusedSlice = platformSplit.find((p) => p.source === (hoveredSlice ?? (channelFilter !== "all" ? channelFilter : null)));

  /* ---------- Courbes 7 jours ---------- */
  const lineW = 320;
  const lineH = 170;
  const linePad = { top: 10, bottom: 10 };
  const lineMin = 0;
  const lineMax = Math.max(4, ...weeklyByPlatform.flatMap((serie) => serie.values)) * 1.15;
  const xAt = (i: number) => (i / Math.max(weekDays.length - 1, 1)) * lineW;
  const yAt = (v: number) => linePad.top + (1 - (v - lineMin) / (lineMax - lineMin)) * (lineH - linePad.top - linePad.bottom);

  /* ---------- Jauge de traitement ---------- */
  const processedRate = processing.detected ? Math.min(100, Math.round((processing.analysed / processing.detected) * 1000) / 10) : 0;
  const gaugeAngle = Math.PI * (1 - processedRate / 100);
  const knob = { x: 100 + 80 * Math.cos(gaugeAngle), y: 100 - 80 * Math.sin(gaugeAngle) };

  const maxHits = Math.max(1, ...keywords.map((k) => k.hits));
  const maxThematique = Math.max(1, ...byThematique.map((b) => b.value));
  const thematiqueScale = maxThematique <= 10 ? 10 : Math.ceil(maxThematique / 10) * 10;

  const statusChip = (status: string) => {
    if (publicView) {
      return { label: pub.publicStatus[status] ?? status, className: "bg-gray-100 text-gray-700" };
    }
    if (status === "pending" || status === "in_review") {
      return { label: tr("monitoring.inProgress", "En cours"), className: "bg-amber-50 text-amber-700 ring-1 ring-amber-200" };
    }
    const verdict = VERDICTS_BY_KEY[status];
    return { label: verdict?.label ?? status, className: verdict?.className ?? "bg-gray-100 text-gray-700" };
  };

  return (
    <Shell>
      <div className="min-h-full bg-gray-100">
        <div className="space-y-5 px-3 py-4 md:px-4 md:py-5 lg:px-5 lg:py-6">
          {/* ============================ En-tête ============================ */}
          <header className="flex flex-col gap-5 pb-1 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <Title className="font-display text-3xl font-extrabold tracking-tight text-gray-900 md:text-4xl max-sm:sr-only">
                {t("monitoring.title")}
              </Title>
              <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-gray-500">
                <span className="capitalize">{today}</span>
                <span className="hidden h-1 w-1 rounded-full bg-gray-300 sm:block" />
                <span className="inline-flex items-center gap-2">
                  <span className="relative flex h-2.5 w-2.5">
                    <span className="absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-60 motion-safe:animate-ping" />
                    <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-brand-red" />
                  </span>
                  {t("monitoring.activeMonitoring")} — {tr("monitoring.activeSourcesCount", "{count} source(s) active(s)").replace("{count}", String(stats?.active_sources ?? 0))}
                </span>
              </div>
            </div>

            {!publicView && (
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={toggleRiskFilter}
                aria-pressed={riskFilter !== "all"}
                className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-bold ring-1 transition duration-300 hover:-translate-y-0.5 ${
                  riskFilter !== "all" ? "bg-gray-900 text-white ring-gray-900" : "bg-white text-gray-800 ring-gray-300 hover:ring-gray-900"
                }`}
              >
                <i className="fa-solid fa-sliders" aria-hidden="true" />
                {t("monitoring.filtersLabel")} : {t(`monitoring.risks.${riskFilter}`)}
              </button>
              <button
                type="button"
                onClick={handleExport}
                className="inline-flex items-center gap-2 rounded-full bg-brand-red px-5 py-2.5 text-sm font-bold text-white shadow-md shadow-brand-red/25 transition duration-300 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-brand-red/30"
              >
                <i className="fa-solid fa-download" aria-hidden="true" />
                {t("monitoring.exportData")}
              </button>
            </div>
            )}
          </header>

          {notice && (
            <div
              role="status"
              className="flex items-center justify-between gap-4 rounded-lg bg-white px-5 py-3.5 text-sm text-gray-800 shadow-sm ring-1 ring-gray-200"
            >
              <span className="flex items-center gap-3">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-light text-brand-red">
                  <i className="fa-solid fa-wand-magic-sparkles text-xs" aria-hidden="true" />
                </span>
                {notice}
              </span>
              <button
                type="button"
                onClick={() => setNotice("")}
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-gray-400 transition hover:bg-gray-100 hover:text-gray-900"
                aria-label={t("common.close")}
              >
                <i className="fa-solid fa-xmark" aria-hidden="true" />
              </button>
            </div>
          )}

          {/* ======================= 1. Signaux ======================= */}
          <SectionBand
            icon="fa-satellite-dish"
            title={tr("monitoring.sectionSignals", "Signaux")}
            stats={[
              { label: tr("monitoring.total", "Total"), value: fmtNumber(allRisks) },
              { label: t("monitoring.risks.critical"), value: String(riskTotals.critical), tone: "text-red-950" },
              { label: t("monitoring.risks.high"), value: String(riskTotals.high), tone: "text-brand-red" },
              { label: t("monitoring.risks.medium"), value: String(riskTotals.medium), tone: "text-amber-600" },
              { label: t("monitoring.risks.low"), value: String(riskTotals.low) },
            ]}
          />

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
            {/* Indicateurs 2 × 2 */}
            <section className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:col-span-2">
              {kpis.map((kpi, index) => {
                const featured = index === 0;
                return (
                  <article
                    key={kpi.key}
                    title={kpi.key === "confidence" ? tr("dashboard.confidenceHelp", "Probabilité que le modèle donne à sa propre prédiction (type de manipulation). C'est un indicateur interne : seule l'équipe pose un verdict.") : undefined}
                    className={`group relative flex flex-col justify-between overflow-hidden rounded-xl p-6 transition duration-300 hover:shadow-xl motion-safe:hover:-translate-y-1 ${
                      featured
                        ? "bg-gradient-to-br from-gray-900 via-gray-800 to-gray-700 text-white shadow-lg shadow-gray-900/20"
                        : "bg-white text-gray-900 ring-1 ring-gray-200"
                    }`}
                  >
                    {featured ? (
                      <span className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full bg-white/10" />
                    ) : (
                      <span className="pointer-events-none absolute inset-y-0 right-0 w-1/2" style={dots} />
                    )}
                    <div className="relative flex items-start justify-between">
                      <span
                        className={`flex h-12 w-12 items-center justify-center rounded-lg transition duration-300 ${
                          featured ? "bg-white text-brand-red" : "bg-gray-100 text-gray-700 group-hover:bg-brand-red group-hover:text-white"
                        }`}
                      >
                        <i className={`fa-solid ${kpi.icon} text-lg`} aria-hidden="true" />
                      </span>
                      <TrendBadge value={kpi.trend} inverted={featured} />
                    </div>
                    <div className="relative mt-6">
                      <p className={`text-sm font-semibold ${featured ? "text-white/85" : "text-gray-600"}`}>{kpi.label}</p>
                      <div className="mt-1 flex items-end gap-3">
                        <p className="font-display text-5xl font-extrabold tracking-tight">{kpi.value}</p>
                        <p className={`mb-2 max-w-[9rem] text-[0.6875rem] leading-tight ${featured ? "text-white/70" : "text-gray-500"}`}>
                          {kpi.hint}
                        </p>
                      </div>
                    </div>
                  </article>
                );
              })}
            </section>

            {/* Répartition par plateforme */}
            <section className="relative flex flex-col overflow-hidden rounded-xl bg-gradient-to-b from-white via-white to-brand-light p-6 ring-1 ring-gray-200">
              <CardTitle
                title={tr("monitoring.platformSplit", "Répartition par plateforme")}
                subtitle={tr("monitoring.platformSplitHint", "Volume de signaux des dernières 24 h")}
              />
              <div className="relative mx-auto mt-5 w-full max-w-[13.125rem]">
                <svg viewBox="0 0 120 120" className="w-full -rotate-90" role="img" aria-label={tr("monitoring.platformSplit", "Répartition par plateforme")}>
                  {slices.map((s) => {
                    const dimmed = focusedSlice && focusedSlice.source !== s.source;
                    return (
                      <circle
                        key={s.source}
                        cx="60"
                        cy="60"
                        r="44"
                        fill="none"
                        pathLength={100}
                        stroke={platformMeta(s.source).color}
                        strokeWidth={focusedSlice?.source === s.source ? 26 : 22}
                        strokeDasharray={`${Math.max(s.share - 1, 0)} 100`}
                        strokeDashoffset={-s.start}
                        className="cursor-pointer transition-all duration-300"
                        style={{ opacity: dimmed ? 0.3 : 1 }}
                        onMouseEnter={() => setHoveredSlice(s.source)}
                        onMouseLeave={() => setHoveredSlice(null)}
                        onClick={() => setChannelFilter(channelFilter === s.source ? "all" : s.source)}
                      />
                    );
                  })}
                </svg>
                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
                  <p className="font-display text-3xl font-extrabold tracking-tight text-gray-900">
                    {focusedSlice ? `${formatNumber(focusedSlice.share)} %` : fmtNumber(platformVolume)}
                  </p>
                  <p className="text-[0.6875rem] font-semibold text-gray-500">
                    {focusedSlice ? platformLabel(focusedSlice.source) : tr("monitoring.signals", "signaux")}
                  </p>
                </div>
              </div>
              <ul className="mt-5 space-y-1">
                {platformSplit.map((p) => {
                  const active = channelFilter === p.source;
                  return (
                    <li key={p.source}>
                      <button
                        type="button"
                        onClick={() => setChannelFilter(active ? "all" : p.source)}
                        onMouseEnter={() => setHoveredSlice(p.source)}
                        onMouseLeave={() => setHoveredSlice(null)}
                        aria-pressed={active}
                        className={`flex w-full items-center gap-3 rounded-xl px-2.5 py-1.5 text-left text-sm transition ${
                          active ? "bg-white shadow-sm ring-1 ring-brand-red/30" : "hover:bg-white/80"
                        }`}
                      >
                        <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${platformMeta(p.source).dot}`} />
                        <span className="min-w-0 flex-1 truncate font-semibold text-gray-800">{platformLabel(p.source)}</span>
                        <span className="tabular-nums text-gray-600">{fmtNumber(p.volume)}</span>
                        <TrendBadge value={p.trend} />
                      </button>
                    </li>
                  );
                })}
              </ul>
            </section>
          </div>

          {/* ======================= 2. Tendances ======================= */}
          <SectionBand
            icon="fa-chart-line"
            title={tr("monitoring.sectionTrends", "Tendances")}
            stats={[
              { label: tr("monitoring.peak", "Pic"), value: peak && peak.rawTotal > 0 ? (peak.label === "now" ? t("monitoring.now") : peak.label) : "—" },
              { label: tr("monitoring.sliceAverage", "Moyenne par tranche"), value: fmtNumber(trendBars.length ? Math.round(trendSum / trendBars.length) : 0) },
              {
                label: tr("monitoring.priorityShare", "Part prioritaire"),
                value: trendSum ? `${Math.round((trendPriority / trendSum) * 100)} %` : "—",
                tone: "text-brand-red",
              },
              { label: tr("monitoring.weekTopPlatforms", "7 jours · plateformes principales"), value: fmtNumber(weeklyTotals.reduce((a, b) => a + b, 0)) },
            ]}
          />

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
            {/* Détection de tendances : barres groupées */}
            <section className={`${card} flex flex-col lg:col-span-2`}>
              <CardTitle
                title={t("monitoring.trendDetection")}
                subtitle={t("monitoring.detectedSignalVolume")}
                action={
                  <Legend
                    items={[
                      { label: t("monitoring.standard"), dot: "bg-red-300" },
                      { label: t("monitoring.highPriority"), dot: "bg-red-950" },
                    ]}
                  />
                }
              />
              <div className="mt-6 flex min-h-[15rem] flex-1 gap-3">
                <div className="flex flex-col justify-between pb-6 text-right text-[0.625rem] font-semibold text-gray-400">
                  {[100, 75, 50, 25, 0].map((v) => (
                    <span key={v} className="leading-none">
                      {v}
                    </span>
                  ))}
                </div>
                <div className="relative flex-1">
                  <div className="pointer-events-none absolute inset-x-0 bottom-6 top-0 flex flex-col justify-between">
                    {[0, 1, 2, 3, 4].map((i) => (
                      <span key={i} className="border-t border-dashed border-gray-200" />
                    ))}
                  </div>
                  <div className="relative flex h-full items-end justify-between gap-2 sm:gap-4" onMouseLeave={() => setHoveredBar(null)}>
                    {trendBars.map((bar, i) => {
                      const active = hoveredBar === i;
                      return (
                        <div key={`${bar.label}-${i}`} className="flex h-full flex-1 flex-col items-center justify-end gap-2" onMouseEnter={() => setHoveredBar(i)}>
                          <div className="relative flex w-full flex-1 items-end justify-center gap-1 sm:gap-1.5">
                            {active && (
                              <span
                                className="absolute left-1/2 z-10 -translate-x-1/2 -translate-y-full whitespace-nowrap rounded-xl bg-gray-900 px-2.5 py-1.5 text-[0.625rem] font-semibold text-white shadow-lg"
                                style={{ bottom: `${bar.total}%` }}
                              >
                                {bar.rawTotal} · <span className="text-red-300">{bar.rawPriority}</span>
                              </span>
                            )}
                            <span className="w-full max-w-[1.375rem] rounded-full bg-red-300 transition duration-300" style={{ height: `${bar.total}%` }} />
                            <span
                              className={`w-full max-w-[1.375rem] rounded-full bg-red-950 transition duration-300 ${active ? "ring-4 ring-red-950/15" : ""}`}
                              style={{ height: `${bar.priority}%` }}
                            />
                          </div>
                          <span className={`h-4 text-[0.6875rem] font-semibold ${active ? "text-gray-900" : "text-gray-400"}`}>
                            {bar.label === "now" ? t("monitoring.now") : bar.label}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </section>

            {/* Évolution sur 7 jours : courbes par plateforme */}
            <section className={`${card} flex flex-col`}>
              <CardTitle
                title={tr("monitoring.weeklyEvolution", "Évolution sur 7 jours")}
                subtitle={tr("monitoring.weeklyEvolutionHint", "Signaux par plateforme principale")}
              />
              <div className="relative mt-6 flex-1" onMouseLeave={() => setHoveredDay(null)}>
                <svg viewBox={`0 0 ${lineW} ${lineH}`} preserveAspectRatio="none" className="h-44 w-full overflow-visible">
                  {[0, 0.25, 0.5, 0.75, 1].map((r) => (
                    <line key={r} x1="0" x2={lineW} y1={yAt(lineMin + (lineMax - lineMin) * r)} y2={yAt(lineMin + (lineMax - lineMin) * r)} stroke="#e5e7eb" strokeDasharray="3 4" vectorEffect="non-scaling-stroke" />
                  ))}
                  {hoveredDay !== null && (
                    <line x1={xAt(hoveredDay)} x2={xAt(hoveredDay)} y1="0" y2={lineH} stroke="#111827" strokeOpacity="0.15" vectorEffect="non-scaling-stroke" />
                  )}
                  {weeklyByPlatform.map((serie, index) => (
                    <path
                      key={serie.source}
                      d={smoothPath(serie.values.map((v, i) => ({ x: xAt(i), y: yAt(v) })))}
                      fill="none"
                      stroke={lineColors[index].stroke}
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      vectorEffect="non-scaling-stroke"
                    />
                  ))}
                </svg>

                {/* Points et zones de survol (HTML pour garder des cercles ronds) */}
                <div className="absolute inset-x-0 top-0 h-44">
                  {hoveredDay !== null &&
                    weeklyByPlatform.map((serie, index) => (
                      <span
                        key={serie.source}
                        className={`absolute h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full ring-2 ring-white ${lineColors[index].dot}`}
                        style={{ left: `${(xAt(hoveredDay) / lineW) * 100}%`, top: `${(yAt(serie.values[hoveredDay]) / lineH) * 100}%` }}
                      />
                    ))}
                  <div className="absolute inset-0 flex">
                    {weekDays.map((day, i) => (
                      <button
                        key={day + i}
                        type="button"
                        aria-label={`${day} : ${weeklyByPlatform.map((s) => `${platformLabel(s.source)} ${s.values[i]}`).join(", ")}`}
                        onMouseEnter={() => setHoveredDay(i)}
                        onFocus={() => setHoveredDay(i)}
                        className="h-full flex-1 outline-none"
                      />
                    ))}
                  </div>
                  {hoveredDay !== null && (
                    <div
                      className="pointer-events-none absolute top-0 z-10 -translate-x-1/2 -translate-y-2 rounded-xl bg-gray-900 px-3 py-2 text-[0.625rem] text-white shadow-lg"
                      style={{ left: `${Math.min(Math.max((xAt(hoveredDay) / lineW) * 100, 18), 82)}%` }}
                    >
                      <p className="mb-1 font-bold capitalize">{weekDays[hoveredDay]}</p>
                      {weeklyByPlatform.map((s, index) => (
                        <p key={s.source} className="flex items-center gap-1.5 whitespace-nowrap">
                          <span className={`h-1.5 w-1.5 rounded-full ${index === 0 ? "bg-white" : index === 1 ? "bg-red-400" : "bg-gray-400"}`} />
                          {platformLabel(s.source)} <span className="font-bold">{s.values[hoveredDay]}</span>
                        </p>
                      ))}
                    </div>
                  )}
                </div>

                <div className="mt-2 flex justify-between text-[0.6875rem] font-semibold capitalize text-gray-400">
                  {weekDays.map((day, i) => (
                    <span key={day + i} className={hoveredDay === i ? "text-gray-900" : ""}>
                      {day}
                    </span>
                  ))}
                </div>
              </div>
              <div className="mt-4">
                <Legend
                  items={weeklyByPlatform.map((s, index) => ({ label: platformLabel(s.source), dot: lineColors[index].dot }))}
                />
              </div>
            </section>
          </div>

          {/* ======================= 3. Analyse IA ======================= */}
          <SectionBand
            icon="fa-microchip"
            title={tr("monitoring.sectionAnalysis", "Analyse et traitement")}
            stats={[
              { label: tr("monitoring.analysed", "Analysés"), value: fmtNumber(processing.analysed) },
              { label: tr("monitoring.inProgress", "En cours"), value: String(processing.inProgress), tone: "text-amber-600" },
              { label: tr("monitoring.confirmed", "Confirmés"), value: String(processing.confirmed), tone: "text-brand-red" },
              { label: tr("monitoring.dismissed", "Écartés"), value: String(processing.dismissed) },
            ]}
          />

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
            {/* Jauge : taux de traitement */}
            <section className={`${card} flex flex-col`}>
              <CardTitle
                title={tr("monitoring.processingRate", "Taux de traitement")}
                subtitle={tr("monitoring.processingRateHint", "Signaux analysés sur signaux détectés")}
              />
              <div className="relative mx-auto mt-6 w-full max-w-[16.25rem]">
                <svg viewBox="0 0 200 112" className="w-full overflow-visible" role="img" aria-label={`${processedRate}%`}>
                  <path d="M 20 100 A 80 80 0 0 1 180 100" fill="none" stroke="#e5e7eb" strokeWidth="18" strokeLinecap="round" />
                  <path
                    d="M 20 100 A 80 80 0 0 1 180 100"
                    fill="none"
                    stroke="#af101a"
                    strokeWidth="18"
                    strokeLinecap="round"
                    pathLength={100}
                    strokeDasharray={`${processedRate} 100`}
                    className="transition-all duration-700"
                  />
                  <circle cx={knob.x} cy={knob.y} r="12" fill="#af101a" stroke="white" strokeWidth="5" />
                </svg>
                <div className="absolute inset-x-0 bottom-0 text-center">
                  <p className="font-display text-4xl font-extrabold tracking-tight text-gray-900">{processedRate}%</p>
                  <p className="text-xs font-semibold text-gray-500">{tr("monitoring.analysed", "Analysés")}</p>
                </div>
              </div>
              <div className="mt-auto grid grid-cols-2 gap-3 pt-6">
                <div className="rounded-lg bg-gray-50 p-3 text-center">
                  <p className="text-[0.6875rem] text-gray-500">{tr("monitoring.detected", "Détectés")}</p>
                  <p className="font-display text-lg font-extrabold text-gray-900">{fmtNumber(processing.detected)}</p>
                </div>
                <div className="rounded-lg bg-brand-light p-3 text-center">
                  <p className="text-[0.6875rem] text-brand-red/80">{tr("monitoring.analysed", "Analysés")}</p>
                  <p className="font-display text-lg font-extrabold text-brand-red">{fmtNumber(processing.analysed)}</p>
                </div>
              </div>
            </section>

            {/* Barres horizontales : signaux par thématique */}
            <section className={`${card} flex flex-col`}>
              <CardTitle
                title={tr("monitoring.byThematic", "Signaux par thématique")}
                subtitle={tr("monitoring.byThematicHint", "Thématiques officielles SaoCheck, 24 h")}
              />
              <ul className="mt-5 flex flex-1 flex-col justify-between gap-3">
                {byThematique.map((b, i) => (
                  <li key={b.key} className="group">
                    <div className="mb-1 flex items-center justify-between text-xs">
                      <span className="font-semibold text-gray-700">{THEMATIQUES_BY_KEY[b.key]?.label ?? b.key}</span>
                      <span className="font-bold tabular-nums text-gray-900">{b.value}</span>
                    </div>
                    <div className="h-2.5 overflow-hidden rounded-full bg-gray-100">
                      <div
                        className={`h-full rounded-full transition-all duration-500 group-hover:brightness-110 ${i === 0 ? "bg-red-950" : "bg-brand-red"}`}
                        style={{ width: `${(b.value / thematiqueScale) * 100}%` }}
                      />
                    </div>
                  </li>
                ))}
              </ul>
              <div className="mt-3 flex justify-between text-[0.625rem] font-semibold text-gray-400">
                {[0, 0.25, 0.5, 0.75, 1].map((r) => (
                  <span key={r}>{Math.round(thematiqueScale * r)}</span>
                ))}
              </div>
            </section>

            {/* Tableau : analyses récentes */}
            <section className={`${card} flex flex-col lg:col-span-1`}>
              <CardTitle
                title={tr("monitoring.recentAnalyses", "Analyses récentes")}
                subtitle={tr("monitoring.recentAnalysesHint", "Derniers signaux traités par l'équipe")}
              />
              <div className="-mx-2 mt-4 overflow-x-auto">
                <table className="w-full min-w-[22rem] text-left text-xs">
                  <thead>
                    <tr className="text-[0.625rem] uppercase tracking-wide text-gray-400">
                      <th className="px-2 pb-2 font-bold">{tr("monitoring.signal", "Signal")}</th>
                      <th className="px-2 pb-2 font-bold">{tr("monitoring.analyst", "Analyste")}</th>
                      <th className="px-2 pb-2 text-right font-bold">{tr("monitoring.status", "Statut")}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {recentAnalyses.map((a) => {
                      const chip = statusChip(a.verdict ?? a.status);
                      return (
                        <tr key={a.id} className={`transition hover:bg-gray-50 ${publicView ? "" : "cursor-pointer"}`} onClick={() => handleAnalyse(a)}>
                          <td className="max-w-[12rem] px-2 py-2.5">
                            <p className="truncate font-semibold text-gray-900">{publicView ? pub.publicSignalTitle : a.title}</p>
                            <p className="text-[0.625rem] text-gray-400">{a.reference}</p>
                          </td>
                          <td className="whitespace-nowrap px-2 py-2.5 text-gray-600">{a.analyst ?? tr("monitoring.automaticAnalysis", "Analyse automatique")}</td>
                          <td className="px-2 py-2.5 text-right">
                            <span className={`inline-block whitespace-nowrap rounded-full px-2.5 py-1 text-[0.625rem] font-bold ${chip.className}`}>
                              {chip.label}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
                {overview && recentAnalyses.length === 0 && (
                  <p className="px-2 py-6 text-center text-xs text-gray-500">{tr("monitoring.noAnalysis", "Aucun signal analysé pour le moment.")}</p>
                )}
              </div>
            </section>
          </div>

          {/* ======================= 4. Flux en temps réel ======================= */}
          <SectionBand
            icon="fa-rss"
            title={t("monitoring.realtimeFeed")}
            aside={
              <span className="ml-1 inline-flex items-center gap-1.5 rounded-full bg-green-50 px-2.5 py-1 text-[0.625rem] font-bold text-green-700">
                <span className="h-1.5 w-1.5 rounded-full bg-green-500 motion-safe:animate-pulse" />
                {t("monitoring.autoRefresh")}
              </span>
            }
            stats={[
              { label: tr("monitoring.last24h", "24 h"), value: fmtNumber(allRisks) },
              { label: tr("monitoring.thisWeek", "7 jours"), value: fmtNumber(weeklyTotals.reduce((a, b) => a + b, 0)) },
              { label: tr("monitoring.matching", "Correspondants"), value: fmtNumber(totalSignals) },
            ]}
          />

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
            {/* Flux */}
            <section className={`${card} lg:col-span-2`}>
              <CardTitle title={tr("monitoring.latestSignals", "Derniers signaux")} subtitle={t("monitoring.emergingContent")} />

              <div className="mt-5 space-y-3">
                <div className="flex flex-col gap-2 sm:flex-row">
                  {!publicView && (
                  <div className="relative flex-1">
                    <i className="fa-solid fa-magnifying-glass pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-xs text-gray-400" aria-hidden="true" />
                    <input
                      value={query}
                      onChange={(event) => setQuery(event.target.value)}
                      placeholder={t("monitoring.searchPlaceholder")}
                      aria-label={t("monitoring.searchPlaceholder")}
                      className="w-full rounded-full border border-transparent bg-gray-100 py-2.5 pl-10 pr-4 text-sm outline-none transition focus:bg-white focus:ring-2 focus:ring-brand-red/20"
                    />
                  </div>
                  )}
                  <select
                    value={channelFilter}
                    onChange={(event) => setChannelFilter(event.target.value)}
                    aria-label={t("monitoring.sources.allPlatforms")}
                    className="rounded-full border border-transparent bg-gray-100 px-4 py-2.5 text-sm text-gray-700 outline-none transition focus:bg-white focus:ring-2 focus:ring-brand-red/20"
                  >
                    <option value="all">{t("monitoring.sources.allPlatforms")}</option>
                    {PLATFORM_FILTERS.map((platform) => (
                      <option key={platform} value={platform}>
                        {platformLabel(platform)}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex flex-wrap items-center gap-2" role="group" aria-label={t("monitoring.filtersLabel")}>
                  {riskOptions.map((option) => {
                    const active = riskFilter === option.value;
                    return (
                      <button
                        key={option.value}
                        type="button"
                        onClick={() => setRiskFilter(option.value)}
                        aria-pressed={active}
                        className={`inline-flex items-center gap-2 rounded-full px-3.5 py-2 text-xs font-bold transition duration-300 ${
                          active ? "bg-gray-900 text-white" : "bg-gray-100 text-gray-600 hover:bg-brand-light hover:text-brand-red"
                        }`}
                      >
                        {t(`monitoring.risks.${option.labelKey}`)}
                        <span className={`rounded-full px-1.5 text-[0.625rem] ${active ? "bg-white/20" : "bg-white"}`}>{riskCount(option.value)}</span>
                      </button>
                    );
                  })}
                  {hasFilters && (
                    <button
                      type="button"
                      onClick={handleReset}
                      className="ml-auto inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-xs font-bold text-gray-500 transition hover:bg-brand-light hover:text-brand-red"
                    >
                      <i className="fa-solid fa-rotate-left" aria-hidden="true" />
                      {t("monitoring.resetFilters")}
                    </button>
                  )}
                </div>
              </div>

              <div className="mt-4">
                {signalsQuery.error ? (
                  <div role="alert" className="rounded-lg bg-gray-50 px-5 py-12 text-center">
                    <p className="text-sm font-semibold text-gray-700">{tr("common.loadError", "Chargement impossible")}</p>
                    <button type="button" onClick={signalsQuery.reload} className="mt-3 rounded-full bg-gray-900 px-4 py-2 text-xs font-bold text-white">
                      {tr("common.retry", "Réessayer")}
                    </button>
                  </div>
                ) : signalsQuery.loading ? (
                  <p role="status" className="flex items-center justify-center gap-3 rounded-lg bg-gray-50 px-5 py-12 text-sm text-gray-500">
                    <i className="fa-solid fa-spinner fa-spin text-brand-red" aria-hidden="true" />
                    {tr("common.loading", "Chargement…")}
                  </p>
                ) : filtered.length === 0 ? (
                  <div className="rounded-lg bg-gray-50 px-5 py-12 text-center">
                    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-white text-gray-400 ring-1 ring-gray-200">
                      <i className="fa-solid fa-magnifying-glass" aria-hidden="true" />
                    </div>
                    <p className="mt-3 text-sm font-semibold text-gray-700">{t("monitoring.noSignal")}</p>
                    <p className="mt-1 text-xs text-gray-500">{t("monitoring.modifyFilters")}</p>
                  </div>
                ) : (
                  <ul
                    ref={signalListRef}
                    style={{ maxHeight: signalListHeight ? `min(${signalListHeight}px, 70vh)` : undefined }}
                    tabIndex={signalListHeight ? 0 : undefined}
                    aria-label={tr("monitoring.latestSignals", "Derniers signaux")}
                    className="relative -mx-1 space-y-2 overflow-y-auto px-1 py-1 pr-2 outline-none [scrollbar-color:#d1d5db_transparent] [scrollbar-width:thin] focus-visible:ring-2 focus-visible:ring-brand-red/20"
                  >
                    {filtered.map((item) => {
                      const style = riskStyle[item.risk_level];
                      const meta = platformMeta(item.platform, tr("monitoring.otherPlatform", "Autre"));
                      const confidence = item.confidence === null ? null : Math.round(item.confidence * 100);
                      return (
                        <li key={item.id}>
                          <article className="group flex flex-col gap-4 rounded-lg p-3 ring-1 ring-transparent transition duration-300 hover:bg-gray-50 hover:ring-gray-200 lg:flex-row lg:items-center">
                            <div className="flex min-w-0 flex-1 items-start gap-4">
                              <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-lg ${style.tile}`}>
                                <i className={`fa-solid ${style.icon}`} aria-hidden="true" />
                              </span>
                              <div className="min-w-0 flex-1">
                                <div className="flex flex-wrap items-center gap-2">
                                  <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[0.625rem] font-bold uppercase tracking-wide ${style.chip}`}>
                                    <span className={`h-1.5 w-1.5 rounded-full ${style.dot}`} />
                                    {item.risk_level === "medium" ? t("monitoring.toMonitor") : t(`monitoring.risks.${item.risk_level}`)}
                                  </span>
                                  <span className="inline-flex items-center gap-1.5 text-xs text-gray-500">
                                    <i className={`${meta.icon} text-[0.6875rem]`} aria-hidden="true" />
                                    {item.source_name ?? meta.label}
                                  </span>
                                  <span className="text-xs text-gray-400">
                                    · {item.reference} · {relativeTime(item.created_at)}
                                  </span>
                                </div>
                                <h4 className="mt-1.5 font-semibold leading-6 text-gray-900 transition group-hover:text-brand-red">
                                  {publicView ? pub.publicSignalTitle : item.title}
                                </h4>
                                {item.match && (
                                  <p
                                    className="mt-1.5 inline-flex max-w-full items-center gap-2 rounded-full bg-brand-light px-3 py-1 text-[0.6875rem] font-semibold text-brand-red"
                                    title={item.match.title}
                                  >
                                    <i className="fa-solid fa-clone" aria-hidden="true" />
                                    <span className="truncate">
                                      {tr("ai.alreadyVerifiedShort", "Déjà vérifié ?")} {Math.round(item.match.similarity * 100)} %
                                      {item.match.verdict_label ? ` · ${item.match.verdict_label}` : ""}
                                      {item.match.source ? ` · ${item.match.source}` : ""}
                                    </span>
                                  </p>
                                )}
                                <div className="mt-1.5 flex flex-wrap items-center gap-4 text-xs text-gray-500">
                                  {item.shares !== null && (
                                    <span>
                                      <i className="fa-solid fa-share-nodes mr-1.5" aria-hidden="true" />
                                      {t("monitoring.shares")} {formatNumber(item.shares, { notation: "compact" })}
                                    </span>
                                  )}
                                  {item.views !== null && (
                                    <span>
                                      <i className="fa-regular fa-eye mr-1.5" aria-hidden="true" />
                                      {t("monitoring.views")} {formatNumber(item.views, { notation: "compact" })}
                                    </span>
                                  )}
                                  {item.thematique && (
                                    <span className="rounded-md bg-gray-100 px-2 py-0.5 font-semibold text-gray-600">
                                      {THEMATIQUES_BY_KEY[item.thematique]?.label ?? item.thematique}
                                    </span>
                                  )}
                                </div>
                              </div>
                            </div>
                            <div className="flex items-center gap-4 sm:pl-[3.75rem] lg:pl-0">
                              <div className="w-full min-w-[8rem] lg:w-32">
                                <div className="mb-1.5 flex items-center justify-between text-xs">
                                  <span className="text-gray-500">{t("monitoring.aiConfidence")}</span>
                                  <span className="font-bold text-gray-900">{confidence === null ? "—" : `${confidence} %`}</span>
                                </div>
                                <div className="h-2 overflow-hidden rounded-full bg-gray-100">
                                  <div className="h-full rounded-full bg-gradient-to-r from-red-400 to-brand-red" style={{ width: `${confidence ?? 0}%` }} />
                                </div>
                              </div>
                              {!publicView && (
                              <button
                                type="button"
                                onClick={() => handleAnalyse(item)}
                                className="inline-flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-xs font-bold text-gray-700 ring-1 ring-gray-300 transition duration-300 hover:bg-brand-red hover:text-white hover:ring-brand-red"
                              >
                                {t("monitoring.analyze")}
                                <i className="fa-solid fa-arrow-right text-[0.625rem]" aria-hidden="true" />
                              </button>
                              )}
                            </div>
                          </article>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>

              <div className="mt-5 flex flex-col gap-3 border-t border-gray-100 pt-4 text-xs text-gray-500 md:flex-row md:items-center md:justify-between">
                <span className="font-semibold">
                  {t("monitoring.displayedSignals").replace("{shown}", String(filtered.length)).replace("{total}", String(totalSignals))}
                  {filtered.length > VISIBLE_SIGNALS && (
                    <span className="mt-0.5 block font-normal text-gray-400">
                      <i className="fa-solid fa-arrows-up-down mr-1.5" aria-hidden="true" />
                      {tr("monitoring.scrollSignals", "Faites défiler la liste pour voir les autres signaux.")}
                    </span>
                  )}
                </span>
                <span className="inline-flex items-start gap-2 md:max-w-md">
                  <i className="fa-solid fa-circle-info mt-0.5 text-brand-red" aria-hidden="true" />
                  {t("monitoring.algorithmInfo")}
                </span>
              </div>
            </section>

            {/* Mots-clés surveillés */}
            {/* Hauteur propre (pas étirée à la hauteur de la liste des signaux voisine) */}
            <section className={`${card} flex flex-col lg:self-start`}>
              <CardTitle title={t("monitoring.monitoredKeywords")} subtitle={t("monitoring.currentlyMonitored")} />
              <div className="my-4 flex items-center">
              <div className="relative mx-auto h-52 w-full max-w-[17.5rem]" aria-hidden="true">
                {bubbles.map((k, i) => {
                  const size = 44 + Math.sqrt(k.hits / maxHits) * 76;
                  return (
                    <span
                      key={k.id}
                      className={`absolute flex -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full font-display font-bold shadow-md ring-4 ring-white transition duration-300 motion-safe:hover:scale-110 ${keywordTone[k.status].bubble}`}
                      style={{
                        width: size,
                        height: size,
                        left: `${bubbleSpots[i].left}%`,
                        top: `${bubbleSpots[i].top}%`,
                        fontSize: size > 90 ? 20 : size > 60 ? 14 : 11,
                      }}
                    >
                      {k.hits >= 1000 ? `${(k.hits / 1000).toFixed(1)}k` : k.hits}
                    </span>
                  );
                })}
              </div>
              </div>
              <p className="mb-2 text-xs font-semibold text-gray-500">
                {tr("monitoring.keywordsFollowed", "{count} mot(s)-clé(s) suivi(s)").replace("{count}", fmtNumber(keywords.length))}
              </p>
              {/* Liste complète (défilante) : un mot-clé ajouté apparaît tout de suite, même sans mention. */}
              <ul className="max-h-64 space-y-3 overflow-y-auto pr-1">
                {keywords.map((k) => (
                  <li key={k.id}>
                    <div className="flex items-center justify-between gap-3 text-sm">
                      <span className="truncate font-semibold text-gray-800">{k.label}</span>
                      <span className="shrink-0 text-[0.6875rem] font-semibold text-gray-500">
                        {fmtNumber(k.hits)} {t("monitoring.hits")}
                      </span>
                    </div>
                    <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-gray-100">
                      <div className={`h-full rounded-full ${keywordTone[k.status].bar}`} style={{ width: `${(k.hits / maxHits) * 100}%` }} />
                    </div>
                  </li>
                ))}
              </ul>
              {!publicView && (
              <form
                className="flex items-center gap-2 pt-5"
                onSubmit={(e) => {
                  e.preventDefault();
                  void handleAddKeyword();
                }}
              >
                <input
                  type="text"
                  value={newKeyword}
                  onChange={(e) => setNewKeyword(e.target.value)}
                  placeholder={t("monitoring.addKeyword")}
                  aria-label={t("monitoring.addKeyword")}
                  className="min-w-0 flex-1 rounded-full border border-transparent bg-gray-100 px-4 py-2.5 text-sm outline-none transition focus:bg-white focus:ring-2 focus:ring-brand-red/20"
                />
                <button
                  type="submit"
                  aria-label={t("monitoring.addKeyword")}
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-red text-white shadow-md shadow-brand-red/25 transition duration-300 hover:-translate-y-0.5 motion-safe:hover:rotate-90"
                >
                  <i className="fa-solid fa-plus text-sm" aria-hidden="true" />
                </button>
              </form>
              )}
              {isAdmin && (
                <button
                  type="button"
                  onClick={() => navigate("/administration?onglet=keywords")}
                  className="mt-3 self-start text-xs font-semibold text-gray-500 underline-offset-4 transition hover:text-gray-900 hover:underline"
                >
                  {tr("monitoring.manageKeywords", "Suspendre ou supprimer des mots-clés")}
                </button>
              )}
            </section>
          </div>
        </div>
      </div>
    </Shell>
  );
}

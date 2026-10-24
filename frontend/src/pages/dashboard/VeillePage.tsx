import { useMemo, useState, type CSSProperties, type ReactNode } from "react";
import { useSearchParams } from "react-router-dom";
import AppShell from "../../components/layout/AppShell";
import { useLanguage } from "../../context/LanguageContext";
import { THEMATIQUES_BY_KEY, VERDICTS_BY_KEY } from "../../constants/editorial";

/* ================================================================== */
/* Types et données (fictives, en attente de l'API)                    */
/* ================================================================== */

type FeedSource = "facebook" | "twitter" | "whatsapp" | "telegram" | "rss";
type RiskLevel = "critical" | "high" | "medium" | "low";

interface FeedItem {
  id: number;
  source: FeedSource;
  timeKey: string;
  risk: RiskLevel;
  titleKey: string;
  categoryKey: string;
  shares: string;
  views: string;
  confidence: number;
}

const items: FeedItem[] = [
  { id: 1, source: "facebook", timeKey: "twoMinutes", risk: "high", titleKey: "fuelShortage", categoryKey: "security", shares: "450+", views: "12k", confidence: 96 },
  { id: 2, source: "twitter", timeKey: "fiveMinutes", risk: "medium", titleKey: "localElections", categoryKey: "politics", shares: "1.2k", views: "45k", confidence: 91 },
  { id: 3, source: "whatsapp", timeKey: "twelveMinutes", risk: "critical", titleKey: "coordinatedDisinformation", categoryKey: "politics", shares: "850+", views: "28k", confidence: 98 },
  { id: 4, source: "telegram", timeKey: "thirtyFourMinutes", risk: "medium", titleKey: "audioDeepfake", categoryKey: "media", shares: "320+", views: "9.4k", confidence: 89 },
  { id: 5, source: "rss", timeKey: "oneHour", risk: "low", titleKey: "schoolRegistration", categoryKey: "education", shares: "180+", views: "5.8k", confidence: 79 },
];

const keywords = [
  { id: "electoralFraud", labelKey: "electoralFraud", hits: 2400, status: "high" },
  { id: "capitalProtest", labelKey: "capitalProtest", hits: 850, status: "medium" },
  { id: "fuelShortage", labelKey: "fuelShortage", hits: 420, status: "low" },
  { id: "vaccineEffects", labelKey: "vaccineEffects", hits: 115, status: "low" },
] as const;

// Signaux des dernières 24 h, par niveau de risque.
const riskTotals: Record<RiskLevel, number> = { critical: 9, high: 27, medium: 48, low: 115 };

// Volume de signaux par tranche horaire : total et part prioritaire.
const trendBars = [
  { label: "00:00", total: 42, priority: 16 },
  { label: "04:00", total: 55, priority: 21 },
  { label: "08:00", total: 68, priority: 30 },
  { label: "12:00", total: 88, priority: 61 },
  { label: "16:00", total: 62, priority: 27 },
  { label: "20:00", total: 94, priority: 70 },
  { label: "now", total: 82, priority: 45 },
];

// Répartition du volume par plateforme (somme = 100) et évolution vs veille.
const platformSplit: { source: FeedSource; share: number; volume: number; trend: number }[] = [
  { source: "facebook", share: 38, volume: 4731, trend: 12 },
  { source: "whatsapp", share: 27, volume: 3362, trend: 21 },
  { source: "twitter", share: 18, volume: 2241, trend: -4 },
  { source: "telegram", share: 11, volume: 1370, trend: 9 },
  { source: "rss", share: 6, volume: 746, trend: -2 },
];

// Évolution sur 7 jours des trois plateformes principales (le dernier = aujourd'hui).
const weeklyByPlatform: { source: FeedSource; values: number[] }[] = [
  { source: "facebook", values: [520, 610, 580, 720, 690, 810, 760] },
  { source: "whatsapp", values: [380, 420, 510, 470, 600, 640, 700] },
  { source: "twitter", values: [300, 280, 330, 310, 290, 350, 320] },
];

// Signaux par thématique officielle (clés de constants/editorial).
const byThematique = [
  { key: "politique-gouvernance", value: 400 },
  { key: "securite", value: 230 },
  { key: "sante", value: 160 },
  { key: "elections", value: 140 },
  { key: "economie", value: 80 },
  { key: "education", value: 45 },
];

// Analyses récentes : status = clé de verdict officiel, ou "pending".
const recentAnalyses = [
  { id: "SIG-2048", titleKey: "coordinatedDisinformation", analyst: "A. Mahamat", status: "faux" },
  { id: "SIG-2047", titleKey: "audioDeepfake", analyst: "SaoCheck AI", status: "pending" },
  { id: "SIG-2045", titleKey: "localElections", analyst: "J. Dupont", status: "trompeur" },
  { id: "SIG-2041", titleKey: "fuelShortage", analyst: "F. Abakar", status: "non-prouve" },
  { id: "SIG-2039", titleKey: "schoolRegistration", analyst: "A. Mahamat", status: "faux" },
];

const processing = { detected: 12450, analysed: 9762, inProgress: 37, confirmed: 212, dismissed: 58 };

const platformMeta: Record<FeedSource, { icon: string; color: string; dot: string }> = {
  facebook: { icon: "fa-brands fa-facebook-f", color: "#450a0a", dot: "bg-red-950" },
  whatsapp: { icon: "fa-brands fa-whatsapp", color: "#991b1b", dot: "bg-red-800" },
  twitter: { icon: "fa-brands fa-x-twitter", color: "#af101a", dot: "bg-brand-red" },
  telegram: { icon: "fa-brands fa-telegram", color: "#f87171", dot: "bg-red-400" },
  rss: { icon: "fa-solid fa-rss", color: "#d1d5db", dot: "bg-gray-300" },
};

// Couleurs des courbes (contraste fort entre les trois séries).
const lineColors: Record<string, { stroke: string; dot: string }> = {
  facebook: { stroke: "#450a0a", dot: "bg-red-950" },
  whatsapp: { stroke: "#af101a", dot: "bg-brand-red" },
  twitter: { stroke: "#9ca3af", dot: "bg-gray-400" },
};

const sourceOptions: { value: FeedSource | "all"; labelKey: string }[] = [
  { value: "all", labelKey: "allPlatforms" },
  { value: "facebook", labelKey: "facebook" },
  { value: "twitter", labelKey: "twitter" },
  { value: "whatsapp", labelKey: "whatsapp" },
  { value: "telegram", labelKey: "telegram" },
  { value: "rss", labelKey: "newsRss" },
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

const card = "rounded-3xl bg-white p-6 ring-1 ring-gray-200 transition-shadow duration-300 hover:shadow-lg";
const fmtNumber = (n: number) => n.toLocaleString("fr-FR");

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
    <div className="flex flex-col gap-3 rounded-2xl bg-white px-5 py-3.5 ring-1 ring-gray-200 lg:flex-row lg:items-center lg:justify-between">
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
    <ul className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-[11px] text-gray-500">
      {entries.map((e) => (
        <li key={e.label} className="inline-flex items-center gap-1.5">
          <span className={`h-2.5 w-2.5 rounded-full ${e.dot}`} />
          {e.label}
        </li>
      ))}
    </ul>
  );
}

function TrendBadge({ value, inverted = false }: { value: number; inverted?: boolean }) {
  const up = value >= 0;
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold ${
        inverted ? "bg-white/15 text-white ring-1 ring-white/30" : up ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"
      }`}
    >
      <i className={`fa-solid ${up ? "fa-arrow-trend-up" : "fa-arrow-trend-down"} text-[9px]`} aria-hidden="true" />
      {up ? "+" : ""}
      {value}%
    </span>
  );
}

/* ================================================================== */
/* Page                                                                */
/* ================================================================== */

export default function VeillePage() {
  const [params] = useSearchParams();
  const { t, language } = useLanguage();

  // Traduction avec repli : les nouvelles clés s'affichent en français
  // tant qu'elles ne sont pas ajoutées aux fichiers de langue.
  const tr = (key: string, fallback: string) => {
    const value = t(key);
    return !value || value === key ? fallback : value;
  };

  const [query, setQuery] = useState(params.get("q") ?? "");
  const [riskFilter, setRiskFilter] = useState<RiskLevel | "all">("all");
  const [channelFilter, setChannelFilter] = useState<FeedSource | "all">("all");
  const [notice, setNotice] = useState("");
  const [newKeyword, setNewKeyword] = useState("");
  const [hoveredBar, setHoveredBar] = useState<number | null>(null);
  const [hoveredSlice, setHoveredSlice] = useState<FeedSource | null>(null);
  const [hoveredDay, setHoveredDay] = useState<number | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((item) => {
      const title = t(`monitoring.feedTitles.${item.titleKey}`);
      const source = t(`monitoring.sources.${item.source}`);
      const category = t(`monitoring.categories.${item.categoryKey}`);
      const matchesRisk = riskFilter === "all" || item.risk === riskFilter;
      const matchesChannel = channelFilter === "all" || item.source === channelFilter;
      const matchesQuery =
        !q ||
        title.toLowerCase().includes(q) ||
        source.toLowerCase().includes(q) ||
        category.toLowerCase().includes(q);
      return matchesRisk && matchesChannel && matchesQuery;
    });
  }, [channelFilter, query, riskFilter, t]);

  const hasFilters = query !== "" || riskFilter !== "all" || channelFilter !== "all";
  const avgConfidence = Math.round((items.reduce((s, i) => s + i.confidence, 0) / items.length) * 10) / 10;
  const riskCount = (r: RiskLevel | "all") => (r === "all" ? items.length : items.filter((i) => i.risk === r).length);

  const locale = language;

  const today = useMemo(
    () =>
      new Intl.DateTimeFormat(locale, { weekday: "long", day: "numeric", month: "long", year: "numeric" }).format(new Date()),
    [locale],
  );

  const weekDays = useMemo(() => {
    const fmt = new Intl.DateTimeFormat(locale, { weekday: "short" });
    return weeklyByPlatform[0].values.map((_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - (weeklyByPlatform[0].values.length - 1 - i));
      return fmt.format(d).replace(".", "");
    });
  }, [locale]);

  function handleAnalyse(item: FeedItem) {
    setNotice(`${t("monitoring.analysisStarted")} : ${t(`monitoring.feedTitles.${item.titleKey}`)}`);
  }

  function handleExport() {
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

  function handleAddKeyword() {
    setNotice(t("monitoring.keywordFeature"));
    setNewKeyword("");
  }

  /* ---------- Indicateurs ---------- */
  const kpis = [
    { key: "volume", label: t("monitoring.volume24h"), value: "12 450", trend: 15, hint: tr("monitoring.vsYesterday", "vs hier"), icon: "fa-wave-square" },
    { key: "alerts", label: t("monitoring.alerts"), value: "84", trend: 9, hint: t("monitoring.actionRequired"), icon: "fa-bell" },
    { key: "confidence", label: t("monitoring.aiConfidence"), value: `${avgConfidence}%`, trend: 2, hint: tr("monitoring.feedAverage", "moyenne du flux"), icon: "fa-brain" },
    { key: "keywords", label: t("monitoring.monitoredKeywords"), value: String(keywords.length), trend: -1, hint: t("monitoring.currentlyMonitored"), icon: "fa-key" },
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
  const lineMin = 200;
  const lineMax = 900;
  const xAt = (i: number) => (i / (weekDays.length - 1)) * lineW;
  const yAt = (v: number) => linePad.top + (1 - (v - lineMin) / (lineMax - lineMin)) * (lineH - linePad.top - linePad.bottom);

  /* ---------- Jauge de traitement ---------- */
  const processedRate = Math.round((processing.analysed / processing.detected) * 1000) / 10;
  const gaugeAngle = Math.PI * (1 - processedRate / 100);
  const knob = { x: 100 + 80 * Math.cos(gaugeAngle), y: 100 - 80 * Math.sin(gaugeAngle) };

  const maxHits = Math.max(...keywords.map((k) => k.hits));
  const maxThematique = Math.max(...byThematique.map((b) => b.value));
  const thematiqueScale = Math.ceil(maxThematique / 100) * 100;

  const statusChip = (status: string) => {
    if (status === "pending") {
      return { label: tr("monitoring.inProgress", "En cours"), className: "bg-amber-50 text-amber-700 ring-1 ring-amber-200" };
    }
    const verdict = VERDICTS_BY_KEY[status];
    return { label: verdict?.label ?? status, className: verdict?.className ?? "bg-gray-100 text-gray-700" };
  };

  return (
    <AppShell>
      <div className="min-h-full bg-gray-100">
        <div className="mx-auto max-w-[1600px] space-y-5 p-4 md:p-6 lg:p-8">
          {/* ============================ En-tête ============================ */}
          <header className="flex flex-col gap-5 pb-1 xl:flex-row xl:items-end xl:justify-between">
            <div>
              <h1 className="font-display text-3xl font-extrabold tracking-tight text-gray-900 md:text-4xl">
                {t("monitoring.title")}
              </h1>
              <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-gray-500">
                <span className="capitalize">{today}</span>
                <span className="hidden h-1 w-1 rounded-full bg-gray-300 sm:block" />
                <span className="inline-flex items-center gap-2">
                  <span className="relative flex h-2.5 w-2.5">
                    <span className="absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-60 motion-safe:animate-ping" />
                    <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-brand-red" />
                  </span>
                  {t("monitoring.activeMonitoring")} — {t("monitoring.monitoredSources")}
                </span>
              </div>
            </div>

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
          </header>

          {notice && (
            <div
              role="status"
              className="flex items-center justify-between gap-4 rounded-2xl bg-white px-5 py-3.5 text-sm text-gray-800 shadow-sm ring-1 ring-gray-200"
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
              { label: tr("monitoring.total", "Total"), value: fmtNumber(Object.values(riskTotals).reduce((a, b) => a + b, 0)) },
              { label: t("monitoring.risks.critical"), value: String(riskTotals.critical), tone: "text-red-950" },
              { label: t("monitoring.risks.high"), value: String(riskTotals.high), tone: "text-brand-red" },
              { label: t("monitoring.risks.medium"), value: String(riskTotals.medium), tone: "text-amber-600" },
              { label: t("monitoring.risks.low"), value: String(riskTotals.low) },
            ]}
          />

          <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
            {/* Indicateurs 2 × 2 */}
            <section className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:col-span-2">
              {kpis.map((kpi, index) => {
                const featured = index === 0;
                return (
                  <article
                    key={kpi.key}
                    className={`group relative flex flex-col justify-between overflow-hidden rounded-3xl p-6 transition duration-300 hover:shadow-xl motion-safe:hover:-translate-y-1 ${
                      featured
                        ? "bg-gradient-to-br from-brand-red via-red-800 to-red-950 text-white shadow-lg shadow-brand-red/20"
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
                        className={`flex h-12 w-12 items-center justify-center rounded-2xl transition duration-300 ${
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
                        <p className={`mb-2 max-w-[9rem] text-[11px] leading-tight ${featured ? "text-white/70" : "text-gray-500"}`}>
                          {kpi.hint}
                        </p>
                      </div>
                    </div>
                  </article>
                );
              })}
            </section>

            {/* Répartition par plateforme */}
            <section className="relative flex flex-col overflow-hidden rounded-3xl bg-gradient-to-b from-white via-white to-brand-light p-6 ring-1 ring-gray-200">
              <CardTitle
                title={tr("monitoring.platformSplit", "Répartition par plateforme")}
                subtitle={tr("monitoring.platformSplitHint", "Volume de signaux des dernières 24 h")}
              />
              <div className="relative mx-auto mt-5 w-full max-w-[210px]">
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
                        stroke={platformMeta[s.source].color}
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
                    {focusedSlice ? `${focusedSlice.share}%` : "12 450"}
                  </p>
                  <p className="text-[11px] font-semibold text-gray-500">
                    {focusedSlice ? t(`monitoring.sources.${focusedSlice.source}`) : tr("monitoring.signals", "signaux")}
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
                        <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${platformMeta[p.source].dot}`} />
                        <span className="min-w-0 flex-1 truncate font-semibold text-gray-800">{t(`monitoring.sources.${p.source}`)}</span>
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
              { label: tr("monitoring.peak", "Pic"), value: "20:00" },
              { label: tr("monitoring.hourlyAverage", "Moyenne horaire"), value: String(Math.round(trendBars.reduce((s, b) => s + b.total, 0) / trendBars.length)) },
              {
                label: tr("monitoring.priorityShare", "Part prioritaire"),
                value: `${Math.round((trendBars.reduce((s, b) => s + b.priority, 0) / trendBars.reduce((s, b) => s + b.total, 0)) * 100)}%`,
                tone: "text-brand-red",
              },
              { label: tr("monitoring.weekChange", "Sur 7 jours"), value: "+18%", tone: "text-green-700" },
            ]}
          />

          <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
            {/* Détection de tendances : barres groupées */}
            <section className={`${card} flex flex-col xl:col-span-2`}>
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
                <div className="flex flex-col justify-between pb-6 text-right text-[10px] font-semibold text-gray-400">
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
                        <div key={bar.label} className="flex h-full flex-1 flex-col items-center justify-end gap-2" onMouseEnter={() => setHoveredBar(i)}>
                          <div className="relative flex w-full flex-1 items-end justify-center gap-1 sm:gap-1.5">
                            {active && (
                              <span
                                className="absolute left-1/2 z-10 -translate-x-1/2 -translate-y-full whitespace-nowrap rounded-xl bg-gray-900 px-2.5 py-1.5 text-[10px] font-semibold text-white shadow-lg"
                                style={{ bottom: `${bar.total}%` }}
                              >
                                {bar.total} · <span className="text-red-300">{bar.priority}</span>
                              </span>
                            )}
                            <span className="w-full max-w-[22px] rounded-full bg-red-300 transition duration-300" style={{ height: `${bar.total}%` }} />
                            <span
                              className={`w-full max-w-[22px] rounded-full bg-red-950 transition duration-300 ${active ? "ring-4 ring-red-950/15" : ""}`}
                              style={{ height: `${bar.priority}%` }}
                            />
                          </div>
                          <span className={`h-4 text-[11px] font-semibold ${active ? "text-gray-900" : "text-gray-400"}`}>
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
                  {weeklyByPlatform.map((serie) => (
                    <path
                      key={serie.source}
                      d={smoothPath(serie.values.map((v, i) => ({ x: xAt(i), y: yAt(v) })))}
                      fill="none"
                      stroke={lineColors[serie.source].stroke}
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      vectorEffect="non-scaling-stroke"
                    />
                  ))}
                </svg>

                {/* Points et zones de survol (HTML pour garder des cercles ronds) */}
                <div className="absolute inset-x-0 top-0 h-44">
                  {hoveredDay !== null &&
                    weeklyByPlatform.map((serie) => (
                      <span
                        key={serie.source}
                        className={`absolute h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full ring-2 ring-white ${lineColors[serie.source].dot}`}
                        style={{ left: `${(xAt(hoveredDay) / lineW) * 100}%`, top: `${(yAt(serie.values[hoveredDay]) / lineH) * 100}%` }}
                      />
                    ))}
                  <div className="absolute inset-0 flex">
                    {weekDays.map((day, i) => (
                      <button
                        key={day + i}
                        type="button"
                        aria-label={`${day} : ${weeklyByPlatform.map((s) => `${t(`monitoring.sources.${s.source}`)} ${s.values[i]}`).join(", ")}`}
                        onMouseEnter={() => setHoveredDay(i)}
                        onFocus={() => setHoveredDay(i)}
                        className="h-full flex-1 outline-none"
                      />
                    ))}
                  </div>
                  {hoveredDay !== null && (
                    <div
                      className="pointer-events-none absolute top-0 z-10 -translate-x-1/2 -translate-y-2 rounded-xl bg-gray-900 px-3 py-2 text-[10px] text-white shadow-lg"
                      style={{ left: `${Math.min(Math.max((xAt(hoveredDay) / lineW) * 100, 18), 82)}%` }}
                    >
                      <p className="mb-1 font-bold capitalize">{weekDays[hoveredDay]}</p>
                      {weeklyByPlatform.map((s) => (
                        <p key={s.source} className="flex items-center gap-1.5 whitespace-nowrap">
                          <span className={`h-1.5 w-1.5 rounded-full ${s.source === "twitter" ? "bg-gray-400" : s.source === "whatsapp" ? "bg-red-400" : "bg-white"}`} />
                          {t(`monitoring.sources.${s.source}`)} <span className="font-bold">{s.values[hoveredDay]}</span>
                        </p>
                      ))}
                    </div>
                  )}
                </div>

                <div className="mt-2 flex justify-between text-[11px] font-semibold capitalize text-gray-400">
                  {weekDays.map((day, i) => (
                    <span key={day + i} className={hoveredDay === i ? "text-gray-900" : ""}>
                      {day}
                    </span>
                  ))}
                </div>
              </div>
              <div className="mt-4">
                <Legend
                  items={weeklyByPlatform.map((s) => ({ label: t(`monitoring.sources.${s.source}`), dot: lineColors[s.source].dot }))}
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

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2 xl:grid-cols-3">
            {/* Jauge : taux de traitement */}
            <section className={`${card} flex flex-col`}>
              <CardTitle
                title={tr("monitoring.processingRate", "Taux de traitement")}
                subtitle={tr("monitoring.processingRateHint", "Signaux analysés sur signaux détectés")}
              />
              <div className="relative mx-auto mt-6 w-full max-w-[260px]">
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
                <div className="rounded-2xl bg-gray-50 p-3 text-center">
                  <p className="text-[11px] text-gray-500">{tr("monitoring.detected", "Détectés")}</p>
                  <p className="font-display text-lg font-extrabold text-gray-900">{fmtNumber(processing.detected)}</p>
                </div>
                <div className="rounded-2xl bg-brand-light p-3 text-center">
                  <p className="text-[11px] text-brand-red/80">{tr("monitoring.analysed", "Analysés")}</p>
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
              <div className="mt-3 flex justify-between text-[10px] font-semibold text-gray-400">
                {[0, 0.25, 0.5, 0.75, 1].map((r) => (
                  <span key={r}>{Math.round(thematiqueScale * r)}</span>
                ))}
              </div>
            </section>

            {/* Tableau : analyses récentes */}
            <section className={`${card} flex flex-col lg:col-span-2 xl:col-span-1`}>
              <CardTitle
                title={tr("monitoring.recentAnalyses", "Analyses récentes")}
                subtitle={tr("monitoring.recentAnalysesHint", "Derniers signaux traités par l'équipe")}
              />
              <div className="-mx-2 mt-4 overflow-x-auto">
                <table className="w-full min-w-[22rem] text-left text-xs">
                  <thead>
                    <tr className="text-[10px] uppercase tracking-wide text-gray-400">
                      <th className="px-2 pb-2 font-bold">{tr("monitoring.signal", "Signal")}</th>
                      <th className="px-2 pb-2 font-bold">{tr("monitoring.analyst", "Analyste")}</th>
                      <th className="px-2 pb-2 text-right font-bold">{tr("monitoring.status", "Statut")}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {recentAnalyses.map((a) => {
                      const chip = statusChip(a.status);
                      return (
                        <tr key={a.id} className="transition hover:bg-gray-50">
                          <td className="max-w-[12rem] px-2 py-2.5">
                            <p className="truncate font-semibold text-gray-900">{t(`monitoring.feedTitles.${a.titleKey}`)}</p>
                            <p className="text-[10px] text-gray-400">{a.id}</p>
                          </td>
                          <td className="whitespace-nowrap px-2 py-2.5 text-gray-600">{a.analyst}</td>
                          <td className="px-2 py-2.5 text-right">
                            <span className={`inline-block whitespace-nowrap rounded-full px-2.5 py-1 text-[10px] font-bold ${chip.className}`}>
                              {chip.label}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </section>
          </div>

          {/* ======================= 4. Flux en temps réel ======================= */}
          <SectionBand
            icon="fa-rss"
            title={t("monitoring.realtimeFeed")}
            aside={
              <span className="ml-1 inline-flex items-center gap-1.5 rounded-full bg-green-50 px-2.5 py-1 text-[10px] font-bold text-green-700">
                <span className="h-1.5 w-1.5 rounded-full bg-green-500 motion-safe:animate-pulse" />
                {t("monitoring.autoRefresh")}
              </span>
            }
            stats={[
              { label: tr("monitoring.today", "Aujourd'hui"), value: "225" },
              { label: tr("monitoring.thisWeek", "Semaine"), value: "1 490" },
              { label: tr("monitoring.thisMonth", "Mois"), value: "6 120" },
            ]}
          />

          <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
            {/* Flux */}
            <section className={`${card} xl:col-span-2`}>
              <CardTitle title={tr("monitoring.latestSignals", "Derniers signaux")} subtitle={t("monitoring.emergingContent")} />

              <div className="mt-5 space-y-3">
                <div className="flex flex-col gap-2 sm:flex-row">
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
                  <select
                    value={channelFilter}
                    onChange={(event) => setChannelFilter(event.target.value as FeedSource | "all")}
                    aria-label={t("monitoring.sources.allPlatforms")}
                    className="rounded-full border border-transparent bg-gray-100 px-4 py-2.5 text-sm text-gray-700 outline-none transition focus:bg-white focus:ring-2 focus:ring-brand-red/20"
                  >
                    {sourceOptions.map((option) => (
                      <option key={option.value} value={option.value}>
                        {t(`monitoring.sources.${option.labelKey}`)}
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
                        <span className={`rounded-full px-1.5 text-[10px] ${active ? "bg-white/20" : "bg-white"}`}>{riskCount(option.value)}</span>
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
                {filtered.length === 0 ? (
                  <div className="rounded-2xl bg-gray-50 px-5 py-12 text-center">
                    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-white text-gray-400 ring-1 ring-gray-200">
                      <i className="fa-solid fa-magnifying-glass" aria-hidden="true" />
                    </div>
                    <p className="mt-3 text-sm font-semibold text-gray-700">{t("monitoring.noSignal")}</p>
                    <p className="mt-1 text-xs text-gray-500">{t("monitoring.modifyFilters")}</p>
                  </div>
                ) : (
                  <ul className="space-y-2">
                    {filtered.map((item) => {
                      const style = riskStyle[item.risk];
                      return (
                        <li key={item.id}>
                          <article className="group flex flex-col gap-4 rounded-2xl p-3 ring-1 ring-transparent transition duration-300 hover:bg-gray-50 hover:ring-gray-200 lg:flex-row lg:items-center">
                            <div className="flex min-w-0 flex-1 items-start gap-4">
                              <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${style.tile}`}>
                                <i className={`fa-solid ${style.icon}`} aria-hidden="true" />
                              </span>
                              <div className="min-w-0 flex-1">
                                <div className="flex flex-wrap items-center gap-2">
                                  <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide ${style.chip}`}>
                                    <span className={`h-1.5 w-1.5 rounded-full ${style.dot}`} />
                                    {item.risk === "medium" ? t("monitoring.toMonitor") : t(`monitoring.risks.${item.risk}`)}
                                  </span>
                                  <span className="inline-flex items-center gap-1.5 text-xs text-gray-500">
                                    <i className={`${platformMeta[item.source].icon} text-[11px]`} aria-hidden="true" />
                                    {t(`monitoring.sources.${item.source}`)}
                                  </span>
                                  <span className="text-xs text-gray-400">
                                    · {t("monitoring.ago")} {t(`monitoring.times.${item.timeKey}`)}
                                  </span>
                                </div>
                                <h4 className="mt-1.5 font-semibold leading-6 text-gray-900 transition group-hover:text-brand-red">
                                  {t(`monitoring.feedTitles.${item.titleKey}`)}
                                </h4>
                                <div className="mt-1.5 flex flex-wrap items-center gap-4 text-xs text-gray-500">
                                  <span>
                                    <i className="fa-solid fa-share-nodes mr-1.5" aria-hidden="true" />
                                    {t("monitoring.shares")} {item.shares}
                                  </span>
                                  <span>
                                    <i className="fa-regular fa-eye mr-1.5" aria-hidden="true" />
                                    {t("monitoring.views")} {item.views}
                                  </span>
                                  <span className="rounded-md bg-gray-100 px-2 py-0.5 font-semibold text-gray-600">
                                    {t(`monitoring.categories.${item.categoryKey}`)}
                                  </span>
                                </div>
                              </div>
                            </div>
                            <div className="flex items-center gap-4 sm:pl-[3.75rem] lg:pl-0">
                              <div className="w-full min-w-[8rem] lg:w-32">
                                <div className="mb-1.5 flex items-center justify-between text-xs">
                                  <span className="text-gray-500">{t("monitoring.aiConfidence")}</span>
                                  <span className="font-bold text-gray-900">{item.confidence}%</span>
                                </div>
                                <div className="h-2 overflow-hidden rounded-full bg-gray-100">
                                  <div className="h-full rounded-full bg-gradient-to-r from-red-400 to-brand-red" style={{ width: `${item.confidence}%` }} />
                                </div>
                              </div>
                              <button
                                type="button"
                                onClick={() => handleAnalyse(item)}
                                className="inline-flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-xs font-bold text-gray-700 ring-1 ring-gray-300 transition duration-300 hover:bg-brand-red hover:text-white hover:ring-brand-red"
                              >
                                {t("monitoring.analyze")}
                                <i className="fa-solid fa-arrow-right text-[10px]" aria-hidden="true" />
                              </button>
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
                  {t("monitoring.displayedSignals").replace("{shown}", String(filtered.length)).replace("{total}", String(items.length))}
                </span>
                <span className="inline-flex items-start gap-2 md:max-w-md">
                  <i className="fa-solid fa-circle-info mt-0.5 text-brand-red" aria-hidden="true" />
                  {t("monitoring.algorithmInfo")}
                </span>
              </div>
            </section>

            {/* Mots-clés surveillés */}
            <section className={`${card} flex flex-col`}>
              <CardTitle title={t("monitoring.monitoredKeywords")} subtitle={t("monitoring.currentlyMonitored")} />
              <div className="my-4 flex flex-1 items-center">
              <div className="relative mx-auto h-52 w-full max-w-[280px]" aria-hidden="true">
                {keywords.map((k, i) => {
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
              <ul className="space-y-3">
                {keywords.map((k) => (
                  <li key={k.id}>
                    <div className="flex items-center justify-between gap-3 text-sm">
                      <span className="truncate font-semibold text-gray-800">{t(`monitoring.keywords.${k.labelKey}`)}</span>
                      <span className="shrink-0 text-[11px] font-semibold text-gray-500">
                        {fmtNumber(k.hits)} {t("monitoring.hits")}
                      </span>
                    </div>
                    <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-gray-100">
                      <div className={`h-full rounded-full ${keywordTone[k.status].bar}`} style={{ width: `${(k.hits / maxHits) * 100}%` }} />
                    </div>
                  </li>
                ))}
              </ul>
              <form
                className="flex items-center gap-2 pt-5"
                onSubmit={(e) => {
                  e.preventDefault();
                  handleAddKeyword();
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
            </section>
          </div>
        </div>
      </div>
    </AppShell>
  );
}

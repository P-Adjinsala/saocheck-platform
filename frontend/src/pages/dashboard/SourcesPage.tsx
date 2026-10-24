import { useEffect, useMemo, useState, type ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import AppShell from "../../components/layout/AppShell";
import { useLanguage } from "../../context/LanguageContext";

/* ================================================================== */
/* Types et données (fictives, en attente de l'API)                    */
/* ================================================================== */

type SourceStatus = "connected" | "sync";

interface Source {
  id: string;
  nameKey: string;
  type: string;
  categoryKey: string;
  regionKey: string;
  activityKey: string;
  alerts: number;
  reliability: number;
  active: boolean;
  status: SourceStatus;
  icon: string;
  /** Teinte de la charte attribuée à la source (jauge, pastilles). */
  shade: { hex: string; bg: string; text: string };
}

const initialSources: Source[] = [
  {
    id: "twitter", nameKey: "twitter", type: "TWITTER / X", categoryKey: "politicsSecurity", regionKey: "nationalChad",
    activityKey: "live12", alerts: 24, reliability: 99.1, active: true, status: "connected", icon: "fa-brands fa-x-twitter",
    shade: { hex: "#111827", bg: "bg-gray-900", text: "text-white" },
  },
  {
    id: "facebook", nameKey: "facebook", type: "FACEBOOK", categoryKey: "socialRumors", regionKey: "ndjamena",
    activityKey: "live24", alerts: 38, reliability: 96.4, active: true, status: "connected", icon: "fa-brands fa-facebook-f",
    shade: { hex: "#450a0a", bg: "bg-red-950", text: "text-white" },
  },
  {
    id: "telegram", nameKey: "telegram", type: "TELEGRAM", categoryKey: "borderSecurity", regionKey: "lakeChadCameroon",
    activityKey: "twoMinutes", alerts: 12, reliability: 91.8, active: false, status: "sync", icon: "fa-brands fa-telegram",
    shade: { hex: "#f87171", bg: "bg-red-400", text: "text-white" },
  },
  {
    id: "rss", nameKey: "rss", type: "NEWS RSS", categoryKey: "officialPress", regionKey: "nationalChad",
    activityKey: "fiveMinutes", alerts: 5, reliability: 95.0, active: true, status: "connected", icon: "fa-solid fa-rss",
    shade: { hex: "#9ca3af", bg: "bg-gray-400", text: "text-white" },
  },
  {
    id: "radio", nameKey: "radio", type: "RADIO / TV", categoryKey: "audioRadio", regionKey: "national",
    activityKey: "liveAudio", alerts: 8, reliability: 92.5, active: true, status: "connected", icon: "fa-solid fa-radio",
    shade: { hex: "#fca5a5", bg: "bg-red-300", text: "text-red-950" },
  },
  {
    id: "whatsapp", nameKey: "whatsapp", type: "WHATSAPP", categoryKey: "citizenReports", regionKey: "allProvinces",
    activityKey: "live", alerts: 45, reliability: 89.4, active: true, status: "connected", icon: "fa-brands fa-whatsapp",
    shade: { hex: "#af101a", bg: "bg-brand-red", text: "text-white" },
  },
];

const filters = [
  { id: "all", labelKey: "allSources" },
  { id: "twitter", labelKey: "twitterFilter" },
  { id: "facebook", labelKey: "facebookFilter" },
  { id: "telegram", labelKey: "telegramFilter" },
  { id: "rss", labelKey: "rssFilter" },
  { id: "whatsapp", labelKey: "whatsappFilter" },
  { id: "radio", labelKey: "radioFilter" },
];

// Journal de synchronisation (démonstration).
const syncLog = [
  { id: 1, sourceId: "whatsapp", event: "alerts", count: 6, date: "22 oct. 2026", time: "21:12" },
  { id: 2, sourceId: "facebook", event: "sync", count: 1240, date: "22 oct. 2026", time: "21:05" },
  { id: 3, sourceId: "telegram", event: "error", count: 0, date: "22 oct. 2026", time: "20:48" },
  { id: 4, sourceId: "twitter", event: "alerts", count: 3, date: "22 oct. 2026", time: "20:31" },
  { id: 5, sourceId: "radio", event: "sync", count: 18, date: "22 oct. 2026", time: "19:57" },
  { id: 6, sourceId: "rss", event: "sync", count: 42, date: "22 oct. 2026", time: "19:40" },
] as const;

/* ================================================================== */
/* Éléments réutilisables                                              */
/* ================================================================== */

const card = "rounded-3xl bg-white p-6 ring-1 ring-gray-200";

function SectionHeading({ title, action }: { title: string; action?: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <h2 className="font-display text-lg font-bold tracking-tight text-gray-900">{title}</h2>
      {action}
    </div>
  );
}

function StatusDot({ active }: { active: boolean }) {
  return (
    <span className="relative flex h-2 w-2">
      {active && <span className="absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-60 motion-safe:animate-ping" />}
      <span className={`relative inline-flex h-2 w-2 rounded-full ${active ? "bg-green-500" : "bg-amber-500"}`} />
    </span>
  );
}

/* ================================================================== */
/* Page                                                                */
/* ================================================================== */

export default function SourcesPage() {
  const navigate = useNavigate();
  const { t } = useLanguage();

  // Traduction avec repli : les nouvelles clés s'affichent en français
  // tant qu'elles ne sont pas ajoutées aux fichiers de langue.
  const tr = (key: string, fallback: string) => {
    const value = t(key);
    return !value || value === key ? fallback : value;
  };

  const [sources, setSources] = useState<Source[]>(initialSources);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [channelFilter, setChannelFilter] = useState("all");
  const [notice, setNotice] = useState<string | null>(null);
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [hoveredSlice, setHoveredSlice] = useState<string | null>(null);

  const name = (source: Source) => t(`sources.items.${source.nameKey}`);

  // Ferme le menu d'actions au clic extérieur ou avec Échap.
  useEffect(() => {
    if (!openMenu) return;
    const close = () => setOpenMenu(null);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    document.addEventListener("click", close);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("click", close);
      document.removeEventListener("keydown", onKey);
    };
  }, [openMenu]);

  const filteredSources = useMemo(() => {
    const q = search.trim().toLowerCase();
    return sources.filter((source) => {
      const searchable = [
        t(`sources.items.${source.nameKey}`),
        source.type,
        t(`sources.categories.${source.categoryKey}`),
        t(`sources.regions.${source.regionKey}`),
      ]
        .join(" ")
        .toLowerCase();
      const matchesSearch = !q || searchable.includes(q);
      const matchesStatus =
        statusFilter === "all" || (statusFilter === "connected" && source.active) || (statusFilter === "inactive" && !source.active);
      const matchesChannel = channelFilter === "all" || source.id === channelFilter;
      return matchesSearch && matchesStatus && matchesChannel;
    });
  }, [sources, search, statusFilter, channelFilter, t]);

  const activeCount = sources.filter((s) => s.active).length;
  const totalAlerts = sources.reduce((total, s) => total + s.alerts, 0);
  const averageReliability = sources.length > 0 ? sources.reduce((total, s) => total + s.reliability, 0) / sources.length : 0;
  const hasFilters = search !== "" || statusFilter !== "all" || channelFilter !== "all";

  const quickAccess = [...sources].sort((a, b) => b.alerts - a.alerts).slice(0, 3);

  function toggleSource(id: string) {
    const source = sources.find((item) => item.id === id);
    if (!source) return;
    const nextActive = !source.active;
    setSources((current) =>
      current.map((item) => (item.id === id ? { ...item, active: nextActive, status: nextActive ? "connected" : "sync" } : item)),
    );
    setNotice(
      nextActive ? `${name(source)} ${t("sources.notice.activated")}` : `${name(source)} ${t("sources.notice.disconnected")}`,
    );
  }

  function testSource(source: Source) {
    setNotice(`${t("sources.notice.testStarted")} « ${name(source)} » ${t("sources.notice.testSuccess")}`);
  }

  function deleteSource(source: Source) {
    setSources((current) => current.filter((item) => item.id !== source.id));
    if (channelFilter === source.id) setChannelFilter("all");
    setNotice(`${t("sources.notice.source")} « ${name(source)} » ${t("sources.notice.deleted")}`);
  }

  function resetFilters() {
    setSearch("");
    setStatusFilter("all");
    setChannelFilter("all");
  }

  /* ---------- Jauge : part des alertes par source ---------- */
  const arcGap = 1.2;
  let cursor = 0;
  const arcs = sources.map((s) => {
    const share = totalAlerts > 0 ? (s.alerts / totalAlerts) * 100 : 0;
    const arc = { source: s, start: cursor, length: Math.max(share - arcGap, 0) };
    cursor += share;
    return arc;
  });
  const focused = sources.find((s) => s.id === hoveredSlice);

  const eventMeta = {
    alerts: { label: tr("sources.eventAlerts", "alertes générées"), tone: "bg-brand-light text-brand-red", icon: "fa-bell" },
    sync: { label: tr("sources.eventSync", "messages synchronisés"), tone: "bg-green-50 text-green-700", icon: "fa-rotate" },
    error: { label: tr("sources.eventError", "échec de connexion"), tone: "bg-amber-50 text-amber-700", icon: "fa-triangle-exclamation" },
  } as const;

  return (
    <AppShell>
      <div className="min-h-full bg-gray-100">
        <div className="mx-auto grid max-w-[1600px] grid-cols-1 gap-6 p-4 md:p-6 lg:p-8 xl:grid-cols-[minmax(0,1fr)_340px]">
          {/* ================================================================ */}
          {/* Colonne principale                                               */}
          {/* ================================================================ */}
          <div className="min-w-0 space-y-7">
            {/* En-tête */}
            <header className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
              <div>
                <h1 className="flex items-center gap-3 font-display text-3xl font-extrabold tracking-tight text-gray-900 md:text-4xl">
                  {t("sources.title")}
                </h1>
                <p className="mt-1.5 max-w-2xl text-sm text-gray-500">{t("sources.subtitle")}</p>
              </div>
              <button
                type="button"
                onClick={() => navigate("/sources/nouvelle")}
                className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-brand-red px-5 py-2.5 text-sm font-bold text-white shadow-md shadow-brand-red/25 transition duration-300 hover:-translate-y-0.5 hover:shadow-lg"
              >
                <i className="fa-solid fa-plus" aria-hidden="true" />
                {t("sources.newSource")}
              </button>
            </header>

            {/* Recherche */}
            <div className="flex items-center gap-3 rounded-2xl bg-white p-2 pr-4 shadow-sm ring-1 ring-gray-200 focus-within:ring-2 focus-within:ring-brand-red/30">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-red text-white">
                <i className="fa-solid fa-magnifying-glass text-sm" aria-hidden="true" />
              </span>
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder={t("sources.searchPlaceholder")}
                aria-label={t("sources.searchPlaceholder")}
                className="min-w-0 flex-1 bg-transparent text-sm text-gray-800 outline-none placeholder:text-gray-400"
                type="text"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  aria-label={t("common.close")}
                  className="flex h-8 w-8 items-center justify-center rounded-full text-gray-400 transition hover:bg-gray-100 hover:text-gray-900"
                >
                  <i className="fa-solid fa-xmark" aria-hidden="true" />
                </button>
              )}
            </div>

            {notice && (
              <div role="status" className="flex items-center justify-between gap-4 rounded-2xl bg-white px-5 py-3.5 text-sm text-gray-800 shadow-sm ring-1 ring-gray-200">
                <span className="flex items-center gap-3">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-green-100 text-green-700">
                    <i className="fa-solid fa-check text-xs" aria-hidden="true" />
                  </span>
                  {notice}
                </span>
                <button
                  type="button"
                  onClick={() => setNotice(null)}
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-gray-400 transition hover:bg-gray-100 hover:text-gray-900"
                  aria-label={t("common.close")}
                >
                  <i className="fa-solid fa-xmark" aria-hidden="true" />
                </button>
              </div>
            )}

            {/* ---------- Accès rapide ---------- */}
            <section>
              <SectionHeading title={tr("sources.quickAccess", "Accès rapide")} />
              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
                {quickAccess.map((source, index) => {
                  const featured = index === 0;
                  return (
                    <button
                      key={source.id}
                      type="button"
                      onClick={() => setChannelFilter(channelFilter === source.id ? "all" : source.id)}
                      aria-pressed={channelFilter === source.id}
                      className={`group relative overflow-hidden rounded-3xl p-5 text-left transition duration-300 hover:-translate-y-1 hover:shadow-xl ${
                        featured
                          ? "bg-gradient-to-br from-brand-red via-red-800 to-red-950 text-white shadow-lg shadow-brand-red/20"
                          : "bg-white ring-1 ring-gray-200"
                      } ${channelFilter === source.id && !featured ? "ring-2 ring-brand-red" : ""}`}
                    >
                      {featured && <span className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-white/10" />}
                      <div className="relative flex items-start justify-between">
                        <span
                          className={`flex h-11 w-11 items-center justify-center rounded-2xl text-lg ${
                            featured ? "bg-white/15 text-white ring-1 ring-white/30" : `${source.shade.bg} ${source.shade.text}`
                          }`}
                        >
                          <i className={source.icon} aria-hidden="true" />
                        </span>
                        <span
                          className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${
                            featured ? "bg-white text-brand-red" : "bg-brand-light text-brand-red"
                          }`}
                        >
                          {source.alerts} {tr("sources.alertsShort", "alertes")}
                        </span>
                      </div>
                      <p className={`relative mt-4 font-display text-lg font-bold ${featured ? "text-white" : "text-gray-900"}`}>{name(source)}</p>
                      <p className={`relative mt-0.5 flex items-center gap-2 text-xs ${featured ? "text-white/75" : "text-gray-500"}`}>
                        <StatusDot active={source.active} />
                        {t(`sources.activities.${source.activityKey}`)}
                      </p>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* ---------- Canaux (dossiers) ---------- */}
            <section>
              <SectionHeading
                title={tr("sources.channels", "Canaux surveillés")}
                action={
                  <div role="radiogroup" aria-label={t("sources.status")} className="inline-flex rounded-full bg-white p-1 ring-1 ring-gray-200">
                    {[
                      { id: "all", label: t("sources.allStatuses") },
                      { id: "connected", label: t("sources.connected") },
                      { id: "inactive", label: t("sources.inactive") },
                    ].map((option) => (
                      <button
                        key={option.id}
                        type="button"
                        role="radio"
                        aria-checked={statusFilter === option.id}
                        onClick={() => setStatusFilter(option.id)}
                        className={`rounded-full px-3 py-1.5 text-[11px] font-bold transition duration-300 ${
                          statusFilter === option.id ? "bg-gray-900 text-white" : "text-gray-500 hover:text-gray-900"
                        }`}
                      >
                        {option.label}
                      </button>
                    ))}
                  </div>
                }
              />

              <div className="mt-3 flex flex-wrap items-center gap-2">
                {filters.map((filter) => {
                  const active = channelFilter === filter.id;
                  return (
                    <button
                      key={filter.id}
                      type="button"
                      onClick={() => setChannelFilter(filter.id)}
                      aria-pressed={active}
                      className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition duration-300 ${
                        active ? "bg-brand-red text-white shadow-sm shadow-brand-red/25" : "bg-white text-gray-600 ring-1 ring-gray-200 hover:text-brand-red hover:ring-brand-red/40"
                      }`}
                    >
                      {t(`sources.filters.${filter.labelKey}`)}
                    </button>
                  );
                })}
                {hasFilters && (
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold text-gray-500 transition hover:bg-white hover:text-brand-red"
                  >
                    <i className="fa-solid fa-rotate-left" aria-hidden="true" />
                    {t("sources.reset")}
                  </button>
                )}
              </div>

              {filteredSources.length > 0 ? (
                <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 2xl:grid-cols-3">
                  {filteredSources.map((source) => (
                    <article
                      key={source.id}
                      className={`group relative flex flex-col rounded-3xl bg-white p-5 ring-1 ring-gray-200 transition duration-300 hover:-translate-y-1 hover:shadow-xl ${
                        source.active ? "" : "opacity-80"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <span
                          className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-lg shadow-sm transition duration-300 group-hover:scale-105 ${source.shade.bg} ${source.shade.text}`}
                        >
                          <i className={source.icon} aria-hidden="true" />
                        </span>

                        {/* Menu d'actions */}
                        <div className="relative">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setOpenMenu(openMenu === source.id ? null : source.id);
                            }}
                            aria-haspopup="menu"
                            aria-expanded={openMenu === source.id}
                            aria-label={tr("sources.actions", "Actions")}
                            className="flex h-8 w-8 items-center justify-center rounded-full text-gray-400 transition hover:bg-gray-100 hover:text-gray-900"
                          >
                            <i className="fa-solid fa-ellipsis-vertical" aria-hidden="true" />
                          </button>
                          {openMenu === source.id && (
                            <div
                              role="menu"
                              onClick={(e) => e.stopPropagation()}
                              className="absolute right-0 top-full z-20 mt-2 w-52 rounded-2xl bg-white p-1.5 shadow-xl ring-1 ring-gray-200"
                            >
                              {[
                                { icon: "fa-rotate", label: t("sources.testStream"), action: () => testSource(source), tone: "text-gray-700 hover:bg-gray-50" },
                                {
                                  icon: source.active ? "fa-plug-circle-xmark" : "fa-plug-circle-check",
                                  label: source.active ? t("sources.disconnect") : t("sources.activate"),
                                  action: () => toggleSource(source.id),
                                  tone: "text-gray-700 hover:bg-gray-50",
                                },
                                { icon: "fa-trash-can", label: t("sources.delete"), action: () => deleteSource(source), tone: "text-brand-red hover:bg-brand-light" },
                              ].map((item) => (
                                <button
                                  key={item.icon}
                                  type="button"
                                  role="menuitem"
                                  onClick={() => {
                                    item.action();
                                    setOpenMenu(null);
                                  }}
                                  className={`flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left text-sm font-semibold transition ${item.tone}`}
                                >
                                  <i className={`fa-solid ${item.icon} w-4 text-center`} aria-hidden="true" />
                                  {item.label}
                                </button>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>

                      <h3 className="mt-4 font-display text-base font-bold leading-tight text-gray-900">{name(source)}</h3>
                      <p className="mt-0.5 text-[10px] font-bold uppercase tracking-wider text-gray-400">{source.type}</p>

                      <div className="mt-3 flex flex-wrap gap-1.5">
                        <span className="rounded-md bg-gray-100 px-2 py-0.5 text-[11px] font-semibold text-gray-600">
                          {t(`sources.categories.${source.categoryKey}`)}
                        </span>
                        <span className="rounded-md bg-brand-light px-2 py-0.5 text-[11px] font-semibold text-brand-red">
                          <i className="fa-solid fa-location-dot mr-1" aria-hidden="true" />
                          {t(`sources.regions.${source.regionKey}`)}
                        </span>
                      </div>

                      <div className="mt-4">
                        <div className="mb-1 flex items-center justify-between text-[11px]">
                          <span className="text-gray-500">{t("sources.reliabilityScore")}</span>
                          <span className="font-bold text-gray-900">{source.reliability.toFixed(1)}%</span>
                        </div>
                        <div className="h-1.5 overflow-hidden rounded-full bg-gray-100">
                          <div className="h-full rounded-full bg-gradient-to-r from-red-400 to-brand-red" style={{ width: `${source.reliability}%` }} />
                        </div>
                      </div>

                      <div className="mt-4 flex items-center justify-between border-t border-gray-100 pt-3 text-xs">
                        <span className="inline-flex items-center gap-2 font-semibold text-gray-600">
                          <StatusDot active={source.active} />
                          {source.active ? t("sources.connected") : t("sources.synchronizing")}
                        </span>
                        <span className="font-bold text-brand-red">
                          {source.alerts} <span className="font-semibold text-gray-400">{tr("sources.alertsShort", "alertes")}</span>
                        </span>
                      </div>
                    </article>
                  ))}
                </div>
              ) : (
                <div className={`${card} mt-4 py-10 text-center`}>
                  <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-gray-100 text-gray-400">
                    <i className="fa-solid fa-database text-xl" aria-hidden="true" />
                  </div>
                  <h3 className="font-bold text-gray-900">{t("sources.noSourceFound")}</h3>
                  <p className="mt-1 text-sm text-gray-500">{t("sources.noSourceDescription")}</p>
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="mt-4 rounded-full px-4 py-2 text-sm font-bold text-brand-red transition hover:bg-brand-light"
                  >
                    {t("sources.resetFilters")}
                  </button>
                </div>
              )}
            </section>

            {/* ---------- Journal de synchronisation ---------- */}
            <section>
              <SectionHeading title={tr("sources.syncLog", "Activité récente")} />
              <div className={`${card} mt-4 overflow-x-auto p-3 sm:p-4`}>
                <table className="w-full min-w-[36rem] border-separate border-spacing-y-1 text-left text-sm">
                  <thead>
                    <tr className="text-[10px] uppercase tracking-wider text-gray-400">
                      <th className="px-3 pb-2 font-bold">{tr("sources.source", "Source")}</th>
                      <th className="px-3 pb-2 font-bold">{tr("sources.event", "Événement")}</th>
                      <th className="px-3 pb-2 font-bold">{tr("sources.when", "Date")}</th>
                      <th className="px-3 pb-2 text-right font-bold">{t("sources.status")}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {syncLog.map((entry) => {
                      const source = sources.find((s) => s.id === entry.sourceId);
                      if (!source) return null;
                      const meta = eventMeta[entry.event];
                      const highlighted = channelFilter === source.id;
                      return (
                        <tr key={entry.id} className={`transition ${highlighted ? "bg-brand-light" : "hover:bg-gray-50"}`}>
                          <td className="rounded-l-2xl px-3 py-2.5">
                            <span className="flex items-center gap-3">
                              <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-xs ${source.shade.bg} ${source.shade.text}`}>
                                <i className={source.icon} aria-hidden="true" />
                              </span>
                              <span className={`font-semibold ${highlighted ? "text-brand-red" : "text-gray-900"}`}>{name(source)}</span>
                            </span>
                          </td>
                          <td className="px-3 py-2.5 text-gray-600">
                            {entry.count > 0 && <span className="font-bold text-gray-900">{entry.count.toLocaleString("fr-FR")} </span>}
                            {meta.label}
                          </td>
                          <td className="whitespace-nowrap px-3 py-2.5 text-xs text-gray-500">
                            {entry.date} <span className="text-gray-300">|</span> {entry.time}
                          </td>
                          <td className="rounded-r-2xl px-3 py-2.5 text-right">
                            <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold ${meta.tone}`}>
                              <i className={`fa-solid ${meta.icon} text-[10px]`} aria-hidden="true" />
                              {entry.event === "error" ? tr("sources.toCheck", "À vérifier") : tr("sources.ok", "OK")}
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

          {/* ================================================================ */}
          {/* Panneau latéral                                                  */}
          {/* ================================================================ */}
          <aside className="space-y-6 xl:sticky xl:top-6 xl:self-start">
            <section className={card}>
              <SectionHeading title={tr("sources.alertSplit", "Alertes par source")} />

              {/* Jauge en arc */}
              <div className="relative mx-auto mt-5 w-full max-w-[260px]">
                <svg viewBox="0 0 200 112" className="w-full overflow-visible" role="img" aria-label={`${totalAlerts} ${t("sources.generatedAlerts")}`}>
                  {arcs.map((arc) => (
                    <path
                      key={arc.source.id}
                      d="M 18 100 A 82 82 0 0 1 182 100"
                      pathLength={100}
                      fill="none"
                      stroke={arc.source.shade.hex}
                      strokeWidth={hoveredSlice === arc.source.id ? 24 : 20}
                      strokeDasharray={`${arc.length} 100`}
                      strokeDashoffset={-arc.start}
                      opacity={hoveredSlice && hoveredSlice !== arc.source.id ? 0.25 : 1}
                      className="cursor-pointer transition-all duration-300"
                      onMouseEnter={() => setHoveredSlice(arc.source.id)}
                      onMouseLeave={() => setHoveredSlice(null)}
                    />
                  ))}
                </svg>
                <div className="pointer-events-none absolute inset-x-0 bottom-0 text-center">
                  <p className="font-display text-4xl font-extrabold tracking-tight text-gray-900">{focused ? focused.alerts : totalAlerts}</p>
                  <p className="text-xs text-gray-500">{focused ? name(focused) : t("sources.generatedAlerts")}</p>
                </div>
              </div>

              <ul className="mt-6 space-y-1">
                {[...sources]
                  .sort((a, b) => b.alerts - a.alerts)
                  .map((source) => (
                    <li key={source.id}>
                      <button
                        type="button"
                        onMouseEnter={() => setHoveredSlice(source.id)}
                        onMouseLeave={() => setHoveredSlice(null)}
                        onClick={() => setChannelFilter(channelFilter === source.id ? "all" : source.id)}
                        className={`flex w-full items-center gap-3 rounded-2xl p-2 text-left transition ${
                          channelFilter === source.id ? "bg-brand-light" : "hover:bg-gray-50"
                        }`}
                      >
                        <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-sm ${source.shade.bg} ${source.shade.text}`}>
                          <i className={source.icon} aria-hidden="true" />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-semibold text-gray-900">{name(source)}</span>
                          <span className="block truncate text-[11px] text-gray-400">{t(`sources.regions.${source.regionKey}`)}</span>
                        </span>
                        <span className="text-sm font-bold tabular-nums text-gray-900">{source.alerts}</span>
                      </button>
                    </li>
                  ))}
              </ul>
            </section>

            {/* Indicateurs */}
            <section className="grid grid-cols-2 gap-3">
              {[
                { label: t("sources.activeConnectors"), value: `${activeCount}/${sources.length}`, hint: `100% ${t("sources.operational")}` },
                { label: t("sources.averageReliability"), value: `${averageReliability.toFixed(1)}%`, hint: "Uptime 99.9%" },
                { label: t("sources.messageVolume"), value: "48 250", hint: t("sources.processedPerMinute") },
                { label: t("sources.generatedAlerts"), value: String(totalAlerts), hint: t("sources.aiReports"), accent: true },
              ].map((kpi) => (
                <div key={kpi.label} className="rounded-2xl bg-white p-4 ring-1 ring-gray-200 transition duration-300 hover:-translate-y-0.5 hover:shadow-md">
                  <p className="text-[10px] font-bold uppercase leading-tight tracking-wider text-gray-400">{kpi.label}</p>
                  <p className={`mt-2 font-display text-2xl font-extrabold tracking-tight ${kpi.accent ? "text-brand-red" : "text-gray-900"}`}>{kpi.value}</p>
                  <p className="mt-0.5 truncate text-[11px] text-gray-500">{kpi.hint}</p>
                </div>
              ))}
            </section>

            {/* Encart « nouvelle source » */}
            <section className="relative overflow-hidden rounded-3xl bg-gradient-to-b from-brand-light to-white p-6 text-center ring-1 ring-brand-red/10">
              <div className="relative mx-auto h-28 w-40" aria-hidden="true">
                <span className="absolute left-1/2 top-1/2 flex h-20 w-20 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-3xl bg-gradient-to-br from-brand-red to-red-900 text-3xl text-white shadow-xl shadow-brand-red/30">
                  <i className="fa-solid fa-satellite-dish" />
                </span>
                {["fa-brands fa-tiktok left-0 top-2", "fa-brands fa-youtube right-0 top-0", "fa-solid fa-globe left-3 bottom-0", "fa-solid fa-podcast right-2 bottom-1"].map((cls, i) => (
                  <span
                    key={cls}
                    className={`absolute flex h-9 w-9 items-center justify-center rounded-xl bg-white text-sm text-gray-700 shadow-md motion-safe:animate-bounce ${cls.split(" ").slice(2).join(" ")}`}
                    style={{ animationDuration: `${2.6 + i * 0.4}s`, animationDelay: `${i * 0.3}s` }}
                  >
                    <i className={cls.split(" ").slice(0, 2).join(" ")} />
                  </span>
                ))}
              </div>
              <h2 className="mt-4 font-display text-lg font-bold tracking-tight text-gray-900">{tr("sources.connectTitle", "Élargir la veille")}</h2>
              <p className="mt-1 text-sm text-gray-500">
                {tr("sources.connectText", "Ajoutez une page, un groupe, un flux RSS ou une radio pour couvrir de nouveaux territoires.")}
              </p>
              <button
                type="button"
                onClick={() => navigate("/sources/nouvelle")}
                className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full bg-brand-red px-5 py-3 text-sm font-bold text-white shadow-md shadow-brand-red/25 transition duration-300 hover:-translate-y-0.5 hover:shadow-lg"
              >
                <i className="fa-solid fa-link" aria-hidden="true" />
                {t("sources.newSource")}
              </button>
            </section>
          </aside>
        </div>
      </div>
    </AppShell>
  );
}

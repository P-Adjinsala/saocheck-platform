import { useEffect, useMemo, useState, type FormEvent, type ReactNode } from "react";
import useRowsHeight, { rowsHeightStyle, scrollListClass } from "../../hooks/useRowsHeight";
import { useNavigate } from "react-router-dom";
import AppShell from "../../components/layout/AppShell";
import { useAuth } from "../../context/AuthContext";
import { useLanguage } from "../../context/LanguageContext";
import { INTL_LOCALES } from "../../i18n/localized";
import { isApiError } from "../../services/api";
import { sourcesApi, useSources, useSourcesOverview, type SourceItem } from "../../services/team";
import { platformMeta } from "./monitoring/platforms";
import { useRelativeTime } from "./useRelativeTime";

/* ================================================================== */
/* Source affichée (réponse de l'API mise en forme)                    */
/* ================================================================== */

interface Source {
  id: string;
  name: string;
  platform: string;
  type: string;
  category: string;
  region: string;
  /** Dernière collecte (ou état de la connexion). */
  activity: string;
  alerts: number;
  contents: number;
  /** Fiabilité estimée, en %. */
  reliability: number;
  active: boolean;
  hasError: boolean;
  waiting: boolean;
  /** Flux RSS associé à une page de réseau social (collecte intégrée). */
  feedUrl: string | null;
  /** Lue par la collecte intégrée : flux RSS de presse, ou page sociale avec un flux associé. */
  readable: boolean;
  icon: string;
  /** Couleurs d'origine de la plateforme : teinte unie (jauge) et style des pastilles. */
  brand: { hex: string; style: { background: string; color: string } };
  raw: SourceItem;
}

/* ================================================================== */
/* Éléments réutilisables                                              */
/* ================================================================== */

const card = "rounded-xl bg-white p-6 ring-1 ring-gray-200";

function SectionHeading({ title, action }: { title: string; action?: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <h2 className="font-display text-lg font-bold tracking-tight text-gray-900">{title}</h2>
      {action}
    </div>
  );
}

/** Pastille d'état : verte (collecte en cours), grise (pas encore de contenu reçu), orange (en pause ou en erreur). */
function StatusDot({ active, waiting = false }: { active: boolean; waiting?: boolean }) {
  const live = active && !waiting;
  return (
    <span className="relative flex h-2 w-2">
      {live && <span className="absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-60 motion-safe:animate-ping" />}
      <span className={`relative inline-flex h-2 w-2 rounded-full ${live ? "bg-green-500" : active ? "bg-gray-400" : "bg-amber-500"}`} />
    </span>
  );
}

/** Sources visibles d'emblée dans « Canaux surveillés » (2 rangées) et dans « Alertes par source ». */
const VISIBLE_SOURCES = 4;
const VISIBLE_ALERT_ROWS = 5;

/* ================================================================== */
/* Page                                                                */
/* ================================================================== */

export default function SourcesPage() {
  const navigate = useNavigate();
  const { t, language } = useLanguage();

  // Traduction avec repli : les nouvelles clés s'affichent en français
  // tant qu'elles ne sont pas ajoutées aux fichiers de langue.
  const tr = (key: string, fallback: string) => {
    const value = t(key);
    return !value || value === key ? fallback : value;
  };

  const { hasRole } = useAuth();
  const canManage = hasRole("administrator");
  const relativeTime = useRelativeTime();
  const sourcesQuery = useSources();
  const overviewQuery = useSourcesOverview();

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [channelFilter, setChannelFilter] = useState("all");
  const [notice, setNotice] = useState<string | null>(null);
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  // Dialogue « flux RSS de la page » (pages de réseaux sociaux).
  const [feedFor, setFeedFor] = useState<Source | null>(null);
  const [feedValue, setFeedValue] = useState("");
  const [feedBusy, setFeedBusy] = useState(false);
  const [feedError, setFeedError] = useState("");
  const [hoveredSlice, setHoveredSlice] = useState<string | null>(null);

  const otherLabel = tr("monitoring.otherPlatform", "Autre");
  const sources: Source[] = useMemo(
    () =>
      (sourcesQuery.data?.items ?? []).map((item) => {
        const meta = platformMeta(item.platform, otherLabel);
        const activity = !item.active
          ? tr("sources.paused", "En pause")
          : item.last_status === "error"
            ? tr("sources.connectionError", "Erreur de connexion")
            : item.last_checked_at
              ? `${tr("sources.lastCollect", "Collecte")} ${relativeTime(item.last_checked_at)}`
              : tr("sources.waitingFirstCollect", "En attente de la première collecte");
        return {
          id: item.id,
          name: item.name,
          platform: (item.platform ?? "other").toLowerCase(),
          type: meta.label.toUpperCase(),
          category: item.category ?? "—",
          region: item.region ?? "—",
          activity,
          alerts: item.alerts_30d,
          contents: item.contents_24h,
          reliability: Math.round(item.reliability_score * 1000) / 10,
          active: item.active,
          hasError: item.last_status === "error",
          // Aucun contenu reçu ni lecture faite : la source n'est pas encore alimentée.
          waiting: item.active && item.last_status === "never" && !item.last_checked_at,
          feedUrl: item.feed_url,
          readable: item.platform === "rss" || item.type === "rss" || Boolean(item.feed_url),
          icon: meta.brand.icon,
          // Couleurs et pictogramme d'origine de la plateforme (Facebook bleu, X noir, Telegram, RSS orange…).
          brand: { hex: meta.brand.solid, style: { background: meta.brand.background, color: meta.brand.color } },
          raw: item,
        };
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [sourcesQuery.data, relativeTime, otherLabel],
  );

  const name = (source: Source) => source.name;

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

  // Filtres de plateforme : uniquement celles qui ont au moins une source.
  const filters = [
    { id: "all", label: t("sources.filters.allSources") },
    ...[...new Set(sources.map((source) => source.platform))].map((platform) => ({
      id: platform,
      label: platformMeta(platform, otherLabel).label,
    })),
  ];

  const filteredSources = useMemo(() => {
    const q = search.trim().toLowerCase();
    return sources.filter((source) => {
      const searchable = [source.name, source.type, source.category, source.region, source.raw.identifier ?? "", source.raw.url]
        .join(" ")
        .toLowerCase();
      const matchesSearch = !q || searchable.includes(q);
      const matchesStatus =
        statusFilter === "all" || (statusFilter === "connected" && source.active) || (statusFilter === "inactive" && !source.active);
      const matchesChannel = channelFilter === "all" || source.platform === channelFilter || source.id === channelFilter;
      return matchesSearch && matchesStatus && matchesChannel;
    });
  }, [sources, search, statusFilter, channelFilter]);

  // Listes longues : les premières sources sont visibles, les autres défilent.
  const sourceGrid = useRowsHeight<HTMLDivElement>(VISIBLE_SOURCES, filteredSources);
  const alertList = useRowsHeight<HTMLUListElement>(VISIBLE_ALERT_ROWS, sources);

  const overview = overviewQuery.data;
  const activeCount = overview?.active ?? sources.filter((s) => s.active).length;
  const totalAlerts = sources.reduce((total, s) => total + s.alerts, 0);
  const averageReliability = overview?.average_reliability != null ? overview.average_reliability * 100 : 0;
  const hasFilters = search !== "" || statusFilter !== "all" || channelFilter !== "all";

  const quickAccess = [...sources].sort((a, b) => b.alerts - a.alerts).slice(0, 3);

  function refresh() {
    sourcesQuery.reload();
    overviewQuery.reload();
  }

  const describe = (error: unknown) =>
    isApiError(error, 403)
      ? tr("sources.notice.forbidden", "Seuls les administrateurs gèrent les sources.")
      : tr("sources.notice.failed", "L'opération a échoué. Réessayez.");

  async function toggleSource(id: string) {
    const source = sources.find((item) => item.id === id);
    if (!source) return;
    const nextActive = !source.active;
    try {
      await sourcesApi.setActive(id, nextActive);
      refresh();
      setNotice(nextActive ? `${name(source)} ${t("sources.notice.activated")}` : `${name(source)} ${t("sources.notice.disconnected")}`);
    } catch (error) {
      setNotice(describe(error));
    }
  }

  async function testSource(source: Source) {
    setNotice(`${t("sources.notice.testStarted")} « ${name(source)} »…`);
    try {
      const result = await sourcesApi.test(source.id);
      refresh();
      setNotice(`« ${name(source)} » : ${result.message}`);
    } catch (error) {
      setNotice(describe(error));
    }
  }

  async function collectSource(source: Source) {
    setNotice(`${tr("sources.notice.collectStarted", "Lecture du flux")} « ${name(source)} »…`);
    try {
      const result = await sourcesApi.collect(source.id);
      refresh();
      setNotice(
        result.ok
          ? tr("sources.notice.collected", "« {name} » : {created} nouvel(s) article(s), {signals} signal(aux) pour la veille.")
              .replace("{name}", name(source))
              .replace("{created}", String(result.created))
              .replace("{signals}", String(result.signals))
          : `« ${name(source)} » : ${result.error ?? ""}`,
      );
    } catch (error) {
      setNotice(describe(error));
    }
  }

  function openFeedDialog(source: Source) {
    setFeedFor(source);
    setFeedValue(source.feedUrl ?? "");
    setFeedError("");
  }

  async function saveFeed(event: FormEvent<HTMLFormElement>, remove = false) {
    event.preventDefault();
    if (!feedFor) return;
    const value = remove ? "" : feedValue.trim();
    if (value && !/^https?:\/\/\S+$/i.test(value)) {
      setFeedError(tr("sources.feed.invalid", "Collez une adresse complète, commençant par https://"));
      return;
    }
    setFeedBusy(true);
    setFeedError("");
    try {
      await sourcesApi.setFeed(feedFor.id, value || null);
      const source = { ...feedFor, feedUrl: value || null, readable: Boolean(value) };
      setFeedFor(null);
      refresh();
      if (value) await collectSource(source);
      else setNotice(tr("sources.feed.removed", "« {name} » : flux RSS retiré.").replace("{name}", name(source)));
    } catch (error) {
      setFeedError(isApiError(error, 422) ? tr("sources.feed.invalid", "Collez une adresse complète, commençant par https://") : describe(error));
    } finally {
      setFeedBusy(false);
    }
  }

  async function deleteSource(source: Source) {
    try {
      await sourcesApi.remove(source.id, true);
      if (channelFilter === source.id) setChannelFilter("all");
      refresh();
      setNotice(`${t("sources.notice.source")} « ${name(source)} » ${t("sources.notice.deleted")}`);
    } catch (error) {
      if (isApiError(error, 409)) {
        // Des contenus ont déjà été collectés : la source est désactivée pour garder l'historique.
        await sourcesApi.remove(source.id).catch(() => undefined);
        refresh();
        setNotice(tr("sources.notice.deactivatedInstead", "« {name} » a déjà collecté des contenus : elle est désactivée pour garder l'historique.").replace("{name}", name(source)));
        return;
      }
      setNotice(describe(error));
    }
  }

  function resetFilters() {
    setSearch("");
    setStatusFilter("all");
    setChannelFilter("all");
  }

  const dateTime = useMemo(() => {
    const date = new Intl.DateTimeFormat(INTL_LOCALES[language], { day: "numeric", month: "short", year: "numeric" });
    const time = new Intl.DateTimeFormat(INTL_LOCALES[language], { hour: "2-digit", minute: "2-digit" });
    return (iso: string) => ({ date: date.format(new Date(iso)), time: time.format(new Date(iso)) });
  }, [language]);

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
    test: { label: tr("sources.eventTest", "test de connexion"), tone: "bg-gray-100 text-gray-700", icon: "fa-plug" },
  } as const;

  return (
    <AppShell>
      <div className="min-h-full bg-gray-100">
        <div className="grid grid-cols-1 gap-6 px-3 py-4 md:px-4 md:py-5 lg:px-5 lg:py-6 lg:grid-cols-[minmax(0,1fr)_21.25rem]">
          {/* ================================================================ */}
          {/* Colonne principale                                               */}
          {/* ================================================================ */}
          <div className="min-w-0 space-y-7">
            {/* En-tête */}
            <header className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
              <div>
                <h1 className="flex items-center gap-3 font-display text-3xl font-extrabold tracking-tight text-gray-900 md:text-4xl max-sm:sr-only">
                  {t("sources.title")}
                </h1>
                <p className="mt-1.5 max-w-2xl text-sm text-gray-500">{t("sources.subtitle")}</p>
              </div>
              {canManage && (
                <button
                  type="button"
                  onClick={() => navigate("/sources/nouvelle")}
                  className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-brand-red px-5 py-2.5 text-sm font-bold text-white shadow-md shadow-brand-red/25 transition duration-300 hover:-translate-y-0.5 hover:shadow-lg"
                >
                  <i className="fa-solid fa-plus" aria-hidden="true" />
                  {t("sources.newSource")}
                </button>
              )}
            </header>

            {/* Recherche */}
            <div className="flex items-center gap-3 rounded-lg bg-white p-2 pr-4 shadow-sm ring-1 ring-gray-200 focus-within:ring-2 focus-within:ring-brand-red/30">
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
              <div
                role="status"
                className="flex items-center justify-between gap-4 rounded-lg bg-white px-5 py-3.5 text-sm text-gray-800 shadow-sm ring-1 ring-gray-200"
              >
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
                      className={`group relative overflow-hidden rounded-xl p-5 text-left transition duration-300 hover:-translate-y-1 hover:shadow-xl ${
                        featured
                          ? "bg-gradient-to-br from-gray-900 via-gray-800 to-gray-700 text-white shadow-lg shadow-gray-900/20"
                          : "bg-white ring-1 ring-gray-200"
                      } ${channelFilter === source.id && !featured ? "ring-2 ring-brand-red" : ""}`}
                    >
                      {featured && <span className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-white/10" />}
                      <div className="relative flex items-start justify-between">
                        <span
                          className={`flex h-11 w-11 items-center justify-center rounded-lg text-lg ${
                            featured ? "ring-2 ring-white/40" : ""
                          }`}
                          style={source.brand.style}
                        >
                          <i className={source.icon} aria-hidden="true" />
                        </span>
                        <span
                          className={`rounded-full px-2.5 py-1 text-[0.6875rem] font-bold ${
                            featured ? "bg-white text-brand-red" : "bg-brand-light text-brand-red"
                          }`}
                        >
                          {source.alerts} {tr("sources.alertsShort", "alertes")}
                        </span>
                      </div>
                      <p className={`relative mt-4 font-display text-lg font-bold ${featured ? "text-white" : "text-gray-900"}`}>
                        {name(source)}
                      </p>
                      <p className={`relative mt-0.5 flex items-center gap-2 text-xs ${featured ? "text-white/75" : "text-gray-500"}`}>
                        <StatusDot active={source.active && !source.hasError} waiting={source.waiting} />
                        {source.activity}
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
                  <div
                    role="radiogroup"
                    aria-label={t("sources.status")}
                    className="inline-flex rounded-full bg-white p-1 ring-1 ring-gray-200"
                  >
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
                        className={`rounded-full px-3 py-1.5 text-[0.6875rem] font-bold transition duration-300 ${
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
                        active
                          ? "bg-brand-red text-white shadow-sm shadow-brand-red/25"
                          : "bg-white text-gray-600 ring-1 ring-gray-200 hover:text-brand-red hover:ring-brand-red/40"
                      }`}
                    >
                      {filter.label}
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
                <div
                  ref={sourceGrid.ref}
                  style={rowsHeightStyle(sourceGrid.maxHeight)}
                  tabIndex={sourceGrid.maxHeight ? 0 : undefined}
                  aria-label={tr("sources.channels", "Canaux surveillés")}
                  className={`-mx-1 mt-3 grid grid-cols-1 gap-4 px-1 pb-1 pt-1 outline-none sm:grid-cols-2 min-[1152px]:grid-cols-3 focus-visible:ring-2 focus-visible:ring-brand-red/20 ${scrollListClass}`}
                >
                  {filteredSources.map((source) => (
                    <article
                      key={source.id}
                      className={`group relative flex flex-col rounded-xl bg-white p-5 ring-1 ring-gray-200 transition duration-300 hover:-translate-y-1 hover:shadow-xl ${
                        source.active ? "" : "opacity-80"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <span
                          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg text-lg shadow-sm transition duration-300 group-hover:scale-105"
                          style={source.brand.style}
                        >
                          <i className={source.icon} aria-hidden="true" />
                        </span>

                        {/* Menu d'actions */}
                        {canManage && (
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
                                className="absolute right-0 top-full z-20 mt-2 w-52 rounded-lg bg-white p-1.5 shadow-xl ring-1 ring-gray-200"
                              >
                                {[
                                  // Collecte intégrée : flux RSS de presse, ou page sociale reprise par un flux RSS.
                                  ...(source.readable
                                    ? [
                                        {
                                          icon: "fa-cloud-arrow-down",
                                          label: tr("sources.collectNow", "Collecter maintenant"),
                                          action: () => void collectSource(source),
                                          tone: "text-gray-700 hover:bg-gray-50",
                                        },
                                      ]
                                    : []),
                                  ...(source.platform !== "rss" && source.type !== "rss"
                                    ? [
                                        {
                                          icon: "fa-rss",
                                          label: source.feedUrl
                                            ? tr("sources.feed.edit", "Modifier le flux RSS")
                                            : tr("sources.feed.add", "Associer un flux RSS"),
                                          action: () => openFeedDialog(source),
                                          tone: "text-gray-700 hover:bg-gray-50",
                                        },
                                      ]
                                    : []),
                                  {
                                    icon: "fa-rotate",
                                    label: t("sources.testStream"),
                                    action: () => void testSource(source),
                                    tone: "text-gray-700 hover:bg-gray-50",
                                  },
                                  {
                                    icon: source.active ? "fa-plug-circle-xmark" : "fa-plug-circle-check",
                                    label: source.active ? t("sources.disconnect") : t("sources.activate"),
                                    action: () => void toggleSource(source.id),
                                    tone: "text-gray-700 hover:bg-gray-50",
                                  },
                                  {
                                    icon: "fa-trash-can",
                                    label: t("sources.delete"),
                                    action: () => void deleteSource(source),
                                    tone: "text-brand-red hover:bg-brand-light",
                                  },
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
                        )}
                      </div>

                      <h3 className="mt-4 font-display text-base font-bold leading-tight text-gray-900">{name(source)}</h3>
                      <p className="mt-0.5 text-[0.625rem] font-bold uppercase tracking-wider text-gray-400">{source.type}</p>

                      <div className="mt-3 flex flex-wrap gap-1.5">
                        <span className="rounded-md bg-gray-100 px-2 py-0.5 text-[0.6875rem] font-semibold text-gray-600">
                          {source.category}
                        </span>
                        <span className="rounded-md bg-brand-light px-2 py-0.5 text-[0.6875rem] font-semibold text-brand-red">
                          <i className="fa-solid fa-location-dot mr-1" aria-hidden="true" />
                          {source.region}
                        </span>
                        {source.feedUrl && (
                          <span className="rounded-md bg-gray-900 px-2 py-0.5 text-[0.6875rem] font-semibold text-white" title={source.feedUrl}>
                            <i className="fa-solid fa-rss mr-1" aria-hidden="true" />
                            {tr("sources.feed.badge", "Flux RSS")}
                          </span>
                        )}
                      </div>

                      <div className="mt-4">
                        <div className="mb-1 flex items-center justify-between text-[0.6875rem]">
                          <span className="text-gray-500">{t("sources.reliabilityScore")}</span>
                          <span className="font-bold text-gray-900">{source.reliability.toFixed(1)}%</span>
                        </div>
                        <div className="h-1.5 overflow-hidden rounded-full bg-gray-100">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-red-400 to-brand-red"
                            style={{ width: `${source.reliability}%` }}
                          />
                        </div>
                      </div>

                      <div className="mt-4 flex items-center justify-between border-t border-gray-100 pt-3 text-xs">
                        <span className="inline-flex items-center gap-2 font-semibold text-gray-600">
                          <StatusDot active={source.active && !source.hasError} waiting={source.waiting} />
                          {!source.active
                            ? tr("sources.paused", "En pause")
                            : source.hasError
                              ? tr("sources.toCheck", "À vérifier")
                              : source.waiting
                                ? tr("sources.waitingCollect", "En attente de collecte")
                                : t("sources.connected")}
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
              {filteredSources.length > VISIBLE_SOURCES && (
                <p className="mt-3 text-xs text-gray-400">
                  <i className="fa-solid fa-arrows-up-down mr-1.5" aria-hidden="true" />
                  {tr("sources.scrollHint", "{count} sources : faites défiler la liste pour voir les autres.").replace(
                    "{count}",
                    String(filteredSources.length),
                  )}
                </p>
              )}
            </section>

            {/* ---------- Journal de synchronisation ---------- */}
            <section>
              <SectionHeading title={tr("sources.syncLog", "Activité récente")} />
              <div className={`${card} mt-4 overflow-x-auto p-3 sm:p-4`}>
                <table className="w-full min-w-[36rem] border-separate border-spacing-y-1 text-left text-sm">
                  <thead>
                    <tr className="text-[0.625rem] uppercase tracking-wider text-gray-400">
                      <th className="px-3 pb-2 font-bold">{tr("sources.source", "Source")}</th>
                      <th className="px-3 pb-2 font-bold">{tr("sources.event", "Événement")}</th>
                      <th className="px-3 pb-2 font-bold">{tr("sources.when", "Date")}</th>
                      <th className="px-3 pb-2 text-right font-bold">{t("sources.status")}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(overview?.events ?? []).map((entry) => {
                      const source = sources.find((s) => s.id === entry.source_id);
                      if (!source) return null;
                      const meta = eventMeta[entry.kind];
                      const highlighted = channelFilter === source.id;
                      const when = dateTime(entry.created_at);
                      return (
                        <tr key={entry.id} className={`transition ${highlighted ? "bg-brand-light" : "hover:bg-gray-50"}`}>
                          <td className="rounded-l-lg px-3 py-2.5">
                            <span className="flex items-center gap-3">
                              <span
                                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-xs"
                                style={source.brand.style}
                              >
                                <i className={source.icon} aria-hidden="true" />
                              </span>
                              <span className={`font-semibold ${highlighted ? "text-brand-red" : "text-gray-900"}`}>{name(source)}</span>
                            </span>
                          </td>
                          <td className="px-3 py-2.5 text-gray-600">
                            {entry.count > 0 && (
                              <span className="font-bold text-gray-900">{entry.count.toLocaleString(INTL_LOCALES[language])} </span>
                            )}
                            {meta.label}
                            {entry.message && <span className="block truncate text-[0.6875rem] text-gray-400">{entry.message}</span>}
                          </td>
                          <td className="whitespace-nowrap px-3 py-2.5 text-xs text-gray-500">
                            {when.date} <span className="text-gray-300">|</span> {when.time}
                          </td>
                          <td className="rounded-r-lg px-3 py-2.5 text-right">
                            <span
                              className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[0.6875rem] font-bold ${meta.tone}`}
                            >
                              <i className={`fa-solid ${meta.icon} text-[0.625rem]`} aria-hidden="true" />
                              {entry.kind === "error" ? tr("sources.toCheck", "À vérifier") : tr("sources.ok", "OK")}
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
          <aside className="space-y-6 lg:sticky lg:top-6 lg:self-start">
            <section className={card}>
              <SectionHeading title={tr("sources.alertSplit", "Alertes par source")} />

              {/* Jauge en arc */}
              <div className="relative mx-auto mt-5 w-full max-w-[16.25rem]">
                <svg
                  viewBox="0 0 200 112"
                  className="w-full overflow-visible"
                  role="img"
                  aria-label={`${totalAlerts} ${t("sources.generatedAlerts")}`}
                >
                  {arcs.map((arc) => (
                    <path
                      key={arc.source.id}
                      d="M 18 100 A 82 82 0 0 1 182 100"
                      pathLength={100}
                      fill="none"
                      stroke={arc.source.brand.hex}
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
                  <p className="font-display text-4xl font-extrabold tracking-tight text-gray-900">
                    {focused ? focused.alerts : totalAlerts}
                  </p>
                  <p className="text-xs text-gray-500">{focused ? name(focused) : t("sources.generatedAlerts")}</p>
                </div>
              </div>

              <ul
                ref={alertList.ref}
                style={rowsHeightStyle(alertList.maxHeight)}
                tabIndex={alertList.maxHeight ? 0 : undefined}
                aria-label={tr("sources.alertSplit", "Alertes par source")}
                className={`-mx-1 mt-6 space-y-1 px-1 outline-none focus-visible:ring-2 focus-visible:ring-brand-red/20 ${scrollListClass}`}
              >
                {[...sources]
                  .sort((a, b) => b.alerts - a.alerts)
                  .map((source) => (
                    <li key={source.id}>
                      <button
                        type="button"
                        onMouseEnter={() => setHoveredSlice(source.id)}
                        onMouseLeave={() => setHoveredSlice(null)}
                        onClick={() => setChannelFilter(channelFilter === source.id ? "all" : source.id)}
                        className={`flex w-full items-center gap-3 rounded-lg p-2 text-left transition ${
                          channelFilter === source.id ? "bg-brand-light" : "hover:bg-gray-50"
                        }`}
                      >
                        <span
                          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-sm"
                          style={source.brand.style}
                        >
                          <i className={source.icon} aria-hidden="true" />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-semibold text-gray-900">{name(source)}</span>
                          <span className="block truncate text-[0.6875rem] text-gray-400">{source.region}</span>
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
                {
                  label: t("sources.activeConnectors"),
                  value: `${activeCount}/${overview?.total ?? sources.length}`,
                  hint: `${sources.filter((s) => s.hasError).length} ${tr("sources.inError", "en erreur")}`,
                },
                {
                  label: t("sources.averageReliability"),
                  value: overview ? `${averageReliability.toFixed(1)} %` : "—",
                  hint: tr("sources.reliabilityHint", "estimée par l'équipe"),
                },
                {
                  label: t("sources.messageVolume"),
                  value: (overview?.contents_24h ?? 0).toLocaleString(INTL_LOCALES[language]),
                  hint: tr("sources.collected24h", "contenus collectés en 24 h"),
                },
                {
                  label: t("sources.generatedAlerts"),
                  value: String(overview?.alerts_30d ?? totalAlerts),
                  hint: tr("sources.last30days", "sur 30 jours"),
                  accent: true,
                },
              ].map((kpi) => (
                <div
                  key={kpi.label}
                  className="rounded-lg bg-white p-4 ring-1 ring-gray-200 transition duration-300 hover:-translate-y-0.5 hover:shadow-md"
                >
                  <p className="text-[0.625rem] font-bold uppercase leading-tight tracking-wider text-gray-400">{kpi.label}</p>
                  <p
                    className={`mt-2 font-display text-2xl font-extrabold tracking-tight ${kpi.accent ? "text-brand-red" : "text-gray-900"}`}
                  >
                    {kpi.value}
                  </p>
                  <p className="mt-0.5 truncate text-[0.6875rem] text-gray-500">{kpi.hint}</p>
                </div>
              ))}
            </section>

            {/* Encart « nouvelle source » */}
            <section className="relative overflow-hidden rounded-xl bg-gradient-to-b from-brand-light to-white p-6 text-center ring-1 ring-brand-red/10">
              <div className="relative mx-auto h-28 w-40" aria-hidden="true">
                <span className="absolute left-1/2 top-1/2 flex h-20 w-20 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-xl bg-gradient-to-br from-brand-red to-red-900 text-3xl text-white shadow-xl shadow-brand-red/30">
                  <i className="fa-solid fa-satellite-dish" />
                </span>
                {[
                  "fa-brands fa-tiktok left-0 top-2",
                  "fa-brands fa-youtube right-0 top-0",
                  "fa-solid fa-globe left-3 bottom-0",
                  "fa-solid fa-podcast right-2 bottom-1",
                ].map((cls, i) => (
                  <span
                    key={cls}
                    className={`absolute flex h-9 w-9 items-center justify-center rounded-xl bg-white text-sm text-gray-700 shadow-md motion-safe:animate-bounce ${cls.split(" ").slice(2).join(" ")}`}
                    style={{ animationDuration: `${2.6 + i * 0.4}s`, animationDelay: `${i * 0.3}s` }}
                  >
                    <i className={cls.split(" ").slice(0, 2).join(" ")} />
                  </span>
                ))}
              </div>
              <h2 className="mt-4 font-display text-lg font-bold tracking-tight text-gray-900">
                {tr("sources.connectTitle", "Élargir la veille")}
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                {tr("sources.connectText", "Ajoutez une page, un groupe, un flux RSS ou une radio pour couvrir de nouveaux territoires.")}
              </p>
              {canManage && (
                <button
                  type="button"
                  onClick={() => navigate("/sources/nouvelle")}
                  className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full bg-brand-red px-5 py-3 text-sm font-bold text-white shadow-md shadow-brand-red/25 transition duration-300 hover:-translate-y-0.5 hover:shadow-lg"
                >
                  <i className="fa-solid fa-link" aria-hidden="true" />
                  {t("sources.newSource")}
                </button>
              )}
            </section>
          </aside>
        </div>
      </div>

      {/* ============================ Flux RSS d'une page ============================ */}
      {feedFor && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-gray-900/40 p-4 backdrop-blur-[2px]"
          onClick={() => !feedBusy && setFeedFor(null)}
        >
          <form
            role="dialog"
            aria-modal="true"
            aria-labelledby="feed-title"
            onClick={(e) => e.stopPropagation()}
            onSubmit={(e) => void saveFeed(e)}
            className="w-full max-w-lg rounded-xl bg-white p-6 shadow-2xl"
          >
            <div className="flex items-start gap-4">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-brand-light text-lg text-brand-red">
                <i className="fa-solid fa-rss" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <h2 id="feed-title" className="font-display text-lg font-bold text-gray-900">
                  {tr("sources.feed.title", "Flux RSS de la page")}
                </h2>
                <p className="mt-0.5 truncate text-sm text-gray-500">« {name(feedFor)} »</p>
              </div>
            </div>
            <p className="mt-4 text-sm leading-6 text-gray-600">
              {tr(
                "sources.feed.help",
                "Facebook ne propose pas de flux RSS. Créez-en un pour cette page avec un service de conversion (RSS.app, FetchRSS…), puis collez ici l'adresse du flux : la veille le lira comme celui d'un site de presse.",
              )}
            </p>
            <a
              href={feedFor.raw.url}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-brand-red hover:underline"
            >
              <i className="fa-solid fa-arrow-up-right-from-square" aria-hidden="true" />
              {tr("sources.feed.openPage", "Ouvrir la page")}
            </a>
            <label className="mt-4 block">
              <span className="text-sm font-semibold text-gray-700">{tr("sources.feed.label", "Adresse du flux RSS")}</span>
              <input
                type="url"
                inputMode="url"
                autoFocus
                value={feedValue}
                onChange={(e) => setFeedValue(e.target.value)}
                placeholder="https://rss.app/feeds/…"
                aria-invalid={feedError ? true : undefined}
                aria-describedby={feedError ? "feed-error" : undefined}
                className="mt-2 w-full rounded-full border border-transparent bg-gray-100 px-4 py-2.5 text-sm outline-none transition focus:bg-white focus:ring-2 focus:ring-brand-red/20"
              />
            </label>
            {feedError && (
              <p id="feed-error" role="alert" className="mt-2 text-xs font-semibold text-brand-red">
                {feedError}
              </p>
            )}
            <p className="mt-2 text-xs text-gray-400">
              {tr("sources.feed.after", "Après l'enregistrement, le flux est lu tout de suite, puis à chaque collecte de la veille.")}
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-end gap-2">
              {feedFor.feedUrl && (
                <button
                  type="button"
                  disabled={feedBusy}
                  onClick={(e) => void saveFeed(e as unknown as FormEvent<HTMLFormElement>, true)}
                  className="mr-auto rounded-full px-4 py-2.5 text-sm font-bold text-brand-red transition hover:bg-brand-light disabled:opacity-60"
                >
                  {tr("sources.feed.remove", "Retirer le flux")}
                </button>
              )}
              <button
                type="button"
                disabled={feedBusy}
                onClick={() => setFeedFor(null)}
                className="rounded-full px-4 py-2.5 text-sm font-bold text-gray-700 ring-1 ring-gray-300 transition hover:bg-gray-50 disabled:opacity-60"
              >
                {t("common.cancel")}
              </button>
              <button
                type="submit"
                disabled={feedBusy || !feedValue.trim()}
                className="rounded-full bg-brand-red px-5 py-2.5 text-sm font-bold text-white shadow-md shadow-brand-red/25 transition hover:-translate-y-0.5 disabled:opacity-60"
              >
                {feedBusy ? tr("sources.feed.saving", "Enregistrement…") : tr("sources.feed.save", "Enregistrer et lire")}
              </button>
            </div>
          </form>
        </div>
      )}
    </AppShell>
  );
}

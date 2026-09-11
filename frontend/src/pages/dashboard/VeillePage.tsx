import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import AppShell from "../../components/layout/AppShell";
import { useLanguage } from "../../context/LanguageContext";

type FeedSource =
  | "facebook"
  | "twitter"
  | "whatsapp"
  | "telegram"
  | "rss";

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
  {
    id: 1,
    source: "facebook",
    timeKey: "twoMinutes",
    risk: "high",
    titleKey: "fuelShortage",
    categoryKey: "security",
    shares: "450+",
    views: "12k",
    confidence: 96,
  },
  {
    id: 2,
    source: "twitter",
    timeKey: "fiveMinutes",
    risk: "medium",
    titleKey: "localElections",
    categoryKey: "politics",
    shares: "1.2k",
    views: "45k",
    confidence: 91,
  },
  {
    id: 3,
    source: "whatsapp",
    timeKey: "twelveMinutes",
    risk: "critical",
    titleKey: "coordinatedDisinformation",
    categoryKey: "politics",
    shares: "850+",
    views: "28k",
    confidence: 98,
  },
  {
    id: 4,
    source: "telegram",
    timeKey: "thirtyFourMinutes",
    risk: "medium",
    titleKey: "audioDeepfake",
    categoryKey: "media",
    shares: "320+",
    views: "9.4k",
    confidence: 89,
  },
  {
    id: 5,
    source: "rss",
    timeKey: "oneHour",
    risk: "low",
    titleKey: "schoolRegistration",
    categoryKey: "education",
    shares: "180+",
    views: "5.8k",
    confidence: 79,
  },
];

const keywords = [
  {
    id: "electoralFraud",
    labelKey: "electoralFraud",
    hits: "2.4k",
    status: "high",
  },
  {
    id: "capitalProtest",
    labelKey: "capitalProtest",
    hits: "850",
    status: "medium",
  },
  {
    id: "fuelShortage",
    labelKey: "fuelShortage",
    hits: "420",
    status: "low",
  },
  {
    id: "vaccineEffects",
    labelKey: "vaccineEffects",
    hits: "115",
    status: "low",
  },
];

const trendBars = [
  { label: "00:00", value: 42, priority: false },
  { label: "04:00", value: 55, priority: false },
  { label: "08:00", value: 68, priority: false },
  { label: "12:00", value: 88, priority: true },
  { label: "16:00", value: 62, priority: false },
  { label: "20:00", value: 94, priority: true },
  { label: "", value: 70, priority: false },
  { label: "now", value: 82, priority: false },
];

const sourceOptions: {
  value: FeedSource | "all";
  labelKey: string;
}[] = [
  { value: "all", labelKey: "allPlatforms" },
  { value: "facebook", labelKey: "facebook" },
  { value: "twitter", labelKey: "twitter" },
  { value: "whatsapp", labelKey: "whatsapp" },
  { value: "telegram", labelKey: "telegram" },
  { value: "rss", labelKey: "newsRss" },
];

const riskOptions: {
  value: RiskLevel | "all";
  labelKey: string;
}[] = [
  { value: "all", labelKey: "allRisks" },
  { value: "critical", labelKey: "critical" },
  { value: "high", labelKey: "high" },
  { value: "medium", labelKey: "medium" },
  { value: "low", labelKey: "low" },
];

export default function VeillePage() {
  const [params] = useSearchParams();
  const { t } = useLanguage();

  const [query, setQuery] = useState(
    params.get("q") ?? "",
  );

  const [riskFilter, setRiskFilter] = useState<
    RiskLevel | "all"
  >("all");

  const [channelFilter, setChannelFilter] = useState<
    FeedSource | "all"
  >("all");

  const [notice, setNotice] = useState("");

  const filtered = useMemo(() => {
    const normalizedQuery = query
      .trim()
      .toLowerCase();

    return items.filter((item) => {
      const title = t(
        `monitoring.feedTitles.${item.titleKey}`,
      );

      const source = t(
        `monitoring.sources.${item.source}`,
      );

      const category = t(
        `monitoring.categories.${item.categoryKey}`,
      );

      const matchesRisk =
        riskFilter === "all" ||
        item.risk === riskFilter;

      const matchesChannel =
        channelFilter === "all" ||
        item.source === channelFilter;

      const matchesQuery =
        !normalizedQuery ||
        title.toLowerCase().includes(normalizedQuery) ||
        source.toLowerCase().includes(normalizedQuery) ||
        category.toLowerCase().includes(normalizedQuery);

      return (
        matchesRisk &&
        matchesChannel &&
        matchesQuery
      );
    });
  }, [
    channelFilter,
    query,
    riskFilter,
    t,
  ]);

  function handleAnalyse(item: FeedItem) {
    setNotice(
      `${t("monitoring.analysisStarted")} : ${t(
        `monitoring.feedTitles.${item.titleKey}`,
      )}`,
    );
  }

  function handleExport() {
    setNotice(
      t("monitoring.exportPrepared"),
    );
  }

  function handleReset() {
    setQuery("");
    setRiskFilter("all");
    setChannelFilter("all");
  }

  function toggleRiskFilter() {
    setRiskFilter(
      riskFilter === "all" ? "high" : "all",
    );
  }

  return (
    <AppShell>
      <div className="min-h-full bg-brand-bg p-4 md:p-8">
        <div className="max-w-[1600px] mx-auto space-y-6">
          {/* En-tête de page */}
          <div className="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                {t("monitoring.title")}
              </h1>

              <div className="flex items-center gap-2 mt-2">
                <span className="relative flex h-2.5 w-2.5">
                  <span className="absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-60 animate-ping" />
                  <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-brand-red" />
                </span>

                <p className="text-sm text-gray-500">
                  {t("monitoring.activeMonitoring")} —{" "}
                  {t("monitoring.monitoredSources")}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={toggleRiskFilter}
                className="inline-flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-lg text-sm font-semibold text-gray-700 hover:bg-gray-50 transition-colors"
              >
                <i
                  className="fa-solid fa-sliders text-gray-500"
                  aria-hidden="true"
                />

                {t("monitoring.filtersLabel")}:{" "}
                {t(
                  `monitoring.risks.${
                    riskFilter === "all"
                      ? "all"
                      : riskFilter
                  }`,
                )}
              </button>

              <button
                type="button"
                onClick={handleExport}
                className="inline-flex items-center gap-2 px-4 py-2 bg-brand-red text-white rounded-lg text-sm font-semibold hover:bg-red-700 transition-colors shadow-sm"
              >
                <i
                  className="fa-solid fa-download"
                  aria-hidden="true"
                />

                {t("monitoring.exportData")}
              </button>
            </div>
          </div>

          {/* Notice */}
          {notice && (
            <div className="flex items-center justify-between gap-4 bg-white border border-gray-200 rounded-lg px-4 py-3 text-sm text-gray-600">
              <span>{notice}</span>

              <button
                type="button"
                onClick={() => setNotice("")}
                className="text-gray-400 hover:text-gray-700"
                aria-label={t("common.close")}
              >
                <i
                  className="fa-solid fa-xmark"
                  aria-hidden="true"
                />
              </button>
            </div>
          )}

          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
            {/* Colonne principale */}
            <div className="xl:col-span-2 space-y-6">
              {/* Détection de tendances */}
              <section className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
                <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-lg bg-brand-lightred text-brand-red flex items-center justify-center">
                      <i
                        className="fa-solid fa-chart-line"
                        aria-hidden="true"
                      />
                    </div>

                    <div>
                      <h2 className="font-bold text-gray-900">
                        {t(
                          "monitoring.trendDetection",
                        )}
                      </h2>

                      <p className="text-xs text-gray-500 mt-0.5">
                        {t(
                          "monitoring.detectedSignalVolume",
                        )}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 text-xs text-gray-500">
                    <span className="flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-brand-red" />
                      {t(
                        "monitoring.highPriority",
                      )}
                    </span>

                    <span className="flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-gray-300" />
                      {t(
                        "monitoring.standard",
                      )}
                    </span>
                  </div>
                </div>

                <div className="px-5 pt-6 pb-5">
                  <div className="h-48 flex items-end gap-3 md:gap-5">
                    {trendBars.map((bar) => (
                      <div
                        key={`${bar.label}-${bar.value}`}
                        className="flex-1 h-full flex flex-col justify-end items-center gap-2"
                      >
                        <div className="w-full max-w-[48px] h-full flex items-end">
                          <div
                            className={`w-full rounded-t-md transition-all ${
                              bar.priority
                                ? "bg-brand-red"
                                : "bg-gray-200"
                            }`}
                            style={{
                              height: `${bar.value}%`,
                            }}
                            title={`${bar.value}%`}
                          />
                        </div>

                        <span className="text-[10px] text-gray-400 whitespace-nowrap">
                          {bar.label ||
                            t(
                              "monitoring.now",
                            )}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </section>

              {/* Flux en temps réel */}
              <section className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
                <div className="px-5 py-4 border-b border-gray-100 flex flex-col md:flex-row md:items-center md:justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-lg bg-gray-100 text-gray-700 flex items-center justify-center">
                      <i
                        className="fa-solid fa-rss"
                        aria-hidden="true"
                      />
                    </div>

                    <div>
                      <h2 className="font-bold text-gray-900">
                        {t(
                          "monitoring.realtimeFeed",
                        )}
                      </h2>

                      <p className="text-xs text-gray-500 mt-0.5">
                        {t(
                          "monitoring.emergingContent",
                        )}
                      </p>
                    </div>
                  </div>

                  <span className="inline-flex items-center gap-2 text-xs font-semibold text-green-600">
                    <span className="w-2 h-2 rounded-full bg-green-500" />
                    {t("monitoring.autoRefresh")}
                  </span>
                </div>

                {/* Filtres du flux */}
                <div className="p-4 bg-gray-50 border-b border-gray-100">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <div className="relative">
                      <i
                        className="fa-solid fa-magnifying-glass absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm"
                        aria-hidden="true"
                      />

                      <input
                        value={query}
                        onChange={(event) =>
                          setQuery(event.target.value)
                        }
                        placeholder={t(
                          "monitoring.searchPlaceholder",
                        )}
                        className="w-full bg-white border border-gray-200 rounded-lg pl-9 pr-3 py-2.5 text-sm outline-none focus:border-brand-red focus:ring-1 focus:ring-brand-red/10"
                      />
                    </div>

                    <select
                      value={riskFilter}
                      onChange={(event) =>
                        setRiskFilter(
                          event.target.value as
                            | RiskLevel
                            | "all",
                        )
                      }
                      className="bg-white border border-gray-200 rounded-lg px-3 py-2.5 text-sm text-gray-700 outline-none focus:border-brand-red"
                    >
                      {riskOptions.map((option) => (
                        <option
                          key={option.value}
                          value={option.value}
                        >
                          {t(
                            `monitoring.risks.${option.labelKey}`,
                          )}
                        </option>
                      ))}
                    </select>

                    <select
                      value={channelFilter}
                      onChange={(event) =>
                        setChannelFilter(
                          event.target.value as
                            | FeedSource
                            | "all",
                        )
                      }
                      className="bg-white border border-gray-200 rounded-lg px-3 py-2.5 text-sm text-gray-700 outline-none focus:border-brand-red"
                    >
                      {sourceOptions.map(
                        (option) => (
                          <option
                            key={option.value}
                            value={option.value}
                          >
                            {t(
                              `monitoring.sources.${option.labelKey}`,
                            )}
                          </option>
                        ),
                      )}
                    </select>
                  </div>

                  {(query ||
                    riskFilter !== "all" ||
                    channelFilter !== "all") && (
                    <div className="flex justify-end mt-3">
                      <button
                        type="button"
                        onClick={handleReset}
                        className="text-xs font-semibold text-gray-500 hover:text-brand-red"
                      >
                        {t(
                          "monitoring.resetFilters",
                        )}
                      </button>
                    </div>
                  )}
                </div>

                {/* Résultats */}
                <div className="divide-y divide-gray-100">
                  {filtered.length === 0 ? (
                    <div className="px-5 py-12 text-center">
                      <div className="w-12 h-12 mx-auto rounded-full bg-gray-100 flex items-center justify-center text-gray-400">
                        <i
                          className="fa-solid fa-magnifying-glass"
                          aria-hidden="true"
                        />
                      </div>

                      <p className="mt-3 text-sm font-semibold text-gray-700">
                        {t(
                          "monitoring.noSignal",
                        )}
                      </p>

                      <p className="mt-1 text-xs text-gray-500">
                        {t(
                          "monitoring.modifyFilters",
                        )}
                      </p>
                    </div>
                  ) : (
                    filtered.map((item) => (
                      <article
                        key={item.id}
                        className="p-5 hover:bg-gray-50 transition-colors"
                      >
                        <div className="flex flex-col lg:flex-row lg:items-center gap-4">
                          <div className="flex-1 min-w-0">
                            <div className="flex flex-wrap items-center gap-2 mb-2">
                              <span
                                className={`inline-flex items-center gap-1.5 text-[10px] uppercase font-bold px-2 py-1 rounded ${
                                  item.risk ===
                                    "critical" ||
                                  item.risk === "high"
                                    ? "bg-brand-lightred text-brand-red"
                                    : item.risk ===
                                        "medium"
                                      ? "bg-amber-50 text-amber-700"
                                      : "bg-gray-100 text-gray-600"
                                }`}
                              >
                                <span
                                  className={`w-1.5 h-1.5 rounded-full ${
                                    item.risk ===
                                      "critical" ||
                                    item.risk === "high"
                                      ? "bg-brand-red"
                                      : item.risk ===
                                          "medium"
                                        ? "bg-amber-500"
                                        : "bg-gray-400"
                                  }`}
                                />

                                {item.risk ===
                                "medium"
                                  ? t(
                                      "monitoring.toMonitor",
                                    )
                                  : t(
                                      `monitoring.risks.${item.risk}`,
                                    )}
                              </span>

                              <span className="text-xs text-gray-400">
                                {t(
                                  `monitoring.sources.${item.source}`,
                                )}
                              </span>

                              <span className="text-xs text-gray-400">
                                ·{" "}
                                {t(
                                  "monitoring.ago",
                                )}{" "}
                                {t(
                                  `monitoring.times.${item.timeKey}`,
                                )}
                              </span>
                            </div>

                            <h3 className="text-sm font-semibold text-gray-900 leading-6">
                              {t(
                                `monitoring.feedTitles.${item.titleKey}`,
                              )}
                            </h3>

                            <div className="flex flex-wrap items-center gap-4 mt-3 text-xs text-gray-400">
                              <span>
                                <i
                                  className="fa-solid fa-share-nodes mr-1.5"
                                  aria-hidden="true"
                                />
                                {t(
                                  "monitoring.shares",
                                )}{" "}
                                {item.shares}
                              </span>

                              <span>
                                <i
                                  className="fa-regular fa-eye mr-1.5"
                                  aria-hidden="true"
                                />
                                {t(
                                  "monitoring.views",
                                )}{" "}
                                {item.views}
                              </span>

                              <span>
                                {t(
                                  `monitoring.categories.${item.categoryKey}`,
                                )}
                              </span>
                            </div>
                          </div>

                          <div className="w-full lg:w-36 shrink-0">
                            <div className="flex justify-between items-center text-xs mb-1.5">
                              <span className="text-gray-500">
                                {t(
                                  "monitoring.aiConfidence",
                                )}
                              </span>

                              <span className="font-bold text-gray-700">
                                {item.confidence}%
                              </span>
                            </div>

                            <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                              <div
                                className="h-full bg-brand-red rounded-full"
                                style={{
                                  width: `${item.confidence}%`,
                                }}
                              />
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={() =>
                              handleAnalyse(item)
                            }
                            className="shrink-0 inline-flex items-center justify-center gap-2 px-3 py-2 text-brand-red text-sm font-semibold hover:bg-brand-lightred rounded-lg transition-colors"
                          >
                            {t(
                              "monitoring.analyze",
                            )}

                            <i
                              className="fa-solid fa-arrow-right text-xs"
                              aria-hidden="true"
                            />
                          </button>
                        </div>
                      </article>
                    ))
                  )}
                </div>

                <div className="px-5 py-3 bg-gray-50 border-t border-gray-100 text-xs text-gray-500">
                  {t("monitoring.displayedSignals")
                    .replace(
                      "{shown}",
                      String(filtered.length),
                    )
                    .replace(
                      "{total}",
                      String(items.length),
                    )}
                </div>
              </section>
            </div>

            {/* Colonne latérale */}
            <aside className="space-y-6">
              {/* Statistiques */}
              <section className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
                <div className="px-5 py-4 border-b border-gray-100">
                  <h2 className="font-bold text-gray-900">
                    {t(
                      "monitoring.statistics24h",
                    )}
                  </h2>
                </div>

                <div className="p-5">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-gray-50 rounded-lg p-4">
                      <p className="text-[10px] uppercase tracking-wide font-bold text-gray-400">
                        {t(
                          "monitoring.volume24h",
                        )}
                      </p>

                      <div className="flex items-end gap-2 mt-2">
                        <span className="text-2xl font-bold text-gray-900">
                          12,450
                        </span>

                        <span className="text-xs font-semibold text-green-600 mb-1">
                          +15%
                        </span>
                      </div>
                    </div>

                    <div className="bg-gray-50 rounded-lg p-4">
                      <p className="text-[10px] uppercase tracking-wide font-bold text-gray-400">
                        {t(
                          "monitoring.alerts",
                        )}
                      </p>

                      <div className="flex items-end gap-2 mt-2">
                        <span className="text-2xl font-bold text-brand-red">
                          84
                        </span>

                        <span className="text-xs font-semibold text-brand-red mb-1">
                          {t(
                            "monitoring.actionRequired",
                          )}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 flex items-start gap-3 p-3 bg-blue-50 rounded-lg">
                    <i
                      className="fa-solid fa-circle-info text-blue-500 mt-0.5"
                      aria-hidden="true"
                    />

                    <p className="text-xs text-blue-700 leading-5">
                      {t(
                        "monitoring.algorithmInfo",
                      )}
                    </p>
                  </div>
                </div>
              </section>

              {/* Mots-clés */}
              <section className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
                <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
                  <div>
                    <h2 className="font-bold text-gray-900">
                      {t(
                        "monitoring.monitoredKeywords",
                      )}
                    </h2>

                    <p className="text-xs text-gray-500 mt-0.5">
                      {t(
                        "monitoring.currentlyMonitored",
                      )}
                    </p>
                  </div>

                  <i
                    className="fa-solid fa-key text-gray-300"
                    aria-hidden="true"
                  />
                </div>

                <div className="p-5">
                  <div className="space-y-1">
                    {keywords.map(
                      (keyword) => (
                        <div
                          key={keyword.id}
                          className="flex items-center justify-between py-3 border-b border-gray-100 last:border-0"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span
                              className={`w-2 h-2 rounded-full shrink-0 ${
                                keyword.status ===
                                "high"
                                  ? "bg-brand-red"
                                  : keyword.status ===
                                      "medium"
                                    ? "bg-blue-500"
                                    : "bg-gray-400"
                              }`}
                            />

                            <span className="text-sm text-gray-700 truncate">
                              {t(
                                `monitoring.keywords.${keyword.labelKey}`,
                              )}
                            </span>
                          </div>

                          <span className="text-xs font-semibold text-gray-400 shrink-0 ml-3">
                            {keyword.hits}{" "}
                            {t(
                              "monitoring.hits",
                            )}
                          </span>
                        </div>
                      ),
                    )}
                  </div>

                  <div className="flex items-center gap-2 mt-4">
                    <input
                      type="text"
                      placeholder={t(
                        "monitoring.addKeyword",
                      )}
                      className="flex-1 min-w-0 border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-brand-red"
                    />

                    <button
                      type="button"
                      onClick={() =>
                        setNotice(
                          t(
                            "monitoring.keywordFeature",
                          ),
                        )
                      }
                      aria-label={t(
                        "monitoring.addKeyword",
                      )}
                      className="w-9 h-9 shrink-0 rounded-lg bg-brand-red text-white flex items-center justify-center hover:bg-red-700 transition-colors"
                    >
                      <i
                        className="fa-solid fa-plus text-sm"
                        aria-hidden="true"
                      />
                    </button>
                  </div>
                </div>
              </section>
            </aside>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
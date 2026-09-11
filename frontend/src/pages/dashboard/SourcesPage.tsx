import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import AppShell from "../../components/layout/AppShell";
import { useLanguage } from "../../context/LanguageContext";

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
  iconBg: string;
  iconColor: string;
}

const initialSources: Source[] = [
  {
    id: "twitter",
    nameKey: "twitter",
    type: "TWITTER / X",
    categoryKey: "politicsSecurity",
    regionKey: "nationalChad",
    activityKey: "live12",
    alerts: 24,
    reliability: 99.1,
    active: true,
    status: "connected",
    icon: "#",
    iconBg: "bg-gray-100",
    iconColor: "text-gray-700",
  },
  {
    id: "facebook",
    nameKey: "facebook",
    type: "FACEBOOK",
    categoryKey: "socialRumors",
    regionKey: "ndjamena",
    activityKey: "live24",
    alerts: 38,
    reliability: 96.4,
    active: true,
    status: "connected",
    icon: "fa-solid fa-users",
    iconBg: "bg-blue-50",
    iconColor: "text-blue-600",
  },
  {
    id: "telegram",
    nameKey: "telegram",
    type: "TELEGRAM",
    categoryKey: "borderSecurity",
    regionKey: "lakeChadCameroon",
    activityKey: "twoMinutes",
    alerts: 12,
    reliability: 91.8,
    active: false,
    status: "sync",
    icon: "fa-regular fa-paper-plane",
    iconBg: "bg-sky-50",
    iconColor: "text-sky-500",
  },
  {
    id: "rss",
    nameKey: "rss",
    type: "NEWS RSS",
    categoryKey: "officialPress",
    regionKey: "nationalChad",
    activityKey: "fiveMinutes",
    alerts: 5,
    reliability: 95.0,
    active: true,
    status: "connected",
    icon: "fa-solid fa-rss",
    iconBg: "bg-orange-50",
    iconColor: "text-orange-500",
  },
  {
    id: "radio",
    nameKey: "radio",
    type: "RADIO/TV",
    categoryKey: "audioRadio",
    regionKey: "national",
    activityKey: "liveAudio",
    alerts: 8,
    reliability: 92.5,
    active: true,
    status: "connected",
    icon: "fa-solid fa-radio",
    iconBg: "bg-purple-50",
    iconColor: "text-purple-600",
  },
  {
    id: "whatsapp",
    nameKey: "whatsapp",
    type: "WHATSAPP",
    categoryKey: "citizenReports",
    regionKey: "allProvinces",
    activityKey: "live",
    alerts: 45,
    reliability: 89.4,
    active: true,
    status: "connected",
    icon: "fa-brands fa-whatsapp",
    iconBg: "bg-green-50",
    iconColor: "text-green-500",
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

export default function SourcesPage() {
  const navigate = useNavigate();
  const { t } = useLanguage();

  const [sources, setSources] = useState<Source[]>(initialSources);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [channelFilter, setChannelFilter] = useState("all");
  const [notice, setNotice] = useState<string | null>(null);

  const filteredSources = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();

    return sources.filter((source) => {
      const searchableText = [
        t(`sources.items.${source.nameKey}`),
        source.type,
        t(`sources.categories.${source.categoryKey}`),
        t(`sources.regions.${source.regionKey}`),
      ]
        .join(" ")
        .toLowerCase();

      const matchesSearch =
        !normalizedSearch ||
        searchableText.includes(normalizedSearch);

      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "connected" && source.active) ||
        (statusFilter === "inactive" && !source.active);

      const matchesChannel =
        channelFilter === "all" ||
        source.id === channelFilter;

      return (
        matchesSearch &&
        matchesStatus &&
        matchesChannel
      );
    });
  }, [
    sources,
    search,
    statusFilter,
    channelFilter,
    t,
  ]);

  const activeCount = sources.filter(
    (source) => source.active,
  ).length;

  const totalAlerts = sources.reduce(
    (total, source) => total + source.alerts,
    0,
  );

  const averageReliability =
    sources.length > 0
      ? sources.reduce(
          (total, source) =>
            total + source.reliability,
          0,
        ) / sources.length
      : 0;

  function toggleSource(id: string) {
    const source = sources.find(
      (item) => item.id === id,
    );

    if (!source) {
      return;
    }

    const nextActive = !source.active;

    setSources((currentSources) =>
      currentSources.map((item) =>
        item.id === id
          ? {
              ...item,
              active: nextActive,
              status: nextActive
                ? "connected"
                : "sync",
            }
          : item,
      ),
    );

    setNotice(
      nextActive
        ? `${t(`sources.items.${source.nameKey}`)} ${t(
            "sources.notice.activated",
          )}`
        : `${t(`sources.items.${source.nameKey}`)} ${t(
            "sources.notice.disconnected",
          )}`,
    );
  }

  function testSource(source: Source) {
    setNotice(
      `${t("sources.notice.testStarted")} « ${t(
        `sources.items.${source.nameKey}`,
      )} » ${t("sources.notice.testSuccess")}`,
    );
  }

  function deleteSource(source: Source) {
    setSources((currentSources) =>
      currentSources.filter(
        (item) => item.id !== source.id,
      ),
    );

    setNotice(
      `${t("sources.notice.source")} « ${t(
        `sources.items.${source.nameKey}`,
      )} » ${t("sources.notice.deleted")}`,
    );
  }

  function resetFilters() {
    setSearch("");
    setStatusFilter("all");
    setChannelFilter("all");
  }

  return (
    <AppShell>
      <div className="min-h-full bg-brand-bg p-4 md:p-6 lg:p-8">
        <div className="space-y-6">
          {/* Hero */}
          <section className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 md:p-8">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
              <div>
                <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-emerald-400 block shrink-0" />
                  {t("sources.title")}
                </h1>

                <p className="text-gray-500 text-sm mt-2 max-w-4xl">
                  {t("sources.subtitle")}
                </p>
              </div>

              <button
                type="button"
                onClick={() =>
                  navigate("/sources/nouvelle")
                }
                className="bg-red-400 hover:bg-red-500 text-white px-5 py-2.5 rounded-lg text-sm font-medium flex items-center justify-center gap-2 transition-colors shadow-sm whitespace-nowrap"
              >
                <i
                  className="fa-solid fa-link"
                  aria-hidden="true"
                />
                {t("sources.newSource")}
              </button>
            </div>

            {/* KPIs */}
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
              <div className="border border-gray-100 rounded-lg p-5 bg-gray-50/50 flex flex-col justify-between">
                <span className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">
                  {t("sources.activeConnectors")}
                </span>

                <div className="flex items-end justify-between gap-3">
                  <div className="text-3xl font-bold text-gray-900">
                    {activeCount}{" "}
                    <span className="text-gray-400 text-xl font-medium">
                      / {sources.length}
                    </span>
                  </div>

                  <span className="bg-emerald-100 text-emerald-700 text-xs font-semibold px-2 py-1 rounded whitespace-nowrap">
                    100% {t("sources.operational")}
                  </span>
                </div>
              </div>

              <div className="border border-gray-100 rounded-lg p-5 bg-gray-50/50 flex flex-col justify-between">
                <span className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">
                  {t("sources.messageVolume")}
                </span>

                <div className="flex items-end justify-between gap-3">
                  <div className="text-3xl font-bold text-gray-900">
                    48,250
                  </div>

                  <span className="text-gray-500 text-xs font-medium">
                    {t("sources.processedPerMinute")}
                  </span>
                </div>
              </div>

              <div className="border border-gray-100 rounded-lg p-5 bg-gray-50/50 flex flex-col justify-between">
                <span className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">
                  {t("sources.generatedAlerts")}
                </span>

                <div className="flex items-end justify-between gap-3">
                  <div className="text-3xl font-bold text-brand-red">
                    {totalAlerts}
                  </div>

                  <span className="text-brand-red text-xs font-medium">
                    {t("sources.aiReports")}
                  </span>
                </div>
              </div>

              <div className="border border-gray-100 rounded-lg p-5 bg-gray-50/50 flex flex-col justify-between">
                <span className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">
                  {t("sources.averageReliability")}
                </span>

                <div className="flex items-end justify-between gap-3">
                  <div className="text-3xl font-bold text-blue-600">
                    {averageReliability.toFixed(1)}%
                  </div>

                  <span className="text-emerald-600 text-xs font-medium">
                    Uptime 99.9%
                  </span>
                </div>
              </div>
            </div>
          </section>

          {/* Notice */}
          {notice && (
            <div className="bg-green-50 border border-green-200 text-green-800 rounded-lg px-4 py-3 flex items-center justify-between gap-4 text-sm">
              <div className="flex items-center gap-2">
                <i
                  className="fa-solid fa-circle-check"
                  aria-hidden="true"
                />
                <span>{notice}</span>
              </div>

              <button
                type="button"
                onClick={() => setNotice(null)}
                className="text-green-700 hover:text-green-900"
                aria-label={t("common.close")}
              >
                <i
                  className="fa-solid fa-xmark"
                  aria-hidden="true"
                />
              </button>
            </div>
          )}

          {/* Filters */}
          <section className="bg-white rounded-xl shadow-sm border border-gray-200 p-5 space-y-5">
            <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
              <div className="relative w-full md:w-[400px]">
                <i
                  className="fa-solid fa-magnifying-glass absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                  aria-hidden="true"
                />

                <input
                  value={search}
                  onChange={(event) =>
                    setSearch(event.target.value)
                  }
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md text-sm focus:ring-1 focus:ring-brand-red focus:border-brand-red outline-none shadow-sm"
                  placeholder={t(
                    "sources.searchPlaceholder",
                  )}
                  type="text"
                />
              </div>

              <div className="flex items-center gap-2 text-sm w-full md:w-auto justify-end">
                <span className="text-gray-700 font-medium whitespace-nowrap">
                  {t("sources.status")} :
                </span>

                <select
                  value={statusFilter}
                  onChange={(event) =>
                    setStatusFilter(event.target.value)
                  }
                  className="border border-gray-300 rounded-md py-2 pl-3 pr-8 text-sm focus:ring-brand-red focus:border-brand-red shadow-sm bg-white"
                >
                  <option value="all">
                    {t("sources.allStatuses")}
                  </option>

                  <option value="connected">
                    {t("sources.connected")}
                  </option>

                  <option value="inactive">
                    {t("sources.inactive")}
                  </option>
                </select>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {filters.map((filter) => (
                <button
                  key={filter.id}
                  type="button"
                  onClick={() =>
                    setChannelFilter(filter.id)
                  }
                  className={`px-4 py-1.5 rounded-full text-sm font-medium cursor-pointer transition-all border ${
                    channelFilter === filter.id
                      ? "bg-brand-red text-white border-brand-red"
                      : "bg-white text-gray-600 border-gray-200 hover:bg-gray-50"
                  }`}
                >
                  {t(
                    `sources.filters.${filter.labelKey}`,
                  )}
                </button>
              ))}

              {(search ||
                statusFilter !== "all" ||
                channelFilter !== "all") && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="px-4 py-1.5 rounded-full text-sm font-medium text-gray-500 hover:text-gray-800 hover:bg-gray-50 transition-colors"
                >
                  {t("sources.reset")}
                </button>
              )}
            </div>
          </section>

          {/* Sources Grid */}
          {filteredSources.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pb-10">
              {filteredSources.map((source) => (
                <article
                  key={source.id}
                  className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 flex flex-col"
                >
                  {/* Card header */}
                  <div className="flex justify-between items-start mb-5 gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`w-10 h-10 rounded-lg ${source.iconBg} flex items-center justify-center ${source.iconColor} text-xl shrink-0`}
                      >
                        {source.icon.startsWith("fa-") ? (
                          <i
                            className={source.icon}
                            aria-hidden="true"
                          />
                        ) : (
                          source.icon
                        )}
                      </div>

                      <div className="min-w-0">
                        <h3 className="font-bold text-gray-900 leading-tight truncate">
                          {t(
                            `sources.items.${source.nameKey}`,
                          )}
                        </h3>

                        <span className="text-[10px] text-gray-500 font-bold tracking-wide uppercase mt-1 block">
                          {source.type}
                        </span>
                      </div>
                    </div>

                    <span
                      className={`text-xs font-semibold px-2.5 py-1 rounded-full flex items-center gap-1.5 border whitespace-nowrap ${
                        source.active
                          ? "bg-emerald-100 text-emerald-700 border-emerald-200"
                          : "bg-amber-100 text-amber-700 border-amber-200"
                      }`}
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          source.active
                            ? "bg-emerald-500"
                            : "bg-amber-500"
                        }`}
                      />

                      {source.active
                        ? t("sources.connected")
                        : t("sources.synchronizing")}
                    </span>
                  </div>

                  {/* Tags */}
                  <div className="flex flex-wrap gap-2 mb-5">
                    <span className="text-xs font-medium px-2.5 py-1 bg-gray-100 text-gray-700 rounded-md">
                      {t(
                        `sources.categories.${source.categoryKey}`,
                      )}
                    </span>

                    <span className="text-xs font-medium px-2.5 py-1 bg-blue-50 text-blue-700 rounded-md">
                      {t(
                        `sources.regions.${source.regionKey}`,
                      )}
                    </span>
                  </div>

                  {/* Statistics */}
                  <div className="bg-brand-bg rounded-lg p-4 space-y-3 text-sm flex-1 mb-5 border border-gray-100">
                    <div className="flex justify-between text-gray-600 gap-4">
                      <span className="text-gray-500">
                        {t("sources.activity")} :
                      </span>

                      <span className="font-semibold text-gray-900 text-right">
                        {t(
                          `sources.activities.${source.activityKey}`,
                        )}
                      </span>
                    </div>

                    <div className="flex justify-between text-gray-600 gap-4">
                      <span className="text-gray-500">
                        {t("sources.generatedAlerts")} :
                      </span>

                      <span className="font-bold text-brand-red">
                        {source.alerts}
                      </span>
                    </div>

                    <div className="flex justify-between text-gray-600 gap-4">
                      <span className="text-gray-500">
                        {t("sources.reliabilityScore")} :
                      </span>

                      <span className="font-bold text-emerald-600">
                        {source.reliability.toFixed(1)}%
                      </span>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center justify-between mt-auto pt-2 border-t border-gray-100 gap-3">
                    <button
                      type="button"
                      onClick={() => testSource(source)}
                      className="text-blue-600 hover:text-blue-800 text-sm font-semibold flex items-center gap-2 transition-colors"
                    >
                      <i
                        className="fa-solid fa-rotate"
                        aria-hidden="true"
                      />

                      {t("sources.testStream")}
                    </button>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          toggleSource(source.id)
                        }
                        className="text-gray-700 border border-gray-300 hover:bg-gray-50 px-3 py-1.5 rounded-md text-sm font-medium transition-colors shadow-sm"
                      >
                        {source.active
                          ? t("sources.disconnect")
                          : t("sources.activate")}
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          deleteSource(source)
                        }
                        aria-label={`${t(
                          "sources.delete",
                        )} ${t(
                          `sources.items.${source.nameKey}`,
                        )}`}
                        className="text-brand-red hover:bg-brand-lightred p-2 rounded-md transition-colors"
                      >
                        <i
                          className="fa-regular fa-trash-can text-lg"
                          aria-hidden="true"
                        />
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <section className="bg-white border border-gray-200 rounded-xl p-10 text-center">
              <div className="w-12 h-12 mx-auto rounded-full bg-gray-100 flex items-center justify-center text-gray-400 mb-4">
                <i
                  className="fa-solid fa-database text-xl"
                  aria-hidden="true"
                />
              </div>

              <h3 className="font-bold text-gray-900">
                {t("sources.noSourceFound")}
              </h3>

              <p className="text-sm text-gray-500 mt-1">
                {t("sources.noSourceDescription")}
              </p>

              <button
                type="button"
                onClick={resetFilters}
                className="mt-4 text-brand-red font-semibold text-sm hover:underline"
              >
                {t("sources.resetFilters")}
              </button>
            </section>
          )}
        </div>
      </div>
    </AppShell>
  );
}
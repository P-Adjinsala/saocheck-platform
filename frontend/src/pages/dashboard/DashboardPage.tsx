import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import AppShell from "../../components/layout/AppShell";
import { useLanguage } from "../../context/LanguageContext";

type AlertPriority = "Critique" | "Moyenne";

interface AlertItem {
  id: string;
  priority: AlertPriority;
  timeKey: string;
  titleKey: string;
  sources: string;
  score: string;
}

const alerts: AlertItem[] = [
  {
    id: "AL-9942",
    priority: "Critique",
    timeKey: "tenMinutesAgo",
    titleKey: "coordinatedDisinformation",
    sources: "Twitter / Facebook",
    score: "98%",
  },
  {
    id: "AL-9941",
    priority: "Moyenne",
    timeKey: "fortyFiveMinutesAgo",
    titleKey: "suspiciousAudioDeepfake",
    sources: "Telegram / WhatsApp",
    score: "89%",
  },
  {
    id: "AL-9940",
    priority: "Critique",
    timeKey: "oneHourTwentyAgo",
    titleKey: "falseRoadClosureAlert",
    sources: "Facebook / WhatsApp",
    score: "95%",
  },
];

const reports = [
  {
    id: "REP-042",
    titleKey: "borderIncident",
    statusKey: "verified",
    author: "J. Dupont",
  },
  {
    id: "REP-041",
    titleKey: "economicRumor",
    statusKey: "falseAI",
    author: "SaoCheck AI",
  },
  {
    id: "REP-040",
    titleKey: "educationStatement",
    statusKey: "verified",
    author: "A. Mahamat",
  },
];

const sources = [
  {
    name: "Twitter / X",
    statusKey: "connected",
    active: true,
  },
  {
    name: "Facebook",
    statusKey: "connected",
    active: true,
  },
  {
    name: "Telegram",
    statusKey: "synchronizing",
    active: false,
  },
];

export default function DashboardPage() {
  const navigate = useNavigate();
  const { t } = useLanguage();

  const [period, setPeriod] = useState("last24h");
  const [search, setSearch] = useState("");
  const [priority, setPriority] = useState("all");
  const [notice, setNotice] = useState("");

  const periodLabel = t(`dashboard.${period}`);

  const filteredAlerts = useMemo(() => {
    return alerts.filter((alert) => {
      const title = t(`dashboard.alerts.${alert.titleKey}`);

      const matchesSearch =
        search.trim() === "" ||
        title.toLowerCase().includes(search.toLowerCase()) ||
        alert.id.toLowerCase().includes(search.toLowerCase()) ||
        alert.sources.toLowerCase().includes(search.toLowerCase());

      const matchesPriority =
        priority === "all" ||
        (priority === "critical" && alert.priority === "Critique") ||
        (priority === "medium" && alert.priority === "Moyenne");

      return matchesSearch && matchesPriority;
    });
  }, [search, priority, t]);

  function handleAnalyze(alert: AlertItem) {
    setNotice(
      `${t("dashboard.analyzing")} ${alert.id} : ${t(
        `dashboard.alerts.${alert.titleKey}`,
      )}`,
    );
  }

  return (
    <AppShell>
      <div className="min-h-full bg-brand-bg">
        <div className="p-4 md:p-6 lg:p-8 space-y-6">
          {/* En-tête de page */}
          <section className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4">
            <div>
              <h1 className="font-display text-2xl md:text-3xl font-bold text-gray-900">
                {t("dashboard.title")}
              </h1>

              <p className="text-sm text-gray-500 mt-1">
                {t("dashboard.subtitle")}
              </p>
            </div>

            <div className="flex items-center gap-3">
              <label htmlFor="period" className="sr-only">
                {t("dashboard.period")}
              </label>

              <select
                id="period"
                value={period}
                onChange={(event) => setPeriod(event.target.value)}
                className="bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-brand-red/20 focus:border-brand-red"
              >
                <option value="last24h">
                  {t("dashboard.last24h")}
                </option>
                <option value="last7days">
                  {t("dashboard.last7days")}
                </option>
                <option value="last30days">
                  {t("dashboard.last30days")}
                </option>
              </select>
            </div>
          </section>

          {/* Message d'information */}
          {notice && (
            <div className="flex items-center justify-between gap-4 bg-green-50 border border-green-200 text-green-800 rounded-lg px-4 py-3 text-sm">
              <span>{notice}</span>

              <button
                type="button"
                onClick={() => setNotice("")}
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

          {/* KPI */}
          <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            {/* Contenus analysés */}
            <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs font-bold tracking-wider text-gray-500">
                    {t("dashboard.analyzedContent")}
                  </p>

                  <p className="text-3xl font-bold text-gray-900 mt-3">
                    1.2M
                  </p>

                  <p className="text-xs text-green-600 font-semibold mt-2">
                    +12% {t("dashboard.vsYesterday")}
                  </p>
                </div>

                <div className="w-10 h-10 rounded-lg bg-blue-50 text-secondary flex items-center justify-center">
                  <i
                    className="fa-solid fa-globe text-lg"
                    aria-hidden="true"
                  />
                </div>
              </div>
            </div>

            {/* Contenus suspects */}
            <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs font-bold tracking-wider text-gray-500">
                    {t("dashboard.suspiciousContent")}
                  </p>

                  <p className="text-3xl font-bold text-gray-900 mt-3">
                    4,821
                  </p>

                  <p className="text-xs text-gray-500 mt-2">
                    <span className="font-semibold text-orange-600">
                      3.4%
                    </span>{" "}
                    {t("dashboard.ofTotal")}
                  </p>
                </div>

                <div className="w-10 h-10 rounded-lg bg-blue-50 text-secondary flex items-center justify-center">
                  <i
                    className="fa-solid fa-shield-halved text-lg"
                    aria-hidden="true"
                  />
                </div>
              </div>
            </div>

            {/* Alertes actives */}
            <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs font-bold tracking-wider text-gray-500">
                    {t("dashboard.activeAlerts")}
                  </p>

                  <p className="text-3xl font-bold text-gray-900 mt-3">
                    12
                  </p>

                  <p className="text-xs text-gray-500 mt-2">
                    <span className="font-semibold text-brand-red">
                      3 {t("dashboard.highSeverity")}
                    </span>
                  </p>
                </div>

                <div className="w-10 h-10 rounded-lg bg-red-50 text-brand-red flex items-center justify-center">
                  <i
                    className="fa-solid fa-triangle-exclamation text-lg"
                    aria-hidden="true"
                  />
                </div>
              </div>
            </div>

            {/* Confiance IA */}
            <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <p className="text-xs font-bold tracking-wider text-gray-500">
                    {t("dashboard.averageConfidence")}
                  </p>

                  <p className="text-3xl font-bold text-gray-900 mt-3">
                    94.2%
                  </p>

                  <div className="mt-3">
                    <div className="h-1.5 w-full bg-gray-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-green-500 rounded-full"
                        style={{ width: "94.2%" }}
                      />
                    </div>
                  </div>
                </div>

                <div className="w-10 h-10 rounded-lg bg-green-50 text-green-600 flex items-center justify-center ml-4">
                  <i
                    className="fa-solid fa-brain text-lg"
                    aria-hidden="true"
                  />
                </div>
              </div>
            </div>
          </section>

          {/* Zone principale */}
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
            {/* Dernières alertes */}
            <section className="xl:col-span-2 bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
              <div className="p-5 border-b border-gray-100">
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                  <div>
                    <h2 className="font-display font-bold text-lg text-gray-900">
                      {t("dashboard.latestAlerts")}
                    </h2>

                    <p className="text-xs text-gray-500 mt-1">
                      {t("dashboard.alertsDetected")}{" "}
                      {periodLabel.toLowerCase()}.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => navigate("/veille")}
                    className="text-sm text-brand-red font-semibold hover:text-red-800 transition-colors"
                  >
                    {t("dashboard.viewMonitoring")} →
                  </button>
                </div>

                {/* Recherche / filtre */}
                <div className="flex flex-col sm:flex-row gap-3 mt-5">
                  <div className="relative flex-1">
                    <i
                      className="fa-solid fa-magnifying-glass absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm"
                      aria-hidden="true"
                    />

                    <input
                      type="search"
                      value={search}
                      onChange={(event) => setSearch(event.target.value)}
                      placeholder={t("dashboard.searchAlert")}
                      className="w-full bg-gray-50 border border-gray-200 rounded-lg py-2.5 pl-9 pr-3 text-sm outline-none focus:bg-white focus:border-brand-red focus:ring-2 focus:ring-brand-red/10"
                    />
                  </div>

                  <select
                    value={priority}
                    onChange={(event) => setPriority(event.target.value)}
                    className="bg-gray-50 border border-gray-200 rounded-lg px-3 py-2.5 text-sm text-gray-700 focus:outline-none focus:bg-white focus:border-brand-red"
                  >
                    <option value="all">
                      {t("dashboard.allPriorities")}
                    </option>
                    <option value="critical">
                      {t("dashboard.critical")}
                    </option>
                    <option value="medium">
                      {t("dashboard.medium")}
                    </option>
                  </select>
                </div>
              </div>

              <div className="divide-y divide-gray-100">
                {filteredAlerts.length > 0 ? (
                  filteredAlerts.map((alert) => (
                    <div
                      key={alert.id}
                      className="p-5 hover:bg-gray-50 transition-colors"
                    >
                      <div className="flex flex-col lg:flex-row lg:items-center gap-4">
                        <div className="flex gap-4 min-w-0 flex-1">
                          <span
                            className={`w-2 h-2 rounded-full mt-2 shrink-0 ${
                              alert.priority === "Critique"
                                ? "bg-brand-red"
                                : "bg-orange-500"
                            }`}
                          />

                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-[10px] font-bold text-gray-400">
                                {alert.id}
                              </span>

                              <span
                                className={`text-[11px] font-semibold px-2 py-1 rounded ${
                                  alert.priority === "Critique"
                                    ? "bg-red-50 text-brand-red"
                                    : "bg-orange-50 text-orange-600"
                                }`}
                              >
                                {alert.priority === "Critique"
                                  ? t("dashboard.critical").toUpperCase()
                                  : t("dashboard.medium").toUpperCase()}
                              </span>

                              <span className="text-[11px] text-gray-400">
                                {t(
                                  `dashboard.time.${alert.timeKey}`,
                                )}
                              </span>
                            </div>

                            <h3 className="font-bold text-gray-900 mt-2">
                              {t(
                                `dashboard.alerts.${alert.titleKey}`,
                              )}
                            </h3>

                            <div className="flex flex-wrap items-center gap-3 mt-2">
                              <span className="text-xs text-gray-500">
                                <i
                                  className="fa-solid fa-share-nodes mr-1"
                                  aria-hidden="true"
                                />
                                {alert.sources}
                              </span>

                              <span className="text-xs font-semibold text-green-600">
                                {t("dashboard.aiScore")} {alert.score}
                              </span>
                            </div>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleAnalyze(alert)}
                          className="shrink-0 border border-gray-200 hover:border-brand-red hover:text-brand-red text-gray-700 px-4 py-2 rounded-lg text-sm font-semibold transition-colors"
                        >
                          {t("dashboard.analyze")}
                        </button>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="p-8 text-center text-sm text-gray-500">
                    <i
                      className="fa-solid fa-magnifying-glass text-2xl text-gray-300 mb-3"
                      aria-hidden="true"
                    />

                    <p>{t("dashboard.noAlertFound")}</p>
                  </div>
                )}
              </div>
            </section>

            {/* Colonne droite */}
            <div className="space-y-6">
              {/* Rapports récents */}
              <section className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
                <div className="p-5 border-b border-gray-100 flex items-center justify-between">
                  <div>
                    <h2 className="font-display font-bold text-lg text-gray-900">
                      {t("dashboard.recentReports")}
                    </h2>

                    <p className="text-xs text-gray-500 mt-1">
                      {t("dashboard.latestInvestigationReports")}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => navigate("/investigations")}
                    className="text-gray-400 hover:text-gray-700"
                    aria-label={t(
                      "dashboard.viewInvestigations",
                    )}
                  >
                    <i
                      className="fa-solid fa-ellipsis"
                      aria-hidden="true"
                    />
                  </button>
                </div>

                <div className="divide-y divide-gray-100">
                  {reports.map((report) => (
                    <div
                      key={report.id}
                      className="p-4 flex items-center gap-3"
                    >
                      <div className="w-10 h-10 rounded-lg bg-brand-lightred text-brand-red flex items-center justify-center shrink-0">
                        <i
                          className="fa-solid fa-file-lines"
                          aria-hidden="true"
                        />
                      </div>

                      <div className="min-w-0 flex-1">
                        <p className="font-semibold text-sm text-gray-900 truncate">
                          {report.id} ·{" "}
                          {t(
                            `dashboard.reports.${report.titleKey}`,
                          )}
                        </p>

                        <p className="text-xs text-gray-500 mt-1">
                          {t(
                            `dashboard.reportStatus.${report.statusKey}`,
                          )}{" "}
                          · {report.author}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          setNotice(
                            `${t("dashboard.downloadReport")} ${report.id}`,
                          )
                        }
                        className="text-gray-400 hover:text-brand-red p-2"
                        aria-label={`${t(
                          "common.download",
                        )} ${report.id}`}
                      >
                        <i
                          className="fa-solid fa-download"
                          aria-hidden="true"
                        />
                      </button>
                    </div>
                  ))}
                </div>
              </section>

              {/* Sources actives */}
              <section className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
                <div className="p-5 border-b border-gray-100 flex items-center justify-between">
                  <div>
                    <h2 className="font-display font-bold text-lg text-gray-900">
                      {t("dashboard.activeSources")}
                    </h2>

                    <p className="text-xs text-gray-500 mt-1">
                      {t("dashboard.monitoringConnections")}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => navigate("/sources")}
                    className="text-sm text-brand-red font-semibold hover:text-red-800"
                  >
                    {t("dashboard.manage")}
                  </button>
                </div>

                <div className="p-4 space-y-3">
                  {sources.map((source) => (
                    <div
                      key={source.name}
                      className="flex items-center gap-3 border border-gray-100 rounded-lg p-3"
                    >
                      <span
                        className={`w-2 h-2 rounded-full shrink-0 ${
                          source.active
                            ? "bg-green-500"
                            : "bg-orange-500"
                        }`}
                      />

                      <div className="min-w-0 flex-1">
                        <p className="font-semibold text-sm text-gray-900">
                          {source.name}
                        </p>

                        <p
                          className={`text-xs mt-0.5 ${
                            source.active
                              ? "text-green-600"
                              : "text-orange-600"
                          }`}
                        >
                          {t(
                            `dashboard.sourceStatus.${source.statusKey}`,
                          )}
                        </p>
                      </div>

                      <i
                        className={`fa-solid ${
                          source.active
                            ? "fa-circle-check text-green-500"
                            : "fa-arrows-rotate text-orange-500"
                        }`}
                        aria-hidden="true"
                      />
                    </div>
                  ))}
                </div>
              </section>
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
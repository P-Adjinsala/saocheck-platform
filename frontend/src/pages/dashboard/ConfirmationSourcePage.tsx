import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import AppShell from "../../components/layout/AppShell";
import { useLanguage } from "../../context/LanguageContext";
import SuccessScene, { makeReference, rise, useCountUp } from "../../components/dashboard/SuccessScene";

type Channel = "twitter" | "facebook" | "telegram" | "rss";

interface SourceState {
  name?: string;
  channel?: Channel;
  identifier?: string;
  category?: string;
  region?: string;
  frequency?: string;
  token?: string;
}

const CHANNELS: Record<Channel, { icon: string; tile: string; label: string; prefix: string }> = {
  twitter: { icon: "fa-brands fa-x-twitter", tile: "bg-gray-900 text-white", label: "X (Twitter)", prefix: "@" },
  facebook: { icon: "fa-brands fa-facebook-f", tile: "bg-red-950 text-white", label: "Facebook", prefix: "facebook.com/" },
  telegram: { icon: "fa-brands fa-telegram", tile: "bg-red-400 text-white", label: "Telegram", prefix: "t.me/" },
  rss: { icon: "fa-solid fa-rss", tile: "bg-gray-400 text-white", label: "RSS", prefix: "" },
};

const CATEGORY_ICONS: Record<string, string> = {
  politicsSecurity: "fa-landmark",
  economyFinance: "fa-coins",
  publicHealth: "fa-heart-pulse",
  societyEducation: "fa-people-group",
};

const FREQUENCY_ICONS: Record<string, string> = {
  realtime: "fa-bolt",
  fifteenMinutes: "fa-clock",
  hourly: "fa-hourglass-half",
  daily: "fa-calendar-day",
};

const REGION_NAMES: Record<string, string> = { ndjamena: "N'Djamena", ouaddai: "Ouaddaï", logoneOccidental: "Logone Occidental" };

/** Durée de chaque phase de la première collecte simulée (ms). */
const PHASE_MS = 1300;

/** Affiche l'identifiant avec le préfixe du canal, sans le dupliquer. */
function displayIdentifier(channel: Channel, identifier?: string): string {
  if (!identifier) return "";
  const prefix = CHANNELS[channel].prefix;
  if (!prefix || /^https?:\/\//i.test(identifier) || identifier.startsWith(prefix)) return identifier;
  return `${prefix}${identifier.replace(/^@/, "")}`;
}

export default function ConfirmationSourcePage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { t } = useLanguage();

  // Traduction avec repli : affiche le texte français si la clé manque.
  const tr = (key: string, fallback: string) => {
    const value = t(key);
    return !value || value === key ? fallback : value;
  };

  const state = (location.state as SourceState | null) ?? {};
  const sourceName = state.name?.trim();
  const channel: Channel = state.channel && CHANNELS[state.channel] ? state.channel : "rss";
  const meta = CHANNELS[channel];
  const category = state.category && CATEGORY_ICONS[state.category] ? state.category : undefined;
  const frequency = state.frequency && FREQUENCY_ICONS[state.frequency] ? state.frequency : "hourly";
  const region = state.region ?? "national";
  const regionLabel = region === "national" ? t("sourceLink.regions.national") : (REGION_NAMES[region] ?? region);

  const message = sourceName
    ? t("sourceConfirmation.messageWithName").replace("{name}", sourceName)
    : t("sourceConfirmation.message");

  const [reference] = useState(() => makeReference("SRC"));

  // Première collecte simulée : 3 phases, puis bilan chiffré.
  const [phase, setPhase] = useState(0);
  const [stats] = useState(() => ({
    messages: 80 + Math.floor(Math.random() * 160),
    signals: 2 + Math.floor(Math.random() * 6),
  }));

  useEffect(() => {
    const timers = [1, 2, 3].map((p) => window.setTimeout(() => setPhase(p), 1500 + (p - 1) * PHASE_MS));
    return () => timers.forEach((timer) => window.clearTimeout(timer));
  }, []);

  const done = phase >= 3;
  const messages = useCountUp(done ? stats.messages : 0, 1400);
  const signals = useCountUp(done ? stats.signals : 0, 1400, 200);

  const phases = [
    { icon: "fa-plug", label: tr("sourceConfirmation.phaseConnect", "Connexion au canal") },
    { icon: "fa-download", label: tr("sourceConfirmation.phaseRead", "Lecture des publications récentes") },
    { icon: "fa-wand-magic-sparkles", label: tr("sourceConfirmation.phaseAnalyze", "Indexation et analyse IA") },
  ];

  const recap = [
    {
      icon: category ? CATEGORY_ICONS[category] : "fa-tag",
      label: tr("sourceConfirmation.category", "Catégorie"),
      value: category ? t(`sourceLink.categories.${category}`) : "—",
    },
    { icon: "fa-location-dot", label: tr("sourceConfirmation.region", "Zone"), value: regionLabel },
    { icon: FREQUENCY_ICONS[frequency], label: tr("sourceConfirmation.frequency", "Fréquence"), value: t(`sourceLink.frequencies.${frequency}`) },
    {
      icon: state.token ? "fa-key" : "fa-globe",
      label: tr("sourceConfirmation.access", "Accès"),
      value: state.token ? tr("sourceConfirmation.tokenSaved", "Jeton enregistré") : tr("sourceConfirmation.publicAccess", "Accès public"),
    },
  ];

  return (
    <AppShell>
      <div className="min-h-full bg-gray-100">
        <div className="mx-auto max-w-5xl space-y-6 p-4 md:p-6 lg:p-8">
          <SuccessScene
            orbit={[meta.icon, "fa-solid fa-satellite-dish", "fa-solid fa-shield-halved", "fa-solid fa-chart-line"]}
            kicker={tr("sourceConfirmation.kicker", "Source connectée")}
            title={t("sourceConfirmation.title")}
            message={message}
          >
            <div className="inline-flex max-w-full items-center gap-3 rounded-full bg-white/10 py-1.5 pl-1.5 pr-4 text-sm ring-1 ring-white/25 backdrop-blur-sm">
              <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${meta.tile} ring-2 ring-white/30`}>
                <i className={meta.icon} aria-hidden="true" />
              </span>
              <span className="truncate font-bold">{sourceName || meta.label}</span>
              <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-green-400/20 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-green-200">
                <span className="h-1.5 w-1.5 rounded-full bg-green-400 motion-safe:animate-pulse" />
                {tr("sourceConfirmation.active", "Active")}
              </span>
            </div>
          </SuccessScene>

          {/* Flux : canal → SaoCheck → Veille */}
          <section className="sc-rise rounded-3xl bg-white p-6 ring-1 ring-gray-200" style={rise(1.0)}>
            <div className="flex items-center justify-between gap-3">
              <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400">{tr("sourceConfirmation.pipeline", "Circuit de collecte")}</p>
              <span className="font-mono text-[11px] font-semibold text-gray-400">{reference}</span>
            </div>
            <div className="mt-6 flex items-center">
              {[
                { icon: meta.icon, tile: meta.tile, label: meta.label },
                { icon: "fa-solid fa-microchip", tile: "bg-gradient-to-br from-gray-900 via-red-950 to-brand-red text-white", label: "SaoCheck IA" },
                { icon: "fa-solid fa-satellite-dish", tile: "bg-brand-light text-brand-red", label: tr("sourceConfirmation.monitoring", "Veille") },
              ].map((node, i, all) => (
                <div key={node.label} className={`flex items-center ${i < all.length - 1 ? "flex-1" : ""}`}>
                  <div className="flex w-[4.5rem] shrink-0 flex-col items-center gap-2 text-center sm:w-24">
                    <span className={`sc-float flex h-14 w-14 items-center justify-center rounded-2xl text-xl shadow-lg ${node.tile}`} style={{ animationDelay: `${i * 0.5}s` }}>
                      <i className={node.icon} aria-hidden="true" />
                    </span>
                    <span className="text-[11px] font-bold leading-tight text-gray-700">{node.label}</span>
                  </div>
                  {i < all.length - 1 && (
                    <div className="relative mx-1 mb-6 h-0.5 flex-1 rounded-full bg-gray-100">
                      <span
                        className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-red-200 to-brand-red transition-all duration-1000 ease-out"
                        style={{ width: phase > i ? "100%" : "0%" }}
                      />
                      {[0, 0.8, 1.6].map((delay) => (
                        <span
                          key={delay}
                          className="sc-flow absolute top-1/2 rtl:[animation-direction:reverse] -ml-1 h-2 w-2 -translate-y-1/2 rounded-full bg-brand-red shadow-[0_0_0_3px_rgba(175,16,26,0.15)]"
                          style={{ animationDelay: `${delay + i * 0.4}s` }}
                          aria-hidden="true"
                        />
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </section>

          <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
            {/* Fiche de la source */}
            <section className="sc-rise flex flex-col rounded-3xl bg-white p-6 ring-1 ring-gray-200" style={rise(1.15)}>
              <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400">{tr("sourceConfirmation.recap", "Fiche de la source")}</p>
              <div className="mt-4 flex items-center gap-4">
                <span className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl text-xl ${meta.tile}`}>
                  <i className={meta.icon} aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <h2 className="truncate font-display text-xl font-bold text-gray-900">{sourceName || meta.label}</h2>
                  <p className="truncate font-mono text-xs text-gray-500">{displayIdentifier(channel, state.identifier) || meta.label}</p>
                </div>
              </div>
              <dl className="mb-5 mt-5 grid grid-cols-2 gap-3">
                {recap.map((item) => (
                  <div key={item.label} className="rounded-2xl bg-gray-50 p-3 ring-1 ring-gray-100 transition hover:bg-white hover:shadow-md">
                    <dt className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-gray-400">
                      <i className={`fa-solid ${item.icon} text-brand-red`} aria-hidden="true" />
                      {item.label}
                    </dt>
                    <dd className="mt-1 text-sm font-semibold leading-snug text-gray-800 sm:truncate">{item.value}</dd>
                  </div>
                ))}
              </dl>
              <p className="mt-auto flex items-start gap-3 rounded-2xl bg-brand-light/60 p-4 pt-4 text-xs leading-relaxed text-gray-700">
                <i className="fa-solid fa-lightbulb mt-0.5 text-brand-red" aria-hidden="true" />
                {tr("sourceConfirmation.tip", "Vous pouvez suspendre, modifier ou retirer cette source à tout moment depuis la page Sources.")}
              </p>
            </section>

            {/* Première collecte */}
            <section className="sc-rise flex flex-col rounded-3xl bg-white p-6 ring-1 ring-gray-200" style={rise(1.3)}>
              <div className="flex items-center justify-between gap-3">
                <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400">{tr("sourceConfirmation.firstCollection", "Première collecte")}</p>
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-bold ${
                    done ? "bg-green-50 text-green-700" : "bg-brand-light text-brand-red"
                  }`}
                >
                  <i className={`fa-solid ${done ? "fa-check" : "fa-circle-notch motion-safe:animate-spin"}`} aria-hidden="true" />
                  {done ? tr("sourceConfirmation.collectionDone", "Terminée") : `${Math.round((phase / 3) * 100)} %`}
                </span>
              </div>

              <div className="mt-4 h-2 overflow-hidden rounded-full bg-gray-100">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-red-300 to-brand-red transition-all ease-out"
                  style={{ width: `${Math.max(6, (phase / 3) * 100)}%`, transitionDuration: `${PHASE_MS}ms` }}
                />
              </div>

              <ul className="mt-4 space-y-2.5">
                {phases.map((p, i) => {
                  const status = phase > i ? "done" : phase === i ? "running" : "pending";
                  return (
                    <li key={p.icon} className="flex items-center gap-3 text-sm">
                      <span
                        className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[11px] transition-all duration-500 ${
                          status === "done"
                            ? "bg-brand-red text-white"
                            : status === "running"
                              ? "bg-brand-light text-brand-red ring-2 ring-brand-red/30"
                              : "bg-gray-100 text-gray-300"
                        }`}
                      >
                        <i
                          className={`fa-solid ${status === "done" ? "fa-check" : status === "running" ? "fa-circle-notch motion-safe:animate-spin" : p.icon}`}
                          aria-hidden="true"
                        />
                      </span>
                      <span className={status === "pending" ? "text-gray-400" : "font-semibold text-gray-800"}>{p.label}</span>
                    </li>
                  );
                })}
              </ul>

              <div className="mt-auto grid grid-cols-2 gap-3 pt-5">
                <div className={`rounded-2xl p-4 transition-all duration-700 ${done ? "bg-gray-900 text-white" : "bg-gray-50 text-gray-300"}`}>
                  <p className="font-display text-3xl font-extrabold tabular-nums">{messages}</p>
                  <p className={`mt-1 text-[11px] font-semibold ${done ? "text-white/70" : ""}`}>{tr("sourceConfirmation.messages", "Publications collectées")}</p>
                </div>
                <div
                  className={`rounded-2xl p-4 transition-all duration-700 ${
                    done ? "bg-gradient-to-br from-red-950 to-brand-red text-white" : "bg-gray-50 text-gray-300"
                  }`}
                >
                  <p className="font-display text-3xl font-extrabold tabular-nums">{signals}</p>
                  <p className={`mt-1 text-[11px] font-semibold ${done ? "text-white/70" : ""}`}>{tr("sourceConfirmation.signals", "Signaux à examiner")}</p>
                </div>
              </div>
              <p className="mt-3 flex items-center gap-2 text-xs text-gray-500">
                <i className="fa-solid fa-rotate text-brand-red" aria-hidden="true" />
                {tr("sourceConfirmation.nextSync", "Prochaine synchronisation")} · {tr(`sourceConfirmation.next.${frequency}`, t(`sourceLink.frequencies.${frequency}`))}
              </p>
            </section>
          </div>

          {/* Actions */}
          <div className="sc-rise flex flex-col-reverse items-stretch gap-3 sm:flex-row sm:items-center sm:justify-center" style={rise(1.5)}>
            <button
              type="button"
              onClick={() => navigate("/sources/nouvelle")}
              className="inline-flex items-center justify-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-bold text-gray-800 ring-1 ring-gray-300 transition duration-300 hover:-translate-y-0.5 hover:ring-gray-900"
            >
              <i className="fa-solid fa-plus text-xs" aria-hidden="true" />
              {t("sourceConfirmation.another")}
            </button>
            <button
              type="button"
              onClick={() => navigate("/veille")}
              className="inline-flex items-center justify-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-bold text-gray-800 ring-1 ring-gray-300 transition duration-300 hover:-translate-y-0.5 hover:ring-gray-900"
            >
              <i className="fa-solid fa-satellite-dish text-xs" aria-hidden="true" />
              {tr("sourceConfirmation.openMonitoring", "Ouvrir la veille")}
            </button>
            <button
              type="button"
              onClick={() => navigate("/sources")}
              className="sc-shine group relative inline-flex items-center justify-center gap-3 overflow-hidden rounded-full bg-brand-red py-2 pl-6 pr-2 text-sm font-bold text-white shadow-lg shadow-brand-red/25 transition duration-300 hover:-translate-y-0.5 hover:shadow-xl"
            >
              {t("sourceConfirmation.manage")}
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

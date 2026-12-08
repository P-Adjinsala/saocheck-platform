import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { brandStyle } from "./monitoring/platforms";
import AppShell from "../../components/layout/AppShell";
import { useLanguage } from "../../context/LanguageContext";
import SuccessScene, { rise } from "../../components/dashboard/SuccessScene";
import type { SourceTestResult } from "../../services/team";

type Channel = "twitter" | "facebook" | "telegram" | "rss";

interface SourceState {
  name?: string;
  channel?: Channel;
  identifier?: string;
  category?: string;
  region?: string;
  frequency?: string;
  id?: string;
  /** Un jeton d'accès a été enregistré (sa valeur n'est jamais gardée dans le navigateur). */
  hasToken?: boolean;
  /** Résultat du test de connexion fait juste après l'enregistrement. */
  test?: SourceTestResult | null;
}

const CHANNELS: Record<Channel, { icon: string; label: string; prefix: string }> = {
  twitter: { icon: "fa-brands fa-x-twitter", label: "X (Twitter)", prefix: "@" },
  facebook: { icon: "fa-brands fa-facebook-f", label: "Facebook", prefix: "facebook.com/" },
  telegram: { icon: "fa-solid fa-paper-plane", label: "Telegram", prefix: "t.me/" },
  rss: { icon: "fa-solid fa-rss", label: "RSS", prefix: "" },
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

/** Durée de l'animation de chaque étape du circuit de collecte (ms). */
const PHASE_MS = 900;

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
  // Couleurs d'origine de la plateforme (Facebook bleu, X noir, Telegram, RSS orange).
  const brand = brandStyle(channel).style;
  const category = state.category && CATEGORY_ICONS[state.category] ? state.category : undefined;
  const frequency = state.frequency && FREQUENCY_ICONS[state.frequency] ? state.frequency : "hourly";
  const region = state.region ?? "national";
  const regionLabel = region === "national" ? t("sourceLink.regions.national") : (REGION_NAMES[region] ?? region);

  const message = sourceName
    ? t("sourceConfirmation.messageWithName").replace("{name}", sourceName)
    : t("sourceConfirmation.message");

  const reference = state.id ? `SRC-${state.id.slice(0, 8).toUpperCase()}` : "";
  const test = state.test ?? null;

  // Animation du circuit source → analyse → veille.
  const [phase, setPhase] = useState(0);
  useEffect(() => {
    const timers = [1, 2, 3].map((p) => window.setTimeout(() => setPhase(p), 600 + (p - 1) * PHASE_MS));
    return () => timers.forEach((timer) => window.clearTimeout(timer));
  }, []);

  const testBadge = !test
    ? { label: tr("sourceConfirmation.untested", "Non testée"), tone: "bg-amber-50 text-amber-700", icon: "fa-circle-question" }
    : test.skipped
      ? { label: tr("sourceConfirmation.collectorManaged", "Collecteur externe"), tone: "bg-gray-100 text-gray-700", icon: "fa-plug" }
      : test.ok
        ? { label: tr("sourceConfirmation.testOk", "Connexion réussie"), tone: "bg-green-50 text-green-700", icon: "fa-check" }
        : { label: tr("sourceConfirmation.testFailed", "À vérifier"), tone: "bg-brand-light text-brand-red", icon: "fa-triangle-exclamation" };

  const recap = [
    {
      icon: category ? CATEGORY_ICONS[category] : "fa-tag",
      label: tr("sourceConfirmation.category", "Catégorie"),
      value: category ? t(`sourceLink.categories.${category}`) : "—",
    },
    { icon: "fa-location-dot", label: tr("sourceConfirmation.region", "Zone"), value: regionLabel },
    { icon: FREQUENCY_ICONS[frequency], label: tr("sourceConfirmation.frequency", "Fréquence"), value: t(`sourceLink.frequencies.${frequency}`) },
    {
      icon: state.hasToken ? "fa-key" : "fa-globe",
      label: tr("sourceConfirmation.access", "Accès"),
      value: state.hasToken ? tr("sourceConfirmation.tokenSaved", "Jeton enregistré") : tr("sourceConfirmation.publicAccess", "Accès public"),
    },
  ];

  return (
    <AppShell>
      <div className="min-h-full bg-gray-100">
        <div className="space-y-6 px-3 py-4 md:px-4 md:py-5 lg:px-5 lg:py-6">
          <SuccessScene
            orbit={[meta.icon, "fa-solid fa-satellite-dish", "fa-solid fa-shield-halved", "fa-solid fa-chart-line"]}
            kicker={tr("sourceConfirmation.kicker", "Source connectée")}
            title={t("sourceConfirmation.title")}
            message={message}
          >
            <div className="inline-flex max-w-full items-center gap-3 rounded-full bg-white/10 py-1.5 pl-1.5 pr-4 text-sm ring-1 ring-white/25 backdrop-blur-sm">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full ring-2 ring-white/30" style={brand}>
                <i className={meta.icon} aria-hidden="true" />
              </span>
              <span className="truncate font-bold">{sourceName || meta.label}</span>
              <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-green-400/20 px-2 py-0.5 text-[0.625rem] font-bold uppercase tracking-wider text-green-200">
                <span className="h-1.5 w-1.5 rounded-full bg-green-400 motion-safe:animate-pulse" />
                {tr("sourceConfirmation.active", "Active")}
              </span>
            </div>
          </SuccessScene>

          {/* Flux : canal → SaoCheck → Veille */}
          <section className="sc-rise rounded-xl bg-white p-6 ring-1 ring-gray-200" style={rise(1.0)}>
            <div className="flex items-center justify-between gap-3">
              <p className="text-[0.625rem] font-bold uppercase tracking-widest text-gray-400">{tr("sourceConfirmation.pipeline", "Circuit de collecte")}</p>
              <span className="font-mono text-[0.6875rem] font-semibold text-gray-400">{reference}</span>
            </div>
            <div className="mt-6 flex items-center">
              {[
                { icon: meta.icon, tile: "", style: brand, label: meta.label },
                { icon: "fa-solid fa-microchip", tile: "bg-gradient-to-br from-gray-900 via-red-950 to-brand-red text-white", style: undefined, label: "SaoCheck IA" },
                { icon: "fa-solid fa-satellite-dish", tile: "bg-brand-light text-brand-red", style: undefined, label: tr("sourceConfirmation.monitoring", "Veille") },
              ].map((node, i, all) => (
                <div key={node.label} className={`flex items-center ${i < all.length - 1 ? "flex-1" : ""}`}>
                  <div className="flex w-[4.5rem] shrink-0 flex-col items-center gap-2 text-center sm:w-24">
                    <span className={`sc-float flex h-14 w-14 items-center justify-center rounded-lg text-xl shadow-lg ${node.tile}`} style={{ ...node.style, animationDelay: `${i * 0.5}s` }}>
                      <i className={node.icon} aria-hidden="true" />
                    </span>
                    <span className="text-[0.6875rem] font-bold leading-tight text-gray-700">{node.label}</span>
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
            <section className="sc-rise flex flex-col rounded-xl bg-white p-6 ring-1 ring-gray-200" style={rise(1.15)}>
              <p className="text-[0.625rem] font-bold uppercase tracking-widest text-gray-400">{tr("sourceConfirmation.recap", "Fiche de la source")}</p>
              <div className="mt-4 flex items-center gap-4">
                <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-lg text-xl" style={brand}>
                  <i className={meta.icon} aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <h2 className="truncate font-display text-xl font-bold text-gray-900">{sourceName || meta.label}</h2>
                  <p className="truncate font-mono text-xs text-gray-500">{displayIdentifier(channel, state.identifier) || meta.label}</p>
                </div>
              </div>
              <dl className="mb-5 mt-5 grid grid-cols-2 gap-3">
                {recap.map((item) => (
                  <div key={item.label} className="rounded-lg bg-gray-50 p-3 ring-1 ring-gray-100 transition hover:bg-white hover:shadow-md">
                    <dt className="flex items-center gap-1.5 text-[0.625rem] font-bold uppercase tracking-wider text-gray-400">
                      <i className={`fa-solid ${item.icon} text-brand-red`} aria-hidden="true" />
                      {item.label}
                    </dt>
                    <dd className="mt-1 text-sm font-semibold leading-snug text-gray-800 sm:truncate">{item.value}</dd>
                  </div>
                ))}
              </dl>
              <p className="mt-auto flex items-start gap-3 rounded-lg bg-brand-light/60 p-4 pt-4 text-xs leading-relaxed text-gray-700">
                <i className="fa-solid fa-lightbulb mt-0.5 text-brand-red" aria-hidden="true" />
                {tr("sourceConfirmation.tip", "Vous pouvez suspendre, modifier ou retirer cette source à tout moment depuis la page Sources.")}
              </p>
            </section>

            {/* Test de connexion */}
            <section className="sc-rise flex flex-col rounded-xl bg-white p-6 ring-1 ring-gray-200" style={rise(1.3)}>
              <div className="flex items-center justify-between gap-3">
                <p className="text-[0.625rem] font-bold uppercase tracking-widest text-gray-400">{tr("sourceConfirmation.connectionTest", "Test de connexion")}</p>
                <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[0.625rem] font-bold ${testBadge.tone}`}>
                  <i className={`fa-solid ${testBadge.icon}`} aria-hidden="true" />
                  {testBadge.label}
                </span>
              </div>

              {test && test.steps.length > 0 ? (
                <ul className="mt-4 space-y-2.5">
                  {test.steps.map((step) => (
                    <li key={step.label} className="flex items-start gap-3 text-sm">
                      <span
                        className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[0.6875rem] ${
                          step.ok ? "bg-brand-red text-white" : "bg-brand-light text-brand-red ring-2 ring-brand-red/30"
                        }`}
                      >
                        <i className={`fa-solid ${step.ok ? "fa-check" : "fa-xmark"}`} aria-hidden="true" />
                      </span>
                      <span>
                        <span className="block font-semibold text-gray-800">{step.label}</span>
                        {step.detail && <span className="block text-xs text-gray-500">{step.detail}</span>}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : null}

              <p className="mt-4 rounded-lg bg-gray-50 p-4 text-sm leading-6 text-gray-700">
                {test?.message ??
                  tr("sourceConfirmation.testUnavailable", "Le test n'a pas pu être lancé. Relancez-le depuis la page Sources (menu de la source, « Tester le flux »).")}
              </p>

              <p className="mt-auto flex items-center gap-2 pt-4 text-xs text-gray-500">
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

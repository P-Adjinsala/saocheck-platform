import { useState, type FormEvent, type ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import { brandStyle } from "./monitoring/platforms";
import AppShell from "../../components/layout/AppShell";
import PageHeader from "../../components/layout/PageHeader";
import { useLanguage } from "../../context/LanguageContext";
import { isApiError } from "../../services/api";
import { sourcesApi, type SourceInput, type SourceTestResult } from "../../services/team";

/* ================================================================== */
/* Types et configuration                                              */
/* ================================================================== */

type Channel = "twitter" | "facebook" | "telegram" | "rss";
type Category = "politicsSecurity" | "economyFinance" | "publicHealth" | "societyEducation";
type Region = "national" | "ndjamena" | "ouaddai" | "logoneOccidental";
type Frequency = "realtime" | "fifteenMinutes" | "hourly" | "daily";

interface SourceForm {
  channel: Channel;
  name: string;
  identifier: string;
  category: Category;
  region: Region;
  frequency: Frequency;
  token: string;
  /** Page Facebook : flux RSS qui reprend ses publications (facultatif). */
  feedUrl: string;
}

const CHANNELS: { id: Channel; icon: string; prefix: string; placeholder: string; pattern: RegExp }[] = [
  { id: "twitter", icon: "fa-brands fa-x-twitter", prefix: "@", placeholder: "compte_officiel", pattern: /^(@?[A-Za-z0-9_]{1,15}|https?:\/\/(www\.)?(x|twitter)\.com\/[A-Za-z0-9_]{1,15}\/?)$/ },
  { id: "facebook", icon: "fa-brands fa-facebook-f", prefix: "facebook.com/", placeholder: "nom.de.la.page", pattern: /^((https?:\/\/)?(www\.|m\.)?facebook\.com\/)?[A-Za-z0-9.\-_/?=]{3,}$/ },
  { id: "telegram", icon: "fa-solid fa-paper-plane", prefix: "t.me/", placeholder: "nom_du_canal", pattern: /^((https?:\/\/)?t\.me\/|@)?[A-Za-z0-9_]{5,32}$/ },
  { id: "rss", icon: "fa-solid fa-rss", prefix: "", placeholder: "https://site.td/feed.xml", pattern: /^https?:\/\/[^\s/$.?#].[^\s]*$/i },
];

const UPCOMING = [
  { label: "WhatsApp", icon: "fa-brands fa-whatsapp" },
  { label: "TikTok", icon: "fa-brands fa-tiktok" },
  { label: "YouTube", icon: "fa-brands fa-youtube" },
  { label: "Radio", icon: "fa-solid fa-radio" },
];

const CATEGORIES: { id: Category; icon: string }[] = [
  { id: "politicsSecurity", icon: "fa-landmark" },
  { id: "economyFinance", icon: "fa-coins" },
  { id: "publicHealth", icon: "fa-heart-pulse" },
  { id: "societyEducation", icon: "fa-people-group" },
];

const REGIONS: Region[] = ["national", "ndjamena", "ouaddai", "logoneOccidental"];
const REGION_NAMES: Record<Exclude<Region, "national">, string> = { ndjamena: "N'Djamena", ouaddai: "Ouaddaï", logoneOccidental: "Logone Occidental" };
const FREQUENCIES: { id: Frequency; icon: string }[] = [
  { id: "realtime", icon: "fa-bolt" },
  { id: "fifteenMinutes", icon: "fa-clock" },
  { id: "hourly", icon: "fa-hourglass-half" },
  { id: "daily", icon: "fa-calendar-day" },
];

/** Adresse web de la source, construite à partir de l'identifiant saisi. */
function sourceUrl(channel: Channel, identifier: string): string {
  const value = identifier.trim();
  if (/^https?:\/\//i.test(value)) return value;
  const bare = value.replace(/^@/, "").replace(/^(www\.|m\.)?(facebook\.com|t\.me|x\.com|twitter\.com)\//i, "");
  switch (channel) {
    case "twitter":
      return `https://x.com/${bare}`;
    case "facebook":
      return `https://www.facebook.com/${bare}`;
    case "telegram":
      return `https://t.me/${bare}`;
    default:
      return value;
  }
}

const SOURCE_TYPES: Record<Channel, SourceInput["type"]> = { twitter: "social_media", facebook: "social_media", telegram: "telegram", rss: "rss" };

const field =
  "w-full rounded-lg border border-transparent bg-gray-100 px-4 py-3 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:bg-white focus:ring-2 focus:ring-brand-red/20";
const fieldError = "bg-brand-light ring-2 ring-brand-red/30";

/* ================================================================== */
/* Éléments réutilisables                                              */
/* ================================================================== */

function Step({ index, title, hint, done, children }: { index: number; title: string; hint: string; done: boolean; children: ReactNode }) {
  return (
    <section className="relative pl-14">
      <span
        className={`absolute left-0 top-0 flex h-10 w-10 items-center justify-center rounded-full font-display text-sm font-extrabold transition-colors duration-300 ${
          done ? "bg-brand-red text-white shadow-md shadow-brand-red/30" : "bg-white text-gray-400 ring-2 ring-gray-200"
        }`}
        aria-hidden="true"
      >
        {done ? <i className="fa-solid fa-check" /> : index}
      </span>
      <h2 className="font-display text-lg font-bold tracking-tight text-gray-900">{title}</h2>
      <p className="mt-0.5 text-xs text-gray-500">{hint}</p>
      <div className="mt-4">{children}</div>
    </section>
  );
}

/* ================================================================== */
/* Page                                                                */
/* ================================================================== */

export default function LierSourcePage() {
  const navigate = useNavigate();
  const { t } = useLanguage();

  // Traduction avec repli : affiche le texte français si la clé manque.
  const tr = (key: string, fallback: string) => {
    const value = t(key);
    return !value || value === key ? fallback : value;
  };

  const [form, setForm] = useState<SourceForm>({
    channel: "twitter",
    name: "",
    identifier: "",
    category: "politicsSecurity",
    region: "national",
    frequency: "realtime",
    token: "",
    feedUrl: "",
  });
  const [errors, setErrors] = useState<Partial<Record<"name" | "identifier" | "feedUrl", string>>>({});
  const [showToken, setShowToken] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");

  const channel = CHANNELS.find((c) => c.id === form.channel) ?? CHANNELS[0];
  const identifierValid = channel.pattern.test(form.identifier.trim());

  const regionLabel = (region: Region) => (region === "national" ? t("sourceLink.regions.national") : REGION_NAMES[region]);

  function update<K extends keyof SourceForm>(key: K, value: SourceForm[K]) {
    setForm((current) => ({ ...current, [key]: value }));
    if (key === "name" || key === "identifier" || key === "feedUrl") setErrors((current) => ({ ...current, [key]: undefined }));
  }

  function validate(): boolean {
    const next: Partial<Record<"name" | "identifier" | "feedUrl", string>> = {};
    if (!form.name.trim()) next.name = t("sourceLink.validationName");
    if (!form.identifier.trim()) next.identifier = t("sourceLink.validationIdentifier");
    else if (!identifierValid) next.identifier = tr("sourceLink.invalidFormat", "Le format ne correspond pas au canal choisi.");
    if (form.channel === "facebook" && form.feedUrl.trim() && !/^https?:\/\/\S+$/i.test(form.feedUrl.trim()))
      next.feedUrl = tr("sources.feed.invalid", "Collez une adresse complète, commençant par https://");
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  // La source est enregistrée, puis sa connexion est testée par le serveur ; le résultat s'affiche ensuite.
  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    setSubmitError("");
    try {
      const created = await sourcesApi.create({
        name: form.name.trim(),
        type: SOURCE_TYPES[form.channel],
        platform: form.channel,
        url: sourceUrl(form.channel, form.identifier),
        identifier: form.identifier.trim(),
        category: form.category,
        region: form.region,
        frequency: form.frequency,
        credentials: form.token.trim() || undefined,
        feed_url: form.channel === "facebook" ? form.feedUrl.trim() || undefined : undefined,
      });
      let test: SourceTestResult | null = null;
      try {
        test = await sourcesApi.test(created.id);
      } catch {
        // Le test pourra être relancé depuis la page Sources.
      }
      navigate("/sources/confirmation", {
        state: {
          id: created.id,
          name: created.name,
          channel: form.channel,
          identifier: form.identifier.trim(),
          category: form.category,
          region: form.region,
          frequency: form.frequency,
          // Le jeton n'est jamais gardé dans le navigateur : seule sa présence est indiquée.
          hasToken: Boolean(form.token.trim()),
          test,
        },
      });
    } catch (error) {
      setSubmitting(false);
      setSubmitError(
        isApiError(error, 403)
          ? tr("sourceLink.forbidden", "Seuls les administrateurs peuvent ajouter une source.")
          : isApiError(error, 422)
            ? tr("sourceLink.invalid", "L'adresse de la source n'est pas valide. Vérifiez l'identifiant saisi.")
            : tr("sourceLink.saveError", "L'enregistrement a échoué. Réessayez dans un instant."),
      );
    }
  }

  const tips: Record<Channel, string> = {
    twitter: tr("sourceLink.tipTwitter", "Indiquez l'identifiant du compte sans l'adresse complète. Un jeton d'API augmente le volume de messages récupérés."),
    facebook: tr("sourceLink.tipFacebook", "Seules les pages et groupes publics peuvent être suivis. Collez l'adresse de la page."),
    telegram: tr("sourceLink.tipTelegram", "Les canaux publics suffisent. Pour un canal privé, le bot SaoCheck doit d'abord y être ajouté."),
    rss: tr("sourceLink.tipRss", "Utilisez l'adresse du flux (souvent /feed ou /rss), pas celle de la page d'accueil."),
  };

  return (
    <AppShell>
      <div className="min-h-full bg-gray-100">
        <div className="space-y-6 px-3 py-4 md:px-4 md:py-5 lg:px-5 lg:py-6">
          {/* ============================ En-tête ============================ */}
          <PageHeader
            title={t("sourceLink.title")}
            subtitle={t("sourceLink.subtitle")}
          />

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_21.25rem]">
            {/* ============================ Formulaire ============================ */}
            <form onSubmit={handleSubmit} noValidate className="rounded-xl bg-white p-6 ring-1 ring-gray-200 sm:p-8">
              <div className="relative space-y-9">
                {/* 1. Canal */}
                <Step index={1} title={t("sourceLink.channelLabel")} hint={tr("sourceLink.channelHint", "Où la source publie-t-elle ?")} done>
                  <div role="radiogroup" aria-label={t("sourceLink.channelLabel")} className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                    {CHANNELS.map((c) => {
                      const active = form.channel === c.id;
                      return (
                        <button
                          key={c.id}
                          type="button"
                          role="radio"
                          aria-checked={active}
                          onClick={() => update("channel", c.id)}
                          className={`group relative flex flex-col items-center gap-2 rounded-lg p-4 text-sm font-bold transition duration-300 hover:-translate-y-1 hover:shadow-lg ${
                            active ? "bg-white shadow-lg ring-2 ring-gray-900" : "bg-gray-50 text-gray-700 ring-1 ring-gray-200"
                          }`}
                        >
                          {active && <i className="fa-solid fa-circle-check absolute right-2.5 top-2.5 text-gray-900" aria-hidden="true" />}
                          <span
                            className="flex h-12 w-12 items-center justify-center rounded-lg text-lg shadow-sm transition duration-300 group-hover:scale-110"
                            style={brandStyle(c.id).style}
                          >
                            <i className={c.icon} aria-hidden="true" />
                          </span>
                          {t(`sourceLink.channels.${c.id}`)}
                        </button>
                      );
                    })}
                  </div>
                  <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-gray-400">
                    <span className="font-semibold">{tr("sourceLink.soon", "Bientôt :")}</span>
                    {UPCOMING.map((u) => (
                      <span key={u.label} className="inline-flex items-center gap-1.5 rounded-full bg-gray-100 px-2.5 py-1 font-semibold">
                        <i className={u.icon} aria-hidden="true" />
                        {u.label}
                      </span>
                    ))}
                  </div>
                </Step>

                {/* 2. Identification */}
                <Step index={2} title={tr("sourceLink.identification", "Identification")} hint={tr("sourceLink.identificationHint", "Comment l'équipe reconnaîtra cette source.")} done={Boolean(form.name.trim() && identifierValid)}>
                  <div className="space-y-4">
                    <label className="block">
                      <span className="text-sm font-semibold text-gray-700">{t("sourceLink.nameLabel")} *</span>
                      <input
                        value={form.name}
                        onChange={(e) => update("name", e.target.value)}
                        placeholder={t("sourceLink.namePlaceholder")}
                        aria-invalid={Boolean(errors.name)}
                        className={`mt-2 ${field} ${errors.name ? fieldError : ""}`}
                      />
                      {errors.name && <span className="mt-1.5 block text-xs font-semibold text-brand-red">{errors.name}</span>}
                    </label>
                    <label className="block">
                      <span className="text-sm font-semibold text-gray-700">{t("sourceLink.identifierLabel")} *</span>
                      <div
                        className={`mt-2 flex items-center rounded-lg bg-gray-100 transition focus-within:bg-white focus-within:ring-2 focus-within:ring-brand-red/20 ${
                          errors.identifier ? fieldError : ""
                        }`}
                      >
                        <span className="ml-2 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-sm" style={brandStyle(channel.id).style}>
                          <i className={channel.icon} aria-hidden="true" />
                        </span>
                        {channel.prefix && <span className="pl-3 text-sm text-gray-400">{channel.prefix}</span>}
                        <input
                          value={form.identifier}
                          onChange={(e) => update("identifier", e.target.value)}
                          placeholder={channel.placeholder}
                          aria-invalid={Boolean(errors.identifier)}
                          className={`min-w-0 flex-1 bg-transparent py-3 pr-3 text-sm text-gray-900 outline-none placeholder:text-gray-400 ${channel.prefix ? "pl-0.5" : "pl-3"}`}
                        />
                        {form.identifier && (
                          <i
                            className={`fa-solid ${identifierValid ? "fa-circle-check text-green-500" : "fa-circle-exclamation text-amber-500"} mr-4`}
                            aria-label={identifierValid ? tr("sourceLink.formatOk", "Format valide") : tr("sourceLink.invalidFormat", "Le format ne correspond pas au canal choisi.")}
                          />
                        )}
                      </div>
                      {errors.identifier && <span className="mt-1.5 block text-xs font-semibold text-brand-red">{errors.identifier}</span>}
                    </label>
                  </div>
                </Step>

                {/* 3. Classement */}
                <Step index={3} title={tr("sourceLink.classification", "Classement")} hint={tr("sourceLink.classificationHint", "Utilisé pour filtrer la veille et router les alertes.")} done>
                  <p className="text-sm font-semibold text-gray-700">{t("sourceLink.categoryLabel")}</p>
                  <div role="radiogroup" className="mt-2 grid grid-cols-2 gap-2">
                    {CATEGORIES.map((c) => {
                      const active = form.category === c.id;
                      return (
                        <button
                          key={c.id}
                          type="button"
                          role="radio"
                          aria-checked={active}
                          onClick={() => update("category", c.id)}
                          className={`flex items-center gap-3 rounded-lg px-3 py-3 text-left text-sm font-semibold transition duration-300 hover:-translate-y-0.5 ${
                            active ? "bg-gray-900 text-white shadow-md" : "bg-gray-50 text-gray-700 ring-1 ring-gray-200 hover:bg-white"
                          }`}
                        >
                          <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${active ? "bg-brand-red text-white" : "bg-white text-gray-500"}`}>
                            <i className={`fa-solid ${c.icon}`} aria-hidden="true" />
                          </span>
                          <span className="truncate">{t(`sourceLink.categories.${c.id}`)}</span>
                        </button>
                      );
                    })}
                  </div>
                  <p className="mt-5 text-sm font-semibold text-gray-700">{t("sourceLink.regionLabel")}</p>
                  <div role="radiogroup" className="mt-2 flex flex-wrap gap-2">
                    {REGIONS.map((r) => (
                      <button
                        key={r}
                        type="button"
                        role="radio"
                        aria-checked={form.region === r}
                        onClick={() => update("region", r)}
                        className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-bold transition ${
                          form.region === r ? "bg-brand-red text-white shadow-sm shadow-brand-red/25" : "bg-gray-100 text-gray-600 hover:bg-brand-light hover:text-brand-red"
                        }`}
                      >
                        <i className="fa-solid fa-location-dot text-[0.625rem]" aria-hidden="true" />
                        {regionLabel(r)}
                      </button>
                    ))}
                  </div>
                </Step>

                {/* 4. Synchronisation */}
                <Step index={4} title={tr("sourceLink.sync", "Synchronisation")} hint={tr("sourceLink.syncHint", "Fréquence de collecte et accès éventuel à l'API de la plateforme.")} done>
                  <p className="text-sm font-semibold text-gray-700">{t("sourceLink.frequencyLabel")}</p>
                  <div role="radiogroup" className="mt-2 grid grid-cols-2 gap-1 rounded-lg bg-gray-100 p-1 sm:grid-cols-4">
                    {FREQUENCIES.map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        role="radio"
                        aria-checked={form.frequency === f.id}
                        onClick={() => update("frequency", f.id)}
                        className={`inline-flex items-center justify-center gap-1.5 rounded-xl px-2 py-2.5 text-xs font-bold transition ${
                          form.frequency === f.id ? "bg-white text-gray-900 shadow-sm" : "text-gray-500 hover:text-gray-900"
                        }`}
                      >
                        <i className={`fa-solid ${f.icon} ${form.frequency === f.id ? "text-brand-red" : ""}`} aria-hidden="true" />
                        {t(`sourceLink.frequencies.${f.id}`)}
                      </button>
                    ))}
                  </div>

                  <label className="mt-5 block">
                    <span className="text-sm font-semibold text-gray-700">{t("sourceLink.tokenLabel")}</span>
                    <div className="relative mt-2">
                      <i className="fa-solid fa-key pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-xs text-gray-400" aria-hidden="true" />
                      <input
                        type={showToken ? "text" : "password"}
                        value={form.token}
                        onChange={(e) => update("token", e.target.value)}
                        placeholder={t("sourceLink.tokenPlaceholder")}
                        autoComplete="off"
                        className={`${field} pl-10 pr-12 font-mono`}
                      />
                      <button
                        type="button"
                        onClick={() => setShowToken(!showToken)}
                        aria-label={showToken ? tr("sourceLink.hideToken", "Masquer le jeton") : tr("sourceLink.showToken", "Afficher le jeton")}
                        className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-gray-400 transition hover:bg-gray-200 hover:text-gray-900"
                      >
                        <i className={`fa-solid ${showToken ? "fa-eye-slash" : "fa-eye"} text-xs`} aria-hidden="true" />
                      </button>
                    </div>
                    <span className="mt-1.5 block text-xs text-gray-400">{tr("sourceLink.tokenHint", "Chiffré côté serveur, jamais affiché à l'équipe.")}</span>
                  </label>

                  {form.channel === "facebook" && (
                    <label className="mt-5 block">
                      <span className="text-sm font-semibold text-gray-700">{tr("sourceLink.feedLabel", "Flux RSS de la page (facultatif)")}</span>
                      <div className="relative mt-2">
                        <i className="fa-solid fa-rss pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-xs text-gray-400" aria-hidden="true" />
                        <input
                          type="url"
                          inputMode="url"
                          value={form.feedUrl}
                          onChange={(e) => update("feedUrl", e.target.value)}
                          placeholder="https://rss.app/feeds/…"
                          aria-invalid={errors.feedUrl ? true : undefined}
                          className={`${field} pl-10 ${errors.feedUrl ? fieldError : ""}`}
                        />
                      </div>
                      {errors.feedUrl ? (
                        <span className="mt-1.5 block text-xs font-semibold text-brand-red">{errors.feedUrl}</span>
                      ) : (
                        <span className="mt-1.5 block text-xs text-gray-400">
                          {tr(
                            "sourceLink.feedHint",
                            "Adresse fournie par un service de conversion (RSS.app, FetchRSS…). La veille lira ce flux comme celui d'un site de presse.",
                          )}
                        </span>
                      )}
                    </label>
                  )}
                </Step>

                <span className="absolute bottom-10 left-5 top-10 w-px bg-gray-200" aria-hidden="true" />
              </div>

              {submitError && (
                <p role="alert" className="mt-8 rounded-lg bg-brand-light px-4 py-3 text-sm font-semibold text-brand-red">
                  {submitError}
                </p>
              )}

              <div className="mt-8 flex flex-col gap-3 border-t border-gray-100 pt-6 sm:flex-row sm:items-center sm:justify-between">
                <p className="flex items-center gap-2 text-xs text-gray-500">
                  <i className="fa-solid fa-plug-circle-check text-brand-red" aria-hidden="true" />
                  {tr("sourceLink.testOnSave", "La connexion est testée à l'enregistrement.")}
                </p>
                <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center">
                  <button type="button" onClick={() => navigate("/sources")} className="rounded-full px-5 py-2.5 text-sm font-bold text-gray-600 transition hover:bg-gray-100 hover:text-gray-900">
                    {t("common.cancel")}
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="group inline-flex items-center justify-center gap-3 rounded-full bg-brand-red py-2 pl-6 pr-2 text-sm font-bold text-white shadow-lg shadow-brand-red/25 transition duration-300 hover:-translate-y-0.5 hover:shadow-xl disabled:translate-y-0 disabled:opacity-70"
                  >
                    {t("sourceLink.submit")}
                    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-brand-red transition duration-300 group-hover:rotate-45">
                      <i className={`fa-solid ${submitting ? "fa-spinner fa-spin" : "fa-link"} text-xs`} aria-hidden="true" />
                    </span>
                  </button>
                </div>
              </div>
            </form>

            {/* ============================ Panneau latéral ============================ */}
            <aside className="space-y-6 lg:sticky lg:top-6 lg:self-start">
              <section className="rounded-xl bg-white p-6 ring-1 ring-gray-200">
                <p className="text-[0.625rem] font-bold uppercase tracking-widest text-gray-400">{tr("sourceLink.preview", "Aperçu dans les sources")}</p>
                <div className="mt-4 rounded-xl bg-gray-50 p-5 ring-1 ring-gray-100">
                  <div className="flex items-start justify-between">
                    <span className="flex h-12 w-12 items-center justify-center rounded-lg text-lg shadow-sm" style={brandStyle(channel.id).style}>
                      <i className={channel.icon} aria-hidden="true" />
                    </span>
                    <span
                      className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-2.5 py-1 text-[0.6875rem] font-bold text-amber-700"
                    >
                      <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
                      {tr("sourceLink.untested", "Non testée")}
                    </span>
                  </div>
                  <p className={`mt-4 font-display text-base font-bold ${form.name ? "text-gray-900" : "text-gray-300"}`}>{form.name || t("sourceLink.namePlaceholder")}</p>
                  <p className="mt-0.5 truncate text-[0.6875rem] font-bold uppercase tracking-wider text-gray-400">
                    {t(`sourceLink.channels.${form.channel}`)}
                    {form.identifier && ` · ${channel.prefix}${form.identifier.replace(/^@/, "")}`}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    <span className="rounded-md bg-white px-2 py-0.5 text-[0.6875rem] font-semibold text-gray-600 ring-1 ring-gray-200">{t(`sourceLink.categories.${form.category}`)}</span>
                    <span className="rounded-md bg-brand-light px-2 py-0.5 text-[0.6875rem] font-semibold text-brand-red">
                      <i className="fa-solid fa-location-dot mr-1" aria-hidden="true" />
                      {regionLabel(form.region)}
                    </span>
                  </div>
                  <p className="mt-4 flex items-center gap-2 border-t border-gray-200 pt-3 text-xs text-gray-500">
                    <i className={`fa-solid ${FREQUENCIES.find((f) => f.id === form.frequency)?.icon} text-brand-red`} aria-hidden="true" />
                    {t(`sourceLink.frequencies.${form.frequency}`)}
                    {form.token && (
                      <span className="ml-auto inline-flex items-center gap-1 font-semibold text-gray-700">
                        <i className="fa-solid fa-key text-[0.625rem]" aria-hidden="true" />
                        API
                      </span>
                    )}
                  </p>
                </div>
              </section>

              <section className="rounded-xl bg-brand-light p-6 ring-1 ring-brand-red/10">
                <p className="flex items-center gap-2 text-sm font-bold text-brand-red">
                  <i className={channel.icon} aria-hidden="true" />
                  {tr("sourceLink.goodToKnow", "Bon à savoir")}
                </p>
                <p className="mt-2 text-sm leading-6 text-gray-700">{tips[form.channel]}</p>
              </section>
            </aside>
          </div>
        </div>
      </div>
    </AppShell>
  );
}

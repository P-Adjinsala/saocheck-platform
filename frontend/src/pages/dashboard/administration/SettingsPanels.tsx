import { useEffect, useState, type FormEvent } from "react";
import { useTr } from "../../../components/editor/useTr";
import { useAuth } from "../../../context/AuthContext";
import { useLanguage } from "../../../context/LanguageContext";
import { INTL_LOCALES } from "../../../i18n/localized";
import { aiApi, useAIStatus } from "../../../services/ai";
import { isApiError } from "../../../services/api";
import type { ApiQuery } from "../../../services/useApiQuery";
import { keywordsApi, settingsApi, type Keyword, type PlatformSettings } from "../../../services/team";
import { ROLES } from "../../../types/user";
import { useRoleInfo } from "./roles";

/*
 * Onglets de réglage de la page Administration : rôles, mots-clés surveillés, analyse automatique,
 * seuil d'alerte et intégrations des collecteurs.
 */

type Notify = (notice: { message: string; tone?: "success" | "error" } | string) => void;

const field =
  "w-full rounded-full border border-transparent bg-gray-100 px-4 py-2.5 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:bg-white focus:ring-2 focus:ring-brand-red/20";

function errorMessage(error: unknown, fallback: string) {
  return isApiError(error) ? error.message : fallback;
}

function Toggle({ checked, onChange, label, disabled }: { checked: boolean; onChange: () => void; label: string; disabled?: boolean }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      title={label}
      disabled={disabled}
      onClick={onChange}
      className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors duration-300 focus:outline-none focus-visible:ring-4 focus-visible:ring-brand-red/20 disabled:opacity-50 ${
        checked ? "bg-brand-red" : "bg-gray-300"
      }`}
    >
      <span className={`inline-block h-4 w-4 rounded-full bg-white shadow transition-transform duration-300 ${checked ? "translate-x-6" : "translate-x-1"}`} />
    </button>
  );
}

function Loading() {
  const tr = useTr();
  return (
    <p role="status" className="text-sm text-gray-500">
      <i className="fa-solid fa-spinner fa-spin mr-2" aria-hidden="true" />
      {tr("common.loading", "Chargement…")}
    </p>
  );
}

/* ------------------------------------------------------------------ */
/* Rôles                                                               */
/* ------------------------------------------------------------------ */

export function RolesPanel() {
  const tr = useTr();
  const roles = useRoleInfo();
  return (
    <div>
      <p className="text-sm text-gray-500">
        {tr(
          "administration.rolesIntro",
          "Pas de chaîne de validation : la personne qui rédige une publication l'enregistre en brouillon ou la publie directement. L'éditeur et le rédacteur en chef peuvent reprendre, publier et corriger les publications de toute l'équipe.",
        )}
      </p>
      <ul className="mt-5 grid gap-4 md:grid-cols-2">
        {ROLES.map((role) => (
          <li key={role} className="rounded-lg bg-gray-50 p-5 ring-1 ring-gray-200">
            <p className="font-display text-base font-bold text-gray-900">{roles[role].label}</p>
            <p className="text-xs font-semibold text-brand-red">{roles[role].title}</p>
            <p className="mt-2 text-sm text-gray-600">{roles[role].description}</p>
            <ul className="mt-3 space-y-1.5">
              {roles[role].permissions.map((permission) => (
                <li key={permission} className="flex items-start gap-2 text-xs text-gray-700">
                  <i className="fa-solid fa-check mt-0.5 text-green-600" aria-hidden="true" />
                  {permission}
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Mots-clés surveillés                                                */
/* ------------------------------------------------------------------ */

export function KeywordsPanel({ query, onNotice }: { query: ApiQuery<Keyword[]>; onNotice: Notify }) {
  const tr = useTr();
  const { hasRole } = useAuth();
  const [term, setTerm] = useState("");
  const [saving, setSaving] = useState(false);
  const isAdmin = hasRole("administrator");

  async function add(event: FormEvent) {
    event.preventDefault();
    if (term.trim().length < 2) return;
    setSaving(true);
    try {
      await keywordsApi.add(term.trim());
      setTerm("");
      query.reload();
    } catch (error) {
      onNotice({ tone: "error", message: errorMessage(error, tr("administration.error", "L'opération a échoué. Réessayez.")) });
    } finally {
      setSaving(false);
    }
  }

  async function run(action: () => Promise<unknown>) {
    try {
      await action();
      query.reload();
    } catch (error) {
      onNotice({ tone: "error", message: errorMessage(error, tr("administration.error", "L'opération a échoué. Réessayez.")) });
    }
  }

  return (
    <div>
      <p className="text-sm text-gray-500">
        {tr(
          "administration.keywordsIntro",
          "La veille compte les contenus collectés qui contiennent chacun de ces termes. Les plus fréquents apparaissent sur la page Veille.",
        )}
      </p>
      <form onSubmit={add} className="mt-5 flex flex-col gap-2 sm:flex-row">
        <label htmlFor="new-keyword" className="sr-only">
          {tr("administration.newKeyword", "Nouveau mot-clé")}
        </label>
        <input
          id="new-keyword"
          value={term}
          onChange={(event) => setTerm(event.target.value)}
          maxLength={100}
          placeholder={tr("administration.keywordPlaceholder", "Ex. : fraude électorale")}
          className={field}
        />
        <button
          type="submit"
          disabled={saving || term.trim().length < 2}
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-brand-red px-5 py-2.5 text-sm font-bold text-white transition hover:opacity-90 disabled:opacity-50"
        >
          <i className="fa-solid fa-plus" aria-hidden="true" />
          {tr("administration.addKeyword", "Ajouter")}
        </button>
      </form>

      {query.loading ? (
        <div className="mt-5">
          <Loading />
        </div>
      ) : (query.data ?? []).length === 0 ? (
        <p className="mt-5 rounded-lg bg-gray-50 p-6 text-center text-sm text-gray-500">
          {tr("administration.noKeyword", "Aucun mot-clé surveillé pour le moment.")}
        </p>
      ) : (
        <ul className="mt-5 divide-y divide-gray-100 rounded-lg ring-1 ring-gray-200">
          {(query.data ?? []).map((keyword) => (
            <li key={keyword.id} className="flex items-center gap-3 px-4 py-3">
              <span className={`min-w-0 flex-1 truncate text-sm font-semibold ${keyword.active ? "text-gray-900" : "text-gray-400 line-through"}`}>
                {keyword.term}
              </span>
              <span className="shrink-0 text-xs text-gray-500">
                {keyword.hits} {tr("administration.hits24h", "mentions / 24 h")}
              </span>
              {isAdmin && (
                <Toggle
                  checked={keyword.active}
                  onChange={() => void run(() => keywordsApi.setActive(keyword.id, !keyword.active))}
                  label={keyword.active ? tr("administration.pauseKeyword", "Suspendre") : tr("administration.resumeKeyword", "Reprendre")}
                />
              )}
              <button
                type="button"
                onClick={() => void run(() => keywordsApi.remove(keyword.id))}
                aria-label={`${tr("administration.delete", "Supprimer")} ${keyword.term}`}
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-gray-400 transition hover:bg-brand-red hover:text-white"
              >
                <i className="fa-regular fa-trash-can text-xs" aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Analyse automatique et seuil d'alerte                               */
/* ------------------------------------------------------------------ */

function useSettingsSaver(query: ApiQuery<PlatformSettings>, onNotice: Notify) {
  const tr = useTr();
  const [saving, setSaving] = useState(false);
  async function save(values: Partial<PlatformSettings>) {
    setSaving(true);
    try {
      await settingsApi.update(values);
      query.reload();
      onNotice(tr("administration.settingsSaved", "Réglages enregistrés."));
    } catch (error) {
      onNotice({ tone: "error", message: errorMessage(error, tr("administration.error", "L'opération a échoué. Réessayez.")) });
    } finally {
      setSaving(false);
    }
  }
  return { saving, save };
}

const HEAD_LABELS: Record<string, [string, string]> = {
  manipulation: ["administration.aiHeadManipulation", "Type de manipulation"],
  thematique: ["administration.aiHeadThematique", "Thématique"],
  verdict: ["administration.aiHeadVerdict", "Verdict suggéré"],
};

function SettingRow({
  icon,
  title,
  text,
  checked,
  disabled,
  onChange,
}: {
  icon: string;
  title: string;
  text: string;
  checked: boolean;
  disabled?: boolean;
  onChange: () => void;
}) {
  return (
    <div className="flex items-center gap-4 rounded-lg bg-gray-50 p-5 ring-1 ring-gray-200">
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-gray-900 text-white">
        <i className={`fa-solid ${icon}`} aria-hidden="true" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-bold text-gray-900">{title}</p>
        <p className="text-xs text-gray-500">{text}</p>
      </div>
      <Toggle checked={checked} disabled={disabled} onChange={onChange} label={title} />
    </div>
  );
}

export function AiPanel({ query, onNotice }: { query: ApiQuery<PlatformSettings>; onNotice: Notify }) {
  const tr = useTr();
  const { language } = useLanguage();
  const { saving, save } = useSettingsSaver(query, onNotice);
  const status = useAIStatus();
  const [busy, setBusy] = useState<"reload" | "batch" | null>(null);

  if (!query.data) return <Loading />;
  const { ai_enabled: enabled, ai_verdict_enabled: verdictEnabled } = query.data;
  const info = status.data;
  const verdictHead = info?.classifiers?.compatible ? info.classifiers.heads.verdict : undefined;
  const verdictReady = !!verdictHead?.reliable;

  async function run(kind: "reload" | "batch") {
    setBusy(kind);
    try {
      if (kind === "reload") {
        await aiApi.reindex();
        onNotice(tr("administration.aiReloaded", "Modèles rechargés et index reconstruit."));
      } else {
        const result = await aiApi.analyzePending();
        onNotice(
          tr("administration.aiBatchDone", "{count} signal(s) analysé(s), {remaining} restant(s).")
            .replace("{count}", String(result.analysed))
            .replace("{remaining}", String(result.remaining)),
        );
      }
      status.reload();
    } catch (error) {
      onNotice({ tone: "error", message: errorMessage(error, tr("administration.error", "L'opération a échoué. Réessayez.")) });
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="space-y-4">
      <p className="text-sm text-gray-500">
        {tr(
          "administration.aiIntro",
          "L'analyse automatique compare chaque affirmation aux vérifications existantes (base de référence, articles publiés, veille) et propose un type de manipulation et une thématique. Ce sont des aides : le verdict est toujours posé par l'équipe.",
        )}
      </p>

      <SettingRow
        icon="fa-microchip"
        title={tr("administration.aiSwitch", "Analyse automatique des nouveaux contenus")}
        text={enabled ? tr("administration.aiActive", "Analyse automatique activée") : tr("administration.aiPaused", "Analyse automatique suspendue")}
        checked={enabled}
        disabled={saving}
        onChange={() => void save({ ai_enabled: !enabled })}
      />
      <SettingRow
        icon="fa-scale-balanced"
        title={tr("administration.aiVerdictSwitch", "Proposer un verdict suggéré")}
        text={
          verdictReady
            ? tr("administration.aiVerdictReady", "Le modèle de verdict a passé les seuils de fiabilité. La suggestion reste une indication.")
            : tr("administration.aiVerdictNotReady", "Indisponible : le modèle de verdict n'a pas atteint les seuils de fiabilité à l'entraînement.")
        }
        checked={verdictEnabled && verdictReady}
        disabled={saving || (!verdictReady && !verdictEnabled)}
        onChange={() => void save({ ai_verdict_enabled: !verdictEnabled })}
      />

      <div className="rounded-lg bg-white p-5 ring-1 ring-gray-200">
        <div className="flex flex-wrap items-center gap-3">
          <p className="flex-1 text-sm font-bold text-gray-900">{tr("administration.aiStatus", "État des modèles")}</p>
          <button
            type="button"
            onClick={() => void run("reload")}
            disabled={busy !== null}
            className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-xs font-bold text-gray-700 ring-1 ring-gray-300 transition hover:ring-gray-900 disabled:opacity-50"
          >
            <i className={`fa-solid ${busy === "reload" ? "fa-circle-notch animate-spin" : "fa-rotate"}`} aria-hidden="true" />
            {tr("administration.aiReload", "Recharger")}
          </button>
        </div>

        {!info ? (
          <div className="mt-3">{status.error ? <p className="text-sm text-gray-500">{tr("administration.error", "L'opération a échoué. Réessayez.")}</p> : <Loading />}</div>
        ) : (
          <dl className="mt-4 grid gap-4 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-[0.6875rem] font-bold uppercase tracking-wider text-gray-500">{tr("administration.aiModel", "Modèle de phrases")}</dt>
              <dd className="mt-1 break-all font-semibold text-gray-900">{info.encoder === "hashing" ? tr("administration.aiLexical", "Comparaison lexicale") : info.encoder}</dd>
              {info.degraded && <dd className="mt-1 text-xs text-brand-red">{info.detail}</dd>}
            </div>
            <div>
              <dt className="text-[0.6875rem] font-bold uppercase tracking-wider text-gray-500">{tr("administration.aiIndexed", "Éléments comparés")}</dt>
              <dd className="mt-1 text-gray-700">
                {tr("administration.aiIndexedDetail", "{reference} claims de référence · {fact_check} articles · {claim} signaux")
                  .replace("{reference}", String(info.indexed.reference))
                  .replace("{fact_check}", String(info.indexed.fact_check))
                  .replace("{claim}", String(info.indexed.claim))}
              </dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="text-[0.6875rem] font-bold uppercase tracking-wider text-gray-500">{tr("administration.aiClassifiers", "Classifieurs")}</dt>
              {!info.classifiers ? (
                <dd className="mt-1 text-gray-600">
                  {tr("administration.aiNotTrained", "Aucun classifieur entraîné : lancez « python -m scripts.train_ai_models » sur le serveur.")}
                </dd>
              ) : (
                <>
                  {!info.classifiers.compatible && (
                    <dd className="mt-1 text-xs text-brand-red">
                      {tr("administration.aiIncompatible", "Entraînés avec un autre modèle de phrases : relancez l'entraînement.")}
                    </dd>
                  )}
                  <dd className="mt-2 flex flex-wrap gap-2">
                    {Object.entries(info.classifiers.heads).map(([name, head]) => {
                      const [key, fallback] = HEAD_LABELS[name] ?? [name, name];
                      return (
                        <span key={name} className="inline-flex items-center gap-2 rounded-full bg-gray-100 px-3 py-1 text-xs text-gray-700">
                          <span className="font-bold">{tr(key, fallback)}</span>
                          F1 {head.macro_f1.toFixed(2)}
                          <span className={`rounded-full px-2 py-0.5 text-[0.625rem] font-bold ${head.reliable ? "bg-green-100 text-green-800" : "bg-gray-300 text-gray-700"}`}>
                            {head.reliable ? tr("administration.aiReliable", "fiable") : tr("administration.aiUnreliable", "non fiable")}
                          </span>
                        </span>
                      );
                    })}
                  </dd>
                  {info.classifiers.trained_at && (
                    <dd className="mt-2 text-xs text-gray-500">
                      {tr("administration.aiTrainedAt", "Entraînés le")} {new Date(info.classifiers.trained_at).toLocaleString(INTL_LOCALES[language], { dateStyle: "long", timeStyle: "short" })}
                    </dd>
                  )}
                </>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-3 sm:col-span-2">
              <span className="flex-1 text-gray-700">
                {tr("administration.aiPending", "{count} signal(s) jamais analysé(s)").replace("{count}", String(info.pending_claims))}
              </span>
              <button
                type="button"
                onClick={() => void run("batch")}
                disabled={busy !== null || info.pending_claims === 0}
                className="inline-flex items-center gap-2 rounded-full bg-gray-900 px-4 py-2 text-xs font-bold text-white transition hover:bg-brand-red disabled:opacity-40"
              >
                <i className={`fa-solid ${busy === "batch" ? "fa-circle-notch animate-spin" : "fa-play"}`} aria-hidden="true" />
                {tr("administration.aiAnalyzePending", "Analyser")}
              </button>
            </div>
          </dl>
        )}
      </div>
    </div>
  );
}

export function AlertsPanel({ query, onNotice }: { query: ApiQuery<PlatformSettings>; onNotice: Notify }) {
  const tr = useTr();
  const { saving, save } = useSettingsSaver(query, onNotice);
  const [threshold, setThreshold] = useState(query.data?.alert_threshold ?? 85);
  useEffect(() => {
    if (query.data) setThreshold(query.data.alert_threshold);
  }, [query.data]);
  if (!query.data) return <Loading />;
  const changed = threshold !== query.data.alert_threshold;
  return (
    <div className="space-y-5">
      <p className="text-sm text-gray-500">
        {tr(
          "administration.alertsIntro",
          "Une alerte est levée automatiquement quand le score de risque d'un contenu atteint ce seuil. Un seuil plus bas signale davantage de contenus.",
        )}
      </p>
      <div className="rounded-lg bg-gray-50 p-5 ring-1 ring-gray-200">
        <label htmlFor="alert-threshold" className="flex items-baseline justify-between text-sm font-bold text-gray-900">
          {tr("administration.alertThreshold", "Seuil d'alerte")}
          <span className="font-display text-2xl font-extrabold text-brand-red">{threshold} %</span>
        </label>
        <input
          id="alert-threshold"
          type="range"
          min={50}
          max={100}
          step={1}
          value={threshold}
          onChange={(event) => setThreshold(Number(event.target.value))}
          className="mt-4 w-full accent-brand-red"
        />
        <div className="mt-1 flex justify-between text-[0.6875rem] text-gray-400">
          <span>50 %</span>
          <span>100 %</span>
        </div>
      </div>
      <button
        type="button"
        disabled={!changed || saving}
        onClick={() => void save({ alert_threshold: threshold })}
        className="rounded-full bg-brand-red px-5 py-2.5 text-sm font-bold text-white transition hover:opacity-90 disabled:opacity-50"
      >
        {saving ? tr("common.saving", "Enregistrement…") : tr("common.save", "Enregistrer")}
      </button>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Intégrations                                                         */
/* ------------------------------------------------------------------ */

export function IntegrationsPanel() {
  const tr = useTr();
  return (
    <div className="space-y-4 text-sm text-gray-600">
      <p>
        {tr(
          "administration.integrationsIntro",
          "Les collecteurs (X, Facebook, Telegram, flux RSS…) déposent les contenus de chaque source suivie dans la plateforme. Ils utilisent un compte de service ayant le rôle administrateur.",
        )}
      </p>
      <div className="rounded-lg bg-gray-900 p-5 font-mono text-xs leading-6 text-gray-100">
        <p className="text-gray-400"># {tr("administration.integrationsExample", "Dépôt d'une synchronisation")}</p>
        <p>POST /api/v1/contents/batch</p>
        <p>{'{ "source_id": "…", "items": [{ "external_id": "…", "text": "…", "url": "…", "shares": 120, "views": 4500 }] }'}</p>
      </div>
      <p>
        {tr(
          "administration.integrationsNote",
          "Chaque dépôt apparaît dans le journal de la source (page Sources). Les doublons sont ignorés et une erreur signalée par le collecteur marque la source en échec.",
        )}
      </p>
    </div>
  );
}

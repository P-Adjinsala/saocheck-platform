import { Link } from "react-router-dom";

import { VERDICTS_BY_KEY } from "../../constants/editorial";
import { useLanguage } from "../../context/LanguageContext";
import {
  percent,
  type Analysis,
  type CategoryPrediction,
  type KnowledgeHit,
  type KnowledgeResponse,
  type SimilarItem,
  type VerdictStatus,
} from "../../services/ai";

/*
 * Résultat de l'analyse automatique : vérifications similaires, type de manipulation, thématique,
 * verdict suggéré. Tout est présenté comme une aide : le verdict reste celui de l'équipe.
 */

/** Traduction avec repli en français tant qu'une clé manque dans les fichiers de langue. */
export function useAiText() {
  const { t } = useLanguage();
  return (key: string, fallback: string) => {
    const value = t(`ai.${key}`);
    return !value || value === `ai.${key}` ? fallback : value;
  };
}

const isExternal = (url: string | null): url is string => !!url && /^https?:\/\//i.test(url);

function VerdictBadge({ verdict, label }: { verdict: string | null; label: string | null }) {
  if (!verdict && !label) return null;
  const known = verdict ? VERDICTS_BY_KEY[verdict] : undefined;
  return (
    <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-[0.6875rem] font-bold ${known ? known.className : "bg-gray-200 text-gray-700"}`}>
      {known?.label ?? label}
    </span>
  );
}

function SimilarRow({ item }: { item: SimilarItem }) {
  const tr = useAiText();
  const strong = item.level === "strong";
  const origin = {
    reference: tr("source.reference", "Base de référence"),
    fact_check: tr("source.factCheck", "Article SaoCheck"),
    claim: tr("source.claim", "Signal de la veille"),
  }[item.type];
  const meta = [item.source && item.source !== origin ? item.source : null, item.reference, item.country, item.date].filter(Boolean);

  return (
    <li className={`rounded-lg p-4 ring-1 transition ${strong ? "bg-white ring-brand-red/30" : "bg-gray-50 ring-gray-200"}`}>
      <div className="flex flex-wrap items-center gap-2">
        <span
          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[0.6875rem] font-bold ${
            strong ? "bg-brand-light text-brand-red" : "bg-gray-200 text-gray-600"
          }`}
        >
          <i className={`fa-solid ${strong ? "fa-clone" : "fa-link"}`} aria-hidden="true" />
          {strong ? tr("alreadyVerified", "Déjà vérifié ?") : tr("related", "Sujet proche")}
        </span>
        <span className="text-[0.6875rem] font-semibold text-gray-500">{origin}</span>
        <span className="ms-auto text-xs font-bold tabular-nums text-gray-700" title={tr("similarity", "Similarité")}>
          {percent(item.similarity)} %
        </span>
      </div>
      <p className="mt-2 text-sm font-semibold leading-snug text-gray-900">{item.title}</p>
      <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1.5">
        <VerdictBadge verdict={item.verdict} label={item.verdict_label} />
        {meta.length > 0 && <span className="text-[0.6875rem] text-gray-500">{meta.join(" · ")}</span>}
        <span className="ms-auto flex items-center gap-3 text-xs font-bold">
          {item.link && (
            <Link to={item.link} className="text-gray-700 transition hover:text-brand-red">
              {item.type === "claim" ? tr("openSignal", "Ouvrir") : tr("openArticle", "Voir l'article")}
              <i className="fa-solid fa-arrow-right ms-1.5 text-[0.625rem] rtl:rotate-180" aria-hidden="true" />
            </Link>
          )}
          {isExternal(item.url) && (
            <a href={item.url} target="_blank" rel="noopener noreferrer" className="text-gray-700 transition hover:text-brand-red">
              {tr("openSource", "Source")}
              <i className="fa-solid fa-arrow-up-right-from-square ms-1.5 text-[0.625rem]" aria-hidden="true" />
            </a>
          )}
        </span>
      </div>
    </li>
  );
}

export function SimilarList({ items, loading = false }: { items: SimilarItem[] | undefined; loading?: boolean }) {
  const tr = useAiText();
  if (loading && !items) {
    return (
      <p className="flex items-center gap-2 text-sm text-gray-500">
        <i className="fa-solid fa-circle-notch animate-spin" aria-hidden="true" />
        {tr("searching", "Recherche de vérifications similaires…")}
      </p>
    );
  }
  if (!items || items.length === 0) {
    return <p className="rounded-lg bg-gray-50 p-4 text-sm text-gray-500">{tr("noMatch", "Aucune vérification proche : la rumeur semble nouvelle.")}</p>;
  }
  return (
    <ul className={`space-y-2.5 transition-opacity ${loading ? "opacity-60" : ""}`} aria-busy={loading}>
      {items.map((item) => (
        <SimilarRow key={`${item.type}:${item.id}`} item={item} />
      ))}
    </ul>
  );
}

/** Liens internes du portail (…/verifications/slug) ouverts dans le site, les autres dans un nouvel onglet. */
function internalPath(url: string): string | null {
  const match = url.match(/^https?:\/\/[^/]+(\/verifications\/[^?#\s]+)/i);
  return match ? match[1] : null;
}

function KnowledgeRow({ hit }: { hit: KnowledgeHit }) {
  const tr = useAiText();
  const origin = {
    fact_check: tr("knowledge.factCheck", "Article SaoCheck"),
    reference: tr("knowledge.reference", "Base de référence"),
    document: tr("knowledge.document", "Document de l'équipe"),
  }[hit.kind];
  const known = hit.verdict ? Object.values(VERDICTS_BY_KEY).find((item) => item.label.toLowerCase() === hit.verdict!.toLowerCase()) : undefined;
  const path = hit.url ? internalPath(hit.url) : null;
  return (
    <li className="rounded-lg bg-gray-50 p-4 ring-1 ring-gray-200">
      <div className="flex flex-wrap items-center gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-gray-200 px-2.5 py-0.5 text-[0.6875rem] font-bold text-gray-700">
          <i className="fa-solid fa-book-open" aria-hidden="true" />
          {origin}
        </span>
        {hit.verdict && (
          <span className={`rounded-full px-2.5 py-0.5 text-[0.6875rem] font-bold ${known ? known.className : "bg-gray-200 text-gray-700"}`}>
            {known?.label ?? hit.verdict}
          </span>
        )}
        <span className="ms-auto text-xs font-bold tabular-nums text-gray-700" title={tr("knowledge.score", "Pertinence")}>
          {percent(hit.score)} %
        </span>
      </div>
      <p className="mt-2 text-sm font-semibold leading-snug text-gray-900">{hit.title}</p>
      <p className="mt-1 line-clamp-3 text-xs leading-5 text-gray-600">{hit.excerpt}</p>
      {hit.url && (
        <p className="mt-2 text-xs font-bold">
          {path ? (
            <Link to={path} className="text-gray-700 transition hover:text-brand-red">
              {tr("openArticle", "Voir l'article")}
              <i className="fa-solid fa-arrow-right ms-1.5 text-[0.625rem] rtl:rotate-180" aria-hidden="true" />
            </Link>
          ) : (
            <a href={hit.url} target="_blank" rel="noopener noreferrer" className="text-gray-700 transition hover:text-brand-red">
              {tr("openSource", "Source")}
              <i className="fa-solid fa-arrow-up-right-from-square ms-1.5 text-[0.625rem]" aria-hidden="true" />
            </a>
          )}
        </p>
      )}
    </li>
  );
}

/** Résultats de la base de connaissances SaoCheck sur la Sandbox IA de Code for Africa. */
export function KnowledgeList({ data, loading = false, error = false }: { data: KnowledgeResponse | undefined; loading?: boolean; error?: boolean }) {
  const tr = useAiText();
  if (loading && !data) {
    return (
      <p className="flex items-center gap-2 text-sm text-gray-500">
        <i className="fa-solid fa-circle-notch animate-spin" aria-hidden="true" />
        {tr("knowledge.searching", "Recherche dans la base de connaissances…")}
      </p>
    );
  }
  if (error || (data && !data.available)) {
    return <p className="text-xs text-gray-500">{tr("knowledge.unavailable", "Base de connaissances CfA indisponible pour le moment.")}</p>;
  }
  if (!data || data.results.length === 0) {
    return <p className="rounded-lg bg-gray-50 p-4 text-sm text-gray-500">{tr("knowledge.none", "Rien de proche dans la base de connaissances.")}</p>;
  }
  return (
    <ul className={`space-y-2.5 transition-opacity ${loading ? "opacity-60" : ""}`} aria-busy={loading}>
      {data.results.map((hit, index) => (
        <KnowledgeRow key={`${hit.url ?? hit.title}:${index}`} hit={hit} />
      ))}
    </ul>
  );
}

function CategoryCard({ title, icon, prediction }: { title: string; icon: string; prediction: CategoryPrediction | null }) {
  const tr = useAiText();
  return (
    <div className="rounded-lg bg-gray-50 p-4 ring-1 ring-gray-200">
      <p className="flex items-center gap-2 text-[0.6875rem] font-bold uppercase tracking-wider text-gray-500">
        <i className={`fa-solid ${icon}`} aria-hidden="true" />
        {title}
      </p>
      {prediction ? (
        <>
          <div className="mt-2 flex items-baseline justify-between gap-3">
            <p className="text-sm font-bold text-gray-900">{prediction.label}</p>
            <span className="text-xs font-bold tabular-nums text-gray-700">{percent(prediction.probability)} %</span>
          </div>
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-gray-200" aria-hidden="true">
            <div className="h-full rounded-full bg-brand-red" style={{ width: `${percent(prediction.probability)}%` }} />
          </div>
          {!prediction.reliable && (
            <p className="mt-2 text-[0.6875rem] font-semibold text-gray-500">{tr("indicative", "Indice seulement : modèle encore peu fiable.")}</p>
          )}
          {prediction.alternatives.length > 0 && (
            <p className="mt-2 text-[0.6875rem] text-gray-500">
              {tr("alternatives", "Sinon")} :{" "}
              {prediction.alternatives.map((item) => `${item.label} (${percent(item.probability)} %)`).join(", ")}
            </p>
          )}
        </>
      ) : (
        <p className="mt-2 text-sm text-gray-500">{tr("notTrained", "Classifieur non entraîné.")}</p>
      )}
    </div>
  );
}

function VerdictSuggestion({ status, prediction }: { status: VerdictStatus; prediction: CategoryPrediction | null }) {
  const tr = useAiText();
  if (status === "enabled" && prediction) {
    return (
      <div className="rounded-lg bg-white p-4 ring-1 ring-gray-300">
        <div className="flex flex-wrap items-center gap-3">
          <span className="text-[0.6875rem] font-bold uppercase tracking-wider text-gray-500">{tr("verdictTitle", "Verdict suggéré")}</span>
          <span className="rounded-full bg-gray-900 px-3 py-1 text-xs font-bold text-white">{prediction.label}</span>
          <span className="text-xs font-bold tabular-nums text-gray-700">{percent(prediction.probability)} %</span>
        </div>
        <p className="mt-2 text-[0.6875rem] text-gray-500">{tr("verdictWarning", "Suggestion du modèle à partir du seul texte : le verdict reste celui de l'équipe.")}</p>
      </div>
    );
  }
  const reasons: Record<VerdictStatus, string> = {
    enabled: "",
    disabled: tr("verdictDisabled", "désactivé par l'administration."),
    unreliable: tr("verdictUnreliable", "désactivé, le modèle n'est pas encore assez fiable."),
    untrained: tr("verdictUntrained", "aucun modèle entraîné pour l'instant."),
  };
  return (
    <p className="flex items-start gap-2 rounded-lg bg-gray-50 px-4 py-3 text-xs text-gray-500 ring-1 ring-gray-200">
      <i className="fa-solid fa-scale-balanced mt-0.5" aria-hidden="true" />
      <span>
        <span className="font-bold text-gray-700">{tr("verdictTitle", "Verdict suggéré")}</span> : {reasons[status]}
      </span>
    </p>
  );
}

export default function AnalysisPanel({
  analysis,
  onReanalyze,
  busy = false,
}: {
  analysis: Analysis;
  onReanalyze?: () => void;
  busy?: boolean;
}) {
  const tr = useAiText();
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-3">
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gray-900 text-white">
          <i className="fa-solid fa-brain text-sm" aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="font-display text-base font-bold text-gray-900">{tr("title", "Analyse automatique")}</h3>
          <p className="text-[0.6875rem] text-gray-500">{tr("subtitle", "Aide à la vérification : rien n'est publié ni décidé automatiquement.")}</p>
        </div>
        {onReanalyze && (
          <button
            type="button"
            onClick={onReanalyze}
            disabled={busy}
            className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-xs font-bold text-gray-700 ring-1 ring-gray-300 transition hover:ring-gray-900 disabled:opacity-50"
          >
            <i className={`fa-solid ${busy ? "fa-circle-notch animate-spin" : "fa-rotate"}`} aria-hidden="true" />
            {busy ? tr("analyzing", "Analyse…") : tr("reanalyze", "Relancer l'analyse")}
          </button>
        )}
      </div>

      {analysis.degraded && (
        <p className="rounded-lg bg-gray-50 px-4 py-3 text-xs text-gray-500 ring-1 ring-gray-200">
          <i className="fa-solid fa-triangle-exclamation me-1.5" aria-hidden="true" />
          {tr("degraded", "Mode dégradé : comparaison lexicale, le modèle CamemBERT n'est pas installé sur le serveur.")}
        </p>
      )}

      <section>
        <h4 className="mb-2.5 text-[0.6875rem] font-bold uppercase tracking-wider text-gray-500">{tr("similarTitle", "Vérifications similaires")}</h4>
        <SimilarList items={analysis.matches} />
      </section>

      <div className="grid gap-3 sm:grid-cols-2">
        <CategoryCard title={tr("typeTitle", "Type de manipulation probable")} icon="fa-masks-theater" prediction={analysis.manipulation} />
        <CategoryCard title={tr("themeTitle", "Thématique probable")} icon="fa-tag" prediction={analysis.thematique} />
      </div>

      <VerdictSuggestion status={analysis.verdict_status} prediction={analysis.verdict} />
    </div>
  );
}

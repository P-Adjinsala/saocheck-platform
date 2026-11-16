import { useState, type ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import { useTr } from "../../components/editor/useTr";
import AppShell from "../../components/layout/AppShell";
import { useAuth } from "../../context/AuthContext";
import { isApiError } from "../../services/api";
import {
  inboxApi,
  useInbox,
  type ContactItem,
  type ErrorReportItem,
  type InboxItem,
  type InboxKind,
  type InboxStatus,
  type SubmissionItem,
  type TopicItem,
} from "../../services/inbox";
import { downloadProtectedFile } from "../../services/team";
import { useRelativeTime } from "./useRelativeTime";

/*
 * Boîte de réception : ce que le public envoie depuis le portail.
 * Chaque envoi suit un statut (nouveau → en cours → traité ou écarté) ; une information à vérifier
 * peut être transformée en signal de la veille, avec son lien et ses pièces jointes.
 */

const STATUSES: InboxStatus[] = ["new", "in_progress", "processed", "rejected"];

const STATUS_STYLE: Record<InboxStatus, string> = {
  new: "bg-brand-light text-brand-red",
  in_progress: "bg-amber-50 text-amber-700",
  processed: "bg-green-50 text-green-700",
  rejected: "bg-gray-100 text-gray-500",
};

const PROBLEM_TYPES: Record<string, string> = {
  "erreur-factuelle": "Erreur factuelle",
  "chiffres-donnees": "Chiffres ou données",
  attribution: "Attribution d'une citation",
  "lien-reference": "Lien ou référence",
  "information-omise": "Information omise",
  contexte: "Contexte",
  verdict: "Verdict contesté",
  autre: "Autre",
};

const CONTACT_CATEGORIES: Record<string, string> = {
  editorial: "Question éditoriale",
  institutionnel: "Demande institutionnelle",
  partenariat: "Partenariat",
  formation: "Formation",
  signalement: "Signalement",
  correction: "Correction",
};

const card = "rounded-xl bg-white p-5 ring-1 ring-gray-200 sm:p-6";

function Detail({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <dt className="text-[0.625rem] font-bold uppercase tracking-widest text-gray-400">{label}</dt>
      <dd className="mt-1 whitespace-pre-line text-sm leading-6 text-gray-800">{children}</dd>
    </div>
  );
}

function ExternalLink({ href }: { href: string }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer nofollow" className="break-all font-semibold text-brand-red hover:underline">
      {href}
    </a>
  );
}

export default function InboxPage() {
  const tr = useTr();
  const navigate = useNavigate();
  const { hasRole } = useAuth();
  const relativeTime = useRelativeTime();
  // Les messages de contact sont réservés aux éditeurs et au rédacteur en chef (données personnelles).
  const canReadContact = hasRole("mediaEditor", "seniorFactChecker", "administrator");

  const tabs: { id: InboxKind; label: string; icon: string }[] = [
    { id: "submissions", label: tr("inbox.tabs.submissions", "Informations à vérifier"), icon: "fa-paper-plane" },
    { id: "error-reports", label: tr("inbox.tabs.errors", "Signalements d'erreur"), icon: "fa-flag" },
    { id: "topic-suggestions", label: tr("inbox.tabs.topics", "Sujets proposés"), icon: "fa-lightbulb" },
    ...(canReadContact ? [{ id: "contact-messages" as const, label: tr("inbox.tabs.contact", "Messages de contact"), icon: "fa-envelope" }] : []),
  ];

  const statusLabel = (status: InboxStatus) =>
    ({
      new: tr("inbox.status.new", "Nouveau"),
      in_progress: tr("inbox.status.inProgress", "En cours"),
      processed: tr("inbox.status.processed", "Traité"),
      rejected: tr("inbox.status.rejected", "Écarté"),
    })[status];

  const [kind, setKind] = useState<InboxKind>("submissions");
  const [status, setStatus] = useState<InboxStatus | "all">("new");
  const [openId, setOpenId] = useState<string | null>(null);
  const [notice, setNotice] = useState<{ text: string; tone?: "error"; action?: { label: string; run: () => void } } | null>(null);
  const [busy, setBusy] = useState(false);

  const query = useInbox<InboxItem>(kind, status);
  const items = query.data?.items ?? [];

  const failure = (error: unknown) =>
    setNotice({
      tone: "error",
      text: isApiError(error, 403)
        ? tr("inbox.forbidden", "Votre rôle ne permet pas cette action.")
        : isApiError(error, 409)
          ? error.message
          : tr("inbox.failed", "L'opération a échoué. Réessayez dans un instant."),
    });

  async function changeStatus(item: InboxItem, next: InboxStatus) {
    setBusy(true);
    try {
      await inboxApi.setStatus(kind, item.id, next);
      query.reload();
      setNotice({ text: `${tr("inbox.statusChanged", "Statut mis à jour")} : ${statusLabel(next)}` });
    } catch (error) {
      failure(error);
    } finally {
      setBusy(false);
    }
  }

  async function toClaim(item: SubmissionItem) {
    setBusy(true);
    try {
      const claim = await inboxApi.toClaim(item.id);
      query.reload();
      setNotice({
        text: tr("inbox.claimCreated", "Signal {reference} créé dans la veille.").replace("{reference}", claim.reference),
        action: { label: tr("inbox.analyse", "Analyser"), run: () => navigate(`/investigations?claim=${encodeURIComponent(claim.id)}`) },
      });
    } catch (error) {
      failure(error);
    } finally {
      setBusy(false);
    }
  }

  async function download(item: SubmissionItem, file: SubmissionItem["files"][number]) {
    try {
      await downloadProtectedFile(inboxApi.fileUrl(item.id, file.id), file.original_name);
    } catch (error) {
      failure(error);
    }
  }

  /** Titre et aperçu d'un envoi, selon son type. */
  function summary(item: InboxItem): { title: string; preview: string; from: string } {
    switch (kind) {
      case "submissions": {
        const it = item as SubmissionItem;
        return { title: it.claim || it.url || tr("inbox.filesOnly", "Pièces jointes"), preview: it.reason ?? "", from: it.name };
      }
      case "error-reports": {
        const it = item as ErrorReportItem;
        return { title: PROBLEM_TYPES[it.problem_type] ?? it.problem_type, preview: it.explanation, from: it.name ?? tr("inbox.anonymous", "Anonyme") };
      }
      case "topic-suggestions": {
        const it = item as TopicItem;
        return { title: it.topic, preview: it.reason, from: it.name ?? tr("inbox.anonymous", "Anonyme") };
      }
      default: {
        const it = item as ContactItem;
        return { title: it.subject, preview: it.message, from: it.name };
      }
    }
  }

  function details(item: InboxItem): ReactNode {
    switch (kind) {
      case "submissions": {
        const it = item as SubmissionItem;
        return (
          <>
            {it.claim && <Detail label={tr("inbox.claim", "Information")}>{it.claim}</Detail>}
            {it.url && (
              <Detail label={tr("inbox.link", "Lien")}>
                <ExternalLink href={it.url} />
              </Detail>
            )}
            {(it.platform || it.approximate_date) && (
              <Detail label={tr("inbox.where", "Plateforme et date")}>{[it.platform, it.approximate_date].filter(Boolean).join(" · ")}</Detail>
            )}
            {it.reason && <Detail label={tr("inbox.reason", "Pourquoi un doute")}>{it.reason}</Detail>}
            {it.extra && <Detail label={tr("inbox.extra", "Précisions")}>{it.extra}</Detail>}
            {it.files.length > 0 && (
              <Detail label={tr("inbox.files", "Pièces jointes")}>
                <span className="flex flex-wrap gap-2">
                  {it.files.map((file) => (
                    <button
                      key={file.id}
                      type="button"
                      onClick={() => void download(it, file)}
                      className="inline-flex items-center gap-2 rounded-full bg-gray-100 px-3 py-1.5 text-xs font-semibold text-gray-700 transition hover:bg-gray-900 hover:text-white"
                    >
                      <i className="fa-solid fa-download text-[0.625rem]" aria-hidden="true" />
                      {file.original_name}
                    </button>
                  ))}
                </span>
              </Detail>
            )}
            <Detail label={tr("inbox.contact", "Contact")}>{[it.name, it.email, it.phone].filter(Boolean).join(" · ")}</Detail>
          </>
        );
      }
      case "error-reports": {
        const it = item as ErrorReportItem;
        return (
          <>
            <Detail label={tr("inbox.article", "Article concerné")}>
              <ExternalLink href={it.article_url} />
            </Detail>
            <Detail label={tr("inbox.explanation", "Explication")}>{it.explanation}</Detail>
            {it.source && <Detail label={tr("inbox.source", "Source proposée")}>{it.source}</Detail>}
            {(it.name || it.email) && <Detail label={tr("inbox.contact", "Contact")}>{[it.name, it.email].filter(Boolean).join(" · ")}</Detail>}
          </>
        );
      }
      case "topic-suggestions": {
        const it = item as TopicItem;
        return (
          <>
            <Detail label={tr("inbox.reason", "Pourquoi ce sujet")}>{it.reason}</Detail>
            {it.links && <Detail label={tr("inbox.links", "Liens")}>{it.links}</Detail>}
            {(it.name || it.email) && <Detail label={tr("inbox.contact", "Contact")}>{[it.name, it.email].filter(Boolean).join(" · ")}</Detail>}
          </>
        );
      }
      default: {
        const it = item as ContactItem;
        return (
          <>
            <Detail label={tr("inbox.category", "Objet")}>{CONTACT_CATEGORIES[it.category] ?? it.category}</Detail>
            <Detail label={tr("inbox.message", "Message")}>{it.message}</Detail>
            <Detail label={tr("inbox.contact", "Contact")}>
              {it.name} ·{" "}
              <a href={`mailto:${it.email}`} className="font-semibold text-brand-red hover:underline">
                {it.email}
              </a>
            </Detail>
          </>
        );
      }
    }
  }

  return (
    <AppShell>
      <div className="min-h-full bg-gray-100">
        <div className="space-y-6 px-3 py-4 md:px-4 md:py-5 lg:px-5 lg:py-6">
          <header>
            <p className="text-xs font-bold uppercase tracking-widest text-gray-500 max-sm:hidden">{tr("inbox.kicker", "Portail public")}</p>
            <h1 className="mt-1 font-display text-3xl font-extrabold tracking-tight text-gray-900 md:text-4xl max-sm:sr-only">
              {tr("inbox.title", "Boîte de réception")}
            </h1>
            <p className="mt-1.5 max-w-2xl text-sm text-gray-500">
              {tr("inbox.subtitle", "Informations à vérifier, signalements d'erreur, sujets et messages envoyés par le public depuis le portail.")}
            </p>
          </header>

          {/* Types d'envoi */}
          <div role="tablist" className="flex flex-wrap gap-2">
            {tabs.map((tab) => {
              const active = kind === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    setKind(tab.id);
                    setOpenId(null);
                  }}
                  className={`inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-bold transition duration-300 ${
                    active ? "bg-gray-900 text-white shadow-md" : "bg-white text-gray-600 ring-1 ring-gray-200 hover:text-brand-red"
                  }`}
                >
                  <i className={`fa-solid ${tab.icon} text-xs`} aria-hidden="true" />
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Statut */}
          <div className="flex flex-wrap items-center gap-2" role="group" aria-label={tr("inbox.statusFilter", "Filtrer par statut")}>
            {(["all", ...STATUSES] as (InboxStatus | "all")[]).map((value) => (
              <button
                key={value}
                type="button"
                aria-pressed={status === value}
                onClick={() => setStatus(value)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                  status === value ? "bg-brand-red text-white shadow-sm shadow-brand-red/25" : "bg-white text-gray-600 ring-1 ring-gray-200 hover:text-brand-red"
                }`}
              >
                {value === "all" ? tr("inbox.status.all", "Tous") : statusLabel(value)}
              </button>
            ))}
            {query.data && <span className="ml-auto text-xs font-semibold text-gray-500">{query.data.total} {tr("inbox.items", "envoi(s)")}</span>}
          </div>

          {notice && (
            <div
              role={notice.tone === "error" ? "alert" : "status"}
              className={`flex flex-wrap items-center justify-between gap-3 rounded-lg px-5 py-3.5 text-sm ring-1 ${
                notice.tone === "error" ? "bg-brand-light text-brand-red ring-brand-red/20" : "bg-white text-gray-800 ring-gray-200"
              }`}
            >
              <span>{notice.text}</span>
              <span className="flex items-center gap-2">
                {notice.action && (
                  <button type="button" onClick={notice.action.run} className="rounded-full bg-gray-900 px-4 py-1.5 text-xs font-bold text-white">
                    {notice.action.label}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setNotice(null)}
                  aria-label={tr("common.close", "Fermer")}
                  className="flex h-8 w-8 items-center justify-center rounded-full text-gray-400 hover:bg-gray-100 hover:text-gray-900"
                >
                  <i className="fa-solid fa-xmark" aria-hidden="true" />
                </button>
              </span>
            </div>
          )}

          {/* Liste */}
          {query.error ? (
            <div role="alert" className={`${card} text-center`}>
              <p className="font-display text-lg font-bold text-gray-900">{tr("common.loadError", "Chargement impossible")}</p>
              <button type="button" onClick={query.reload} className="mt-4 rounded-full bg-gray-900 px-5 py-2 text-sm font-bold text-white">
                {tr("common.retry", "Réessayer")}
              </button>
            </div>
          ) : query.loading ? (
            <p role="status" className={`${card} flex items-center justify-center gap-3 text-sm text-gray-500`}>
              <i className="fa-solid fa-spinner fa-spin text-brand-red" aria-hidden="true" />
              {tr("common.loading", "Chargement…")}
            </p>
          ) : items.length === 0 ? (
            <div className={`${card} text-center`}>
              <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-lg bg-brand-light text-xl text-brand-red">
                <i className="fa-regular fa-envelope-open" aria-hidden="true" />
              </span>
              <p className="mt-4 font-display text-lg font-bold text-gray-900">{tr("inbox.empty", "Rien à traiter ici")}</p>
              <p className="mt-1 text-sm text-gray-500">{tr("inbox.emptyText", "Les nouveaux envois du portail apparaîtront dans cette liste.")}</p>
            </div>
          ) : (
            <ul className={`space-y-3 transition-opacity ${query.stale ? "opacity-60" : ""}`}>
              {items.map((item) => {
                const { title, preview, from } = summary(item);
                const open = openId === item.id;
                const submission = kind === "submissions" ? (item as SubmissionItem) : null;
                return (
                  <li key={item.id} className={card}>
                    <button
                      type="button"
                      onClick={() => setOpenId(open ? null : item.id)}
                      aria-expanded={open}
                      className="flex w-full items-start gap-4 text-left"
                    >
                      <span className={`mt-0.5 shrink-0 rounded-full px-2.5 py-1 text-[0.625rem] font-bold uppercase tracking-wide ${STATUS_STYLE[item.status]}`}>
                        {statusLabel(item.status)}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-display text-base font-bold text-gray-900">{title}</span>
                        {preview && !open && <span className="mt-1 block truncate text-sm text-gray-500">{preview}</span>}
                        <span className="mt-1 block text-xs text-gray-400">
                          {from} · {relativeTime(item.created_at)}
                          {submission?.files.length ? ` · ${submission.files.length} ${tr("inbox.attachments", "pièce(s) jointe(s)")}` : ""}
                        </span>
                      </span>
                      <i className={`fa-solid fa-chevron-down mt-1 text-xs text-gray-400 transition ${open ? "rotate-180" : ""}`} aria-hidden="true" />
                    </button>

                    {open && (
                      <div className="mt-5 border-t border-gray-100 pt-5">
                        <dl className="grid gap-4 sm:grid-cols-2">{details(item)}</dl>
                        <div className="mt-5 flex flex-wrap items-center gap-2">
                          {submission &&
                            (submission.claim_id ? (
                              <button
                                type="button"
                                onClick={() => navigate(`/investigations?claim=${encodeURIComponent(submission.claim_id!)}`)}
                                className="inline-flex items-center gap-2 rounded-full bg-gray-900 px-4 py-2 text-xs font-bold text-white"
                              >
                                <i className="fa-solid fa-magnifying-glass" aria-hidden="true" />
                                {tr("inbox.openSignal", "Ouvrir le signal")}
                              </button>
                            ) : (
                              <button
                                type="button"
                                disabled={busy}
                                onClick={() => void toClaim(submission)}
                                className="inline-flex items-center gap-2 rounded-full bg-brand-red px-4 py-2 text-xs font-bold text-white shadow-sm shadow-brand-red/25 disabled:opacity-60"
                              >
                                <i className="fa-solid fa-satellite-dish" aria-hidden="true" />
                                {tr("inbox.toClaim", "Créer un signal à vérifier")}
                              </button>
                            ))}
                          <label className="ml-auto inline-flex items-center gap-2 text-xs font-semibold text-gray-600">
                            {tr("inbox.statusLabel", "Statut")}
                            <select
                              value={item.status}
                              disabled={busy}
                              onChange={(event) => void changeStatus(item, event.target.value as InboxStatus)}
                              className="rounded-full border border-transparent bg-gray-100 px-3 py-2 text-xs font-bold text-gray-800 outline-none focus:ring-2 focus:ring-brand-red/20"
                            >
                              {STATUSES.map((value) => (
                                <option key={value} value={value}>
                                  {statusLabel(value)}
                                </option>
                              ))}
                            </select>
                          </label>
                        </div>
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>
    </AppShell>
  );
}

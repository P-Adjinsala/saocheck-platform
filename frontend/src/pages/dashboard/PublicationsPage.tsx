import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import AppShell from "../../components/layout/AppShell";
import { useAuth } from "../../context/AuthContext";
import { useLanguage } from "../../context/LanguageContext";
import { THEMATIQUES_BY_KEY, VERDICTS_BY_KEY } from "../../constants/editorial";
import { isApiError } from "../../services/api";
import { factChecksApi, publicationsApi } from "../../services/editorial";
import PublicationEditor from "./publications/PublicationEditor";
import { fromFactCheck, fromFactCheckSummary, fromPublication, toFactCheckInput, toPublicationInput } from "./publications/apiMapping";
import {
  STATUS_ORDER,
  TYPE_ORDER,
  createPublication,
  kindOf,
  readingMinutes,
  type Publication,
  type PubStatus,
  type PubType,
} from "./publications/model";
import { SavedButActionFailed, canDelete, canEdit, workflowActions, type WorkflowAction } from "./publications/workflow";

/* ================================================================== */
/* Configuration                                                       */
/* ================================================================== */

type SortKey = "recent" | "title" | "duration";
type View = "grid" | "list";

// Une teinte de la charte par type (couverture, pastilles).
const TYPE_STYLE: Record<PubType, { icon: string; cover: string; chip: string }> = {
  verification: { icon: "fa-circle-check", cover: "from-gray-900 via-red-900 to-brand-red", chip: "bg-gray-900 text-white" },
  article: { icon: "fa-newspaper", cover: "from-brand-red via-red-700 to-red-900", chip: "bg-brand-light text-brand-red" },
  cours: { icon: "fa-graduation-cap", cover: "from-red-900 via-red-950 to-gray-900", chip: "bg-red-100 text-red-900" },
  rapport: { icon: "fa-chart-column", cover: "from-gray-800 via-gray-900 to-black", chip: "bg-gray-900 text-white" },
};


const STATUS_STYLE: Record<PubStatus, { icon: string; chip: string; dot: string; bar: string }> = {
  draft: { icon: "fa-pen-ruler", chip: "bg-gray-100 text-gray-700", dot: "bg-gray-400", bar: "bg-gray-400" },
  review: { icon: "fa-user-pen", chip: "bg-amber-50 text-amber-700", dot: "bg-amber-500", bar: "bg-amber-500" },
  published: { icon: "fa-globe", chip: "bg-green-50 text-green-700", dot: "bg-green-500", bar: "bg-green-500" },
  archived: { icon: "fa-box-archive", chip: "bg-gray-100 text-gray-500", dot: "bg-gray-300", bar: "bg-gray-300" },
};

const field =
  "w-full rounded-lg border border-transparent bg-gray-100 px-4 py-3 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:bg-white focus:ring-2 focus:ring-brand-red/20";

const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("") || "SC";

/* ================================================================== */
/* Éléments réutilisables                                              */
/* ================================================================== */

function Chip({ className, children }: { className: string; children: ReactNode }) {
  return <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-[0.6875rem] font-bold ${className}`}>{children}</span>;
}

/* ================================================================== */
/* Page                                                                */
/* ================================================================== */

/** Types proposés par « Nouvelle publication », avec la structure de rédaction de chacun. */
const NEW_TYPES: { type: PubType; hintKey: string; hint: string }[] = [
  {
    type: "verification",
    hintKey: "publications.newHint.verification",
    hint: "Un texte libre, le verdict, les sources et l'affirmation vérifiée.",
  },
  {
    type: "article",
    hintKey: "publications.newHint.article",
    hint: "Un texte avec intertitres, images, tableaux, graphiques et vidéos.",
  },
  {
    type: "cours",
    hintKey: "publications.newHint.cours",
    hint: "Une présentation, puis des modules, avec une rubrique et une icône.",
  },
  {
    type: "rapport",
    hintKey: "publications.newHint.rapport",
    hint: "Un document long : texte, images, tableaux et graphiques.",
  },
];

export default function PublicationsPage() {
  const { t, language } = useLanguage();

  // Traduction avec repli : affiche le texte français si la clé manque.
  const tr = (key: string, fallback: string) => {
    const value = t(key);
    return !value || value === key ? fallback : value;
  };

  const typeLabel = (type: PubType) =>
    ({
      verification: tr("publications.types.verification", "Vérification"),
      article: tr("publications.types.article", "Article"),
      cours: tr("publications.types.cours", "Cours"),
      rapport: tr("publications.types.rapport", "Rapport"),
    })[type];

  const statusLabel = (status: PubStatus) =>
    ({
      draft: tr("publications.status.draft", "Brouillon"),
      review: tr("publications.status.review", "En relecture"),
      published: tr("publications.status.published", "Publié"),
      archived: tr("publications.status.archived", "Archivé"),
    })[status];

  // Noms des champs manquants renvoyés par l'API avant une publication.
  const missingLabel = (key: string) =>
    ({
      verdict: tr("editor.check.verdict", "Verdict choisi"),
      thematique: tr("editor.thematique", "Thématique"),
      title: tr("editor.check.title", "Titre renseigné"),
      excerpt: tr("editor.check.summary", "Résumé pour les cartes"),
      summary: tr("editor.check.summary", "Résumé pour les cartes"),
      claim_statement: tr("editor.check.claim", "Affirmation vérifiée"),
      context: tr("editor.check.context", "Contexte"),
      process: tr("editor.check.process", "Démarche de vérification"),
      sources: tr("editor.check.sources", "Au moins une source"),
      conclusion: tr("editor.check.conclusion", "Conclusion"),
      author: tr("editor.check.factChecker", "Fact-checker renseigné"),
      image_alt: tr("editor.check.image", "Texte alternatif de l'image"),
      intro: tr("editor.check.intro", "Introduction"),
      blocks: tr("editor.check.modules", "Au moins un module rédigé"),
      body: tr("editor.check.body", "Corps de l'article"),
    })[key] ?? key;

  /** Message lisible pour une erreur de l'API. */
  function describe(error: unknown): string {
    if (isApiError(error)) {
      const detail = error.detail as { missing?: string[] } | null;
      if (detail && typeof detail === "object" && Array.isArray(detail.missing)) {
        return `${error.message} : ${detail.missing.map(missingLabel).join(", ")}.`;
      }
      if (error.status === 0) return tr("publications.err.network", "Le serveur est injoignable. Vérifiez votre connexion.");
      if (error.status === 422 && Array.isArray(error.detail)) {
        return tr("publications.err.invalid", "Certaines informations ne sont pas valides. Vérifiez les champs saisis.");
      }
      return error.message;
    }
    return tr("publications.err.generic", "L'opération a échoué. Réessayez dans un instant.");
  }

  /* ---------- État ---------- */
  const { user } = useAuth();
  const [items, setItems] = useState<Publication[]>([]);
  const [loadState, setLoadState] = useState<"loading" | "ready" | "error">("loading");
  const [query, setQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState<PubType | "all">("all");
  const [statusFilter, setStatusFilter] = useState<PubStatus | "all">("all");
  const [sort, setSort] = useState<SortKey>("recent");
  const [view, setView] = useState<View>("grid");
  const [editing, setEditing] = useState<{ pub: Publication; isNew: boolean } | null>(null);
  const [choosingType, setChoosingType] = useState(false);
  const [toConfirm, setToConfirm] = useState<Publication | null>(null);
  const [noteFor, setNoteFor] = useState<{ pub: Publication; action: WorkflowAction } | null>(null);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState<{ message: string; tone?: "error" } | null>(null);
  const [menuFor, setMenuFor] = useState<string | null>(null);

  // Vérifications et autres publications, lues ensemble (100 dernières de chaque).
  const load = useCallback(async () => {
    try {
      const [factChecks, publications] = await Promise.all([factChecksApi.list(), publicationsApi.list()]);
      setItems([...factChecks.items.map(fromFactCheckSummary), ...publications.items.map(fromPublication)]);
      setLoadState("ready");
    } catch {
      setLoadState("error");
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const actionsOf = (p: Publication) => workflowActions(p, user, tr);
  const nextOf = (p: Publication): WorkflowAction | undefined => actionsOf(p)[0];

  const searchRef = useRef<HTMLInputElement>(null);

  const dateFmt = useMemo(() => new Intl.DateTimeFormat(language, { day: "numeric", month: "short", year: "numeric" }), [language]);
  const numberFmt = useMemo(() => new Intl.NumberFormat(language), [language]);
  const fmtDate = (iso: string) => dateFmt.format(new Date(iso));

  /* ---------- Raccourcis clavier : « / » recherche, Échap ferme ---------- */
  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      const target = event.target as HTMLElement;
      const typing = ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName);
      if (event.key === "/" && !typing && !editing) {
        event.preventDefault();
        searchRef.current?.focus();
      }
      if (event.key === "Escape" && !editing) {
        setToConfirm(null);
        setMenuFor(null);
      }
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [editing]);

  // Ferme le menu d'actions au clic extérieur.
  useEffect(() => {
    if (!menuFor) return;
    const close = () => setMenuFor(null);
    document.addEventListener("click", close);
    return () => document.removeEventListener("click", close);
  }, [menuFor]);

  // Le message disparaît seul.
  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 6000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  /* ---------- Données dérivées ---------- */
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = items.filter(
      (p) =>
        (typeFilter === "all" || p.type === typeFilter) &&
        (statusFilter === "all" || p.status === statusFilter) &&
        (!q || `${p.title} ${p.summary} ${p.author} ${THEMATIQUES_BY_KEY[p.thematique]?.label ?? ""}`.toLowerCase().includes(q)),
    );
    return [...list].sort((a, b) =>
      sort === "title" ? a.title.localeCompare(b.title) : sort === "duration" ? readingMinutes(b) - readingMinutes(a) : b.updatedAt.localeCompare(a.updatedAt),
    );
  }, [items, query, typeFilter, statusFilter, sort]);

  const countByStatus = (s: PubStatus) => items.filter((p) => p.status === s).length;
  const countByType = (ty: PubType) => items.filter((p) => p.type === ty).length;
  const totalViews = items.reduce((sum, p) => sum + p.views, 0);

  const featured = [...items].filter((p) => p.status === "published").sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))[0];
  const reviewQueue = items.filter((p) => p.status === "review").sort((a, b) => a.updatedAt.localeCompare(b.updatedAt));
  const hasFilters = query !== "" || typeFilter !== "all" || statusFilter !== "all";

  useEffect(() => {
    if (!choosingType) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setChoosingType(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [choosingType]);

  /* ---------- Actions ---------- */
  const upsert = (saved: Publication) =>
    setItems((prev) => (prev.some((x) => x.id === saved.id) ? prev.map((x) => (x.id === saved.id ? saved : x)) : [saved, ...prev]));

  /** Contenu complet d'une vérification (la liste ne contient que l'essentiel). */
  async function complete(p: Publication): Promise<Publication> {
    return p.partial ? fromFactCheck(await factChecksApi.get(p.id)) : p;
  }

  /** « Nouvelle publication » : le rédacteur choisit d'abord le type, l'espace de rédaction suit sa structure. */
  function openNew() {
    setChoosingType(true);
  }

  function startNew(type: PubType) {
    const author = user?.full_name ?? "";
    const pub = createPublication(type, author);
    setChoosingType(false);
    setEditing({ pub: type === "verification" ? { ...pub, verifiedBy: author } : pub, isNew: true });
  }

  async function openEdit(p: Publication) {
    try {
      setEditing({ pub: await complete(p), isNew: false });
    } catch (error) {
      setToast({ message: describe(error), tone: "error" });
    }
  }

  /** Exécute une action du circuit sur une publication enregistrée. */
  async function applyAction(p: Publication, action: WorkflowAction, actionNote?: string): Promise<Publication> {
    if (kindOf(p.type) === "factcheck" && action.factCheck) {
      return fromFactCheck(await factChecksApi.transition(p.id, action.factCheck, actionNote));
    }
    if (action.status) return fromPublication(await publicationsApi.setStatus(p.id, action.status));
    return p;
  }

  async function handleSave(pub: Publication, action: WorkflowAction | null) {
    let saved: Publication;
    try {
      if (kindOf(pub.type) === "factcheck") {
        const input = toFactCheckInput(pub);
        const record = pub.id ? await factChecksApi.update(pub.id, input) : await factChecksApi.create({ ...input, title: pub.title.trim() });
        saved = fromFactCheck(record);
      } else {
        const input = toPublicationInput(pub);
        const record = pub.id
          ? await publicationsApi.update(pub.id, input)
          : await publicationsApi.create({ ...input, type: pub.type as Exclude<PubType, "verification">, title: pub.title.trim() });
        saved = fromPublication(record);
      }
    } catch (error) {
      throw new Error(describe(error));
    }
    upsert(saved);

    if (action) {
      try {
        saved = await applyAction(saved, action);
        upsert(saved);
      } catch (error) {
        // Le contenu est enregistré ; seule l'action a été refusée (contenu incomplet, droits…).
        throw new SavedButActionFailed(describe(error), saved);
      }
    }

    setEditing(null);
    setToast({
      message: action
        ? `« ${saved.title} » → ${statusLabel(saved.status)}`
        : pub.id
          ? tr("publications.toastSaved", "Modifications enregistrées.")
          : tr("publications.toastCreated", "Publication créée."),
    });
  }

  async function runAction(p: Publication, action: WorkflowAction, actionNote?: string) {
    if (action.noteRequired && actionNote === undefined) {
      setNote("");
      setNoteFor({ pub: p, action });
      return;
    }
    setBusy(true);
    try {
      const saved = await applyAction(p, action, actionNote);
      upsert(saved);
      setNoteFor(null);
      setToast({ message: `« ${p.title} » → ${statusLabel(saved.status)}` });
    } catch (error) {
      setToast({ message: describe(error), tone: "error" });
      // Contenu incomplet : on ouvre l'éditeur pour le compléter.
      if (isApiError(error, 422) && canEdit(p, user)) void openEdit(p);
    } finally {
      setBusy(false);
    }
  }

  async function duplicate(p: Publication) {
    try {
      const full = await complete(p);
      const copy: Publication = {
        ...full,
        id: "",
        stage: undefined,
        status: "draft",
        slug: "",
        publishedAt: undefined,
        corrections: [],
        title: `${full.title} (${tr("publications.copySuffix", "copie")})`,
      };
      await handleSave(copy, null);
      setToast({ message: tr("publications.toastDuplicated", "Copie créée en brouillon.") });
    } catch (error) {
      setToast({ message: error instanceof Error ? error.message : describe(error), tone: "error" });
    }
  }

  async function confirmDelete() {
    if (!toConfirm) return;
    const removed = toConfirm;
    setBusy(true);
    try {
      if (kindOf(removed.type) === "factcheck") await factChecksApi.remove(removed.id);
      else await publicationsApi.remove(removed.id);
      setItems((prev) => prev.filter((p) => p.id !== removed.id));
      setToast({ message: tr("publications.toastDeleted", "Publication supprimée.") });
    } catch (error) {
      setToast({ message: describe(error), tone: "error" });
    } finally {
      setBusy(false);
      setToConfirm(null);
    }
  }

  function resetFilters() {
    setQuery("");
    setTypeFilter("all");
    setStatusFilter("all");
  }

  /* ---------- Menu d'actions d'une publication ---------- */
  function ActionMenu({ p, dark = false }: { p: Publication; dark?: boolean }) {
    return (
      <div className="relative">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setMenuFor(menuFor === p.id ? null : p.id);
          }}
          aria-haspopup="menu"
          aria-expanded={menuFor === p.id}
          aria-label={tr("publications.actions.more", "Plus d'actions")}
          className={`flex h-8 w-8 items-center justify-center rounded-full transition ${
            dark ? "bg-white/15 text-white hover:bg-white/25" : "text-gray-400 hover:bg-gray-100 hover:text-gray-900"
          }`}
        >
          <i className="fa-solid fa-ellipsis-vertical" aria-hidden="true" />
        </button>
        {menuFor === p.id && (
          <div role="menu" onClick={(e) => e.stopPropagation()} className="absolute right-0 top-full z-30 mt-2 w-56 rounded-lg bg-white p-1.5 text-gray-700 shadow-xl ring-1 ring-gray-200">
            {[
              {
                icon: canEdit(p, user) ? "fa-pen" : "fa-eye",
                label: canEdit(p, user) ? tr("publications.actions.edit", "Modifier") : tr("publications.actions.open", "Ouvrir"),
                run: () => void openEdit(p),
              },
              ...actionsOf(p).map((action) => ({ icon: action.icon, label: action.label, run: () => void runAction(p, action) })),
              { icon: "fa-copy", label: tr("publications.actions.duplicate", "Dupliquer"), run: () => void duplicate(p) },
            ].map((item) => (
              <button
                key={item.label}
                type="button"
                role="menuitem"
                onClick={() => {
                  item.run();
                  setMenuFor(null);
                }}
                className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left text-sm font-semibold transition hover:bg-gray-50"
              >
                <i className={`fa-solid ${item.icon} w-4 text-center text-gray-400`} aria-hidden="true" />
                {item.label}
              </button>
            ))}
            {canDelete(p, user) && (
              <>
                <div className="my-1 h-px bg-gray-100" />
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setToConfirm(p);
                    setMenuFor(null);
                  }}
                  className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left text-sm font-semibold text-brand-red transition hover:bg-brand-light"
                >
                  <i className="fa-solid fa-trash-can w-4 text-center" aria-hidden="true" />
                  {tr("publications.actions.delete", "Supprimer")}
                </button>
              </>
            )}
          </div>
        )}
      </div>
    );
  }

  /* ---------- Rendu ---------- */
  return (
    <AppShell>
      <div className="min-h-full bg-gray-100">
        <div className="space-y-7 px-3 py-4 md:px-4 md:py-5 lg:px-5 lg:py-6">
          {/* ============================ En-tête ============================ */}
          <header className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-gray-500 max-sm:hidden">{tr("publications.kicker", "Contenus éditoriaux")}</p>
              <h1 className="mt-1 font-display text-3xl font-extrabold tracking-tight text-gray-900 md:text-4xl max-sm:sr-only">{tr("publications.title", "Publications")}</h1>
              <p className="mt-1.5 max-w-2xl text-sm text-gray-500">
                {tr("publications.subtitle", "Rédigez, relisez et publiez les vérifications, articles, rapports et cours EMI du portail public.")}
              </p>
            </div>
            <button
              type="button"
              onClick={openNew}
              className="group inline-flex shrink-0 items-center justify-center gap-3 rounded-full bg-brand-red py-2 pl-6 pr-2 text-sm font-bold text-white shadow-lg shadow-brand-red/25 transition duration-300 hover:-translate-y-0.5 hover:shadow-xl"
            >
              {tr("publications.new", "Nouvelle publication")}
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-brand-red transition duration-300 group-hover:rotate-90">
                <i className="fa-solid fa-plus text-xs" aria-hidden="true" />
              </span>
            </button>
          </header>

          {/* ============================ Circuit éditorial ============================ */}
          <section aria-label={tr("publications.pipeline", "Circuit éditorial")} className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {STATUS_ORDER.map((s, i) => {
              const active = statusFilter === s;
              const count = countByStatus(s);
              return (
                <button
                  key={s}
                  type="button"
                  onClick={() => setStatusFilter(active ? "all" : s)}
                  aria-pressed={active}
                  className={`group relative overflow-hidden rounded-xl p-5 text-left transition duration-300 hover:-translate-y-1 hover:shadow-xl ${
                    active ? "bg-gray-900 text-white shadow-lg" : "bg-white ring-1 ring-gray-200"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span
                      className={`flex h-10 w-10 items-center justify-center rounded-lg transition ${
                        active ? "bg-white/15 text-white" : `${STATUS_STYLE[s].chip} group-hover:scale-110`
                      }`}
                    >
                      <i className={`fa-solid ${STATUS_STYLE[s].icon}`} aria-hidden="true" />
                    </span>
                    {i < STATUS_ORDER.length - 1 && (
                      <i className={`fa-solid fa-arrow-right hidden text-xs lg:block ${active ? "text-white/40" : "text-gray-300"}`} aria-hidden="true" />
                    )}
                  </div>
                  <p className={`mt-4 text-sm font-semibold ${active ? "text-white/80" : "text-gray-500"}`}>{statusLabel(s)}</p>
                  <p className="font-display text-4xl font-extrabold tracking-tight">{count}</p>
                  <div className={`mt-3 h-1.5 overflow-hidden rounded-full ${active ? "bg-white/15" : "bg-gray-100"}`}>
                    <div className={`h-full rounded-full transition-all duration-700 ${STATUS_STYLE[s].bar}`} style={{ width: `${items.length ? (count / items.length) * 100 : 0}%` }} />
                  </div>
                </button>
              );
            })}
          </section>

          {/* ============================ À la une + file de relecture ============================ */}
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
            {featured ? (
              <article className={`relative overflow-hidden rounded-xl bg-gradient-to-br ${TYPE_STYLE[featured.type].cover} p-7 text-white shadow-lg sm:p-8`}>
                <i className={`fa-solid ${TYPE_STYLE[featured.type].icon} pointer-events-none absolute -bottom-8 -right-4 text-[11rem] text-white/10`} aria-hidden="true" />
                <span className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full border border-white/10" />
                <div className="relative flex items-start justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <Chip className="bg-white text-brand-red">
                      <i className="fa-solid fa-star" aria-hidden="true" />
                      {tr("publications.featured", "À la une")}
                    </Chip>
                    <Chip className="bg-white/15 text-white ring-1 ring-white/25">{typeLabel(featured.type)}</Chip>
                    {featured.type === "verification" && VERDICTS_BY_KEY[featured.verdict] && (
                      <Chip className={VERDICTS_BY_KEY[featured.verdict].className}>{VERDICTS_BY_KEY[featured.verdict].label}</Chip>
                    )}
                  </div>
                  <ActionMenu p={featured} dark />
                </div>
                <h2 className="relative mt-6 max-w-xl font-display text-2xl font-extrabold leading-tight tracking-tight sm:text-3xl">{featured.title}</h2>
                <p className="relative mt-2 max-w-xl text-sm leading-relaxed text-white/80">{featured.summary}</p>
                <div className="relative mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-white/80">
                  <span className="inline-flex items-center gap-2">
                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white/20 text-[0.625rem] font-bold text-white">{initials(featured.author)}</span>
                    {featured.author}
                  </span>
                  <span>
                    <i className="fa-regular fa-calendar mr-1.5" aria-hidden="true" />
                    {fmtDate(featured.updatedAt)}
                  </span>
                  <span>
                    <i className="fa-regular fa-clock mr-1.5" aria-hidden="true" />
                    {readingMinutes(featured)} min
                  </span>
                  <span>
                    <i className="fa-regular fa-eye mr-1.5" aria-hidden="true" />
                    {numberFmt.format(featured.views)}
                  </span>
                </div>
              </article>
            ) : (
              <div className="flex items-center justify-center rounded-xl bg-white p-10 text-sm text-gray-400 ring-1 ring-gray-200">
                {tr("publications.noFeatured", "Aucune publication en ligne pour l'instant.")}
              </div>
            )}

            <section className="flex flex-col rounded-xl bg-white p-6 ring-1 ring-gray-200">
              <div className="flex items-center justify-between gap-3">
                <h2 className="font-display text-lg font-bold tracking-tight text-gray-900">{tr("publications.reviewQueue", "À relire")}</h2>
                <Chip className="bg-amber-50 text-amber-700">{reviewQueue.length}</Chip>
              </div>
              {reviewQueue.length === 0 ? (
                <p className="mt-6 flex flex-1 flex-col items-center justify-center gap-2 text-center text-sm text-gray-400">
                  <i className="fa-solid fa-mug-hot text-2xl text-gray-300" aria-hidden="true" />
                  {tr("publications.reviewEmpty", "Rien à relire, tout est à jour.")}
                </p>
              ) : (
                <ul className="mt-4 space-y-2">
                  {reviewQueue.map((p) => (
                    <li key={p.id} className="group flex items-center gap-3 rounded-lg p-2 transition hover:bg-gray-50">
                      <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br text-sm text-white ${TYPE_STYLE[p.type].cover}`}>
                        <i className={`fa-solid ${TYPE_STYLE[p.type].icon}`} aria-hidden="true" />
                      </span>
                      <button type="button" onClick={() => openEdit(p)} className="min-w-0 flex-1 text-left">
                        <p className="truncate text-sm font-semibold text-gray-900 group-hover:text-brand-red">{p.title}</p>
                        <p className="text-[0.6875rem] text-gray-400">
                          {p.author} · {fmtDate(p.updatedAt)}
                        </p>
                      </button>
                      {nextOf(p) && (
                        <button
                          type="button"
                          onClick={() => void runAction(p, nextOf(p)!)}
                          disabled={busy}
                          className="shrink-0 rounded-full bg-brand-red px-3 py-1.5 text-[0.6875rem] font-bold text-white shadow-sm transition duration-300 hover:-translate-y-0.5"
                        >
                          {nextOf(p)!.label}
                        </button>
                      )}
                    </li>
                  ))}
                </ul>
              )}
              <div className="mt-auto grid grid-cols-2 gap-3 border-t border-gray-100 pt-4">
                <div>
                  <p className="text-[0.6875rem] text-gray-400">{tr("publications.totalViews", "Lectures cumulées")}</p>
                  <p className="font-display text-xl font-extrabold text-gray-900">{numberFmt.format(totalViews)}</p>
                </div>
                <div>
                  <p className="text-[0.6875rem] text-gray-400">{tr("publications.total", "Contenus")}</p>
                  <p className="font-display text-xl font-extrabold text-gray-900">{items.length}</p>
                </div>
              </div>
            </section>
          </div>

          {/* ============================ Barre d'outils ============================ */}
          <section className="space-y-3 rounded-xl bg-white p-4 ring-1 ring-gray-200 sm:p-5">
            <div className="flex flex-col gap-3 md:flex-row md:items-center">
              <div className="relative flex-1">
                <i className="fa-solid fa-magnifying-glass pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-xs text-gray-400" aria-hidden="true" />
                <input
                  ref={searchRef}
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={tr("publications.search", "Rechercher un titre, un auteur, une thématique…")}
                  aria-label={tr("publications.search", "Rechercher un titre, un auteur, une thématique…")}
                  className={`${field} rounded-full pl-10 pr-12`}
                />
                <kbd className="pointer-events-none absolute right-4 top-1/2 hidden -translate-y-1/2 rounded-md bg-white px-1.5 py-0.5 text-[0.625rem] font-bold text-gray-400 ring-1 ring-gray-200 sm:block">/</kbd>
              </div>
              <div className="flex items-center gap-2">
                <select
                  value={sort}
                  onChange={(e) => setSort(e.target.value as SortKey)}
                  aria-label={tr("publications.sort", "Trier")}
                  className="rounded-full border border-transparent bg-gray-100 px-4 py-2.5 text-sm text-gray-700 outline-none transition focus:bg-white focus:ring-2 focus:ring-brand-red/20"
                >
                  <option value="recent">{tr("publications.sortRecent", "Plus récents")}</option>
                  <option value="title">{tr("publications.sortTitle", "Titre (A → Z)")}</option>
                  <option value="duration">{tr("publications.sortDuration", "Plus longs")}</option>
                </select>
                <div role="radiogroup" aria-label={tr("publications.view", "Affichage")} className="inline-flex rounded-full bg-gray-100 p-1">
                  {(["grid", "list"] as View[]).map((v) => (
                    <button
                      key={v}
                      type="button"
                      role="radio"
                      aria-checked={view === v}
                      aria-label={v === "grid" ? tr("publications.viewGrid", "Grille") : tr("publications.viewList", "Liste")}
                      onClick={() => setView(v)}
                      className={`flex h-9 w-9 items-center justify-center rounded-full text-sm transition ${
                        view === v ? "bg-white text-brand-red shadow-sm" : "text-gray-500 hover:text-gray-900"
                      }`}
                    >
                      <i className={`fa-solid ${v === "grid" ? "fa-grip" : "fa-list"}`} aria-hidden="true" />
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {(["all", ...TYPE_ORDER] as (PubType | "all")[]).map((ty) => {
                const active = typeFilter === ty;
                return (
                  <button
                    key={ty}
                    type="button"
                    onClick={() => setTypeFilter(ty)}
                    aria-pressed={active}
                    className={`inline-flex items-center gap-2 rounded-full px-3.5 py-2 text-xs font-bold transition duration-300 ${
                      active ? "bg-brand-red text-white shadow-sm shadow-brand-red/25" : "bg-gray-100 text-gray-600 hover:bg-brand-light hover:text-brand-red"
                    }`}
                  >
                    {ty !== "all" && <i className={`fa-solid ${TYPE_STYLE[ty].icon}`} aria-hidden="true" />}
                    {ty === "all" ? tr("publications.allTypes", "Tous les types") : typeLabel(ty)}
                    <span className={`rounded-full px-1.5 text-[0.625rem] ${active ? "bg-white/25" : "bg-white"}`}>{ty === "all" ? items.length : countByType(ty)}</span>
                  </button>
                );
              })}
              {hasFilters && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="ml-auto inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-xs font-bold text-gray-500 transition hover:bg-brand-light hover:text-brand-red"
                >
                  <i className="fa-solid fa-rotate-left" aria-hidden="true" />
                  {tr("publications.reset", "Réinitialiser")}
                </button>
              )}
            </div>
          </section>

          {/* ============================ Liste des publications ============================ */}
          <p className="text-xs font-semibold text-gray-500">
            {filtered.length} / {items.length} {tr("publications.shown", "publications affichées")}
          </p>

          {loadState !== "ready" ? (
            <div role={loadState === "error" ? "alert" : "status"} className="rounded-xl bg-white p-12 text-center ring-1 ring-gray-200">
              {loadState === "loading" ? (
                <p className="flex items-center justify-center gap-3 text-sm text-gray-500">
                  <i className="fa-solid fa-spinner fa-spin text-brand-red" aria-hidden="true" />
                  {tr("common.loading", "Chargement…")}
                </p>
              ) : (
                <>
                  <p className="font-display text-lg font-bold text-gray-900">{tr("common.loadError", "Chargement impossible")}</p>
                  <p className="mt-1 text-sm text-gray-500">
                    {tr("common.loadErrorText", "Le serveur ne répond pas pour le moment. Réessayez dans un instant.")}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setLoadState("loading");
                      void load();
                    }}
                    className="mt-5 rounded-full bg-gray-900 px-5 py-2 text-sm font-bold text-white"
                  >
                    {tr("common.retry", "Réessayer")}
                  </button>
                </>
              )}
            </div>
          ) : filtered.length === 0 ? (
            <div className="rounded-xl bg-white p-12 text-center ring-1 ring-gray-200">
              <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-lg bg-brand-light text-xl text-brand-red">
                <i className="fa-regular fa-folder-open" aria-hidden="true" />
              </span>
              <p className="mt-4 font-display text-lg font-bold text-gray-900">{tr("publications.emptyTitle", "Aucune publication")}</p>
              <p className="mt-1 text-sm text-gray-500">{tr("publications.emptyText", "Modifiez vos filtres ou créez une nouvelle publication.")}</p>
              <div className="mt-5 flex justify-center gap-2">
                {hasFilters && (
                  <button type="button" onClick={resetFilters} className="rounded-full px-4 py-2 text-sm font-bold text-gray-600 transition hover:bg-gray-100">
                    {tr("publications.reset", "Réinitialiser")}
                  </button>
                )}
                <button type="button" onClick={openNew} className="rounded-full bg-brand-red px-5 py-2 text-sm font-bold text-white shadow-md shadow-brand-red/25 transition hover:-translate-y-0.5">
                  {tr("publications.new", "Nouvelle publication")}
                </button>
              </div>
            </div>
          ) : view === "grid" ? (
            <section className="grid gap-5 md:grid-cols-2 min-[1152px]:grid-cols-3">
              {filtered.map((p) => (
                <article key={p.id} className="group flex flex-col overflow-hidden rounded-xl bg-white ring-1 ring-gray-200 transition duration-300 hover:-translate-y-1.5 hover:shadow-xl">
                  {/* Couverture */}
                  <div className={`relative h-28 overflow-hidden bg-gradient-to-br ${TYPE_STYLE[p.type].cover}`}>
                    {/* Image à la une si elle existe, sous un voile pour garder les pastilles lisibles */}
                    {p.image.url ? (
                      <>
                        <img src={p.image.url} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-105" />
                        <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-b from-gray-950/50 via-gray-950/10 to-gray-950/30" />
                      </>
                    ) : (
                      <i
                        className={`fa-solid ${TYPE_STYLE[p.type].icon} absolute -bottom-5 right-4 text-8xl text-white/15 transition duration-500 group-hover:scale-110 group-hover:-rotate-6`}
                        aria-hidden="true"
                      />
                    )}
                    <div className="absolute inset-x-4 top-4 flex items-start justify-between gap-2">
                      <Chip className="bg-white/95 text-gray-900 shadow-sm">
                        <i className={`fa-solid ${TYPE_STYLE[p.type].icon} text-brand-red`} aria-hidden="true" />
                        {typeLabel(p.type)}
                      </Chip>
                      <ActionMenu p={p} dark />
                    </div>
                    <span className="absolute bottom-3 left-4 flex flex-wrap gap-1.5">
                      <Chip className={`${STATUS_STYLE[p.status].chip} shadow-sm`}>
                        <span className={`h-1.5 w-1.5 rounded-full ${STATUS_STYLE[p.status].dot}`} />
                        {statusLabel(p.status)}
                      </Chip>
                      {p.type === "verification" && (
                        <Chip className={`${VERDICTS_BY_KEY[p.verdict]?.className ?? "bg-white/90 text-gray-500"} shadow-sm`}>
                          <i className="fa-solid fa-scale-balanced text-[0.5625rem]" aria-hidden="true" />
                          {VERDICTS_BY_KEY[p.verdict]?.label ?? tr("publications.noVerdict", "Sans verdict")}
                        </Chip>
                      )}
                    </span>
                  </div>

                  <div className="flex flex-1 flex-col p-5">
                    <p className="text-[0.6875rem] font-bold uppercase tracking-wider text-brand-red">{THEMATIQUES_BY_KEY[p.thematique]?.label}</p>
                    <button type="button" onClick={() => openEdit(p)} className="mt-1.5 text-left">
                      <h3 className="font-display text-lg font-bold leading-snug tracking-tight text-gray-900 transition group-hover:text-brand-red">{p.title}</h3>
                    </button>
                    <p className="mt-2 line-clamp-2 flex-1 text-sm leading-relaxed text-gray-600">{p.summary}</p>

                    <div className="mt-4 flex items-center gap-2 text-xs text-gray-500">
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-gray-900 text-[0.625rem] font-bold text-white">{initials(p.author)}</span>
                      <span className="min-w-0 flex-1 truncate font-semibold text-gray-700">{p.author}</span>
                      <span className="shrink-0">{fmtDate(p.updatedAt)}</span>
                    </div>

                    <div className="mt-4 flex items-center justify-between gap-2 border-t border-gray-100 pt-4">
                      <span className="flex items-center gap-3 text-xs text-gray-400">
                        <span>
                          <i className="fa-regular fa-clock mr-1" aria-hidden="true" />
                          {readingMinutes(p)} min
                        </span>
                        {p.views > 0 && (
                          <span>
                            <i className="fa-regular fa-eye mr-1" aria-hidden="true" />
                            {numberFmt.format(p.views)}
                          </span>
                        )}
                      </span>
                      {nextOf(p) && (
                        <button
                          type="button"
                          onClick={() => void runAction(p, nextOf(p)!)}
                          disabled={busy}
                          className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold transition duration-300 hover:-translate-y-0.5 ${
                            p.status === "review" || p.status === "draft"
                              ? "bg-brand-red text-white shadow-sm shadow-brand-red/25"
                              : "text-gray-600 ring-1 ring-gray-300 hover:bg-gray-900 hover:text-white hover:ring-gray-900"
                          }`}
                        >
                          <i className={`fa-solid ${nextOf(p)!.icon} text-[0.625rem]`} aria-hidden="true" />
                          {nextOf(p)!.label}
                        </button>
                      )}
                    </div>
                  </div>
                </article>
              ))}
            </section>
          ) : (
            <section className="overflow-x-auto rounded-xl bg-white p-3 ring-1 ring-gray-200 sm:p-4">
              <table className="w-full min-w-[56rem] border-separate border-spacing-y-1 text-left text-sm">
                <thead>
                  <tr className="text-[0.625rem] uppercase tracking-wider text-gray-400">
                    <th className="px-3 pb-2 font-bold">{tr("publications.colTitle", "Publication")}</th>
                    <th className="px-3 pb-2 font-bold">{tr("publications.colTheme", "Thématique")}</th>
                    <th className="px-3 pb-2 font-bold">{tr("publications.colStatus", "Statut")}</th>
                    <th className="px-3 pb-2 font-bold">{tr("publications.colAuthor", "Auteur")}</th>
                    <th className="px-3 pb-2 font-bold">{tr("publications.colUpdated", "Mise à jour")}</th>
                    <th className="px-3 pb-2 text-right font-bold">{tr("publications.colActions", "Actions")}</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((p) => (
                    <tr key={p.id} className="group transition hover:bg-gray-50">
                      <td className="max-w-[24rem] rounded-l-lg px-3 py-3">
                        <button type="button" onClick={() => openEdit(p)} className="flex w-full items-center gap-3 text-left">
                          <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br text-sm text-white ${TYPE_STYLE[p.type].cover}`}>
                            <i className={`fa-solid ${TYPE_STYLE[p.type].icon}`} aria-hidden="true" />
                          </span>
                          <span className="min-w-0">
                            <span className="block truncate font-semibold text-gray-900 group-hover:text-brand-red">{p.title}</span>
                            <span className="flex items-center gap-2 text-[0.6875rem] text-gray-400">
                              {typeLabel(p.type)} · {readingMinutes(p)} min
                              {p.type === "verification" && VERDICTS_BY_KEY[p.verdict] && (
                                <span className={`rounded-full px-2 py-0.5 font-bold ${VERDICTS_BY_KEY[p.verdict].className}`}>{VERDICTS_BY_KEY[p.verdict].label}</span>
                              )}
                            </span>
                          </span>
                        </button>
                      </td>
                      <td className="whitespace-nowrap px-3 py-3 text-xs font-semibold text-gray-600">{THEMATIQUES_BY_KEY[p.thematique]?.label}</td>
                      <td className="px-3 py-3">
                        <Chip className={STATUS_STYLE[p.status].chip}>
                          <span className={`h-1.5 w-1.5 rounded-full ${STATUS_STYLE[p.status].dot}`} />
                          {statusLabel(p.status)}
                        </Chip>
                      </td>
                      <td className="whitespace-nowrap px-3 py-3 text-xs text-gray-600">{p.author}</td>
                      <td className="whitespace-nowrap px-3 py-3 text-xs text-gray-500">{fmtDate(p.updatedAt)}</td>
                      <td className="rounded-r-lg px-3 py-3">
                        <div className="flex items-center justify-end gap-2">
                          {nextOf(p) && (
                            <button
                              type="button"
                              onClick={() => void runAction(p, nextOf(p)!)}
                              disabled={busy}
                              className="rounded-full px-3 py-1.5 text-[0.6875rem] font-bold text-gray-600 ring-1 ring-gray-300 transition hover:bg-gray-900 hover:text-white hover:ring-gray-900"
                            >
                              {nextOf(p)!.label}
                            </button>
                          )}
                          <ActionMenu p={p} />
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>
          )}
        </div>
      </div>

      {/* ============================ Choix du type de publication ============================ */}
      {choosingType && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-gray-900/40 p-4 backdrop-blur-[2px]" onClick={() => setChoosingType(false)}>
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="new-type-title"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl rounded-2xl bg-white p-6 shadow-2xl sm:p-8"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 id="new-type-title" className="font-display text-xl font-bold text-gray-900">
                  {tr("publications.chooseType", "Que voulez-vous publier ?")}
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  {tr("publications.chooseTypeHint", "L'espace de rédaction s'adapte au type choisi.")}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setChoosingType(false)}
                aria-label={t("common.cancel")}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-gray-400 transition hover:bg-gray-100 hover:text-gray-900"
              >
                <i className="fa-solid fa-xmark" aria-hidden="true" />
              </button>
            </div>
            <ul className="mt-6 grid gap-3 sm:grid-cols-2">
              {NEW_TYPES.map((option, index) => (
                <li key={option.type}>
                  <button
                    type="button"
                    autoFocus={index === 0}
                    onClick={() => startNew(option.type)}
                    className="group flex h-full w-full items-start gap-4 rounded-xl bg-gray-50 p-4 text-left ring-1 ring-gray-200 transition duration-300 hover:-translate-y-0.5 hover:bg-white hover:shadow-lg hover:ring-gray-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-red/40"
                  >
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-white text-gray-700 shadow-sm ring-1 ring-gray-200 transition group-hover:bg-brand-red group-hover:text-white group-hover:ring-brand-red">
                      <i className={`fa-solid ${TYPE_STYLE[option.type].icon}`} aria-hidden="true" />
                    </span>
                    <span className="min-w-0">
                      <span className="block font-display text-base font-bold text-gray-900">{typeLabel(option.type)}</span>
                      <span className="mt-1 block text-sm leading-6 text-gray-500">{tr(option.hintKey, option.hint)}</span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* ============================ Espace d'édition ============================ */}
      {editing && (
        <PublicationEditor
          key={editing.pub.id || "new"}
          initial={editing.pub}
          isNew={editing.isNew}
          canSave={canEdit(editing.pub, user)}
          primaryAction={workflowActions(editing.pub, user, tr).find((action) => action.primary && !action.noteRequired) ?? null}
          onSave={handleSave}
          onClose={() => setEditing(null)}
        />
      )}

      {/* ============================ Confirmation de suppression ============================ */}
      {toConfirm && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-gray-900/40 p-4 backdrop-blur-[2px]" onClick={() => setToConfirm(null)}>
          <div role="alertdialog" aria-modal="true" onClick={(e) => e.stopPropagation()} className="w-full max-w-sm rounded-xl bg-white p-6 text-center shadow-2xl">
            <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-lg bg-brand-light text-xl text-brand-red">
              <i className="fa-solid fa-trash-can" aria-hidden="true" />
            </span>
            <h2 className="mt-4 font-display text-lg font-bold text-gray-900">{tr("publications.confirmTitle", "Supprimer cette publication ?")}</h2>
            <p className="mt-1 text-sm text-gray-500">« {toConfirm.title} »</p>
            <div className="mt-6 grid grid-cols-2 gap-2">
              <button type="button" onClick={() => setToConfirm(null)} className="rounded-full px-4 py-2.5 text-sm font-bold text-gray-700 ring-1 ring-gray-300 transition hover:bg-gray-50">
                {t("common.cancel")}
              </button>
              <button
                type="button"
                onClick={() => void confirmDelete()}
                disabled={busy}
                className="rounded-full bg-brand-red px-4 py-2.5 text-sm font-bold text-white shadow-md shadow-brand-red/25 transition hover:-translate-y-0.5 disabled:opacity-60"
              >
                {tr("publications.actions.delete", "Supprimer")}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ============================ Note (renvoi, retrait) ============================ */}
      {noteFor && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-gray-900/40 p-4 backdrop-blur-[2px]" onClick={() => setNoteFor(null)}>
          <form
            role="dialog"
            aria-modal="true"
            aria-labelledby="note-title"
            onClick={(e) => e.stopPropagation()}
            onSubmit={(e) => {
              e.preventDefault();
              if (note.trim()) void runAction(noteFor.pub, noteFor.action, note.trim());
            }}
            className="w-full max-w-md rounded-xl bg-white p-6 shadow-2xl"
          >
            <h2 id="note-title" className="font-display text-lg font-bold text-gray-900">
              {noteFor.action.label}
            </h2>
            <p className="mt-1 text-sm text-gray-500">« {noteFor.pub.title} »</p>
            <label className="mt-4 block">
              <span className="text-sm font-semibold text-gray-700">
                {tr("publications.noteLabel", "Raison (visible par l'équipe dans l'historique)")}
              </span>
              <textarea required autoFocus rows={4} maxLength={2000} value={note} onChange={(e) => setNote(e.target.value)} className={`${field} mt-2 resize-y`} />
            </label>
            <div className="mt-6 grid grid-cols-2 gap-2">
              <button type="button" onClick={() => setNoteFor(null)} className="rounded-full px-4 py-2.5 text-sm font-bold text-gray-700 ring-1 ring-gray-300 transition hover:bg-gray-50">
                {t("common.cancel")}
              </button>
              <button
                type="submit"
                disabled={busy || !note.trim()}
                className="rounded-full bg-gray-900 px-4 py-2.5 text-sm font-bold text-white transition hover:-translate-y-0.5 disabled:opacity-50"
              >
                {tr("publications.confirm", "Confirmer")}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ============================ Notification ============================ */}
      {toast && (
        <div role={toast.tone === "error" ? "alert" : "status"} className="fixed bottom-6 left-1/2 z-[70] flex -translate-x-1/2 items-center gap-4 rounded-full bg-gray-900 py-2 pl-5 pr-2 text-sm text-white shadow-2xl">
          <i className={`fa-solid ${toast.tone === "error" ? "fa-circle-exclamation text-red-300" : "fa-circle-check text-green-400"}`} aria-hidden="true" />
          <span className="max-w-[70vw] truncate" title={toast.message}>
            {toast.message}
          </span>
          <button type="button" onClick={() => setToast(null)} aria-label={t("common.close")} className="flex h-8 w-8 items-center justify-center rounded-full text-white/60 transition hover:bg-white/10 hover:text-white">
            <i className="fa-solid fa-xmark text-xs" aria-hidden="true" />
          </button>
        </div>
      )}
    </AppShell>
  );
}

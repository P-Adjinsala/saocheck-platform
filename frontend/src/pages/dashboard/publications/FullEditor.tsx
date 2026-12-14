import { useEffect, useMemo, useRef, useState } from "react";
import RichTextEditor from "../../../components/editor/RichTextEditor";
import {
  EditorSection,
  Field,
  ImageField,
  Repeater,
  StringListEditor,
  Toggle,
  inputCls,
  invalidCls,
} from "../../../components/editor/EditorFields";
import { useTr } from "../../../components/editor/useTr";
import { useEditorialVocabulary } from "../../../constants/editorial";
import { MEDIA_TONE } from "../../../components/public/mediaTone";
import { MEDIA_CATEGORIES, MEDIA_CATEGORY_LABELS, type MediaCategory } from "../../../data/mediaResources";
import { INTL_LOCALES, useLocalized } from "../../../i18n/localized";
import { useLanguage } from "../../../context/LanguageContext";
import type { SourceType } from "../../../types/factCheck";
import {
  MEDIA_ICONS,
  checklist,
  emptyBlock,
  hasAttachments,
  hasCourseContent,
  kindOf,
  readingMinutes,
  slugify,
  wordCount,
  type EditorBlock,
  type Publication,
  type PubType,
} from "./model";
import AttachmentsField from "../../../components/editor/AttachmentsField";
import { ObjectivesField, QuizEditor, SheetFields } from "./CourseFields";
import { needsChangeNote } from "./apiMapping";
import { findBlockingProblem, primaryButton } from "./validation";
import { SavedButActionFailed, type WorkflowAction } from "./workflow";
import PortalIcon from "../../../components/ui/PortalIcon";

/* ================================================================== */
/* Configuration visuelle                                              */
/* ================================================================== */

const TYPE_META: Record<PubType, { icon: string; cover: string }> = {
  verification: { icon: "fa-circle-check", cover: "from-gray-900 via-red-900 to-brand-red" },
  article: { icon: "fa-newspaper", cover: "from-brand-red via-red-700 to-red-900" },
  cours: { icon: "fa-graduation-cap", cover: "from-red-900 via-red-950 to-gray-900" },
  rapport: { icon: "fa-chart-column", cover: "from-gray-800 via-gray-900 to-black" },
};

// Couleur du visuel selon la rubrique : la même que sur le portail.
const CATEGORY_TONE: Record<MediaCategory, string> = MEDIA_TONE;

const SOURCE_TYPES: SourceType[] = ["primaire", "secondaire", "expert"];

/* ================================================================== */
/* Éditeur                                                             */
/* ================================================================== */

interface FullEditorProps {
  initial: Publication;
  /** Vrai si la saisie reprise du mode simple n'est pas encore enregistrée. */
  initialDirty?: boolean;
  isNew: boolean;
  /** Action principale du circuit proposée à l'utilisateur (envoyer, transmettre, publier…). */
  primaryAction: WorkflowAction | null;
  /** Faux si le rôle de l'utilisateur ne permet pas de modifier la publication à cette étape. */
  canSave: boolean;
  /** Enregistre, puis exécute l'action éventuelle ; rejette avec un message lisible en cas d'échec. */
  onSave: (publication: Publication, action: WorkflowAction | null) => Promise<void>;
  onClose: () => void;
  /** Passe au mode simple avec la saisie en cours (absent : pas de bascule possible). */
  onSwitchMode?: (current: Publication, dirty: boolean) => void;
}

export default function FullEditor({
  initial,
  initialDirty = false,
  isNew,
  primaryAction,
  canSave,
  onSave,
  onClose,
  onSwitchMode,
}: FullEditorProps) {
  const tr = useTr();
  const { language } = useLanguage();
  const categoryLabels = useLocalized(MEDIA_CATEGORY_LABELS);
  const [pub, setPub] = useState<Publication>(initial);
  const [dirty, setDirty] = useState(initialDirty);
  const [slugTouched, setSlugTouched] = useState(Boolean(initial.slug));
  const [showErrors, setShowErrors] = useState(false);
  const [confirmClose, setConfirmClose] = useState(false);
  const [activeSection, setActiveSection] = useState("essentiel");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);

  const kind = kindOf(pub.type);
  const checks = useMemo(() => checklist(pub, tr), [pub, tr]);
  const ready = checks.every((c) => c.ok);
  const done = checks.filter((c) => c.ok).length;
  const percent = Math.round((done / checks.length) * 100);
  const sectionDone = (id: string) => {
    const related = checks.filter((c) => c.section === id);
    return related.length > 0 && related.every((c) => c.ok);
  };

  // Mise à jour fonctionnelle : plusieurs champs du parcours peuvent changer avant le rendu suivant.
  const patchCourse = (values: Partial<Publication["course"]>) => {
    setPub((current) => ({ ...current, course: { ...current.course, ...values } }));
    setDirty(true);
  };

  function patch(values: Partial<Publication>) {
    setPub((current) => {
      const next = { ...current, ...values };
      if (values.title !== undefined && !slugTouched) next.slug = slugify(values.title);
      return next;
    });
    setDirty(true);
  }

  const typeLabel = (type: PubType) =>
    ({
      verification: tr("publications.types.verification", "Vérification"),
      article: tr("publications.types.article", "Article"),
      cours: tr("publications.types.cours", "Cours"),
      rapport: tr("publications.types.rapport", "Rapport"),
    })[type];

  /* ---------- Sections selon le type ---------- */
  const sections: { id: string; icon: string; label: string }[] =
    kind === "factcheck"
      ? [
          { id: "essentiel", icon: "fa-pen-nib", label: tr("editor.s.essential", "L'essentiel") },
          { id: "verdict", icon: "fa-scale-balanced", label: tr("editor.s.verdict", "Verdict") },
          { id: "contexte", icon: "fa-align-left", label: tr("editor.s.factText", "Texte de la vérification") },
          { id: "affirmation", icon: "fa-quote-left", label: tr("editor.s.claimAndPost", "Affirmation et publication d'origine") },
          { id: "preuves", icon: "fa-images", label: tr("editor.nav.evidence", "Preuves") },
          { id: "reponse", icon: "fa-reply", label: tr("editor.s.contact", "Réponse de la personne concernée") },
          { id: "sources", icon: "fa-link", label: tr("editor.nav.sources", "Sources") },
          { id: "image", icon: "fa-image", label: tr("editor.s.image", "Image principale") },
          { id: "equipe", icon: "fa-users", label: tr("editor.nav.team", "Équipe") },
          { id: "corrections", icon: "fa-pen-to-square", label: tr("editor.nav.corrections", "Corrections") },
        ]
      : kind === "resource"
        ? [
            { id: "essentiel", icon: "fa-pen-nib", label: tr("editor.s.essential", "L'essentiel") },
            { id: "presentation", icon: "fa-palette", label: tr("editor.s.presentation", "Rubrique et icône") },
            { id: "image", icon: "fa-image", label: tr("editor.s.image", "Image principale") },
            { id: "introduction", icon: "fa-align-left", label: tr("editor.s.intro", "Introduction") },
            { id: "fiche", icon: "fa-id-card", label: tr("editor.s.sheet", "Fiche pédagogique") },
            { id: "parties", icon: "fa-layer-group", label: tr("editor.s.modules", "Modules du cours") },
            { id: "evaluation", icon: "fa-list-check", label: tr("editor.s.evaluation", "Évaluation finale") },
            { id: "conclusion", icon: "fa-flag-checkered", label: tr("editor.s.conclusion", "Conclusion") },
            { id: "formateur", icon: "fa-person-chalkboard", label: tr("editor.s.trainer", "Guide du formateur") },
            { id: "documents", icon: "fa-file-arrow-down", label: tr("editor.nav.documents", "Documents") },
          ]
        : [
            { id: "essentiel", icon: "fa-pen-nib", label: tr("editor.s.essential", "L'essentiel") },
            { id: "image", icon: "fa-image", label: tr("editor.s.image", "Image principale") },
            { id: "corps", icon: "fa-file-lines", label: tr("editor.s.body", "Corps du texte") },
            ...(hasAttachments(pub.type) ? [{ id: "documents", icon: "fa-file-arrow-down", label: tr("editor.nav.documents", "Documents") }] : []),
          ];

  /* ---------- Sommaire actif au défilement ---------- */
  useEffect(() => {
    const root = scrollRef.current;
    if (!root || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActiveSection(visible[0].target.id);
      },
      { root, rootMargin: "-10% 0px -70% 0px" },
    );
    sections.forEach((s) => {
      const el = root.querySelector(`#${s.id}`);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, [kind]);

  function goTo(id: string) {
    scrollRef.current?.querySelector(`#${id}`)?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  /* ---------- Raccourcis : Ctrl+S enregistre, Échap ferme ---------- */
  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "s") {
        event.preventDefault();
        if (canSave) void save(null);
      }
      if (event.key === "Escape") requestClose();
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  });

  function requestClose() {
    if (dirty) setConfirmClose(true);
    else onClose();
  }

  async function save(action: WorkflowAction | null) {
    if (saving) return;
    const problem = findBlockingProblem(pub, action, tr);
    if (problem) {
      setShowErrors(true);
      setError(problem.message);
      goTo(problem.section);
      return;
    }
    setError("");
    setSaving(true);
    try {
      await onSave({ ...pub, slug: pub.slug || slugify(pub.title) }, action);
      setDirty(false);
    } catch (failure) {
      if (failure instanceof SavedButActionFailed) {
        // Le contenu est enregistré (une nouvelle publication a maintenant son identifiant) ; l'action reste à refaire.
        const { saved } = failure;
        setPub((current) => ({ ...current, id: saved.id, stage: saved.stage, status: saved.status, authorId: saved.authorId, slug: saved.slug }));
        setDirty(false);
      }
      setError(failure instanceof Error ? failure.message : tr("editor.err.save", "L'enregistrement a échoué."));
    } finally {
      setSaving(false);
    }
  }

  const err = (condition: boolean) => (showErrors && condition ? invalidCls : "");
  const vocab = useEditorialVocabulary();
  const verdict = vocab.verdictsByKey[pub.verdict];
  const ring = 2 * Math.PI * 26;

  /* ================================================================ */
  /* Rendu                                                            */
  /* ================================================================ */

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-gray-100" role="dialog" aria-modal="true" aria-label={tr("editor.title", "Espace d'édition")}>
      {/* ============================ Barre supérieure ============================ */}
      <header className="flex shrink-0 flex-wrap items-center gap-3 border-b border-gray-200 bg-white px-4 py-3 sm:px-6">
        <button
          type="button"
          onClick={requestClose}
          aria-label={tr("editor.back", "Retour aux publications")}
          className="flex h-10 w-10 items-center justify-center rounded-full text-gray-500 ring-1 ring-gray-200 transition hover:bg-gray-900 hover:text-white"
        >
          <i className="fa-solid fa-arrow-left" aria-hidden="true" />
        </button>
        <div className="min-w-0 flex-1">
          <p className="flex items-center gap-2 text-[0.6875rem] font-bold uppercase tracking-widest text-brand-red">
            <i className={`fa-solid ${TYPE_META[pub.type].icon}`} aria-hidden="true" />
            {isNew ? tr("editor.new", "Nouvelle publication") : tr("editor.editing", "Modification")} · {typeLabel(pub.type)}
          </p>
          <p className="truncate font-display text-lg font-bold text-gray-900">{pub.title || tr("editor.untitledPub", "Publication sans titre")}</p>
        </div>

        <span className={`hidden items-center gap-1.5 text-xs font-semibold sm:inline-flex ${dirty ? "text-amber-600" : "text-gray-400"}`}>
          <i className={`fa-solid ${dirty ? "fa-circle" : "fa-check"} text-[0.5rem]`} aria-hidden="true" />
          {dirty ? tr("editor.unsaved", "Modifications non enregistrées") : tr("editor.saved", "Enregistré")}
        </span>

        {onSwitchMode && (
          <button
            type="button"
            onClick={() => onSwitchMode(pub, dirty)}
            className="inline-flex items-center gap-2 rounded-full px-3 py-2 text-xs font-bold text-gray-600 ring-1 ring-gray-200 transition hover:text-gray-900 hover:ring-gray-900"
          >
            <i className="fa-solid fa-feather" aria-hidden="true" />
            {tr("editor.simpleMode", "Mode simple")}
          </button>
        )}

        <select
          value={pub.lang}
          onChange={(e) => patch({ lang: e.target.value as "fr" | "en" })}
          aria-label={tr("editor.lang", "Langue de la publication")}
          className="rounded-full border border-transparent bg-gray-100 px-3 py-2 text-xs font-bold text-gray-700 outline-none focus:ring-2 focus:ring-brand-red/20"
        >
          <option value="fr">FR</option>
          <option value="en">EN</option>
        </select>

        {canSave ? (
          <button
            type="button"
            onClick={() => void save(null)}
            disabled={saving}
            title="Ctrl+S"
            className="rounded-full px-4 py-2 text-sm font-bold text-gray-700 ring-1 ring-gray-300 transition hover:ring-gray-900 disabled:opacity-60"
          >
            {saving ? <i className="fa-solid fa-spinner fa-spin" aria-hidden="true" /> : tr("editor.saveDraft", "Enregistrer")}
          </button>
        ) : (
          <span className="rounded-full bg-gray-100 px-3 py-2 text-xs font-bold text-gray-500">{tr("editor.readOnly", "Lecture seule à cette étape")}</span>
        )}
        {canSave && primaryAction && (
          <button
            type="button"
            onClick={() => void save(primaryAction)}
            disabled={saving || primaryButton(primaryAction, ready).blocked}
            title={primaryButton(primaryAction, ready).blocked ? tr("editor.notReady", "Complétez les éléments obligatoires pour publier.") : undefined}
            className={`inline-flex items-center gap-2 rounded-full px-5 py-2 text-sm font-bold text-white transition ${saving ? "opacity-60" : ""} ${primaryButton(primaryAction, ready).className}`}
          >
            <i className={`fa-solid ${primaryAction.icon} text-xs`} aria-hidden="true" />
            {primaryAction.label}
          </button>
        )}
      </header>

      {error && (
        <p role="alert" className="flex shrink-0 items-center gap-3 border-b border-brand-red/10 bg-brand-light px-6 py-3 text-sm font-semibold text-brand-red">
          <i className="fa-solid fa-circle-exclamation" aria-hidden="true" />
          {error}
        </p>
      )}

      <div className="flex min-h-0 flex-1">
        {/* ============================ Sommaire ============================ */}
        <nav aria-label={tr("editor.outline", "Sections")} className="hidden w-60 shrink-0 overflow-y-auto border-r border-gray-200 bg-white p-4 lg:block">
          <p className="px-2 text-[0.625rem] font-bold uppercase tracking-widest text-gray-400">{tr("editor.outline", "Sections")}</p>
          <ul className="mt-2 space-y-0.5">
            {sections.map((s) => {
              const isActive = activeSection === s.id;
              return (
                <li key={s.id}>
                  <button
                    type="button"
                    onClick={() => goTo(s.id)}
                    className={`flex w-full items-center gap-3 rounded-xl px-2.5 py-2 text-left text-sm transition ${
                      isActive ? "bg-brand-light font-bold text-brand-red" : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                    }`}
                  >
                    <i className={`fa-solid ${s.icon} w-4 text-center text-xs`} aria-hidden="true" />
                    <span className="min-w-0 flex-1 truncate">{s.label}</span>
                    {sectionDone(s.id) && <i className="fa-solid fa-circle-check text-xs text-green-500" aria-hidden="true" />}
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* ============================ Formulaire ============================ */}
        <div ref={scrollRef} className="min-w-0 flex-1 overflow-y-auto">
          <div className="grid gap-5 px-3 py-4 md:px-4 lg:px-5 lg:py-5 lg:grid-cols-[minmax(0,1fr)_20rem]">
            <div className="min-w-0 space-y-6">
              {/* ---------- L'essentiel ---------- */}
              <EditorSection
                id="essentiel"
                icon="fa-pen-nib"
                title={tr("editor.s.essential", "L'essentiel")}
                hint={tr("editor.s.essentialHint", "Titre, résumé et classement. Ces informations apparaissent sur les cartes du portail.")}
                done={sectionDone("essentiel")}
                required
              >
                <Field
                  label={`${tr("editor.titleField", "Titre")} *`}
                  counter={`${pub.title.length}/140`}
                  error={showErrors && !pub.title.trim() ? tr("editor.titleRequired", "Le titre est obligatoire.") : undefined}
                  hint={kind === "factcheck" ? tr("editor.titleHint", "Factuel et neutre : le verdict n'est jamais exagéré pour attirer des clics.") : undefined}
                >
                  <input
                    value={pub.title}
                    maxLength={140}
                    onChange={(e) => patch({ title: e.target.value })}
                    className={`${inputCls} font-display text-base font-bold ${err(!pub.title.trim())}`}
                  />
                </Field>

                <Field
                  label={kind === "resource" ? tr("editor.description", "Description courte") : tr("editor.excerpt", "Résumé (chapô)")}
                  counter={`${pub.summary.length}/280`}
                  hint={tr("editor.excerptHint", "Affiché sous le titre et sur les cartes.")}
                >
                  <textarea
                    rows={3}
                    maxLength={280}
                    value={pub.summary}
                    onChange={(e) => patch({ summary: e.target.value })}
                    className={`${inputCls} resize-none ${err(pub.summary.trim().length < 20)}`}
                  />
                </Field>

                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label={tr("editor.thematique", "Thématique principale")}>
                    <select
                      value={pub.thematique}
                      onChange={(e) =>
                        patch({ thematique: e.target.value, secondaryThematiques: pub.secondaryThematiques.filter((k) => k !== e.target.value) })
                      }
                      className={inputCls}
                    >
                      {vocab.thematiques.map((th) => (
                        <option key={th.key} value={th.key}>
                          {th.label}
                        </option>
                      ))}
                    </select>
                  </Field>
                  <Field label={tr("editor.author", "Auteur")}>
                    <input value={pub.author} onChange={(e) => patch({ author: e.target.value })} className={inputCls} />
                  </Field>
                </div>

                {kind === "factcheck" && (
                  <div>
                    <p className="text-sm font-semibold text-gray-700">{tr("editor.secondary", "Thématiques secondaires")}</p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {vocab.thematiques.filter((th) => th.key !== pub.thematique).map((th) => {
                        const on = pub.secondaryThematiques.includes(th.key);
                        return (
                          <button
                            key={th.key}
                            type="button"
                            aria-pressed={on}
                            onClick={() =>
                              patch({
                                secondaryThematiques: on ? pub.secondaryThematiques.filter((k) => k !== th.key) : [...pub.secondaryThematiques, th.key],
                              })
                            }
                            className={`rounded-full px-3 py-1.5 text-xs font-bold transition ${
                              on ? "bg-gray-900 text-white" : "bg-gray-100 text-gray-600 hover:bg-brand-light hover:text-brand-red"
                            }`}
                          >
                            {on && <i className="fa-solid fa-check mr-1.5 text-[0.625rem]" aria-hidden="true" />}
                            {th.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                <Field label={tr("editor.slug", "Adresse de la page (slug)")} hint={tr("editor.slugHint", "Générée à partir du titre. Modifiable avant la première publication.")}>
                  <div className="flex items-center rounded-lg bg-gray-100 pl-4 text-sm text-gray-400 focus-within:bg-white focus-within:ring-2 focus-within:ring-brand-red/20">
                    <span className="shrink-0">/{kind === "factcheck" ? "verifications" : kind === "resource" ? "education-aux-medias" : "articles"}/</span>
                    <input
                      value={pub.slug}
                      disabled={Boolean(pub.publishedAt)}
                      onChange={(e) => {
                        setSlugTouched(true);
                        patch({ slug: slugify(e.target.value) });
                      }}
                      className="min-w-0 flex-1 bg-transparent py-3 pr-4 text-gray-900 outline-none disabled:text-gray-400"
                    />
                  </div>
                </Field>
              </EditorSection>

              {/* =================== VÉRIFICATION =================== */}
              {kind === "factcheck" && (
                <>
                  <EditorSection
                    id="verdict"
                    icon="fa-scale-balanced"
                    title={tr("editor.s.verdict", "Verdict")}
                    hint={tr("editor.s.verdictHint", "Un seul des 8 verdicts officiels. Il apparaît en tête d'article, dans « En bref » et dans la conclusion.")}
                    done={sectionDone("verdict")}
                    required
                  >
                    <div role="radiogroup" aria-label={tr("editor.s.verdict", "Verdict")} className="grid gap-3 sm:grid-cols-2">
                      {vocab.verdicts.map((v) => {
                        const active = pub.verdict === v.key;
                        return (
                          <button
                            key={v.key}
                            type="button"
                            role="radio"
                            aria-checked={active}
                            onClick={() => patch({ verdict: v.key })}
                            className={`group relative flex items-start gap-3 rounded-lg p-4 text-left transition duration-300 hover:-translate-y-0.5 hover:shadow-md ${
                              active ? "bg-white shadow-lg ring-2 ring-gray-900" : `bg-gray-50 ring-1 ring-gray-200 ${showErrors && !pub.verdict ? "ring-brand-red/40" : ""}`
                            }`}
                          >
                            <span className={`mt-0.5 h-4 w-4 shrink-0 rounded-full ${v.solid} ring-4 ${active ? "ring-gray-200" : "ring-white"}`} />
                            <span className="min-w-0">
                              <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-bold ${v.className}`}>{v.label}</span>
                              <span className="mt-1.5 block text-xs leading-5 text-gray-600">{v.description}</span>
                            </span>
                            {active && <i className="fa-solid fa-circle-check absolute right-3 top-3 text-gray-900" aria-hidden="true" />}
                          </button>
                        );
                      })}
                    </div>
                  </EditorSection>

                  <EditorSection
                    id="contexte"
                    icon="fa-align-left"
                    title={tr("editor.s.factText", "Texte de la vérification")}
                    hint={tr(
                      "editor.s.factTextHint",
                      "Texte libre : organisez-le avec vos intertitres. Vérifiez qu'il couvre ce qui circule, le contexte, la démarche de vérification et la conclusion.",
                    )}
                    done={sectionDone("contexte")}
                    required
                  >
                    <RichTextEditor
                      value={pub.context}
                      onChange={(html) => patch({ context: html })}
                      ariaLabel={tr("editor.s.factText", "Texte de la vérification")}
                      minHeight={420}
                      allowImages
                      allowEmbeds
                      invalid={showErrors && !pub.context}
                    />
                  </EditorSection>

                  <EditorSection
                    id="affirmation"
                    icon="fa-quote-left"
                    title={tr("editor.s.claimAndPost", "Affirmation et publication d'origine")}
                    hint={tr(
                      "editor.s.claimOptionalHint",
                      "Facultatif. L'affirmation courte sert à retrouver les rumeurs déjà vérifiées et aux moteurs de recherche ; elle n'est pas affichée en plus du texte.",
                    )}
                  >
                    <RichTextEditor
                      value={pub.claim}
                      onChange={(html) => patch({ claim: html })}
                      variant="compact"
                      minHeight={90}
                      ariaLabel={tr("editor.s.claim", "Ce qui est affirmé")}
                      placeholder={tr("editor.claimPlaceholder", "« Le pont de Kousseri serait fermé à toute circulation… »")}
                    />
                    <div className="rounded-lg bg-gray-50 p-4 ring-1 ring-gray-200">
                      <p className="text-sm font-bold text-gray-900">{tr("editor.originalPost", "Publication d'origine")}</p>
                      <div className="mt-3 grid gap-3 sm:grid-cols-2">
                        <Field label={tr("editor.platform", "Plateforme")}>
                          <input
                            list="platforms"
                            value={pub.originalPost.platform}
                            onChange={(e) => patch({ originalPost: { ...pub.originalPost, platform: e.target.value } })}
                            placeholder="Facebook, WhatsApp…"
                            className={inputCls}
                          />
                          <datalist id="platforms">
                            {["Facebook", "WhatsApp", "X (Twitter)", "TikTok", "Telegram", "YouTube", "Instagram", "Site web", "Radio", "Télévision"].map((p) => (
                              <option key={p} value={p} />
                            ))}
                          </datalist>
                        </Field>
                        <Field label={tr("editor.postAuthor", "Auteur de la publication")}>
                          <input value={pub.originalPost.author ?? ""} onChange={(e) => patch({ originalPost: { ...pub.originalPost, author: e.target.value } })} className={inputCls} />
                        </Field>
                        <Field label={tr("editor.postUrl", "Lien de la publication")}>
                          <input type="url" value={pub.originalPost.url ?? ""} onChange={(e) => patch({ originalPost: { ...pub.originalPost, url: e.target.value } })} placeholder="https://…" className={inputCls} />
                        </Field>
                        <Field label={tr("editor.postDate", "Date de publication")}>
                          <input type="date" value={pub.originalPost.publishedAt ?? ""} onChange={(e) => patch({ originalPost: { ...pub.originalPost, publishedAt: e.target.value } })} className={inputCls} />
                        </Field>
                        <Field label={tr("editor.archiveUrl", "Lien d'archive")} hint="archive.org, archive.ph…">
                          <input type="url" value={pub.originalPost.archiveUrl ?? ""} onChange={(e) => patch({ originalPost: { ...pub.originalPost, archiveUrl: e.target.value } })} placeholder="https://…" className={inputCls} />
                        </Field>
                        <Field label={tr("editor.archiveDate", "Date d'archivage")}>
                          <input type="date" value={pub.originalPost.archivedAt ?? ""} onChange={(e) => patch({ originalPost: { ...pub.originalPost, archivedAt: e.target.value } })} className={inputCls} />
                        </Field>
                      </div>
                      <div className="mt-4">
                        <Toggle
                          checked={Boolean(pub.originalPost.deleted)}
                          onChange={(value) => patch({ originalPost: { ...pub.originalPost, deleted: value } })}
                          label={tr("editor.postDeleted", "La publication a été supprimée depuis")}
                        />
                      </div>
                    </div>
                  </EditorSection>

                  <EditorSection id="preuves" icon="fa-images" title={tr("editor.s.evidence", "Les preuves")} hint={tr("editor.s.evidenceHint", "Captures, documents ou photos qui appuient la conclusion.")}>
                    <Repeater
                      items={pub.evidence}
                      onChange={(items) => patch({ evidence: items })}
                      create={() => ({ image: "", alt: "", caption: "", source: "", credit: "", date: "" })}
                      itemTitle={(item) => item.caption}
                      addLabel={tr("editor.addEvidence", "Ajouter une preuve")}
                      emptyText={tr("editor.noEvidence", "Aucune preuve ajoutée.")}
                      render={(item, update) => (
                        <>
                          <ImageField
                            value={{ url: item.image ?? "", alt: item.alt, caption: item.caption, credit: item.credit }}
                            onChange={(img) => update({ image: img.url, alt: img.alt, caption: img.caption ?? "", credit: img.credit })}
                          />
                          <div className="grid gap-3 sm:grid-cols-2">
                            <Field label={tr("editor.evidenceSource", "Source de la preuve")}>
                              <input value={item.source} onChange={(e) => update({ source: e.target.value })} className={inputCls} />
                            </Field>
                            <Field label={tr("editor.date", "Date")}>
                              <input type="date" value={item.date ?? ""} onChange={(e) => update({ date: e.target.value })} className={inputCls} />
                            </Field>
                          </div>
                        </>
                      )}
                    />
                  </EditorSection>

                  <EditorSection id="reponse" icon="fa-reply" title={tr("editor.s.contact", "Réponse de la personne concernée")} hint={tr("editor.s.contactHint", "Le droit de réponse : la personne ou l'organisation mise en cause a-t-elle été contactée ?")}>
                    <Toggle checked={pub.contact.enabled} onChange={(value) => patch({ contact: { ...pub.contact, enabled: value } })} label={tr("editor.contactEnabled", "Une personne ou une organisation a été sollicitée")} />
                    {pub.contact.enabled && (
                      <div className="grid gap-3 sm:grid-cols-2">
                        <Field label={tr("editor.party", "Personne ou organisation")}>
                          <input value={pub.contact.party} onChange={(e) => patch({ contact: { ...pub.contact, party: e.target.value } })} className={inputCls} />
                        </Field>
                        <Field label={tr("editor.contactedAt", "Date de la sollicitation")}>
                          <input type="date" value={pub.contact.contactedAt} onChange={(e) => patch({ contact: { ...pub.contact, contactedAt: e.target.value } })} className={inputCls} />
                        </Field>
                        <Field label={tr("editor.response", "Réponse obtenue")} hint={tr("editor.responseHint", "Laissez vide si aucune réponse : la page l'indiquera.")} className="sm:col-span-2">
                          <textarea rows={3} value={pub.contact.response} onChange={(e) => patch({ contact: { ...pub.contact, response: e.target.value } })} className={`${inputCls} resize-y`} />
                        </Field>
                      </div>
                    )}
                  </EditorSection>

                  <EditorSection id="sources" icon="fa-link" title={tr("editor.s.sources", "Sources utilisées")} hint={tr("editor.s.sourcesHint", "Précisez le type de chaque source et tout intérêt à signaler.")} done={sectionDone("sources")} required>
                    <Repeater
                      items={pub.sources}
                      onChange={(items) => patch({ sources: items })}
                      create={() => ({ label: "", url: "", type: "primaire" as SourceType, interest: "" })}
                      itemTitle={(item) => item.label}
                      addLabel={tr("editor.addSource", "Ajouter une source")}
                      emptyText={tr("editor.noSource", "Aucune source : au moins une est nécessaire pour publier.")}
                      render={(item, update) => (
                        <>
                          <Field label={tr("editor.sourceLabel", "Intitulé de la source")}>
                            <input value={item.label} onChange={(e) => update({ label: e.target.value })} className={inputCls} />
                          </Field>
                          <Field label={tr("editor.sourceUrl", "Lien")}>
                            <input type="url" value={item.url ?? ""} onChange={(e) => update({ url: e.target.value })} placeholder="https://…" className={inputCls} />
                          </Field>
                          <div>
                            <p className="text-sm font-semibold text-gray-700">{tr("editor.sourceType", "Type de source")}</p>
                            <div className="mt-2 grid grid-cols-3 gap-1 rounded-lg bg-gray-200/70 p-1">
                              {SOURCE_TYPES.map((st) => (
                                <button
                                  key={st}
                                  type="button"
                                  aria-pressed={item.type === st}
                                  onClick={() => update({ type: st })}
                                  className={`rounded-xl px-2 py-2 text-xs font-bold transition ${item.type === st ? "bg-white text-gray-900 shadow-sm" : "text-gray-500 hover:text-gray-900"}`}
                                >
                                  {st === "primaire"
                                    ? tr("editor.primary", "Source primaire")
                                    : st === "secondaire"
                                      ? tr("editor.secondarySource", "Source secondaire")
                                      : tr("editor.expert", "Avis d'expert")}
                                </button>
                              ))}
                            </div>
                          </div>
                          <Field label={tr("editor.interest", "Intérêt à signaler (facultatif)")}>
                            <input value={item.interest ?? ""} onChange={(e) => update({ interest: e.target.value })} className={inputCls} />
                          </Field>
                        </>
                      )}
                    />
                  </EditorSection>


                  <EditorSection id="image" icon="fa-image" title={tr("editor.s.image", "Image principale")} done={sectionDone("image") && Boolean(pub.image.url)}>
                    <ImageField value={pub.image} onChange={(image) => patch({ image })} />
                  </EditorSection>

                  <EditorSection id="equipe" icon="fa-users" title={tr("editor.s.team", "L'équipe de cette vérification")} hint={tr("editor.s.teamHint", "Affichée en fin d'article pour la transparence.")} done={sectionDone("equipe")} required>
                    <div className="grid gap-3 sm:grid-cols-3">
                      {(
                        [
                          ["verifiedBy", tr("editor.verifiedBy", "Vérifié par")],
                          ["editedBy", tr("editor.editedBy", "Édité par")],
                          ["approvedBy", tr("editor.approvedBy", "Validé par")],
                        ] as const
                      ).map(([key, label]) => (
                        <Field key={key} label={label}>
                          <input value={pub[key]} onChange={(e) => patch({ [key]: e.target.value } as Partial<Publication>)} className={`${inputCls} ${err(!pub[key].trim())}`} />
                        </Field>
                      ))}
                    </div>
                  </EditorSection>

                  <EditorSection
                    id="corrections"
                    icon="fa-pen-to-square"
                    title={tr("editor.s.corrections", "Corrections et mises à jour")}
                    hint={tr("editor.s.correctionsHint", "Affichées en haut de l'article, conformément à la politique de correction.")}
                    required={needsChangeNote(pub)}
                  >
                    {pub.corrections.length > 0 ? (
                      <ul className="space-y-2">
                        {pub.corrections.map((item, index) => (
                          <li key={`${item.date}-${index}`} className="rounded-lg bg-gray-50 p-4 text-sm ring-1 ring-gray-200">
                            <p className="text-xs font-bold text-gray-500">
                              {item.kind === "mise-a-jour" ? tr("editor.update", "Mise à jour") : tr("editor.correction", "Correction")} ·{" "}
                              {new Date(item.date).toLocaleDateString(INTL_LOCALES[language], { dateStyle: "long" })}
                            </p>
                            <p className="mt-1 text-gray-800">{item.text}</p>
                            <p className="mt-1 text-xs text-gray-500">
                              {tr("editor.reason", "Motif (interne)")} : {item.reason}
                            </p>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="text-sm text-gray-500">{tr("editor.noCorrection", "Aucune correction.")}</p>
                    )}

                    {needsChangeNote(pub) ? (
                      <div className="space-y-3 rounded-lg bg-brand-light/60 p-4 ring-1 ring-brand-red/10">
                        <p className="text-sm font-bold text-gray-900">
                          {tr("editor.changeTitle", "Note pour cette modification")}
                          <span className="ml-2 text-xs font-semibold text-gray-500">
                            {tr("editor.changeHint", "Obligatoire : l'article est déjà publié. Un changement de verdict est toujours une correction.")}
                          </span>
                        </p>
                        <Field label={tr("editor.kind", "Nature")}>
                          <select
                            value={pub.change.kind}
                            onChange={(e) => patch({ change: { ...pub.change, kind: e.target.value as "correction" | "mise-a-jour" } })}
                            className={inputCls}
                          >
                            <option value="correction">{tr("editor.correction", "Correction")}</option>
                            <option value="mise-a-jour">{tr("editor.update", "Mise à jour")}</option>
                          </select>
                        </Field>
                        <Field label={tr("editor.reason", "Motif (interne)")}>
                          <input
                            value={pub.change.reason}
                            onChange={(e) => patch({ change: { ...pub.change, reason: e.target.value } })}
                            className={`${inputCls} ${err(pub.change.reason.trim().length < 5)}`}
                          />
                        </Field>
                        <Field label={tr("editor.publicText", "Texte affiché aux lecteurs")}>
                          <textarea
                            rows={3}
                            value={pub.change.text}
                            onChange={(e) => patch({ change: { ...pub.change, text: e.target.value } })}
                            className={`${inputCls} resize-y ${err(pub.change.text.trim().length < 5)}`}
                          />
                        </Field>
                      </div>
                    ) : (
                      <p className="text-xs text-gray-500">
                        {tr("editor.correctionsLater", "Après la publication, chaque modification de l'article demandera une note de correction ou de mise à jour.")}
                      </p>
                    )}
                  </EditorSection>
                </>
              )}

              {/* =================== COURS EMI =================== */}
              {kind === "resource" && (
                <>
                  <EditorSection id="presentation" icon="fa-palette" title={tr("editor.s.presentation", "Rubrique et icône")} hint={tr("editor.s.presentationHint", "La rubrique définit l'onglet et la couleur du visuel sur le portail.")}>
                    <div className="grid grid-cols-3 gap-2">
                      {MEDIA_CATEGORIES.map((cat) => {
                        const active = pub.category === cat;
                        return (
                          <button
                            key={cat}
                            type="button"
                            aria-pressed={active}
                            onClick={() => patch({ category: cat })}
                            className={`relative overflow-hidden rounded-lg bg-gradient-to-br p-4 text-left text-sm font-bold text-white transition duration-300 hover:-translate-y-0.5 ${CATEGORY_TONE[cat]} ${
                              active ? "shadow-lg ring-4 ring-gray-900/15" : "opacity-60 hover:opacity-100"
                            }`}
                          >
                            {active && <i className="fa-solid fa-circle-check absolute right-3 top-3" aria-hidden="true" />}
                            {categoryLabels[cat]}
                          </button>
                        );
                      })}
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-gray-700">{tr("editor.icon", "Icône")}</p>
                      <div className="mt-2 grid grid-cols-6 gap-2 sm:grid-cols-12">
                        {MEDIA_ICONS.map((icon) => {
                          const active = pub.icon === icon;
                          return (
                            <button
                              key={icon}
                              type="button"
                              aria-pressed={active}
                              aria-label={icon}
                              title={icon}
                              onClick={() => patch({ icon })}
                              className={`flex aspect-square items-center justify-center overflow-hidden rounded-xl transition ${
                                active ? "bg-gray-900 text-white shadow-md" : "bg-gray-100 text-gray-600 hover:bg-brand-light hover:text-brand-red"
                              }`}
                            >
                              <PortalIcon name={icon} style={{ fontSize: 22 }} />
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </EditorSection>

                  <EditorSection id="image" icon="fa-image" title={tr("editor.s.image", "Image principale")} hint={tr("editor.s.courseImageHint", "Image à la une du cours : cartes du catalogue, bandeau du cours, accueil. Sans image, le visuel reprend la couleur de la rubrique et l'icône.")} done={sectionDone("image") && Boolean(pub.image.url)}>
                    <ImageField value={pub.image} onChange={(image) => patch({ image })} />
                  </EditorSection>

                  <EditorSection id="introduction" icon="fa-align-left" title={tr("editor.s.intro", "Introduction")} hint={tr("editor.s.courseIntroHint", "Texte de la section « Présentation du cours » : à qui s'adresse le cours, ce qu'il apporte. Les titres des modules forment ensuite les objectifs d'apprentissage.")} done={sectionDone("introduction")} required>
                    <RichTextEditor value={pub.intro} onChange={(html) => patch({ intro: html })} allowImages ariaLabel={tr("editor.s.intro", "Introduction")} invalid={showErrors && !pub.intro} />
                  </EditorSection>

                  <EditorSection
                    id="fiche"
                    icon="fa-id-card"
                    title={tr("editor.s.sheet", "Fiche pédagogique")}
                    hint={tr("editor.s.sheetHint", "Affichée dans la présentation du cours : domaine, niveau, durée, modalité, public, compétence visée et objectifs.")}
                    done={hasCourseContent(pub.course)}
                  >
                    <div className="space-y-4">
                      <SheetFields course={pub.course} patch={patchCourse} />
                      <ObjectivesField course={pub.course} patch={patchCourse} />
                    </div>
                  </EditorSection>
                  <EditorSection id="parties" icon="fa-layer-group" title={tr("editor.s.modules", "Modules du cours")} hint={tr("editor.s.modulesHint", "Chaque module devient une section repliable du cours, avec le bouton « Marquer comme terminé ». Rédigez en paragraphes et illustrez avec des images, tableaux, graphiques ou vidéos.")} done={sectionDone("parties")} required>
                    <Repeater
                      items={pub.blocks}
                      onChange={(items) => patch({ blocks: items })}
                      create={emptyBlock}
                      itemTitle={(item, i) => (item.title ? `${tr("editor.module", "Module")} ${i + 1} : ${item.title}` : "")}
                      addLabel={tr("editor.addModule", "Ajouter un module")}
                      render={(block, update) => <BlockFields block={block} update={update} allowSubs />}
                    />
                  </EditorSection>
                  <EditorSection
                    id="evaluation"
                    icon="fa-list-check"
                    title={tr("editor.s.evaluation", "Évaluation finale")}
                    hint={tr("editor.s.evaluationHint", "Quiz noté (avec attestation au-dessus du score minimal), puis mise en situation et travaux pratiques.")}
                    done={pub.course.quiz.length > 0}
                  >
                    <QuizEditor course={pub.course} patch={patchCourse}>
                      <div className="pt-2">
                        <p className="mb-2 text-sm font-semibold text-gray-700">{tr("editor.course.practical", "Évaluation pratique et travaux pratiques")}</p>
                        <RichTextEditor value={pub.course.practical} onChange={(html) => patchCourse({ practical: html })} allowImages allowEmbeds ariaLabel={tr("editor.course.practical", "Évaluation pratique et travaux pratiques")} minHeight={180} />
                      </div>
                    </QuizEditor>
                  </EditorSection>
                  <EditorSection id="conclusion" icon="fa-flag-checkered" title={tr("editor.s.conclusion", "Conclusion")} done={Boolean(pub.course.conclusion)}>
                    <RichTextEditor value={pub.course.conclusion} onChange={(html) => patchCourse({ conclusion: html })} allowImages ariaLabel={tr("editor.s.conclusion", "Conclusion")} minHeight={140} />
                  </EditorSection>
                  <EditorSection
                    id="formateur"
                    icon="fa-person-chalkboard"
                    title={tr("editor.s.trainer", "Guide du formateur")}
                    hint={tr("editor.s.trainerHint", "Section repliable « Pour les formateurs » en bas du cours : méthodes d'animation, déroulé, corrigés, grille d'évaluation.")}
                    done={Boolean(pub.course.trainerGuide)}
                  >
                    <RichTextEditor value={pub.course.trainerGuide} onChange={(html) => patchCourse({ trainerGuide: html })} allowImages allowEmbeds ariaLabel={tr("editor.s.trainer", "Guide du formateur")} minHeight={200} />
                  </EditorSection>
                  <EditorSection id="documents" icon="fa-file-arrow-down" title={tr("editor.s.documents", "Documents à télécharger")} hint={tr("editor.s.documentsHint", "Version PDF ou Word, annexes, fiches pratiques : les visiteurs les téléchargent depuis la page.")} done={pub.attachments.length > 0}>
                    <AttachmentsField value={pub.attachments} onChange={(attachments) => patch({ attachments })} />
                  </EditorSection>
                </>
              )}

              {/* =================== ARTICLE / RAPPORT =================== */}
              {kind === "article" && (
                <>
                  <EditorSection id="image" icon="fa-image" title={tr("editor.s.image", "Image principale")} done={sectionDone("image") && Boolean(pub.image.url)}>
                    <ImageField value={pub.image} onChange={(image) => patch({ image })} />
                  </EditorSection>
                  <EditorSection id="corps" icon="fa-file-lines" title={tr("editor.s.body", "Corps du texte")} hint={tr("editor.s.bodyHint", "Utilisez les titres de section pour structurer le texte.")} done={sectionDone("corps")} required>
                    <RichTextEditor value={pub.body} onChange={(html) => patch({ body: html })} allowImages allowEmbeds ariaLabel={tr("editor.s.body", "Corps du texte")} minHeight={420} invalid={showErrors && !pub.body} />
                  </EditorSection>
                  {hasAttachments(pub.type) && (
                    <EditorSection id="documents" icon="fa-file-arrow-down" title={tr("editor.s.documents", "Documents à télécharger")} hint={tr("editor.s.documentsHint", "Version PDF ou Word, annexes, fiches pratiques : les visiteurs les téléchargent depuis la page.")} done={pub.attachments.length > 0}>
                    <AttachmentsField value={pub.attachments} onChange={(attachments) => patch({ attachments })} />
                  </EditorSection>
                  )}
                </>
              )}
            </div>

            {/* ============================ Panneau latéral ============================ */}
            <aside className="space-y-5 lg:sticky lg:top-6 lg:self-start">
              {/* Aperçu de la carte */}
              <section className="overflow-hidden rounded-xl bg-white shadow-sm ring-1 ring-gray-200">
                <p className="px-5 pt-4 text-[0.625rem] font-bold uppercase tracking-widest text-gray-400">{tr("editor.preview", "Aperçu sur le portail")}</p>
                <div className="p-4">
                  <div className="rounded-lg bg-gray-50 p-3 ring-1 ring-gray-100">
                    <div
                      className={`relative flex aspect-[16/9] items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br ${
                        kind === "resource" ? CATEGORY_TONE[pub.category] : TYPE_META[pub.type].cover
                      }`}
                    >
                      {pub.image.url ? (
                        <img src={pub.image.url} alt="" className="absolute inset-0 h-full w-full object-cover" />
                      ) : kind === "resource" ? (
                        <PortalIcon name={pub.icon} className="text-white" style={{ fontSize: 56 }} />
                      ) : (
                        <i className={`fa-solid ${TYPE_META[pub.type].icon} text-4xl text-white/40`} aria-hidden="true" />
                      )}
                    </div>
                    <div className="px-1 pb-1 pt-3">
                      <div className="flex flex-wrap items-center gap-2">
                        {kind === "factcheck" &&
                          (verdict ? (
                            <span className={`rounded-full px-2.5 py-0.5 text-[0.6875rem] font-bold ${verdict.className}`}>{verdict.label}</span>
                          ) : (
                            <span className="rounded-full bg-gray-200 px-2.5 py-0.5 text-[0.6875rem] font-bold text-gray-500">{tr("editor.noVerdict", "Verdict ?")}</span>
                          ))}
                        <span className="text-[0.6875rem] text-gray-500">{kind === "resource" ? categoryLabels[pub.category] : vocab.thematiquesByKey[pub.thematique]?.label}</span>
                      </div>
                      <p className={`mt-2 line-clamp-2 font-display text-base font-bold leading-6 ${pub.title ? "text-gray-900" : "text-gray-300"}`}>
                        {pub.title || tr("editor.untitledPub", "Publication sans titre")}
                      </p>
                      <p className={`mt-1 line-clamp-3 text-xs leading-5 ${pub.summary ? "text-gray-600" : "text-gray-300"}`}>
                        {pub.summary || tr("publications.previewSummary", "Le résumé apparaîtra ici.")}
                      </p>
                      <p className="mt-2 text-[0.6875rem] text-gray-400">
                        {readingMinutes(pub)} min · {wordCount(pub)} {tr("editor.words", "mots")}
                      </p>
                    </div>
                  </div>
                </div>
              </section>

              {/* Contrôles avant publication */}
              <section className="rounded-xl bg-white p-5 ring-1 ring-gray-200">
                <div className="flex items-center gap-4">
                  <div className="relative h-16 w-16 shrink-0">
                    <svg viewBox="0 0 60 60" className="h-full w-full -rotate-90" aria-hidden="true">
                      <circle cx="30" cy="30" r="26" fill="none" stroke="#f3f4f6" strokeWidth="6" />
                      <circle
                        cx="30"
                        cy="30"
                        r="26"
                        fill="none"
                        stroke={ready ? "#16a34a" : "#af101a"}
                        strokeWidth="6"
                        strokeLinecap="round"
                        strokeDasharray={ring}
                        strokeDashoffset={ring * (1 - percent / 100)}
                        className="transition-all duration-700"
                      />
                    </svg>
                    <span className="absolute inset-0 flex items-center justify-center font-display text-sm font-extrabold text-gray-900">{percent}%</span>
                  </div>
                  <div>
                    <p className="text-[0.625rem] font-bold uppercase tracking-widest text-gray-400">{tr("editor.readiness", "Prêt à publier")}</p>
                    <p className={`font-display text-lg font-extrabold ${ready ? "text-green-700" : "text-gray-900"}`}>
                      {ready ? tr("editor.ready", "Tout est prêt") : `${done}/${checks.length} ${tr("editor.items", "éléments")}`}
                    </p>
                  </div>
                </div>
                <ul className="mt-4 space-y-1">
                  {checks.map((c) => (
                    <li key={c.key}>
                      <button type="button" onClick={() => goTo(c.section)} className="flex w-full items-center gap-2.5 rounded-xl px-2 py-1.5 text-left text-sm transition hover:bg-gray-50">
                        <span className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[0.625rem] ${c.ok ? "bg-green-500 text-white" : "bg-gray-100 text-gray-300"}`}>
                          <i className="fa-solid fa-check" aria-hidden="true" />
                        </span>
                        <span className={c.ok ? "font-semibold text-gray-800" : "text-gray-500"}>{c.label}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </section>

              {kind === "factcheck" && (
                <section className="relative overflow-hidden rounded-xl bg-gradient-to-br from-gray-900 via-gray-800 to-gray-700 p-5 text-white shadow-lg">
                  <span className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full border border-white/10" />
                  <p className="relative text-[0.625rem] font-bold uppercase tracking-widest text-white/60">{tr("editor.inBrief", "En bref")}</p>
                  <p className="relative mt-2 line-clamp-3 text-sm text-white/90">{htmlPreview(pub.claim) || pub.summary.trim() || tr("editor.claimMissing", "Affirmation à renseigner.")}</p>
                  <div className="relative mt-3">
                    {verdict ? (
                      <span className={`inline-flex rounded-full px-4 py-1.5 text-sm font-bold shadow ${verdict.className}`}>{verdict.label}</span>
                    ) : (
                      <span className="inline-flex rounded-full bg-white/15 px-4 py-1.5 text-sm font-bold">{tr("editor.noVerdict", "Verdict ?")}</span>
                    )}
                  </div>
                </section>
              )}
            </aside>
          </div>
        </div>
      </div>

      {/* Confirmation de fermeture */}
      {confirmClose && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-gray-900/40 p-4 backdrop-blur-[2px]" onClick={() => setConfirmClose(false)}>
          <div role="alertdialog" aria-modal="true" onClick={(e) => e.stopPropagation()} className="w-full max-w-sm rounded-xl bg-white p-6 text-center shadow-2xl">
            <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-lg bg-amber-50 text-xl text-amber-600">
              <i className="fa-solid fa-triangle-exclamation" aria-hidden="true" />
            </span>
            <h2 className="mt-4 font-display text-lg font-bold text-gray-900">{tr("editor.leaveTitle", "Quitter sans enregistrer ?")}</h2>
            <p className="mt-1 text-sm text-gray-500">{tr("editor.leaveText", "Vos dernières modifications seront perdues.")}</p>
            <div className="mt-6 grid grid-cols-2 gap-2">
              <button type="button" onClick={onClose} className="rounded-full px-4 py-2.5 text-sm font-bold text-gray-700 ring-1 ring-gray-300 transition hover:bg-gray-50">
                {tr("editor.leave", "Quitter")}
              </button>
              <button
                type="button"
                onClick={() => {
                  setConfirmClose(false);
                  void save(null);
                }}
                className="rounded-full bg-brand-red px-4 py-2.5 text-sm font-bold text-white shadow-md shadow-brand-red/25"
              >
                {tr("editor.saveDraft", "Enregistrer")}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* Texte brut d'un HTML pour l'aperçu. */
function htmlPreview(html: string): string {
  return html.replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim();
}

/* ================================================================== */
/* Champs d'un module de cours (ContentBlock)                          */
/* ================================================================== */

function BlockFields({ block, update, allowSubs = false }: { block: EditorBlock; update: (patch: Partial<EditorBlock>) => void; allowSubs?: boolean }) {
  const tr = useTr();
  const [showList, setShowList] = useState(block.listItems.length > 0 || Boolean(block.listIntro));
  const [showAfter, setShowAfter] = useState(Boolean(block.after));
  const [showCta, setShowCta] = useState(Boolean(block.ctaLabel));

  const Option = ({ on, label, icon, onClick }: { on: boolean; label: string; icon: string; onClick: () => void }) => (
    <button
      type="button"
      aria-pressed={on}
      onClick={onClick}
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold transition ${
        on ? "bg-gray-900 text-white" : "bg-white text-gray-600 ring-1 ring-gray-200 hover:text-brand-red"
      }`}
    >
      <i className={`fa-solid ${icon}`} aria-hidden="true" />
      {label}
    </button>
  );

  return (
    <>
      {allowSubs ? (
        <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_12rem]">
          <Field label={tr("editor.moduleTitle", "Titre du module")}>
            <input value={block.title} onChange={(e) => update({ title: e.target.value })} className={`${inputCls} font-semibold`} />
          </Field>
          <Field label={tr("editor.course.moduleDuration", "Durée indicative")}>
            <input value={block.duration ?? ""} onChange={(e) => update({ duration: e.target.value })} maxLength={60} placeholder={tr("editor.course.moduleDurationPh", "45 à 60 minutes")} className={inputCls} />
          </Field>
        </div>
      ) : (
        <Field label={tr("editor.lessonTitle", "Titre de la leçon")}>
          <input value={block.title} onChange={(e) => update({ title: e.target.value })} className={`${inputCls} font-semibold`} />
        </Field>
      )}
      <div>
        <p className="mb-1 text-sm font-semibold text-gray-700">{tr("editor.moduleContent", "Contenu de la leçon")}</p>
        <p className="mb-2 text-xs text-gray-500">
          {tr(
            "editor.moduleContentHint",
            "Rédigez en paragraphes complets. La barre d'outils insère intertitres, images, tableaux, graphiques et vidéos à l'endroit du curseur.",
          )}
        </p>
        <RichTextEditor
          value={block.paras}
          onChange={(html) => update({ paras: html })}
          allowImages
          allowEmbeds
          ariaLabel={tr("editor.moduleContent", "Contenu de la leçon")}
          placeholder={tr("editor.modulePlaceholder", "Rédigez la leçon de ce module…")}
          minHeight={allowSubs ? 240 : 140}
        />
      </div>
      <Field
        label={allowSubs ? tr("editor.keyPoint", "À retenir (facultatif)") : tr("editor.highlight", "Phrase mise en évidence (facultatif)")}
        hint={
          allowSubs
            ? tr("editor.keyPointHint", "Encadré « À retenir » affiché à la fin du module, après les leçons.")
            : tr("editor.highlightHint2", "Affichée dans un encadré, avec un liseré rouge : l'idée à retenir du module.")
        }
      >
        <input value={block.highlight} onChange={(e) => update({ highlight: e.target.value })} className={inputCls} />
      </Field>

      <div className="flex flex-wrap gap-2">
        <Option on={showList} icon="fa-list-ul" label={tr("editor.addList", "Liste")} onClick={() => setShowList(!showList)} />
        <Option on={showAfter} icon="fa-paragraph" label={tr("editor.addAfter", "Texte après la liste")} onClick={() => setShowAfter(!showAfter)} />
        <Option on={showCta} icon="fa-hand-pointer" label={tr("editor.addCta", "Bouton d'action")} onClick={() => setShowCta(!showCta)} />
      </div>

      {showList && (
        <div className="space-y-3 rounded-lg bg-white p-4 ring-1 ring-gray-200">
          <Field label={tr("editor.listIntro", "Phrase d'introduction de la liste")}>
            <input value={block.listIntro} onChange={(e) => update({ listIntro: e.target.value })} className={inputCls} />
          </Field>
          <StringListEditor items={block.listItems} onChange={(items) => update({ listItems: items })} addLabel={tr("editor.addItem", "Ajouter un élément")} />
        </div>
      )}
      {showAfter && (
        <div>
          <p className="mb-2 text-sm font-semibold text-gray-700">{tr("editor.addAfter", "Texte après la liste")}</p>
          <RichTextEditor value={block.after} onChange={(html) => update({ after: html })} allowImages allowEmbeds ariaLabel={tr("editor.addAfter", "Texte après la liste")} minHeight={90} />
        </div>
      )}
      {showCta && (
        <div className="grid gap-3 rounded-lg bg-white p-4 ring-1 ring-gray-200 sm:grid-cols-2">
          <Field label={tr("editor.ctaLabel", "Texte du bouton")}>
            <input value={block.ctaLabel} onChange={(e) => update({ ctaLabel: e.target.value })} className={inputCls} />
          </Field>
          <Field label={tr("editor.ctaTo", "Lien du bouton")}>
            <input value={block.ctaTo} onChange={(e) => update({ ctaTo: e.target.value })} placeholder="/participez/soumettre-une-information" className={inputCls} />
          </Field>
        </div>
      )}

      {allowSubs && (
        <div className="rounded-lg bg-white/60 p-4 border border-dashed border-gray-300">
          <p className="text-sm font-bold text-gray-900">{tr("editor.lessons", "Leçons du module")}</p>
          <p className="mb-3 mt-0.5 text-xs text-gray-500">
            {tr("editor.lessonsHint", "Chaque leçon est numérotée sur le site (1.1, 1.2…). Utilisez le menu « Encadré » pour les études de cas, exemples et exercices.")}
          </p>
          <Repeater
            items={block.subs}
            onChange={(subs) => update({ subs })}
            create={emptyBlock}
            itemTitle={(sub) => sub.title}
            addLabel={tr("editor.addLesson", "Ajouter une leçon")}
            render={(sub, updateSub) => <BlockFields block={sub} update={updateSub} />}
          />
        </div>
      )}
    </>
  );
}


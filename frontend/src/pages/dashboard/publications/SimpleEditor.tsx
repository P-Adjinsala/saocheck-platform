import { useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";
import RichTextEditor from "../../../components/editor/RichTextEditor";
import { ImageField, inputCls, invalidCls } from "../../../components/editor/EditorFields";
import { useTr } from "../../../components/editor/useTr";
import { useEditorialVocabulary } from "../../../constants/editorial";
import { MEDIA_TONE } from "../../../components/public/mediaTone";
import PortalIcon from "../../../components/ui/PortalIcon";
import { MEDIA_CATEGORIES, MEDIA_CATEGORY_LABELS } from "../../../data/mediaResources";
import { useLocalized } from "../../../i18n/localized";
import { htmlToText } from "../../../utils/html";
import type { SourceType } from "../../../types/factCheck";
import { needsChangeNote } from "./apiMapping";
import { MEDIA_ICONS, checklist, emptyBlock, hasAttachments, kindOf, slugify, type EditorBlock, type Publication, type PubType } from "./model";
import AttachmentsField from "../../../components/editor/AttachmentsField";
import { findBlockingProblem, primaryButton } from "./validation";
import { SavedButActionFailed, type WorkflowAction } from "./workflow";

/*
 * Éditeur simple, sur le modèle de WordPress, pour tous les types de publication.
 *  - Au centre : le titre, le chapô, puis le texte.
 *      · vérification : un seul texte libre (avec un rappel des parties attendues et un plan type) ;
 *      · article et rapport : un seul texte, avec images, tableaux, graphiques et vidéos ;
 *      · cours EMI : présentation, puis les modules les uns sous les autres
 *        (titre, leçon en texte riche, idée à retenir).
 *  - À droite : Publier, Verdict, Catégorie ou Rubrique et icône, Image à la une, Sources.
 * Rien d'autre à l'écran. Les champs avancés (publication d'origine, preuves, droit de réponse,
 * équipe, adresse de la page, listes et sous-parties des modules) restent dans l'éditeur complet,
 * ouvert par « Plus d'options ». Les données et les règles de publication sont les mêmes.
 */

interface SimpleEditorProps {
  initial: Publication;
  initialDirty?: boolean;
  isNew: boolean;
  primaryAction: WorkflowAction | null;
  canSave: boolean;
  onSave: (publication: Publication, action: WorkflowAction | null) => Promise<void>;
  onClose: () => void;
  /** Ouvre l'éditeur complet avec la saisie en cours ; `remember` : retenir ce choix. */
  onSwitchMode: (current: Publication, dirty: boolean, remember?: boolean) => void;
}

/** Parties de l'éditeur complet absentes d'ici. */
const FULL_ONLY = new Set(["affirmation", "preuves", "reponse", "equipe", "evaluation", "fiche", "conclusion", "formateur"]);

export default function SimpleEditor({ initial, initialDirty = false, isNew, primaryAction, canSave, onSave, onClose, onSwitchMode }: SimpleEditorProps) {
  const tr = useTr();
  const [pub, setPub] = useState<Publication>(initial);
  const [dirty, setDirty] = useState(initialDirty);
  const [slugTouched] = useState(Boolean(initial.slug));
  const [showErrors, setShowErrors] = useState(false);
  const [confirmClose, setConfirmClose] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<{ message: string; fullOnly: boolean } | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const titleRef = useAutoGrow(pub.title);
  const summaryRef = useAutoGrow(pub.summary);

  const isFactCheck = kindOf(pub.type) === "factcheck";
  const isResource = kindOf(pub.type) === "resource";
  const categoryLabels = useLocalized(MEDIA_CATEGORY_LABELS);
  const missing = useMemo(() => checklist(pub, tr).filter((c) => !c.ok), [pub, tr]);
  const isMissing = (key: string) => showErrors && missing.some((c) => c.key === key);
  // « Publier » ne s'active que lorsque les éléments obligatoires sont remplis.
  const primary = primaryButton(primaryAction, missing.length === 0);
  const notReady = primary.blocked ? tr("editor.notReady", "Complétez les éléments obligatoires pour publier.") : undefined;
  const vocab = useEditorialVocabulary();
  const verdict = vocab.verdictsByKey[pub.verdict];

  function patch(values: Partial<Publication>) {
    setPub((current) => {
      const next = { ...current, ...values };
      if (values.title !== undefined && !slugTouched && !current.publishedAt) next.slug = slugify(values.title);
      return next;
    });
    setDirty(true);
    setError(null);
  }

  const typeLabel = (type: PubType) =>
    ({
      verification: tr("publications.types.verification", "Vérification"),
      article: tr("publications.types.article", "Article"),
      cours: tr("publications.types.cours", "Cours"),
      rapport: tr("publications.types.rapport", "Rapport"),
    })[type];

  // Titre de la barre pour une nouvelle publication, accordé au type (« Nouveau cours », « Nouvel article »…).
  const newLabel = (type: PubType) =>
    ({
      verification: tr("editor.newType.verification", "Nouvelle vérification"),
      article: tr("editor.newType.article", "Nouvel article"),
      cours: tr("editor.newType.cours", "Nouveau cours"),
      rapport: tr("editor.newType.rapport", "Nouveau rapport"),
    })[type];

  // Les étapes de l'ancien circuit de validation s'affichent comme des brouillons.
  const rawStage = isFactCheck ? (pub.stage ?? "draft") : pub.status;
  const stage = rawStage === "edition" || rawStage === "chief_review" ? "draft" : rawStage;
  const statusLabel = (
    {
      draft: tr("editor.status.draft", "Brouillon"),
      published: tr("editor.status.published", "Publié"),
      unpublished: tr("editor.status.unpublished", "Retiré du portail"),
      archived: tr("editor.status.archived", "Archivé"),
    } as Record<string, string>
  )[stage];

  /* ---------- Raccourcis : Ctrl+S enregistre, Échap ferme ---------- */
  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "s") {
        event.preventDefault();
        if (canSave) void save(null);
      }
      if (event.key === "Escape" && !confirmClose) requestClose();
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  });

  function requestClose() {
    if (dirty) setConfirmClose(true);
    else onClose();
  }

  function goTo(section: string) {
    const target = scrollRef.current?.querySelector<HTMLElement>(`[data-section="${section}"]`);
    if (!target) return;
    target.scrollIntoView({ behavior: "smooth", block: "center" });
    target.querySelector<HTMLElement>("input, textarea, select, [contenteditable='true']")?.focus({ preventScroll: true });
  }

  async function save(action: WorkflowAction | null) {
    if (saving) return;
    const problem = findBlockingProblem(pub, action, tr);
    if (problem) {
      setShowErrors(true);
      setError({ message: problem.message, fullOnly: FULL_ONLY.has(problem.section) });
      goTo(problem.section);
      return;
    }
    setError(null);
    setSaving(true);
    try {
      await onSave({ ...pub, slug: pub.slug || slugify(pub.title) }, action);
      setDirty(false);
    } catch (failure) {
      if (failure instanceof SavedButActionFailed) {
        const { saved } = failure;
        setPub((current) => ({ ...current, id: saved.id, stage: saved.stage, status: saved.status, authorId: saved.authorId, slug: saved.slug }));
        setDirty(false);
      }
      setError({ message: failure instanceof Error ? failure.message : tr("editor.err.save", "L'enregistrement a échoué."), fullOnly: false });
    } finally {
      setSaving(false);
    }
  }

  const err = (condition: boolean) => (showErrors && condition ? invalidCls : "");

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-gray-100" role="dialog" aria-modal="true" aria-label={tr("editor.title", "Espace d'édition")}>
      {/* ============================ Barre supérieure ============================ */}
      <header className="flex shrink-0 items-center gap-3 border-b border-gray-200 bg-white px-4 py-3 sm:px-6">
        <button
          type="button"
          onClick={requestClose}
          aria-label={tr("editor.back", "Retour aux publications")}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-gray-500 ring-1 ring-gray-200 transition hover:bg-gray-900 hover:text-white"
        >
          <i className="fa-solid fa-arrow-left" aria-hidden="true" />
        </button>
        <p className="min-w-0 flex-1 truncate text-sm font-bold text-gray-900">
          {isNew ? newLabel(pub.type) : typeLabel(pub.type)}
        </p>
        <span className={`hidden text-xs font-semibold md:inline ${dirty ? "text-amber-600" : "text-gray-400"}`}>
          {dirty ? tr("editor.unsaved", "Modifications non enregistrées") : tr("editor.saved", "Enregistré")}
        </span>
        {canSave && primaryAction && (
          <button
            type="button"
            onClick={() => void save(primaryAction)}
            disabled={saving || primary.blocked}
            aria-label={primaryAction.label}
            title={notReady}
            className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-bold text-white transition ${saving ? "opacity-60" : ""} ${primary.className}`}
          >
            <i className={`fa-solid ${primaryAction.icon}`} aria-hidden="true" />
            <span className="hidden sm:inline">{primaryAction.label}</span>
          </button>
        )}
      </header>

      {error && (
        <div role="alert" className="flex shrink-0 flex-wrap items-center gap-3 border-b border-brand-red/10 bg-brand-light px-6 py-3 text-sm font-semibold text-brand-red">
          <i className="fa-solid fa-circle-exclamation" aria-hidden="true" />
          <span className="flex-1">{error.message}</span>
          {error.fullOnly && (
            <button type="button" onClick={() => onSwitchMode(pub, dirty)} className="rounded-full bg-white px-3 py-1 text-xs font-bold text-brand-red ring-1 ring-brand-red/20">
              {tr("editor.moreOptions", "Plus d'options")}
            </button>
          )}
        </div>
      )}

      <div ref={scrollRef} className="min-h-0 flex-1 overflow-y-auto">
        <div className="grid gap-5 px-3 py-4 md:px-4 lg:px-5 lg:py-5 lg:grid-cols-[minmax(0,1fr)_18.75rem]">
          {/* ============================ Rédaction ============================ */}
          <article className="min-w-0 rounded-xl bg-white px-4 py-5 shadow-sm ring-1 ring-gray-200 sm:px-6 sm:py-7">
            <div data-section="essentiel">
              <textarea
                ref={titleRef}
                value={pub.title}
                rows={1}
                maxLength={140}
                onChange={(e) => patch({ title: e.target.value.replace(/\n/g, " ") })}
                placeholder={tr("editor.simple.title", "Ajouter un titre")}
                aria-label={tr("editor.titleField", "Titre")}
                className={`w-full resize-none overflow-hidden rounded-xl border-0 bg-transparent px-0 font-display text-3xl font-extrabold leading-tight text-gray-900 outline-none placeholder:text-gray-300 ${err(pub.title.trim().length < 10)}`}
              />
              <textarea
                ref={summaryRef}
                value={pub.summary}
                rows={1}
                maxLength={280}
                onChange={(e) => patch({ summary: e.target.value })}
                placeholder={
                  isResource
                    ? tr("editor.simple.description", "Description courte : ce que le cours apporte, en une ou deux phrases")
                    : tr("editor.simple.summary", "Chapô : résumez l'article en une ou deux phrases")
                }
                aria-label={isResource ? tr("editor.description", "Description courte") : tr("editor.excerpt", "Résumé (chapô)")}
                className={`mt-3 w-full resize-none overflow-hidden rounded-xl border-0 bg-transparent px-0 text-lg leading-8 text-gray-600 outline-none placeholder:text-gray-300 ${err(pub.summary.trim().length < 20)}`}
              />
            </div>

            <div className="mt-8 space-y-7">
              {isFactCheck ? (
                <Part section="contexte" label={tr("editor.simple.factText", "Texte de la vérification")} missing={isMissing("text")}>
                  <div className="mb-3 flex flex-wrap items-center gap-x-3 gap-y-2 rounded-lg bg-gray-50 px-4 py-3 text-sm text-gray-600 ring-1 ring-gray-200">
                    <i className="fa-solid fa-list-check text-gray-400" aria-hidden="true" />
                    <span className="min-w-0 flex-1">
                      {tr(
                        "editor.simple.factPlan",
                        "Texte libre. Vérifiez qu'il couvre : ce qui circule, le contexte, la démarche de vérification et la conclusion.",
                      )}
                    </span>
                    {!htmlToText(pub.context).trim() && (
                      <button
                        type="button"
                        onClick={() => patch({ context: planTemplate(pub.lang, tr) })}
                        className="rounded-full bg-white px-3 py-1 text-xs font-bold text-gray-700 ring-1 ring-gray-300 transition hover:text-gray-900 hover:ring-gray-900"
                      >
                        {tr("editor.simple.insertPlan", "Insérer le plan type")}
                      </button>
                    )}
                  </div>
                  <RichTextEditor
                    value={pub.context}
                    onChange={(html) => patch({ context: html })}
                    minHeight={460}
                    allowImages
                    allowEmbeds
                    showWordCount={false}
                    ariaLabel={tr("editor.simple.factText", "Texte de la vérification")}
                    placeholder={tr("editor.simple.factTextPlaceholder", "Rédigez la vérification, avec vos intertitres, images et vidéos…")}
                    invalid={isMissing("text")}
                  />
                </Part>
              ) : isResource ? (
                <>
                  <Part section="introduction" label={tr("editor.simple.courseIntro", "Présentation du cours")} missing={isMissing("intro")}>
                    <RichTextEditor
                      value={pub.intro}
                      onChange={(html) => patch({ intro: html })}
                      minHeight={140}
                      allowImages
                      showWordCount={false}
                      ariaLabel={tr("editor.simple.courseIntro", "Présentation du cours")}
                      placeholder={tr("editor.simple.courseIntroPlaceholder", "À qui s'adresse le cours, ce qu'il apporte…")}
                      invalid={isMissing("intro")}
                    />
                  </Part>
                  <section data-section="parties" className="space-y-5">
                    <p className={`text-xs font-bold uppercase tracking-wider ${isMissing("blocks") ? "text-brand-red" : "text-gray-400"}`}>
                      {tr("editor.s.modules", "Modules du cours")}
                    </p>
                    {pub.blocks.map((block, index) => (
                      <ModuleField
                        key={index}
                        block={block}
                        index={index}
                        total={pub.blocks.length}
                        invalid={isMissing("blocks") && index === 0}
                        onChange={(values) => patch({ blocks: pub.blocks.map((item, i) => (i === index ? { ...item, ...values } : item)) })}
                        onMove={(offset) => {
                          const next = [...pub.blocks];
                          const [moved] = next.splice(index, 1);
                          next.splice(index + offset, 0, moved);
                          patch({ blocks: next });
                        }}
                        onRemove={() => patch({ blocks: pub.blocks.filter((_, i) => i !== index) })}
                        onMoreOptions={() => onSwitchMode(pub, dirty)}
                      />
                    ))}
                    <button
                      type="button"
                      onClick={() => patch({ blocks: [...pub.blocks, emptyBlock()] })}
                      className="flex w-full items-center justify-center gap-2 rounded-xl border-2 border-dashed border-gray-200 py-4 text-sm font-bold text-gray-500 transition hover:border-gray-900 hover:text-gray-900"
                    >
                      <i className="fa-solid fa-plus" aria-hidden="true" />
                      {tr("editor.addModule", "Ajouter un module")}
                    </button>
                    {/* Le parcours complet (fiche, leçons, quiz, conclusion, guide du formateur) se rédige dans l'éditeur complet. */}
                    <button
                      type="button"
                      onClick={() => onSwitchMode(pub, dirty)}
                      className="flex w-full items-center gap-4 rounded-xl bg-gray-900 p-4 text-left text-white transition hover:-translate-y-0.5 hover:shadow-lg"
                    >
                      <span aria-hidden="true" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-brand-red">
                        <i className="fa-solid fa-graduation-cap" />
                      </span>
                      <span className="flex-1 text-sm">
                        <span className="block font-bold">{tr("editor.course.fullTitle", "Parcours de formation")}</span>
                        <span className="text-white/75">
                          {tr(
                            "editor.course.fullHint",
                            "Fiche pédagogique, durées, leçons, quiz noté, évaluation pratique, conclusion et guide du formateur : ouvrez l'éditeur complet.",
                          )}
                        </span>
                      </span>
                      <i className="fa-solid fa-arrow-right text-xs" aria-hidden="true" />
                    </button>
                  </section>
                </>
              ) : (
                <div data-section="corps">
                  <RichTextEditor
                    value={pub.body}
                    onChange={(html) => patch({ body: html })}
                    minHeight={460}
                    allowImages
                    allowEmbeds
                    showWordCount={false}
                    ariaLabel={tr("editor.s.body", "Corps du texte")}
                    placeholder={tr("editor.simple.articlePlaceholder", "Rédigez votre article…")}
                    invalid={isMissing("body")}
                  />
                </div>
              )}

              {hasAttachments(pub.type) && (
                <Part section="documents" label={tr("editor.s.documents", "Documents à télécharger")}>
                  <AttachmentsField value={pub.attachments} onChange={(attachments) => patch({ attachments })} />
                </Part>
              )}

              {/* Un article déjà publié ne se modifie qu'avec une note visible des lecteurs. */}
              {needsChangeNote(pub) && (
                <div data-section="corrections" className="space-y-3 rounded-lg bg-gray-50 p-5 ring-1 ring-gray-200">
                  <p className="text-sm font-bold text-gray-900">{tr("editor.simple.changeNote", "Note de correction (obligatoire pour un article publié)")}</p>
                  <div className="grid gap-3 sm:grid-cols-[9.375rem_minmax(0,1fr)]">
                    <select
                      value={pub.change.kind}
                      onChange={(e) => patch({ change: { ...pub.change, kind: e.target.value as "correction" | "mise-a-jour" } })}
                      aria-label={tr("editor.kind", "Nature")}
                      className={inputCls}
                    >
                      <option value="correction">{tr("editor.correction", "Correction")}</option>
                      <option value="mise-a-jour">{tr("editor.update", "Mise à jour")}</option>
                    </select>
                    <input
                      value={pub.change.reason}
                      onChange={(e) => patch({ change: { ...pub.change, reason: e.target.value } })}
                      placeholder={tr("editor.reason", "Motif (interne)")}
                      aria-label={tr("editor.reason", "Motif (interne)")}
                      className={`${inputCls} ${err(pub.change.reason.trim().length < 5)}`}
                    />
                  </div>
                  <textarea
                    rows={2}
                    value={pub.change.text}
                    onChange={(e) => patch({ change: { ...pub.change, text: e.target.value } })}
                    placeholder={tr("editor.publicText", "Texte affiché aux lecteurs")}
                    aria-label={tr("editor.publicText", "Texte affiché aux lecteurs")}
                    className={`${inputCls} resize-y ${err(pub.change.text.trim().length < 5)}`}
                  />
                </div>
              )}
            </div>
          </article>

          {/* ============================ Colonne de droite ============================ */}
          <aside className="space-y-4">
            {/* ---------- Publier ---------- */}
            <Box section="publication" title={tr("editor.simple.publish", "Publier")}>
              <dl className="space-y-2.5 text-sm">
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-gray-500">{tr("editor.simple.status", "Statut")}</dt>
                  <dd className="text-right font-semibold text-gray-900">{statusLabel}</dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-gray-500">{tr("editor.type", "Type")}</dt>
                  <dd className="text-right font-semibold text-gray-900">{typeLabel(pub.type)}</dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-gray-500">{tr("editor.simple.lang", "Langue")}</dt>
                  <dd>
                    <select
                      value={pub.lang}
                      onChange={(e) => patch({ lang: e.target.value as "fr" | "en" })}
                      aria-label={tr("editor.lang", "Langue de la publication")}
                      className="rounded-lg border-0 bg-gray-100 py-1 pl-2 pr-7 text-sm font-semibold text-gray-900 outline-none focus:ring-2 focus:ring-brand-red/20"
                    >
                      <option value="fr">Français</option>
                      <option value="en">English</option>
                    </select>
                  </dd>
                </div>
              </dl>

              {showErrors && missing.length > 0 && (
                <ul className="mt-4 space-y-1 border-t border-gray-100 pt-3">
                  {missing.map((c) => (
                    <li key={c.key}>
                      <button type="button" onClick={() => goTo(c.section)} className="flex items-center gap-2 text-left text-xs font-semibold text-brand-red hover:underline">
                        <i className="fa-solid fa-circle-exclamation text-[0.625rem]" aria-hidden="true" />
                        {c.label}
                      </button>
                    </li>
                  ))}
                </ul>
              )}

              {canSave ? (
                <div className="mt-5 space-y-2">
                  {primaryAction && (
                    <button
                      type="button"
                      onClick={() => void save(primaryAction)}
                      disabled={saving || primary.blocked}
                      title={notReady}
                      className={`flex w-full items-center justify-center gap-2 rounded-full px-4 py-2.5 text-sm font-bold text-white transition ${saving ? "opacity-60" : ""} ${primary.className}`}
                    >
                      <i className={`fa-solid ${primaryAction.icon} text-xs`} aria-hidden="true" />
                      {primaryAction.label}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => void save(null)}
                    disabled={saving}
                    title="Ctrl+S"
                    className="flex w-full items-center justify-center gap-2 rounded-full px-4 py-2 text-sm font-semibold text-gray-600 ring-1 ring-gray-200 transition hover:text-gray-900 hover:ring-gray-900 disabled:opacity-60"
                  >
                    {saving && <i className="fa-solid fa-spinner fa-spin" aria-hidden="true" />}
                    {pub.status === "published" ? tr("editor.simple.update", "Mettre à jour") : tr("editor.simple.saveDraft", "Enregistrer le brouillon")}
                  </button>
                </div>
              ) : (
                <p className="mt-5 rounded-full bg-gray-100 px-3 py-2 text-center text-xs font-bold text-gray-500">{tr("editor.readOnly", "Lecture seule à cette étape")}</p>
              )}
            </Box>

            {/* ---------- Verdict ---------- */}
            {isFactCheck && (
              <Box section="verdict" title={tr("editor.s.verdict", "Verdict")} missing={showErrors && !pub.verdict}>
                <div className="flex items-center gap-2.5">
                  <span className={`h-3 w-3 shrink-0 rounded-full ${verdict ? verdict.solid : "bg-gray-200"}`} aria-hidden="true" />
                  <select
                    value={pub.verdict}
                    onChange={(e) => patch({ verdict: e.target.value })}
                    aria-label={tr("editor.s.verdict", "Verdict")}
                    className={`${inputCls} font-semibold ${err(!pub.verdict)}`}
                  >
                    <option value="">{tr("editor.simple.chooseVerdict", "Choisir…")}</option>
                    {vocab.verdicts.map((v) => (
                      <option key={v.key} value={v.key}>
                        {v.label}
                      </option>
                    ))}
                  </select>
                </div>
                <label className="mt-4 block text-xs font-semibold text-gray-600">
                  {tr("editor.simple.claimShort", "Affirmation vérifiée (facultatif)")}
                  <textarea
                    value={pub.claim.includes("<") ? htmlToText(pub.claim) : pub.claim}
                    rows={2}
                    maxLength={500}
                    onChange={(e) => patch({ claim: e.target.value })}
                    placeholder={tr("editor.simple.claimPlaceholder", "Ce qui circule, mot pour mot")}
                    className={`${inputCls} mt-1.5 resize-y font-normal leading-6`}
                  />
                  <span className="mt-1 block font-normal text-gray-400">
                    {tr("editor.simple.claimHint", "Sert à retrouver les rumeurs déjà vérifiées et aux moteurs de recherche.")}
                  </span>
                </label>
              </Box>
            )}

            {/* ---------- Rubrique et icône (cours EMI) ---------- */}
            {isResource && (
              <Box section="presentation" title={tr("editor.simple.rubric", "Rubrique et icône")}>
                <div className="flex items-center gap-3">
                  <span aria-hidden="true" className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br text-white shadow-sm ${MEDIA_TONE[pub.category]}`}>
                    <PortalIcon name={pub.icon} style={{ fontSize: 24 }} />
                  </span>
                  <select
                    value={pub.category}
                    onChange={(e) => patch({ category: e.target.value as Publication["category"] })}
                    aria-label={tr("editor.simple.rubricField", "Rubrique de l'espace EMI")}
                    className={inputCls}
                  >
                    {MEDIA_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {categoryLabels[cat]}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="mt-3 grid grid-cols-6 gap-1.5" role="group" aria-label={tr("editor.icon", "Icône")}>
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
                        className={`flex aspect-square items-center justify-center rounded-lg transition ${
                          active ? "bg-gray-900 text-white shadow-md" : "bg-gray-100 text-gray-600 hover:bg-gray-200 hover:text-gray-900"
                        }`}
                      >
                        <PortalIcon name={icon} style={{ fontSize: 18 }} />
                      </button>
                    );
                  })}
                </div>
              </Box>
            )}

            {/* ---------- Catégorie (vérifications, articles, rapports) ---------- */}
            {!isResource && (
            <Box section="thematique" title={tr("editor.simple.category", "Catégorie")}>
              <select
                value={pub.thematique}
                onChange={(e) => patch({ thematique: e.target.value, secondaryThematiques: pub.secondaryThematiques.filter((k) => k !== e.target.value) })}
                aria-label={tr("editor.thematique", "Thématique principale")}
                className={inputCls}
              >
                {vocab.thematiques.map((th) => (
                  <option key={th.key} value={th.key}>
                    {th.label}
                  </option>
                ))}
              </select>
            </Box>
            )}

            {/* ---------- Image à la une ---------- */}
            <Box section="image" title={tr("editor.simple.featured", "Image à la une")} missing={isMissing("image")}>
              <ImageField value={pub.image} onChange={(image) => patch({ image })} withCaption={false} compact />
            </Box>

            {/* ---------- Sources ---------- */}
            {isFactCheck && (
              <Box section="sources" title={tr("editor.nav.sources", "Sources")} missing={isMissing("sources")}>
                <ul className="space-y-2">
                  {pub.sources.map((source, index) => {
                    const update = (values: Partial<typeof source>) =>
                      patch({ sources: pub.sources.map((item, i) => (i === index ? { ...item, ...values } : item)) });
                    return (
                      <li key={index} className="space-y-1.5 rounded-lg bg-gray-50 p-2.5 ring-1 ring-gray-200">
                        <div className="flex items-center gap-1">
                          <input
                            value={source.label}
                            onChange={(e) => update({ label: e.target.value })}
                            placeholder={tr("editor.simple.sourceName", "Nom de la source")}
                            aria-label={tr("editor.sourceLabel", "Intitulé de la source")}
                            className="min-w-0 flex-1 rounded-lg border-0 bg-white px-2.5 py-1.5 text-sm text-gray-900 outline-none ring-1 ring-gray-200 focus:ring-2 focus:ring-brand-red/20"
                          />
                          <button
                            type="button"
                            onClick={() => patch({ sources: pub.sources.filter((_, i) => i !== index) })}
                            aria-label={tr("editor.removeSource", "Retirer la source")}
                            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-gray-400 transition hover:bg-brand-light hover:text-brand-red"
                          >
                            <i className="fa-solid fa-xmark text-xs" aria-hidden="true" />
                          </button>
                        </div>
                        <input
                          type="url"
                          value={source.url ?? ""}
                          onChange={(e) => update({ url: e.target.value })}
                          placeholder="https://…"
                          aria-label={tr("editor.sourceUrl", "Lien")}
                          className="w-full rounded-lg border-0 bg-white px-2.5 py-1.5 text-xs text-gray-700 outline-none ring-1 ring-gray-200 focus:ring-2 focus:ring-brand-red/20"
                        />
                      </li>
                    );
                  })}
                </ul>
                <button
                  type="button"
                  onClick={() => patch({ sources: [...pub.sources, { label: "", url: "", type: "primaire" as SourceType, interest: "" }] })}
                  className="mt-2.5 inline-flex items-center gap-2 text-xs font-bold text-brand-red transition hover:text-red-800"
                >
                  <i className="fa-solid fa-plus" aria-hidden="true" />
                  {tr("editor.addSource", "Ajouter une source")}
                </button>
              </Box>
            )}

            <button
              type="button"
              onClick={() => onSwitchMode(pub, dirty)}
              className="flex w-full items-center justify-center gap-2 py-2 text-xs font-semibold text-gray-500 transition hover:text-gray-900"
            >
              <i className="fa-solid fa-sliders" aria-hidden="true" />
              {tr("editor.moreOptions", "Plus d'options")}
            </button>
          </aside>
        </div>
      </div>

      {/* Confirmation de fermeture */}
      {confirmClose && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-gray-900/40 p-4 backdrop-blur-[2px]" onClick={() => setConfirmClose(false)}>
          <div role="alertdialog" aria-modal="true" onClick={(e) => e.stopPropagation()} className="w-full max-w-sm rounded-xl bg-white p-6 text-center shadow-2xl">
            <h2 className="font-display text-lg font-bold text-gray-900">{tr("editor.leaveTitle", "Quitter sans enregistrer ?")}</h2>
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

/** Zone de texte qui s'agrandit avec son contenu. */
function useAutoGrow(value: string) {
  const ref = useRef<HTMLTextAreaElement>(null);
  useLayoutEffect(() => {
    const element = ref.current;
    if (!element) return;
    element.style.height = "auto";
    element.style.height = `${element.scrollHeight}px`;
  }, [value]);
  return ref;
}

/** Partie du texte : un libellé discret au-dessus du champ. */
function Part({ section, label, missing, children }: { section: string; label: string; missing?: boolean; children: ReactNode }) {
  return (
    <section data-section={section}>
      <p className={`mb-2 text-xs font-bold uppercase tracking-wider ${missing ? "text-brand-red" : "text-gray-400"}`}>{label}</p>
      {children}
    </section>
  );
}

/** Boîte de la colonne de droite. */
function Box({ section, title, missing, children }: { section: string; title: string; missing?: boolean; children: ReactNode }) {
  return (
    <section data-section={section} className={`rounded-xl bg-white p-5 ring-1 ${missing ? "ring-2 ring-brand-red/40" : "ring-gray-200"}`}>
      <h2 className="mb-3 text-sm font-bold text-gray-900">{title}</h2>
      {children}
    </section>
  );
}

/** Un module de cours : titre, leçon en texte riche, idée à retenir. */
function ModuleField({
  block,
  index,
  total,
  invalid,
  onChange,
  onMove,
  onRemove,
  onMoreOptions,
}: {
  block: EditorBlock;
  index: number;
  total: number;
  invalid: boolean;
  onChange: (values: Partial<EditorBlock>) => void;
  onMove: (offset: number) => void;
  onRemove: () => void;
  onMoreOptions: () => void;
}) {
  const tr = useTr();
  // Listes, texte après la liste, bouton et sous-parties : gardés tels quels, modifiables dans l'éditeur complet.
  const advanced = Boolean(block.listIntro.trim() || block.listItems.some((item) => item.trim()) || block.after.trim() || block.ctaLabel.trim() || block.subs.length);
  const iconBtn = "flex h-8 w-8 items-center justify-center rounded-full text-gray-400 transition hover:bg-gray-100 hover:text-gray-900 disabled:opacity-30 disabled:hover:bg-transparent";

  return (
    <div className={`rounded-xl p-4 ring-1 sm:p-5 ${invalid ? "ring-2 ring-brand-red/40" : "ring-gray-200"}`}>
      <div className="flex items-center gap-2">
        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-gray-900 text-xs font-bold text-white">{index + 1}</span>
        <span className="flex-1 text-[0.6875rem] font-bold uppercase tracking-wider text-gray-400">
          {tr("editor.module", "Module")} {index + 1}
        </span>
        <button type="button" className={iconBtn} disabled={index === 0} onClick={() => onMove(-1)} aria-label={tr("editor.moveUp", "Monter")}>
          <i className="fa-solid fa-arrow-up text-xs" aria-hidden="true" />
        </button>
        <button type="button" className={iconBtn} disabled={index === total - 1} onClick={() => onMove(1)} aria-label={tr("editor.moveDown", "Descendre")}>
          <i className="fa-solid fa-arrow-down text-xs" aria-hidden="true" />
        </button>
        <button
          type="button"
          className={`${iconBtn} hover:!bg-brand-light hover:!text-brand-red`}
          disabled={total <= 1}
          onClick={onRemove}
          aria-label={tr("editor.removeModule", "Supprimer le module")}
        >
          <i className="fa-solid fa-trash text-xs" aria-hidden="true" />
        </button>
      </div>
      <input
        value={block.title}
        onChange={(e) => onChange({ title: e.target.value })}
        placeholder={tr("editor.simple.moduleTitle", "Titre du module")}
        aria-label={tr("editor.moduleTitle", "Titre du module")}
        className="mt-3 w-full border-0 bg-transparent px-0 font-display text-xl font-bold text-gray-900 outline-none placeholder:text-gray-300"
      />
      <div className="mt-3">
        <RichTextEditor
          value={block.paras}
          onChange={(html) => onChange({ paras: html })}
          minHeight={200}
          allowImages
          allowEmbeds
          showWordCount={false}
          ariaLabel={`${tr("editor.moduleContent", "Contenu de la leçon")} ${index + 1}`}
          placeholder={tr("editor.simple.modulePlaceholder", "Rédigez la leçon en paragraphes. La barre d'outils insère images, tableaux, graphiques et vidéos.")}
          invalid={invalid}
        />
      </div>
      <input
        value={block.highlight}
        onChange={(e) => onChange({ highlight: e.target.value })}
        placeholder={tr("editor.simple.highlight", "Idée à retenir (facultatif), affichée dans un encadré")}
        aria-label={tr("editor.highlight", "Phrase mise en évidence (facultatif)")}
        className="mt-3 w-full rounded-lg border-0 border-s-4 border-brand-red bg-gray-50 px-4 py-2.5 text-sm font-semibold text-gray-900 outline-none placeholder:font-normal placeholder:text-gray-400 focus:ring-2 focus:ring-brand-red/20"
      />
      {advanced && (
        <p className="mt-3 flex flex-wrap items-center gap-2 text-xs text-gray-500">
          <i className="fa-solid fa-circle-info" aria-hidden="true" />
          {tr("editor.simple.moduleAdvanced", "Ce module contient aussi une liste, un bouton ou des sous-parties.")}
          <button type="button" onClick={onMoreOptions} className="font-bold text-gray-700 underline underline-offset-2 hover:text-gray-900">
            {tr("editor.moreOptions", "Plus d'options")}
          </button>
        </p>
      )}
    </div>
  );
}

/** Plan type d'une vérification : les intertitres attendus, que la rédaction complète ou réorganise. */
function planTemplate(lang: Publication["lang"], tr: (key: string, fallback: string) => string): string {
  const headings =
    lang === "en"
      ? ["What is circulating", "Context", "How we checked", "Conclusion"]
      : [
          tr("editor.plan.claim", "Ce qui circule"),
          tr("editor.plan.context", "Contexte"),
          tr("editor.plan.process", "Comment nous avons vérifié"),
          tr("editor.plan.conclusion", "Conclusion"),
        ];
  return headings.map((heading) => `<h2>${heading}</h2><p></p>`).join("");
}

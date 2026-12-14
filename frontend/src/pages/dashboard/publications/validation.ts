import { needsChangeNote } from "./apiMapping";
import { checklist, kindOf, type Publication } from "./model";
import type { WorkflowAction } from "./workflow";

/*
 * Contrôles communs aux deux modes de l'éditeur (simple et complet).
 * Ils reprennent les règles de l'API : un problème bloquant empêche l'enregistrement,
 * la liste de contrôle (model.ts) dit ce qui manque encore pour publier.
 */

type Tr = (key: string, fallback: string) => string;

const URL_PATTERN = /^https?:\/\/\S+$/i;
const isBadUrl = (value?: string) => Boolean(value && value.trim() && !URL_PATTERN.test(value.trim()));

/** Actions qui mettent la publication en ligne : elle doit alors être complète. */
export const isPublishing = (action: WorkflowAction | null) =>
  action?.factCheck === "publish" || action?.factCheck === "republish" || action?.status === "published";

/**
 * Apparence du bouton principal. « Publier » (ou « Remettre en ligne ») reste gris foncé et inactif
 * tant que les éléments obligatoires manquent ; il passe au rouge quand la publication est prête.
 */
export function primaryButton(action: WorkflowAction | null, ready: boolean): { blocked: boolean; className: string } {
  if (!isPublishing(action)) return { blocked: false, className: "bg-gray-900 shadow-md hover:-translate-y-0.5" };
  return ready
    ? { blocked: false, className: "bg-brand-red shadow-md shadow-brand-red/25 hover:-translate-y-0.5" }
    : { blocked: true, className: "cursor-not-allowed bg-gray-700 text-white/70 shadow-none" };
}

/** Problème qui empêche l'enregistrement ; `section` désigne la partie du formulaire concernée. */
export interface BlockingProblem {
  section: string;
  message: string;
}

export function findBlockingProblem(pub: Publication, action: WorkflowAction | null, tr: Tr): BlockingProblem | null {
  const kind = kindOf(pub.type);
  if (pub.title.trim().length < 5) {
    return { section: "essentiel", message: tr("editor.err.title", "Indiquez un titre d'au moins 5 caractères.") };
  }
  if (isBadUrl(pub.image.url)) {
    return { section: "image", message: tr("editor.err.url", "Un lien n'est pas une adresse web valide (https://…).") };
  }
  if (kind === "factcheck") {
    if (isBadUrl(pub.originalPost.url) || isBadUrl(pub.originalPost.archiveUrl)) {
      return { section: "affirmation", message: tr("editor.err.url", "Un lien n'est pas une adresse web valide (https://…).") };
    }
    if (pub.sources.some((item) => isBadUrl(item.url))) {
      return { section: "sources", message: tr("editor.err.url", "Un lien n'est pas une adresse web valide (https://…).") };
    }
    if (pub.evidence.some((item) => isBadUrl(item.image))) {
      return { section: "preuves", message: tr("editor.err.url", "Un lien n'est pas une adresse web valide (https://…).") };
    }
    const evidenceIncomplete = pub.evidence.some(
      (item) =>
        (item.alt.trim() || item.caption.trim() || item.source.trim() || item.image) &&
        !(item.alt.trim() && item.caption.trim() && item.source.trim()),
    );
    if (evidenceIncomplete) {
      return { section: "preuves", message: tr("editor.err.evidence", "Chaque preuve doit avoir une légende, un texte alternatif et une source.") };
    }
    if (pub.sources.some((item) => !item.label.trim() && item.url?.trim())) {
      return { section: "sources", message: tr("editor.err.sourceLabel", "Chaque source doit avoir un intitulé.") };
    }
  }
  if (kind === "resource") {
    const broken = pub.course.quiz.findIndex(
      (q) => (q.question.trim() || q.options.some((o) => o.trim())) && (!q.question.trim() || q.options.some((o) => !o.trim()) || q.answer >= q.options.length),
    );
    if (broken >= 0) {
      return {
        section: "evaluation",
        message: tr("editor.err.quiz", "Question {n} du quiz : remplissez la question et toutes ses propositions.").replace("{n}", String(broken + 1)),
      };
    }
  }
  if (needsChangeNote(pub) && (pub.change.reason.trim().length < 5 || pub.change.text.trim().length < 5)) {
    return {
      section: "corrections",
      message: tr("editor.err.changeNote", "Cet article est publié : décrivez la correction ou la mise à jour avant d'enregistrer."),
    };
  }
  if (isPublishing(action)) {
    const first = checklist(pub, tr).find((c) => !c.ok);
    if (first) return { section: first.section, message: tr("editor.notReady", "Complétez les éléments obligatoires pour publier.") };
  }
  return null;
}

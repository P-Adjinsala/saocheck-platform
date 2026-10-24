import type { FactCheckAction, PublicationStatus } from "../../../services/editorial";
import type { User, UserRole } from "../../../types/user";
import { kindOf, type Publication } from "./model";

/*
 * Actions du circuit éditorial proposées à l'utilisateur connecté.
 * Elles reprennent les règles appliquées par l'API (backend : app/services/fact_checks.py et
 * app/api/endpoints/publications.py) ; l'API reste juge en dernier ressort.
 */

export type WorkflowAction = {
  id: string;
  label: string;
  icon: string;
  /** Une note est demandée (renvoi, retrait). */
  noteRequired?: boolean;
  /** Action principale (bouton mis en avant dans l'éditeur). */
  primary?: boolean;
  /** Vérification : action du circuit ; autres publications : nouvelle étape. */
  factCheck?: FactCheckAction;
  status?: PublicationStatus;
};

type Tr = (key: string, fallback: string) => string;

const EDITORS: UserRole[] = ["mediaEditor", "seniorFactChecker", "administrator"];
const CHIEFS: UserRole[] = ["seniorFactChecker", "administrator"];

export function workflowActions(pub: Publication, user: User | null, tr: Tr): WorkflowAction[] {
  if (!user) return [];
  const role = user.role;
  const isEditor = EDITORS.includes(role);
  const isChief = CHIEFS.includes(role);

  if (kindOf(pub.type) === "factcheck") {
    const isAuthor = !pub.id || pub.authorId === user.id;
    switch (pub.stage ?? "draft") {
      case "draft":
        return isAuthor || isEditor
          ? [{ id: "submit", factCheck: "submit", primary: true, icon: "fa-paper-plane", label: tr("publications.actions.toEdition", "Envoyer en édition") }]
          : [];
      case "edition":
        return isEditor
          ? [
              { id: "approve", factCheck: "approve", primary: true, icon: "fa-user-check", label: tr("publications.actions.toChief", "Transmettre au rédacteur en chef") },
              { id: "return", factCheck: "return", noteRequired: true, icon: "fa-rotate-left", label: tr("publications.actions.backToAuthor", "Renvoyer au fact-checker") },
            ]
          : [];
      case "chief_review":
        return isChief
          ? [
              { id: "publish", factCheck: "publish", primary: true, icon: "fa-globe", label: tr("publications.actions.publish", "Publier") },
              { id: "return", factCheck: "return", noteRequired: true, icon: "fa-rotate-left", label: tr("publications.actions.backToEdition", "Renvoyer en édition") },
            ]
          : [];
      case "published":
        return isChief
          ? [{ id: "unpublish", factCheck: "unpublish", noteRequired: true, icon: "fa-eye-slash", label: tr("publications.actions.unpublish", "Retirer du portail") }]
          : [];
      case "unpublished":
        return isChief
          ? [{ id: "republish", factCheck: "republish", primary: true, icon: "fa-globe", label: tr("publications.actions.republish", "Remettre en ligne") }]
          : [];
    }
  }

  switch (pub.status) {
    case "draft":
      return [{ id: "review", status: "review", primary: true, icon: "fa-paper-plane", label: tr("publications.actions.toReview", "Envoyer en relecture") }];
    case "review":
      return [
        ...(isEditor
          ? [{ id: "published", status: "published" as const, primary: true, icon: "fa-globe", label: tr("publications.actions.publish", "Publier") }]
          : []),
        { id: "draft", status: "draft", icon: "fa-rotate-left", label: tr("publications.actions.backToDraft", "Renvoyer en brouillon") },
      ];
    case "published":
      return isEditor ? [{ id: "archived", status: "archived", icon: "fa-box-archive", label: tr("publications.actions.archive", "Archiver") }] : [];
    case "archived":
      return isEditor
        ? [
            { id: "published", status: "published", primary: true, icon: "fa-globe", label: tr("publications.actions.republish", "Remettre en ligne") },
            { id: "draft", status: "draft", icon: "fa-pen-ruler", label: tr("publications.actions.restore", "Repasser en brouillon") },
          ]
        : [];
  }
}

/** Un brouillon jamais publié peut être supprimé par son auteur (ou un éditeur, un administrateur pour les vérifications). */
export function canDelete(pub: Publication, user: User | null): boolean {
  if (!user || !pub.id || pub.publishedAt || pub.status !== "draft") return false;
  if (pub.authorId === user.id) return true;
  return kindOf(pub.type) === "factcheck" ? user.role === "administrator" : EDITORS.includes(user.role);
}

/** Modifier une publication en ligne est réservé aux éditeurs (au rédacteur en chef pour les vérifications). */
export function canEdit(pub: Publication, user: User | null): boolean {
  if (!user) return false;
  if (kindOf(pub.type) === "factcheck") {
    switch (pub.stage ?? "draft") {
      case "draft":
        return !pub.id || pub.authorId === user.id || EDITORS.includes(user.role);
      case "edition":
        return EDITORS.includes(user.role);
      default:
        return CHIEFS.includes(user.role);
    }
  }
  return pub.status === "draft" || pub.status === "review" || EDITORS.includes(user.role);
}

/** Enregistrement réussi suivi d'une action refusée : l'éditeur reprend la version enregistrée. */
export class SavedButActionFailed extends Error {
  readonly saved: Publication;

  constructor(message: string, saved: Publication) {
    super(message);
    this.saved = saved;
  }
}

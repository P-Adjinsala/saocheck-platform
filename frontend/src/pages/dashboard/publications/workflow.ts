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

/*
 * Pas de chaîne de validation : la personne qui rédige enregistre un brouillon ou publie directement.
 * Une publication se reprend, se publie, se retire ou se remet en ligne par son auteur ou un éditeur
 * (éditeur, rédacteur en chef, administrateur). Pour les cours, articles et rapports, un brouillon
 * peut être publié par toute l'équipe.
 */
const isOwner = (pub: Publication, user: User) => !pub.id || pub.authorId === user.id || EDITORS.includes(user.role);

export function workflowActions(pub: Publication, user: User | null, tr: Tr): WorkflowAction[] {
  if (!user) return [];
  const owner = isOwner(pub, user);
  const publish = (id: string): WorkflowAction => ({ id, primary: true, icon: "fa-globe", label: tr("publications.actions.publish", "Publier") });

  if (kindOf(pub.type) === "factcheck") {
    if (!owner) return [];
    switch (pub.stage ?? "draft") {
      case "published":
        return [{ id: "unpublish", factCheck: "unpublish", noteRequired: true, icon: "fa-eye-slash", label: tr("publications.actions.unpublish", "Retirer du portail") }];
      case "unpublished":
        return [{ id: "republish", factCheck: "republish", primary: true, icon: "fa-globe", label: tr("publications.actions.republish", "Remettre en ligne") }];
      default:
        return [{ ...publish("publish"), factCheck: "publish" }];
    }
  }

  switch (pub.status) {
    case "draft":
      return [{ ...publish("published"), status: "published" }];
    case "published":
      return owner ? [{ id: "archived", status: "archived", icon: "fa-box-archive", label: tr("publications.actions.archive", "Archiver") }] : [];
    case "archived":
      return owner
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

/** Modifier : l'auteur ou un éditeur ; un brouillon de cours, d'article ou de rapport, toute l'équipe. */
export function canEdit(pub: Publication, user: User | null): boolean {
  if (!user) return false;
  if (kindOf(pub.type) !== "factcheck" && pub.status === "draft") return true;
  return isOwner(pub, user);
}

/** Enregistrement réussi suivi d'une action refusée : l'éditeur reprend la version enregistrée. */
export class SavedButActionFailed extends Error {
  readonly saved: Publication;

  constructor(message: string, saved: Publication) {
    super(message);
    this.saved = saved;
  }
}

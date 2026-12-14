import { useTr } from "../../../components/editor/useTr";
import type { UserRole } from "../../../types/user";

/*
 * Description des rôles, alignée sur les droits réellement appliqués par l'API
 * (backend : app/services/fact_checks.py, publications, sources, administration).
 *
 * Correspondance avec le cahier (section 44) :
 *   analyst = fact-checker · mediaEditor = éditeur · seniorFactChecker = rédacteur en chef · administrator.
 */

export type RoleInfo = { label: string; title: string; description: string; permissions: string[] };

export function useRoleInfo(): Record<UserRole, RoleInfo> {
  const tr = useTr();
  const common = [
    tr("member.perm.monitoring", "Consulter la veille et les alertes"),
    tr("member.perm.investigate", "Utiliser l'atelier d'investigation"),
  ];
  return {
    analyst: {
      label: tr("administration.roles.analyst", "Analyste"),
      title: tr("member.roleTitle.analyst", "Fact-checker"),
      description: tr("member.roleInfo.analyst", "Suit la veille, enquête, rédige les vérifications et les publie directement."),
      permissions: [
        ...common,
        tr("member.perm.drafts", "Rédiger des vérifications et les publier directement"),
        tr("member.perm.submit", "Soumettre des faits à vérifier"),
      ],
    },
    mediaEditor: {
      label: tr("administration.roles.mediaEditor", "Éditeur média"),
      title: tr("member.roleTitle.mediaEditor", "Éditeur"),
      description: tr("member.roleInfo.mediaEditor", "Rédige et publie les vérifications, les cours EMI, articles et rapports, et peut reprendre ceux de l'équipe."),
      permissions: [
        ...common,
        tr("member.perm.edit", "Reprendre, publier ou corriger les vérifications de l'équipe"),
        tr("member.perm.education", "Publier les cours EMI, articles et rapports"),
      ],
    },
    seniorFactChecker: {
      label: tr("administration.roles.seniorFactChecker", "Fact-checker senior"),
      title: tr("member.roleTitle.seniorFactChecker", "Rédacteur en chef"),
      description: tr("member.roleInfo.seniorFactChecker", "Attribue le verdict, publie les vérifications et les corrections, et peut reprendre celles de l'équipe."),
      permissions: [
        ...common,
        tr("member.perm.validate", "Publier et corriger les vérifications de toute l'équipe"),
        tr("member.perm.corrections", "Publier les corrections et retirer un article"),
        tr("member.perm.education", "Publier les cours EMI, articles et rapports"),
      ],
    },
    administrator: {
      label: tr("administration.roles.administrator", "Administrateur"),
      title: tr("member.roleTitle.administrator", "Administrateur"),
      description: tr("member.roleInfo.administrator", "Tous les droits, plus les membres, les sources de veille et les réglages."),
      permissions: [
        tr("member.perm.manageMembers", "Gérer les membres et les rôles"),
        tr("member.perm.sources", "Ajouter et retirer des sources de veille"),
        tr("member.perm.configure", "Régler l'analyse automatique et les alertes"),
        tr("member.perm.everything", "Toutes les actions des autres rôles"),
      ],
    },
  };
}

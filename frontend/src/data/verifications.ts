import type { ContentStatus } from "../types";

export interface PublicVerification {
  id: string;
  reference: string;
  title: string;
  summary: string;
  verdict: ContentStatus;
  category: string;
  author: string;
  date: string;
  image: string;
}

/**
 * Données de démonstration issues des maquettes Stitch.
 *
 * Lorsque l'API FastAPI sera branchée, ce tableau sera remplacé par les
 * résultats de GET /api/v1/verifications. Le reste de l'interface pourra
 * rester inchangé grâce à ce contrat de données.
 */
export const verifications: PublicVerification[] = [
  {
    id: "incident-frontalier",
    reference: "REP-042",
    title: "Analyse d'image - Incident frontalier",
    summary: "L'image partagée date en réalité de 2019 et a été prise dans une autre région. Fact-check authentifié.",
    verdict: "verified",
    category: "Politique",
    author: "J. Dupont",
    date: "Aujourd'hui",
    image: "https://lh3.googleusercontent.com/aida-public/AB6AXuDjmDdqg4TfjrdmBGOAZ1sLVsB91_5ksYqImGFqfJHZDHcZCoVIueVq5Vx55LvxxENHNVfB2-qOzUoAMDsx4ZHKRxdGNq6kmPXdn4tbelTZuKC7RsjrJMOT_5CdLAeciIonDS_4qrXLcAM4zznf04t6u_mbiS7br5Abap_piWAeWWId5ZXbKfNdfrZRVPUQwDnd9z5lmS_IKwA234zM76byw-uRCWoh56mxB6gvv_YqolOLCfdk-tK",
  },
  {
    id: "rumeur-economique",
    reference: "REP-041",
    title: "Vérification rumeur économique",
    summary: "Aucune modification de la taxe sur la monnaie électronique n'a été votée à l'Assemblée Nationale.",
    verdict: "false",
    category: "Économie",
    author: "A. Mahamat",
    date: "05 Août 2026",
    image: "https://lh3.googleusercontent.com/aida-public/AB6AXuA4UfPX6neyjQBYgpXaOVOYRrDGNHbbO0V65h4UW5L1r-2VIDQ6TGMt-yP6RPQbDjaXJJPCjhn-uEd_35f4bcLLgK7ukPd8WISalKCD_bIi3exwqcOqcjkOjNgzGsKRkI61xKvhpkJsWD4BVNAANNqHP9eS6MpjSNEL2xHy7J7UHRh0KmZrKfj7LbseQxtkU4A8J47McR-WqSM8kYPzSmWzUkXtcSpgvzdaBnEp8AVzqeF2Md8CORoy",
  },
  {
    id: "communique-education",
    reference: "REP-040",
    title: "Analyse communiqué Ministère de l'Éducation",
    summary: "Le calendrier des examens d'État est officiel et conforme aux déclarations du ministre.",
    verdict: "verified",
    category: "Éducation",
    author: "J. Dupont",
    date: "03 Août 2026",
    image: "https://lh3.googleusercontent.com/aida-public/AB6AXuD3x3JRzdsQNPbzDUbEYJhKK26XX_x0VBGum4x_peIx_4I6HhefyMDj-YRWOzvA67DA_TkkGEgRDwPscfa8uMdQ3IFc6vVl4nPtjxKoDKFt8aND7eL1z5GD1o2xBnxFkLhfab89yvAeMg4CphBYsoBajdkQxJxybcL5llxsnL9tzoJ1OHv9kArOFDwlxS36RCXVvpNS8GkxdEU70DZroNtDCGV8LNN5ku8ap_dmejKEcitgADYOAav_",
  },
  {
    id: "decret-bourses",
    reference: "REP-039",
    title: "Authentification de décret officiel",
    summary: "Le document circulant sur WhatsApp concernant les bourses d'études est authentique.",
    verdict: "verified",
    category: "Société",
    author: "J. Dupont",
    date: "02 Août 2026",
    image: "https://lh3.googleusercontent.com/aida-public/AB6AXuDl4G7Gus83IdTM9o81pClaM4B3bmd8AZAwxvEhLOXxOvwjNoQoidj7ZYOEDvnBnkTOeyXA129bGXiQESpiFFaPtM9A93HrMZkkXZB5njn1YBfW2dyRPipKWFvOyr-b5HFjzLO8NCG2dW7GQDzy-ZJqsm7bG38fGB3wq63F4b7JT1iYGo60HWr7L_OBr6U1vTAMAPfrSB0_AS_f1FJGkQUUTfDz50luOjCjqjaDPbtduwId5NpOXWL7",
  },
  {
    id: "reseau-desinformation",
    reference: "REP-038",
    title: "Réseau de désinformation identifié",
    summary: "Analyse d'un réseau de comptes coordonnés diffusant des fausses nouvelles sur le climat.",
    verdict: "false",
    category: "Technologie",
    author: "IA Auto",
    date: "30 Juil 2026",
    image: "https://lh3.googleusercontent.com/aida-public/AB6AXuDl4G7Gus83IdTM9o81pClaM4B3bmd8AZAwxvEhLOXxOvwjNoQoidj7ZYOEDvnBnkTOeyXA129bGXiQESpiFFaPtM9A93HrMZkkXZB5njn1YBfW2dyRPipKWFvOyr-b5HFjzLO8NCG2dW7GQDzy-ZJqsm7bG38fGB3wq63F4b7JT1iYGo60HWr7L_OBr6U1vTAMAPfrSB0_AS_f1FJGkQUUTfDz50luOjCjqjaDPbtduwId5NpOXWL7",
  },
  {
    id: "promesses-electorales",
    reference: "REP-037",
    title: "Vérification des promesses électorales",
    summary: "Suivi en temps réel des déclarations publiques lors du dernier débat national.",
    verdict: "verified",
    category: "Politique",
    author: "A. Mahamat",
    date: "28 Juil 2026",
    image: "https://lh3.googleusercontent.com/aida-public/AB6AXuCq4Y0HMd2kPife0j9FYGbnHN0fRB_qlf5MJcl927EozlBglald6WtKCxwcI2FJyDJiXFGlpahdyBdeqUGa8uz92r9UPVBc4E1gpJgJ5my0Gzw1BxmJKpmoXDA9jWW_7OTS9gy_xBCcBU6nkLqYn61bVt-P_R43WMk3YlQkyZoaU0bipc4uEEwMdyU63bJHeNxKya04HKzGOcwvitusBuZjC7Z7CY3zLMrHWFsBFxravIY_nLpD9GuD",
  },
];

export const verificationDetail = {
  ...verifications[0],
  conclusion:
    "Après une analyse technique approfondie utilisant nos outils de détection d'IA et de manipulation d'images, nous confirmons que l'image virale concernant l'incident frontalier n'a subi aucune manipulation numérique majeure. Les éléments disponibles sont cohérents avec le contexte présenté.",
  context:
    "Depuis mardi soir, une photographie prétendant montrer un déploiement inhabituel de forces le long de la frontière nord a été massivement partagée sur les plateformes de microblogging, cumulant plus de 2 millions de vues.",
  analysis: [
    "Analyse de Niveau d'Erreur (ELA) : les cartes thermiques ne montrent pas de compression anormale typique d'une manipulation par copier-coller.",
    "Détection d'IA : notre modèle attribue un score de probabilité de génération par IA de seulement 1,2 %, sous le seuil de suspicion de 15 %.",
    "Cohérence des ombres et de l'éclairage : l'analyse vectorielle confirme une source lumineuse cohérente avec les métadonnées disponibles.",
  ],
  verdictText:
    "Sur la base des preuves techniques accumulées, nous classons cette image comme authentique. Le contexte politique peut rester sujet à débat, mais le document visuel lui-même ne présente pas d'indice concluant de deepfake ou de montage.",
};

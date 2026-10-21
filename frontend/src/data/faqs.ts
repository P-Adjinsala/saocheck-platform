import { ROUTES } from "../constants/editorial";

export type Faq = {
  question: string;
  answer: string;
  link?: { to: string; label: string };
};

export const faqs: Faq[] = [
  {
    question: "Comment choisissez-vous les informations à vérifier ?",
    answer:
      "Nous privilégions les affirmations qui présentent un fort potentiel de nuisance ou de confusion publique (santé, politique, sécurité, environnement) et celles qui sont devenues virales sur les réseaux sociaux ou largement diffusées dans les médias. Notre sélection s'appuie sur les signalements du public, les tendances en ligne et une veille médiatique constante. Nous veillons à ne pas vérifier uniquement des contenus d'une seule orientation politique ou idéologique.",
  },
  {
    question: "Quelle est votre méthodologie pour vérifier une information ?",
    answer:
      "Chaque vérification suit une démarche structurée : identification précise de l'affirmation, recherche de la source originale, recherche des preuves, croisement des sources, relecture éditoriale puis validation avant publication.",
    link: { to: ROUTES.methodologie, label: "Lire notre méthodologie" },
  },
  {
    question:
      "Comment développer mes compétences en éducation aux médias pour repérer la désinformation ?",
    answer:
      "SaoCheck publie des guides et des ressources pour apprendre à vérifier une information, une image, une vidéo ou une source, et à reconnaître les manipulations.",
    link: { to: ROUTES.education, label: "Découvrir les ressources" },
  },
  {
    question: "SaoCheck est-il indépendant ?",
    answer:
      "SaoCheck est une initiative de WenakLabs. Aucun partenaire financier ou institutionnel ne peut imposer à SaoCheck la conclusion d'une vérification : les verdicts reposent sur les éléments de preuve analysés par l'équipe éditoriale.",
    link: { to: ROUTES.principes, label: "Lire nos principes" },
  },
  {
    question: "Que se passe-t-il si je soumets une information ?",
    answer:
      "Notre équipe examine votre signalement selon nos critères éditoriaux. La soumission d'une information ne garantit pas qu'elle fera l'objet d'une vérification.",
    link: { to: ROUTES.soumettre, label: "Soumettre une information" },
  },
  {
    question: "Comment signaler une erreur dans une vérification ?",
    answer:
      "Utilisez le formulaire « Signaler une erreur » en indiquant l'article concerné et, si possible, des sources vérifiables. Chaque signalement pertinent est examiné par l'équipe éditoriale ; si l'erreur est confirmée, une correction est publiée.",
    link: { to: ROUTES.signalerErreur, label: "Signaler une erreur" },
  },
];

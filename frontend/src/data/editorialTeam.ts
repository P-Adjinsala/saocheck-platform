// Équipe éditoriale (cahier, sections 31 et 55) : les personnes qui jouent un rôle significatif
// dans la production éditoriale. À renseigner avec les informations validées par chaque personne.

export type TeamRole = "redacteur-en-chef" | "editeur" | "fact-checker";

export type TeamMember = {
  name: string;
  role: TeamRole;
  title: string; // fonction affichée, ex. « Rédacteur en chef »
  expertise: string; // domaine d'expertise
  bio: string; // courte biographie professionnelle
  photo?: string; // URL ou import d'image (facultatif)
};

export const TEAM_ROLE_LABELS: Record<TeamRole, string> = {
  "redacteur-en-chef": "Rédaction en chef",
  editeur: "Édition",
  "fact-checker": "Vérification",
};

// Ordre d'affichage des groupes.
export const TEAM_ROLE_ORDER: TeamRole[] = [
  "redacteur-en-chef",
  "editeur",
  "fact-checker",
];

// Exemple de fiche à copier :
// {
//   name: "Prénom Nom",
//   role: "fact-checker",
//   title: "Fact-checker",
//   expertise: "Vérification d'images, OSINT",
//   bio: "Courte biographie professionnelle (2 à 3 phrases).",
// },
// MEMBRES FICTIFS pour la maquette : à remplacer par les vraies personnes, avec leur accord.
export const teamMembers: TeamMember[] = [
  {
    name: "Amina Hassan",
    role: "redacteur-en-chef",
    title: "Rédactrice en chef",
    expertise: "Éthique éditoriale, vérification des faits",
    bio: "Garante de la rigueur et de l'indépendance éditoriale de chaque vérification publiée par SaoCheck.",
  },
  {
    name: "Mahamat Oumar",
    role: "editeur",
    title: "Éditeur",
    expertise: "Relecture, sources et méthodologie",
    bio: "Relit et valide chaque vérification avant publication, en veillant à la clarté des preuves présentées.",
  },
  {
    name: "Fatimé Abakar",
    role: "fact-checker",
    title: "Fact-checkeuse",
    expertise: "Images, vidéos et OSINT",
    bio: "Retrouve l'origine des images et des vidéos qui circulent en ligne et documente leur contexte.",
  },
  {
    name: "Ibrahim Saleh",
    role: "fact-checker",
    title: "Fact-checker",
    expertise: "Données et politiques publiques",
    bio: "Vérifie les chiffres et les déclarations publiques à partir de documents et de données officiels.",
  },
];

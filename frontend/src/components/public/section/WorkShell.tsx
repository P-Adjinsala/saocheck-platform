import type { ReactNode } from "react";
import SectionShell, { type SectionPage } from "./SectionShell";
import { ROUTES } from "../../../constants/editorial";

export const WORK_PAGES: SectionPage[] = [
  { label: "Notre méthodologie", to: ROUTES.methodologie, text: "Les neuf étapes de chaque vérification." },
  { label: "Nos verdicts", to: ROUTES.verdicts, text: "Les huit verdicts et leur définition." },
  { label: "Nos sources", to: ROUTES.sources, text: "Comment nous choisissons et citons nos sources." },
  { label: "Nos principes", to: ROUTES.principes, text: "Impartialité, transparence et indépendance." },
  { label: "Politique de correction", to: ROUTES.politiqueCorrection, text: "Comment nous corrigeons nos erreurs." },
  { label: "Corrections et mises à jour", to: ROUTES.corrections, text: "L'historique des corrections publiées." },
];

// Cadre des pages de la rubrique « Comment nous travaillons ».
export default function WorkShell({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: ReactNode;
}) {
  return (
    <SectionShell
      eyebrow="Comment nous travaillons"
      parent={{ label: "Comment nous travaillons", to: ROUTES.methodologie }}
      pages={WORK_PAGES}
      title={title}
      subtitle={subtitle}
    >
      {children}
    </SectionShell>
  );
}

import type { ReactNode } from "react";
import SectionShell, { SectionTitle, type SectionPage } from "../section/SectionShell";
import { ROUTES } from "../../../constants/editorial";

export { SectionTitle };

export const ABOUT_PAGES: SectionPage[] = [
  { label: "Qui sommes-nous ?", to: ROUTES.aPropos, text: "Notre raison d'être, notre vision et nos valeurs." },
  { label: "SaoCheck et WenakLabs", to: ROUTES.saocheckWenaklabs, text: "Une initiative portée par WenakLabs." },
  { label: "Équipe éditoriale", to: ROUTES.equipe, text: "Les personnes derrière chaque vérification." },
  { label: "Partenaires", to: ROUTES.partenaires, text: "Institutions et organisations qui collaborent avec nous." },
  { label: "Financement et transparence", to: ROUTES.financement, text: "Notre soutien et la garantie de notre indépendance." },
];

// Cadre des pages de la rubrique « À propos ».
export default function AboutShell({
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
      eyebrow="À propos"
      parent={{ label: "À propos", to: ROUTES.aPropos }}
      pages={ABOUT_PAGES}
      title={title}
      subtitle={subtitle}
    >
      {children}
    </SectionShell>
  );
}

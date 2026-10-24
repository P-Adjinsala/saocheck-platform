import type { ReactNode } from "react";
import SectionShell, { SectionTitle } from "../section/SectionShell";
import { ROUTES } from "../../../constants/editorial";
import { usePortalCommon } from "../../../content/public/common";

export { SectionTitle };

// Cadre des pages de la rubrique « À propos ».
export default function AboutShell({ title, subtitle, children }: { title: string; subtitle: string; children: ReactNode }) {
  const common = usePortalCommon();
  const section = common.sections.about;

  return (
    <SectionShell
      eyebrow={section}
      parent={{ label: section, to: ROUTES.aPropos }}
      pages={common.aboutPages}
      title={title}
      subtitle={subtitle}
    >
      {children}
    </SectionShell>
  );
}

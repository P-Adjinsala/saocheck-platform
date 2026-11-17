import type { ReactNode } from "react";
import SectionShell, { SectionTitle } from "../section/SectionShell";
import { usePortalCommon } from "../../../content/public/common";

export { SectionTitle };

// Cadre des pages de la rubrique « À propos ».
export default function AboutShell({
  title,
  subtitle,
  children,
  sectionNav,
  banner,
  image,
}: {
  title: string;
  subtitle: string;
  children: ReactNode;
  sectionNav?: boolean;
  banner?: "light" | "dark";
  image?: string;
}) {
  const common = usePortalCommon();
  const section = common.sections.about;

  return (
    <SectionShell
      eyebrow={section}
      sectionNav={sectionNav}
      banner={banner}
      image={image}
      pages={common.aboutPages}
      title={title}
      subtitle={subtitle}
    >
      {children}
    </SectionShell>
  );
}

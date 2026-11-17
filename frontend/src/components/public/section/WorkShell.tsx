import type { ReactNode } from "react";
import { usePortalCommon } from "../../../content/public/common";
import SectionShell from "./SectionShell";

// Cadre des pages de la rubrique « Comment nous travaillons ».
export default function WorkShell({ title, subtitle, children }: { title: string; subtitle: string; children: ReactNode }) {
  const common = usePortalCommon();
  const section = common.sections.howWeWork;

  return (
    <SectionShell eyebrow={section} pages={common.workPages} title={title} subtitle={subtitle}>
      {children}
    </SectionShell>
  );
}

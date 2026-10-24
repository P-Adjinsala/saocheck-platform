import ContentPageLayout, { ContentBlocks } from "../../components/public/ContentPageLayout";
import { useLegalPage } from "../../content/public/legal";

// Textes : content/public/legal.ts. Informations : data/legalInfo.ts (les champs vides ne sont pas affichés).
// À faire relire par un juriste et à compléter si le site utilise des cookies de mesure d'audience.
export default function PolitiqueConfidentialitePage() {
  const { title, intro, blocks } = useLegalPage("privacy");

  return (
    <ContentPageLayout title={title} section="legal" related="legal" intro={intro}>
      <ContentBlocks blocks={blocks} />
    </ContentPageLayout>
  );
}

import ContentPageLayout, { ContentBlocks } from "../../components/public/ContentPageLayout";
import { useLegalPage } from "../../content/public/legal";
import mentionsImage from "../../assets/pages/mentions-legales.webp";

// Textes : content/public/legal.ts. Informations : data/legalInfo.ts (les champs vides ne sont pas affichés).
// À faire relire par un juriste avant publication.
export default function MentionsLegalesPage() {
  const { title, blocks } = useLegalPage("mentions");

  return (
    <ContentPageLayout title={title} section="legal" related="legal" image={mentionsImage}>
      <ContentBlocks blocks={blocks} />
    </ContentPageLayout>
  );
}

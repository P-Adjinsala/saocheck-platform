import { Link } from "react-router-dom";
import ContentPageLayout, { ContentBlocks } from "../../components/public/ContentPageLayout";
import { ROUTES } from "../../constants/editorial";
import { presseContent } from "../../content/public/presse";
import { useLocalized } from "../../i18n/localized";
import presseImage from "../../assets/pages/presse-partenariats.webp";

export default function PressePartenariatsPage() {
  const c = useLocalized(presseContent);

  return (
    <ContentPageLayout title={c.title} section="contact" related="contact" intro={c.intro} image={presseImage}>
      <ContentBlocks blocks={c.blocks} />
      <p className="mt-8 text-sm text-gray-600">
        {c.noteBefore}
        <Link to={ROUTES.soumettre} className="font-semibold text-brand-red hover:underline">
          {c.noteSubmit}
        </Link>
        {c.noteOr}
        <Link to={ROUTES.signalerErreur} className="font-semibold text-brand-red hover:underline">
          {c.noteError}
        </Link>
        {c.noteAfter}
      </p>
    </ContentPageLayout>
  );
}

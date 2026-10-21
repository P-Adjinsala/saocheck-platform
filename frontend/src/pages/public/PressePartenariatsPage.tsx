import { Link } from "react-router-dom";
import ContentPageLayout, {
  CONTACT_RELATED,
  ContentBlocks,
  type ContentBlock,
} from "../../components/public/ContentPageLayout";
import { ROUTES } from "../../constants/editorial";

// Texte rédigé à partir du cahier (activités, indépendance éditoriale, financement).
// À faire valider par SaoCheck et WenakLabs avant publication.
const blocks: ContentBlock[] = [
  {
    title: "Presse et médias",
    paras: [
      "Journalistes et médias peuvent nous contacter pour une question sur une vérification, notre méthodologie, nos sources ou notre fonctionnement éditorial.",
      "Vous pouvez consulter à tout moment notre méthodologie, nos verdicts, nos principes et notre politique de correction, publiés sur ce site.",
    ],
    cta: { label: "Contacter l'équipe éditoriale", to: `${ROUTES.contact}?motif=editorial` },
  },
  {
    title: "Partenariats",
    paras: [
      "SaoCheck, une initiative de WenakLabs, collabore avec des institutions, des organisations et des médias dans le cadre d'activités de formation, de sensibilisation, de campagnes et de projets liés à la vérification des faits, à la lutte contre la désinformation et à l'éducation aux médias et à l'information.",
      "Si votre organisation souhaite proposer une collaboration, décrivez-nous votre projet et vos objectifs.",
    ],
    cta: { label: "Proposer un partenariat", to: `${ROUTES.contact}?motif=partenariat` },
  },
  {
    title: "Nos partenaires ne déterminent pas nos verdicts",
    highlight:
      "Aucun partenaire financier ou institutionnel ne peut imposer à SaoCheck la conclusion d'une vérification.",
    paras: [
      "Un partenariat peut soutenir une activité, un programme ou un projet, mais il ne donne aucun droit d'intervenir dans la décision éditoriale. Notre indépendance éditoriale et nos sources de financement sont détaillées sur nos pages dédiées.",
    ],
  },
];

export default function PressePartenariatsPage() {
  return (
    <ContentPageLayout
      title="Presse & partenariats"
      section="Contact"
      related={CONTACT_RELATED}
      intro={[
        "Cette page s'adresse aux journalistes, aux médias, aux institutions et aux organisations qui souhaitent échanger avec SaoCheck ou collaborer avec nous.",
      ]}
    >
      <ContentBlocks blocks={blocks} />
      <p className="mt-8 text-sm text-gray-600">
        Pour une information à vérifier ou une erreur à signaler, utilisez plutôt{" "}
        <Link to={ROUTES.soumettre} className="font-semibold text-brand-red hover:underline">
          Soumettre une information
        </Link>{" "}
        ou{" "}
        <Link to={ROUTES.signalerErreur} className="font-semibold text-brand-red hover:underline">
          Signaler une erreur
        </Link>
        .
      </p>
    </ContentPageLayout>
  );
}

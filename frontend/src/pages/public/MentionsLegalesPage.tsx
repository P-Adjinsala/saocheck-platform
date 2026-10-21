import { Link } from "react-router-dom";
import ContentPageLayout, {
  ContentBlocks,
  LEGAL_RELATED,
  type ContentBlock,
} from "../../components/public/ContentPageLayout";
import { ROUTES } from "../../constants/editorial";
import { legalInfo } from "../../data/legalInfo";

// Les informations viennent de data/legalInfo.ts. Les champs vides ne sont pas affichés.
// À faire relire par un juriste avant publication.
function buildBlocks(): ContentBlock[] {
  const publisherItems = [
    `Nom : ${legalInfo.publisherName} (SaoCheck est une initiative de ${legalInfo.publisherName})`,
    legalInfo.legalForm && `Forme juridique : ${legalInfo.legalForm}`,
    legalInfo.registration && `Immatriculation : ${legalInfo.registration}`,
    legalInfo.address && `Adresse : ${legalInfo.address}`,
    legalInfo.email && `E-mail : ${legalInfo.email}`,
    legalInfo.phone && `Téléphone : ${legalInfo.phone}`,
  ].filter(Boolean) as string[];

  const hostItems = [
    legalInfo.hostName && `Nom : ${legalInfo.hostName}`,
    legalInfo.hostAddress && `Adresse : ${legalInfo.hostAddress}`,
    legalInfo.hostWebsite && `Site : ${legalInfo.hostWebsite}`,
  ].filter(Boolean) as string[];

  const blocks: ContentBlock[] = [
    {
      title: "Éditeur du site",
      paras: [
        "Le site SaoCheck est édité dans le cadre des activités de WenakLabs.",
      ],
      list: { items: publisherItems },
    },
  ];

  if (legalInfo.publicationDirector) {
    blocks.push({
      title: "Direction de la publication",
      paras: [`Directeur ou directrice de la publication : ${legalInfo.publicationDirector}.`],
    });
  }

  if (hostItems.length > 0) {
    blocks.push({ title: "Hébergement", list: { items: hostItems } });
  }

  blocks.push(
    {
      title: "Contenus et propriété intellectuelle",
      paras: [
        "Les contenus publiés sur ce site (textes, images, vérifications, éléments graphiques) sont protégés. Toute reproduction ou réutilisation doit mentionner la source. Pour toute demande d'utilisation, utilisez notre page Contact.",
      ],
    },
    {
      title: "Liens et sources externes",
      paras: [
        "Nos vérifications citent des sources et des publications externes. SaoCheck n'est pas responsable du contenu de ces sites tiers, dont les liens sont fournis pour permettre au lecteur de consulter les sources.",
      ],
    },
    {
      title: "Signaler une erreur ou nous contacter",
      paras: [
        "Si vous pensez qu'une vérification contient une erreur, vous pouvez nous la signaler. Pour toute autre question, contactez-nous.",
      ],
      cta: { label: "Signaler une erreur", to: ROUTES.signalerErreur },
    },
  );

  return blocks;
}

export default function MentionsLegalesPage() {
  return (
    <ContentPageLayout
      title="Mentions légales"
      section="Informations légales"
      related={LEGAL_RELATED}
    >
      <ContentBlocks blocks={buildBlocks()} />
      <p className="mt-6 text-sm text-gray-600">
        <Link to={ROUTES.contact} className="font-semibold text-brand-red hover:underline">
          Page Contact
        </Link>
      </p>
    </ContentPageLayout>
  );
}

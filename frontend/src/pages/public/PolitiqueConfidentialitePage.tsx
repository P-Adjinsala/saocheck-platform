import ContentPageLayout, {
  ContentBlocks,
  LEGAL_RELATED,
  type ContentBlock,
} from "../../components/public/ContentPageLayout";
import { ROUTES } from "../../constants/editorial";
import { legalInfo } from "../../data/legalInfo";

// Texte fondé sur les formulaires réellement présents sur le site (Contact, Signaler une erreur,
// Soumettre une information). À faire relire par un juriste et à compléter si le site utilise
// des cookies de mesure d'audience ou d'autres outils de suivi.
function buildBlocks(): ContentBlock[] {
  return [
    {
      title: "Qui est responsable de vos données ?",
      paras: [
        `Le site SaoCheck est porté par ${legalInfo.publisherName}. Pour toute question concernant vos données personnelles, vous pouvez nous écrire à ${legalInfo.dataContactEmail}.`,
      ],
    },
    {
      title: "Quelles données collectons-nous ?",
      paras: [
        "Nous collectons uniquement les informations que vous choisissez de nous transmettre via nos formulaires :",
      ],
      list: {
        items: [
          "Formulaire de contact : nom, adresse e-mail, motif de la demande, sujet et message ;",
          "Formulaire « Signaler une erreur » : adresse de l'article concerné, nature du problème, explication, source éventuelle, et, si vous le souhaitez, nom et adresse e-mail ;",
          "Formulaire « Soumettre une information » : l'information ou le contenu que vous nous transmettez, et les coordonnées que vous décidez de fournir.",
        ],
      },
    },
    {
      title: "Pourquoi utilisons-nous ces données ?",
      paras: [
        "Vos informations servent uniquement à traiter votre demande : répondre à votre message, examiner un signalement d'erreur ou analyser une information soumise par le public.",
        "La soumission d'une information ne garantit pas qu'elle fera l'objet d'une vérification.",
      ],
    },
    {
      title: "Qui peut accéder à vos données ?",
      paras: [
        "Vos données sont accessibles aux personnes de l'équipe de SaoCheck et de WenakLabs chargées de traiter votre demande.",
      ],
    },
    {
      title: "Combien de temps les conservons-nous ?",
      paras: [
        legalInfo.retention
          ? `Vos données sont conservées ${legalInfo.retention}.`
          : "Vos données sont conservées le temps nécessaire au traitement de votre demande.",
      ],
    },
    {
      title: "Quels sont vos droits ?",
      paras: [
        `Vous pouvez demander l'accès à vos données, leur rectification ou leur suppression en écrivant à ${legalInfo.dataContactEmail}.`,
      ],
      cta: { label: "Nous contacter", to: ROUTES.contact },
    },
    ...(legalInfo.lastUpdated
      ? [{ title: "Mise à jour", paras: [`Dernière mise à jour : ${legalInfo.lastUpdated}.`] }]
      : []),
  ];
}

export default function PolitiqueConfidentialitePage() {
  return (
    <ContentPageLayout
      title="Politique de confidentialité"
      section="Informations légales"
      related={LEGAL_RELATED}
      intro={[
        "Cette page explique quelles données personnelles SaoCheck collecte lorsque vous utilisez ses formulaires, et comment elles sont utilisées.",
      ]}
    >
      <ContentBlocks blocks={buildBlocks()} />
    </ContentPageLayout>
  );
}

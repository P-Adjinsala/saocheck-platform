import { Link } from "react-router-dom";
import type { ContentBlock } from "../../components/public/ContentPageLayout";
import BlockBody from "../../components/public/section/BlockBody";
import useActiveSection from "../../components/public/section/useActiveSection";
import WorkShell from "../../components/public/section/WorkShell";
import { ROUTES } from "../../constants/editorial";

// Texte : cahier de contenu, page « Notre méthodologie ». À faire valider par SaoCheck et WenakLabs.
const blocks: ContentBlock[] = [
  {
    title: "1. Identifier une affirmation à vérifier",
    paras: [
      "Une affirmation peut être identifiée par notre équipe éditoriale ou nous être soumise par le public.",
    ],
    list: {
      intro: "Nous pouvons notamment surveiller :",
      items: [
        "les réseaux sociaux ;",
        "les médias en ligne et traditionnels ;",
        "les déclarations publiques ;",
        "les contenus viraux ;",
        "les images et vidéos largement partagées ;",
        "les documents et publications numériques ;",
        "les informations signalées directement à SaoCheck.",
      ],
    },
    after: [
      "Nous ne vérifions pas automatiquement tout ce qui circule sur Internet.",
      "Nous privilégions les affirmations qui présentent un intérêt public, une portée significative ou un risque potentiel de désinformation, et qui peuvent effectivement faire l'objet d'une vérification factuelle.",
    ],
  },
  {
    title: "2. Déterminer exactement ce qui est affirmé",
    list: {
      intro: "Avant de commencer une recherche, nous cherchons à établir précisément :",
      items: [
        "ce qui a été affirmé ;",
        "qui est à l'origine de l'affirmation ;",
        "quand et où elle a été formulée ;",
        "dans quel contexte ;",
        "sous quelle forme elle circule ;",
        "quelle est la portée exacte de l'affirmation.",
      ],
    },
    after: [
      "Cette étape est essentielle car une formulation imprécise peut conduire à vérifier autre chose que l'affirmation réellement diffusée.",
    ],
  },
  {
    title: "3. Retrouver la source originale",
    paras: [
      "Lorsque cela est possible, nous recherchons la publication ou la source à l'origine du contenu.",
    ],
    list: {
      intro: "Selon les cas, cela peut nécessiter :",
      items: [
        "une recherche avancée sur Internet ;",
        "la consultation d'archives ;",
        "une recherche d'image inversée ;",
        "l'analyse des métadonnées disponibles ;",
        "la consultation de publications antérieures ;",
        "la comparaison de différentes versions d'un même contenu ;",
        "l'utilisation d'outils OSINT.",
      ],
    },
    after: [
      "Nous cherchons à remonter aussi près que possible de la source originale afin d'éviter de vérifier une copie, une citation déformée ou une publication sortie de son contexte.",
    ],
  },
  {
    title: "4. Rechercher les éléments de preuve",
    paras: ["Nous confrontons l'affirmation à des sources fiables et pertinentes."],
    list: {
      intro: "Selon le sujet, ces sources peuvent inclure :",
      items: [
        "des documents officiels ;",
        "des données statistiques ;",
        "des rapports institutionnels ;",
        "des publications scientifiques ;",
        "des textes juridiques ;",
        "des bases de données ;",
        "des archives ;",
        "des déclarations publiques ;",
        "des documents originaux ;",
        "des sources médiatiques reconnues ;",
        "des témoignages ou entretiens avec des personnes compétentes.",
      ],
    },
    after: [
      "Nous privilégions, lorsque cela est possible, les sources primaires et directement vérifiables.",
    ],
  },
  {
    title: "5. Croiser et évaluer les sources",
    paras: [
      "Une information n'est pas considérée comme fiable uniquement parce qu'elle apparaît sur un site ou dans une publication.",
    ],
    list: {
      intro: "Nous évaluons notamment :",
      items: [
        "l'origine de la source ;",
        "sa fiabilité ;",
        "la date de publication ;",
        "la méthodologie utilisée lorsqu'il s'agit de données ;",
        "la cohérence avec d'autres sources ;",
        "les éventuels intérêts ou liens susceptibles d'influencer l'information.",
      ],
    },
    after: [
      "Lorsque cela est pertinent, les éléments importants sont confrontés à plusieurs sources indépendantes.",
    ],
  },
  {
    title: "6. Contacter l'auteur ou la personne concernée",
    paras: [
      "Lorsque cela est possible et pertinent, SaoCheck contacte la personne, l'organisation ou l'institution à l'origine de l'affirmation.",
    ],
    list: {
      intro: "Cette démarche permet notamment :",
      items: [
        "de demander les sources ayant servi à établir l'affirmation ;",
        "de recueillir des explications supplémentaires ;",
        "de vérifier si certains éléments de contexte ont été omis ;",
        "de permettre à la personne concernée de répondre aux éléments de la vérification.",
      ],
    },
    after: [
      "L'absence de réponse ne bloque toutefois pas nécessairement une vérification lorsque les éléments disponibles permettent de poursuivre le travail.",
    ],
  },
  {
    title: "7. Analyser les éléments et déterminer le verdict",
    paras: [
      "Une fois les recherches effectuées, les éléments recueillis sont analysés et confrontés à l'affirmation initiale.",
      "SaoCheck utilise les verdicts suivants : Vrai, Faux, Trompeur, Non prouvé, Hors contexte, Satire, Exagéré, Sous-estimé. Chaque verdict est expliqué sur notre page Nos verdicts.",
      "Notre objectif n'est pas de simplifier artificiellement une réalité complexe, mais de donner au public la conclusion la plus précise possible au regard des preuves disponibles.",
    ],
    cta: { label: "Voir nos verdicts", to: ROUTES.verdicts },
  },
  {
    title: "8. Rédiger et relire la vérification",
    paras: ["La vérification est ensuite rédigée de manière claire et accessible."],
    list: {
      intro: "Chaque article doit permettre au lecteur de comprendre :",
      items: [
        "quelle affirmation est vérifiée ;",
        "dans quel contexte elle a été formulée ;",
        "quelles sont les sources ou publications à l'origine de l'affirmation ;",
        "quelles recherches ont été effectuées ;",
        "quelles preuves ont été trouvées ;",
        "pourquoi ces preuves conduisent au verdict retenu.",
      ],
    },
    after: ["Le travail fait ensuite l'objet d'une relecture éditoriale avant publication."],
  },
  {
    title: "9. Publier et rester ouvert aux retours",
    paras: [
      "Après publication, SaoCheck reste attentif aux nouvelles informations, aux réactions et aux éventuelles erreurs signalées.",
      "Une vérification n'est pas considérée comme figée lorsque de nouvelles preuves crédibles apparaissent.",
      "Si une erreur est identifiée, nous appliquons notre Politique de correction.",
    ],
    cta: { label: "Politique de correction", to: ROUTES.politiqueCorrection },
  },
];

const stripNumber = (title: string) => title.replace(/^\d+\.\s*/, "");

export default function MethodologiePage() {
  const active = useActiveSection();

  return (
    <WorkShell
      title="Notre méthodologie"
      subtitle="Comment SaoCheck vérifie les informations"
    >
      <div className="grid gap-10 lg:grid-cols-[1fr_19rem] lg:gap-12">
        <div className="min-w-0">
          {/* Introduction */}
          <div className="relative overflow-hidden rounded-3xl bg-gray-50 p-7 ring-1 ring-gray-200 sm:p-9">
            <span aria-hidden="true" className="absolute -right-12 -top-12 h-40 w-40 rounded-full border-[18px] border-brand-red/10" />
            <p className="relative font-display text-xl font-semibold leading-8 text-gray-900">
              Une vérification des faits ne consiste pas simplement à rechercher
              sur Internet si une information est vraie ou fausse.
            </p>
            <p className="relative mt-4 text-[15px] leading-7 text-gray-700">
              À SaoCheck, chaque vérification suit une démarche structurée visant
              à identifier précisément l'affirmation, rechercher les éléments de
              preuve disponibles, confronter les différentes sources et parvenir
              à une conclusion fondée sur les faits.
            </p>
          </div>

          {/* Les neuf étapes */}
          <ol className="mt-10 space-y-6">
            {blocks.map((block, index) => (
              <li
                key={block.title}
                id={`etape-${index + 1}`}
                data-toc="true"
                className="group relative scroll-mt-28 pl-16"
              >
                {index < blocks.length - 1 && (
                  <span aria-hidden="true" className="absolute -bottom-6 left-6 top-14 w-px bg-gray-200" />
                )}
                <span className="absolute left-0 top-0 flex h-12 w-12 items-center justify-center rounded-full bg-white font-display text-lg font-extrabold text-gray-400 shadow-md ring-2 ring-gray-200 transition duration-300 group-hover:scale-110 group-hover:bg-brand-red group-hover:text-white group-hover:ring-brand-red">
                  {index + 1}
                </span>
                <div className="rounded-2xl bg-gray-50 p-6 ring-1 ring-gray-200 transition duration-300 group-hover:-translate-y-1 group-hover:bg-white group-hover:shadow-xl">
                  <h3 className="font-display text-xl font-bold leading-7 text-gray-900">
                    {stripNumber(block.title)}
                  </h3>
                  <div className="mt-3">
                    <BlockBody block={block} />
                  </div>
                </div>
              </li>
            ))}
          </ol>
        </div>

        {/* Colonne latérale */}
        <aside className="space-y-5 lg:sticky lg:top-28 lg:self-start" aria-label="Sommaire">
          <nav className="rounded-2xl bg-gray-50 p-5 ring-1 ring-gray-200" aria-label="Les étapes">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-gray-500">Les neuf étapes</p>
            <ul className="mt-3 space-y-1">
              {blocks.map((block, index) => {
                const id = `etape-${index + 1}`;
                return (
                  <li key={id}>
                    <a
                      href={`#${id}`}
                      className={`flex items-start gap-3 rounded-lg px-3 py-2 text-sm transition-all duration-200 ${
                        active === id
                          ? "bg-white font-semibold text-brand-red shadow-sm"
                          : "text-gray-600 hover:bg-white hover:text-gray-900"
                      }`}
                    >
                      <span className="font-display font-bold">{index + 1}</span>
                      <span>{stripNumber(block.title)}</span>
                    </a>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-gray-900 to-red-900 p-5 text-white shadow-md">
            <span aria-hidden="true" className="absolute -right-10 -top-10 h-32 w-32 rounded-full bg-white/10" />
            <p className="relative font-display text-lg font-semibold leading-6">Pour aller plus loin</p>
            <ul className="relative mt-3 space-y-2 text-sm font-semibold">
              <li><Link to={ROUTES.verdicts} className="underline underline-offset-4 hover:opacity-80">Nos verdicts</Link></li>
              <li><Link to={ROUTES.sources} className="underline underline-offset-4 hover:opacity-80">Nos sources</Link></li>
              <li><Link to={ROUTES.principes} className="underline underline-offset-4 hover:opacity-80">Nos principes</Link></li>
            </ul>
          </div>
        </aside>
      </div>
    </WorkShell>
  );
}

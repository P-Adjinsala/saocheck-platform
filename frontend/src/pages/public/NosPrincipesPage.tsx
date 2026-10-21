import type { ContentBlock } from "../../components/public/ContentPageLayout";
import BlockBody from "../../components/public/section/BlockBody";
import WorkShell from "../../components/public/section/WorkShell";
import { ROUTES } from "../../constants/editorial";

// Texte : cahier de contenu, page « Nos principes et notre indépendance éditoriale ».
const blocks: ContentBlock[] = [
  {
    title: "Notre engagement",
    paras: [
      "La crédibilité du fact-checking repose autant sur la qualité des recherches que sur l'indépendance, la transparence et la cohérence du processus éditorial.",
      "SaoCheck s'engage à conduire ses activités de vérification selon des principes de non-partisanerie, d'équité, de transparence, d'exactitude et de responsabilité éditoriale.",
      "Ces principes s'inscrivent dans les bonnes pratiques internationales du fact-checking, notamment celles définies par l'International Fact-Checking Network (IFCN).",
    ],
  },
  {
    title: "1. Non-partisanerie et équité",
    paras: [
      "SaoCheck ne soutient aucun parti politique, candidat ou mouvement politique.",
      "Nous ne cherchons pas à défendre ou à attaquer une personne ou une organisation.",
      "Une même affirmation doit être soumise aux mêmes exigences de vérification, quelle que soit l'identité de son auteur.",
    ],
    highlight:
      "Ce sont les éléments de preuve qui déterminent nos conclusions, et non l'identité de la personne concernée.",
    after: [
      "Nous cherchons également à éviter de concentrer nos vérifications systématiquement sur un seul camp ou une seule catégorie d'acteurs.",
    ],
  },
  {
    title: "2. Les faits avant les opinions",
    paras: [
      "Notre travail porte principalement sur des affirmations présentées comme des faits vérifiables.",
      "Nous ne cherchons pas à déterminer si une opinion, une préférence politique ou une interprétation personnelle est « vraie » ou « fausse ».",
      "Lorsque nous vérifions une déclaration, nous cherchons à déterminer ce que les éléments disponibles permettent réellement d'établir.",
    ],
  },
  {
    title: "3. Transparence des sources",
    paras: [
      "Nos lecteurs doivent pouvoir comprendre sur quelles informations repose une conclusion.",
      "Nous indiquons donc, dans la mesure du possible, les sources utilisées pour établir nos vérifications et fournissons les liens permettant de les consulter.",
      "Lorsque la sécurité d'une personne ou une raison légitime empêche de rendre une source publique, nous indiquons autant d'informations que possible sans compromettre sa sécurité.",
      "Nous distinguons également les sources primaires, secondaires et les sources d'expertise lorsque cela est pertinent.",
    ],
  },
  {
    title: "4. Transparence de la méthodologie",
    paras: [
      "Nous expliquons publiquement comment nous sélectionnons, recherchons, rédigeons, relisons, publions et corrigeons nos vérifications.",
      "Cette transparence permet aux lecteurs de comprendre notre démarche et, lorsque cela est possible, de reproduire ou de vérifier nos recherches.",
    ],
    cta: { label: "Notre méthodologie", to: ROUTES.methodologie },
  },
  {
    title: "5. Indépendance éditoriale",
    paras: [
      "SaoCheck est une initiative de WenakLabs. Cette relation institutionnelle est clairement indiquée sur notre site afin que le public puisse comprendre notre organisation.",
      "Les financements, partenariats ou collaborations qui soutiennent les activités de SaoCheck ne déterminent pas les conclusions de nos vérifications.",
      "Les partenaires financiers ou institutionnels ne choisissent pas les verdicts et n'interviennent pas dans la décision éditoriale concernant les conclusions publiées.",
      "Le travail éditorial est réalisé selon les procédures internes de SaoCheck et repose sur les éléments de preuve disponibles.",
    ],
  },
  {
    title: "6. Droit de réponse et possibilité de fournir des preuves",
    paras: [
      "Lorsqu'une vérification concerne une déclaration attribuable à une personne ou une organisation, nous cherchons, lorsque cela est possible et pertinent, à lui donner la possibilité de présenter les éléments permettant de soutenir son affirmation.",
      "Une réponse reçue est examinée selon les mêmes standards que les autres éléments de preuve.",
      "Le fait qu'une personne ou une organisation conteste notre conclusion ne signifie pas automatiquement que celle-ci sera modifiée. Toute modification repose sur l'examen des éléments fournis.",
    ],
  },
  {
    title: "7. Transparence sur nos erreurs",
    paras: [
      "SaoCheck reconnaît qu'aucun travail journalistique ou de vérification n'est exempt d'erreur.",
      "Lorsqu'une erreur factuelle significative est identifiée, nous nous engageons à la corriger de manière visible et transparente. Les modifications importantes sont signalées aux lecteurs conformément à notre Politique de correction.",
    ],
    cta: { label: "Politique de correction", to: ROUTES.politiqueCorrection },
  },
  {
    title: "8. Notre responsabilité envers le public",
    paras: [
      "Notre responsabilité première est envers les lecteurs et les utilisateurs de nos contenus.",
    ],
    list: {
      intro: "Nous encourageons chacun à :",
      items: [
        "consulter les sources ;",
        "lire le contexte complet d'une vérification ;",
        "nous signaler une éventuelle erreur ;",
        "nous transmettre des éléments susceptibles d'améliorer une vérification ;",
        "éviter de partager une information avant de l'avoir vérifiée.",
      ],
    },
    after: [
      "La transparence n'est pas seulement un principe : elle fait partie de notre méthode de travail.",
    ],
  },
];

const stripNumber = (title: string) => title.replace(/^\d+\.\s*/, "");

export default function NosPrincipesPage() {
  const [engagement, ...principles] = blocks;

  return (
    <WorkShell
      title="Nos principes"
      subtitle="Notre indépendance éditoriale"
    >
      {/* Engagement */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-gray-900 via-red-900 to-brand-red p-8 text-white shadow-xl sm:p-12">
        <span aria-hidden="true" className="absolute -right-20 -top-20 h-72 w-72 rounded-full border-[28px] border-white/10" />
        <span aria-hidden="true" className="absolute -bottom-16 left-10 h-44 w-44 rounded-full bg-white/10 blur-xl" />
        <div className="relative max-w-3xl">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-white/70">{engagement.title}</p>
          {engagement.paras?.map((text, index) => (
            <p
              key={text}
              className={index === 0 ? "mt-3 font-display text-2xl font-bold leading-9 sm:text-3xl sm:leading-10" : "mt-4 text-base leading-8 text-white/90"}
            >
              {text}
            </p>
          ))}
        </div>
      </section>

      {/* Les huit principes */}
      <section>
        <h2 className="font-display text-2xl font-extrabold tracking-tight text-gray-900 sm:text-3xl">
          Nos huit principes
        </h2>
        <span aria-hidden="true" className="mt-2 block h-0.5 w-14 bg-brand-red" />

        <ol className="mt-8 grid gap-5 lg:grid-cols-2">
          {principles.map((block, index) => (
            <li key={block.title}>
              <article className="group relative h-full overflow-hidden rounded-2xl bg-gray-50 p-7 ring-1 ring-gray-200 transition duration-300 hover:-translate-y-1.5 hover:bg-white hover:shadow-2xl">
                <span aria-hidden="true" className="absolute inset-x-0 top-0 h-1 origin-left scale-x-0 bg-brand-red transition-transform duration-500 ease-out group-hover:scale-x-100" />
                <span className="font-display text-5xl font-extrabold leading-none text-gray-300 transition-colors duration-300 group-hover:text-brand-red">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <h3 className="mt-3 font-display text-xl font-bold leading-7 text-gray-900">
                  {stripNumber(block.title)}
                </h3>
                <div className="mt-4">
                  <BlockBody block={block} />
                </div>
              </article>
            </li>
          ))}
        </ol>
      </section>
    </WorkShell>
  );
}

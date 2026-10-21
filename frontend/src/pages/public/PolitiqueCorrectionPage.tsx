import { Link } from "react-router-dom";
import type { ContentBlock } from "../../components/public/ContentPageLayout";
import BlockBody, { cleanItem } from "../../components/public/section/BlockBody";
import WorkShell from "../../components/public/section/WorkShell";
import { ROUTES } from "../../constants/editorial";

// Texte : cahier de contenu, page « Politique de correction ».
const blocks: ContentBlock[] = [
  {
    title: "Notre engagement",
    paras: [
      "La crédibilité de SaoCheck repose sur notre capacité à reconnaître, expliquer et corriger nos erreurs.",
      "Nous faisons tout notre possible pour publier des vérifications exactes et rigoureuses. Toutefois, des erreurs peuvent survenir : une donnée peut être mal interprétée, une source peut être mal comprise, un élément important peut avoir été omis ou de nouvelles informations peuvent apparaître après publication.",
    ],
    highlight:
      "Lorsqu'une correction est nécessaire, nous la faisons de manière ouverte, visible et transparente.",
  },
  {
    title: "Que pouvons-nous corriger ?",
    list: {
      intro: "Notre politique couvre notamment :",
      items: [
        "les erreurs factuelles ;",
        "les erreurs dans les chiffres ou les données ;",
        "les erreurs d'attribution ;",
        "les liens ou références erronés ;",
        "les informations importantes omises ;",
        "les erreurs de contexte susceptibles d'affecter la compréhension d'une vérification ;",
        "les erreurs susceptibles d'affecter le verdict final.",
      ],
    },
    after: [
      "Nous pouvons également mettre à jour une vérification lorsque de nouvelles informations fiables apparaissent.",
    ],
  },
  {
    title: "Correction ou mise à jour : quelle différence ?",
    subs: [
      {
        title: "CORRECTION",
        paras: [
          "Nous utilisons la mention CORRECTION lorsqu'une erreur factuelle ou une erreur significative est identifiée dans un contenu publié.",
        ],
        list: {
          intro: "La note de correction précise, dans la mesure du possible :",
          items: [
            "ce qui était incorrect ;",
            "ce qui a été corrigé ;",
            "la date de la correction.",
          ],
        },
        after: [
          "Lorsque l'erreur affecte substantiellement le contenu ou le verdict de la vérification, la modification doit être clairement signalée au lecteur.",
        ],
      },
      {
        title: "MISE À JOUR",
        paras: [
          "Nous utilisons la mention MISE À JOUR lorsqu'un article doit être complété ou actualisé à la suite de nouvelles informations, sans que le contenu initial constitue nécessairement une erreur.",
          "La note indique ce qui a été ajouté ou modifié et, lorsque cela est pertinent, la date de la mise à jour.",
        ],
      },
    ],
  },
  {
    title: "Comment signaler une erreur ?",
    paras: [
      "Si vous pensez qu'une vérification publiée par SaoCheck contient une erreur, vous pouvez nous la signaler à travers le formulaire « Signaler une erreur ».",
    ],
    list: {
      intro:
        "Pour permettre à notre équipe d'examiner efficacement votre demande, nous vous invitons à préciser :",
      items: [
        "le titre ou le lien de l'article concerné ;",
        "l'erreur que vous avez identifiée ;",
        "les éléments qui permettent de l'établir ;",
        "les sources ou documents permettant de vérifier votre signalement ;",
        "vos coordonnées, si vous souhaitez être recontacté.",
      ],
    },
    after: [
      "Lorsque cela est possible, nous vous encourageons à fournir des sources publiques et vérifiables.",
    ],
    cta: { label: "Signaler une erreur", to: ROUTES.signalerErreur },
  },
  {
    title: "Comment traitons-nous les signalements ?",
    paras: [
      "Chaque signalement pertinent est examiné par un membre de l'équipe éditoriale.",
    ],
    list: {
      intro: "Selon la nature du signalement, nous pouvons :",
      items: [
        "vérifier l'information concernée ;",
        "consulter les sources originales ;",
        "rechercher des sources complémentaires ;",
        "demander des explications ou éléments supplémentaires à l'auteur du signalement ;",
        "soumettre le contenu à une nouvelle relecture éditoriale ;",
        "décider de maintenir le contenu inchangé, de le mettre à jour ou de le corriger.",
      ],
    },
    after: [
      "Le fait de recevoir une contestation ne signifie pas automatiquement que l'article sera modifié. La décision repose sur l'examen des éléments de preuve.",
    ],
  },
  {
    title: "Que se passe-t-il lorsqu'une erreur est confirmée ?",
    list: {
      intro: "Lorsqu'une erreur est confirmée :",
      items: [
        "le contenu est corrigé ;",
        "une note CORRECTION est ajoutée lorsque cela est nécessaire ;",
        "la nature de la modification est expliquée ;",
        "la date de correction est indiquée ;",
        "lorsque le verdict initial est affecté, celui-ci est clairement réexaminé et modifié si nécessaire.",
      ],
    },
    after: [
      "Nous cherchons autant que possible à faire en sorte que les lecteurs ayant consulté la version initiale puissent également voir qu'une correction a été apportée.",
    ],
  },
  {
    title: "Les modifications ne doivent pas effacer l'historique",
    paras: [
      "Notre objectif n'est pas de faire disparaître silencieusement une erreur.",
      "Lorsqu'une modification importante est effectuée, nous conservons une indication permettant au lecteur de comprendre qu'une modification a été apportée et pourquoi.",
      "Les corrections importantes sont regroupées dans une page dédiée, « Corrections et mises à jour », qui permet de consulter l'historique des corrections significatives apportées aux vérifications de SaoCheck.",
    ],
    cta: { label: "Corrections et mises à jour", to: ROUTES.corrections },
  },
  {
    title: "Les plaintes et désaccords éditoriaux",
    paras: [
      "Une personne peut être en désaccord avec le verdict ou l'interprétation proposée par SaoCheck sans que cela constitue nécessairement une erreur.",
      "Nous distinguons donc un désaccord avec une conclusion de la présentation d'éléments crédibles démontrant une erreur factuelle ou méthodologique.",
      "Toute contestation sérieuse accompagnée d'éléments vérifiables est néanmoins examinée avec attention.",
    ],
  },
  {
    title: "Notre engagement final",
    paras: [
      "SaoCheck ne prétend pas être infaillible.",
      "Notre engagement est de travailler avec rigueur, transparence et honnêteté, et d'assumer nos erreurs lorsqu'elles sont établies.",
    ],
  },
];

export default function PolitiqueCorrectionPage() {
  // Ordre des blocs : engagement, éléments corrigeables, correction ou mise à jour,
  // signalement, traitement, erreur confirmée, historique, désaccords, engagement final.
  const [engagement, scope, difference, report, handling, confirmed, history, complaints, final] = blocks;
  const process = [report, handling, confirmed];

  return (
    <WorkShell
      title="Politique de correction"
      subtitle="Reconnaître, expliquer et corriger nos erreurs, de façon visible et transparente."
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
          {engagement.highlight && (
            <p className="mt-6 inline-block rounded-2xl bg-white px-5 py-3 text-base font-semibold leading-7 text-brand-red shadow-lg">
              {engagement.highlight}
            </p>
          )}
        </div>
      </section>

      {/* Ce que nous pouvons corriger */}
      <section>
        <h2 className="font-display text-2xl font-extrabold tracking-tight text-gray-900 sm:text-3xl">{scope.title}</h2>
        <span aria-hidden="true" className="mt-2 block h-0.5 w-14 bg-brand-red" />
        {scope.list?.intro && <p className="mt-4 text-sm text-gray-600">{scope.list.intro}</p>}
        <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {scope.list?.items.map((item, index) => (
            <li
              key={item}
              className="group relative flex items-center gap-3 overflow-hidden rounded-2xl bg-gray-50 p-4 ring-1 ring-gray-200 transition duration-300 hover:-translate-y-1 hover:shadow-lg"
            >
              <span aria-hidden="true" className="absolute inset-0 origin-left scale-x-0 bg-gradient-to-r from-brand-red to-red-900 transition-transform duration-500 ease-out group-hover:scale-x-100" />
              <span className="relative font-display text-xl font-extrabold text-gray-300 transition-colors duration-500 group-hover:text-white/60">
                {String(index + 1).padStart(2, "0")}
              </span>
              <span className="relative text-sm font-medium leading-6 text-gray-800 transition-colors duration-500 group-hover:text-white">
                {cleanItem(item)}
              </span>
            </li>
          ))}
        </ul>
        {scope.after?.map((text) => (
          <p key={text} className="mt-5 max-w-3xl text-[15px] leading-7 text-gray-700">{text}</p>
        ))}
      </section>

      {/* Correction ou mise à jour */}
      <section>
        <h2 className="font-display text-2xl font-extrabold tracking-tight text-gray-900 sm:text-3xl">{difference.title}</h2>
        <span aria-hidden="true" className="mt-2 block h-0.5 w-14 bg-brand-red" />
        <div className="mt-8 grid gap-5 md:grid-cols-2">
          {difference.subs?.map((sub, index) => (
            <article
              key={sub.title}
              className="group overflow-hidden rounded-3xl bg-gray-50 ring-1 ring-gray-200 transition duration-300 hover:-translate-y-1.5 hover:shadow-2xl"
            >
              <header className={`px-7 py-5 ${index === 0 ? "bg-gradient-to-r from-brand-red to-red-900" : "bg-gradient-to-r from-gray-800 to-gray-900"}`}>
                <span className="font-display text-xl font-extrabold tracking-wide text-white">{sub.title}</span>
              </header>
              <div className="p-7">
                <BlockBody block={sub} />
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* De la déclaration à la correction */}
      <section>
        <h2 className="font-display text-2xl font-extrabold tracking-tight text-gray-900 sm:text-3xl">De l'erreur signalée à la correction</h2>
        <span aria-hidden="true" className="mt-2 block h-0.5 w-14 bg-brand-red" />
        <ol className="mt-8 grid gap-5 lg:grid-cols-3">
          {process.map((block, index) => (
            <li key={block.title}>
              <article className="group relative h-full overflow-hidden rounded-2xl bg-gray-50 p-7 ring-1 ring-gray-200 transition duration-300 hover:-translate-y-1.5 hover:bg-white hover:shadow-2xl">
                <span aria-hidden="true" className="absolute inset-x-0 top-0 h-1 origin-left scale-x-0 bg-brand-red transition-transform duration-500 ease-out group-hover:scale-x-100" />
                <span className="font-display text-5xl font-extrabold leading-none text-gray-300 transition-colors duration-300 group-hover:text-brand-red">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <h3 className="mt-3 font-display text-lg font-bold leading-6 text-gray-900">{block.title}</h3>
                <div className="mt-4">
                  <BlockBody block={block} />
                </div>
              </article>
            </li>
          ))}
        </ol>
      </section>

      {/* Historique et désaccords */}
      <section className="grid gap-5 md:grid-cols-2">
        {[history, complaints].map((block) => (
          <article
            key={block.title}
            className="group rounded-3xl bg-gray-50 p-7 ring-1 ring-gray-200 transition duration-300 hover:-translate-y-1.5 hover:bg-white hover:shadow-2xl"
          >
            <h3 className="font-display text-xl font-bold leading-7 text-gray-900">{block.title}</h3>
            <div className="mt-4">
              <BlockBody block={block} />
            </div>
          </article>
        ))}
      </section>

      {/* Engagement final */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-gray-900 to-red-900 p-8 text-white shadow-xl sm:p-10">
        <span aria-hidden="true" className="absolute -bottom-16 -right-10 h-52 w-52 rounded-full border-[22px] border-white/10" />
        <div className="relative flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="max-w-2xl">
            <h2 className="font-display text-2xl font-extrabold">{final.title}</h2>
            {final.paras?.map((text) => (
              <p key={text} className="mt-3 text-base leading-8 text-white/90">{text}</p>
            ))}
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              to={ROUTES.signalerErreur}
              className="rounded-full bg-white px-6 py-2.5 text-sm font-semibold text-brand-red shadow-lg transition duration-300 hover:-translate-y-0.5"
            >
              Signaler une erreur
            </Link>
            <Link
              to={ROUTES.corrections}
              className="rounded-full border border-white/60 px-6 py-2.5 text-sm font-semibold text-white transition duration-300 hover:-translate-y-0.5 hover:bg-white hover:text-brand-red"
            >
              Corrections publiées
            </Link>
          </div>
        </div>
      </section>
    </WorkShell>
  );
}

import { ROUTES } from "../../../constants/editorial";
import { useTr } from "../../editor/useTr";
import { Reveal } from "../motion";
import WenaklabsOrbit from "../about/WenaklabsOrbit";
import SectionHeading from "./SectionHeading";
import { PillLink } from "../ui";
import PortalIcon from "../../ui/PortalIcon";

// Textes : cahier de contenu (SaoCheck et WenakLabs, organisation éditoriale).
export default function WenaklabsSection() {
  const tr = useTr();

  const facts = [
    {
      icon: "hub",
      title: tr("portal.home.org.fact1Title", "Une initiative de WenakLabs"),
      text: tr(
        "portal.home.org.fact1Text",
        "Hub d'innovation numérique engagé dans le développement des usages et solutions numériques au Tchad.",
      ),
    },
    {
      icon: "edit_note",
      title: tr("portal.home.org.fact2Title", "Un cadre éditorial propre"),
      text: tr(
        "portal.home.org.fact2Text",
        "SaoCheck dispose d'un processus éditorial dédié à la production et à la validation de ses contenus.",
      ),
    },
    {
      icon: "balance",
      title: tr("portal.home.org.fact3Title", "Des verdicts fondés sur les preuves"),
      text: tr(
        "portal.home.org.fact3Text",
        "Les conclusions reposent sur les éléments de preuve recueillis et analysés par l'équipe éditoriale.",
      ),
    },
  ];

  // Parcours de chaque vérification, de l'organisation à la publication.
  const flow = [
    "WenakLabs",
    "SaoCheck",
    tr("portal.home.org.factChecker", "Fact-checker"),
    tr("portal.home.org.editor", "Éditeur"),
    tr("portal.home.org.chief", "Rédacteur en chef"),
    tr("portal.home.org.publication", "Publication"),
  ];

  return (
    <section className="relative overflow-hidden bg-white px-5 py-16 sm:py-24 lg:px-[2.375rem]">
      <span aria-hidden="true" className="absolute -left-24 bottom-10 h-72 w-72 rounded-full border-[1.75rem] border-brand-red/5" />

      <div className="relative mx-auto max-w-[100rem]">
        <SectionHeading
          eyebrow={tr("portal.home.org.eyebrow", "Notre organisation")}
          title={tr("portal.home.org.title", "SaoCheck et WenakLabs")}
          subtitle={tr(
            "portal.home.org.subtitle",
            "SaoCheck est une initiative de WenakLabs. Cette relation est assumée publiquement, avec un cadre éditorial propre à la vérification des faits.",
          )}
        />

        <div className="mt-14 grid gap-6 lg:grid-cols-2 lg:gap-8">
          {/* Visuel : deux cercles imbriqués */}
          <Reveal className="relative flex min-h-[26rem] items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br from-gray-900 via-red-900 to-brand-red p-8 shadow-xl">
            <span aria-hidden="true" className="pt-float absolute -left-12 top-10 h-48 w-48 rounded-full bg-white/10 blur-2xl" />
            <span aria-hidden="true" className="pt-float-slow absolute -bottom-10 right-6 h-44 w-44 rounded-full bg-black/20 blur-2xl" />

            <WenaklabsOrbit size="lg" initiativeLabel={tr("portal.home.org.initiative", "Initiative")} />
          </Reveal>

          {/* Points clés */}
          <div className="flex flex-col justify-center">
            <ul className="space-y-4">
              {facts.map((fact, index) => (
                <Reveal as="li" key={fact.icon} delay={index * 100}>
                  <div className="group relative overflow-hidden rounded-lg bg-gray-50 p-5 ring-1 ring-gray-200 transition duration-300 hover:-translate-y-1 hover:shadow-xl">
                    {/* Remplissage rouge qui avance de gauche à droite */}
                    <span
                      aria-hidden="true"
                      className="absolute inset-0 origin-left scale-x-0 bg-gradient-to-r from-brand-red to-red-900 transition-transform duration-500 ease-out group-hover:scale-x-100"
                    />
                    <div className="relative flex items-start gap-4">
                      <span
                        aria-hidden="true"
                        className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white text-brand-red shadow-sm transition duration-500 group-hover:rotate-6"
                      >
                        <PortalIcon name={fact.icon} className="text-[1.625rem]" />
                      </span>
                      <div>
                        <h3 className="font-display text-base font-bold leading-6 text-gray-900 transition-colors duration-500 group-hover:text-white">
                          {fact.title}
                        </h3>
                        <p className="mt-1 text-sm leading-6 text-gray-600 transition-colors duration-500 group-hover:text-white/90">
                          {fact.text}
                        </p>
                      </div>
                    </div>
                  </div>
                </Reveal>
              ))}
            </ul>
            <p className="mt-8">
              <PillLink to={ROUTES.saocheckWenaklabs}>{tr("portal.home.org.cta", "En savoir plus")}</PillLink>
            </p>
          </div>
        </div>

        {/* Organisation éditoriale : parcours de chaque vérification */}
        <Reveal className="mt-8 rounded-xl bg-gray-50 p-6 ring-1 ring-gray-200 sm:p-10">
          <div className="text-center">
            <h3 className="font-display text-2xl font-extrabold tracking-tight text-gray-900">
              {tr("portal.home.org.flowTitle", "Organisation éditoriale")}
            </h3>
            <p className="mx-auto mt-2 max-w-xl text-sm leading-6 text-gray-600">
              {tr("portal.home.org.flowText", "Chaque vérification passe par plusieurs niveaux de responsabilité avant sa publication.")}
            </p>
          </div>

          <ol className="relative mt-10 grid gap-6 sm:grid-cols-3 lg:grid-cols-6 lg:gap-2">
            <span
              aria-hidden="true"
              className="absolute left-[8%] right-[8%] top-7 hidden h-0.5 bg-gradient-to-r from-gray-200 via-brand-red/40 to-gray-200 lg:block"
            />
            {flow.map((step, index) => (
              <Reveal as="li" key={step} delay={index * 90} className="group relative flex flex-col items-center text-center">
                <span className="relative flex h-14 w-14 items-center justify-center rounded-full bg-white font-display text-lg font-extrabold text-gray-400 shadow-md ring-2 ring-gray-200 transition duration-300 group-hover:-translate-y-1.5 group-hover:scale-110 group-hover:bg-brand-red group-hover:text-white group-hover:shadow-xl group-hover:ring-brand-red">
                  {index + 1}
                </span>
                <span className="mt-3 text-sm font-semibold text-gray-900 transition-colors duration-300 group-hover:text-brand-red">
                  {step}
                </span>
              </Reveal>
            ))}
          </ol>
        </Reveal>
      </div>
    </section>
  );
}

import { Link } from "react-router-dom";
import AboutShell, { SectionTitle } from "../../components/public/about/AboutShell";
import FillCard from "../../components/public/about/FillCard";
import { ROUTES } from "../../constants/editorial";

// Texte : cahier de contenu, page « Financement et transparence ».
// ATTENTION : la liste des partenaires doit être vérifiée sur les contrats et communications
// officielles avant publication (cahier, sections 26.2 et 55).
const FUNDING_PARTNERS = [
  "Organisation internationale de la Francophonie (OIF)",
  "Délégation de l'Union européenne au Tchad",
  "ACRA",
  "FHI 360, dans le cadre du projet soutenu par USAID",
];

const noRights = [
  "de choisir le verdict d'une vérification",
  "de modifier les éléments de preuve présentés",
  "de demander la suppression d'une vérification pour des raisons liées à son verdict",
  "d'imposer une conclusion éditoriale",
  "d'intervenir dans le processus de décision éditoriale",
];

const disclosures = [
  "le nom du partenaire ou bailleur",
  "le nom du projet ou programme",
  "la période de mise en œuvre",
  "l'objet général du financement",
  "lorsque cela est pertinent, les activités concernées",
];

const chain = ["Fact-checker", "Éditeur", "Rédacteur en chef", "Publication"];

function Arrow() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}

export default function FinancementPage() {
  return (
    <AboutShell
      title="Financement et transparence"
      subtitle="Notre soutien, nos partenaires et les garanties mises en place pour préserver notre indépendance éditoriale."
    >
      {/* Engagement */}
      <section>
        <SectionTitle title="Notre engagement en matière de transparence" />
        <p className="mt-5 max-w-3xl text-base leading-8 text-gray-700">
          SaoCheck considère que la transparence financière et organisationnelle
          est essentielle à la confiance du public. Cette page présente nos
          principales sources de soutien et explique les garanties mises en place
          pour préserver notre indépendance éditoriale.
        </p>
        <div className="mt-8 grid gap-5 md:grid-cols-3">
          <FillCard
            icon="visibility"
            badge="01"
            title="Transparence"
            text="La transparence financière et organisationnelle est essentielle à la confiance du public."
          />
          <FillCard
            icon="hub"
            badge="02"
            title="Une initiative de WenakLabs"
            text="Le fonctionnement de SaoCheck est soutenu dans le cadre des activités et partenariats portés par WenakLabs."
          />
          <FillCard
            icon="shield"
            badge="03"
            title="Indépendance garantie"
            text="Des garanties précises préservent l'indépendance éditoriale de nos vérifications."
          />
        </div>
      </section>

      {/* SaoCheck et WenakLabs */}
      <section className="grid items-center gap-8 rounded-3xl bg-gray-50 p-8 ring-1 ring-gray-200 lg:grid-cols-[1.4fr_1fr] lg:p-10">
        <div>
          <SectionTitle title="SaoCheck et WenakLabs" />
          <p className="mt-5 text-base leading-8 text-gray-700">
            SaoCheck n'est pas une organisation juridiquement distincte de
            WenakLabs. Il s'agit d'une initiative portée par WenakLabs, qui
            assure son environnement institutionnel et opérationnel.
          </p>
          <p className="mt-4 text-base leading-8 text-gray-700">
            Le fonctionnement éditorial de SaoCheck repose néanmoins sur des
            principes spécifiques au fact-checking et sur un processus de
            vérification visant à garantir que les conclusions publiées reposent
            sur les éléments de preuve disponibles.
          </p>
        </div>
        <div className="lg:text-right">
          <Link
            to={ROUTES.saocheckWenaklabs}
            className="group inline-flex items-center gap-3 rounded-full bg-gray-900 py-1.5 pl-7 pr-1.5 text-sm font-semibold text-white shadow-lg transition duration-300 hover:-translate-y-0.5"
          >
            SaoCheck et WenakLabs
            <span aria-hidden="true" className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-red transition-transform duration-300 group-hover:translate-x-1">
              <Arrow />
            </span>
          </Link>
        </div>
      </section>

      {/* Partenariats et soutiens */}
      <section>
        <SectionTitle
          title="Nos partenariats et soutiens"
          subtitle="Au cours de ses activités, SaoCheck a bénéficié, à travers WenakLabs et dans le cadre de différents projets, de collaborations ou de soutiens de partenaires institutionnels et techniques."
        />
        <ul className="mt-8 grid gap-4 sm:grid-cols-2">
          {FUNDING_PARTNERS.map((partner, index) => (
            <li key={partner}>
              <div className="group relative flex items-center gap-4 overflow-hidden rounded-2xl bg-gray-50 p-5 ring-1 ring-gray-200 transition duration-300 hover:-translate-y-1 hover:shadow-lg">
                <span aria-hidden="true" className="absolute inset-0 origin-left scale-x-0 bg-gradient-to-r from-brand-red to-red-900 transition-transform duration-500 ease-out group-hover:scale-x-100" />
                <span className="relative font-display text-2xl font-extrabold text-gray-300 transition-colors duration-500 group-hover:text-white/60">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span className="relative text-sm font-semibold leading-6 text-gray-900 transition-colors duration-500 group-hover:text-white">
                  {partner}
                </span>
              </div>
            </li>
          ))}
        </ul>
        <p className="mt-4 text-sm leading-6 text-gray-600">
          Ainsi que d'autres partenaires intervenant ponctuellement dans le cadre
          d'activités de sensibilisation, de formation, de lutte contre la
          désinformation et d'accès à une information de qualité.
        </p>

        {/* Projet de jumelages */}
        <div className="relative mt-8 overflow-hidden rounded-3xl bg-gradient-to-br from-gray-900 via-red-900 to-brand-red p-8 text-white shadow-xl sm:p-10">
          <span aria-hidden="true" className="absolute -right-16 -top-16 h-56 w-56 rounded-full border-[24px] border-white/10" />
          <div className="relative max-w-3xl">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-white/70">Projet</p>
            <h3 className="mt-2 font-display text-2xl font-extrabold leading-8">
              Projet de jumelages francophones
            </h3>
            <p className="mt-4 text-sm leading-7 text-white/90">
              SaoCheck a notamment participé au Projet de jumelages entre
              initiatives francophones de lutte contre les désordres de
              l'information, soutenu par l'Organisation internationale de la
              Francophonie.
            </p>
            <p className="mt-3 text-sm leading-7 text-white/90">
              Ce type de programme vise notamment à renforcer les capacités des
              initiatives francophones travaillant sur la vérification des faits,
              l'éducation aux médias et à l'information, l'OSINT et la lutte
              contre les désordres informationnels.
            </p>
          </div>
        </div>
      </section>

      {/* Indépendance */}
      <section>
        <SectionTitle title="Les partenaires ne déterminent pas nos verdicts" />
        <p className="mt-5 rounded-2xl bg-brand-light px-6 py-5 text-lg font-semibold leading-8 text-gray-900 ring-1 ring-brand-red/15">
          Aucun partenaire financier ou institutionnel ne peut imposer à SaoCheck
          la conclusion d'une vérification.
        </p>
        <p className="mt-6 text-sm font-semibold text-gray-700">
          Les partenaires peuvent soutenir une activité, un programme ou un
          projet, mais ce soutien ne leur donne pas le droit :
        </p>
        <ul className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {noRights.map((item) => (
            <li key={item}>
              <div className="group relative flex h-full items-start gap-3 overflow-hidden rounded-2xl bg-gray-50 p-5 ring-1 ring-gray-200 transition duration-300 hover:-translate-y-1 hover:shadow-lg">
                <span aria-hidden="true" className="absolute inset-0 translate-y-full bg-gradient-to-br from-brand-red to-red-900 transition-transform duration-500 ease-out group-hover:translate-y-0" />
                <span aria-hidden="true" className="relative mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white text-brand-red shadow-sm">
                  <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M6 6l12 12M18 6 6 18" />
                  </svg>
                </span>
                <span className="relative text-sm leading-6 text-gray-800 transition-colors duration-500 group-hover:text-white">
                  {item}
                </span>
              </div>
            </li>
          ))}
        </ul>
        <p className="mt-6 max-w-3xl text-base leading-8 text-gray-700">
          Les conclusions de nos fact-checks sont déterminées à partir des
          éléments de preuve analysés par l'équipe éditoriale. Cette séparation
          entre soutien financier et décision éditoriale est fondamentale pour
          préserver la crédibilité du travail de fact-checking.
        </p>
      </section>

      {/* Transparence sur les financements */}
      <section>
        <SectionTitle
          title="Transparence sur nos financements"
          subtitle="Pour chaque projet ou activité bénéficiant d'un financement spécifique, SaoCheck s'efforce d'indiquer :"
        />
        <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {disclosures.map((item, index) => (
            <li key={item}>
              <FillCard icon="task_alt" badge={String(index + 1).padStart(2, "0")} title={item.charAt(0).toUpperCase() + item.slice(1)} />
            </li>
          ))}
        </ul>
        <p className="mt-6 text-sm leading-6 text-gray-600">
          Nous veillerons à actualiser régulièrement cette page afin que les
          informations présentées correspondent à notre situation réelle.
        </p>
      </section>

      {/* Structure organisationnelle */}
      <section>
        <SectionTitle
          title="Notre structure organisationnelle"
          subtitle="Le fonctionnement de SaoCheck s'inscrit dans l'organisation de WenakLabs. Sur le plan éditorial, le processus de publication repose sur plusieurs niveaux de responsabilité."
        />
        <ol className="mt-8 flex flex-col items-stretch gap-3 md:flex-row md:items-center">
          {chain.map((step, index) => (
            <li key={step} className="flex flex-1 items-center gap-3">
              <span className="group flex-1 rounded-2xl bg-gray-50 px-5 py-4 text-center font-display text-base font-bold text-gray-900 ring-1 ring-gray-200 transition duration-300 hover:-translate-y-1 hover:bg-brand-red hover:text-white hover:shadow-lg">
                {step}
              </span>
              {index < chain.length - 1 && (
                <span aria-hidden="true" className="hidden text-gray-400 md:block">
                  <Arrow />
                </span>
              )}
            </li>
          ))}
        </ol>
        <p className="mt-6 max-w-3xl text-base leading-8 text-gray-700">
          Chaque niveau contribue à garantir la qualité, la cohérence et la
          rigueur des contenus avant leur mise en ligne. Les personnes occupant
          des responsabilités éditoriales importantes sont présentées dans la
          page{" "}
          <Link to={ROUTES.equipe} className="font-semibold text-brand-red hover:underline">
            Équipe éditoriale
          </Link>
          .
        </p>
      </section>

      {/* Contact */}
      <section>
        <SectionTitle
          title="Nous contacter"
          subtitle="Une question sur une vérification, une source, une erreur, notre méthodologie, notre financement ou notre fonctionnement éditorial ?"
        />
        <div className="mt-8 grid gap-5 md:grid-cols-2">
          <FillCard icon="mail" title="Page Contact" text="Écrivez à l'équipe SaoCheck." to={ROUTES.contact} direction="left" />
          <FillCard icon="flag" title="Signaler une erreur" text="Un contenu publié contient une erreur ? Indiquez-la nous." to={ROUTES.signalerErreur} direction="left" />
        </div>
      </section>
    </AboutShell>
  );
}

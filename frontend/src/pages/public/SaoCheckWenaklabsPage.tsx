import { Link } from "react-router-dom";
import AboutShell, { SectionTitle } from "../../components/public/about/AboutShell";
import FillCard from "../../components/public/about/FillCard";
import { LOGO_URL } from "../../constants/brand";
import { ROUTES } from "../../constants/editorial";

// Textes : cahier de contenu, « SaoCheck et WenakLabs » et page « Organisation éditoriale ».
// TODO : ajouter une présentation de WenakLabs (statut, mission, rôle) une fois le texte fourni.

// Les descriptions de chaque niveau sont rédigées à partir des pages Équipe et Méthodologie.
const flow = [
  { name: "WenakLabs", text: "Porte l'initiative et son environnement institutionnel." },
  { name: "SaoCheck", text: "Dispose d'un cadre éditorial propre." },
  { name: "Fact-checker", text: "Recherche les preuves et vérifie l'affirmation." },
  { name: "Éditeur", text: "Relit et valide la vérification." },
  { name: "Rédacteur en chef", text: "Garantit la rigueur et l'indépendance éditoriale." },
  { name: "Publication", text: "Mise en ligne de la vérification, avec ses sources." },
];

export default function SaoCheckWenaklabsPage() {
  return (
    <AboutShell
      title="SaoCheck, une initiative de WenakLabs"
      subtitle="Une relation assumée publiquement, avec un processus éditorial dédié à la vérification des faits."
    >
      {/* Présentation */}
      <section className="grid items-center gap-10 lg:grid-cols-2 lg:gap-14">
        <div className="relative flex min-h-[24rem] items-center justify-center overflow-hidden rounded-[2rem] bg-gradient-to-br from-gray-900 via-red-900 to-brand-red p-8 shadow-xl">
          <span aria-hidden="true" className="absolute -left-12 top-10 h-48 w-48 rounded-full bg-white/10 blur-2xl" />
          <span aria-hidden="true" className="absolute -bottom-10 right-6 h-44 w-44 rounded-full bg-black/20 blur-2xl" />

          <div className="relative flex h-72 w-72 items-center justify-center rounded-full border border-white/30 bg-white/10 backdrop-blur-sm sm:h-80 sm:w-80">
            <span aria-hidden="true" className="absolute inset-3 rounded-full border border-dashed border-white/25 motion-safe:animate-spin [animation-duration:30s]">
              <span className="absolute -top-1.5 left-1/2 h-3 w-3 -translate-x-1/2 rounded-full bg-white shadow-lg" />
            </span>
            <span className="absolute top-7 rounded-full bg-white/15 px-4 py-1 text-xs font-semibold tracking-wide text-white">
              WenakLabs
            </span>
            <div className="relative flex h-36 w-36 flex-col items-center justify-center rounded-full bg-white shadow-2xl ring-8 ring-white/20 transition-transform duration-500 hover:scale-105 sm:h-40 sm:w-40">
              <img src={LOGO_URL} alt="SaoCheck" className="h-8 w-auto max-w-[7rem] object-contain" />
              <span className="mt-2 text-[11px] font-semibold text-gray-500">Initiative</span>
            </div>
          </div>
        </div>

        <div>
          <SectionTitle title="Une initiative portée par WenakLabs" />
          <p className="mt-5 text-base leading-8 text-gray-700">
            SaoCheck est une initiative de WenakLabs, un hub d'innovation
            numérique engagé dans le développement des usages et solutions
            numériques au Tchad.
          </p>
          <p className="mt-4 text-base leading-8 text-gray-700">
            Dans le cadre de ses activités, WenakLabs porte SaoCheck, une
            initiative consacrée à la vérification des faits, à la lutte contre
            la désinformation et à l'éducation aux médias et à l'information.
          </p>
          <p className="mt-4 text-base leading-8 text-gray-700">
            Cette relation organisationnelle est publiquement assumée : SaoCheck
            bénéficie de l'environnement institutionnel et opérationnel de
            WenakLabs, tout en disposant d'un cadre éditorial propre pour ses
            activités de vérification des faits.
          </p>
        </div>
      </section>

      {/* Contrôle éditorial */}
      <section>
        <SectionTitle title="Contrôle éditorial" />
        <div className="mt-6 grid gap-5 md:grid-cols-2">
          <FillCard
            icon="edit_note"
            badge="01"
            title="Un processus éditorial dédié"
            text="SaoCheck dispose d'un processus éditorial dédié à la production et à la validation de ses contenus de fact-checking."
          />
          <FillCard
            icon="balance"
            badge="02"
            title="Des verdicts fondés sur les preuves"
            text="Les décisions relatives aux conclusions et aux verdicts des vérifications sont fondées sur les éléments de preuve recueillis et analysés dans le cadre de ce processus éditorial."
          />
        </div>
      </section>

      {/* Organisation éditoriale */}
      <section>
        <SectionTitle
          title="Organisation éditoriale"
          subtitle="Chaque vérification passe par plusieurs niveaux de responsabilité avant sa publication."
        />
        <ol className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {flow.map((step, index) => (
            <li key={step.name}>
              <div className="group relative h-full overflow-hidden rounded-2xl bg-gray-50 p-5 ring-1 ring-gray-200 transition duration-300 hover:-translate-y-1.5 hover:shadow-xl">
                <span aria-hidden="true" className="absolute inset-0 origin-left scale-x-0 bg-gradient-to-r from-brand-red to-red-900 transition-transform duration-500 ease-out group-hover:scale-x-100" />
                <div className="relative flex items-start gap-4">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-white font-display text-lg font-extrabold text-brand-red shadow-md ring-2 ring-gray-200 transition duration-300 group-hover:scale-110 group-hover:ring-white">
                    {index + 1}
                  </span>
                  <div>
                    <h3 className="font-display text-base font-bold leading-6 text-gray-900 transition-colors duration-500 group-hover:text-white">
                      {step.name}
                    </h3>
                    <p className="mt-1 text-sm leading-6 text-gray-600 transition-colors duration-500 group-hover:text-white/90">
                      {step.text}
                    </p>
                  </div>
                </div>
              </div>
            </li>
          ))}
        </ol>

        <p className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm font-semibold">
          <Link to={ROUTES.principes} className="text-brand-red hover:underline">Nos principes</Link>
          <Link to={ROUTES.financement} className="text-brand-red hover:underline">Financement et transparence</Link>
          <Link to={ROUTES.equipe} className="text-brand-red hover:underline">Équipe éditoriale</Link>
        </p>
      </section>
    </AboutShell>
  );
}

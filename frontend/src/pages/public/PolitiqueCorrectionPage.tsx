import { Link } from "react-router-dom";
import BlockBody, { cleanItem } from "../../components/public/section/BlockBody";
import EngagementBanner from "../../components/public/section/EngagementBanner";
import { Reveal } from "../../components/public/motion";
import { SectionTitle } from "../../components/public/section/SectionShell";
import WorkShell from "../../components/public/section/WorkShell";
import { ROUTES } from "../../constants/editorial";
import { politiqueCorrectionContent } from "../../content/public/politiqueCorrection";
import { useLocalized } from "../../i18n/localized";

export default function PolitiqueCorrectionPage() {
  const c = useLocalized(politiqueCorrectionContent);
  // Ordre des blocs : engagement, éléments corrigeables, correction ou mise à jour,
  // signalement, traitement, erreur confirmée, historique, désaccords, engagement final.
  const [engagement, scope, difference, report, handling, confirmed, history, complaints, final] = c.blocks;
  const process = [report, handling, confirmed];

  return (
    <WorkShell title={c.title} subtitle={c.subtitle}>
      {/* Engagement */}
      <EngagementBanner block={engagement} />

      {/* Ce que nous pouvons corriger */}
      <section>
        <SectionTitle title={scope.title} />
        {scope.list?.intro && <p className="mt-4 text-sm text-gray-600">{scope.list.intro}</p>}
        <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {scope.list?.items.map((item, index) => (
            <li
              key={item}
              className="group relative flex items-center gap-3 overflow-hidden rounded-2xl bg-gray-50 p-4 ring-1 ring-gray-200 transition duration-300 hover:-translate-y-1 hover:shadow-lg"
            >
              <span
                aria-hidden="true"
                className="absolute inset-0 origin-left scale-x-0 bg-gradient-to-r from-brand-red to-red-900 transition-transform duration-500 ease-out group-hover:scale-x-100"
              />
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
          <p key={text} className="mt-5 max-w-3xl text-[0.9375rem] leading-7 text-gray-700">
            {text}
          </p>
        ))}
      </section>

      {/* Correction ou mise à jour */}
      <section>
        <SectionTitle title={difference.title} />
        <div className="mt-8 grid gap-5 md:grid-cols-2">
          {difference.subs?.map((sub, index) => (
            <Reveal key={sub.title} delay={index * 120}>
              <article className="group overflow-hidden rounded-3xl bg-gray-50 ring-1 ring-gray-200 transition duration-300 hover:-translate-y-1.5 hover:shadow-2xl">
                <header
                  className={`px-7 py-5 ${index === 0 ? "bg-gradient-to-r from-brand-red to-red-900" : "bg-gradient-to-r from-gray-800 to-gray-900"}`}
                >
                  <span className="font-display text-xl font-extrabold tracking-wide text-white">{sub.title}</span>
                </header>
                <div className="p-7">
                  <BlockBody block={sub} />
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </section>

      {/* De la déclaration à la correction */}
      <section>
        <SectionTitle title={c.processTitle} />
        <ol className="mt-8 grid gap-5 lg:grid-cols-3">
          {process.map((block, index) => (
            <Reveal as="li" key={block.title} delay={index * 120}>
              <article className="group relative h-full overflow-hidden rounded-2xl bg-gray-50 p-7 ring-1 ring-gray-200 transition duration-300 hover:-translate-y-1.5 hover:bg-white hover:shadow-2xl">
                <span
                  aria-hidden="true"
                  className="absolute inset-x-0 top-0 h-1 origin-left scale-x-0 bg-brand-red transition-transform duration-500 ease-out group-hover:scale-x-100"
                />
                <span className="font-display text-5xl font-extrabold leading-none text-gray-300 transition-colors duration-300 group-hover:text-brand-red">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <h3 className="mt-3 font-display text-lg font-bold leading-6 text-gray-900">{block.title}</h3>
                <div className="mt-4">
                  <BlockBody block={block} />
                </div>
              </article>
            </Reveal>
          ))}
        </ol>
      </section>

      {/* Historique et désaccords */}
      <section className="grid gap-5 md:grid-cols-2">
        {[history, complaints].map((block, index) => (
          <Reveal key={block.title} delay={index * 120}>
            <article className="group rounded-3xl bg-gray-50 p-7 ring-1 ring-gray-200 transition duration-300 hover:-translate-y-1.5 hover:bg-white hover:shadow-2xl">
              <h3 className="font-display text-xl font-bold leading-7 text-gray-900">{block.title}</h3>
              <div className="mt-4">
                <BlockBody block={block} />
              </div>
            </article>
          </Reveal>
        ))}
      </section>

      {/* Engagement final */}
      <Reveal
        as="section"
        className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-gray-900 to-red-900 p-8 text-white shadow-xl sm:p-10"
      >
        <span aria-hidden="true" className="absolute -bottom-16 -right-10 h-52 w-52 rounded-full border-[1.375rem] border-white/10" />
        <div className="relative flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="max-w-2xl">
            <h2 className="font-display text-2xl font-extrabold">{final.title}</h2>
            {final.paras?.map((text) => (
              <p key={text} className="mt-3 text-base leading-8 text-white/90">
                {text}
              </p>
            ))}
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              to={ROUTES.signalerErreur}
              className="rounded-full bg-white px-6 py-2.5 text-sm font-semibold text-brand-red shadow-lg transition duration-300 hover:-translate-y-0.5"
            >
              {c.reportError}
            </Link>
            <Link
              to={ROUTES.corrections}
              className="rounded-full border border-white/60 px-6 py-2.5 text-sm font-semibold text-white transition duration-300 hover:-translate-y-0.5 hover:bg-white hover:text-brand-red"
            >
              {c.publishedCorrections}
            </Link>
          </div>
        </div>
      </Reveal>
    </WorkShell>
  );
}

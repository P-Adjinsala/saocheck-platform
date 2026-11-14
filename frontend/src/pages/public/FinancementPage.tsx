import { Link } from "react-router-dom";
import AboutShell, { SectionTitle } from "../../components/public/about/AboutShell";
import FillCard from "../../components/public/about/FillCard";
import { Reveal } from "../../components/public/motion";
import { ArrowRightIcon, PillLink } from "../../components/public/ui";
import { ROUTES } from "../../constants/editorial";
import { financementContent } from "../../content/public/financement";
import { useLocalized } from "../../i18n/localized";

const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

export default function FinancementPage() {
  const c = useLocalized(financementContent);

  return (
    <AboutShell title={c.title} subtitle={c.subtitle}>
      {/* Engagement */}
      <section>
        <SectionTitle title={c.commitmentTitle} />
        <p className="mt-5 max-w-3xl text-base leading-8 text-gray-700">{c.commitmentText}</p>
        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {c.commitments.map((item, index) => (
            <Reveal key={item.icon} delay={index * 100}>
              <FillCard icon={item.icon} badge={String(index + 1).padStart(2, "0")} title={item.title} text={item.text} />
            </Reveal>
          ))}
        </div>
      </section>

      {/* SaoCheck et WenakLabs */}
      <section className="grid items-center gap-8 rounded-3xl bg-gray-50 p-8 ring-1 ring-gray-200 lg:grid-cols-[1.4fr_1fr] lg:p-10">
        <div>
          <SectionTitle title={c.wenaklabsTitle} />
          {c.wenaklabsParas.map((text, index) => (
            <p key={text} className={`${index === 0 ? "mt-5" : "mt-4"} text-base leading-8 text-gray-700`}>
              {text}
            </p>
          ))}
        </div>
        <div className="lg:text-right">
          <PillLink to={ROUTES.saocheckWenaklabs}>{c.wenaklabsCta}</PillLink>
        </div>
      </section>

      {/* Partenariats et soutiens */}
      <section>
        <SectionTitle title={c.partnersTitle} subtitle={c.partnersSubtitle} />
        <ul className="mt-8 grid gap-4 sm:grid-cols-2">
          {c.partners.map((partner, index) => (
            <Reveal as="li" key={partner} delay={(index % 2) * 100}>
              <div className="group relative flex items-center gap-4 overflow-hidden rounded-2xl bg-gray-50 p-5 ring-1 ring-gray-200 transition duration-300 hover:-translate-y-1 hover:shadow-lg">
                <span
                  aria-hidden="true"
                  className="absolute inset-0 origin-left scale-x-0 bg-gradient-to-r from-brand-red to-red-900 transition-transform duration-500 ease-out group-hover:scale-x-100"
                />
                <span className="relative font-display text-2xl font-extrabold text-gray-300 transition-colors duration-500 group-hover:text-white/60">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span className="relative text-sm font-semibold leading-6 text-gray-900 transition-colors duration-500 group-hover:text-white">
                  {partner}
                </span>
              </div>
            </Reveal>
          ))}
        </ul>
        <p className="mt-4 text-sm leading-6 text-gray-600">{c.partnersNote}</p>

        {/* Projet de jumelages */}
        <Reveal className="relative mt-8 overflow-hidden rounded-3xl bg-gradient-to-br from-gray-900 via-red-900 to-brand-red p-8 text-white shadow-xl sm:p-10">
          <span aria-hidden="true" className="pt-float absolute -right-16 -top-16 h-56 w-56 rounded-full border-[1.5rem] border-white/10" />
          <div className="relative max-w-3xl">
            <p className="text-[0.6875rem] font-semibold uppercase tracking-[0.18em] text-white/70">{c.projectEyebrow}</p>
            <h3 className="mt-2 font-display text-2xl font-extrabold leading-8">{c.projectTitle}</h3>
            {c.projectParas.map((text, index) => (
              <p key={text} className={`${index === 0 ? "mt-4" : "mt-3"} text-sm leading-7 text-white/90`}>
                {text}
              </p>
            ))}
          </div>
        </Reveal>
      </section>

      {/* Indépendance */}
      <section>
        <SectionTitle title={c.independenceTitle} />
        <p className="mt-5 rounded-2xl bg-brand-light px-6 py-5 text-lg font-semibold leading-8 text-gray-900 ring-1 ring-brand-red/15">
          {c.independenceHighlight}
        </p>
        <p className="mt-6 text-sm font-semibold text-gray-700">{c.noRightsIntro}</p>
        <ul className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {c.noRights.map((item, index) => (
            <Reveal as="li" key={item} delay={(index % 3) * 90}>
              <div className="group relative flex h-full items-start gap-3 overflow-hidden rounded-2xl bg-gray-50 p-5 ring-1 ring-gray-200 transition duration-300 hover:-translate-y-1 hover:shadow-lg">
                <span
                  aria-hidden="true"
                  className="absolute inset-0 translate-y-full bg-gradient-to-br from-brand-red to-red-900 transition-transform duration-500 ease-out group-hover:translate-y-0"
                />
                <span
                  aria-hidden="true"
                  className="relative mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white text-brand-red shadow-sm"
                >
                  <i className="fa-solid fa-xmark text-xs" />
                </span>
                <span className="relative text-sm leading-6 text-gray-800 transition-colors duration-500 group-hover:text-white">
                  {item}
                </span>
              </div>
            </Reveal>
          ))}
        </ul>
        <p className="mt-6 max-w-3xl text-base leading-8 text-gray-700">{c.independenceText}</p>
      </section>

      {/* Transparence sur les financements */}
      <section>
        <SectionTitle title={c.disclosureTitle} subtitle={c.disclosureSubtitle} />
        <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {c.disclosures.map((item, index) => (
            <Reveal as="li" key={item} delay={index * 80}>
              <FillCard icon="task_alt" badge={String(index + 1).padStart(2, "0")} title={capitalize(item)} />
            </Reveal>
          ))}
        </ul>
        <p className="mt-6 text-sm leading-6 text-gray-600">{c.disclosureNote}</p>
      </section>

      {/* Structure organisationnelle */}
      <section>
        <SectionTitle title={c.structureTitle} subtitle={c.structureSubtitle} />
        <ol className="mt-8 flex flex-col items-stretch gap-3 md:flex-row md:items-center">
          {c.chain.map((step, index) => (
            <Reveal as="li" key={step} delay={index * 120} className="flex flex-1 items-center gap-3">
              <span className="group flex-1 rounded-2xl bg-gray-50 px-5 py-4 text-center font-display text-base font-bold text-gray-900 ring-1 ring-gray-200 transition duration-300 hover:-translate-y-1 hover:bg-brand-red hover:text-white hover:shadow-lg">
                {step}
              </span>
              {index < c.chain.length - 1 && (
                <span aria-hidden="true" className="hidden text-gray-400 md:block">
                  <ArrowRightIcon />
                </span>
              )}
            </Reveal>
          ))}
        </ol>
        <p className="mt-6 max-w-3xl text-base leading-8 text-gray-700">
          {c.structureTextBefore}
          <Link to={ROUTES.equipe} className="font-semibold text-brand-red hover:underline">
            {c.structureLink}
          </Link>
          {c.structureTextAfter}
        </p>
      </section>

      {/* Contact */}
      <section>
        <SectionTitle title={c.contactTitle} subtitle={c.contactSubtitle} />
        <Reveal className="mt-8 grid gap-5 md:grid-cols-2">
          <FillCard icon="mail" title={c.contactCard.title} text={c.contactCard.text} to={ROUTES.contact} direction="left" />
          <FillCard icon="flag" title={c.errorCard.title} text={c.errorCard.text} to={ROUTES.signalerErreur} direction="left" />
        </Reveal>
      </section>
    </AboutShell>
  );
}

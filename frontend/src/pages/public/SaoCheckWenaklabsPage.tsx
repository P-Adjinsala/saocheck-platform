import { Link } from "react-router-dom";
import AboutShell, { SectionTitle } from "../../components/public/about/AboutShell";
import FillCard from "../../components/public/about/FillCard";
import WenaklabsOrbit from "../../components/public/about/WenaklabsOrbit";
import { Reveal } from "../../components/public/motion";
import { wenaklabsContent } from "../../content/public/wenaklabs";
import { useLocalized } from "../../i18n/localized";

export default function SaoCheckWenaklabsPage() {
  const c = useLocalized(wenaklabsContent);

  return (
    <AboutShell title={c.title} subtitle={c.subtitle}>
      {/* Présentation */}
      <section className="grid items-center gap-10 lg:grid-cols-2 lg:gap-14">
        <div className="pt-rise relative flex min-h-[24rem] items-center justify-center overflow-hidden rounded-[2rem] bg-gradient-to-br from-gray-900 via-red-900 to-brand-red p-8 shadow-xl">
          <span aria-hidden="true" className="pt-float absolute -left-12 top-10 h-48 w-48 rounded-full bg-white/10 blur-2xl" />
          <span aria-hidden="true" className="pt-float-slow absolute -bottom-10 right-6 h-44 w-44 rounded-full bg-black/20 blur-2xl" />

          <WenaklabsOrbit />
        </div>

        <div>
          <SectionTitle title={c.introTitle} />
          {c.introParas.map((text, index) => (
            <p key={text} className={`${index === 0 ? "mt-5" : "mt-4"} text-base leading-8 text-gray-700`}>
              {text}
            </p>
          ))}
        </div>
      </section>

      {/* Contrôle éditorial */}
      <section>
        <SectionTitle title={c.controlTitle} />
        <Reveal className="mt-6 grid gap-5 md:grid-cols-2">
          {c.control.map((card, index) => (
            <FillCard key={card.icon} icon={card.icon} badge={String(index + 1).padStart(2, "0")} title={card.title} text={card.text} />
          ))}
        </Reveal>
      </section>

      {/* Organisation éditoriale */}
      <section>
        <SectionTitle title={c.organisationTitle} subtitle={c.organisationSubtitle} />
        <ol className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {c.flow.map((step, index) => (
            <Reveal as="li" key={step.name} delay={(index % 3) * 100}>
              <div className="group relative h-full overflow-hidden rounded-2xl bg-gray-50 p-5 ring-1 ring-gray-200 transition duration-300 hover:-translate-y-1.5 hover:shadow-xl">
                <span
                  aria-hidden="true"
                  className="absolute inset-0 origin-left scale-x-0 bg-gradient-to-r from-brand-red to-red-900 transition-transform duration-500 ease-out group-hover:scale-x-100"
                />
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
            </Reveal>
          ))}
        </ol>

        <p className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm font-semibold">
          {c.links.map((link) => (
            <Link key={link.to} to={link.to} className="text-brand-red hover:underline">
              {link.label}
            </Link>
          ))}
        </p>
      </section>
    </AboutShell>
  );
}

import { Link } from "react-router-dom";
import BlockBody, { stripNumber } from "../../components/public/section/BlockBody";
import useActiveSection from "../../components/public/section/useActiveSection";
import WorkShell from "../../components/public/section/WorkShell";
import { Reveal } from "../../components/public/motion";
import { methodologieContent } from "../../content/public/methodologie";
import { useLocalized } from "../../i18n/localized";

const stepId = (index: number) => `etape-${index + 1}`;

export default function MethodologiePage() {
  const c = useLocalized(methodologieContent);
  const blocks = c.steps;
  const active = useActiveSection(c.title);
  // Étape en cours de lecture : les étapes déjà parcourues passent au rouge, comme une frise qui avance.
  const activeIndex = blocks.findIndex((_, index) => stepId(index) === active);

  return (
    <WorkShell title={c.title} subtitle={c.subtitle}>
      <div className="grid gap-10 lg:grid-cols-[1fr_19rem] lg:gap-12">
        <div className="min-w-0">
          {/* Introduction */}
          <div className="relative overflow-hidden rounded-3xl bg-gray-50 p-7 ring-1 ring-gray-200 sm:p-9">
            <span aria-hidden="true" className="absolute -right-12 -top-12 h-40 w-40 rounded-full border-[1.125rem] border-brand-red/10" />
            <p className="relative font-display text-xl font-semibold leading-8 text-gray-900">{c.introLead}</p>
            <p className="relative mt-4 text-[0.9375rem] leading-7 text-gray-700">{c.introText}</p>
          </div>

          {/* Les neuf étapes */}
          <ol className="mt-10 space-y-6">
            {blocks.map((block, index) => (
              <Reveal as="li" key={block.title} id={stepId(index)} data-toc="true" className="group relative scroll-mt-28 pl-16">
                {index < blocks.length - 1 && (
                  <span aria-hidden="true" className="absolute -bottom-6 left-6 top-14 w-px overflow-hidden bg-gray-200">
                    <span
                      className={`block h-full w-full origin-top bg-brand-red transition-transform duration-700 ease-out ${index < activeIndex ? "scale-y-100" : "scale-y-0"}`}
                    />
                  </span>
                )}
                <span
                  className={`absolute left-0 top-0 flex h-12 w-12 items-center justify-center rounded-full font-display text-lg font-extrabold shadow-md ring-2 transition duration-300 group-hover:scale-110 group-hover:bg-brand-red group-hover:text-white group-hover:ring-brand-red ${
                    index <= activeIndex ? "bg-brand-red text-white ring-brand-red" : "bg-white text-gray-400 ring-gray-200"
                  }`}
                >
                  {index + 1}
                </span>
                <div className="rounded-2xl bg-gray-50 p-6 ring-1 ring-gray-200 transition duration-300 group-hover:-translate-y-1 group-hover:bg-white group-hover:shadow-xl">
                  <h3 className="font-display text-xl font-bold leading-7 text-gray-900">{stripNumber(block.title)}</h3>
                  <div className="mt-3">
                    <BlockBody block={block} />
                  </div>
                </div>
              </Reveal>
            ))}
          </ol>
        </div>

        {/* Colonne latérale */}
        <aside className="space-y-5 lg:sticky lg:top-28 lg:self-start" aria-label={c.summaryLabel}>
          <nav className="rounded-2xl bg-gray-50 p-5 ring-1 ring-gray-200" aria-label={c.stepsLabel}>
            <p className="text-[0.6875rem] font-semibold uppercase tracking-[0.18em] text-gray-500">{c.stepsHeading(blocks.length)}</p>
            <ul className="mt-3 space-y-1">
              {blocks.map((block, index) => {
                const id = stepId(index);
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
            <p className="relative font-display text-lg font-semibold leading-6">{c.furtherTitle}</p>
            <ul className="relative mt-3 space-y-2 text-sm font-semibold">
              {c.further.map((link) => (
                <li key={link.to}>
                  <Link to={link.to} className="underline underline-offset-4 hover:opacity-80">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </div>
    </WorkShell>
  );
}

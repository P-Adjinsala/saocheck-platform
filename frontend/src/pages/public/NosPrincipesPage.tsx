import BlockBody, { stripNumber } from "../../components/public/section/BlockBody";
import { Reveal } from "../../components/public/motion";
import { SectionTitle } from "../../components/public/section/SectionShell";
import EngagementBanner from "../../components/public/section/EngagementBanner";
import WorkShell from "../../components/public/section/WorkShell";
import { principesContent } from "../../content/public/principes";
import { useLocalized } from "../../i18n/localized";

export default function NosPrincipesPage() {
  const c = useLocalized(principesContent);
  const [engagement, ...principles] = c.blocks;

  return (
    <WorkShell title={c.title} subtitle={c.subtitle}>
      {/* Engagement */}
      <EngagementBanner block={engagement} />

      {/* Les huit principes */}
      <section>
        <SectionTitle title={c.principlesTitle} />

        <ol className="mt-8 grid gap-5 lg:grid-cols-2">
          {principles.map((block, index) => (
            <Reveal as="li" key={block.title} delay={(index % 2) * 100}>
              <article className="group relative h-full overflow-hidden rounded-2xl bg-gray-50 p-7 ring-1 ring-gray-200 transition duration-300 hover:-translate-y-1.5 hover:bg-white hover:shadow-2xl">
                <span
                  aria-hidden="true"
                  className="absolute inset-x-0 top-0 h-1 origin-left scale-x-0 bg-brand-red transition-transform duration-500 ease-out group-hover:scale-x-100"
                />
                <span className="font-display text-5xl font-extrabold leading-none text-gray-300 transition-colors duration-300 group-hover:text-brand-red">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <h3 className="mt-3 font-display text-xl font-bold leading-7 text-gray-900">{stripNumber(block.title)}</h3>
                <div className="mt-4">
                  <BlockBody block={block} />
                </div>
              </article>
            </Reveal>
          ))}
        </ol>
      </section>
    </WorkShell>
  );
}

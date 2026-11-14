import { Link } from "react-router-dom";
import FillCard from "../../components/public/about/FillCard";
import { Reveal } from "../../components/public/motion";
import { SectionTitle } from "../../components/public/section/SectionShell";
import WorkShell from "../../components/public/section/WorkShell";
import { ROUTES } from "../../constants/editorial";
import { sourcesContent } from "../../content/public/sources";
import { useLocalized } from "../../i18n/localized";

export default function NosSourcesPage() {
  const c = useLocalized(sourcesContent);

  return (
    <WorkShell title={c.title} subtitle={c.subtitle}>
      {/* Énoncé */}
      <section className="pt-rise relative overflow-hidden rounded-3xl bg-gradient-to-br from-gray-900 via-red-900 to-brand-red p-8 text-white shadow-xl sm:p-12">
        <span
          aria-hidden="true"
          className="absolute -right-20 -top-20 h-72 w-72 rounded-full border-[1.75rem] border-white/10 motion-safe:animate-spin [animation-duration:60s]"
        />
        <span aria-hidden="true" className="pt-float absolute -bottom-16 left-10 h-44 w-44 rounded-full bg-white/10 blur-xl" />
        <div className="relative max-w-3xl">
          <p className="font-display text-3xl font-extrabold leading-tight sm:text-4xl">{c.bannerTitle}</p>
          <p className="mt-4 text-base leading-8 text-white/90">{c.bannerText}</p>
        </div>
      </section>

      {/* Types de sources */}
      <section>
        <SectionTitle title={c.typesTitle} />
        <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {c.types.map((type, index) => (
            <Reveal as="li" key={type.icon} delay={(index % 3) * 90}>
              <FillCard icon={type.icon} badge={String(index + 1).padStart(2, "0")} title={type.title} text={type.text} />
            </Reveal>
          ))}
        </ul>
      </section>

      {/* Limites des sources */}
      <Reveal as="section" className="grid gap-6 rounded-3xl bg-gray-50 p-8 ring-1 ring-gray-200 lg:grid-cols-[1fr_1.6fr] lg:p-10">
        <div>
          <span className="inline-flex rounded-full bg-brand-red/10 px-3 py-1 text-xs font-semibold text-brand-red">{c.limitsBadge}</span>
          <h2 className="mt-3 font-display text-2xl font-extrabold tracking-tight text-gray-900 sm:text-3xl">{c.limitsTitle}</h2>
        </div>
        <div className="space-y-4">
          {c.limits.map((text) => (
            <p
              key={text}
              className="rounded-2xl bg-white p-5 text-[0.9375rem] leading-7 text-gray-700 ring-1 ring-gray-200 transition duration-300 hover:-translate-y-0.5 hover:shadow-lg"
            >
              {text}
            </p>
          ))}
        </div>
      </Reveal>

      <p className="text-sm text-gray-600">
        {c.methodNoteBefore}
        <Link to={ROUTES.methodologie} className="font-semibold text-brand-red hover:underline">
          {c.methodNoteLink}
        </Link>
        {c.methodNoteAfter}
      </p>
    </WorkShell>
  );
}

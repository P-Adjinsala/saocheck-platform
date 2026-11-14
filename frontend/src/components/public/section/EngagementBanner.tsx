import type { ContentBlock } from "../ContentPageLayout";

/**
 * Bandeau sombre d'ouverture des pages « Nos principes » et « Politique de correction » :
 * petit titre, première phrase mise en avant, paragraphes suivants et éventuelle phrase clé.
 */
export default function EngagementBanner({ block }: { block: ContentBlock }) {
  return (
    <section className="pt-rise relative overflow-hidden rounded-3xl bg-gradient-to-br from-gray-900 via-red-900 to-brand-red p-8 text-white shadow-xl sm:p-12">
      <span
        aria-hidden="true"
        className="absolute -right-20 -top-20 h-72 w-72 rounded-full border-[1.75rem] border-white/10 motion-safe:animate-spin [animation-duration:60s]"
      />
      <span aria-hidden="true" className="pt-float absolute -bottom-16 left-10 h-44 w-44 rounded-full bg-white/10 blur-xl" />
      <div className="relative max-w-3xl">
        <p className="text-[0.6875rem] font-semibold uppercase tracking-[0.18em] text-white/70">{block.title}</p>
        {block.paras?.map((text, index) => (
          <p
            key={text}
            className={
              index === 0
                ? "mt-3 font-display text-2xl font-bold leading-9 sm:text-3xl sm:leading-10"
                : "mt-4 text-base leading-8 text-white/90"
            }
          >
            {text}
          </p>
        ))}
        {block.highlight && (
          <p className="mt-6 inline-block rounded-2xl bg-white px-5 py-3 text-base font-semibold leading-7 text-brand-red shadow-lg">
            {block.highlight}
          </p>
        )}
      </div>
    </section>
  );
}

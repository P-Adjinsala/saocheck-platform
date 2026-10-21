import type { ReactNode } from "react";
import { Link, useLocation } from "react-router-dom";
import PublicLayout from "./PublicLayout";
import { ROUTES } from "../../constants/editorial";

// Bloc de contenu éditorial réutilisable pour les pages de texte (méthodologie, principes, etc.).
export type ContentBlock = {
  title: string;
  paras?: string[];
  highlight?: string; // phrase mise en évidence
  list?: { intro?: string; items: string[] };
  after?: string[]; // paragraphes après la liste
  subs?: ContentBlock[];
  cta?: { label: string; to: string };
};

function Block({ block, level = 2 }: { block: ContentBlock; level?: 2 | 3 }) {
  const Heading = level === 2 ? "h2" : "h3";
  const headingClass =
    level === 2
      ? "font-display text-2xl font-bold text-gray-900"
      : "font-display text-lg font-semibold text-gray-900";

  return (
    <section className={level === 2 ? "mt-12" : "mt-6"}>
      <Heading className={headingClass}>{block.title}</Heading>

      {block.paras?.map((text) => (
        <p key={text} className="mt-4 text-base leading-8 text-gray-600">
          {text}
        </p>
      ))}

      {block.highlight && (
        <p className="mt-4 border-l-4 border-brand-red bg-gray-50 p-4 text-base font-semibold leading-8 text-gray-900">
          {block.highlight}
        </p>
      )}

      {block.list && (
        <div className="mt-4">
          {block.list.intro && (
            <p className="text-base leading-8 text-gray-600">{block.list.intro}</p>
          )}
          <ul className="mt-2 list-disc space-y-1 pl-6 text-base leading-7 text-gray-600">
            {block.list.items.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      )}

      {block.after?.map((text) => (
        <p key={text} className="mt-4 text-base leading-8 text-gray-600">
          {text}
        </p>
      ))}

      {block.subs?.map((sub) => (
        <Block key={sub.title} block={sub} level={3} />
      ))}

      {block.cta && (
        <Link
          to={block.cta.to}
          className="mt-5 inline-flex rounded-full bg-brand-red px-6 py-2.5 text-sm font-semibold text-white transition hover:opacity-90"
        >
          {block.cta.label}
        </Link>
      )}
    </section>
  );
}

export function ContentBlocks({ blocks }: { blocks: ContentBlock[] }) {
  return (
    <>
      {blocks.map((block) => (
        <Block key={block.title} block={block} />
      ))}
    </>
  );
}

type RelatedLink = { label: string; to: string };

const RELATED: RelatedLink[] = [
  { label: "Notre méthodologie", to: ROUTES.methodologie },
  { label: "Nos verdicts", to: ROUTES.verdicts },
  { label: "Nos sources", to: ROUTES.sources },
  { label: "Nos principes", to: ROUTES.principes },
  { label: "Politique de correction", to: ROUTES.politiqueCorrection },
  { label: "Corrections et mises à jour", to: ROUTES.corrections },
];

export const ABOUT_RELATED: RelatedLink[] = [
  { label: "Qui sommes-nous ?", to: ROUTES.aPropos },
  { label: "SaoCheck et WenakLabs", to: ROUTES.saocheckWenaklabs },
  { label: "Équipe éditoriale", to: ROUTES.equipe },
  { label: "Partenaires", to: ROUTES.partenaires },
  { label: "Financement et transparence", to: ROUTES.financement },
];

export const LEGAL_RELATED: RelatedLink[] = [
  { label: "Mentions légales", to: ROUTES.mentionsLegales },
  { label: "Politique de confidentialité", to: ROUTES.confidentialite },
  { label: "Contact", to: ROUTES.contact },
];

export const CONTACT_RELATED: RelatedLink[] = [
  { label: "Contact", to: ROUTES.contact },
  { label: "Financement et transparence", to: ROUTES.financement },
  { label: "Nos principes", to: ROUTES.principes },
  { label: "Nos activités", to: ROUTES.activites },
];

export default function ContentPageLayout({
  title,
  subtitle,
  intro,
  children,
  section = "Comment nous travaillons",
  related = RELATED,
}: {
  title: string;
  subtitle?: string;
  intro?: string[];
  children: ReactNode;
  section?: string;
  related?: RelatedLink[];
}) {
  const { pathname } = useLocation();

  return (
    <PublicLayout>
      <main className="min-h-screen bg-white">
        <div className="mx-auto w-full max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
          <nav aria-label="Fil d'Ariane" className="mb-6 flex flex-wrap gap-2 text-sm text-gray-500">
            <Link to={ROUTES.home} className="hover:text-brand-red">Accueil</Link>
            <span aria-hidden="true">/</span>
            <span>{section}</span>
            <span aria-hidden="true">/</span>
            <span className="text-gray-800">{title}</span>
          </nav>

          <h1 className="font-display text-3xl font-extrabold tracking-tight text-gray-900 sm:text-4xl">
            {title}
          </h1>
          {subtitle && (
            <p className="mt-3 text-lg font-semibold text-brand-red">{subtitle}</p>
          )}
          {intro?.map((text) => (
            <p key={text} className="mt-4 text-base leading-8 text-gray-600">
              {text}
            </p>
          ))}

          {children}

          <aside className="mt-16 border-t border-gray-200 pt-8">
            <h2 className="font-display text-lg font-bold text-gray-900">
              {section}
            </h2>
            <ul className="mt-3 flex flex-wrap gap-x-6 gap-y-2 text-sm font-semibold">
              {related.filter((item) => item.to !== pathname).map((item) => (
                <li key={item.to}>
                  <Link to={item.to} className="text-brand-red hover:underline">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </aside>
        </div>
      </main>
    </PublicLayout>
  );
}

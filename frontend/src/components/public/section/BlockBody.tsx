import { Link } from "react-router-dom";
import type { ContentBlock } from "../ContentPageLayout";

// Retire la ponctuation de fin des éléments de liste (« ; » ou « . »).
export const cleanItem = (text: string) => text.replace(/\s*[;.]$/, "");

const chipClass =
  "rounded-xl bg-white px-4 py-3 text-sm leading-6 text-gray-700 ring-1 ring-gray-200 transition duration-300 hover:-translate-y-0.5 hover:bg-brand-red hover:text-white hover:shadow-md hover:ring-brand-red";

/**
 * Corps d'un bloc de contenu éditorial : paragraphes, mise en valeur, liste en pastilles
 * interactives, paragraphes de suite, bouton d'action.
 */
export default function BlockBody({
  block,
  showCta = true,
}: {
  block: ContentBlock;
  showCta?: boolean;
}) {
  return (
    <div>
      {block.paras?.map((text) => (
        <p key={text} className="mt-3 text-[15px] leading-7 text-gray-700 first:mt-0">
          {text}
        </p>
      ))}

      {block.highlight && (
        <p className="mt-4 rounded-xl bg-brand-light px-5 py-4 text-sm font-semibold leading-6 text-gray-900 ring-1 ring-brand-red/15">
          {block.highlight}
        </p>
      )}

      {block.list && (
        <div className="mt-4">
          {block.list.intro && (
            <p className="text-sm font-medium leading-6 text-gray-600">{block.list.intro}</p>
          )}
          <ul className="mt-3 grid gap-2 sm:grid-cols-2">
            {block.list.items.map((item) => (
              <li key={item} className={chipClass}>
                {cleanItem(item)}
              </li>
            ))}
          </ul>
        </div>
      )}

      {block.after?.map((text) => (
        <p key={text} className="mt-4 text-[15px] leading-7 text-gray-700">
          {text}
        </p>
      ))}

      {showCta && block.cta && (
        <Link
          to={block.cta.to}
          className="mt-5 inline-flex rounded-full bg-brand-red px-6 py-2.5 text-sm font-semibold text-white shadow-md transition duration-300 hover:-translate-y-0.5 hover:opacity-90"
        >
          {block.cta.label}
        </Link>
      )}
    </div>
  );
}

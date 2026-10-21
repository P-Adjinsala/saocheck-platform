import { Link } from "react-router-dom";
import type { ContentBlock } from "../../components/public/ContentPageLayout";
import FillCard from "../../components/public/about/FillCard";
import WorkShell from "../../components/public/section/WorkShell";
import { ROUTES } from "../../constants/editorial";

// Texte rédigé à partir des pages Méthodologie et Principes du cahier de contenu.
// Le cahier ne fournit que le plan de cette page (section 27) : le texte est à valider
// par SaoCheck avant publication.
const blocks: ContentBlock[] = [
  {
    title: "Sources primaires",
    paras: [
      "Nous privilégions, lorsque cela est possible, les sources primaires et directement vérifiables : le document original, la déclaration d'origine, la publication initiale ou les données brutes.",
    ],
  },
  {
    title: "Données",
    paras: [
      "Lorsque nous utilisons des données statistiques, des bases de données ou des rapports institutionnels, nous évaluons notamment la méthodologie utilisée pour les produire et leur date de publication.",
    ],
  },
  {
    title: "Documents officiels",
    paras: [
      "Les documents officiels, les textes juridiques et les déclarations publiques font partie des éléments de preuve que nous consultons, et que nous citons avec un lien lorsque cela est possible.",
    ],
  },
  {
    title: "Experts",
    paras: [
      "Selon le sujet, nous pouvons consulter des personnes compétentes ou des publications scientifiques. Nous distinguons les sources d'expertise des sources primaires et secondaires.",
    ],
  },
  {
    title: "Sources secondaires",
    paras: [
      "Les sources médiatiques reconnues et les autres sources secondaires peuvent aider à situer une information, mais nous cherchons à remonter aussi près que possible de la source originale.",
    ],
  },
  {
    title: "Archives",
    paras: [
      "Nous consultons des archives et conservons, lorsque cela est possible, une archive des publications vérifiées, afin que le lecteur puisse les consulter même si elles sont supprimées.",
    ],
  },
  {
    title: "Publications sur les réseaux sociaux",
    paras: [
      "Une publication sur les réseaux sociaux peut être l'objet de la vérification ou l'une de ses sources. Dans les deux cas, nous cherchons à retrouver la publication originale et à indiquer la plateforme, l'auteur et la date lorsque ces informations sont disponibles.",
    ],
  },
  {
    title: "Limites des sources",
    paras: [
      "Une information n'est pas considérée comme fiable uniquement parce qu'elle apparaît sur un site ou dans une publication. Nous évaluons l'origine de chaque source, sa fiabilité, sa date, sa cohérence avec d'autres sources et les éventuels intérêts susceptibles de l'influencer.",
      "Lorsque la sécurité d'une personne ou une raison légitime empêche de rendre une source publique, nous indiquons autant d'informations que possible sans compromettre sa sécurité.",
    ],
  },
];

const icons: Record<string, string> = {
  "Sources primaires": "description",
  "Données": "bar_chart",
  "Documents officiels": "gavel",
  "Experts": "school",
  "Sources secondaires": "newspaper",
  "Archives": "inventory_2",
  "Publications sur les réseaux sociaux": "forum",
};

export default function NosSourcesPage() {
  const limits = blocks[blocks.length - 1];
  const sources = blocks.slice(0, -1);

  return (
    <WorkShell
      title="Nos sources"
      subtitle="Une vérification doit pouvoir être vérifiée."
    >
      {/* Énoncé */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-gray-900 via-red-900 to-brand-red p-8 text-white shadow-xl sm:p-12">
        <span aria-hidden="true" className="absolute -right-20 -top-20 h-72 w-72 rounded-full border-[28px] border-white/10" />
        <span aria-hidden="true" className="absolute -bottom-16 left-10 h-44 w-44 rounded-full bg-white/10 blur-xl" />
        <div className="relative max-w-3xl">
          <p className="font-display text-3xl font-extrabold leading-tight sm:text-4xl">
            Une vérification doit pouvoir être vérifiée.
          </p>
          <p className="mt-4 text-base leading-8 text-white/90">
            SaoCheck s'efforce de fournir à ses lecteurs les informations
            nécessaires pour comprendre et, lorsque cela est possible,
            reproduire les démarches ayant conduit à nos conclusions.
          </p>
        </div>
      </section>

      {/* Types de sources */}
      <section>
        <h2 className="font-display text-2xl font-extrabold tracking-tight text-gray-900 sm:text-3xl">
          Les sources que nous utilisons
        </h2>
        <span aria-hidden="true" className="mt-2 block h-0.5 w-14 bg-brand-red" />
        <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {sources.map((block, index) => (
            <li key={block.title}>
              <FillCard
                icon={icons[block.title] ?? "source"}
                badge={String(index + 1).padStart(2, "0")}
                title={block.title}
                text={block.paras?.[0]}
              />
            </li>
          ))}
        </ul>
      </section>

      {/* Limites des sources */}
      <section className="grid gap-6 rounded-3xl bg-gray-50 p-8 ring-1 ring-gray-200 lg:grid-cols-[1fr_1.6fr] lg:p-10">
        <div>
          <span className="inline-flex rounded-full bg-brand-red/10 px-3 py-1 text-xs font-semibold text-brand-red">
            Garde-fous
          </span>
          <h2 className="mt-3 font-display text-2xl font-extrabold tracking-tight text-gray-900 sm:text-3xl">
            {limits.title}
          </h2>
        </div>
        <div className="space-y-4">
          {limits.paras?.map((text) => (
            <p key={text} className="rounded-2xl bg-white p-5 text-[15px] leading-7 text-gray-700 ring-1 ring-gray-200 transition duration-300 hover:-translate-y-0.5 hover:shadow-lg">
              {text}
            </p>
          ))}
        </div>
      </section>

      <p className="text-sm text-gray-600">
        Pour comprendre comment ces sources sont utilisées, consultez notre{" "}
        <Link to={ROUTES.methodologie} className="font-semibold text-brand-red hover:underline">
          méthodologie
        </Link>
        .
      </p>
    </WorkShell>
  );
}

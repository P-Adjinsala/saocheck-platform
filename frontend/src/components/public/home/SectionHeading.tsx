import { Reveal } from "../motion";

type SectionHeadingProps = {
  eyebrow: string;
  title: string;
  subtitle?: string;
  /** Texte clair, pour les sections sur fond sombre. */
  dark?: boolean;
};

// En-tête commun des sections de l'accueil : pastille, titre, sous-titre.
// Il apparaît en fondu quand la section entre à l'écran.
export default function SectionHeading({ eyebrow, title, subtitle, dark = false }: SectionHeadingProps) {
  return (
    <Reveal className="mx-auto max-w-3xl text-center">
      <span
        className={`inline-block rounded-md rounded-tl-none px-4 py-1 text-xs font-semibold ${
          dark ? "bg-white/15 text-white" : "bg-brand-red/10 text-brand-red"
        }`}
      >
        {eyebrow}
      </span>
      <h2
        className={`mt-4 font-display text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl lg:text-5xl ${
          dark ? "text-white" : "text-gray-900"
        }`}
      >
        {title}
      </h2>
      {subtitle && <p className={`mx-auto mt-4 max-w-2xl text-base leading-7 ${dark ? "text-white/80" : "text-gray-600"}`}>{subtitle}</p>}
    </Reveal>
  );
}

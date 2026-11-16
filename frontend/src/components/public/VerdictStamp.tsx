import { useId } from "react";
import type { VerdictKey } from "../../constants/editorial";

/* ================================================================== */
/* Tampon de verdict SaoCheck                                          */
/* ------------------------------------------------------------------ */
/* Sceau rond à double anneau : le verdict en haut, « SAOCHECK » en     */
/* bas, et au centre la loupe du logo avec le symbole du verdict.      */
/* Une seule encre (currentColor) : le parent choisit la couleur        */
/* (verdict.ink, ou blanc sur fond coloré). Taille fixée par le parent. */
/* ================================================================== */

/** Symbole dessiné dans la loupe (centre 92,92 ; rayon intérieur ≈ 19). */
const SYMBOLS: Record<VerdictKey, React.ReactNode> = {
  vrai: <path d="M81 92.5 L89 100.5 L104 84.5" />,
  faux: <path d="M84 84 L100 100 M100 84 L84 100" />,
  trompeur: (
    <>
      <path d="M92 80.5 V95" />
      <circle cx="92" cy="103" r="1.6" />
    </>
  ),
  "non-prouve": (
    <>
      <path d="M85 86.5 a7.2 7.2 0 1 1 10.4 6.4 c-2.3 1.1 -3.4 2.4 -3.4 4.6" />
      <circle cx="92" cy="104.5" r="1.6" />
    </>
  ),
  "hors-contexte": <path d="M81 88 V81 H88 M96 81 H103 V88 M103 96 V103 H96 M88 103 H81 V96" />,
  satire: (
    <>
      <circle cx="86.5" cy="87.5" r="1.6" />
      <circle cx="97.5" cy="87.5" r="1.6" />
      <path d="M83.5 95 Q92 104 100.5 95" />
    </>
  ),
  exagere: <path d="M85.5 90 L92 83.5 L98.5 90 M85.5 100 L92 93.5 L98.5 100" />,
  "sous-estime": <path d="M85.5 84 L92 90.5 L98.5 84 M85.5 94 L92 100.5 L98.5 94" />,
};

/** Taille du texte du haut selon la longueur du libellé, pour qu'il tienne sur l'arc. */
function labelSize(label: string): number {
  const length = [...label].length;
  return Math.min(17, Math.max(10.5, 132 / (length * 0.88)));
}

export default function VerdictStamp({
  verdict,
  label,
  brand = "SAOCHECK",
  className = "",
  tilt = true,
  title,
}: {
  verdict: VerdictKey;
  /** Libellé du verdict, dans la langue voulue (en capitales pour les alphabets latins). */
  label: string;
  brand?: string;
  className?: string;
  /** Légère inclinaison, comme un tampon posé à la main. */
  tilt?: boolean;
  /** Texte lu par les lecteurs d'écran (par défaut : le libellé). Passer "" pour un tampon décoratif. */
  title?: string;
}) {
  const id = useId().replace(/:/g, "");
  const top = `${id}-top`;
  const bottom = `${id}-bottom`;
  const text = label.toLocaleUpperCase();
  const accessible = title ?? label;
  return (
    <svg
      viewBox="0 0 200 200"
      className={className}
      role={accessible ? "img" : undefined}
      aria-label={accessible || undefined}
      aria-hidden={accessible ? undefined : true}
      fill="none"
      stroke="currentColor"
    >
      <defs>
        {/* Arc du haut, de gauche à droite par le haut ; arc du bas, de gauche à droite par le bas. */}
        <path id={top} d="M34 100 A66 66 0 0 1 166 100" />
        <path id={bottom} d="M23 100 A77 77 0 0 0 177 100" />
      </defs>
      <g transform={tilt ? "rotate(-8 100 100)" : undefined}>
        <circle cx="100" cy="100" r="94" strokeWidth="5" />
        <circle cx="100" cy="100" r="85.5" strokeWidth="1.5" />
        <circle cx="100" cy="100" r="60" strokeWidth="1.5" />

        <text
          fill="currentColor"
          stroke="none"
          fontFamily="Montserrat, Inter, sans-serif"
          fontWeight={800}
          fontSize={labelSize(text)}
          letterSpacing="1.2"
        >
          <textPath href={`#${top}`} startOffset="50%" textAnchor="middle">
            {text}
          </textPath>
        </text>
        <text
          fill="currentColor"
          stroke="none"
          fontFamily="Montserrat, Inter, sans-serif"
          fontWeight={700}
          fontSize="13"
          letterSpacing="3.5"
          dominantBaseline="hanging"
        >
          <textPath href={`#${bottom}`} startOffset="50%" textAnchor="middle">
            {brand}
          </textPath>
        </text>
        {/* Étoiles qui séparent les deux textes */}
        <path
          d="M27 100 l2.6 -1 1 -2.6 1 2.6 2.6 1 -2.6 1 -1 2.6 -1 -2.6 z M166 100 l2.6 -1 1 -2.6 1 2.6 2.6 1 -2.6 1 -1 2.6 -1 -2.6 z"
          fill="currentColor"
          stroke="none"
        />

        {/* Loupe du logo SaoCheck */}
        <g transform="translate(100 100) scale(1.12) translate(-100 -100)">
          <circle cx="92" cy="92" r="24" strokeWidth="6.5" />
          <path d="M109.5 109.5 L126 126" strokeWidth="10" strokeLinecap="round" />
          <g strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round" fill="none">
            {SYMBOLS[verdict]}
          </g>
        </g>
      </g>
    </svg>
  );
}

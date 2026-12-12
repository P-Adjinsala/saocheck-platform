import type { VerdictKey } from "../../constants/editorial";
import exagere from "../../assets/verdicts/exagere.webp";
import faux from "../../assets/verdicts/faux.webp";
import horsContexte from "../../assets/verdicts/hors-contexte.webp";
import nonProuve from "../../assets/verdicts/non-prouve.webp";
import satire from "../../assets/verdicts/satire.webp";
import sousEstime from "../../assets/verdicts/sous-estime.webp";
import trompeur from "../../assets/verdicts/trompeur.webp";
import vrai from "../../assets/verdicts/vrai.webp";

/* ================================================================== */
/* Tampon de verdict SaoCheck                                          */
/* ------------------------------------------------------------------ */
/* Les 8 tampons officiels : loupe du logo, symbole du verdict, bandeau */
/* avec le libellé et « SaoCheck ». Images à fond transparent, avec un   */
/* liseré blanc qui les détache sur un fond clair, sombre ou coloré.    */
/* Le libellé est dessiné en français dans l'image ; le texte lu par    */
/* les lecteurs d'écran suit la langue de la page. Taille fixée par le  */
/* parent (hauteur et/ou largeur), l'image garde ses proportions.       */
/* ================================================================== */

const STAMPS: Record<VerdictKey, string> = {
  vrai,
  faux,
  trompeur,
  "non-prouve": nonProuve,
  "hors-contexte": horsContexte,
  satire,
  exagere,
  "sous-estime": sousEstime,
};

export default function VerdictStamp({
  verdict,
  label,
  className = "",
  title,
}: {
  verdict: VerdictKey;
  /** Libellé du verdict dans la langue de la page : texte de remplacement de l'image. */
  label: string;
  className?: string;
  /** Texte lu par les lecteurs d'écran (par défaut : le libellé). Passer "" pour un tampon décoratif. */
  title?: string;
}) {
  const accessible = title ?? label;
  return (
    <img
      src={STAMPS[verdict]}
      alt={accessible}
      aria-hidden={accessible ? undefined : true}
      width={512}
      height={485}
      loading="lazy"
      decoding="async"
      draggable={false}
      className={`object-contain ${className}`}
    />
  );
}

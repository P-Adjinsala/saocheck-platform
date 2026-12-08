import wenaklabsLogo from "../assets/partenaires/wenaklabs.png";
import oifLogo from "../assets/partenaires/oif.png";
import odilLogo from "../assets/partenaires/odil.png";
import codeForAfricaLogo from "../assets/partenaires/code-for-africa.png";

/**
 * Partenaires affichés sur l'accueil (section « Partenaires ») et sur la page À propos > Partenaires.
 * N'ajouter que des partenaires validés (contrats ou communications officielles).
 * Logos : PNG à fond transparent dans assets/partenaires, environ 160 px de haut.
 * url : site du partenaire, à renseigner plus tard ; le logo devient alors un lien.
 */
export type Partner = { name: string; logo: string; url?: string };

export const partners: Partner[] = [
  { name: "WenakLabs", logo: wenaklabsLogo },
  { name: "Organisation internationale de la Francophonie (OIF)", logo: oifLogo },
  { name: "ODIL", logo: odilLogo },
  { name: "Code for Africa", logo: codeForAfricaLogo },
];

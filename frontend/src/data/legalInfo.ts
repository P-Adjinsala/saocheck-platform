// Informations légales de SaoCheck / WenakLabs. À COMPLÉTER avec les informations exactes.
// Les champs vides ne sont pas affichés sur les pages Mentions légales et Confidentialité.
// Les textes de ces pages doivent être relus par un juriste avant publication.
import type { Localized } from "../i18n/localized";
import { contactInfo } from "./contactInfo";

export const legalInfo = {
  publisherName: "WenakLabs", // SaoCheck est une initiative de WenakLabs
  legalForm: "", // ex. « Association », « SARL »
  registration: "", // numéro d'immatriculation ou d'enregistrement
  address: contactInfo.address, // adresse dans chaque langue
  email: contactInfo.email,
  phone: contactInfo.phone,
  publicationDirector: "", // nom du directeur ou de la directrice de la publication
  hostName: "", // hébergeur du site
  hostAddress: "",
  hostWebsite: "",
  dataContactEmail: contactInfo.email, // contact pour exercer les droits sur les données personnelles
  // Durée de conservation, dans chaque langue, ex. « 12 mois après le traitement de la demande ».
  retention: { fr: "", en: "", ar: "" } as Localized<string>,
  lastUpdated: "", // date ISO, ex. "2026-10-17" (affichée dans la langue du visiteur)
};

import { useMemo } from "react";
import { useLanguage } from "../context/LanguageContext";
import type { Localized } from "../i18n/localized";
import type { ActivitySlug } from "./activities";

/*
 * Photos des activités de SaoCheck (formations, sensibilisation, EMI, partenariats).
 * Chaque photo existe en deux tailles dans src/assets/activites : « nom.jpg » (1600 px, bandeaux et
 * agrandissement) et « nom-sm.jpg » (720 px, vignettes). Les cadres et logos ajoutés pour les réseaux
 * sociaux ont été recadrés.
 *
 * Pour ajouter une photo : déposer les deux fichiers, puis l'ajouter dans ALT et dans la liste voulue.
 */

const FILES = import.meta.glob<string>("../assets/activites/*.jpg", { eager: true, import: "default" });

function file(name: string): string {
  return FILES[`../assets/activites/${name}.jpg`] ?? "";
}

/** Description de chaque photo (texte alternatif), par langue. */
const ALT: Record<string, Localized<string>> = {
  "formation-prise-de-notes": {
    fr: "Des participants prennent des notes pendant une formation SaoCheck",
    en: "Participants taking notes during a SaoCheck training session",
    ar: "مشاركون يدوّنون الملاحظات خلال دورة تدريبية لـ SaoCheck",
  },
  "formation-participants-sourire": {
    fr: "Participants attentifs et souriants lors d'un atelier",
    en: "Attentive, smiling participants during a workshop",
    ar: "مشاركون منتبهون ومبتسمون خلال ورشة عمل",
  },
  "formation-photo-de-groupe": {
    fr: "Photo de groupe des participants à une formation, sur une terrasse",
    en: "Group photo of training participants on a rooftop",
    ar: "صورة جماعية للمشاركين في دورة تدريبية على سطح المبنى",
  },
  "formation-participants-1": {
    fr: "Participants assis pendant une session de formation",
    en: "Participants seated during a training session",
    ar: "مشاركون جالسون خلال جلسة تدريبية",
  },
  "formation-participants-2": {
    fr: "Jeunes participants suivant une présentation",
    en: "Young participants following a presentation",
    ar: "مشاركون شباب يتابعون عرضًا تقديميًا",
  },
  "formation-salle": {
    fr: "La salle pleine pendant une formation à la vérification des faits",
    en: "A full room during a fact-checking training session",
    ar: "قاعة ممتلئة خلال دورة تدريبية في التحقق من الأخبار",
  },
  "formation-participants-3": {
    fr: "Participants écoutant l'intervenant",
    en: "Participants listening to the speaker",
    ar: "مشاركون يستمعون إلى المتحدث",
  },
  "formation-participants-4": {
    fr: "Un participant prend des notes sur son ordinateur",
    en: "A participant taking notes on a laptop",
    ar: "مشارك يدوّن الملاحظات على حاسوبه",
  },
  "formation-participants-5": {
    fr: "Participantes attentives pendant la formation",
    en: "Attentive participants during the training",
    ar: "مشاركات منتبهات خلال التدريب",
  },
  "formation-participants-6": {
    fr: "Participants au premier rang d'une session",
    en: "Participants in the front row of a session",
    ar: "مشاركون في الصف الأول من الجلسة",
  },
  "formation-intervention": {
    fr: "Un formateur s'adresse aux participants, micro en main",
    en: "A trainer addresses participants with a microphone",
    ar: "مدرّب يخاطب المشاركين حاملًا الميكروفون",
  },
  "formation-animateur": {
    fr: "Un formateur anime un atelier devant son ordinateur",
    en: "A trainer leads a workshop from his laptop",
    ar: "مدرّب يدير ورشة عمل أمام حاسوبه",
  },
  "sensibilisation-lycee-micro": {
    fr: "Une intervenante prend la parole devant des élèves",
    en: "A speaker addresses students",
    ar: "متحدثة تخاطب التلاميذ",
  },
  "sensibilisation-lycee-public": {
    fr: "Des élèves rassemblés dans la cour d'un lycée pour une séance de sensibilisation",
    en: "Students gathered in a school yard for an awareness session",
    ar: "تلاميذ مجتمعون في ساحة ثانوية لجلسة توعية",
  },
  "sensibilisation-lycee-scene": {
    fr: "Des élèves sur scène pendant une activité de sensibilisation",
    en: "Students on stage during an awareness activity",
    ar: "تلاميذ على المنصة خلال نشاط توعوي",
  },
  "projet-jumelage-oif": {
    fr: "Accompagnement d'une participante pendant le projet de jumelage soutenu par l'OIF",
    en: "Supporting a participant during the twinning project backed by the OIF",
    ar: "مرافقة مشاركة خلال مشروع التوأمة المدعوم من المنظمة الدولية للفرنكوفونية",
  },
  "partenariat-educommunik": {
    fr: "Photo de groupe d'un atelier organisé avec Educommunik et WenakLabs",
    en: "Group photo of a workshop held with Educommunik and WenakLabs",
    ar: "صورة جماعية لورشة عمل نُظّمت مع Educommunik وWenakLabs",
  },
  "partenariat-africa-check-ue": {
    fr: "Photo de groupe d'une formation avec Africa Check et la Délégation de l'Union européenne au Tchad",
    en: "Group photo of a training with Africa Check and the EU Delegation to Chad",
    ar: "صورة جماعية لتدريب مع Africa Check ووفد الاتحاد الأوروبي في تشاد",
  },
  "emi-eleves": {
    fr: "Des élèves suivent une séance d'éducation aux médias et à l'information",
    en: "Students attending a media and information literacy session",
    ar: "تلاميذ يتابعون جلسة في التربية على وسائل الإعلام والمعلومات",
  },
};

/** Photos de chaque catégorie d'activités : la première sert de bandeau et de vignette. */
export const ACTIVITY_PHOTOS: Partial<Record<ActivitySlug, string[]>> = {
  formations: [
    "formation-prise-de-notes",
    "formation-salle",
    "formation-participants-sourire",
    "formation-animateur",
    "formation-photo-de-groupe",
    "formation-intervention",
    "formation-participants-1",
    "formation-participants-2",
    "formation-participants-3",
    "formation-participants-4",
    "formation-participants-5",
    "formation-participants-6",
  ],
  sensibilisation: ["sensibilisation-lycee-public", "sensibilisation-lycee-micro", "sensibilisation-lycee-scene", "emi-eleves"],
  projets: ["projet-jumelage-oif", "partenariat-africa-check-ue", "partenariat-educommunik"],
};

/** Toutes les photos d'activités, sans doublon (arche des témoignages, page « Nos activités »). */
export const ALL_ACTIVITY_PHOTOS = [...new Set(Object.values(ACTIVITY_PHOTOS).flat())];

/** Photos des autres pages : éducation aux médias (EMI) et partenaires. */
export const PAGE_PHOTOS = {
  education: ["emi-eleves", "sensibilisation-lycee-public", "sensibilisation-lycee-micro"],
  partenaires: ["partenariat-africa-check-ue", "partenariat-educommunik", "projet-jumelage-oif"],
};

/** Vignette décorative de la catégorie (première photo), sans texte alternatif. */
export function activityCover(slug: ActivitySlug): { src: string; thumb: string } | undefined {
  const name = ACTIVITY_PHOTOS[slug]?.[0];
  return name ? { src: file(name), thumb: file(`${name}-sm`) || file(name) } : undefined;
}

/** Adresse d'une photo et sa description, pour les textes des cours (data/courses). */
export function photoFile(name: string, size: "full" | "sm" = "full"): string {
  return (size === "sm" && file(`${name}-sm`)) || file(name);
}
export const photoAlt = (name: string, language: keyof Localized<string>) => ALT[name]?.[language] ?? "";

export type Photo = { name: string; src: string; thumb: string; alt: string };

/** Photos prêtes à afficher (adresse, vignette, texte alternatif dans la langue du site). */
export function usePhotos(names: string[] | undefined): Photo[] {
  const { language } = useLanguage();
  return useMemo(
    () =>
      (names ?? [])
        .map((name) => ({ name, src: file(name), thumb: file(`${name}-sm`) || file(name), alt: ALT[name]?.[language] ?? "" }))
        .filter((photo) => photo.src),
    [names, language],
  );
}

/** Libellés de la galerie et de la visionneuse. */
export const galleryContent: Localized<{
  title: string;
  count: (n: number) => string;
  open: (alt: string) => string;
  close: string;
  previous: string;
  next: string;
  position: (index: number, total: number) => string;
}> = {
  fr: {
    title: "En images",
    count: (n) => `${n} photo${n > 1 ? "s" : ""}`,
    open: (alt) => `Agrandir la photo : ${alt}`,
    close: "Fermer",
    previous: "Photo précédente",
    next: "Photo suivante",
    position: (index, total) => `${index} / ${total}`,
  },
  en: {
    title: "In pictures",
    count: (n) => `${n} photo${n > 1 ? "s" : ""}`,
    open: (alt) => `Enlarge photo: ${alt}`,
    close: "Close",
    previous: "Previous photo",
    next: "Next photo",
    position: (index, total) => `${index} / ${total}`,
  },
  ar: {
    title: "بالصور",
    count: (n) => `${n} صورة`,
    open: (alt) => `تكبير الصورة: ${alt}`,
    close: "إغلاق",
    previous: "الصورة السابقة",
    next: "الصورة التالية",
    position: (index, total) => `${index} / ${total}`,
  },
};

import { LOGO_URL } from "../../../constants/brand";

/*
 * Attestation de fin de formation d'un cours EMI, produite dans le navigateur (jsPDF, chargé à la demande).
 * Rien n'est envoyé au serveur : le nom saisi reste sur l'appareil. L'attestation le dit clairement :
 * c'est une attestation de suivi, sans contrôle d'identité, et non une certification officielle.
 * Pas de signature : aucune signature réelle n'est reproduite sur un document que personne n'a signé.
 */

export type CertificateTexts = {
  heading: string;
  certifies: string;
  followed: string;
  domain: string;
  duration: (value: string) => string;
  result: (good: number, total: number, percent: number) => string;
  issued: (date: string) => string;
  code: (value: string) => string;
  note: string;
};

export type CertificateInput = {
  name: string;
  courseTitle: string;
  slug: string;
  duration?: string;
  good: number;
  total: number;
  percent: number;
  /** Langue de la date (fr, en) : l'arabe n'est pas pris en charge par les polices du PDF. */
  locale: string;
  texts: CertificateTexts;
};

/** Les polices standard du PDF ne couvrent que l'alphabet latin : le nom doit s'écrire en lettres latines. */
export const isPrintableName = (value: string) => /^[\p{Script=Latin}\s'’.-]{3,80}$/u.test(value.trim());

async function logoDataUrl(): Promise<string | null> {
  try {
    const blob = await (await fetch(LOGO_URL)).blob();
    return await new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = () => resolve(typeof reader.result === "string" ? reader.result : null);
      reader.onerror = () => resolve(null);
      reader.readAsDataURL(blob);
    });
  } catch {
    return null;
  }
}

function reference(slug: string): string {
  const random = new Uint32Array(1);
  crypto.getRandomValues(random);
  const initials = slug
    .split("-")
    .filter((part) => part.length > 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase()
    .slice(0, 4);
  return `SC-EMI-${initials}-${random[0].toString(36).toUpperCase().padStart(6, "0").slice(0, 6)}`;
}

/** Remplace les caractères typographiques absents des polices standard du PDF. */
const plain = (value: string) => value.replace(/[’‘]/g, "'").replace(/[“”]/g, '"').replace(/[–—]/g, "-").replace(/ /g, " ");

export async function downloadCertificate(input: CertificateInput): Promise<void> {
  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF({ orientation: "landscape", unit: "mm", format: "a4" });
  const width = 297;
  const height = 210;
  const center = width / 2;
  const t = input.texts;

  // Cadre : bordure gris foncé et filet rouge, comme les supports de SaoCheck.
  doc.setDrawColor(17, 24, 39);
  doc.setLineWidth(1.2);
  doc.rect(10, 10, width - 20, height - 20);
  doc.setDrawColor(175, 16, 26);
  doc.setLineWidth(0.4);
  doc.rect(14, 14, width - 28, height - 28);
  doc.setFillColor(175, 16, 26);
  doc.rect(center - 20, 52, 40, 1.2, "F");

  const logo = await logoDataUrl();
  if (logo) doc.addImage(logo, "PNG", center - 22, 22, 44, 14);

  doc.setTextColor(17, 24, 39);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(22);
  doc.text(plain(t.heading), center, 47, { align: "center", charSpace: 1 });

  doc.setFont("helvetica", "normal");
  doc.setFontSize(13);
  doc.setTextColor(75, 85, 99);
  doc.text(plain(t.certifies), center, 68, { align: "center" });

  doc.setFont("helvetica", "bold");
  doc.setFontSize(28);
  doc.setTextColor(17, 24, 39);
  doc.text(plain(input.name.trim()), center, 84, { align: "center", maxWidth: width - 60 });

  doc.setFont("helvetica", "normal");
  doc.setFontSize(13);
  doc.setTextColor(75, 85, 99);
  doc.text(plain(t.followed), center, 98, { align: "center" });

  doc.setFont("helvetica", "bold");
  doc.setFontSize(20);
  doc.setTextColor(175, 16, 26);
  const title = doc.splitTextToSize(`« ${plain(input.courseTitle)} »`, width - 70) as string[];
  doc.text(title, center, 111, { align: "center" });

  let y = 111 + title.length * 8 + 2;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(12);
  doc.setTextColor(55, 65, 81);
  doc.text(plain(t.domain + (input.duration ? ` - ${t.duration(input.duration)}` : "")), center, y, { align: "center" });
  y += 8;
  doc.text(plain(t.result(input.good, input.total, input.percent)), center, y, { align: "center" });

  const date = new Intl.DateTimeFormat(input.locale, { day: "numeric", month: "long", year: "numeric" }).format(new Date());
  doc.setFontSize(11);
  doc.setTextColor(17, 24, 39);
  doc.text(plain(t.issued(date)), 30, 168);
  doc.text(plain(t.code(reference(input.slug))), width - 30, 168, { align: "right" });

  doc.setFontSize(8.5);
  doc.setTextColor(107, 114, 128);
  doc.text(plain(t.note), center, 184, { align: "center", maxWidth: width - 60 });

  doc.save(`attestation-saocheck-${input.slug}.pdf`);
}

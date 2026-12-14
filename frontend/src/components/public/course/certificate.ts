import { LOGO_URL } from "../../../constants/brand";

/*
 * Attestation de fin de formation d'un cours EMI, produite dans le navigateur (jsPDF, chargé à la demande).
 * Rien n'est envoyé au serveur : le nom saisi reste sur l'appareil. L'attestation le dit clairement :
 * c'est une attestation de suivi, sans contrôle d'identité, et non une certification officielle.
 * Pas de signature : aucune signature réelle n'est reproduite sur un document que personne n'a signé.
 */

export type CertificateTexts = {
  heading: [string, string];
  certifies: string;
  followed: string;
  domain: string;
  duration: (value: string) => string;
  result: (good: number, total: number, percent: number) => string;
  issued: (date: string) => string;
  code: (value: string) => string;
  note: string;
  referenceLabel: string;
  issuer: string;
  issuerRole: string;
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

type Rgb = [number, number, number];
const RED: Rgb = [175, 16, 26];
const RED_DARK: Rgb = [128, 10, 19];
const RED_LIGHT: Rgb = [206, 74, 84];
const INK: Rgb = [31, 41, 55];
const MUTED: Rgb = [107, 114, 128];
const PAPER: Rgb = [250, 249, 246];

type Doc = InstanceType<typeof import("jspdf").jsPDF>;

/** Polygone fermé à partir de points absolus (jsPDF ne dessine que des segments relatifs). */
function polygon(doc: Doc, points: [number, number][], style: "F" | "S" | "FD") {
  const [first, ...rest] = points;
  let [x, y] = first;
  const segments = rest.map(([nx, ny]) => {
    const segment: [number, number] = [nx - x, ny - y];
    [x, y] = [nx, ny];
    return segment;
  });
  doc.lines(segments, first[0], first[1], [1, 1], style, true);
}

/**
 * Texte espacé (charSpace) aligné au centre ou à droite : jsPDF ne tient pas compte de l'espacement
 * des lettres dans ses alignements, on calcule donc la largeur réelle.
 */
function spaced(doc: Doc, text: string, x: number, y: number, charSpace: number, align: "center" | "right") {
  const width = doc.getTextWidth(text) + charSpace * Math.max(0, text.length - 1);
  doc.text(text, align === "center" ? x - width / 2 : x - width, y, { charSpace });
}

/** Filet horizontal avec un losange au centre et des pointes aux extrémités. */
function ornament(doc: Doc, center: number, y: number, half: number) {
  doc.setDrawColor(...RED);
  doc.setLineWidth(0.35);
  doc.line(center - half, y, center - 4, y);
  doc.line(center + 4, y, center + half, y);
  doc.setFillColor(...PAPER);
  polygon(doc, [[center, y - 2.4], [center + 3.2, y], [center, y + 2.4], [center - 3.2, y]], "FD");
  for (const side of [-1, 1]) {
    const end = center + side * half;
    polygon(doc, [[end, y], [end - side * 9, y - 1.8], [end - side * 9, y + 1.8]], "S");
  }
}

/** Frise de losanges entrelacés (bas de l'attestation). */
function lattice(doc: Doc, center: number, y: number) {
  doc.setDrawColor(...RED);
  doc.setLineWidth(0.3);
  doc.line(center - 46, y, center - 14, y);
  doc.line(center + 14, y, center + 46, y);
  for (const dx of [-10, -5, 0, 5, 10]) {
    polygon(doc, [[center + dx, y - 3], [center + dx + 4, y], [center + dx, y + 3], [center + dx - 4, y]], "S");
  }
}

/** Bandeau vertical à motifs et sceau à rubans, à gauche de l'attestation. */
function band(doc: Doc, height: number) {
  const x = 20;
  const width = 30;
  const center = x + width / 2;
  doc.setFillColor(...RED);
  doc.rect(x, 0, width, height, "F");
  // Motif géométrique : chevrons et filets clairs.
  doc.setDrawColor(...RED_LIGHT);
  doc.setLineWidth(0.25);
  doc.line(x + 2.5, 0, x + 2.5, height);
  doc.line(x + width - 2.5, 0, x + width - 2.5, height);
  for (let y = -6; y < height + 6; y += 9) {
    doc.line(x + 2.5, y, center, y + 6);
    doc.line(center, y + 6, x + width - 2.5, y);
    doc.line(x + 2.5, y + 4.5, center, y + 10.5);
    doc.line(center, y + 10.5, x + width - 2.5, y + 4.5);
  }

  const cy = 96;
  // Rubans sous le sceau.
  doc.setFillColor(...PAPER);
  polygon(doc, [[center - 15, cy + 6], [center - 2, cy + 12], [center - 8, cy + 50], [center - 13, cy + 43], [center - 20, cy + 47]], "F");
  polygon(doc, [[center + 15, cy + 6], [center + 2, cy + 12], [center + 8, cy + 50], [center + 13, cy + 43], [center + 20, cy + 47]], "F");
  doc.setFillColor(...RED_DARK);
  polygon(doc, [[center - 11, cy + 10], [center - 4, cy + 13], [center - 9, cy + 44], [center - 12, cy + 40], [center - 16, cy + 42]], "F");
  polygon(doc, [[center + 11, cy + 10], [center + 4, cy + 13], [center + 9, cy + 44], [center + 12, cy + 40], [center + 16, cy + 42]], "F");

  // Sceau : couronne claire, disque rouge, anneau pointillé, inscriptions.
  doc.setFillColor(...PAPER);
  doc.circle(center, cy, 22, "F");
  doc.setFillColor(...RED);
  doc.circle(center, cy, 19.5, "F");
  doc.setDrawColor(...PAPER);
  doc.setLineWidth(0.5);
  doc.circle(center, cy, 16.5, "S");
  doc.setFillColor(...PAPER);
  for (let i = 0; i < 36; i += 1) {
    const angle = (i / 36) * Math.PI * 2;
    doc.circle(center + Math.cos(angle) * 18, cy + Math.sin(angle) * 18, 0.35, "F");
  }
  doc.setDrawColor(...RED_LIGHT);
  doc.setLineWidth(0.3);
  doc.circle(center, cy, 12.5, "S");
  doc.setTextColor(...PAPER);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10.5);
  doc.text("SAO", center, cy - 1.2, { align: "center" });
  doc.text("CHECK", center, cy + 3.6, { align: "center" });
  doc.setFont("helvetica", "normal");
  doc.setFontSize(5);
  doc.text("EMI", center, cy + 8, { align: "center", charSpace: 0.8 });
}

export async function downloadCertificate(input: CertificateInput): Promise<void> {
  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF({ orientation: "landscape", unit: "mm", format: "a4" });
  const width = 297;
  const height = 210;
  const t = input.texts;
  // Zone de texte, à droite du bandeau.
  const left = 62;
  const right = width - 14;
  const center = (left + right) / 2;

  // Papier et double cadre.
  doc.setFillColor(...PAPER);
  doc.rect(0, 0, width, height, "F");
  doc.setDrawColor(...RED);
  doc.setLineWidth(0.6);
  doc.rect(7, 7, width - 14, height - 14);
  doc.setDrawColor(200, 200, 200);
  doc.setLineWidth(0.25);
  doc.rect(10, 10, width - 20, height - 20);
  band(doc, height);

  const logo = await logoDataUrl();
  if (logo) doc.addImage(logo, "PNG", center - 20, 18, 40, 12.7);

  // Titre à empattements, sur deux lignes.
  doc.setTextColor(...INK);
  doc.setFont("times", "bold");
  doc.setFontSize(38);
  spaced(doc, plain(t.heading[0]), center, 53, 1.2, "center");
  doc.setFontSize(30);
  spaced(doc, plain(t.heading[1]), center, 67, 0.8, "center");
  ornament(doc, center, 77, 78);

  doc.setFont("times", "italic");
  doc.setFontSize(14);
  doc.setTextColor(...MUTED);
  doc.text(plain(t.certifies), center, 90, { align: "center" });

  // Nom sur une ligne pointillée.
  doc.setFont("times", "bolditalic");
  doc.setFontSize(28);
  doc.setTextColor(...INK);
  doc.text(plain(input.name.trim()), center, 107, { align: "center", maxWidth: right - left - 20 });
  doc.setDrawColor(...MUTED);
  doc.setLineWidth(0.3);
  doc.setLineDashPattern([0.4, 1.2], 0);
  doc.line(center - 78, 111, center + 78, 111);
  doc.setLineDashPattern([], 0);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9.5);
  doc.setTextColor(...INK);
  spaced(doc, plain(t.followed), center, 123, 0.4, "center");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(15);
  doc.setTextColor(...RED);
  const title = doc.splitTextToSize(plain(input.courseTitle).toUpperCase(), right - left - 30) as string[];
  title.forEach((line, index) => spaced(doc, line, center, 132 + index * 7, 0.3, "center"));

  let y = 132 + (title.length - 1) * 7 + 9;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10.5);
  doc.setTextColor(...MUTED);
  doc.text(plain(t.domain + (input.duration ? ` - ${t.duration(input.duration)}` : "")), center, y, { align: "center" });
  y += 6;
  doc.text(plain(t.result(input.good, input.total, input.percent)), center, y, { align: "center" });

  const date = new Intl.DateTimeFormat(input.locale, { day: "numeric", month: "long", year: "numeric" }).format(new Date());
  y += 10;
  doc.setFont("times", "bold");
  doc.setFontSize(12.5);
  doc.setTextColor(...INK);
  spaced(doc, plain(t.issued(date)).toUpperCase(), center, y, 0.6, "center");
  lattice(doc, center, y + 8);

  // Pied : référence à gauche, émetteur à droite (sans signature : personne n'a signé ce document).
  doc.setFont("helvetica", "bold");
  doc.setFontSize(7.5);
  doc.setTextColor(...MUTED);
  doc.text(plain(t.referenceLabel), left + 4, 183, { charSpace: 0.6 });
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9.5);
  doc.setTextColor(...INK);
  doc.text(plain(t.code(reference(input.slug)).replace(/^[^:]*:\s*/, "")), left + 4, 188.5);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.setTextColor(...INK);
  spaced(doc, plain(t.issuer), right - 6, 183, 0.8, "right");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(7.5);
  doc.setTextColor(...RED);
  spaced(doc, plain(t.issuerRole).toUpperCase(), right - 6, 188.5, 0.3, "right");

  doc.setFont("helvetica", "normal");
  doc.setFontSize(7);
  doc.setTextColor(...MUTED);
  doc.text(plain(t.note), center, 197, { align: "center", maxWidth: right - left - 10 });

  doc.save(`attestation-saocheck-${input.slug}.pdf`);
}

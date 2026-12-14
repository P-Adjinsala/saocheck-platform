import { useLanguage } from "../../context/LanguageContext";
import { useLocalized, type Localized } from "../../i18n/localized";
import type { PublicAttachment } from "../../services/publicPublications";

/*
 * Documents téléchargeables d'un rapport ou d'un cours EMI (PDF ou Word).
 * Le lien demande le fichier à l'API avec le titre choisi par la rédaction comme nom de fichier ;
 * l'API l'envoie toujours en téléchargement, jamais affiché dans le site.
 */

const content: Localized<{ title: string; intro: string; download: string; formats: Record<PublicAttachment["format"], string> }> = {
  fr: {
    title: "Documents à télécharger",
    intro: "Les fichiers de cette publication, à conserver ou à partager.",
    download: "Télécharger",
    formats: { pdf: "PDF", docx: "Word" },
  },
  en: {
    title: "Downloads",
    intro: "The files for this publication, to keep or share.",
    download: "Download",
    formats: { pdf: "PDF", docx: "Word" },
  },
  ar: {
    title: "وثائق للتحميل",
    intro: "ملفات هذا المنشور، للاحتفاظ بها أو مشاركتها.",
    download: "تحميل",
    formats: { pdf: "PDF", docx: "Word" },
  },
};

const ICONS: Record<PublicAttachment["format"], string> = { pdf: "fa-file-pdf", docx: "fa-file-word" };

function formatSize(bytes: number, language: string): string {
  const number = new Intl.NumberFormat(language, { maximumFractionDigits: 1 });
  const [kilo, mega] = language === "fr" ? ["Ko", "Mo"] : ["KB", "MB"];
  if (bytes < 1024 * 1024) return `${number.format(Math.max(1, Math.round(bytes / 1024)))} ${kilo}`;
  return `${number.format(bytes / (1024 * 1024))} ${mega}`;
}

const downloadUrl = (item: PublicAttachment) => `${item.url}?name=${encodeURIComponent(item.name)}`;

export default function DownloadList({ items, className = "" }: { items?: PublicAttachment[]; className?: string }) {
  const c = useLocalized(content);
  const { language } = useLanguage();
  if (!items?.length) return null;
  return (
    <section aria-labelledby="documents-titre" className={className}>
      <div className="flex items-center gap-3">
        <span aria-hidden="true" className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand-red text-white shadow-md shadow-brand-red/25">
          <i className="fa-solid fa-file-arrow-down" />
        </span>
        <div>
          <h2 id="documents-titre" className="font-display text-lg font-bold text-gray-900">
            {c.title}
          </h2>
          <p className="text-sm text-gray-500">{c.intro}</p>
        </div>
      </div>
      <ul className="mt-5 grid gap-3 sm:grid-cols-2">
        {items.map((item) => (
          <li key={item.url}>
            <a
              href={downloadUrl(item)}
              download
              className="group flex h-full items-center gap-4 rounded-lg bg-gray-50 p-4 ring-1 ring-gray-200 transition duration-300 hover:-translate-y-0.5 hover:bg-white hover:shadow-lg"
            >
              <span
                aria-hidden="true"
                className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-white text-xl text-gray-700 shadow-sm ring-1 ring-gray-200 transition group-hover:bg-brand-red group-hover:text-white group-hover:ring-brand-red"
              >
                <i className={`fa-solid ${ICONS[item.format]}`} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="line-clamp-2 block font-display text-sm font-bold text-gray-900 group-hover:text-brand-red">{item.name}</span>
                <span className="mt-0.5 block text-[0.6875rem] font-semibold uppercase tracking-wider text-gray-500">
                  {c.formats[item.format]} · {formatSize(item.size, language)}
                </span>
              </span>
              <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold text-gray-700 ring-1 ring-gray-300 transition group-hover:bg-gray-900 group-hover:text-white group-hover:ring-gray-900">
                <i className="fa-solid fa-download text-[0.625rem]" aria-hidden="true" />
                <span className="hidden sm:inline">{c.download}</span>
              </span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}

import { useState } from "react";
import { useLanguage } from "../../context/LanguageContext";
import type { Localized } from "../../i18n/localized";
import { parseVideoUrl } from "../../utils/richMedia";

/*
 * Vidéo d'un cours ou d'un article.
 * Le lecteur externe (YouTube en mode sans cookie, Vimeo, Dailymotion) n'est chargé qu'au clic :
 * la page reste légère sur une connexion mobile lente, et rien n'est envoyé à la plateforme avant ce clic.
 * Un fichier .mp4 ou .webm est lu par le navigateur ; une autre adresse devient un lien.
 */

const labels: Localized<{ play: (title: string) => string; open: (provider: string) => string; notice: (provider: string) => string; video: string }> = {
  fr: {
    play: (title) => `Lire la vidéo : ${title}`,
    open: (provider) => `Voir sur ${provider}`,
    notice: (provider) => `La vidéo est hébergée sur ${provider}. Elle se charge quand vous cliquez.`,
    video: "Vidéo",
  },
  en: {
    play: (title) => `Play the video: ${title}`,
    open: (provider) => `Watch on ${provider}`,
    notice: (provider) => `This video is hosted on ${provider}. It loads when you click.`,
    video: "Video",
  },
  ar: {
    play: (title) => `تشغيل الفيديو: ${title}`,
    open: (provider) => `المشاهدة على ${provider}`,
    notice: (provider) => `هذا الفيديو مستضاف على ${provider}، ويُحمَّل عند النقر.`,
    video: "فيديو",
  },
};

export default function VideoFigure({ url, caption }: { url: string; caption: string }) {
  const { language } = useLanguage();
  const t = labels[language];
  const [playing, setPlaying] = useState(false);
  const source = parseVideoUrl(url);
  const title = caption || t.video;

  if (!source) return null;

  if (source.kind === "link") {
    return (
      <figure className="my-6">
        <a href={source.url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-4 rounded-lg bg-gray-50 p-4 ring-1 ring-gray-200 hover:bg-white hover:shadow-md">
          <span aria-hidden="true" className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-gray-900 text-white">
            <i className="fa-solid fa-play" />
          </span>
          <span>
            <span className="block font-semibold text-gray-900">{title}</span>
            <span className="text-xs text-gray-500">{t.open(source.provider)}</span>
          </span>
        </a>
      </figure>
    );
  }

  return (
    <figure className="my-6">
      <div className="relative aspect-video overflow-hidden rounded-lg bg-gray-900">
        {source.kind === "file" ? (
          <video src={source.url} controls preload="metadata" className="h-full w-full" aria-label={title} />
        ) : playing ? (
          <iframe
            src={`${source.embedUrl}${source.embedUrl.includes("?") ? "&" : "?"}autoplay=1`}
            title={title}
            className="absolute inset-0 h-full w-full"
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
            allowFullScreen
            referrerPolicy="strict-origin-when-cross-origin"
          />
        ) : (
          <button
            type="button"
            onClick={() => setPlaying(true)}
            className="group absolute inset-0 flex h-full w-full flex-col items-center justify-center gap-4 bg-gradient-to-br from-gray-900 via-gray-800 to-gray-700 p-6 text-center text-white"
          >
            <span className="sr-only">{t.play(title)}</span>
            <span aria-hidden="true" className="flex h-16 w-16 items-center justify-center rounded-full bg-white text-gray-900 shadow-xl transition duration-300 group-hover:scale-110">
              <i className="fa-solid fa-play ms-1 text-xl" />
            </span>
            <span aria-hidden="true" className="max-w-lg font-display text-lg font-bold leading-6">
              {title}
            </span>
            <span aria-hidden="true" className="text-xs text-white/70">
              {t.notice(source.provider)}
            </span>
          </button>
        )}
      </div>
      <figcaption className="mt-2 flex flex-wrap items-center justify-between gap-2 text-sm text-gray-500">
        <span>{caption}</span>
        {source.kind === "embed" && (
          <a href={source.url} target="_blank" rel="noopener noreferrer" className="font-semibold text-gray-600 underline underline-offset-2 hover:text-gray-900">
            {t.open(source.provider)}
          </a>
        )}
      </figcaption>
    </figure>
  );
}

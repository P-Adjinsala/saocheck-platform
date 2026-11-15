import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { LOGO_URL } from "../../constants/brand";
import { ROUTES } from "../../constants/editorial";
import { activeSocials, contactInfo } from "../../data/contactInfo";
import { useLocalized } from "../../i18n/localized";
import { api } from "../../services/api";
import { useTr } from "../editor/useTr";
import { Reveal } from "./motion";

/**
 * Pied de page du portail public (cahier, section 50).
 * Appel à l'action, abonnement (optionnel), marque, colonnes de liens,
 * coordonnées et réseaux, puis barre légale avec retour en haut.
 */

const SOCIAL_ICONS: Record<string, string> = {
  facebook: "fa-brands fa-facebook-f",
  x: "fa-brands fa-x-twitter",
  linkedin: "fa-brands fa-linkedin-in",
  youtube: "fa-brands fa-youtube",
  instagram: "fa-brands fa-instagram",
  whatsapp: "fa-brands fa-whatsapp",
};

const COLUMNS = [
  {
    key: "portal.footer.colSaoCheck",
    title: "SaoCheck",
    links: [
      { key: "portal.footer.about", label: "À propos", to: ROUTES.aPropos },
      { key: "portal.footer.wenaklabs", label: "WenakLabs", to: ROUTES.saocheckWenaklabs },
      { key: "portal.footer.team", label: "Équipe éditoriale", to: ROUTES.equipe },
      { key: "portal.footer.contact", label: "Contact", to: ROUTES.contact },
    ],
  },
  {
    key: "portal.footer.colTransparency",
    title: "Transparence",
    links: [
      { key: "portal.footer.methodology", label: "Méthodologie", to: ROUTES.methodologie },
      { key: "portal.footer.sources", label: "Sources", to: ROUTES.sources },
      { key: "portal.footer.independence", label: "Indépendance éditoriale", to: ROUTES.principes },
      { key: "portal.footer.funding", label: "Financement", to: ROUTES.financement },
      { key: "portal.footer.corrections", label: "Corrections", to: ROUTES.corrections },
    ],
  },
  {
    key: "portal.footer.colContent",
    title: "Contenus",
    links: [
      { key: "portal.footer.verifications", label: "Vérifications", to: ROUTES.verifications },
      { key: "portal.footer.verdicts", label: "Nos verdicts", to: ROUTES.verdicts },
      { key: "portal.footer.education", label: "Éducation aux médias", to: ROUTES.education },
      { key: "portal.footer.activities", label: "Activités", to: ROUTES.activites },
    ],
  },
  {
    key: "portal.footer.colParticipate",
    title: "Participer",
    links: [
      { key: "portal.footer.submit", label: "Soumettre une information", to: ROUTES.soumettre },
      { key: "portal.footer.suggest", label: "Proposer un sujet", to: ROUTES.proposerSujet },
      { key: "portal.footer.reportError", label: "Signaler une erreur", to: ROUTES.signalerErreur },
    ],
  },
];

const LEGAL = [
  { key: "portal.footer.press", label: "Presse & partenariats", to: ROUTES.presse },
  { key: "portal.footer.legal", label: "Mentions légales", to: ROUTES.mentionsLegales },
  { key: "portal.footer.privacy", label: "Politique de confidentialité", to: ROUTES.confidentialite },
];

function Newsletter({ tr }: { tr: (key: string, fallback: string) => string }) {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "success" | "error">("idle");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("sending");
    try {
      await api.post("/public/newsletter", { email });
      setStatus("success");
      setEmail("");
    } catch (error) {
      console.error("Erreur lors de l'abonnement :", error);
      setStatus("error");
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mt-6 max-w-sm">
      <label htmlFor="newsletter-email" className="text-sm font-bold text-gray-900">
        {tr("portal.footer.newsletterTitle", "Recevoir nos vérifications")}
      </label>
      <div className="mt-2 flex items-center rounded-full bg-white p-1 ring-1 ring-gray-200 transition focus-within:ring-gray-400">
        <input
          id="newsletter-email"
          type="email"
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder={tr("portal.footer.newsletterPlaceholder", "Votre adresse e-mail")}
          className="min-w-0 flex-1 bg-transparent px-4 text-sm text-gray-900 outline-none placeholder:text-gray-400"
        />
        <button
          type="submit"
          disabled={status === "sending"}
          aria-label={tr("portal.footer.subscribe", "S'abonner")}
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-red text-white transition hover:opacity-90 disabled:opacity-60"
        >
          <i
            className={`fa-solid ${status === "sending" ? "fa-circle-notch animate-spin" : "fa-arrow-right"} text-xs`}
            aria-hidden="true"
          />
        </button>
      </div>
      <p className="mt-2 text-xs text-gray-500">
        {status === "success" ? (
          <span role="status" className="font-semibold text-green-700">
            {tr("portal.footer.newsletterOk", "Merci, votre abonnement est enregistré.")}
          </span>
        ) : status === "error" ? (
          <span role="alert" className="font-semibold text-brand-red">
            {tr("portal.footer.newsletterError", "L'abonnement a échoué. Réessayez plus tard.")}
          </span>
        ) : (
          <>
            {tr("portal.footer.newsletterNote", "Votre adresse sert uniquement à cet envoi.")}{" "}
            <Link to={ROUTES.confidentialite} className="underline hover:text-brand-red">
              {tr("portal.footer.privacy", "Politique de confidentialité")}
            </Link>
          </>
        )}
      </p>
    </form>
  );
}

export default function PublicFooter() {
  const tr = useTr();
  const address = useLocalized(contactInfo.address);
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-outline-variant bg-surface-container-highest">
      {/* Appel à l'action */}
      <div className="mx-auto max-w-[100rem] px-5 pt-16 lg:px-[2.375rem]">
        <Reveal>
          <div className="relative overflow-hidden rounded-xl bg-white p-8 shadow-xl shadow-gray-900/5 ring-1 ring-gray-200 sm:p-10 lg:flex lg:items-center lg:gap-10 lg:p-12">
            <span
              className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full border-[1.125rem] border-gray-100"
              aria-hidden="true"
            />
            <span className="pointer-events-none absolute -bottom-20 right-40 h-40 w-40 rounded-full bg-gray-100" aria-hidden="true" />

            {/* Loupe animée qui « scanne » */}
            <div className="relative mb-6 flex h-20 w-20 shrink-0 items-center justify-center lg:mb-0" aria-hidden="true">
              <span className="pt-pulse-ring absolute inset-2 rounded-xl border-2 border-brand-red/30" />
              <span className="relative flex h-20 w-20 items-center justify-center overflow-hidden rounded-xl bg-gray-100 text-3xl text-gray-700">
                <i className="fa-solid fa-magnifying-glass" />
                <span className="pt-scan absolute inset-x-0 top-0 h-6 bg-gradient-to-b from-transparent via-brand-red/25 to-transparent" />
              </span>
            </div>

            <div className="relative flex-1">
              <h2 className="font-display text-2xl font-extrabold tracking-tight text-gray-900 sm:text-3xl">
                {tr("portal.footer.ctaTitle", "Une information vous semble douteuse ?")}
              </h2>
              <p className="mt-2 max-w-xl text-sm leading-6 text-gray-600 sm:text-base">
                {tr(
                  "portal.footer.ctaText",
                  "Envoyez-la à l'équipe SaoCheck. Nous l'examinons et publions le résultat si elle est vérifiée.",
                )}
              </p>
            </div>

            <div className="relative mt-6 flex flex-wrap gap-3 lg:mt-0">
              <Link
                to={ROUTES.soumettre}
                className="pt-shine group inline-flex items-center gap-3 rounded-full bg-brand-red py-1.5 pl-6 pr-1.5 text-sm font-bold text-white shadow-lg shadow-brand-red/25 transition duration-300 hover:-translate-y-0.5"
              >
                {tr("portal.footer.ctaSubmit", "Soumettre une information")}
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-brand-red transition-transform duration-300 group-hover:translate-x-0.5">
                  <i className="fa-solid fa-arrow-right text-xs" aria-hidden="true" />
                </span>
              </Link>
              <Link
                to={ROUTES.signalerErreur}
                className="inline-flex items-center gap-2 rounded-full px-5 py-3 text-sm font-bold text-gray-700 ring-1 ring-gray-300 transition hover:bg-gray-50 hover:ring-gray-400"
              >
                <i className="fa-regular fa-flag text-xs" aria-hidden="true" />
                {tr("portal.footer.ctaError", "Signaler une erreur")}
              </Link>
            </div>
          </div>
        </Reveal>
      </div>

      {/* Colonnes */}
      <div className="mx-auto max-w-[100rem] px-5 py-16 lg:px-[2.375rem]">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-3">
            <Link to={ROUTES.home} className="inline-block" aria-label={tr("portal.header.home", "SaoCheck, accueil")}>
              <img src={LOGO_URL} alt="SaoCheck" className="h-11 w-auto" />
            </Link>
            <p className="mt-5 font-display text-lg font-extrabold leading-snug">
              <span className="block text-brand-red">{tr("portal.footer.tagline1", "Vérifier l'information.")}</span>
              <span className="block text-gray-500">{tr("portal.footer.tagline2", "Comprendre la désinformation.")}</span>
            </p>
            <p className="mt-4 max-w-sm text-sm leading-6 text-gray-600">
              {tr(
                "portal.footer.description",
                "Initiative de WenakLabs, SaoCheck vérifie les faits, lutte contre la désinformation et promeut l'éducation aux médias et à l'information au Tchad.",
              )}
            </p>
            {contactInfo.newsletter && <Newsletter tr={tr} />}
          </div>

          <div className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-4 lg:col-span-6">
            {COLUMNS.map((column) => (
              <nav key={column.key} aria-label={tr(column.key, column.title)}>
                <h2 className="font-display text-base font-bold text-gray-900">{tr(column.key, column.title)}</h2>
                <ul className="mt-4 space-y-3 text-sm">
                  {column.links.map((link) => (
                    <li key={link.to}>
                      <Link
                        to={link.to}
                        className="group inline-flex items-center gap-1.5 text-gray-600 transition-colors hover:text-brand-red"
                      >
                        <span className="h-px w-0 bg-brand-red transition-all duration-300 group-hover:w-3" aria-hidden="true" />
                        {tr(link.key, link.label)}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>

          <div className="lg:col-span-3">
            <h2 className="font-display text-base font-bold text-gray-900">{tr("portal.footer.contactTitle", "Nous joindre")}</h2>
            <ul className="mt-4 space-y-3 text-sm">
              <li className="flex gap-3 text-gray-600">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-gray-500 ring-1 ring-gray-200">
                  <i className="fa-solid fa-location-dot text-xs" aria-hidden="true" />
                </span>
                <span className="pt-1">{address.join(" ")}</span>
              </li>
              <li>
                <a
                  href={`mailto:${contactInfo.email}`}
                  className="group flex items-center gap-3 text-gray-600 transition hover:text-brand-red"
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-gray-500 ring-1 ring-gray-200 transition group-hover:bg-brand-red group-hover:text-white">
                    <i className="fa-solid fa-envelope text-xs" aria-hidden="true" />
                  </span>
                  <span className="break-all">{contactInfo.email}</span>
                </a>
              </li>
              {contactInfo.phone && (
                <li>
                  <a
                    href={`tel:${contactInfo.phone.replace(/\s/g, "")}`}
                    className="group flex items-center gap-3 text-gray-600 transition hover:text-brand-red"
                  >
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-gray-500 ring-1 ring-gray-200 transition group-hover:bg-brand-red group-hover:text-white">
                      <i className="fa-solid fa-phone text-xs" aria-hidden="true" />
                    </span>
                    {contactInfo.phone}
                  </a>
                </li>
              )}
            </ul>

            {contactInfo.mapEmbedUrl && (
              <div className="mt-5 overflow-hidden rounded-lg ring-1 ring-gray-200">
                <iframe
                  title={tr("portal.footer.map", "Carte de localisation de SaoCheck")}
                  src={contactInfo.mapEmbedUrl}
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  className="h-36 w-full"
                />
              </div>
            )}

            {activeSocials.length > 0 && (
              <div className="mt-6">
                <p className="text-sm font-bold text-gray-900">{tr("portal.footer.follow", "Suivez-nous")}</p>
                <ul className="mt-3 flex flex-wrap gap-2">
                  {activeSocials.map((social) => (
                    <li key={social.platform}>
                      <a
                        href={social.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`SaoCheck ${tr("portal.footer.on", "sur")} ${social.label}`}
                        title={social.label}
                        className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-gray-600 ring-1 ring-gray-200 transition duration-300 hover:-translate-y-1 hover:bg-brand-red hover:text-white hover:ring-brand-red"
                      >
                        <i className={SOCIAL_ICONS[social.platform] ?? "fa-solid fa-link"} aria-hidden="true" />
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Barre légale */}
      <div className="border-t border-outline-variant bg-brand-light">
        <div className="mx-auto flex max-w-[100rem] flex-col items-center gap-4 px-5 py-5 text-xs text-gray-700 lg:flex-row lg:justify-between lg:px-[2.375rem]">
          <nav aria-label={tr("portal.footer.legalNav", "Informations légales")}>
            {/* Séparateurs rouges entre les liens, comme sur la version d'origine (bordure : stable quel que soit le sens du texte) */}
            <ul className="flex flex-wrap items-center justify-center gap-y-2 [&>li+li]:ml-4 [&>li+li]:border-l [&>li+li]:border-brand-red [&>li+li]:pl-4 [&>li]:leading-3">
              {LEGAL.map((link) => (
                <li key={link.to}>
                  <Link to={link.to} className="transition-colors hover:text-brand-red">
                    {tr(link.key, link.label)}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <div className="flex items-center gap-4 lg:pr-20">
            <p>
              © {year} SaoCheck · {tr("portal.footer.rights", "une initiative de WenakLabs. Tous droits réservés.")}
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}

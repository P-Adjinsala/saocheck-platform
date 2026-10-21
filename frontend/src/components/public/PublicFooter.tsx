import { Fragment, useState } from "react";
import type { FormEvent } from "react";
import { Link } from "react-router-dom";
import { LOGO_URL } from "../../constants/brand";
import { ROUTES } from "../../constants/editorial";
import { activeSocials, contactInfo } from "../../data/contactInfo";
import SocialIcon from "../ui/SocialIcon";
import { api } from "../../services/api";

/**
 * Pied de page commun du portail public SaoCheck (cahier, section 50).
 * Bandeau d'abonnement (optionnel), marque et description, colonnes de liens,
 * coordonnées et carte (optionnelle), puis barre sombre avec liens légaux et copyright.
 */

const linkClass = "text-gray-600 transition-colors hover:text-brand-red";

const columns = [
  {
    title: "SaoCheck",
    links: [
      { label: "À propos", to: ROUTES.aPropos },
      { label: "WenakLabs", to: ROUTES.saocheckWenaklabs },
      { label: "Contact", to: ROUTES.contact },
    ],
  },
  {
    title: "Transparence",
    links: [
      { label: "Méthodologie", to: ROUTES.methodologie },
      { label: "Sources", to: ROUTES.sources },
      { label: "Indépendance éditoriale", to: ROUTES.principes },
      { label: "Financement", to: ROUTES.financement },
      { label: "Corrections", to: ROUTES.corrections },
    ],
  },
  {
    title: "Contenus",
    links: [
      { label: "Vérifications", to: ROUTES.verifications },
      { label: "Éducation aux médias", to: ROUTES.education },
      { label: "Activités", to: ROUTES.activites },
    ],
  },
  {
    title: "Participer",
    links: [
      { label: "Soumettre une information", to: ROUTES.soumettre },
      { label: "Proposer un sujet", to: ROUTES.proposerSujet },
      { label: "Signaler une erreur", to: ROUTES.signalerErreur },
    ],
  },
];

const legalLinks = [
  { label: "Presse & partenariats", to: ROUTES.presse },
  { label: "Mentions légales", to: ROUTES.mentionsLegales },
  { label: "Politique de confidentialité", to: ROUTES.confidentialite },
];

/* Bandeau d'abonnement : affiché seulement si contactInfo.newsletter est à true */
function NewsletterBand() {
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
    <div className="border-b border-gray-200">
      <div className="flex w-full flex-col gap-4 px-6 py-8 lg:flex-row lg:items-center lg:gap-10 lg:px-[1cm]">
        <h2 className="font-display text-xl font-bold text-gray-900">S'abonner</h2>
        <p className="max-w-md flex-1 text-sm leading-6 text-gray-600">
          Recevez les dernières vérifications et ressources de SaoCheck.
          <span className="block text-xs text-gray-500">
            Votre adresse sert uniquement à cet envoi.{" "}
            <Link to={ROUTES.confidentialite} className="underline">
              Politique de confidentialité
            </Link>
          </span>
        </p>

        <form onSubmit={handleSubmit} className="w-full lg:max-w-md">
          <div className="flex overflow-hidden rounded-md bg-white">
            <label htmlFor="newsletter-email" className="sr-only">
              Adresse e-mail
            </label>
            <input
              id="newsletter-email"
              type="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="Votre adresse e-mail"
              className="min-w-0 flex-1 bg-transparent px-4 py-3 text-sm outline-none placeholder:text-gray-500"
            />
            <button
              type="submit"
              disabled={status === "sending"}
              aria-label="S'abonner"
              className="flex w-12 shrink-0 items-center justify-center bg-brand-red text-white transition-opacity hover:opacity-90 disabled:opacity-60"
            >
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M5 12h14M13 6l6 6-6 6" />
              </svg>
            </button>
          </div>
          {status === "success" && (
            <p role="status" className="mt-2 text-xs text-green-700">Merci, votre abonnement est enregistré.</p>
          )}
          {status === "error" && (
            <p role="alert" className="mt-2 text-xs text-red-700">L'abonnement a échoué. Réessayez plus tard.</p>
          )}
        </form>
      </div>
    </div>
  );
}

export default function PublicFooter() {
  return (
    <footer className="border-t border-outline-variant bg-surface-container-highest">
      {contactInfo.newsletter && <NewsletterBand />}

      <div className="w-full px-6 py-14 lg:px-[1cm]">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-14">
          {/* Marque et description */}
          <div className="lg:col-span-3">
            <Link to={ROUTES.home} className="inline-block">
              <img src={LOGO_URL} alt="SaoCheck" className="h-10 w-auto" />
            </Link>

            <p className="mt-4 font-display text-base font-bold leading-6 text-brand-red">
              <span className="block">Vérifier l'information.</span>
              <span className="block">Comprendre la désinformation.</span>
            </p>

            <hr className="mt-5 w-32 border-t-2 border-gray-900" />

            <p className="mt-5 max-w-xs text-sm leading-6 text-gray-600">
              Initiative de WenakLabs, SaoCheck vérifie les faits, lutte contre
              la désinformation et promeut l'éducation aux médias et à
              l'information au Tchad.
            </p>
          </div>

          {/* Colonnes de liens et encadré */}
          <div className="lg:col-span-6">
            <div className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-4">
              {columns.map((column) => (
                <nav key={column.title} aria-label={column.title}>
                  <h2 className="font-display text-base font-bold text-gray-900">
                    {column.title}
                  </h2>
                  <ul className="mt-4 space-y-2.5 text-sm">
                    {column.links.map((link) => (
                      <li key={link.label} className="flex items-start gap-2">
                        <span
                          aria-hidden="true"
                          className="mt-2 h-1 w-1 shrink-0 rounded-full bg-gray-400"
                        />
                        <Link to={link.to} className={linkClass}>
                          {link.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </nav>
              ))}
            </div>

            <Link
              to={ROUTES.soumettre}
              className="mt-10 flex items-center justify-center rounded-md border-2 border-gray-900 px-5 py-3.5 text-center text-sm font-semibold text-gray-900 transition-colors hover:border-brand-red hover:text-brand-red"
            >
              Une information vous semble douteuse ? Soumettez-la à l'équipe SaoCheck.
            </Link>
          </div>

          {/* Contact et carte */}
          <div className="lg:col-span-3">
            <h2 className="font-display text-base font-bold text-gray-900">Contact</h2>
            <dl className="mt-4 space-y-4 text-sm">
              <div>
                <dt className="font-semibold text-gray-900">Adresse</dt>
                <dd className="mt-0.5 text-gray-600">{contactInfo.address.join(" ")}</dd>
              </div>
              <div>
                <dt className="font-semibold text-gray-900">E-mail</dt>
                <dd className="mt-0.5">
                  <a href={`mailto:${contactInfo.email}`} className={`${linkClass} break-all`}>
                    {contactInfo.email}
                  </a>
                </dd>
              </div>
              {contactInfo.phone && (
                <div>
                  <dt className="font-semibold text-gray-900">Téléphone</dt>
                  <dd className="mt-0.5">
                    <a href={`tel:${contactInfo.phone.replace(/\s/g, "")}`} className={linkClass}>
                      {contactInfo.phone}
                    </a>
                  </dd>
                </div>
              )}
            </dl>

            {contactInfo.mapEmbedUrl && (
              <div className="mt-6 overflow-hidden rounded-2xl border border-gray-200">
                <iframe
                  title="Carte de localisation de SaoCheck"
                  src={contactInfo.mapEmbedUrl}
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  className="h-40 w-full"
                />
              </div>
            )}

            {/* Réseaux sociaux : seuls les comptes renseignés dans data/contactInfo.ts s'affichent */}
            {activeSocials.length > 0 && (
              <div className="mt-6">
                <h3 className="text-sm font-semibold text-gray-900">Suivez-nous</h3>
                <ul className="mt-3 flex flex-wrap gap-2">
                  {activeSocials.map((social) => (
                    <li key={social.platform}>
                      <a
                        href={social.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`SaoCheck sur ${social.label}`}
                        title={social.label}
                        className="flex h-10 w-10 items-center justify-center rounded-lg border border-gray-300 bg-white text-gray-700 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-brand-red hover:bg-brand-red hover:text-white"
                      >
                        <SocialIcon platform={social.platform} />
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Barre sombre : liens légaux et copyright */}
      <div className="border-t border-outline-variant bg-brand-light text-xs text-gray-700">
        <div className="flex w-full flex-col items-center gap-3 px-6 py-5 text-center lg:flex-row lg:justify-between lg:px-[1cm] lg:text-left">
          <nav aria-label="Informations légales">
            <ul className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 lg:justify-start">
              {legalLinks.map((link, index) => (
                <Fragment key={link.label}>
                  {index > 0 && (
                    <li aria-hidden="true">
                      <span className="block h-3 w-px bg-brand-red" />
                    </li>
                  )}
                  <li>
                    <Link to={link.to} className="transition-colors hover:text-brand-red">
                      {link.label}
                    </Link>
                  </li>
                </Fragment>
              ))}
            </ul>
          </nav>

          <p>© 2026 SaoCheck, une initiative de WenakLabs. Tous droits réservés.</p>
        </div>
      </div>
    </footer>
  );
}

import { useState } from "react";
import type { FormEvent, ReactNode } from "react";
import { Link, useSearchParams } from "react-router-dom";
import PublicLayout from "../../components/public/PublicLayout";
import { ROUTES } from "../../constants/editorial";
import { activeSocials, contactInfo } from "../../data/contactInfo";
import { api } from "../../services/api";

type ContactStatus = "idle" | "sending" | "success" | "error";

// Catégories de demande (cahier, section 43) : le formulaire oriente vers la bonne équipe.
const CATEGORIES = [
  { key: "editorial", label: "Contact éditorial" },
  { key: "institutionnel", label: "Contact institutionnel" },
  { key: "partenariat", label: "Partenariat" },
  { key: "formation", label: "Formation" },
  { key: "signalement", label: "Signaler une information douteuse" },
  { key: "correction", label: "Signaler une erreur dans une vérification" },
] as const;

interface ContactForm {
  name: string;
  email: string;
  category: string;
  subject: string;
  message: string;
  website: string; // champ piège anti-spam : doit rester vide
}

const initialForm: ContactForm = {
  name: "",
  email: "",
  category: "",
  subject: "",
  message: "",
  website: "",
};

const fieldClass =
  "w-full rounded-md border border-transparent bg-gray-100 px-4 py-3 text-sm text-gray-900 placeholder:text-gray-500 outline-none transition focus:border-brand-red focus:bg-white focus:ring-2 focus:ring-brand-red/20";

/* Icônes blanches en SVG pour la carte rouge */
function Icon({ children }: { children: ReactNode }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="mt-0.5 h-5 w-5 shrink-0 text-white"
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}
const PinIcon = () => (
  <Icon>
    <path d="M12 21s7-6.2 7-11a7 7 0 1 0-14 0c0 4.8 7 11 7 11Z" />
    <circle cx="12" cy="10" r="2.5" />
  </Icon>
);
const MailIcon = () => (
  <Icon>
    <rect x="3" y="5" width="18" height="14" rx="2" />
    <path d="m3 7 9 6 9-6" />
  </Icon>
);
const PhoneIcon = () => (
  <Icon>
    <path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2Z" />
  </Icon>
);
const ChatIcon = () => (
  <Icon>
    <path d="M21 12a8 8 0 0 1-11.5 7.2L4 21l1.8-5.5A8 8 0 1 1 21 12Z" />
  </Icon>
);

export default function ContactPage() {
  // Les liens du type /contact?motif=partenariat préchoisissent le motif de la demande.
  const [searchParams] = useSearchParams();
  const motif = searchParams.get("motif") ?? "";
  const [form, setForm] = useState<ContactForm>({
    ...initialForm,
    category: CATEGORIES.some((item) => item.key === motif) ? motif : "",
  });
  const [status, setStatus] = useState<ContactStatus>("idle");

  function updateField<K extends keyof ContactForm>(
    field: K,
    value: ContactForm[K],
  ) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    // Un robot a rempli le champ piège : on feint le succès sans rien envoyer.
    if (form.website) {
      setStatus("success");
      setForm(initialForm);
      return;
    }

    setStatus("sending");

    try {
      const { website: _website, ...payload } = form;
      await api.post("/contact", payload);
      setStatus("success");
      setForm(initialForm);
    } catch (error) {
      console.error("Erreur lors de l'envoi du message :", error);
      setStatus("error");
    }
  }

  return (
    <PublicLayout>
      <main className="bg-gray-100 px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
        <div className="relative mx-auto max-w-4xl">
          {/* Carte rouge : coordonnées, en léger décalage sur la carte du formulaire */}
          <aside className="relative z-10 bg-brand-red p-8 text-white shadow-xl lg:absolute lg:-left-12 lg:top-10 lg:w-72">
            <h1 className="font-display text-2xl font-bold tracking-tight">
              Nous contacter
            </h1>

            <ul className="mt-8 space-y-5 text-sm leading-6">
              <li className="flex items-start gap-3">
                <PinIcon />
                <span>{contactInfo.address.join(" ")}</span>
              </li>
              <li className="flex items-start gap-3">
                <MailIcon />
                <a href={`mailto:${contactInfo.email}`} className="break-all hover:underline">
                  {contactInfo.email}
                </a>
              </li>
              {contactInfo.phone && (
                <li className="flex items-start gap-3">
                  <PhoneIcon />
                  <a href={`tel:${contactInfo.phone.replace(/\s/g, "")}`} className="hover:underline">
                    {contactInfo.phone}
                  </a>
                </li>
              )}
              {contactInfo.whatsapp && (
                <li className="flex items-start gap-3">
                  <ChatIcon />
                  <a
                    href={contactInfo.whatsapp}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:underline"
                  >
                    WhatsApp
                  </a>
                </li>
              )}
            </ul>

            {activeSocials.length > 0 && (
              <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-1 text-sm font-semibold">
                {activeSocials.map((social) => (
                  <li key={social.label}>
                    <a
                      href={social.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:underline"
                    >
                      {social.label}
                    </a>
                  </li>
                ))}
              </ul>
            )}

            <div className="mt-8 border-t border-white/30 pt-5 text-sm leading-6">
              <p className="font-semibold">Une information à vérifier ?</p>
              <Link
                to={ROUTES.soumettre}
                className="mt-1 inline-block underline underline-offset-2 hover:opacity-90"
              >
                Soumettre une information
              </Link>
            </div>
          </aside>

          {/* Carte blanche : formulaire */}
          <section
            aria-labelledby="contact-form-title"
            className="bg-white px-6 py-10 shadow-lg sm:px-10 lg:min-h-[560px] lg:pl-[19rem] lg:pr-12"
          >
            <h2
              id="contact-form-title"
              className="font-display text-2xl font-bold tracking-tight text-gray-900"
            >
              Écrivez-nous
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              N'hésitez pas à nous écrire via le formulaire ci-dessous, en
              choisissant le motif de votre demande.
            </p>

            {status === "success" && (
              <div role="status" className="mt-6 rounded-md bg-green-50 p-4 text-sm leading-6 text-green-800">
                Merci pour votre message. L'équipe de SaoCheck l'examinera.
              </div>
            )}
            {status === "error" && (
              <div role="alert" className="mt-6 rounded-md bg-red-50 p-4 text-sm text-red-800">
                L'envoi du message a échoué. Vérifiez votre connexion et
                réessayez.
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-7 space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="contact-name" className="sr-only">Nom complet</label>
                  <input
                    id="contact-name"
                    name="name"
                    type="text"
                    autoComplete="name"
                    required
                    value={form.name}
                    onChange={(event) => updateField("name", event.target.value)}
                    placeholder="Votre nom"
                    className={fieldClass}
                  />
                </div>
                <div>
                  <label htmlFor="contact-email" className="sr-only">Adresse e-mail</label>
                  <input
                    id="contact-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    required
                    value={form.email}
                    onChange={(event) => updateField("email", event.target.value)}
                    placeholder="Votre adresse e-mail"
                    className={fieldClass}
                  />
                </div>
              </div>

              <div>
                <label htmlFor="contact-category" className="sr-only">Motif de votre demande</label>
                <select
                  id="contact-category"
                  name="category"
                  required
                  value={form.category}
                  onChange={(event) => updateField("category", event.target.value)}
                  className={fieldClass}
                >
                  <option value="" disabled>
                    Motif de votre demande
                  </option>
                  {CATEGORIES.map((item) => (
                    <option key={item.key} value={item.key}>
                      {item.label}
                    </option>
                  ))}
                </select>

                {form.category === "signalement" && (
                  <p className="mt-2 text-xs leading-5 text-gray-600">
                    Pour transmettre une publication à vérifier, utilisez
                    plutôt le{" "}
                    <Link to={ROUTES.soumettre} className="font-semibold text-brand-red underline">
                      formulaire de soumission
                    </Link>
                    .
                  </p>
                )}
                {form.category === "correction" && (
                  <p className="mt-2 text-xs leading-5 text-gray-600">
                    Pour signaler une erreur dans un article, utilisez
                    plutôt la page{" "}
                    <Link to={ROUTES.signalerErreur} className="font-semibold text-brand-red underline">
                      Signaler une erreur
                    </Link>
                    .
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="contact-subject" className="sr-only">Sujet</label>
                <input
                  id="contact-subject"
                  name="subject"
                  type="text"
                  required
                  value={form.subject}
                  onChange={(event) => updateField("subject", event.target.value)}
                  placeholder="Sujet de votre message"
                  className={fieldClass}
                />
              </div>

              <div>
                <label htmlFor="contact-message" className="sr-only">Message</label>
                <textarea
                  id="contact-message"
                  name="message"
                  rows={6}
                  required
                  minLength={10}
                  value={form.message}
                  onChange={(event) => updateField("message", event.target.value)}
                  placeholder="Écrivez votre message ici..."
                  className={`${fieldClass} resize-y`}
                />
              </div>

              {/* Champ piège anti-spam, invisible pour les personnes */}
              <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
                <label htmlFor="contact-website">Ne pas remplir ce champ</label>
                <input
                  id="contact-website"
                  name="website"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={form.website}
                  onChange={(event) => updateField("website", event.target.value)}
                />
              </div>

              <p className="text-xs leading-5 text-gray-500">
                Vos informations servent uniquement à traiter votre demande.{" "}
                <Link to={ROUTES.confidentialite} className="underline">
                  Politique de confidentialité
                </Link>
              </p>

              <button
                type="submit"
                disabled={status === "sending"}
                className="rounded-full bg-brand-red px-10 py-3 text-sm font-semibold uppercase tracking-wider text-white shadow-sm transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {status === "sending" ? "Envoi en cours..." : "Envoyer"}
              </button>
            </form>
          </section>
        </div>

        <p className="mx-auto mt-10 max-w-xl text-center text-sm leading-6 text-gray-600">
          SaoCheck est une initiative de WenakLabs.{" "}
          <Link to={ROUTES.saocheckWenaklabs} className="font-semibold text-brand-red hover:underline">
            En savoir plus
          </Link>
        </p>
      </main>
    </PublicLayout>
  );
}

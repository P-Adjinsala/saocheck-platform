import { useState } from "react";
import type { FormEvent, ReactNode } from "react";
import { Link, useSearchParams } from "react-router-dom";
import PublicLayout from "../../components/public/PublicLayout";
import { ArrowRightIcon } from "../../components/public/ui";
import usePageTitle from "../../components/public/usePageTitle";
import SocialIcon from "../../components/ui/SocialIcon";
import { ROUTES } from "../../constants/editorial";
import { CONTACT_CATEGORIES, contactContent, type ContactCategory } from "../../content/public/contact";
import { usePortalCommon } from "../../content/public/common";
import { activeSocials, contactInfo } from "../../data/contactInfo";
import { useLocalized } from "../../i18n/localized";
import { api } from "../../services/api";

type ContactStatus = "idle" | "sending" | "success" | "error";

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
  "w-full rounded-xl border border-transparent bg-gray-100 px-4 py-3 text-sm text-gray-900 placeholder:text-gray-500 outline-none transition focus:border-brand-red focus:bg-white focus:ring-2 focus:ring-brand-red/20";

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
    category: CONTACT_CATEGORIES.includes(motif as ContactCategory) ? motif : "",
  });
  const [status, setStatus] = useState<ContactStatus>("idle");
  const c = useLocalized(contactContent);
  const common = usePortalCommon();
  const address = useLocalized(contactInfo.address);
  usePageTitle(c.title);

  function updateField<K extends keyof ContactForm>(field: K, value: ContactForm[K]) {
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
      await api.post("/public/contact", payload);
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
          <aside className="pt-rise relative z-10 overflow-hidden rounded-3xl bg-brand-red p-8 text-white shadow-xl lg:absolute lg:-left-12 lg:top-10 lg:w-72">
            <span
              aria-hidden="true"
              className="pt-float pointer-events-none absolute -bottom-12 -right-12 h-36 w-36 rounded-full border-[0.875rem] border-white/10"
            />
            <h1 className="font-display text-2xl font-bold tracking-tight">{c.heading}</h1>

            <ul className="mt-8 space-y-5 text-sm leading-6">
              <li className="flex items-start gap-3">
                <PinIcon />
                <span>{address.join(" ")}</span>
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
                  <a href={contactInfo.whatsapp} target="_blank" rel="noopener noreferrer" className="hover:underline">
                    WhatsApp
                  </a>
                </li>
              )}
            </ul>

            {activeSocials.length > 0 && (
              <ul className="mt-6 flex flex-wrap gap-2">
                {activeSocials.map((social) => (
                  <li key={social.platform}>
                    <a
                      href={social.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={c.socialLabel(social.label)}
                      title={social.label}
                      className="flex h-9 w-9 items-center justify-center rounded-full bg-white/15 text-white ring-1 ring-white/30 transition duration-300 hover:-translate-y-0.5 hover:bg-white hover:text-brand-red"
                    >
                      <SocialIcon platform={social.platform} className="h-4 w-4" />
                    </a>
                  </li>
                ))}
              </ul>
            )}

            <div className="mt-8 border-t border-white/30 pt-5 text-sm leading-6">
              <p className="font-semibold">{c.checkTitle}</p>
              <Link to={ROUTES.soumettre} className="mt-1 inline-block underline underline-offset-2 hover:opacity-90">
                {c.checkLink}
              </Link>
            </div>
          </aside>

          {/* Carte blanche : formulaire */}
          <section
            aria-labelledby="contact-form-title"
            className="pt-rise rounded-3xl bg-white px-6 py-10 shadow-lg sm:px-10 lg:min-h-[35rem] lg:pl-[19rem] lg:pr-12"
            style={{ animationDelay: ".1s" }}
          >
            <h2 id="contact-form-title" className="font-display text-2xl font-bold tracking-tight text-gray-900">
              {c.formTitle}
            </h2>
            <p className="mt-1 text-sm text-gray-500">{c.formIntro}</p>

            {status === "success" && (
              <div
                role="status"
                className="pt-fade mt-6 flex items-start gap-3 rounded-xl bg-green-50 p-4 text-sm leading-6 text-green-800 ring-1 ring-green-200"
              >
                <i className="fa-solid fa-circle-check mt-1 text-green-600" aria-hidden="true" />
                {c.success}
              </div>
            )}
            {status === "error" && (
              <div
                role="alert"
                className="pt-fade mt-6 flex items-start gap-3 rounded-xl bg-red-50 p-4 text-sm text-red-800 ring-1 ring-red-200"
              >
                <i className="fa-solid fa-circle-exclamation mt-0.5 text-red-600" aria-hidden="true" />
                {c.error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-7 space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="contact-name" className="sr-only">
                    {c.name}
                  </label>
                  <input
                    id="contact-name"
                    name="name"
                    type="text"
                    autoComplete="name"
                    required
                    value={form.name}
                    onChange={(event) => updateField("name", event.target.value)}
                    placeholder={c.namePlaceholder}
                    className={fieldClass}
                  />
                </div>
                <div>
                  <label htmlFor="contact-email" className="sr-only">
                    {c.email}
                  </label>
                  <input
                    id="contact-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    required
                    value={form.email}
                    onChange={(event) => updateField("email", event.target.value)}
                    placeholder={c.emailPlaceholder}
                    className={fieldClass}
                  />
                </div>
              </div>

              <div>
                <label htmlFor="contact-category" className="sr-only">
                  {c.category}
                </label>
                <select
                  id="contact-category"
                  name="category"
                  required
                  value={form.category}
                  onChange={(event) => updateField("category", event.target.value)}
                  className={fieldClass}
                >
                  <option value="" disabled>
                    {c.category}
                  </option>
                  {CONTACT_CATEGORIES.map((key) => (
                    <option key={key} value={key}>
                      {c.categories[key]}
                    </option>
                  ))}
                </select>

                {form.category === "signalement" && (
                  <p className="mt-2 text-xs leading-5 text-gray-600">
                    {c.submitHintBefore}
                    <Link to={ROUTES.soumettre} className="font-semibold text-brand-red underline">
                      {c.submitHintLink}
                    </Link>
                    {c.submitHintAfter}
                  </p>
                )}
                {form.category === "correction" && (
                  <p className="mt-2 text-xs leading-5 text-gray-600">
                    {c.correctionHintBefore}
                    <Link to={ROUTES.signalerErreur} className="font-semibold text-brand-red underline">
                      {c.correctionHintLink}
                    </Link>
                    {c.correctionHintAfter}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="contact-subject" className="sr-only">
                  {c.subject}
                </label>
                <input
                  id="contact-subject"
                  name="subject"
                  type="text"
                  required
                  value={form.subject}
                  onChange={(event) => updateField("subject", event.target.value)}
                  placeholder={c.subjectPlaceholder}
                  className={fieldClass}
                />
              </div>

              <div>
                <label htmlFor="contact-message" className="sr-only">
                  {c.message}
                </label>
                <textarea
                  id="contact-message"
                  name="message"
                  rows={6}
                  required
                  minLength={10}
                  value={form.message}
                  onChange={(event) => updateField("message", event.target.value)}
                  placeholder={c.messagePlaceholder}
                  className={`${fieldClass} resize-y`}
                />
              </div>

              {/* Champ piège anti-spam, invisible pour les personnes */}
              <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
                <label htmlFor="contact-website">{common.form.honeypot}</label>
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
                {c.privacyNote}{" "}
                <Link to={ROUTES.confidentialite} className="underline">
                  {common.form.privacyPolicy}
                </Link>
              </p>

              <button
                type="submit"
                disabled={status === "sending"}
                className="group inline-flex items-center gap-2 rounded-full bg-brand-red px-10 py-3 text-sm font-semibold uppercase tracking-wider text-white shadow-sm transition duration-300 hover:-translate-y-0.5 hover:shadow-md disabled:cursor-not-allowed disabled:opacity-60"
              >
                {status === "sending" ? common.form.sending : c.send}
                {status === "sending" ? (
                  <i className="fa-solid fa-circle-notch animate-spin text-xs" aria-hidden="true" />
                ) : (
                  <ArrowRightIcon className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                )}
              </button>
            </form>
          </section>
        </div>

        <p className="mx-auto mt-10 max-w-xl text-center text-sm leading-6 text-gray-600">
          {c.footerNote}{" "}
          <Link to={ROUTES.saocheckWenaklabs} className="font-semibold text-brand-red hover:underline">
            {c.footerLink}
          </Link>
        </p>
      </main>
    </PublicLayout>
  );
}

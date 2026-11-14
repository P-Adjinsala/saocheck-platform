import { useState, type FormEvent, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { Reveal } from "../../components/public/motion";
import PublicLayout from "../../components/public/PublicLayout";
import { ArrowRightIcon } from "../../components/public/ui";
import usePageTitle from "../../components/public/usePageTitle";
import { ROUTES } from "../../constants/editorial";
import { usePortalCommon } from "../../content/public/common";
import { proposerSujetContent } from "../../content/public/proposerSujet";
import { useLocalized } from "../../i18n/localized";
import { api } from "../../services/api";

type Status = "idle" | "sending" | "success" | "error";

interface TopicForm {
  topic: string;
  reason: string;
  links: string;
  name: string;
  email: string;
  website: string; // champ piège anti-spam : doit rester vide
}

const initialForm: TopicForm = {
  topic: "",
  reason: "",
  links: "",
  name: "",
  email: "",
  website: "",
};

// Mêmes champs que la page « Soumettre une information », pour une expérience homogène.
const labelClass = "mb-1.5 block text-xs font-medium text-gray-700";
const fieldClass =
  "w-full rounded-xl border border-transparent bg-gray-100 px-3.5 py-2.5 text-sm text-gray-900 placeholder:text-gray-400 outline-none transition focus:border-brand-red focus:bg-white focus:ring-2 focus:ring-brand-red/20";

// Icônes des exemples de sujets, dans l'ordre des textes de content/public/proposerSujet.ts.
const EXAMPLE_ICONS = ["fa-solid fa-rotate", "fa-solid fa-scale-balanced", "fa-solid fa-circle-question"];

function Field({ id, label, hint, children }: { id: string; label: string; hint?: string; children: ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className={labelClass}>
        {label} {hint && <span className="font-normal text-gray-500">({hint})</span>}
      </label>
      {children}
    </div>
  );
}

export default function ProposerSujetPage() {
  const c = useLocalized(proposerSujetContent);
  const common = usePortalCommon();
  usePageTitle(c.title);
  const [form, setForm] = useState<TopicForm>(initialForm);
  const [status, setStatus] = useState<Status>("idle");

  function updateField<K extends keyof TopicForm>(field: K, value: TopicForm[K]) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    // Un robot a rempli le champ piège : on feint le succès sans rien envoyer.
    if (form.website) {
      setStatus("success");
      return;
    }

    setStatus("sending");

    try {
      const { website: _website, ...payload } = form;
      await api.post("/public/topic-suggestions", payload);
      setStatus("success");
      setForm(initialForm);
    } catch (error) {
      console.error("Erreur lors de l'envoi de la proposition :", error);
      setStatus("error");
    }
  }

  return (
    <PublicLayout>
      <main className="bg-gray-100 px-4 py-10 sm:px-6 sm:py-14 lg:px-[2.375rem]">
        <div className="mx-auto w-full max-w-6xl rounded-[2rem] bg-gray-50 p-6 shadow-xl ring-1 ring-gray-200 sm:p-10 lg:p-14">
          <div className="grid items-start gap-12 lg:grid-cols-[1fr_1.05fr] lg:gap-16">
            {/* Texte */}
            <div className="lg:sticky lg:top-28 lg:pt-6">
              <nav aria-label={common.breadcrumb} className="mb-6 flex flex-wrap gap-2 text-xs text-gray-500">
                <Link to={ROUTES.home} className="hover:text-brand-red">
                  {common.home}
                </Link>
                <span aria-hidden="true">/</span>
                <span>{common.sections.participate}</span>
                <span aria-hidden="true">/</span>
                <span className="text-gray-800">{c.title}</span>
              </nav>

              <p className="pt-rise text-xs font-semibold uppercase tracking-widest text-gray-500">{c.eyebrow}</p>
              <h1 className="pt-rise mt-3 font-display text-4xl font-light leading-tight text-gray-900 sm:text-5xl">
                <span className="font-extrabold">{c.headingStrong}</span>
                {c.headingRest}
              </h1>
              <p className="pt-rise mt-5 max-w-md text-sm leading-7 text-gray-600" style={{ animationDelay: ".1s" }}>
                {c.intro}
              </p>

              <ul className="mt-8 space-y-3">
                {c.examples.map((example, index) => (
                  <Reveal as="li" key={EXAMPLE_ICONS[index]} delay={index * 120} className="flex items-center gap-4">
                    <span
                      aria-hidden="true"
                      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white text-brand-red shadow-sm ring-1 ring-gray-200"
                    >
                      <i className={EXAMPLE_ICONS[index]} />
                    </span>
                    <span className="text-sm font-semibold text-gray-900">{example}</span>
                  </Reveal>
                ))}
              </ul>

              <p className="mt-8 rounded-lg border-l-4 border-brand-red bg-white p-4 text-xs font-semibold leading-6 text-gray-900 shadow-sm">
                {c.redirectBefore}
                <Link to={ROUTES.soumettre} className="text-brand-red underline">
                  {c.redirectLink}
                </Link>
                {c.redirectAfter}
              </p>
            </div>

            {/* Carte du formulaire */}
            <div className="pt-rise rounded-2xl bg-white p-6 shadow-xl ring-1 ring-gray-100 sm:p-8" style={{ animationDelay: ".1s" }}>
              {status === "success" && (
                <div
                  role="status"
                  className="pt-fade mb-6 flex items-start gap-3 rounded-xl bg-green-50 p-4 text-sm leading-6 text-green-800 ring-1 ring-green-200"
                >
                  <i className="fa-solid fa-circle-check mt-1 text-green-600" aria-hidden="true" />
                  {c.success}
                </div>
              )}
              {status === "error" && (
                <div
                  role="alert"
                  className="pt-fade mb-6 flex items-start gap-3 rounded-xl bg-red-50 p-4 text-sm text-red-800 ring-1 ring-red-200"
                >
                  <i className="fa-solid fa-circle-exclamation mt-0.5 text-red-600" aria-hidden="true" />
                  {common.form.networkError}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-5">
                <Field id="topic-title" label={c.topic}>
                  <input
                    id="topic-title"
                    type="text"
                    required
                    value={form.topic}
                    onChange={(event) => updateField("topic", event.target.value)}
                    placeholder={c.topicPlaceholder}
                    className={fieldClass}
                  />
                </Field>

                <Field id="topic-reason" label={c.reason}>
                  <textarea
                    id="topic-reason"
                    rows={5}
                    required
                    minLength={20}
                    value={form.reason}
                    onChange={(event) => updateField("reason", event.target.value)}
                    className={`${fieldClass} resize-y`}
                  />
                </Field>

                <Field id="topic-links" label={c.links} hint={common.form.optional}>
                  <textarea
                    id="topic-links"
                    rows={3}
                    value={form.links}
                    onChange={(event) => updateField("links", event.target.value)}
                    placeholder={c.linksPlaceholder}
                    className={`${fieldClass} resize-y`}
                  />
                </Field>

                <fieldset className="grid gap-5 sm:grid-cols-2">
                  <legend className="mb-3 text-xs font-semibold text-gray-700">{c.contactLegend}</legend>
                  <Field id="topic-name" label={c.name}>
                    <input
                      id="topic-name"
                      type="text"
                      autoComplete="name"
                      value={form.name}
                      onChange={(event) => updateField("name", event.target.value)}
                      className={fieldClass}
                    />
                  </Field>
                  <Field id="topic-email" label={c.email}>
                    <input
                      id="topic-email"
                      type="email"
                      autoComplete="email"
                      value={form.email}
                      onChange={(event) => updateField("email", event.target.value)}
                      className={fieldClass}
                    />
                  </Field>
                </fieldset>

                {/* Champ piège anti-spam, invisible pour les personnes */}
                <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
                  <label htmlFor="topic-website">{common.form.honeypot}</label>
                  <input
                    id="topic-website"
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
                  className="group inline-flex items-center gap-3 rounded-full bg-brand-red py-1.5 pl-1.5 pr-7 text-sm font-semibold text-white shadow-md transition duration-300 hover:-translate-y-0.5 hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <span
                    aria-hidden="true"
                    className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-brand-red transition-transform duration-300 group-hover:translate-x-0.5"
                  >
                    {status === "sending" ? <i className="fa-solid fa-circle-notch animate-spin text-xs" /> : <ArrowRightIcon />}
                  </span>
                  {status === "sending" ? common.form.sending : c.send}
                </button>
              </form>
            </div>
          </div>
        </div>
      </main>
    </PublicLayout>
  );
}

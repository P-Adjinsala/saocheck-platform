import { useState } from "react";
import type { FormEvent } from "react";
import { Link } from "react-router-dom";
import PublicLayout from "../../components/public/PublicLayout";
import { ROUTES } from "../../constants/editorial";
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

const fieldClass =
  "w-full rounded-md border border-gray-300 bg-white px-4 py-3 text-sm outline-none focus:border-brand-red focus:ring-2 focus:ring-brand-red/20";
const labelClass = "mb-2 block text-sm font-semibold";

export default function ProposerSujetPage() {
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
      <main className="min-h-screen bg-[#f8f9fa] text-[#191c1d]">
        <div className="mx-auto w-full max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
          <nav aria-label="Fil d'Ariane" className="mb-6 flex flex-wrap gap-2 text-sm text-gray-500">
            <Link to={ROUTES.home} className="hover:text-brand-red">Accueil</Link>
            <span aria-hidden="true">/</span>
            <span>Participez</span>
            <span aria-hidden="true">/</span>
            <span className="text-gray-800">Proposer un sujet</span>
          </nav>

          <h1 className="font-display text-3xl font-bold tracking-tight">Proposer un sujet</h1>
          <p className="mt-4 text-base leading-7 text-[#5b403d]">
            Un sujet vous semble mériter l'attention de l'équipe de SaoCheck :
            une question d'intérêt public, une rumeur qui revient, un thème sur
            lequel vous manquez d'informations fiables ? Proposez-le-nous.
          </p>
          <p className="mt-3 text-sm leading-6 text-gray-600">
            Pour transmettre une information précise à vérifier, utilisez plutôt{" "}
            <Link to={ROUTES.soumettre} className="font-semibold text-brand-red underline">
              Soumettre une information
            </Link>
            .
          </p>

          <div className="mt-8 rounded-lg border border-[#e1e3e4] bg-white p-6 shadow-sm sm:p-8">
            {status === "success" && (
              <div role="status" className="mb-6 rounded-lg bg-green-50 p-4 text-sm leading-6 text-green-800">
                Merci pour votre proposition. Elle sera examinée par l'équipe
                éditoriale. La proposition d'un sujet ne garantit pas qu'il fera
                l'objet d'une vérification ou d'un contenu.
              </div>
            )}
            {status === "error" && (
              <div role="alert" className="mb-6 rounded-lg bg-red-50 p-4 text-sm text-red-800">
                L'envoi a échoué. Vérifiez votre connexion et réessayez.
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label htmlFor="topic-title" className={labelClass}>Sujet proposé</label>
                <input
                  id="topic-title"
                  type="text"
                  required
                  value={form.topic}
                  onChange={(event) => updateField("topic", event.target.value)}
                  className={fieldClass}
                />
              </div>

              <div>
                <label htmlFor="topic-reason" className={labelClass}>
                  Pourquoi ce sujet est-il important ?
                </label>
                <textarea
                  id="topic-reason"
                  rows={5}
                  required
                  minLength={20}
                  value={form.reason}
                  onChange={(event) => updateField("reason", event.target.value)}
                  className={`${fieldClass} resize-y`}
                />
              </div>

              <div>
                <label htmlFor="topic-links" className={labelClass}>
                  Liens ou sources utiles <span className="font-normal text-gray-500">(facultatif)</span>
                </label>
                <textarea
                  id="topic-links"
                  rows={3}
                  value={form.links}
                  onChange={(event) => updateField("links", event.target.value)}
                  className={`${fieldClass} resize-y`}
                />
              </div>

              <fieldset className="grid gap-5 sm:grid-cols-2">
                <legend className="mb-2 text-sm font-semibold">
                  Vos coordonnées (facultatif, si vous souhaitez être recontacté)
                </legend>
                <div>
                  <label htmlFor="topic-name" className="mb-2 block text-sm">Nom</label>
                  <input
                    id="topic-name"
                    type="text"
                    autoComplete="name"
                    value={form.name}
                    onChange={(event) => updateField("name", event.target.value)}
                    className={fieldClass}
                  />
                </div>
                <div>
                  <label htmlFor="topic-email" className="mb-2 block text-sm">Adresse e-mail</label>
                  <input
                    id="topic-email"
                    type="email"
                    autoComplete="email"
                    value={form.email}
                    onChange={(event) => updateField("email", event.target.value)}
                    className={fieldClass}
                  />
                </div>
              </fieldset>

              {/* Champ piège anti-spam, invisible pour les personnes */}
              <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
                <label htmlFor="topic-website">Ne pas remplir ce champ</label>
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
                Vos informations servent uniquement à traiter votre proposition.{" "}
                <Link to={ROUTES.confidentialite} className="underline">
                  Politique de confidentialité
                </Link>
              </p>

              <button
                type="submit"
                disabled={status === "sending"}
                className="flex w-full items-center justify-center rounded-md bg-brand-red px-5 py-3 text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {status === "sending" ? "Envoi en cours..." : "Envoyer ma proposition"}
              </button>
            </form>
          </div>
        </div>
      </main>
    </PublicLayout>
  );
}

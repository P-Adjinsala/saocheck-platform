import { useState } from "react";
import type { FormEvent } from "react";
import { Link } from "react-router-dom";
import AuthShell from "../../components/auth/AuthShell";
import { ROUTES } from "../../constants/editorial";
import { useAuth } from "../../context/AuthContext";
import { isApiError } from "../../services/api";

const labelClass = "mb-1 block pl-5 text-xs font-semibold text-gray-600";
const inputClass =
  "w-full rounded-full border border-transparent bg-brand-light px-6 py-3.5 text-sm text-gray-900 placeholder:text-gray-500 outline-none transition focus:border-brand-red focus:bg-white focus:ring-2 focus:ring-brand-red/20";

function signupErrorMessage(error: unknown): string {
  if (isApiError(error, 409)) return "Un compte existe déjà avec cette adresse e-mail.";
  if (isApiError(error, 422)) return "Vérifiez les informations saisies : nom (2 caractères minimum), e-mail valide et mot de passe de 8 caractères minimum.";
  if (isApiError(error, 429)) return error.message;
  if (isApiError(error, 0)) return "Le serveur est injoignable. Vérifiez votre connexion et réessayez.";
  return "La création du compte a échoué. Réessayez dans un instant.";
}

/*
 * Inscription de l'équipe. Le compte créé est en attente : un administrateur le valide
 * et lui attribue son rôle (fact-checker, éditeur, rédacteur en chef…) avant la première connexion.
 * Le rôle n'est donc pas choisi ici, pour que personne ne puisse s'attribuer des droits.
 */
export default function SignupPage() {
  const { register } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setError("");
    setSubmitting(true);
    try {
      await register(String(data.get("fullname") ?? ""), String(data.get("email") ?? ""), String(data.get("password") ?? ""));
      setDone(true);
    } catch (failure) {
      setError(signupErrorMessage(failure));
    } finally {
      setSubmitting(false);
    }
  }

  if (done) {
    return (
      <AuthShell
        panelTitle="Bienvenue !"
        panelText="Créez votre compte pour rejoindre l'espace SaoCheck."
        switchLabel="Se connecter"
        switchTo="/connexion"
      >
        <div role="status" className="mx-auto max-w-sm text-center">
          <span
            aria-hidden="true"
            className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-light text-2xl text-brand-red"
          >
            <i className="fa-solid fa-user-clock" />
          </span>
          <h2 className="mt-6 font-display text-3xl font-extrabold tracking-tight text-gray-900">Demande envoyée</h2>
          <p className="mt-3 text-sm leading-6 text-gray-600">
            Votre compte a bien été créé. Un administrateur doit le valider et vous attribuer votre rôle avant votre première
            connexion.
          </p>
          <Link
            to="/connexion"
            className="mt-8 inline-flex items-center justify-center rounded-full bg-brand-red px-10 py-3.5 text-sm font-semibold text-white shadow-sm transition-opacity hover:opacity-90"
          >
            Aller à la connexion
          </Link>
        </div>
      </AuthShell>
    );
  }

  return (
    <AuthShell
      panelTitle="Bienvenue !"
      panelText="Créez votre compte pour rejoindre l'espace SaoCheck."
      switchLabel="Se connecter"
      switchTo="/connexion"
    >
      <div className="text-center">
        <h2 className="font-display text-4xl font-extrabold tracking-tight text-brand-red">
          Créer un compte
        </h2>
        <p className="mt-2 text-sm text-gray-600">
          Votre compte sera activé par un administrateur, qui vous attribuera votre rôle.
        </p>
      </div>

      <form className="mx-auto mt-8 w-full max-w-sm space-y-4" onSubmit={handleSubmit} aria-describedby={error ? "signup-error" : undefined}>
        {error && (
          <p id="signup-error" role="alert" className="rounded-2xl bg-red-50 px-5 py-3 text-sm leading-6 text-red-800 ring-1 ring-red-100">
            {error}
          </p>
        )}

        <div>
          <label htmlFor="fullname" className={labelClass}>
            Nom complet
          </label>
          <input
            id="fullname"
            name="fullname"
            type="text"
            autoComplete="name"
            required
            minLength={2}
            maxLength={150}
            placeholder="Prénom Nom"
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="email" className={labelClass}>
            Adresse e-mail
          </label>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            required
            placeholder="vous@organisation.com"
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="password" className={labelClass}>
            Mot de passe
          </label>
          <div className="relative">
            <input
              id="password"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              required
              minLength={8}
              maxLength={72}
              placeholder="8 caractères minimum"
              className={`${inputClass} pr-24`}
            />
            <button
              type="button"
              onClick={() => setShowPassword((value) => !value)}
              aria-pressed={showPassword}
              className="absolute inset-y-0 right-5 text-xs font-semibold text-gray-600 hover:text-brand-red"
            >
              {showPassword ? "Masquer" : "Afficher"}
            </button>
          </div>
        </div>

        <label className="flex items-start gap-2 px-2 text-xs leading-5 text-gray-600">
          <input
            type="checkbox"
            name="terms"
            required
            className="mt-0.5 h-4 w-4 shrink-0 rounded border-gray-300 text-brand-red focus:ring-brand-red"
          />
          <span>
            J'accepte la{" "}
            <Link
              to={ROUTES.confidentialite}
              className="font-semibold text-brand-red hover:underline"
            >
              politique de confidentialité
            </Link>
            .
          </span>
        </label>

        <button
          type="submit"
          disabled={submitting}
          className="mx-auto mt-2 flex w-full items-center justify-center rounded-full bg-brand-red px-10 py-3.5 text-sm font-semibold text-white shadow-sm transition-opacity hover:opacity-90 disabled:cursor-wait disabled:opacity-60 sm:w-auto"
        >
          {submitting ? "Envoi…" : "Créer mon compte"}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-gray-600">
        Déjà un compte ?{" "}
        <Link to="/connexion" className="font-semibold text-brand-red hover:underline">
          Se connecter
        </Link>
      </p>
    </AuthShell>
  );
}

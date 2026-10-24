import { useState } from "react";
import type { FormEvent } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import AuthShell from "../../components/auth/AuthShell";
import { useAuth } from "../../context/AuthContext";
import { isApiError } from "../../services/api";

const labelClass = "mb-1 block pl-5 text-xs font-semibold text-gray-600";
const inputClass =
  "w-full rounded-full border border-transparent bg-brand-light px-6 py-3.5 text-sm text-gray-900 placeholder:text-gray-500 outline-none transition focus:border-brand-red focus:bg-white focus:ring-2 focus:ring-brand-red/20";

/** Page demandée avant la connexion (transmise par RequireAuth), sinon le tableau de bord. */
function targetFrom(state: unknown): string {
  const from = (state as { from?: unknown } | null)?.from;
  // Seulement une adresse interne : jamais de redirection vers un autre site.
  return typeof from === "string" && from.startsWith("/") && !from.startsWith("//") ? from : "/dashboard";
}

function loginErrorMessage(error: unknown): string {
  if (isApiError(error, 401)) return "Adresse e-mail ou mot de passe incorrect.";
  if (isApiError(error, 403) || isApiError(error, 429)) return error.message;
  if (isApiError(error, 422)) return "Vérifiez l'adresse e-mail saisie.";
  if (isApiError(error, 0)) return "Le serveur est injoignable. Vérifiez votre connexion et réessayez.";
  return "La connexion a échoué. Réessayez dans un instant.";
}

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { status, login } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  // Déjà connecté : inutile d'afficher le formulaire.
  if (status === "authenticated" && !submitting) {
    return <Navigate to={targetFrom(location.state)} replace />;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setError("");
    setSubmitting(true);
    try {
      await login(String(data.get("email") ?? ""), String(data.get("password") ?? ""), data.get("remember-me") === "on");
      navigate(targetFrom(location.state), { replace: true });
    } catch (failure) {
      setError(loginErrorMessage(failure));
      setSubmitting(false);
    }
  }

  return (
    <AuthShell
      panelTitle="Bon retour !"
      panelText="Pour accéder à votre espace SaoCheck, connectez-vous avec vos identifiants."
      switchLabel="Créer un compte"
      switchTo="/inscription"
    >
      <div className="text-center">
        <h2 className="font-display text-4xl font-extrabold tracking-tight text-brand-red">
          Connexion
        </h2>
        <p className="mt-2 text-sm text-gray-600">
          Connectez-vous à votre compte pour continuer.
        </p>
      </div>

      <form className="mx-auto mt-8 w-full max-w-sm space-y-4" onSubmit={handleSubmit} aria-describedby={error ? "login-error" : undefined}>
        {error && (
          <p id="login-error" role="alert" className="rounded-2xl bg-red-50 px-5 py-3 text-sm leading-6 text-red-800 ring-1 ring-red-100">
            {error}
          </p>
        )}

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
              autoComplete="current-password"
              required
              placeholder="••••••••"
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

        <div className="flex items-center justify-between gap-4 px-2 text-xs">
          <label className="flex items-center gap-2 text-gray-600">
            <input
              type="checkbox"
              name="remember-me"
              className="h-4 w-4 rounded border-gray-300 text-brand-red focus:ring-brand-red"
            />
            Se souvenir de moi
          </label>
          <Link to="/mot-de-passe-oublie" className="font-semibold text-brand-red hover:underline">
            Mot de passe oublié ?
          </Link>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="mx-auto mt-2 flex w-full items-center justify-center rounded-full bg-brand-red px-10 py-3.5 text-sm font-semibold text-white shadow-sm transition-opacity hover:opacity-90 disabled:cursor-wait disabled:opacity-60 sm:w-auto"
        >
          {submitting ? "Connexion…" : "Se connecter"}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-gray-600">
        Pas encore de compte ?{" "}
        <Link to="/inscription" className="font-semibold text-brand-red hover:underline">
          Créer un compte
        </Link>
      </p>
    </AuthShell>
  );
}

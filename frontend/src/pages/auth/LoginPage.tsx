import { useState } from "react";
import type { FormEvent } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import AuthShell from "../../components/auth/AuthShell";
import { authContent } from "../../content/auth";
import { useAuth } from "../../context/AuthContext";
import { useLocalized } from "../../i18n/localized";
import { isApiError } from "../../services/api";
import { authButtonClass, authErrorClass, authInputClass, authLabelClass } from "./authStyles";
import usePageTitle from "../../components/public/usePageTitle";

/** Page demandée avant la connexion (transmise par RequireAuth), sinon le tableau de bord. */
function targetFrom(state: unknown): string {
  const from = (state as { from?: unknown } | null)?.from;
  // Seulement une adresse interne : jamais de redirection vers un autre site.
  return typeof from === "string" && from.startsWith("/") && !from.startsWith("//") ? from : "/dashboard";
}

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { status, login } = useAuth();
  const text = useLocalized(authContent);
  const c = text.login;
  usePageTitle(c.title);
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  // Déjà connecté : inutile d'afficher le formulaire.
  if (status === "authenticated" && !submitting) {
    return <Navigate to={targetFrom(location.state)} replace />;
  }

  function errorMessage(failure: unknown): string {
    if (isApiError(failure, 401)) return c.errWrong;
    if (isApiError(failure, 403) || isApiError(failure, 429)) return failure.message;
    if (isApiError(failure, 422)) return c.errEmail;
    if (isApiError(failure, 0)) return text.common.network;
    return c.errGeneric;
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
      setError(errorMessage(failure));
      setSubmitting(false);
    }
  }

  return (
    <AuthShell panelTitle={c.panelTitle} panelText={c.panelText} switchLabel={c.switchLabel} switchTo="/inscription">
      <div className="text-center">
        <h2 className="font-display text-4xl font-extrabold tracking-tight text-brand-red">{c.title}</h2>
        <p className="mt-2 text-sm text-gray-600">{c.intro}</p>
      </div>

      <form className="mx-auto mt-8 w-full max-w-sm space-y-4" onSubmit={handleSubmit} aria-describedby={error ? "login-error" : undefined}>
        {error && (
          <p id="login-error" role="alert" className={authErrorClass}>
            {error}
          </p>
        )}

        <div>
          <label htmlFor="email" className={authLabelClass}>
            {text.common.email}
          </label>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            required
            placeholder={text.common.emailPlaceholder}
            className={authInputClass}
          />
        </div>

        <div>
          <label htmlFor="password" className={authLabelClass}>
            {text.common.password}
          </label>
          <div className="relative">
            <input
              id="password"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              required
              placeholder="••••••••"
              className={`${authInputClass} pr-24`}
            />
            <button
              type="button"
              onClick={() => setShowPassword((value) => !value)}
              aria-pressed={showPassword}
              className="absolute inset-y-0 right-5 text-xs font-semibold text-gray-600 hover:text-brand-red"
            >
              {showPassword ? text.common.hide : text.common.show}
            </button>
          </div>
        </div>

        <div className="flex items-center justify-between gap-4 px-2 text-xs">
          <label className="flex items-center gap-2 text-gray-600">
            <input type="checkbox" name="remember-me" className="h-4 w-4 rounded border-gray-300 text-brand-red focus:ring-brand-red" />
            {c.remember}
          </label>
          <Link to="/mot-de-passe-oublie" className="font-semibold text-brand-red hover:underline">
            {c.forgot}
          </Link>
        </div>

        <button type="submit" disabled={submitting} className={authButtonClass}>
          {submitting ? c.submitting : c.submit}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-gray-600">
        {c.noAccount}{" "}
        <Link to="/inscription" className="font-semibold text-brand-red hover:underline">
          {c.createAccount}
        </Link>
      </p>
    </AuthShell>
  );
}

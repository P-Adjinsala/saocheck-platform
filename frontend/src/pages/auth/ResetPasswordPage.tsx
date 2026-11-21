import { useState } from "react";
import type { FormEvent } from "react";
import { Link, useSearchParams } from "react-router-dom";
import AuthShell from "../../components/auth/AuthShell";
import { authContent } from "../../content/auth";
import { useLocalized } from "../../i18n/localized";
import { api, isApiError } from "../../services/api";
import { authButtonClass, authErrorClass, authInputClass, authLabelClass } from "./authStyles";
import usePageTitle from "../../components/public/usePageTitle";

/*
 * Choix du mot de passe à partir du lien reçu par e-mail (ou copié par un administrateur) :
 *  - invitation d'un nouveau membre (?token=…&invitation=1) : le compte est activé ;
 *  - réinitialisation après « Mot de passe oublié » (?token=…).
 * Le lien ne sert qu'une fois.
 */
export default function ResetPasswordPage() {
  const [params] = useSearchParams();
  const token = params.get("token") ?? "";
  const invitation = params.get("invitation") === "1";
  const text = useLocalized(authContent);
  const c = text.reset;
  usePageTitle(c.panelTitle);
  const [show, setShow] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const password = String(data.get("password") ?? "");
    const confirm = String(data.get("confirm") ?? "");
    setError("");
    if (password.length < 8) return setError(c.errLength);
    if (password !== confirm) return setError(c.errMatch);
    setSubmitting(true);
    try {
      await api.post("/auth/password/reset", { token, password });
      setDone(true);
    } catch (failure) {
      if (isApiError(failure, 400)) setError(c.errInvalid);
      else if (isApiError(failure, 403)) setError(c.errDisabled);
      else if (isApiError(failure, 422)) setError(token.length < 20 ? c.errInvalid : c.errLength);
      else if (isApiError(failure, 429)) setError(failure.message);
      else if (isApiError(failure, 0)) setError(text.common.network);
      else setError(c.errGeneric);
    } finally {
      setSubmitting(false);
    }
  }

  const shell = { panelTitle: c.panelTitle, panelText: c.panelText, switchLabel: text.login.submit, switchTo: "/connexion" };
  const message = (icon: string, title: string, body: string, action: { to: string; label: string }) => (
    <div role="status" className="mx-auto max-w-sm text-center">
      <span aria-hidden="true" className="mx-auto flex h-16 w-16 items-center justify-center rounded-lg bg-brand-light text-2xl text-brand-red">
        <i className={`fa-solid ${icon}`} />
      </span>
      <h2 className="mt-6 font-display text-3xl font-extrabold tracking-tight text-gray-900">{title}</h2>
      <p className="mt-3 text-sm leading-6 text-gray-600">{body}</p>
      <Link
        to={action.to}
        className="mt-8 inline-flex items-center justify-center rounded-full bg-brand-red px-10 py-3.5 text-sm font-semibold text-white shadow-sm transition-opacity hover:opacity-90"
      >
        {action.label}
      </Link>
    </div>
  );

  if (!token) {
    return <AuthShell {...shell}>{message("fa-link-slash", c.missingTitle, c.missingText, { to: "/mot-de-passe-oublie", label: c.askNew })}</AuthShell>;
  }
  if (done) {
    return <AuthShell {...shell}>{message("fa-circle-check", c.doneTitle, c.doneText, { to: "/connexion", label: text.login.submit })}</AuthShell>;
  }

  return (
    <AuthShell {...shell}>
      <div className="text-center">
        <h2 className="font-display text-4xl font-extrabold tracking-tight text-brand-red">{invitation ? c.inviteTitle : c.resetTitle}</h2>
        <p className="mt-2 text-sm text-gray-600">{invitation ? c.inviteIntro : c.resetIntro}</p>
      </div>

      <form className="mx-auto mt-8 w-full max-w-sm space-y-4" onSubmit={handleSubmit} aria-describedby={error ? "reset-error" : undefined}>
        {error && (
          <div id="reset-error" role="alert" className={authErrorClass}>
            <p>{error}</p>
            {error === c.errInvalid && (
              <Link to="/mot-de-passe-oublie" className="mt-1 inline-block font-semibold underline">
                {c.askNew}
              </Link>
            )}
          </div>
        )}

        <div>
          <label htmlFor="password" className={authLabelClass}>
            {c.newPassword}
          </label>
          <div className="relative">
            <input
              id="password"
              name="password"
              type={show ? "text" : "password"}
              autoComplete="new-password"
              required
              minLength={8}
              maxLength={72}
              autoFocus
              placeholder={c.passwordPlaceholder}
              className={`${authInputClass} pr-24`}
            />
            <button
              type="button"
              onClick={() => setShow((value) => !value)}
              aria-pressed={show}
              className="absolute inset-y-0 right-5 text-xs font-semibold text-gray-600 hover:text-brand-red"
            >
              {show ? text.common.hide : text.common.show}
            </button>
          </div>
        </div>

        <div>
          <label htmlFor="confirm" className={authLabelClass}>
            {c.confirm}
          </label>
          <input
            id="confirm"
            name="confirm"
            type={show ? "text" : "password"}
            autoComplete="new-password"
            required
            minLength={8}
            maxLength={72}
            placeholder={c.confirmPlaceholder}
            className={authInputClass}
          />
        </div>

        <button type="submit" disabled={submitting} className={authButtonClass}>
          {submitting ? c.submitting : c.submit}
        </button>
      </form>
    </AuthShell>
  );
}

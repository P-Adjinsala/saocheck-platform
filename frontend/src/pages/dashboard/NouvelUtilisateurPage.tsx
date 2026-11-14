import { useMemo, useState, type FormEvent, type ReactNode } from "react";
import { useNavigate, useParams } from "react-router-dom";
import AppShell from "../../components/layout/AppShell";
import { useTr } from "../../components/editor/useTr";
import { isApiError } from "../../services/api";
import { membersApi, useMember, type Member, type MemberInput } from "../../services/team";
import { ROLES, initialsOf, type UserRole, type UserStatus } from "../../types/user";
import { useRoleInfo } from "./administration/roles";

type AccessMode = "invite" | "password";

/* ================================================================== */
/* Configuration                                                       */
/* ================================================================== */

interface FormData {
  name: string;
  email: string;
  phone: string;
  organization: string;
  jobTitle: string;
  role: UserRole;
  status: UserStatus;
  access: AccessMode;
  password: string;
  confirmPassword: string;
}

const ROLE_STYLE: Record<UserRole, { icon: string; gradient: string; dot: string }> = {
  administrator: { icon: "fa-shield-halved", gradient: "from-brand-red to-red-900", dot: "bg-brand-red" },
  seniorFactChecker: { icon: "fa-scale-balanced", gradient: "from-red-900 to-red-950", dot: "bg-red-950" },
  mediaEditor: { icon: "fa-pen-nib", gradient: "from-rose-300 to-red-400", dot: "bg-red-300" },
  analyst: { icon: "fa-chart-line", gradient: "from-gray-500 to-gray-700", dot: "bg-gray-400" },
};

const field =
  "w-full rounded-lg border border-transparent bg-gray-100 px-4 py-3 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:bg-white focus:ring-2 focus:ring-brand-red/20";
const fieldError = "bg-brand-light ring-2 ring-brand-red/30";
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function generatePassword(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789!@#$%&*";
  const values = new Uint32Array(14);
  crypto.getRandomValues(values);
  return Array.from(values, (v) => chars[v % chars.length]).join("");
}

/* ================================================================== */
/* Éléments réutilisables                                              */
/* ================================================================== */

function Step({ index, title, hint, done, children }: { index: number; title: string; hint: string; done: boolean; children: ReactNode }) {
  return (
    <section className="relative pl-14">
      <span
        className={`absolute left-0 top-0 flex h-10 w-10 items-center justify-center rounded-full font-display text-sm font-extrabold transition-colors duration-300 ${
          done ? "bg-brand-red text-white shadow-md shadow-brand-red/30" : "bg-white text-gray-400 ring-2 ring-gray-200"
        }`}
        aria-hidden="true"
      >
        {done ? <i className="fa-solid fa-check" /> : index}
      </span>
      <h2 className="font-display text-lg font-bold tracking-tight text-gray-900">{title}</h2>
      <p className="mt-0.5 text-xs text-gray-500">{hint}</p>
      <div className="mt-4">{children}</div>
    </section>
  );
}

function Label({ text, error, children, className = "" }: { text: string; error?: string; children: ReactNode; className?: string }) {
  return (
    <label className={`block ${className}`}>
      <span className="text-sm font-semibold text-gray-700">{text}</span>
      <span className="mt-2 block">{children}</span>
      {error && <span className="mt-1.5 block text-xs font-semibold text-brand-red">{error}</span>}
    </label>
  );
}

/* ================================================================== */
/* Page (création et modification)                                     */
/* ================================================================== */

export default function NouvelUtilisateurPage() {
  const { id } = useParams<{ id: string }>();
  const memberQuery = useMember(id);

  if (!id) return <MemberForm />;
  if (memberQuery.data) return <MemberForm key={memberQuery.data.id} id={id} existing={memberQuery.data} />;
  if (memberQuery.error && !isApiError(memberQuery.error, 404)) {
    return <MemberState kind="error" onRetry={memberQuery.reload} />;
  }
  return <MemberState kind={memberQuery.error ? "notFound" : "loading"} />;
}

/** Chargement, erreur ou membre introuvable (modification d'un compte). */
function MemberState({ kind, onRetry }: { kind: "loading" | "error" | "notFound"; onRetry?: () => void }) {
  const navigate = useNavigate();
  const tr = useTr();

  if (kind === "loading") {
    return (
      <AppShell>
        <div role="status" className="flex min-h-full items-center justify-center gap-3 bg-gray-100 p-6 text-sm text-gray-500">
          <i className="fa-solid fa-spinner fa-spin text-brand-red" aria-hidden="true" />
          {tr("common.loading", "Chargement…")}
        </div>
      </AppShell>
    );
  }

  const notFound = kind === "notFound";
  return (
    <AppShell>
      <div className="flex min-h-full items-center justify-center bg-gray-100 p-6">
        <div className="max-w-md rounded-xl bg-white p-8 text-center ring-1 ring-gray-200">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-lg bg-brand-light text-xl text-brand-red">
            <i className={`fa-solid ${notFound ? "fa-user-slash" : "fa-plug-circle-exclamation"}`} aria-hidden="true" />
          </span>
          <h1 className="mt-4 font-display text-xl font-bold text-gray-900">
            {notFound ? tr("member.notFound", "Membre introuvable") : tr("common.loadError", "Chargement impossible")}
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            {notFound
              ? tr("member.notFoundText", "Ce compte n'existe pas ou a été supprimé.")
              : tr("common.loadErrorText", "Le serveur ne répond pas pour le moment. Réessayez dans un instant.")}
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-2">
            {!notFound && onRetry && (
              <button type="button" onClick={onRetry} className="rounded-full bg-gray-900 px-5 py-2.5 text-sm font-bold text-white">
                {tr("common.retry", "Réessayer")}
              </button>
            )}
            <button
              type="button"
              onClick={() => navigate("/administration")}
              className="rounded-full bg-brand-red px-5 py-2.5 text-sm font-bold text-white shadow-md shadow-brand-red/25"
            >
              {tr("member.backToAdmin", "Retour à l'administration")}
            </button>
          </div>
        </div>
      </div>
    </AppShell>
  );
}

/* ================================================================== */
/* Formulaire (création, ou modification d'un compte chargé)          */
/* ================================================================== */

function MemberForm({ id, existing }: { id?: string; existing?: Member }) {
  const navigate = useNavigate();
  const tr = useTr();
  const roleInfo = useRoleInfo();
  const isEdit = Boolean(id);

  const [form, setForm] = useState<FormData>(() => ({
    name: existing?.full_name ?? "",
    email: existing?.email ?? "",
    phone: existing?.phone ?? "",
    organization: existing?.organization ?? "",
    jobTitle: existing?.job_title ?? "",
    role: existing?.role ?? "analyst",
    status: existing?.status ?? "pending",
    access: existing && !existing.has_password ? "invite" : "password",
    password: "",
    confirmPassword: "",
  }));
  const [errors, setErrors] = useState<Partial<Record<keyof FormData, string>>>({});
  const [showPassword, setShowPassword] = useState(false);
  const [resetPassword, setResetPassword] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");

  // Libellés, description et droits : source commune avec la page Administration (alignée sur l'API).
  const roleLabel = (role: UserRole) => roleInfo[role].label;
  const roleDescription = (role: UserRole) => roleInfo[role].description;
  const permissions: Record<UserRole, string[]> = {
    administrator: roleInfo.administrator.permissions,
    seniorFactChecker: roleInfo.seniorFactChecker.permissions,
    mediaEditor: roleInfo.mediaEditor.permissions,
    analyst: roleInfo.analyst.permissions,
  };

  const statusLabel = (status: UserStatus) =>
    ({
      active: tr("administration.status.active", "Actif"),
      pending: tr("administration.status.pending", "En attente"),
      disabled: tr("administration.status.disabled", "Désactivé"),
    })[status];

  function update<K extends keyof FormData>(key: K, value: FormData[K]) {
    setForm((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: undefined }));
  }

  const needsPassword = (!isEdit && form.access === "password") || (isEdit && resetPassword);

  const strength = useMemo(() => {
    const p = form.password;
    if (!p) return { score: 0, label: "" };
    let score = 0;
    if (p.length >= 8) score++;
    if (p.length >= 12) score++;
    if (/[a-z]/.test(p) && /[A-Z]/.test(p)) score++;
    if (/\d/.test(p)) score++;
    if (/[^A-Za-z0-9]/.test(p)) score++;
    const level = score <= 2 ? 1 : score <= 3 ? 2 : 3;
    return {
      score: level,
      label: level === 1 ? tr("member.weak", "Faible") : level === 2 ? tr("member.medium", "Moyen") : tr("member.strong", "Fort"),
    };
  }, [form.password, tr]);

  function validate(): boolean {
    const next: Partial<Record<keyof FormData, string>> = {};
    if (!form.name.trim()) next.name = tr("member.err.name", "Le nom complet est obligatoire.");
    if (!form.email.trim()) next.email = tr("member.err.email", "L'adresse e-mail est obligatoire.");
    else if (!EMAIL.test(form.email.trim())) next.email = tr("member.err.emailInvalid", "Adresse e-mail non valide.");
    if (!form.organization.trim()) next.organization = tr("member.err.organization", "L'organisation est obligatoire.");
    if (needsPassword) {
      if (form.password.length < 8) next.password = tr("member.err.password", "Au moins 8 caractères.");
      if (form.password !== form.confirmPassword) next.confirmPassword = tr("member.err.confirm", "Les mots de passe ne correspondent pas.");
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!validate()) return;
    setSaving(true);
    setFormError("");

    const optional = (value: string) => value.trim() || undefined;
    const data: MemberInput = {
      full_name: form.name.trim(),
      email: form.email.trim().toLowerCase(),
      role: form.role,
      phone: optional(form.phone),
      organization: optional(form.organization),
      job_title: optional(form.jobTitle),
    };

    try {
      if (isEdit && id) {
        await membersApi.update(id, { ...data, status: form.status, ...(resetPassword ? { password: form.password } : {}) });
        navigate("/administration", { state: { flash: { kind: "updated", id, name: data.full_name } } });
      } else {
        // Une invitation laisse le compte « en attente » jusqu'au choix du mot de passe.
        const created = await membersApi.create({
          ...data,
          access: form.access,
          status: form.access === "invite" ? "pending" : "active",
          ...(form.access === "password" ? { password: form.password } : {}),
        });
        navigate("/administration", {
          state: {
            flash: {
              kind: form.access === "invite" ? "invited" : "created",
              id: created.id,
              name: data.full_name,
              invitation: created.invitation,
            },
          },
        });
      }
    } catch (error) {
      setSaving(false);
      if (isApiError(error, 409)) {
        setErrors((current) => ({ ...current, email: tr("member.err.emailTaken", "Un membre utilise déjà cette adresse.") }));
      } else if (isApiError(error, 422)) {
        setFormError(error.message);
      } else {
        setFormError(tr("member.err.save", "L'enregistrement a échoué. Vérifiez votre connexion et réessayez."));
      }
    }
  }

  const identityDone = Boolean(form.name.trim() && EMAIL.test(form.email.trim()) && form.organization.trim());
  const accessDone = !needsPassword || (form.password.length >= 8 && form.password === form.confirmPassword);
  const style = ROLE_STYLE[form.role];
  const shownStatus: UserStatus = isEdit ? form.status : form.access === "invite" ? "pending" : "active";

  return (
    <AppShell>
      <div className="min-h-full bg-gray-100">
        <div className="space-y-6 px-3 py-4 md:px-4 md:py-5 lg:px-5 lg:py-6">
          {/* ============================ En-tête ============================ */}
          <section className="relative overflow-hidden rounded-xl bg-gradient-to-br from-red-200 via-brand-light to-white p-7 ring-1 ring-brand-red/10 sm:p-8">
            <span className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-white/50" />
            <span className="pointer-events-none absolute -bottom-20 right-28 h-40 w-40 rounded-full bg-red-300/30" />
            <nav aria-label={tr("member.breadcrumb", "Fil d'Ariane")} className="relative flex items-center gap-2 text-xs font-semibold text-gray-500">
              <button type="button" onClick={() => navigate("/administration")} className="transition hover:text-brand-red">
                {tr("administration.title", "Console d'administration")}
              </button>
              <i className="fa-solid fa-chevron-right text-[0.5625rem]" aria-hidden="true" />
              <span className="text-gray-800">{isEdit ? tr("member.editTitle", "Modifier un membre") : tr("member.newTitle", "Ajouter un membre")}</span>
            </nav>
            <div className="relative mt-3 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <h1 className="font-display text-3xl font-extrabold tracking-tight text-gray-900 md:text-4xl">
                  {isEdit ? tr("member.editTitle", "Modifier un membre") : tr("member.newTitle", "Ajouter un membre")}
                </h1>
                <p className="mt-1.5 max-w-xl text-sm text-gray-600">
                  {isEdit
                    ? tr("member.editSubtitle", "Mettez à jour l'identité, le rôle ou l'accès de ce compte.")
                    : tr("member.newSubtitle", "Créez un compte pour un membre de l'équipe et choisissez son rôle.")}
                </p>
              </div>
              <button
                type="button"
                onClick={() => navigate("/administration")}
                className="inline-flex shrink-0 items-center gap-2 rounded-full bg-white px-4 py-2.5 text-sm font-bold text-gray-700 shadow-sm ring-1 ring-gray-200 transition hover:-translate-y-0.5 hover:ring-gray-900"
              >
                <i className="fa-solid fa-arrow-left text-xs" aria-hidden="true" />
                {tr("member.backToAdmin", "Retour à l'administration")}
              </button>
            </div>
          </section>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_21.25rem]">
            {/* ============================ Formulaire ============================ */}
            <form onSubmit={submit} noValidate className="rounded-xl bg-white p-6 ring-1 ring-gray-200 sm:p-8">
              <div className="relative space-y-9">
                {/* 1. Identité */}
                <Step index={1} title={tr("member.identity", "Identité")} hint={tr("member.identityHint", "Les informations visibles par le reste de l'équipe.")} done={identityDone}>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Label text={`${tr("member.fullName", "Nom complet")} *`} error={errors.name}>
                      <input
                        value={form.name}
                        onChange={(e) => update("name", e.target.value)}
                        autoComplete="name"
                        placeholder="Ex. : Amina Hassan"
                        aria-invalid={Boolean(errors.name)}
                        className={`${field} ${errors.name ? fieldError : ""}`}
                      />
                    </Label>
                    <Label text={`${tr("member.email", "Adresse e-mail")} *`} error={errors.email}>
                      <div className="relative">
                        <i className="fa-regular fa-envelope pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-xs text-gray-400" aria-hidden="true" />
                        <input
                          type="email"
                          value={form.email}
                          onChange={(e) => update("email", e.target.value)}
                          autoComplete="email"
                          placeholder="prenom@organisation.org"
                          aria-invalid={Boolean(errors.email)}
                          className={`${field} pl-10 ${errors.email ? fieldError : ""}`}
                        />
                      </div>
                    </Label>
                    <Label text={`${tr("member.organization", "Organisation")} *`} error={errors.organization}>
                      <input
                        list="organizations"
                        value={form.organization}
                        onChange={(e) => update("organization", e.target.value)}
                        placeholder="WenakLabs"
                        aria-invalid={Boolean(errors.organization)}
                        className={`${field} ${errors.organization ? fieldError : ""}`}
                      />
                      <datalist id="organizations">
                        <option value="WenakLabs" />
                        <option value="SaoCheck" />
                      </datalist>
                    </Label>
                    <Label text={tr("member.jobTitle", "Fonction")}>
                      <input value={form.jobTitle} onChange={(e) => update("jobTitle", e.target.value)} placeholder={tr("member.jobTitlePlaceholder", "Ex. : Journaliste vérificatrice")} className={field} />
                    </Label>
                    <Label text={tr("member.phone", "Téléphone")} className="sm:col-span-2">
                      <div className="relative sm:max-w-sm">
                        <i className="fa-solid fa-phone pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-xs text-gray-400" aria-hidden="true" />
                        <input type="tel" value={form.phone} onChange={(e) => update("phone", e.target.value)} autoComplete="tel" placeholder="+235 66 00 00 00" className={`${field} pl-10`} />
                      </div>
                    </Label>
                  </div>
                </Step>

                {/* 2. Rôle */}
                <Step index={2} title={tr("member.role", "Rôle et permissions")} hint={tr("member.roleHint", "Le rôle détermine ce que la personne peut voir, modifier et publier.")} done>
                  <div role="radiogroup" aria-label={tr("member.role", "Rôle et permissions")} className="grid gap-3 sm:grid-cols-2">
                    {ROLES.map((role) => {
                      const active = form.role === role;
                      return (
                        <button
                          key={role}
                          type="button"
                          role="radio"
                          aria-checked={active}
                          onClick={() => update("role", role)}
                          className={`group flex items-start gap-3 rounded-lg p-4 text-left transition duration-300 hover:-translate-y-0.5 hover:shadow-md ${
                            active ? "bg-white shadow-lg ring-2 ring-gray-900" : "bg-gray-50 ring-1 ring-gray-200"
                          }`}
                        >
                          <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br text-white shadow-sm ${ROLE_STYLE[role].gradient}`}>
                            <i className={`fa-solid ${ROLE_STYLE[role].icon}`} aria-hidden="true" />
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="flex items-center justify-between gap-2 text-sm font-bold text-gray-900">
                              {roleLabel(role)}
                              {active && <i className="fa-solid fa-circle-check text-gray-900" aria-hidden="true" />}
                            </span>
                            <span className="mt-1 block text-xs leading-5 text-gray-500">{roleDescription(role)}</span>
                          </span>
                        </button>
                      );
                    })}
                  </div>
                  {form.role === "administrator" && (
                    <p className="mt-3 flex items-start gap-2 rounded-lg bg-amber-50 px-4 py-3 text-xs font-semibold text-amber-800">
                      <i className="fa-solid fa-triangle-exclamation mt-0.5" aria-hidden="true" />
                      {tr("member.adminWarning", "Ce rôle donne un accès complet. Réservez-le aux responsables de la plateforme.")}
                    </p>
                  )}
                </Step>

                {/* 3. Accès */}
                <Step
                  index={3}
                  title={tr("member.access", "Accès au compte")}
                  hint={
                    isEdit
                      ? tr("member.accessHintEdit", "Statut du compte et réinitialisation éventuelle du mot de passe.")
                      : tr("member.accessHint", "Invitez la personne à choisir son mot de passe, ou définissez-le vous-même.")
                  }
                  done={accessDone}
                >
                  {!isEdit ? (
                    <div role="radiogroup" className="grid gap-3 sm:grid-cols-2">
                      {(
                        [
                          ["invite", "fa-paper-plane", tr("member.invite", "Envoyer une invitation"), tr("member.inviteHint", "Un lien sécurisé est envoyé par e-mail. Le compte reste « en attente » jusqu'à la première connexion.")],
                          ["password", "fa-key", tr("member.setPassword", "Définir un mot de passe"), tr("member.setPasswordHint", "Le compte est actif immédiatement. Communiquez le mot de passe par un canal sûr.")],
                        ] as const
                      ).map(([mode, icon, title, hint]) => {
                        const active = form.access === mode;
                        return (
                          <button
                            key={mode}
                            type="button"
                            role="radio"
                            aria-checked={active}
                            onClick={() => update("access", mode)}
                            className={`flex items-start gap-3 rounded-lg p-4 text-left transition duration-300 ${
                              active ? "bg-gray-900 text-white shadow-lg" : "bg-gray-50 text-gray-700 ring-1 ring-gray-200 hover:bg-white hover:shadow-sm"
                            }`}
                          >
                            <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${active ? "bg-brand-red text-white" : "bg-white text-gray-500"}`}>
                              <i className={`fa-solid ${icon}`} aria-hidden="true" />
                            </span>
                            <span>
                              <span className="block text-sm font-bold">{title}</span>
                              <span className={`mt-1 block text-xs leading-5 ${active ? "text-white/70" : "text-gray-500"}`}>{hint}</span>
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <div>
                        <p className="text-sm font-semibold text-gray-700">{tr("member.status", "Statut du compte")}</p>
                        <div role="radiogroup" className="mt-2 grid grid-cols-3 gap-1 rounded-lg bg-gray-100 p-1 sm:max-w-md">
                          {(["active", "pending", "disabled"] as UserStatus[]).map((s) => (
                            <button
                              key={s}
                              type="button"
                              role="radio"
                              aria-checked={form.status === s}
                              onClick={() => update("status", s)}
                              className={`rounded-xl px-3 py-2 text-xs font-bold transition ${form.status === s ? "bg-white text-gray-900 shadow-sm" : "text-gray-500 hover:text-gray-900"}`}
                            >
                              {statusLabel(s)}
                            </button>
                          ))}
                        </div>
                      </div>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={resetPassword}
                        onClick={() => setResetPassword(!resetPassword)}
                        className="inline-flex items-center gap-3 text-sm font-semibold text-gray-700"
                      >
                        <span className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${resetPassword ? "bg-brand-red" : "bg-gray-300"}`}>
                          <span className={`inline-block h-4 w-4 rounded-full bg-white shadow transition-transform ${resetPassword ? "translate-x-6" : "translate-x-1"}`} />
                        </span>
                        {tr("member.resetPassword", "Définir un nouveau mot de passe")}
                      </button>
                    </div>
                  )}

                  {needsPassword && (
                    <div className="mt-4 grid gap-4 rounded-lg bg-gray-50 p-4 ring-1 ring-gray-200 sm:grid-cols-2">
                      <Label text={`${tr("member.password", "Mot de passe")} *`} error={errors.password}>
                        <div className="relative">
                          <input
                            type={showPassword ? "text" : "password"}
                            value={form.password}
                            onChange={(e) => update("password", e.target.value)}
                            autoComplete="new-password"
                            aria-invalid={Boolean(errors.password)}
                            className={`${field} bg-white pr-12 font-mono ${errors.password ? fieldError : ""}`}
                          />
                          <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            aria-label={showPassword ? tr("member.hide", "Masquer") : tr("member.show", "Afficher")}
                            className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-gray-400 transition hover:bg-gray-100 hover:text-gray-900"
                          >
                            <i className={`fa-solid ${showPassword ? "fa-eye-slash" : "fa-eye"} text-xs`} aria-hidden="true" />
                          </button>
                        </div>
                      </Label>
                      <Label text={`${tr("member.confirm", "Confirmation")} *`} error={errors.confirmPassword}>
                        <input
                          type={showPassword ? "text" : "password"}
                          value={form.confirmPassword}
                          onChange={(e) => update("confirmPassword", e.target.value)}
                          autoComplete="new-password"
                          aria-invalid={Boolean(errors.confirmPassword)}
                          className={`${field} bg-white font-mono ${errors.confirmPassword ? fieldError : ""}`}
                        />
                      </Label>
                      <div className="sm:col-span-2">
                        <div className="flex gap-1.5" aria-hidden="true">
                          {[1, 2, 3].map((level) => (
                            <span
                              key={level}
                              className={`h-1.5 flex-1 rounded-full transition-colors duration-300 ${
                                strength.score >= level ? (strength.score === 1 ? "bg-red-400" : strength.score === 2 ? "bg-amber-500" : "bg-green-500") : "bg-gray-200"
                              }`}
                            />
                          ))}
                        </div>
                        <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs">
                          <span className="text-gray-500">
                            {strength.label
                              ? `${tr("member.strength", "Robustesse")} : ${strength.label}`
                              : tr("member.passwordRule", "8 caractères minimum, avec chiffres et symboles de préférence.")}
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              const pwd = generatePassword();
                              setForm((current) => ({ ...current, password: pwd, confirmPassword: pwd }));
                              setErrors((current) => ({ ...current, password: undefined, confirmPassword: undefined }));
                              setShowPassword(true);
                            }}
                            className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 font-bold text-brand-red transition hover:bg-brand-light"
                          >
                            <i className="fa-solid fa-wand-magic-sparkles" aria-hidden="true" />
                            {tr("member.generate", "Générer un mot de passe sûr")}
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </Step>

                <span className="absolute bottom-10 left-5 top-10 w-px bg-gray-200" aria-hidden="true" />
              </div>

              {formError && (
                <p role="alert" className="mt-8 rounded-lg bg-brand-light px-4 py-3 text-sm font-semibold text-brand-red">
                  {formError}
                </p>
              )}

              <div className="mt-8 flex flex-col-reverse gap-3 border-t border-gray-100 pt-6 sm:flex-row sm:items-center sm:justify-between">
                <button
                  type="button"
                  onClick={() => navigate("/administration")}
                  className="inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-bold text-gray-600 transition hover:bg-gray-100 hover:text-gray-900"
                >
                  {tr("common.cancel", "Annuler")}
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="group inline-flex items-center justify-center gap-3 rounded-full bg-brand-red py-2 pl-6 pr-2 text-sm font-bold text-white shadow-lg shadow-brand-red/25 transition duration-300 hover:-translate-y-0.5 hover:shadow-xl disabled:translate-y-0 disabled:opacity-70"
                >
                  {isEdit
                    ? tr("member.save", "Enregistrer les modifications")
                    : form.access === "invite"
                      ? tr("member.createInvite", "Créer et inviter")
                      : tr("member.create", "Créer le membre")}
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-brand-red transition duration-300 group-hover:-rotate-12">
                    <i className={`fa-solid ${saving ? "fa-spinner fa-spin" : isEdit ? "fa-check" : "fa-user-plus"} text-xs`} aria-hidden="true" />
                  </span>
                </button>
              </div>
            </form>

            {/* ============================ Panneau latéral ============================ */}
            <aside className="space-y-6 lg:sticky lg:top-6 lg:self-start">
              {/* Carte du membre */}
              <section className="relative overflow-hidden rounded-xl bg-gradient-to-br from-gray-900 via-red-950 to-brand-red p-6 text-white shadow-lg">
                <span className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full border border-white/10" />
                <p className="relative text-[0.625rem] font-bold uppercase tracking-widest text-white/60">{tr("member.preview", "Aperçu dans l'annuaire")}</p>
                <div className="relative mt-4 rounded-lg bg-white p-5 text-gray-900 shadow-xl">
                  <div className="flex items-center gap-4">
                    <span className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-gradient-to-br font-display text-lg font-extrabold text-white ring-4 ring-gray-100 ${style.gradient}`}>
                      {form.name.trim() ? initialsOf(form.name) : <i className="fa-solid fa-user text-base" aria-hidden="true" />}
                    </span>
                    <div className="min-w-0">
                      <p className={`truncate font-display text-base font-bold ${form.name ? "text-gray-900" : "text-gray-300"}`}>{form.name || tr("member.namePreview", "Nom du membre")}</p>
                      <p className="truncate text-xs text-gray-500">{[form.jobTitle, form.organization].filter(Boolean).join(" · ") || "—"}</p>
                    </div>
                  </div>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-gray-100 px-2.5 py-1 text-[0.6875rem] font-bold text-gray-700">
                      <span className={`h-2 w-2 rounded-full ${style.dot}`} />
                      {roleLabel(form.role)}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[0.6875rem] font-bold ${
                        shownStatus === "active" ? "bg-green-50 text-green-700" : shownStatus === "pending" ? "bg-amber-50 text-amber-700" : "bg-gray-100 text-gray-500"
                      }`}
                    >
                      {statusLabel(shownStatus)}
                    </span>
                  </div>
                  <p className={`mt-3 truncate border-t border-gray-100 pt-3 text-xs ${form.email ? "text-gray-600" : "text-gray-300"}`}>
                    <i className="fa-regular fa-envelope mr-1.5" aria-hidden="true" />
                    {form.email || "prenom@organisation.org"}
                  </p>
                </div>
              </section>

              {/* Permissions */}
              <section className="rounded-xl bg-white p-6 ring-1 ring-gray-200">
                <div className="flex items-center gap-3">
                  <span className={`flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br text-white ${style.gradient}`}>
                    <i className={`fa-solid ${style.icon}`} aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-[0.625rem] font-bold uppercase tracking-widest text-gray-400">{tr("member.canDo", "Ce que ce rôle permet")}</p>
                    <p className="font-display text-base font-bold text-gray-900">{roleLabel(form.role)}</p>
                  </div>
                </div>
                <ul className="mt-4 space-y-2.5">
                  {permissions[form.role].map((perm) => (
                    <li key={perm} className="flex items-start gap-2.5 text-sm text-gray-700">
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-green-100 text-[0.625rem] text-green-700">
                        <i className="fa-solid fa-check" aria-hidden="true" />
                      </span>
                      {perm}
                    </li>
                  ))}
                </ul>
              </section>

              {!isEdit && (
                <section className="rounded-xl bg-brand-light p-6 ring-1 ring-brand-red/10">
                  <p className="flex items-center gap-2 text-sm font-bold text-brand-red">
                    <i className="fa-solid fa-circle-info" aria-hidden="true" />
                    {tr("member.next", "Et ensuite ?")}
                  </p>
                  <p className="mt-2 text-sm leading-6 text-gray-700">
                    {form.access === "invite"
                      ? tr("member.nextInvite", "La personne reçoit un e-mail pour activer son compte. Elle apparaît « en attente » dans l'annuaire jusqu'à sa première connexion.")
                      : tr("member.nextPassword", "Le compte est actif immédiatement. Demandez à la personne de changer son mot de passe à la première connexion.")}
                  </p>
                </section>
              )}
            </aside>
          </div>
        </div>
      </div>
    </AppShell>
  );
}

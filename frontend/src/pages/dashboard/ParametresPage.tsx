import { useEffect, useMemo, useRef, useState, type ChangeEvent, type FormEvent, type ReactNode } from "react";
import { useNavigate } from "react-router-dom";

import AppShell from "../../components/layout/AppShell";
import { useAuth } from "../../context/AuthContext";
import { useLanguage } from "../../context/LanguageContext";
import { isApiError, tokenStore } from "../../services/api";
import { profileApi, refreshTeamData, type ProfileInput } from "../../services/team";
import {
  PASSWORD_LIMITS,
  PROFILE_LIMITS,
  initialsOf,
  preferencesOf,
  type InterfaceLanguage,
  type NotificationPreferences,
  type User,
  type UserRole,
  type UserStatus,
} from "../../types/user";

/* ================================================================== */
/* Types et constantes                                                 */
/* ================================================================== */

type TabId = "profile" | "notifications" | "language" | "security" | "preferences";

/** Champs texte du profil, avec les noms de l'API. */
type ProfileField = "full_name" | "phone" | "organization" | "job_title" | "bio";
type ProfileErrorKey = ProfileField | "avatar";
type ProfileDraft = Record<ProfileField, string> & { avatar: string };

/** Champs du changement de mot de passe (les deux premiers portent les noms de l'API). */
type PasswordField = "current_password" | "new_password" | "confirm";
type PasswordDraft = Record<PasswordField, string>;

type FieldErrors<K extends string> = Partial<Record<K, string>>;

/** Message affiché en haut de page : une clé de traduction, ou un texte déjà rédigé (message de l'API). */
type Feedback = { tone: "success" | "error"; key: string; text?: string } | null;

const PROFILE_FIELDS: readonly ProfileField[] = ["full_name", "phone", "organization", "job_title", "bio"];
const PROFILE_ERROR_KEYS: readonly ProfileErrorKey[] = [...PROFILE_FIELDS, "avatar"];
const PASSWORD_ERROR_KEYS: readonly PasswordField[] = ["current_password", "new_password"];

const MAX_LENGTH: Record<ProfileField, number> = {
  full_name: PROFILE_LIMITS.fullName,
  phone: PROFILE_LIMITS.phone,
  organization: PROFILE_LIMITS.organization,
  job_title: PROFILE_LIMITS.jobTitle,
  bio: PROFILE_LIMITS.bio,
};

const EMPTY_PASSWORDS: PasswordDraft = { current_password: "", new_password: "", confirm: "" };

/** Photo d'origine acceptée avant réduction, et taille de la photo enregistrée (carré, en pixels). */
const PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp"];
const PHOTO_MAX_BYTES = 10 * 1024 * 1024;
const AVATAR_SIZE = 256;

const SUCCESS_DURATION = 4000;

const languages: { value: InterfaceLanguage; label: string; native: string; code: string; status: string }[] = [
  { value: "fr", label: "Français", native: "Français", code: "FR", status: "La plateforme est actuellement affichée en français." },
  { value: "en", label: "Anglais", native: "English", code: "EN", status: "The platform is currently displayed in English." },
  { value: "ar", label: "Arabe", native: "العربية", code: "AR", status: "يتم عرض المنصة حالياً باللغة العربية." },
];

/** Permissions affichées pour chaque rôle (clés `member.perm.*`). */
const ROLE_PERMISSIONS: Record<UserRole, string[]> = {
  administrator: ["manageMembers", "configure", "sources", "publish"],
  seniorFactChecker: ["investigate", "verdict", "publish", "corrections"],
  mediaEditor: ["write", "education", "publish"],
  analyst: ["monitoring", "signals", "submit", "publish"],
};

const STATUS_TONE: Record<UserStatus, string> = {
  active: "bg-green-100 text-green-700",
  pending: "bg-amber-100 text-amber-700",
  disabled: "bg-gray-200 text-gray-600",
};

/* ================================================================== */
/* Fonctions utilitaires                                               */
/* ================================================================== */

function draftFromUser(user: User): ProfileDraft {
  return {
    full_name: user.full_name,
    phone: user.phone ?? "",
    organization: user.organization ?? "",
    job_title: user.job_title ?? "",
    bio: user.bio ?? "",
    avatar: user.avatar ?? "",
  };
}

/** Champs réellement modifiés, prêts pour PATCH /auth/me (texte nettoyé ; chaîne vide = effacer). */
function changedFields(draft: ProfileDraft, user: User): ProfileInput {
  const saved = draftFromUser(user);
  const changes: ProfileInput = {};
  for (const field of PROFILE_FIELDS) {
    const value = draft[field].trim();
    if (value !== saved[field].trim()) changes[field] = value;
  }
  if (draft.avatar !== saved.avatar) changes.avatar = draft.avatar;
  return changes;
}

function sameNotifications(a: NotificationPreferences, b: NotificationPreferences): boolean {
  return a.realtime === b.realtime && a.critical === b.critical && a.weekly === b.weekly;
}

function hasKeys(value: object): boolean {
  return Object.keys(value).length > 0;
}

function omit<K extends string>(errors: FieldErrors<K>, key: K): FieldErrors<K> {
  if (!(key in errors)) return errors;
  const next = { ...errors };
  delete next[key];
  return next;
}

/** Longueur en caractères, comme la compte l'API (un emoji = 1). */
function charCount(value: string): number {
  return [...value].length;
}

function utf8Bytes(value: string): number {
  return new TextEncoder().encode(value).length;
}

/** Erreurs 422 de FastAPI rattachées aux champs du formulaire. */
function fieldErrorsFrom<K extends string>(error: unknown, fields: readonly K[]): FieldErrors<K> {
  if (!isApiError(error, 422) || !Array.isArray(error.detail)) return {};
  const known: readonly string[] = fields;
  const errors: FieldErrors<K> = {};
  for (const issue of error.detail as { loc?: unknown[]; msg?: unknown }[]) {
    const field = issue.loc?.find((part): part is K => typeof part === "string" && known.includes(part));
    if (field && typeof issue.msg === "string" && !errors[field]) {
      errors[field] = issue.msg.replace(/^Value error,\s*/, "");
    }
  }
  return errors;
}

function formatDateTime(value: string | null, locale: string): string | null {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeStyle: "short" }).format(date);
}

function formatDate(value: string | null, locale: string): string | null {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return new Intl.DateTimeFormat(locale, { dateStyle: "long" }).format(date);
}

function loadImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => {
      URL.revokeObjectURL(url);
      resolve(image);
    };
    image.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Image illisible"));
    };
    image.src = url;
  });
}

/**
 * Recadre la photo au centre en carré de 256 px au plus, puis l'encode en WebP
 * (JPEG si le navigateur ne sait pas produire de WebP) sous la limite de l'API.
 */
async function resizeAvatar(file: File): Promise<string> {
  const image = await loadImage(file);
  const side = Math.min(image.naturalWidth, image.naturalHeight);
  if (!side) throw new Error("Image vide");

  const size = Math.min(AVATAR_SIZE, side);
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Canvas indisponible");

  const sx = (image.naturalWidth - side) / 2;
  const sy = (image.naturalHeight - side) / 2;
  const draw = (background?: string) => {
    context.clearRect(0, 0, size, size);
    if (background) {
      context.fillStyle = background;
      context.fillRect(0, 0, size, size);
    }
    context.imageSmoothingQuality = "high";
    context.drawImage(image, sx, sy, side, side, 0, 0, size, size);
  };

  draw();
  for (const quality of [0.86, 0.72, 0.58]) {
    const webp = canvas.toDataURL("image/webp", quality);
    if (!webp.startsWith("data:image/webp")) break; // WebP non pris en charge (ancien Safari)
    if (webp.length <= PROFILE_LIMITS.avatar) return webp;
  }

  draw("#ffffff"); // le JPEG n'a pas de transparence
  for (const quality of [0.86, 0.72, 0.58, 0.44]) {
    const jpeg = canvas.toDataURL("image/jpeg", quality);
    if (jpeg.length <= PROFILE_LIMITS.avatar) return jpeg;
  }
  throw new Error("Photo trop lourde");
}

function downloadText(filename: string, content: string) {
  const url = URL.createObjectURL(new Blob([content], { type: "text/plain;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/* ================================================================== */
/* Éléments visuels réutilisables                                      */
/* ================================================================== */

const card = "rounded-xl bg-white p-6 ring-1 ring-gray-200 transition-shadow duration-300 hover:shadow-lg sm:p-7";
const field =
  "mt-2 w-full rounded-lg border border-transparent bg-gray-100 px-4 py-3 text-sm text-gray-900 outline-none transition focus:bg-white focus:ring-2 focus:ring-brand-red/20 disabled:cursor-not-allowed disabled:opacity-60";
const invalidField = "bg-white ring-2 ring-brand-red/40";

function inputClass(error?: string, extra = ""): string {
  return [field, error ? invalidField : "", extra].filter(Boolean).join(" ");
}

/** Attributs d'accessibilité d'un champ (message d'erreur ou d'aide associé). */
function describe(id: string, error?: string, hint?: string) {
  return {
    id,
    "aria-invalid": error ? true : undefined,
    "aria-describedby": error ? `${id}-error` : hint ? `${id}-hint` : undefined,
  };
}

function Field({
  id,
  label,
  error,
  hint,
  className = "",
  children,
}: {
  id: string;
  label: string;
  error?: string;
  hint?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={className}>
      <label htmlFor={id} className="text-sm font-semibold text-gray-700">
        {label}
      </label>
      {children}
      {error ? (
        <p id={`${id}-error`} className="mt-1.5 text-xs font-semibold text-brand-red">
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className="mt-1.5 text-xs text-gray-400">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

function Switch({
  checked,
  onChange,
  label,
  disabled,
}: {
  checked: boolean;
  onChange: (value: boolean) => void;
  label: string;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors duration-300 focus:outline-none focus-visible:ring-4 focus-visible:ring-brand-red/20 disabled:opacity-60 ${
        checked ? "bg-brand-red" : "bg-gray-300"
      }`}
    >
      <span
        className={`inline-block h-5 w-5 rounded-full bg-white shadow transition-transform duration-300 ${
          checked ? "translate-x-6" : "translate-x-1"
        }`}
      />
    </button>
  );
}

function InfoRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-wrap items-baseline gap-x-2 text-sm">
      <dt className="text-gray-400">{label} :</dt>
      <dd className="min-w-0 break-words font-semibold text-gray-800">{children}</dd>
    </div>
  );
}

function Spinner() {
  return <i className="fa-solid fa-circle-notch animate-spin" aria-hidden="true" />;
}

function PrimaryButton({
  children,
  onClick,
  disabled,
  type = "button",
}: {
  children: ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  type?: "button" | "submit";
}) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className="inline-flex items-center justify-center gap-2 rounded-full bg-brand-red px-6 py-2.5 text-sm font-bold text-white shadow-md shadow-brand-red/25 transition duration-300 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-brand-red/30 disabled:translate-y-0 disabled:cursor-not-allowed disabled:opacity-60 disabled:shadow-none"
    >
      {children}
    </button>
  );
}

function GhostButton({ children, onClick, disabled }: { children: ReactNode; onClick: () => void; disabled?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="inline-flex items-center justify-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-bold text-gray-700 ring-1 ring-gray-300 transition duration-300 hover:-translate-y-0.5 hover:ring-gray-900 disabled:translate-y-0 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:ring-gray-300"
    >
      {children}
    </button>
  );
}

/* ================================================================== */
/* Page                                                                */
/* ================================================================== */

export default function ParametresPage() {
  const { user } = useAuth();
  const { t } = useLanguage();

  if (!user) {
    return (
      <AppShell>
        <div className="flex min-h-full items-center justify-center gap-2 bg-gray-100 p-8 text-sm text-gray-500">
          <Spinner />
          {t("common.loadingSpace")}
        </div>
      </AppShell>
    );
  }

  // La clé repart d'un formulaire neuf si un autre compte se connecte.
  return <SettingsView key={user.id} user={user} />;
}

function SettingsView({ user }: { user: User }) {
  const navigate = useNavigate();
  const { setUser, login, logout } = useAuth();
  const { language, setLanguage, t } = useLanguage();

  const prefs = preferencesOf(user);

  const [activeTab, setActiveTab] = useState<TabId>("profile");
  const [feedback, setFeedback] = useState<Feedback>(null);

  // Profil
  const [draft, setDraft] = useState<ProfileDraft>(() => draftFromUser(user));
  const [profileErrors, setProfileErrors] = useState<FieldErrors<ProfileErrorKey>>({});
  const [savingProfile, setSavingProfile] = useState(false);
  const [photoBusy, setPhotoBusy] = useState(false);
  const [photoMenuOpen, setPhotoMenuOpen] = useState(false);

  // Préférences (langue et notifications partagent la même requête : une seule à la fois)
  const [notifications, setNotifications] = useState<NotificationPreferences>(() => prefs.notifications);
  const [savingPrefs, setSavingPrefs] = useState(false);

  // Mot de passe
  const [passwords, setPasswords] = useState<PasswordDraft>(EMPTY_PASSWORDS);
  const [passwordErrors, setPasswordErrors] = useState<FieldErrors<PasswordField>>({});
  const [changingPassword, setChangingPassword] = useState(false);
  const [showPasswords, setShowPasswords] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const nameInputRef = useRef<HTMLInputElement>(null);
  const photoRef = useRef<HTMLDivElement>(null);
  const settingsRef = useRef<HTMLElement>(null);

  const changes = useMemo(() => changedFields(draft, user), [draft, user]);
  const profileDirty = hasKeys(changes);
  const notificationsDirty = !sameNotifications(notifications, prefs.notifications);
  const avatarPending = draft.avatar !== (user.avatar ?? "");

  const locale = language;
  const remembered = tokenStore.remembered();
  const roleLabel = t(`administration.roles.${user.role}`);
  const statusLabel = t(`administration.status.${user.status}`);
  const lastLogin = formatDateTime(user.last_login_at, locale) ?? t("settings.never");
  const memberSince = formatDate(user.created_at, locale) ?? "—";
  const currentLanguage = languages.find((l) => l.value === language) ?? languages[0];

  // Le message de réussite disparaît de lui-même ; une erreur reste jusqu'à la prochaine action.
  useEffect(() => {
    if (feedback?.tone !== "success") return;
    const timer = window.setTimeout(() => setFeedback(null), SUCCESS_DURATION);
    return () => window.clearTimeout(timer);
  }, [feedback]);

  // Fermeture du menu photo au clic extérieur ou avec Échap.
  useEffect(() => {
    if (!photoMenuOpen) return;
    const onPointerDown = (event: MouseEvent) => {
      if (!photoRef.current?.contains(event.target as Node)) setPhotoMenuOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setPhotoMenuOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [photoMenuOpen]);

  /* ---------------------------- Profil ---------------------------- */

  function updateDraft(key: ProfileField, value: string) {
    setDraft((current) => ({ ...current, [key]: value }));
    setProfileErrors((current) => omit(current, key));
  }

  function validateProfile(): FieldErrors<ProfileErrorKey> {
    const errors: FieldErrors<ProfileErrorKey> = {};
    if (charCount(draft.full_name.trim()) < PROFILE_LIMITS.fullNameMin) errors.full_name = t("settings.nameTooShort");
    for (const key of PROFILE_FIELDS) {
      if (!errors[key] && charCount(draft[key].trim()) > MAX_LENGTH[key]) {
        errors[key] = t("settings.tooLong").replace("{max}", String(MAX_LENGTH[key]));
      }
    }
    return errors;
  }

  async function saveProfile(event?: FormEvent) {
    event?.preventDefault();
    if (!profileDirty || savingProfile || photoBusy) return;

    const errors = validateProfile();
    setProfileErrors(errors);
    if (hasKeys(errors)) {
      setFeedback({ tone: "error", key: "settings.checkFields" });
      return;
    }

    setSavingProfile(true);
    setFeedback(null);
    try {
      const updated = await profileApi.update(changes);
      setUser(updated);
      setDraft(draftFromUser(updated));
      refreshTeamData(); // l'annuaire des membres affiche aussi le nom et la photo
      setFeedback({ tone: "success", key: "settings.saveSuccess" });
    } catch (error) {
      const serverErrors = fieldErrorsFrom(error, PROFILE_ERROR_KEYS);
      setProfileErrors(serverErrors);
      setFeedback(
        hasKeys(serverErrors)
          ? { tone: "error", key: "settings.checkFields" }
          : { tone: "error", key: "settings.saveError", text: isApiError(error) && error.status !== 422 ? error.message : undefined },
      );
    } finally {
      setSavingProfile(false);
    }
  }

  function cancelChanges() {
    setDraft(draftFromUser(user));
    setProfileErrors({});
    setFeedback(null);
  }

  function editProfile() {
    setActiveTab("profile");
    settingsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    window.setTimeout(() => nameInputRef.current?.focus(), 350);
  }

  /* ----------------------------- Photo ---------------------------- */

  function openPhotoPicker() {
    setPhotoMenuOpen(false);
    fileInputRef.current?.click();
  }

  async function handlePhotoChange(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const file = input.files?.[0];
    input.value = ""; // permet de choisir à nouveau le même fichier
    if (!file) return;

    if (!PHOTO_TYPES.includes(file.type) || file.size > PHOTO_MAX_BYTES) {
      setProfileErrors((current) => ({ ...current, avatar: t("settings.invalidPhoto") }));
      return;
    }

    setPhotoBusy(true);
    try {
      const avatar = await resizeAvatar(file);
      setDraft((current) => ({ ...current, avatar }));
      setProfileErrors((current) => omit(current, "avatar"));
      setActiveTab("profile");
    } catch {
      setProfileErrors((current) => ({ ...current, avatar: t("settings.photoUnreadable") }));
    } finally {
      setPhotoBusy(false);
    }
  }

  function removePhoto() {
    setDraft((current) => ({ ...current, avatar: "" }));
    setProfileErrors((current) => omit(current, "avatar"));
    setPhotoMenuOpen(false);
    setActiveTab("profile");
  }

  /* -------------------------- Préférences ------------------------- */

  async function chooseLanguage(next: InterfaceLanguage) {
    if (savingPrefs) return;
    setLanguage(next); // l'interface change tout de suite
    if (next === prefs.language) return;

    setSavingPrefs(true);
    try {
      const updated = await profileApi.update({ preferences: { ...prefs, language: next } });
      setUser(updated);
      setFeedback({ tone: "success", key: "settings.languageSaved" });
    } catch {
      setFeedback({ tone: "error", key: "settings.languageSaveError" });
    } finally {
      setSavingPrefs(false);
    }
  }

  async function saveNotifications() {
    if (!notificationsDirty || savingPrefs) return;
    setSavingPrefs(true);
    setFeedback(null);
    try {
      const updated = await profileApi.update({ preferences: { ...prefs, notifications } });
      setUser(updated);
      setNotifications(preferencesOf(updated).notifications);
      setFeedback({ tone: "success", key: "settings.saveSuccess" });
    } catch (error) {
      setFeedback({ tone: "error", key: "settings.saveError", text: isApiError(error) ? error.message : undefined });
    } finally {
      setSavingPrefs(false);
    }
  }

  /* -------------------------- Mot de passe ------------------------ */

  function updatePassword(key: PasswordField, value: string) {
    setPasswords((current) => ({ ...current, [key]: value }));
    setPasswordErrors((current) => omit(current, key));
  }

  function validatePasswords(): FieldErrors<PasswordField> {
    const errors: FieldErrors<PasswordField> = {};
    const { current_password: current, new_password: next, confirm } = passwords;
    if (!current) errors.current_password = t("settings.currentPasswordRequired");
    if (charCount(next) < PASSWORD_LIMITS.minLength) errors.new_password = t("settings.passwordTooShort");
    else if (utf8Bytes(next) > PASSWORD_LIMITS.maxBytes) errors.new_password = t("settings.passwordTooLong");
    else if (next === current) errors.new_password = t("settings.passwordSame");
    if (confirm !== next) errors.confirm = t("settings.passwordMismatch");
    return errors;
  }

  async function changePassword(event: FormEvent) {
    event.preventDefault();
    if (changingPassword) return;

    const errors = validatePasswords();
    setPasswordErrors(errors);
    if (hasKeys(errors)) return;

    // À lire avant le changement : la reconnexion garde le même choix « Se souvenir de moi ».
    const remember = tokenStore.remembered();
    const { email } = user;
    const nextPassword = passwords.new_password;

    setChangingPassword(true);
    setFeedback(null);
    try {
      await profileApi.changePassword(passwords.current_password, nextPassword);
    } catch (error) {
      if (isApiError(error, 400)) {
        setPasswordErrors({ current_password: t("settings.wrongCurrentPassword") });
      } else {
        const serverErrors = fieldErrorsFrom(error, PASSWORD_ERROR_KEYS);
        setPasswordErrors(serverErrors);
        // 429 (trop de tentatives) et autres : le message de l'API est affiché tel quel.
        setFeedback({ tone: "error", key: "settings.passwordError", text: isApiError(error) && !hasKeys(serverErrors) ? error.message : undefined });
      }
      setChangingPassword(false);
      return;
    }

    // Le serveur a fermé toutes les sessions, y compris celle-ci : on rouvre la session avec le nouveau mot de passe.
    setPasswords(EMPTY_PASSWORDS);
    try {
      await login(email, nextPassword, remember);
      setFeedback({ tone: "success", key: "settings.passwordChanged" });
      setChangingPassword(false);
    } catch {
      logout();
      navigate("/connexion", { replace: true });
    }
  }

  /* ----------------------------- Divers --------------------------- */

  function exportProfile() {
    const content = [
      "SaoCheck",
      "",
      `${t("settings.fullName")}: ${user.full_name}`,
      `${t("settings.email")}: ${user.email}`,
      `${t("settings.role")}: ${roleLabel}`,
      `${t("settings.jobTitle")}: ${user.job_title || "-"}`,
      `${t("settings.organization")}: ${user.organization || "-"}`,
      `${t("settings.phone")}: ${user.phone || "-"}`,
      `${t("settings.language")}: ${prefs.language}`,
      `${t("settings.memberSince")}: ${memberSince}`,
      "",
      `${t("settings.bio")}:`,
      user.bio || "-",
    ].join("\n");
    downloadText("saocheck-profil.txt", content);
  }

  function signOut() {
    logout();
    navigate("/connexion", { replace: true });
  }

  /* ----------------------------- Rendu ---------------------------- */

  const tabs: { id: TabId; label: string; icon: string }[] = [
    { id: "profile", label: t("settings.profile"), icon: "fa-user" },
    { id: "notifications", label: t("settings.notifications"), icon: "fa-bell" },
    { id: "language", label: t("settings.language"), icon: "fa-language" },
    { id: "security", label: t("settings.security"), icon: "fa-shield-halved" },
    { id: "preferences", label: t("settings.preferences"), icon: "fa-sliders" },
  ];

  const notificationItems: { key: keyof NotificationPreferences; title: string; text: string; tone: string; icon: string }[] = [
    { key: "realtime", title: t("settings.realtimeAlerts"), text: t("settings.realtimeAlertsHint"), tone: "bg-brand-light", icon: "fa-bolt" },
    { key: "critical", title: t("settings.criticalAlerts"), text: t("settings.criticalAlertsHint"), tone: "bg-red-50", icon: "fa-triangle-exclamation" },
    { key: "weekly", title: t("settings.weeklyDigest"), text: t("settings.weeklyDigestHint"), tone: "bg-gray-100", icon: "fa-calendar-week" },
  ];

  const chips = [
    { icon: "fa-envelope", label: user.email },
    { icon: "fa-id-badge", label: roleLabel },
    ...(user.job_title ? [{ icon: "fa-briefcase", label: user.job_title }] : []),
    { icon: "fa-language", label: currentLanguage.native },
  ];

  const accountTiles = [
    { icon: "fa-id-badge", label: t("settings.role"), value: roleLabel },
    { icon: "fa-laptop", label: t("settings.session"), value: remembered ? t("settings.sessionRemembered") : t("settings.sessionTab") },
    { icon: "fa-clock-rotate-left", label: t("settings.lastLogin"), value: lastLogin },
    { icon: "fa-calendar-check", label: t("settings.memberSince"), value: memberSince },
  ];

  const passwordType = showPasswords ? "text" : "password";

  return (
    <AppShell>
      <div className="min-h-full bg-gray-100">
        <div className="space-y-6 px-3 py-4 md:px-4 md:py-5 lg:px-5 lg:py-6">
          {/* ============================ En-tête ============================ */}
          <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h1 className="font-display text-3xl font-extrabold tracking-tight text-gray-900 md:text-4xl max-sm:sr-only">{t("settings.title")}</h1>
              <p className="mt-1.5 text-sm text-gray-500">{t("settings.subtitle")}</p>
            </div>
            <div className="flex items-center gap-3">
              <GhostButton onClick={exportProfile}>
                <i className="fa-solid fa-download" aria-hidden="true" />
                {t("settings.exportProfile")}
              </GhostButton>
              <button
                type="button"
                onClick={signOut}
                title={t("settings.logout")}
                aria-label={t("settings.logout")}
                className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-gray-600 ring-1 ring-gray-300 transition duration-300 hover:bg-brand-red hover:text-white hover:ring-brand-red"
              >
                <i className="fa-solid fa-right-from-bracket" aria-hidden="true" />
              </button>
            </div>
          </header>

          {feedback && (
            <div
              role={feedback.tone === "error" ? "alert" : "status"}
              className={`flex items-center gap-3 rounded-lg bg-white px-5 py-3.5 text-sm font-semibold text-gray-800 shadow-sm ring-1 ${
                feedback.tone === "error" ? "ring-brand-red/30" : "ring-green-200"
              }`}
            >
              <span
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
                  feedback.tone === "error" ? "bg-brand-light text-brand-red" : "bg-green-100 text-green-700"
                }`}
              >
                <i className={`fa-solid ${feedback.tone === "error" ? "fa-exclamation" : "fa-check"} text-xs`} aria-hidden="true" />
              </span>
              <span className="min-w-0 flex-1">{feedback.text ?? t(feedback.key)}</span>
              <button
                type="button"
                onClick={() => setFeedback(null)}
                aria-label={t("common.close")}
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-gray-400 transition hover:bg-gray-100 hover:text-gray-700"
              >
                <i className="fa-solid fa-xmark" aria-hidden="true" />
              </button>
            </div>
          )}

          {/* ============================ Ligne 1 ============================ */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            {/* Carte profil */}
            <section className={`${card} relative flex items-center lg:col-span-2`}>
              <button
                type="button"
                onClick={editProfile}
                aria-label={t("settings.editProfile")}
                title={t("settings.editProfile")}
                className="absolute right-6 top-6 flex h-9 w-9 items-center justify-center rounded-full text-gray-400 transition hover:bg-brand-light hover:text-brand-red"
              >
                <i className="fa-solid fa-pen-to-square" aria-hidden="true" />
              </button>

              <div className="flex w-full flex-col gap-7 sm:flex-row sm:items-center">
                {/* Photo (aperçu du brouillon, enregistrée avec le profil) */}
                <div ref={photoRef} className="relative mx-auto shrink-0 sm:mx-0">
                  <button
                    type="button"
                    onClick={() => setPhotoMenuOpen((value) => !value)}
                    disabled={photoBusy}
                    aria-haspopup="menu"
                    aria-expanded={photoMenuOpen}
                    aria-label={t("settings.changePhoto")}
                    className="group relative block rounded-full bg-gradient-to-br from-brand-red via-red-400 to-brand-light p-1.5 shadow-lg shadow-brand-red/20"
                  >
                    {draft.avatar ? (
                      <img src={draft.avatar} alt={user.full_name} className="h-36 w-36 rounded-full border-4 border-white object-cover" />
                    ) : (
                      <span className="flex h-36 w-36 items-center justify-center rounded-full border-4 border-white bg-gradient-to-br from-brand-red to-red-950 font-display text-4xl font-extrabold text-white">
                        {initialsOf(user.full_name)}
                      </span>
                    )}
                    <span
                      className={`absolute inset-1.5 flex flex-col items-center justify-center gap-1 rounded-full bg-gray-900/55 px-4 text-center text-xs font-bold text-white transition duration-300 ${
                        photoBusy ? "opacity-100" : "opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100"
                      }`}
                    >
                      {photoBusy ? <Spinner /> : <i className="fa-solid fa-camera text-lg" aria-hidden="true" />}
                      {photoBusy ? t("settings.photoProcessing") : t("settings.changePhoto")}
                    </span>
                    <span className="absolute bottom-3 right-3 h-5 w-5 rounded-full border-[3px] border-white bg-green-500" aria-hidden="true" />
                  </button>

                  {photoMenuOpen && (
                    <div role="menu" className="absolute left-1/2 top-full z-20 mt-3 w-60 -translate-x-1/2 rounded-lg bg-white p-2 shadow-xl ring-1 ring-gray-200">
                      <button
                        type="button"
                        role="menuitem"
                        onClick={openPhotoPicker}
                        className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-semibold text-gray-700 transition hover:bg-gray-50"
                      >
                        <i className="fa-solid fa-upload text-gray-400" aria-hidden="true" />
                        {t("settings.changePhoto")}
                      </button>
                      {draft.avatar && (
                        <button
                          type="button"
                          role="menuitem"
                          onClick={removePhoto}
                          className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-semibold text-brand-red transition hover:bg-brand-light"
                        >
                          <i className="fa-solid fa-trash" aria-hidden="true" />
                          {t("settings.removePhoto")}
                        </button>
                      )}
                      <p className="px-3 pb-1 pt-2 text-[0.6875rem] text-gray-400">{t("settings.photoFormats")}</p>
                    </div>
                  )}

                  {(profileErrors.avatar || avatarPending) && (
                    <p
                      role={profileErrors.avatar ? "alert" : undefined}
                      className={`mt-3 max-w-[10rem] text-center text-xs font-semibold ${profileErrors.avatar ? "text-brand-red" : "text-gray-500"}`}
                    >
                      {profileErrors.avatar ?? t("settings.photoPending")}
                    </p>
                  )}

                  <input
                    ref={fileInputRef}
                    type="file"
                    accept={PHOTO_TYPES.join(",")}
                    onChange={handlePhotoChange}
                    className="hidden"
                    tabIndex={-1}
                    aria-hidden="true"
                  />
                </div>

                {/* Identité (valeurs enregistrées) */}
                <div className="min-w-0 flex-1 text-center sm:text-left">
                  <div className="flex flex-wrap items-center justify-center gap-2 pr-8 sm:justify-start">
                    <h2 className="font-display text-2xl font-extrabold tracking-tight text-gray-900">{user.full_name}</h2>
                    <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[0.6875rem] font-bold ${STATUS_TONE[user.status]}`}>
                      <i className="fa-solid fa-circle-check" aria-hidden="true" />
                      {statusLabel}
                    </span>
                  </div>
                  <p className="mt-1 text-sm font-semibold text-brand-red">{user.job_title || roleLabel}</p>

                  <dl className="mt-4 space-y-1.5">
                    <InfoRow label={t("settings.organization")}>{user.organization || "—"}</InfoRow>
                    <InfoRow label={t("settings.email")}>{user.email}</InfoRow>
                    <InfoRow label={t("settings.phone")}>
                      <span dir="ltr">{user.phone || "—"}</span>
                    </InfoRow>
                    <InfoRow label={t("settings.lastLogin")}>{lastLogin}</InfoRow>
                  </dl>

                  <ul className="mt-5 flex flex-wrap justify-center gap-2 sm:justify-start">
                    {chips.map((chip) => (
                      <li key={chip.icon}>
                        <span
                          title={chip.label}
                          className="group inline-flex h-9 items-center gap-2 rounded-full bg-brand-red px-2.5 text-white transition-all duration-300 hover:pr-4"
                        >
                          <i className={`fa-solid ${chip.icon} w-4 text-center text-sm`} aria-hidden="true" />
                          <span className="max-w-0 overflow-hidden whitespace-nowrap text-xs font-bold transition-all duration-300 group-hover:max-w-[16rem]">
                            {chip.label}
                          </span>
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </section>

            {/* Carte compte */}
            <section className={`${card} flex flex-col`}>
              <h2 className="font-display text-lg font-bold tracking-tight text-gray-900">{t("settings.accountTitle")}</h2>
              <div className="mt-4 flex items-end justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold text-gray-400">{t("settings.accountStatus")}</p>
                  <p className="mt-1 font-display text-3xl font-extrabold tracking-tight text-gray-900">{statusLabel}</p>
                </div>
                <span className={`mb-1 rounded-full px-2.5 py-1 text-[0.6875rem] font-bold ${STATUS_TONE[user.status]}`}>{roleLabel}</span>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-3">
                {accountTiles.map((tile) => (
                  <div
                    key={tile.icon}
                    className="group flex flex-col items-center justify-center gap-1.5 rounded-lg bg-white p-3 text-center shadow-sm ring-1 ring-gray-200 transition duration-300 hover:-translate-y-0.5 hover:ring-brand-red/40"
                  >
                    <i className={`fa-solid ${tile.icon} text-lg text-gray-700 transition group-hover:text-brand-red`} aria-hidden="true" />
                    <span className="text-[0.625rem] font-semibold uppercase tracking-wide text-gray-400">{tile.label}</span>
                    <span className="text-[0.6875rem] font-semibold leading-tight text-gray-700">{tile.value}</span>
                  </div>
                ))}
              </div>

              <button
                type="button"
                onClick={() => {
                  setActiveTab("security");
                  settingsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
                }}
                className="mt-auto inline-flex items-center justify-center gap-2 pt-5 text-sm font-bold text-brand-red transition hover:gap-3"
              >
                {t("settings.changePassword")}
                <i className="fa-solid fa-arrow-right text-xs rtl:rotate-180" aria-hidden="true" />
              </button>
            </section>
          </div>

          {/* ============================ Ligne 2 ============================ */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            {/* Réglages par onglets */}
            <section ref={settingsRef} className={`${card} scroll-mt-6 lg:col-span-2`}>
              <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <h2 className="font-display text-xl font-bold tracking-tight text-gray-900">{t("settings.mySettings")}</h2>
                <div className="-mx-1 overflow-x-auto px-1">
                  <div role="tablist" className="inline-flex min-w-max gap-1 rounded-full bg-gray-100 p-1">
                    {tabs.map((tab) => {
                      const active = activeTab === tab.id;
                      return (
                        <button
                          key={tab.id}
                          id={`settings-tab-${tab.id}`}
                          type="button"
                          role="tab"
                          aria-selected={active}
                          aria-controls="settings-panel"
                          onClick={() => setActiveTab(tab.id)}
                          className={`relative inline-flex items-center gap-2 rounded-full px-3.5 py-2 text-xs font-bold transition duration-300 ${
                            active ? "bg-white text-brand-red shadow-sm" : "text-gray-500 hover:text-gray-900"
                          }`}
                        >
                          <i className={`fa-solid ${tab.icon}`} aria-hidden="true" />
                          {tab.label}
                          {((tab.id === "profile" && profileDirty) || (tab.id === "notifications" && notificationsDirty)) && (
                            <span className="h-1.5 w-1.5 rounded-full bg-brand-red" aria-label={t("settings.unsavedChanges")} />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div id="settings-panel" className="mt-6" role="tabpanel" aria-labelledby={`settings-tab-${activeTab}`}>
                {/* ---------- Profil ---------- */}
                {activeTab === "profile" && (
                  <form onSubmit={saveProfile} noValidate>
                    <p className="text-sm text-gray-500">{t("settings.profileTitle")}</p>
                    <div className="mt-5 grid gap-5 md:grid-cols-2">
                      <Field id="settings-name" label={t("settings.fullName")} error={profileErrors.full_name}>
                        <input
                          ref={nameInputRef}
                          {...describe("settings-name", profileErrors.full_name)}
                          type="text"
                          autoComplete="name"
                          required
                          maxLength={PROFILE_LIMITS.fullName}
                          value={draft.full_name}
                          onChange={(e) => updateDraft("full_name", e.target.value)}
                          className={inputClass(profileErrors.full_name)}
                        />
                      </Field>
                      <Field id="settings-email" label={t("settings.email")} hint={t("settings.emailManaged")}>
                        <input
                          {...describe("settings-email", undefined, "hint")}
                          type="email"
                          value={user.email}
                          readOnly
                          className={inputClass(undefined, "cursor-not-allowed text-gray-500 focus:bg-gray-100 focus:ring-0")}
                        />
                      </Field>
                      <Field id="settings-job" label={t("settings.jobTitle")} error={profileErrors.job_title}>
                        <input
                          {...describe("settings-job", profileErrors.job_title)}
                          type="text"
                          autoComplete="organization-title"
                          maxLength={PROFILE_LIMITS.jobTitle}
                          placeholder={t("settings.jobTitlePlaceholder")}
                          value={draft.job_title}
                          onChange={(e) => updateDraft("job_title", e.target.value)}
                          className={inputClass(profileErrors.job_title)}
                        />
                      </Field>
                      <Field id="settings-organization" label={t("settings.organization")} error={profileErrors.organization}>
                        <input
                          {...describe("settings-organization", profileErrors.organization)}
                          type="text"
                          autoComplete="organization"
                          maxLength={PROFILE_LIMITS.organization}
                          value={draft.organization}
                          onChange={(e) => updateDraft("organization", e.target.value)}
                          className={inputClass(profileErrors.organization)}
                        />
                      </Field>
                      <Field id="settings-phone" label={t("settings.phone")} error={profileErrors.phone}>
                        <input
                          {...describe("settings-phone", profileErrors.phone)}
                          type="tel"
                          dir="ltr"
                          autoComplete="tel"
                          maxLength={PROFILE_LIMITS.phone}
                          placeholder="+235 ..."
                          value={draft.phone}
                          onChange={(e) => updateDraft("phone", e.target.value)}
                          className={inputClass(profileErrors.phone)}
                        />
                      </Field>
                      <Field
                        id="settings-bio"
                        label={t("settings.bio")}
                        error={profileErrors.bio}
                        hint={`${charCount(draft.bio)} / ${PROFILE_LIMITS.bio}`}
                        className="md:col-span-2"
                      >
                        <textarea
                          {...describe("settings-bio", profileErrors.bio, "hint")}
                          rows={4}
                          maxLength={PROFILE_LIMITS.bio}
                          value={draft.bio}
                          onChange={(e) => updateDraft("bio", e.target.value)}
                          className={inputClass(profileErrors.bio, "resize-none")}
                        />
                      </Field>
                    </div>
                    <div className="mt-6 flex flex-col-reverse gap-3 border-t border-gray-100 pt-5 sm:flex-row sm:items-center sm:justify-end">
                      {profileDirty && (
                        <p className="text-center text-xs font-semibold text-gray-500 sm:me-auto sm:text-left">
                          <i className="fa-solid fa-circle-dot me-1.5 text-brand-red" aria-hidden="true" />
                          {t("settings.unsavedChanges")}
                        </p>
                      )}
                      <GhostButton onClick={cancelChanges} disabled={!profileDirty || savingProfile}>
                        {t("common.cancel")}
                      </GhostButton>
                      <PrimaryButton type="submit" disabled={!profileDirty || savingProfile || photoBusy}>
                        {savingProfile && <Spinner />}
                        {savingProfile ? t("common.saving") : t("common.save")}
                      </PrimaryButton>
                    </div>
                  </form>
                )}

                {/* ---------- Notifications (frise) ---------- */}
                {activeTab === "notifications" && (
                  <div>
                    <p className="text-sm text-gray-500">{t("settings.notificationsHint")}</p>
                    <ol className="relative mt-6 space-y-4 ps-10">
                      <span className="absolute bottom-6 start-[0.9rem] top-6 w-0.5 bg-gray-200" aria-hidden="true" />
                      {notificationItems.map((item) => {
                        const on = notifications[item.key];
                        return (
                          <li key={item.key} className="relative">
                            <span
                              className={`absolute -start-10 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full border-[3px] bg-white transition-colors duration-300 ${
                                on ? "border-brand-red" : "border-gray-300"
                              }`}
                              aria-hidden="true"
                            >
                              <span className={`h-3 w-3 rounded-full transition ${on ? "bg-brand-red" : "bg-transparent"}`} />
                            </span>
                            <div className={`flex items-center gap-4 rounded-lg p-4 transition duration-300 hover:-translate-y-0.5 hover:shadow-md ${item.tone}`}>
                              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-brand-red shadow-sm">
                                <i className={`fa-solid ${item.icon}`} aria-hidden="true" />
                              </span>
                              <div className="min-w-0 flex-1">
                                <p className="text-sm font-bold text-gray-900">{item.title}</p>
                                <p className="mt-0.5 text-xs text-gray-500">{item.text}</p>
                              </div>
                              <span
                                className={`hidden rounded-md px-2 py-0.5 text-[0.625rem] font-bold uppercase sm:inline ${
                                  on ? "bg-green-600 text-white" : "bg-gray-300 text-gray-700"
                                }`}
                              >
                                {on ? t("common.active") : t("settings.disabled")}
                              </span>
                              <Switch
                                checked={on}
                                label={item.title}
                                disabled={savingPrefs}
                                onChange={(value) => setNotifications((current) => ({ ...current, [item.key]: value }))}
                              />
                            </div>
                          </li>
                        );
                      })}
                    </ol>
                    <div className="mt-6 flex flex-col-reverse gap-3 border-t border-gray-100 pt-5 sm:flex-row sm:justify-end">
                      <GhostButton onClick={() => setNotifications(prefs.notifications)} disabled={!notificationsDirty || savingPrefs}>
                        {t("common.cancel")}
                      </GhostButton>
                      <PrimaryButton onClick={saveNotifications} disabled={!notificationsDirty || savingPrefs}>
                        {savingPrefs && <Spinner />}
                        {savingPrefs ? t("common.saving") : t("common.save")}
                      </PrimaryButton>
                    </div>
                  </div>
                )}

                {/* ---------- Langue ---------- */}
                {activeTab === "language" && (
                  <div>
                    <p className="text-sm text-gray-500">{t("settings.languageHint")}</p>
                    <div role="radiogroup" aria-label={t("language.label")} aria-busy={savingPrefs} className="mt-5 grid gap-4 sm:grid-cols-3">
                      {languages.map((l) => {
                        const active = language === l.value;
                        return (
                          <button
                            key={l.value}
                            type="button"
                            role="radio"
                            aria-checked={active}
                            disabled={savingPrefs}
                            onClick={() => chooseLanguage(l.value)}
                            className={`relative flex flex-col items-start gap-3 rounded-lg p-5 text-start transition duration-300 hover:-translate-y-1 hover:shadow-lg disabled:cursor-wait disabled:hover:translate-y-0 ${
                              active ? "bg-gradient-to-br from-brand-red to-red-900 text-white shadow-md shadow-brand-red/25" : "bg-gray-50 ring-1 ring-gray-200"
                            }`}
                          >
                            <span
                              className={`flex h-11 w-11 items-center justify-center rounded-xl font-display text-sm font-extrabold ${
                                active ? "bg-white/15 text-white" : "bg-white text-gray-700 shadow-sm"
                              }`}
                            >
                              {l.code}
                            </span>
                            <span>
                              <span className="block font-display text-lg font-bold" dir={l.value === "ar" ? "rtl" : "ltr"}>
                                {l.native}
                              </span>
                              <span className={`text-xs ${active ? "text-white/75" : "text-gray-500"}`}>{l.label}</span>
                            </span>
                            {active && (
                              <span className="absolute end-4 top-4 text-lg" aria-hidden="true">
                                {savingPrefs ? <Spinner /> : <i className="fa-solid fa-circle-check" />}
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                    <p className="mt-5 flex items-center gap-3 rounded-lg bg-brand-light px-4 py-3 text-sm text-gray-700" dir={language === "ar" ? "rtl" : "ltr"}>
                      <i className="fa-solid fa-circle-info text-brand-red" aria-hidden="true" />
                      {currentLanguage.status}
                    </p>
                  </div>
                )}

                {/* ---------- Sécurité ---------- */}
                {activeTab === "security" && (
                  <div>
                    <p className="text-sm text-gray-500">{t("settings.securityHint")}</p>

                    <div className="mt-5 flex items-center gap-4 rounded-lg bg-gray-50 p-5 ring-1 ring-gray-200">
                      <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-white text-gray-700 shadow-sm">
                        <i className="fa-solid fa-laptop text-lg" aria-hidden="true" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-bold text-gray-900">{t("settings.currentSession")}</p>
                        <p className="mt-0.5 text-xs text-gray-500">
                          {remembered ? t("settings.sessionRemembered") : t("settings.sessionTab")} • {t("settings.lastLogin")} : {lastLogin}
                        </p>
                      </div>
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-green-100 px-2.5 py-1 text-[0.6875rem] font-bold text-green-700">
                        <span className="h-1.5 w-1.5 rounded-full bg-green-500 motion-safe:animate-pulse" />
                        {t("common.active")}
                      </span>
                    </div>

                    <form onSubmit={changePassword} noValidate className="mt-4 rounded-lg bg-brand-light/60 p-5">
                      <div className="flex items-start gap-4">
                        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-white text-brand-red shadow-sm">
                          <i className="fa-solid fa-key text-lg" aria-hidden="true" />
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-bold text-gray-900">{t("settings.changePassword")}</p>
                          <p className="mt-0.5 text-xs text-gray-500">{t("settings.changePasswordHint")}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => setShowPasswords((value) => !value)}
                          aria-pressed={showPasswords}
                          title={showPasswords ? t("settings.hidePasswords") : t("settings.showPasswords")}
                          aria-label={showPasswords ? t("settings.hidePasswords") : t("settings.showPasswords")}
                          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white text-gray-500 shadow-sm transition hover:text-brand-red"
                        >
                          <i className={`fa-solid ${showPasswords ? "fa-eye-slash" : "fa-eye"}`} aria-hidden="true" />
                        </button>
                      </div>

                      {/* Aide les gestionnaires de mots de passe à associer le compte. */}
                      <input type="email" name="username" autoComplete="username" value={user.email} readOnly hidden />

                      <div className="mt-5 grid gap-5 md:grid-cols-2">
                        <Field id="settings-current-password" label={t("settings.currentPassword")} error={passwordErrors.current_password} className="md:col-span-2">
                          <input
                            {...describe("settings-current-password", passwordErrors.current_password)}
                            type={passwordType}
                            autoComplete="current-password"
                            value={passwords.current_password}
                            onChange={(e) => updatePassword("current_password", e.target.value)}
                            className={inputClass(passwordErrors.current_password, "bg-white")}
                          />
                        </Field>
                        <Field id="settings-new-password" label={t("settings.newPassword")} error={passwordErrors.new_password} hint={t("settings.passwordRule")}>
                          <input
                            {...describe("settings-new-password", passwordErrors.new_password, "hint")}
                            type={passwordType}
                            autoComplete="new-password"
                            minLength={PASSWORD_LIMITS.minLength}
                            value={passwords.new_password}
                            onChange={(e) => updatePassword("new_password", e.target.value)}
                            className={inputClass(passwordErrors.new_password, "bg-white")}
                          />
                        </Field>
                        <Field id="settings-confirm-password" label={t("settings.confirmPassword")} error={passwordErrors.confirm}>
                          <input
                            {...describe("settings-confirm-password", passwordErrors.confirm)}
                            type={passwordType}
                            autoComplete="new-password"
                            value={passwords.confirm}
                            onChange={(e) => updatePassword("confirm", e.target.value)}
                            className={inputClass(passwordErrors.confirm, "bg-white")}
                          />
                        </Field>
                      </div>

                      <div className="mt-5 flex flex-col gap-3 border-t border-white pt-5 sm:flex-row sm:items-center sm:justify-between">
                        <p className="flex items-start gap-2 text-xs text-gray-500">
                          <i className="fa-solid fa-circle-info mt-0.5 text-brand-red" aria-hidden="true" />
                          {t("settings.passwordSessionsNote")}
                        </p>
                        <PrimaryButton
                          type="submit"
                          disabled={changingPassword || !passwords.current_password || !passwords.new_password || !passwords.confirm}
                        >
                          {changingPassword && <Spinner />}
                          {changingPassword ? t("settings.updatingPassword") : t("settings.updatePassword")}
                        </PrimaryButton>
                      </div>
                    </form>
                  </div>
                )}

                {/* ---------- Préférences ---------- */}
                {activeTab === "preferences" && (
                  <div>
                    <p className="text-sm text-gray-500">{t("settings.preferencesHint")}</p>
                    <ul className="mt-5 space-y-3">
                      {[
                        {
                          icon: "fa-language",
                          title: t("settings.autoLanguage"),
                          text: t("settings.autoLanguageHint"),
                          badge: currentLanguage.code,
                          badgeTone: "bg-green-100 text-green-700",
                        },
                        {
                          icon: "fa-align-right",
                          title: t("settings.rtl"),
                          text: t("settings.rtlHint"),
                          badge: "RTL",
                          badgeTone: "bg-gray-900 text-white",
                        },
                      ].map((pref) => (
                        <li
                          key={pref.icon}
                          className="flex items-center gap-4 rounded-lg bg-gray-50 p-4 ring-1 ring-gray-200 transition duration-300 hover:-translate-y-0.5 hover:bg-white hover:shadow-md"
                        >
                          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-brand-red shadow-sm">
                            <i className={`fa-solid ${pref.icon}`} aria-hidden="true" />
                          </span>
                          <div className="min-w-0 flex-1">
                            <p className="text-sm font-bold text-gray-900">{pref.title}</p>
                            <p className="mt-0.5 text-xs text-gray-500">{pref.text}</p>
                          </div>
                          <span className={`rounded-full px-2.5 py-1 text-[0.6875rem] font-bold ${pref.badgeTone}`}>{pref.badge}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </section>

            {/* Carte rôle (couleur pleine) */}
            <section className="relative flex flex-col overflow-hidden rounded-xl bg-gradient-to-br from-gray-900 via-gray-800 to-gray-700 p-7 text-white shadow-lg shadow-gray-900/20">
              <span className="pointer-events-none absolute -right-16 -top-16 h-52 w-52 rounded-full border border-white/15" />
              <span className="pointer-events-none absolute -right-6 -top-6 h-28 w-28 rounded-full border border-white/15" />
              <span className="pointer-events-none absolute -bottom-20 -left-12 h-56 w-56 rounded-full bg-white/5" />

              <p className="relative text-xs font-bold uppercase tracking-widest text-white/70">{t("settings.role")}</p>
              <h2 className="relative mt-2 font-display text-2xl font-extrabold leading-tight tracking-tight">{roleLabel}</h2>
              {user.organization && <p className="relative mt-1 text-sm text-white/75">{user.organization}</p>}

              <p className="relative mt-6 text-xs font-bold uppercase tracking-widest text-white/70">{t("member.canDo")}</p>
              <ul className="relative mt-3 space-y-3">
                {ROLE_PERMISSIONS[user.role].map((perm) => (
                  <li key={perm} className="flex items-start gap-3 text-sm">
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-white/15">
                      <i className="fa-solid fa-check text-[0.625rem]" aria-hidden="true" />
                    </span>
                    {t(`member.perm.${perm}`)}
                  </li>
                ))}
              </ul>

              <div className="relative mt-auto pt-8">
                <div className="rounded-lg bg-white/10 p-4 text-sm leading-relaxed text-white/85 ring-1 ring-white/15 backdrop-blur-sm">
                  {t(`member.roleDesc.${user.role}`)}
                </div>
              </div>

              <div className="relative pt-6">
                <button
                  type="button"
                  onClick={exportProfile}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-bold text-gray-900 transition duration-300 hover:-translate-y-0.5 hover:bg-brand-light hover:text-brand-red"
                >
                  <i className="fa-solid fa-download text-xs" aria-hidden="true" />
                  {t("settings.exportProfile")}
                </button>
              </div>
            </section>
          </div>
        </div>
      </div>
    </AppShell>
  );
}

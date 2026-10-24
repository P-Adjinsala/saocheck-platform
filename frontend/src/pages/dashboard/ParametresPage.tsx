import { useEffect, useRef, useState, type ChangeEvent, type ReactNode } from "react";
import { useNavigate } from "react-router-dom";

import AppShell from "../../components/layout/AppShell";
import { useLanguage } from "../../context/LanguageContext";
import type { Language } from "../../i18n";

/* ================================================================== */
/* Types, stockage local et valeurs par défaut                         */
/* ================================================================== */

interface ProfileForm {
  name: string;
  email: string;
  organization: string;
  phone: string;
  bio: string;
  language: Language;
  photo: string;
}

interface NotificationPrefs {
  realtime: boolean;
  critical: boolean;
  weekly: boolean;
}

type TabId = "profile" | "notifications" | "language" | "security" | "preferences";

const PROFILE_STORAGE_KEY = "saocheck_profile";
const NOTIFICATIONS_STORAGE_KEY = "saocheck_notifications";

const defaultProfile: ProfileForm = {
  name: "Mahamat A.",
  email: "analyste@saocheck.ai",
  organization: "WenakLabs / SaoCheck Chad",
  phone: "",
  bio: "Fact-checker et analyste spécialisé dans la vérification de l'information.",
  language: "fr",
  photo: "",
};

const defaultNotifications: NotificationPrefs = { realtime: true, critical: true, weekly: false };

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "MA";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

function loadProfile(): ProfileForm {
  try {
    const stored = localStorage.getItem(PROFILE_STORAGE_KEY);
    if (!stored) return defaultProfile;
    return { ...defaultProfile, ...(JSON.parse(stored) as Partial<ProfileForm>) };
  } catch {
    return defaultProfile;
  }
}

function loadNotifications(): NotificationPrefs {
  try {
    const stored = localStorage.getItem(NOTIFICATIONS_STORAGE_KEY);
    return stored ? { ...defaultNotifications, ...(JSON.parse(stored) as Partial<NotificationPrefs>) } : defaultNotifications;
  } catch {
    return defaultNotifications;
  }
}

const languages: { value: Language; label: string; native: string; code: string; status: string }[] = [
  { value: "fr", label: "Français", native: "Français", code: "FR", status: "La plateforme est actuellement affichée en français." },
  { value: "en", label: "Anglais", native: "English", code: "EN", status: "The platform is currently displayed in English." },
  { value: "ar", label: "Arabe", native: "العربية", code: "AR", status: "يتم عرض المنصة حالياً باللغة العربية." },
];

/* ================================================================== */
/* Éléments visuels réutilisables                                      */
/* ================================================================== */

const card = "rounded-3xl bg-white p-6 ring-1 ring-gray-200 transition-shadow duration-300 hover:shadow-lg sm:p-7";
const field =
  "mt-2 w-full rounded-2xl border border-transparent bg-gray-100 px-4 py-3 text-sm text-gray-900 outline-none transition focus:bg-white focus:ring-2 focus:ring-brand-red/20";

function Switch({ checked, onChange, label }: { checked: boolean; onChange: (value: boolean) => void; label: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors duration-300 focus:outline-none focus-visible:ring-4 focus-visible:ring-brand-red/20 ${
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
      <dd className="font-semibold text-gray-800">{children}</dd>
    </div>
  );
}

function PrimaryButton({ children, onClick, disabled }: { children: ReactNode; onClick: () => void; disabled?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="inline-flex items-center justify-center gap-2 rounded-full bg-brand-red px-6 py-2.5 text-sm font-bold text-white shadow-md shadow-brand-red/25 transition duration-300 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-brand-red/30 disabled:translate-y-0 disabled:opacity-60"
    >
      {children}
    </button>
  );
}

function GhostButton({ children, onClick }: { children: ReactNode; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex items-center justify-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-bold text-gray-700 ring-1 ring-gray-300 transition duration-300 hover:-translate-y-0.5 hover:ring-gray-900"
    >
      {children}
    </button>
  );
}

/* ================================================================== */
/* Page                                                                */
/* ================================================================== */

export default function ParametresPage() {
  const navigate = useNavigate();
  const { language, setLanguage, t } = useLanguage();

  // Traduction avec repli : les nouvelles clés s'affichent en français
  // tant qu'elles ne sont pas ajoutées aux fichiers de langue.
  const tr = (key: string, fallback: string) => {
    const value = t(key);
    return !value || value === key ? fallback : value;
  };

  const [activeTab, setActiveTab] = useState<TabId>("profile");
  const [form, setForm] = useState<ProfileForm>(() => loadProfile());
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [photoMenuOpen, setPhotoMenuOpen] = useState(false);
  const [notifications, setNotifications] = useState<NotificationPrefs>(() => loadNotifications());

  const fileInputRef = useRef<HTMLInputElement>(null);
  const nameInputRef = useRef<HTMLInputElement>(null);
  const settingsRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (form.language !== language) {
      setForm((current) => ({ ...current, language }));
    }
  }, [language, form.language]);

  // Le message de confirmation disparaît de lui-même.
  useEffect(() => {
    if (!saved) return;
    const timer = window.setTimeout(() => setSaved(false), 4000);
    return () => window.clearTimeout(timer);
  }, [saved]);

  function updateField<K extends keyof ProfileForm>(key: K, value: ProfileForm[K]) {
    setForm((current) => ({ ...current, [key]: value }));
    setSaved(false);
  }

  function chooseLanguage(nextLanguage: Language) {
    updateField("language", nextLanguage);
    setLanguage(nextLanguage);
    setSaved(true);
  }

  function handleLanguageChange(event: ChangeEvent<HTMLSelectElement>) {
    chooseLanguage(event.target.value as Language);
  }

  function openPhotoPicker() {
    fileInputRef.current?.click();
    setPhotoMenuOpen(false);
  }

  function handlePhotoChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];
    const maxSize = 5 * 1024 * 1024;

    if (!allowedTypes.includes(file.type) || file.size > maxSize) {
      window.alert(t("settings.invalidPhoto"));
      event.target.value = "";
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== "string") return;
      setForm((current) => ({ ...current, photo: reader.result as string }));
      setSaved(false);
    };
    reader.readAsDataURL(file);
    event.target.value = "";
  }

  function removePhoto() {
    setForm((current) => ({ ...current, photo: "" }));
    setPhotoMenuOpen(false);
    setSaved(false);
  }

  function validateForm(): boolean {
    if (!form.name.trim()) {
      window.alert(t("settings.invalidName"));
      return false;
    }
    if (!form.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      window.alert(t("settings.invalidEmail"));
      return false;
    }
    if (!form.organization.trim()) {
      window.alert(t("settings.invalidOrganization"));
      return false;
    }
    return true;
  }

  async function saveProfile() {
    if (!validateForm()) return;

    setSaving(true);
    setSaved(false);

    await new Promise((resolve) => {
      window.setTimeout(resolve, 500);
    });

    try {
      localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(form));
      localStorage.setItem(NOTIFICATIONS_STORAGE_KEY, JSON.stringify(notifications));
    } catch {
      // Stockage indisponible (navigation privée) : on garde l'état en mémoire.
    }

    setSaving(false);
    setSaved(true);
  }

  function cancelChanges() {
    setForm(loadProfile());
    setSaved(false);
  }

  function exportProfile() {
    const profileText = [
      "SaoCheck.AI",
      "",
      `${t("settings.fullName")}: ${form.name}`,
      `${t("settings.email")}: ${form.email}`,
      `${t("settings.organization")}: ${form.organization}`,
      `${t("settings.phone")}: ${form.phone || "-"}`,
      `${t("settings.language")}: ${form.language}`,
      "",
      `${t("settings.bio")}:`,
      form.bio || "-",
    ].join("\n");

    const blob = new Blob([profileText], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "saocheck-profile.txt";
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }

  function logout() {
    navigate("/connexion");
  }

  function editProfile() {
    setActiveTab("profile");
    settingsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    window.setTimeout(() => nameInputRef.current?.focus(), 350);
  }

  const initials = getInitials(form.name);
  const currentLanguage = languages.find((l) => l.value === language) ?? languages[0];

  const tabs: { id: TabId; label: string; icon: string }[] = [
    { id: "profile", label: t("settings.profile"), icon: "fa-user" },
    { id: "notifications", label: t("settings.notifications"), icon: "fa-bell" },
    { id: "language", label: t("settings.language"), icon: "fa-language" },
    { id: "security", label: t("settings.security"), icon: "fa-shield-halved" },
    { id: "preferences", label: t("settings.preferences"), icon: "fa-sliders" },
  ];

  const notificationItems: { key: keyof NotificationPrefs; title: string; text: string; tone: string; icon: string }[] = [
    {
      key: "realtime",
      title: tr("settings.realtimeAlerts", "Alertes en temps réel"),
      text: tr("settings.realtimeAlertsHint", "Recevoir immédiatement les alertes importantes."),
      tone: "bg-brand-light",
      icon: "fa-bolt",
    },
    {
      key: "critical",
      title: tr("settings.criticalAlerts", "Alertes critiques"),
      text: tr("settings.criticalAlertsHint", "Être averti lorsqu'un contenu présente un risque élevé."),
      tone: "bg-red-50",
      icon: "fa-triangle-exclamation",
    },
    {
      key: "weekly",
      title: tr("settings.weeklyDigest", "Résumé hebdomadaire"),
      text: tr("settings.weeklyDigestHint", "Recevoir un résumé des activités de SaoCheck.AI."),
      tone: "bg-gray-100",
      icon: "fa-calendar-week",
    },
  ];

  const permissions = [
    tr("settings.permAnalyse", "Analyser et qualifier les signaux"),
    tr("settings.permPublish", "Rédiger et publier des vérifications"),
    tr("settings.permSources", "Gérer les sources de veille"),
    tr("settings.permExport", "Exporter les rapports et les données"),
  ];

  return (
    <AppShell>
      <div className="min-h-full bg-gray-100">
        <div className="mx-auto max-w-7xl space-y-6 p-4 md:p-6 lg:p-8">
          {/* ============================ En-tête ============================ */}
          <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h1 className="font-display text-3xl font-extrabold tracking-tight text-gray-900 md:text-4xl">{t("settings.title")}</h1>
              <p className="mt-1.5 text-sm text-gray-500">{t("settings.subtitle")}</p>
            </div>
            <div className="flex items-center gap-3">
              <GhostButton onClick={exportProfile}>
                <i className="fa-solid fa-download" aria-hidden="true" />
                {t("settings.exportProfile")}
              </GhostButton>
              <button
                type="button"
                onClick={logout}
                title={t("settings.logout")}
                aria-label={t("settings.logout")}
                className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-gray-600 ring-1 ring-gray-300 transition duration-300 hover:bg-brand-red hover:text-white hover:ring-brand-red"
              >
                <i className="fa-solid fa-right-from-bracket" aria-hidden="true" />
              </button>
            </div>
          </header>

          {saved && (
            <div
              role="status"
              className="flex items-center gap-3 rounded-2xl bg-white px-5 py-3.5 text-sm font-semibold text-gray-800 shadow-sm ring-1 ring-green-200"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-green-100 text-green-700">
                <i className="fa-solid fa-check text-xs" aria-hidden="true" />
              </span>
              {t("settings.saveSuccess")}
            </div>
          )}

          {/* ============================ Ligne 1 ============================ */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            {/* Carte profil */}
            <section className={`${card} relative flex items-center lg:col-span-2`}>
              <button
                type="button"
                onClick={editProfile}
                aria-label={tr("settings.editProfile", "Modifier le profil")}
                title={tr("settings.editProfile", "Modifier le profil")}
                className="absolute right-6 top-6 flex h-9 w-9 items-center justify-center rounded-full text-gray-400 transition hover:bg-brand-light hover:text-brand-red"
              >
                <i className="fa-solid fa-pen-to-square" aria-hidden="true" />
              </button>

              <div className="flex w-full flex-col gap-7 sm:flex-row sm:items-center">
                {/* Photo */}
                <div className="relative mx-auto shrink-0 sm:mx-0">
                  <button
                    type="button"
                    onClick={() => setPhotoMenuOpen((value) => !value)}
                    aria-haspopup="menu"
                    aria-expanded={photoMenuOpen}
                    aria-label={t("settings.changePhoto")}
                    className="group relative block rounded-full bg-gradient-to-br from-brand-red via-red-400 to-brand-light p-1.5 shadow-lg shadow-brand-red/20"
                  >
                    {form.photo ? (
                      <img src={form.photo} alt={form.name} className="h-36 w-36 rounded-full border-4 border-white object-cover" />
                    ) : (
                      <span className="flex h-36 w-36 items-center justify-center rounded-full border-4 border-white bg-gradient-to-br from-brand-red to-red-950 font-display text-4xl font-extrabold text-white">
                        {initials}
                      </span>
                    )}
                    <span className="absolute inset-1.5 flex flex-col items-center justify-center gap-1 rounded-full bg-gray-900/55 text-xs font-bold text-white opacity-0 transition duration-300 group-hover:opacity-100 group-focus-visible:opacity-100">
                      <i className="fa-solid fa-camera text-lg" aria-hidden="true" />
                      {t("settings.changePhoto")}
                    </span>
                    <span className="absolute bottom-3 right-3 h-5 w-5 rounded-full border-[3px] border-white bg-green-500" aria-hidden="true" />
                  </button>

                  {photoMenuOpen && (
                    <div role="menu" className="absolute left-1/2 top-full z-20 mt-3 w-60 -translate-x-1/2 rounded-2xl bg-white p-2 shadow-xl ring-1 ring-gray-200">
                      <button
                        type="button"
                        role="menuitem"
                        onClick={openPhotoPicker}
                        className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-semibold text-gray-700 transition hover:bg-gray-50"
                      >
                        <i className="fa-solid fa-upload text-gray-400" aria-hidden="true" />
                        {t("settings.changePhoto")}
                      </button>
                      {form.photo && (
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
                      <p className="px-3 pb-1 pt-2 text-[11px] text-gray-400">JPG, PNG ou WEBP • 5 Mo maximum</p>
                    </div>
                  )}

                  <input ref={fileInputRef} type="file" accept="image/png,image/jpeg,image/webp" onChange={handlePhotoChange} className="hidden" />
                </div>

                {/* Identité */}
                <div className="min-w-0 flex-1 text-center sm:text-left">
                  <div className="flex flex-wrap items-center justify-center gap-2 pr-8 sm:justify-start">
                    <h2 className="font-display text-2xl font-extrabold tracking-tight text-gray-900">{form.name}</h2>
                    <span className="inline-flex items-center gap-1 rounded-full bg-green-50 px-2.5 py-1 text-[11px] font-bold text-green-700">
                      <i className="fa-solid fa-circle-check" aria-hidden="true" />
                      {t("settings.verifiedAccount")}
                    </span>
                  </div>
                  <p className="mt-1 text-sm font-semibold text-brand-red">Fact-checker Senior</p>

                  <dl className="mt-4 space-y-1.5">
                    <InfoRow label={t("settings.organization")}>{form.organization}</InfoRow>
                    <InfoRow label={t("settings.email")}>{form.email}</InfoRow>
                    <InfoRow label={t("settings.phone")}>{form.phone || "—"}</InfoRow>
                    <InfoRow label={t("settings.lastLogin")}>
                      N&apos;Djamena • {t("common.online")}
                    </InfoRow>
                    <InfoRow label="ID">SC-USR-882</InfoRow>
                  </dl>

                  <ul className="mt-5 flex flex-wrap justify-center gap-2 sm:justify-start">
                    {[
                      { icon: "fa-shield-halved", label: `2FA • ${t("settings.enabled")}` },
                      { icon: "fa-envelope-circle-check", label: tr("settings.emailVerified", "E-mail vérifié") },
                      { icon: "fa-location-dot", label: "N'Djamena" },
                      { icon: "fa-language", label: currentLanguage.native },
                    ].map((chip) => (
                      <li key={chip.icon}>
                        <span
                          title={chip.label}
                          className="group inline-flex h-9 items-center gap-2 rounded-full bg-brand-red px-2.5 text-white transition-all duration-300 hover:pr-4"
                        >
                          <i className={`fa-solid ${chip.icon} w-4 text-center text-sm`} aria-hidden="true" />
                          <span className="max-w-0 overflow-hidden whitespace-nowrap text-xs font-bold transition-all duration-300 group-hover:max-w-[12rem]">
                            {chip.label}
                          </span>
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </section>

            {/* Carte sécurité */}
            <section className={`${card} flex flex-col`}>
              <h2 className="font-display text-lg font-bold tracking-tight text-gray-900">{t("settings.securityLevel")}</h2>
              <div className="mt-4 flex items-end justify-between">
                <p className="font-display text-4xl font-extrabold tracking-tight text-gray-900">98%</p>
                <span className="mb-1 rounded-full bg-green-100 px-2.5 py-1 text-[11px] font-bold text-green-700">Excellent</span>
              </div>
              <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-gray-100">
                <div className="h-full w-[98%] rounded-full bg-gradient-to-r from-red-400 to-brand-red" />
              </div>

              <div className="mt-5 grid grid-cols-2 gap-3">
                {[
                  { icon: "fa-shield-halved", label: t("settings.twoFactor"), ok: true },
                  { icon: "fa-key", label: tr("settings.strongPassword", "Mot de passe fort"), ok: true },
                  { icon: "fa-envelope-circle-check", label: tr("settings.emailVerified", "E-mail vérifié"), ok: true },
                  { icon: "fa-laptop", label: tr("settings.oneSession", "1 session active"), ok: true },
                ].map((tile) => (
                  <div
                    key={tile.icon}
                    className="group flex flex-col items-center justify-center gap-1.5 rounded-2xl bg-white p-3 text-center shadow-sm ring-1 ring-gray-200 transition duration-300 hover:-translate-y-0.5 hover:ring-brand-red/40"
                  >
                    <i className={`fa-solid ${tile.icon} text-lg text-gray-700 transition group-hover:text-brand-red`} aria-hidden="true" />
                    <span className="text-[11px] font-semibold leading-tight text-gray-600">{tile.label}</span>
                  </div>
                ))}
              </div>

              <button
                type="button"
                onClick={() => setActiveTab("security")}
                className="mt-auto inline-flex items-center justify-center gap-2 pt-5 text-sm font-bold text-brand-red transition hover:gap-3"
              >
                {tr("settings.manageSecurity", "Gérer la sécurité")}
                <i className="fa-solid fa-arrow-right text-xs" aria-hidden="true" />
              </button>
            </section>
          </div>

          {/* ============================ Ligne 2 ============================ */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            {/* Réglages par onglets */}
            <section ref={settingsRef} className={`${card} scroll-mt-6 lg:col-span-2`}>
              <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <h2 className="font-display text-xl font-bold tracking-tight text-gray-900">
                  {tr("settings.mySettings", "Mes réglages")}
                </h2>
                <div className="-mx-1 overflow-x-auto px-1">
                  <div role="tablist" className="inline-flex min-w-max gap-1 rounded-full bg-gray-100 p-1">
                    {tabs.map((tab) => {
                      const active = activeTab === tab.id;
                      return (
                        <button
                          key={tab.id}
                          type="button"
                          role="tab"
                          aria-selected={active}
                          onClick={() => setActiveTab(tab.id)}
                          className={`inline-flex items-center gap-2 rounded-full px-3.5 py-2 text-xs font-bold transition duration-300 ${
                            active ? "bg-white text-brand-red shadow-sm" : "text-gray-500 hover:text-gray-900"
                          }`}
                        >
                          <i className={`fa-solid ${tab.icon}`} aria-hidden="true" />
                          {tab.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="mt-6" role="tabpanel">
                {/* ---------- Profil ---------- */}
                {activeTab === "profile" && (
                  <div>
                    <p className="text-sm text-gray-500">{t("settings.profileTitle")}</p>
                    <div className="mt-5 grid gap-5 md:grid-cols-2">
                      <label className="block">
                        <span className="text-sm font-semibold text-gray-700">{t("settings.fullName")}</span>
                        <input ref={nameInputRef} type="text" value={form.name} onChange={(e) => updateField("name", e.target.value)} className={field} />
                      </label>
                      <label className="block">
                        <span className="text-sm font-semibold text-gray-700">{t("settings.email")}</span>
                        <input type="email" value={form.email} onChange={(e) => updateField("email", e.target.value)} className={field} />
                      </label>
                      <label className="block">
                        <span className="text-sm font-semibold text-gray-700">{t("settings.organization")}</span>
                        <input type="text" value={form.organization} onChange={(e) => updateField("organization", e.target.value)} className={field} />
                      </label>
                      <label className="block">
                        <span className="text-sm font-semibold text-gray-700">{t("settings.phone")}</span>
                        <input type="tel" value={form.phone} onChange={(e) => updateField("phone", e.target.value)} placeholder="+235 ..." className={field} />
                      </label>
                      <label className="block md:col-span-2">
                        <span className="text-sm font-semibold text-gray-700">{t("settings.bio")}</span>
                        <textarea value={form.bio} onChange={(e) => updateField("bio", e.target.value)} rows={4} className={`${field} resize-none`} />
                      </label>
                      <label className="block">
                        <span className="text-sm font-semibold text-gray-700">{t("settings.language")}</span>
                        <select value={language} onChange={handleLanguageChange} className={field}>
                          {languages.map((l) => (
                            <option key={l.value} value={l.value}>
                              {l.native}
                            </option>
                          ))}
                        </select>
                      </label>
                    </div>
                    <div className="mt-6 flex flex-col-reverse gap-3 border-t border-gray-100 pt-5 sm:flex-row sm:justify-end">
                      <GhostButton onClick={cancelChanges}>{t("common.cancel")}</GhostButton>
                      <PrimaryButton onClick={saveProfile} disabled={saving}>
                        {saving && <i className="fa-solid fa-circle-notch animate-spin" aria-hidden="true" />}
                        {saving ? t("common.saving") : t("common.save")}
                      </PrimaryButton>
                    </div>
                  </div>
                )}

                {/* ---------- Notifications (frise) ---------- */}
                {activeTab === "notifications" && (
                  <div>
                    <p className="text-sm text-gray-500">
                      {tr("settings.notificationsHint", "Configurez les alertes reçues par votre compte.")}
                    </p>
                    <ol className="relative mt-6 space-y-4 pl-10">
                      <span className="absolute bottom-6 left-[0.9rem] top-6 w-0.5 bg-gray-200" aria-hidden="true" />
                      {notificationItems.map((item) => {
                        const on = notifications[item.key];
                        return (
                          <li key={item.key} className="relative">
                            <span
                              className={`absolute -left-10 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full border-[3px] transition-colors duration-300 ${
                                on ? "border-brand-red bg-white" : "border-gray-300 bg-white"
                              }`}
                              aria-hidden="true"
                            >
                              <span className={`h-3 w-3 rounded-full transition ${on ? "bg-brand-red" : "bg-transparent"}`} />
                            </span>
                            <div
                              className={`flex items-center gap-4 rounded-2xl p-4 transition duration-300 hover:-translate-y-0.5 hover:shadow-md ${item.tone}`}
                            >
                              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-brand-red shadow-sm">
                                <i className={`fa-solid ${item.icon}`} aria-hidden="true" />
                              </span>
                              <div className="min-w-0 flex-1">
                                <p className="text-sm font-bold text-gray-900">{item.title}</p>
                                <p className="mt-0.5 text-xs text-gray-500">{item.text}</p>
                              </div>
                              <span
                                className={`hidden rounded-md px-2 py-0.5 text-[10px] font-bold uppercase sm:inline ${
                                  on ? "bg-green-600 text-white" : "bg-gray-300 text-gray-700"
                                }`}
                              >
                                {on ? t("common.active") : tr("settings.disabled", "Désactivé")}
                              </span>
                              <Switch
                                checked={on}
                                label={item.title}
                                onChange={(value) => setNotifications((current) => ({ ...current, [item.key]: value }))}
                              />
                            </div>
                          </li>
                        );
                      })}
                    </ol>
                    <div className="mt-6 flex justify-end border-t border-gray-100 pt-5">
                      <PrimaryButton onClick={saveProfile} disabled={saving}>
                        {saving ? t("common.saving") : t("common.save")}
                      </PrimaryButton>
                    </div>
                  </div>
                )}

                {/* ---------- Langue ---------- */}
                {activeTab === "language" && (
                  <div>
                    <p className="text-sm text-gray-500">
                      {tr("settings.languageHint", "La langue est appliquée automatiquement à la plateforme.")}
                    </p>
                    <div role="radiogroup" aria-label={t("language.label")} className="mt-5 grid gap-4 sm:grid-cols-3">
                      {languages.map((l) => {
                        const active = language === l.value;
                        return (
                          <button
                            key={l.value}
                            type="button"
                            role="radio"
                            aria-checked={active}
                            onClick={() => chooseLanguage(l.value)}
                            className={`relative flex flex-col items-start gap-3 rounded-2xl p-5 text-left transition duration-300 hover:-translate-y-1 hover:shadow-lg ${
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
                            {active && <i className="fa-solid fa-circle-check absolute right-4 top-4 text-lg" aria-hidden="true" />}
                          </button>
                        );
                      })}
                    </div>
                    <p
                      className="mt-5 flex items-center gap-3 rounded-2xl bg-brand-light px-4 py-3 text-sm text-gray-700"
                      dir={language === "ar" ? "rtl" : "ltr"}
                    >
                      <i className="fa-solid fa-circle-info text-brand-red" aria-hidden="true" />
                      {currentLanguage.status}
                    </p>
                  </div>
                )}

                {/* ---------- Sécurité ---------- */}
                {activeTab === "security" && (
                  <div>
                    <p className="text-sm text-gray-500">
                      {tr("settings.securityHint", "Gérez la sécurité de votre compte SaoCheck.AI.")}
                    </p>
                    <div className="mt-5 grid gap-4 md:grid-cols-2">
                      <div className="flex items-center gap-4 rounded-2xl bg-green-50 p-5">
                        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white text-green-700 shadow-sm">
                          <i className="fa-solid fa-shield-halved text-lg" aria-hidden="true" />
                        </span>
                        <div className="flex-1">
                          <p className="text-sm font-bold text-gray-900">{t("settings.twoFactor")}</p>
                          <p className="mt-0.5 text-xs font-semibold text-green-700">{t("settings.enabled")}</p>
                        </div>
                        <i className="fa-solid fa-circle-check text-xl text-green-600" aria-hidden="true" />
                      </div>

                      <div className="flex items-center gap-4 rounded-2xl bg-brand-light p-5">
                        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white text-brand-red shadow-sm">
                          <i className="fa-solid fa-key text-lg" aria-hidden="true" />
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-bold text-gray-900">{t("settings.changePassword")}</p>
                          <p className="mt-0.5 text-xs text-gray-500">
                            {tr("settings.changePasswordHint", "Modifiez régulièrement votre mot de passe.")}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => setSaved(true)}
                          aria-label={t("settings.changePassword")}
                          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-red text-white transition duration-300 hover:-rotate-45"
                        >
                          <i className="fa-solid fa-arrow-right text-sm" aria-hidden="true" />
                        </button>
                      </div>

                      <div className="flex items-center gap-4 rounded-2xl bg-gray-50 p-5 ring-1 ring-gray-200 md:col-span-2">
                        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white text-gray-700 shadow-sm">
                          <i className="fa-solid fa-laptop text-lg" aria-hidden="true" />
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-bold text-gray-900">{tr("settings.currentSession", "Session en cours")}</p>
                          <p className="mt-0.5 text-xs text-gray-500">N&apos;Djamena • {t("common.online")}</p>
                        </div>
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-green-100 px-2.5 py-1 text-[11px] font-bold text-green-700">
                          <span className="h-1.5 w-1.5 rounded-full bg-green-500 motion-safe:animate-pulse" />
                          {t("common.active")}
                        </span>
                      </div>
                    </div>
                  </div>
                )}

                {/* ---------- Préférences ---------- */}
                {activeTab === "preferences" && (
                  <div>
                    <p className="text-sm text-gray-500">
                      {tr("settings.preferencesHint", "Personnalisez votre expérience sur la plateforme.")}
                    </p>
                    <ul className="mt-5 space-y-3">
                      {[
                        {
                          icon: "fa-language",
                          title: tr("settings.autoLanguage", "Affichage automatique de la langue"),
                          text: tr("settings.autoLanguageHint", "La langue choisie est conservée automatiquement."),
                          badge: t("common.active"),
                          badgeTone: "bg-green-100 text-green-700",
                        },
                        {
                          icon: "fa-align-right",
                          title: tr("settings.rtl", "Interface adaptée à l'arabe"),
                          text: tr("settings.rtlHint", "Le mode RTL est activé automatiquement pour l'arabe."),
                          badge: "RTL",
                          badgeTone: "bg-gray-900 text-white",
                        },
                      ].map((pref) => (
                        <li
                          key={pref.icon}
                          className="flex items-center gap-4 rounded-2xl bg-gray-50 p-4 ring-1 ring-gray-200 transition duration-300 hover:-translate-y-0.5 hover:bg-white hover:shadow-md"
                        >
                          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-brand-red shadow-sm">
                            <i className={`fa-solid ${pref.icon}`} aria-hidden="true" />
                          </span>
                          <div className="min-w-0 flex-1">
                            <p className="text-sm font-bold text-gray-900">{pref.title}</p>
                            <p className="mt-0.5 text-xs text-gray-500">{pref.text}</p>
                          </div>
                          <span className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${pref.badgeTone}`}>{pref.badge}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </section>

            {/* Carte rôle (couleur pleine, comme la carte « Premium » du modèle) */}
            <section className="relative flex flex-col overflow-hidden rounded-3xl bg-gradient-to-br from-brand-red via-red-800 to-red-950 p-7 text-white shadow-lg shadow-brand-red/20">
              <span className="pointer-events-none absolute -right-16 -top-16 h-52 w-52 rounded-full border border-white/15" />
              <span className="pointer-events-none absolute -right-6 -top-6 h-28 w-28 rounded-full border border-white/15" />
              <span className="pointer-events-none absolute -bottom-20 -left-12 h-56 w-56 rounded-full bg-white/5" />

              <p className="relative text-xs font-bold uppercase tracking-widest text-white/70">{t("settings.role")}</p>
              <h2 className="relative mt-2 font-display text-2xl font-extrabold leading-tight tracking-tight">Fact-checker Senior</h2>
              <p className="relative mt-1 text-sm text-white/75">{form.organization}</p>

              <ul className="relative mt-6 space-y-3">
                {permissions.map((perm) => (
                  <li key={perm} className="flex items-start gap-3 text-sm">
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-white/15">
                      <i className="fa-solid fa-check text-[10px]" aria-hidden="true" />
                    </span>
                    {perm}
                  </li>
                ))}
              </ul>

              <div className="relative mt-auto pt-8">
                <p className="text-xs font-bold uppercase tracking-widest text-white/70">
                  {tr("settings.thisMonth", "Ce mois-ci")}
                </p>
                <div className="mt-3 grid grid-cols-2 gap-3">
                  {[
                    { value: "24", label: tr("settings.publishedChecks", "vérifications publiées") },
                    { value: "312", label: tr("settings.analysedSignals", "signaux analysés") },
                  ].map((stat) => (
                    <div key={stat.label} className="rounded-2xl bg-white/10 p-4 ring-1 ring-white/15 backdrop-blur-sm">
                      <p className="font-display text-3xl font-extrabold">{stat.value}</p>
                      <p className="mt-0.5 text-xs text-white/75">{stat.label}</p>
                    </div>
                  ))}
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

import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
} from "react";
import { useNavigate } from "react-router-dom";

import AppShell from "../../components/layout/AppShell";
import { useLanguage } from "../../context/LanguageContext";
import type { Language } from "../../i18n";

interface ProfileForm {
  name: string;
  email: string;
  organization: string;
  phone: string;
  bio: string;
  language: Language;
  photo: string;
}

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

function getInitials(name: string): string {
  const parts = name
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  if (parts.length === 0) {
    return "MA";
  }

  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase();
  }

  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

function loadProfile(): ProfileForm {
  try {
    const stored = localStorage.getItem(PROFILE_STORAGE_KEY);

    if (!stored) {
      return defaultProfile;
    }

    const parsed = JSON.parse(stored) as Partial<ProfileForm>;

    return {
      ...defaultProfile,
      ...parsed,
    };
  } catch {
    return defaultProfile;
  }
}

export default function ParametresPage() {
  const navigate = useNavigate();

  const {
    language,
    setLanguage,
    t,
  } = useLanguage();

  const [activeTab, setActiveTab] = useState<
    "profile" | "notifications" | "language" | "security" | "preferences"
  >("profile");

  const [form, setForm] = useState<ProfileForm>(() => loadProfile());

  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [photoMenuOpen, setPhotoMenuOpen] = useState(false);

  const [notifications, setNotifications] = useState(() => {
    try {
      const stored = localStorage.getItem(NOTIFICATIONS_STORAGE_KEY);

      if (!stored) {
        return {
          realtime: true,
          critical: true,
          weekly: false,
        };
      }

      return JSON.parse(stored) as {
        realtime: boolean;
        critical: boolean;
        weekly: boolean;
      };
    } catch {
      return {
        realtime: true,
        critical: true,
        weekly: false,
      };
    }
  });

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (form.language !== language) {
      setForm((current) => ({
        ...current,
        language,
      }));
    }
  }, [language, form.language]);

  function updateField<K extends keyof ProfileForm>(
    key: K,
    value: ProfileForm[K],
  ) {
    setForm((current) => ({
      ...current,
      [key]: value,
    }));

    setSaved(false);
  }

  function handleLanguageChange(event: ChangeEvent<HTMLSelectElement>) {
    const nextLanguage = event.target.value as Language;

    updateField("language", nextLanguage);

    setLanguage(nextLanguage);

    setSaved(true);
  }

  function openPhotoPicker() {
    fileInputRef.current?.click();
    setPhotoMenuOpen(false);
  }

  function handlePhotoChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];

    if (!file) {
      return;
    }

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
    ];

    const maxSize = 5 * 1024 * 1024;

    if (!allowedTypes.includes(file.type) || file.size > maxSize) {
      window.alert(t("settings.invalidPhoto"));

      event.target.value = "";
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      if (typeof reader.result !== "string") {
        return;
      }

      setForm((current) => ({
        ...current,
        photo: reader.result as string,
      }));

      setSaved(false);
    };

    reader.readAsDataURL(file);

    event.target.value = "";
  }

  function removePhoto() {
    setForm((current) => ({
      ...current,
      photo: "",
    }));

    setPhotoMenuOpen(false);
    setSaved(false);
  }

  function validateForm(): boolean {
    if (!form.name.trim()) {
      window.alert(t("settings.invalidName"));
      return false;
    }

    if (
      !form.email.trim() ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)
    ) {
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
    if (!validateForm()) {
      return;
    }

    setSaving(true);
    setSaved(false);

    await new Promise((resolve) => {
      window.setTimeout(resolve, 500);
    });

    localStorage.setItem(
      PROFILE_STORAGE_KEY,
      JSON.stringify(form),
    );

    localStorage.setItem(
      NOTIFICATIONS_STORAGE_KEY,
      JSON.stringify(notifications),
    );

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

    const blob = new Blob([profileText], {
      type: "text/plain;charset=utf-8",
    });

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

  const initials = getInitials(form.name);

  const tabs = [
    {
      id: "profile" as const,
      label: t("settings.profile"),
      icon: "fa-solid fa-user",
    },
    {
      id: "notifications" as const,
      label: t("settings.notifications"),
      icon: "fa-solid fa-bell",
    },
    {
      id: "language" as const,
      label: t("settings.language"),
      icon: "fa-solid fa-language",
    },
    {
      id: "security" as const,
      label: t("settings.security"),
      icon: "fa-solid fa-shield-halved",
    },
    {
      id: "preferences" as const,
      label: t("settings.preferences"),
      icon: "fa-solid fa-sliders",
    },
  ];

  return (
    <AppShell>
      <div className="min-h-full bg-brand-bg p-4 md:p-8">
        <div className="max-w-7xl mx-auto space-y-6">

          {/* Page title */}
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-gray-900">
              {t("settings.title")}
            </h1>

            <p className="text-sm text-gray-500 mt-1">
              {t("settings.subtitle")}
            </p>
          </div>

          {/* Profile header */}
          <section className="bg-white border border-gray-200 rounded-xl shadow-sm p-6">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">

              <div className="flex items-center gap-4">

                <div className="relative shrink-0">
                  {form.photo ? (
                    <img
                      src={form.photo}
                      alt={form.name}
                      className="w-20 h-20 rounded-full object-cover border-4 border-white shadow-md"
                    />
                  ) : (
                    <div className="w-20 h-20 rounded-full bg-[#005288] text-white flex items-center justify-center text-xl font-bold shadow-md">
                      {initials}
                    </div>
                  )}

                  <span
                    className="absolute bottom-1 right-1 w-4 h-4 rounded-full bg-green-500 border-2 border-white"
                    aria-hidden="true"
                  />
                </div>

                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-xl font-bold text-gray-900">
                      {form.name}
                    </h2>

                    <span className="text-xs font-semibold bg-green-50 text-green-700 px-2 py-1 rounded-full">
                      {t("settings.verifiedAccount")}
                    </span>
                  </div>

                  <p className="text-sm text-gray-500 mt-1">
                    {form.organization} • ID: SC-USR-882
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={exportProfile}
                  className="border border-gray-200 bg-white hover:bg-gray-50 text-gray-700 px-4 py-2.5 rounded-lg text-sm font-semibold transition-colors"
                >
                  <i
                    className="fa-solid fa-download mr-2"
                    aria-hidden="true"
                  />
                  {t("settings.exportProfile")}
                </button>

                <button
                  type="button"
                  onClick={logout}
                  className="bg-brand-red hover:bg-red-700 text-white px-4 py-2.5 rounded-lg text-sm font-semibold transition-colors"
                >
                  <i
                    className="fa-solid fa-right-from-bracket mr-2"
                    aria-hidden="true"
                  />
                  {t("settings.logout")}
                </button>
              </div>
            </div>

            {/* Profile stats */}
            <div className="grid grid-cols-2 xl:grid-cols-4 gap-4 mt-6 pt-6 border-t border-gray-100">

              <div className="bg-gray-50 border border-gray-100 rounded-lg p-4">
                <p className="text-[11px] uppercase tracking-wider text-gray-500 font-semibold">
                  {t("settings.role")}
                </p>
                <p className="text-sm font-bold text-gray-900 mt-2">
                  Fact-checker Senior
                </p>
              </div>

              <div className="bg-gray-50 border border-gray-100 rounded-lg p-4">
                <p className="text-[11px] uppercase tracking-wider text-gray-500 font-semibold">
                  {t("settings.lastLogin")}
                </p>
                <p className="text-sm font-bold text-gray-900 mt-2">
                  N&apos;Djamena • {t("common.online")}
                </p>
              </div>

              <div className="bg-gray-50 border border-gray-100 rounded-lg p-4">
                <p className="text-[11px] uppercase tracking-wider text-gray-500 font-semibold">
                  {t("settings.authentication")}
                </p>
                <p className="text-sm font-bold text-green-700 mt-2">
                  2FA • {t("settings.enabled")}
                </p>
              </div>

              <div className="bg-gray-50 border border-gray-100 rounded-lg p-4">
                <p className="text-[11px] uppercase tracking-wider text-gray-500 font-semibold">
                  {t("settings.securityLevel")}
                </p>
                <p className="text-sm font-bold text-gray-900 mt-2">
                  98% • Excellent
                </p>
              </div>
            </div>
          </section>

          {/* Saved notification */}
          {saved && (
            <div className="bg-green-50 border border-green-200 text-green-800 px-4 py-3 rounded-lg text-sm flex items-center gap-2">
              <i
                className="fa-solid fa-circle-check"
                aria-hidden="true"
              />
              {t("settings.saveSuccess")}
            </div>
          )}

          {/* Tabs */}
          <div className="bg-white border border-gray-200 rounded-xl p-2 shadow-sm overflow-x-auto">
            <div className="flex gap-2 min-w-max">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={[
                    "flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold transition-colors",
                    activeTab === tab.id
                      ? "bg-brand-red text-white"
                      : "text-gray-600 hover:bg-gray-50 hover:text-gray-900",
                  ].join(" ")}
                >
                  <i
                    className={tab.icon}
                    aria-hidden="true"
                  />
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* PROFILE */}
          {activeTab === "profile" && (
            <section className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
              <div className="p-6 border-b border-gray-100">
                <h2 className="text-lg font-bold text-gray-900">
                  {t("settings.profileTitle")}
                </h2>

                <p className="text-sm text-gray-500 mt-1">
                  {t("settings.subtitle")}
                </p>
              </div>

              <div className="p-6 space-y-6">

                {/* Photo */}
                <div className="flex flex-col sm:flex-row sm:items-center gap-5 pb-6 border-b border-gray-100">
                  <div className="relative">
                    {form.photo ? (
                      <img
                        src={form.photo}
                        alt={form.name}
                        className="w-24 h-24 rounded-full object-cover border border-gray-200"
                      />
                    ) : (
                      <div className="w-24 h-24 rounded-full bg-[#005288] text-white flex items-center justify-center text-2xl font-bold">
                        {initials}
                      </div>
                    )}
                  </div>

                  <div className="relative">
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => setPhotoMenuOpen((value) => !value)}
                        className="border border-gray-200 px-4 py-2 rounded-lg text-sm font-semibold hover:bg-gray-50"
                      >
                        <i
                          className="fa-solid fa-camera mr-2"
                          aria-hidden="true"
                        />
                        {t("settings.changePhoto")}
                      </button>

                      {form.photo && (
                        <button
                          type="button"
                          onClick={removePhoto}
                          className="border border-red-200 text-brand-red px-4 py-2 rounded-lg text-sm font-semibold hover:bg-red-50"
                        >
                          <i
                            className="fa-solid fa-trash mr-2"
                            aria-hidden="true"
                          />
                          {t("settings.removePhoto")}
                        </button>
                      )}
                    </div>

                    {photoMenuOpen && (
                      <div className="absolute left-0 top-full mt-2 z-10 w-56 bg-white border border-gray-200 rounded-lg shadow-lg p-2">
                        <button
                          type="button"
                          onClick={openPhotoPicker}
                          className="w-full text-left px-3 py-2 rounded-md text-sm hover:bg-gray-50"
                        >
                          <i
                            className="fa-solid fa-upload mr-2"
                            aria-hidden="true"
                          />
                          {t("settings.changePhoto")}
                        </button>

                        {form.photo && (
                          <button
                            type="button"
                            onClick={removePhoto}
                            className="w-full text-left px-3 py-2 rounded-md text-sm text-red-600 hover:bg-red-50"
                          >
                            <i
                              className="fa-solid fa-trash mr-2"
                              aria-hidden="true"
                            />
                            {t("settings.removePhoto")}
                          </button>
                        )}
                      </div>
                    )}

                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      onChange={handlePhotoChange}
                      className="hidden"
                    />

                    <p className="text-xs text-gray-500 mt-2">
                      JPG, PNG ou WEBP • 5 Mo maximum
                    </p>
                  </div>
                </div>

                {/* Form */}
                <div className="grid md:grid-cols-2 gap-5">

                  <label className="block">
                    <span className="text-sm font-semibold text-gray-700">
                      {t("settings.fullName")}
                    </span>

                    <input
                      type="text"
                      value={form.name}
                      onChange={(event) =>
                        updateField("name", event.target.value)
                      }
                      className="mt-2 w-full border border-gray-200 rounded-lg px-4 py-3 outline-none focus:border-brand-red focus:ring-2 focus:ring-red-100"
                    />
                  </label>

                  <label className="block">
                    <span className="text-sm font-semibold text-gray-700">
                      {t("settings.email")}
                    </span>

                    <input
                      type="email"
                      value={form.email}
                      onChange={(event) =>
                        updateField("email", event.target.value)
                      }
                      className="mt-2 w-full border border-gray-200 rounded-lg px-4 py-3 outline-none focus:border-brand-red focus:ring-2 focus:ring-red-100"
                    />
                  </label>

                  <label className="block">
                    <span className="text-sm font-semibold text-gray-700">
                      {t("settings.organization")}
                    </span>

                    <input
                      type="text"
                      value={form.organization}
                      onChange={(event) =>
                        updateField("organization", event.target.value)
                      }
                      className="mt-2 w-full border border-gray-200 rounded-lg px-4 py-3 outline-none focus:border-brand-red focus:ring-2 focus:ring-red-100"
                    />
                  </label>

                  <label className="block">
                    <span className="text-sm font-semibold text-gray-700">
                      {t("settings.phone")}
                    </span>

                    <input
                      type="tel"
                      value={form.phone}
                      onChange={(event) =>
                        updateField("phone", event.target.value)
                      }
                      placeholder="+235 ..."
                      className="mt-2 w-full border border-gray-200 rounded-lg px-4 py-3 outline-none focus:border-brand-red focus:ring-2 focus:ring-red-100"
                    />
                  </label>

                  <label className="block md:col-span-2">
                    <span className="text-sm font-semibold text-gray-700">
                      {t("settings.bio")}
                    </span>

                    <textarea
                      value={form.bio}
                      onChange={(event) =>
                        updateField("bio", event.target.value)
                      }
                      rows={4}
                      className="mt-2 w-full border border-gray-200 rounded-lg px-4 py-3 outline-none resize-none focus:border-brand-red focus:ring-2 focus:ring-red-100"
                    />
                  </label>

                  <label className="block">
                    <span className="text-sm font-semibold text-gray-700">
                      {t("settings.language")}
                    </span>

                    <select
                      value={language}
                      onChange={handleLanguageChange}
                      className="mt-2 w-full border border-gray-200 rounded-lg px-4 py-3 bg-white outline-none focus:border-brand-red focus:ring-2 focus:ring-red-100"
                    >
                      <option value="fr">Français</option>
                      <option value="en">English</option>
                      <option value="ar">العربية</option>
                    </select>
                  </label>
                </div>

                {/* Actions */}
                <div className="flex flex-col sm:flex-row justify-end gap-3 pt-5 border-t border-gray-100">
                  <button
                    type="button"
                    onClick={cancelChanges}
                    className="px-5 py-2.5 border border-gray-200 rounded-lg text-sm font-semibold text-gray-700 hover:bg-gray-50"
                  >
                    {t("common.cancel")}
                  </button>

                  <button
                    type="button"
                    onClick={saveProfile}
                    disabled={saving}
                    className="px-6 py-2.5 bg-[#005288] hover:bg-[#00446f] disabled:opacity-60 text-white rounded-lg font-semibold text-sm"
                  >
                    {saving
                      ? t("common.saving")
                      : t("common.save")}
                  </button>
                </div>
              </div>
            </section>
          )}

          {/* NOTIFICATIONS */}
          {activeTab === "notifications" && (
            <section className="bg-white border border-gray-200 rounded-xl shadow-sm p-6">
              <h2 className="text-lg font-bold text-gray-900">
                {t("settings.notifications")}
              </h2>

              <p className="text-sm text-gray-500 mt-1">
                Configurez les alertes reçues par votre compte.
              </p>

              <div className="mt-6 space-y-4">

                <label className="flex items-center justify-between gap-4 p-4 border border-gray-100 rounded-lg">
                  <div>
                    <p className="font-semibold text-sm">
                      Alertes en temps réel
                    </p>
                    <p className="text-xs text-gray-500 mt-1">
                      Recevoir immédiatement les alertes importantes.
                    </p>
                  </div>

                  <input
                    type="checkbox"
                    checked={notifications.realtime}
                    onChange={(event) =>
                      setNotifications((current) => ({
                        ...current,
                        realtime: event.target.checked,
                      }))
                    }
                    className="w-5 h-5 accent-red-600"
                  />
                </label>

                <label className="flex items-center justify-between gap-4 p-4 border border-gray-100 rounded-lg">
                  <div>
                    <p className="font-semibold text-sm">
                      Alertes critiques
                    </p>
                    <p className="text-xs text-gray-500 mt-1">
                      Être averti lorsqu'un contenu présente un risque élevé.
                    </p>
                  </div>

                  <input
                    type="checkbox"
                    checked={notifications.critical}
                    onChange={(event) =>
                      setNotifications((current) => ({
                        ...current,
                        critical: event.target.checked,
                      }))
                    }
                    className="w-5 h-5 accent-red-600"
                  />
                </label>

                <label className="flex items-center justify-between gap-4 p-4 border border-gray-100 rounded-lg">
                  <div>
                    <p className="font-semibold text-sm">
                      Résumé hebdomadaire
                    </p>
                    <p className="text-xs text-gray-500 mt-1">
                      Recevoir un résumé des activités de SaoCheck.AI.
                    </p>
                  </div>

                  <input
                    type="checkbox"
                    checked={notifications.weekly}
                    onChange={(event) =>
                      setNotifications((current) => ({
                        ...current,
                        weekly: event.target.checked,
                      }))
                    }
                    className="w-5 h-5 accent-red-600"
                  />
                </label>
              </div>

              <div className="flex justify-end mt-6 pt-5 border-t border-gray-100">
                <button
                  type="button"
                  onClick={saveProfile}
                  className="px-6 py-2.5 bg-[#005288] text-white rounded-lg font-semibold text-sm"
                >
                  {t("common.save")}
                </button>
              </div>
            </section>
          )}

          {/* LANGUAGE */}
          {activeTab === "language" && (
            <section className="bg-white border border-gray-200 rounded-xl shadow-sm p-6">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-lg bg-red-50 text-brand-red flex items-center justify-center">
                  <i
                    className="fa-solid fa-language text-lg"
                    aria-hidden="true"
                  />
                </div>

                <div>
                  <h2 className="text-lg font-bold text-gray-900">
                    {t("settings.language")}
                  </h2>

                  <p className="text-sm text-gray-500 mt-1">
                    La langue est appliquée automatiquement à la plateforme.
                  </p>
                </div>
              </div>

              <div className="max-w-xl mt-8">
                <label className="block">
                  <span className="text-sm font-semibold text-gray-700">
                    {t("language.label")}
                  </span>

                  <select
                    value={language}
                    onChange={handleLanguageChange}
                    className="mt-2 w-full border border-gray-200 rounded-lg px-4 py-3 bg-white outline-none focus:border-brand-red focus:ring-2 focus:ring-red-100"
                  >
                    <option value="fr">
                      🇫🇷 Français
                    </option>

                    <option value="en">
                      🇬🇧 English
                    </option>

                    <option value="ar">
                      🇸🇦 العربية
                    </option>
                  </select>
                </label>

                <div className="mt-5 bg-gray-50 border border-gray-100 rounded-lg p-4">
                  <p className="text-sm text-gray-600">
                    {language === "fr" &&
                      "La plateforme est actuellement affichée en français."}

                    {language === "en" &&
                      "The platform is currently displayed in English."}

                    {language === "ar" &&
                      "يتم عرض المنصة حالياً باللغة العربية."}
                  </p>
                </div>
              </div>
            </section>
          )}

          {/* SECURITY */}
          {activeTab === "security" && (
            <section className="bg-white border border-gray-200 rounded-xl shadow-sm p-6">
              <h2 className="text-lg font-bold text-gray-900">
                {t("settings.security")}
              </h2>

              <p className="text-sm text-gray-500 mt-1">
                Gérez la sécurité de votre compte SaoCheck.AI.
              </p>

              <div className="grid md:grid-cols-2 gap-4 mt-6">

                <div className="border border-gray-100 rounded-lg p-5">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-green-50 text-green-700 flex items-center justify-center">
                      <i
                        className="fa-solid fa-shield-halved"
                        aria-hidden="true"
                      />
                    </div>

                    <div>
                      <p className="font-bold text-sm">
                        {t("settings.twoFactor")}
                      </p>

                      <p className="text-xs text-green-700 mt-1">
                        {t("settings.enabled")}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="border border-gray-100 rounded-lg p-5">
                  <p className="font-bold text-sm">
                    {t("settings.changePassword")}
                  </p>

                  <p className="text-xs text-gray-500 mt-1">
                    Modifiez régulièrement votre mot de passe.
                  </p>

                  <button
                    type="button"
                    onClick={() => setSaved(true)}
                    className="mt-4 text-sm font-semibold text-brand-red hover:underline"
                  >
                    {t("settings.changePassword")} →
                  </button>
                </div>
              </div>
            </section>
          )}

          {/* PREFERENCES */}
          {activeTab === "preferences" && (
            <section className="bg-white border border-gray-200 rounded-xl shadow-sm p-6">
              <h2 className="text-lg font-bold text-gray-900">
                {t("settings.preferences")}
              </h2>

              <p className="text-sm text-gray-500 mt-1">
                Personnalisez votre expérience sur la plateforme.
              </p>

              <div className="mt-6 space-y-4">

                <div className="flex items-center justify-between gap-4 border border-gray-100 rounded-lg p-4">
                  <div>
                    <p className="font-semibold text-sm">
                      Affichage automatique de la langue
                    </p>

                    <p className="text-xs text-gray-500 mt-1">
                      La langue choisie est conservée automatiquement.
                    </p>
                  </div>

                  <span className="text-xs font-semibold bg-green-50 text-green-700 px-2.5 py-1 rounded-full">
                    {t("common.active")}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-4 border border-gray-100 rounded-lg p-4">
                  <div>
                    <p className="font-semibold text-sm">
                      Interface adaptée à l'arabe
                    </p>

                    <p className="text-xs text-gray-500 mt-1">
                      Le mode RTL est activé automatiquement pour l'arabe.
                    </p>
                  </div>

                  <span className="text-xs font-semibold bg-blue-50 text-blue-700 px-2.5 py-1 rounded-full">
                    RTL
                  </span>
                </div>
              </div>
            </section>
          )}
        </div>
      </div>
    </AppShell>
  );
}
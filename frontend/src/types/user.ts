// Compte de l'équipe, tel que renvoyé par l'API (/auth/me, /auth/login).

/**
 * Rôles de la plateforme et leur équivalent dans le cahier (section 44) :
 * analyst = fact-checker, mediaEditor = éditeur, seniorFactChecker = rédacteur en chef, administrator = administrateur.
 */
export type UserRole = "administrator" | "seniorFactChecker" | "mediaEditor" | "analyst";

export type UserStatus = "active" | "pending" | "disabled";

export const ROLES: UserRole[] = ["administrator", "seniorFactChecker", "mediaEditor", "analyst"];

/** Langues de l'interface acceptées par l'API (schéma `InterfaceLanguage`). */
export type InterfaceLanguage = "fr" | "en" | "ar";

export const INTERFACE_LANGUAGES: InterfaceLanguage[] = ["fr", "en", "ar"];

export type NotificationPreferences = { realtime: boolean; critical: boolean; weekly: boolean };

export type UserPreferences = {
  language: InterfaceLanguage;
  notifications: NotificationPreferences;
};

/** Valeurs par défaut de l'API (schéma `Preferences`). */
export const DEFAULT_PREFERENCES: UserPreferences = {
  language: "fr",
  notifications: { realtime: true, critical: true, weekly: false },
};

/** Limites du schéma `ProfileUpdate` de l'API (en caractères). */
export const PROFILE_LIMITS = {
  fullNameMin: 2,
  fullName: 150,
  phone: 40,
  organization: 150,
  jobTitle: 150,
  bio: 1000,
  /** Photo encodée en data URL. */
  avatar: 400_000,
} as const;

/** Limites du mot de passe côté API : 8 caractères au moins, 72 octets au plus (bcrypt). */
export const PASSWORD_LIMITS = { minLength: 8, maxBytes: 72 } as const;

export type User = {
  id: string;
  full_name: string;
  email: string;
  role: UserRole;
  status: UserStatus;
  is_active: boolean;
  phone: string | null;
  organization: string | null;
  job_title: string | null;
  bio: string | null;
  /** Photo réduite (data URL), ou null. */
  avatar: string | null;
  preferences: UserPreferences;
  last_login_at: string | null;
  created_at: string | null;
};

/** Préférences du compte, complétées par les valeurs par défaut si l'API en omet une partie. */
export function preferencesOf(user: User): UserPreferences {
  const stored = user.preferences as Partial<UserPreferences> | undefined;
  return {
    language: stored?.language ?? DEFAULT_PREFERENCES.language,
    notifications: { ...DEFAULT_PREFERENCES.notifications, ...stored?.notifications },
  };
}

/** Initiales affichées à la place de la photo. */
export function initialsOf(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

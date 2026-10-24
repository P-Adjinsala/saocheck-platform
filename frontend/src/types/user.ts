// Compte de l'équipe, tel que renvoyé par l'API (/auth/me, /auth/login).

/**
 * Rôles de la plateforme et leur équivalent dans le cahier (section 44) :
 * analyst = fact-checker, mediaEditor = éditeur, seniorFactChecker = rédacteur en chef, administrator = administrateur.
 */
export type UserRole = "administrator" | "seniorFactChecker" | "mediaEditor" | "analyst";

export type UserStatus = "active" | "pending" | "disabled";

export const ROLES: UserRole[] = ["administrator", "seniorFactChecker", "mediaEditor", "analyst"];

export type UserPreferences = {
  language: "fr" | "en" | "ar";
  notifications: { realtime: boolean; critical: boolean; weekly: boolean };
};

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

/** Initiales affichées à la place de la photo. */
export function initialsOf(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

import { useSyncExternalStore } from "react";

/* ================================================================== */
/* Registre des membres de l'équipe (tableau de bord)                  */
/* ------------------------------------------------------------------ */
/* Partagé entre la page Administration et le formulaire de membre.    */
/* Conservé dans le navigateur (localStorage) en attendant l'API       */
/* d'administration : il suffira alors de remplacer les fonctions      */
/* add / update / remove par des appels HTTP.                          */
/* Aucun mot de passe n'est jamais stocké ici.                         */
/* ================================================================== */

export type UserRole = "administrator" | "seniorFactChecker" | "mediaEditor" | "analyst";
export type UserStatus = "active" | "pending" | "disabled";
export type AccessMode = "invite" | "password";

export interface TeamMember {
  id: string;
  name: string;
  email: string;
  phone: string;
  organization: string;
  jobTitle: string;
  role: UserRole;
  status: UserStatus;
  initials: string;
  /** Clé de traduction (administration.lastLogin.*) ou date ISO. */
  lastLoginKey: string;
  access: AccessMode;
  createdAt: string;
}

export const ROLES: UserRole[] = ["administrator", "seniorFactChecker", "mediaEditor", "analyst"];

const STORAGE_KEY = "saocheck_team";

const SEED: TeamMember[] = [
  { id: "u1", name: "Mahamat A.", email: "mahamat@saocheck.ai", phone: "", organization: "WenakLabs", jobTitle: "Responsable de la plateforme", role: "administrator", status: "active", initials: "MA", lastLoginKey: "tenMinutes", access: "password", createdAt: "2026-01-10" },
  { id: "u2", name: "Jules Dupont", email: "jules@saocheck.ai", phone: "", organization: "SaoCheck", jobTitle: "Fact-checker", role: "seniorFactChecker", status: "active", initials: "JD", lastLoginKey: "twoHours", access: "password", createdAt: "2026-02-03" },
  { id: "u3", name: "Amina Hassan", email: "amina@saocheck.ai", phone: "", organization: "SaoCheck", jobTitle: "Éditrice", role: "mediaEditor", status: "active", initials: "AH", lastLoginKey: "yesterday", access: "password", createdAt: "2026-03-14" },
  { id: "u4", name: "Nour Ibrahim", email: "nour@saocheck.ai", phone: "", organization: "WenakLabs", jobTitle: "Analyste", role: "analyst", status: "pending", initials: "NI", lastLoginKey: "never", access: "invite", createdAt: "2026-10-01" },
];

export function initialsOf(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

/* ---------- Lecture / écriture ---------- */

function load(): TeamMember[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return SEED;
    const parsed = JSON.parse(raw) as TeamMember[];
    return Array.isArray(parsed) ? parsed : SEED;
  } catch {
    return SEED;
  }
}

let members: TeamMember[] = load();
const listeners = new Set<() => void>();

function commit(next: TeamMember[]) {
  members = next;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Stockage indisponible (navigation privée) : on garde l'état en mémoire.
  }
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** Liste des membres, mise à jour automatiquement à chaque changement. */
export function useTeam(): TeamMember[] {
  return useSyncExternalStore(subscribe, () => members, () => members);
}

export const getMember = (id: string) => members.find((m) => m.id === id);

export const emailTaken = (email: string, exceptId?: string) =>
  members.some((m) => m.email.toLowerCase() === email.trim().toLowerCase() && m.id !== exceptId);

export function addMember(data: Omit<TeamMember, "id" | "initials" | "lastLoginKey" | "createdAt">): TeamMember {
  const member: TeamMember = {
    ...data,
    id: `u${Date.now()}`,
    initials: initialsOf(data.name),
    lastLoginKey: "never",
    createdAt: new Date().toISOString().slice(0, 10),
  };
  commit([member, ...members]);
  return member;
}

export function updateMember(id: string, data: Partial<TeamMember>) {
  commit(members.map((m) => (m.id === id ? { ...m, ...data, initials: data.name ? initialsOf(data.name) : m.initials } : m)));
}

export function removeMember(id: string) {
  commit(members.filter((m) => m.id !== id));
}

/** Rétablit un membre supprimé à sa position d'origine (bouton « Annuler »). */
export function restoreMember(member: TeamMember, index: number) {
  const copy = [...members];
  copy.splice(Math.max(0, index), 0, member);
  commit(copy);
}

import type { User, UserRole, UserStatus } from "../types/user";
import { api, tokenStore, toSearch, type QueryParams } from "./api";
import type { Analysis } from "./ai";
import { clearApiCache, useApiQuery } from "./useApiQuery";
import { usePublicDashboard } from "../context/PublicDashboard";

/*
 * Données du tableau de bord de l'équipe (routes authentifiées de l'API).
 * Les types reprennent les réponses de l'API (noms en snake_case, sauf les publications en camelCase).
 * Après une modification, `refreshTeamData()` vide le cache pour que les pages relisent les données.
 */

export type Period = "24h" | "7d" | "30d";
export type RiskLevel = "low" | "medium" | "high" | "critical";
export type Page<T> = { items: T[]; total: number };
/** Liste des signaux, avec le nombre de signaux par niveau de risque (mêmes filtres, sauf le risque). */
export type SignalPage = Page<Signal> & { risk_counts?: Record<RiskLevel, number> | null };

const PREFIX = "team:";

/** Vide le cache des données de l'équipe (à appeler après une création, modification ou suppression). */
export function refreshTeamData() {
  clearApiCache(PREFIX);
  // Ce que l'équipe publie ou modifie apparaît aussitôt sur le portail.
  clearApiCache("public:");
}

function useTeamQuery<T>(path: string | null, query?: QueryParams, options?: { keepPrevious?: boolean }) {
  const key = path === null ? null : `${PREFIX}${path}${toSearch(query)}`;
  return useApiQuery<T>(key, (signal) => api.get<T>(path as string, { query, signal }), options);
}

/** Exécute une modification puis vide le cache des données de l'équipe. */
async function mutate<T>(request: Promise<T>): Promise<T> {
  const result = await request;
  refreshTeamData();
  return result;
}

/** Télécharge un fichier protégé (le jeton est joint) et l'ouvre dans un nouvel onglet ou l'enregistre. */
export async function downloadProtectedFile(path: string, filename: string) {
  const base = (import.meta.env.VITE_API_BASE_URL || "/api/v1").replace(/\/+$/, "");
  const token = tokenStore.get();
  const response = await fetch(`${base}${path}`, { headers: token ? { Authorization: `Bearer ${token}` } : {} });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  const url = URL.createObjectURL(await response.blob());
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

// ---------------------------------------------------------------------------
// Tableau de bord et veille
// ---------------------------------------------------------------------------

export type AlertItem = {
  id: string;
  reference: string;
  claim_id: string;
  claim_reference: string;
  risk_level: RiskLevel;
  title: string;
  message: string;
  platform: string | null;
  source_name: string | null;
  confidence: number | null;
  acknowledged: boolean;
  acknowledged_at: string | null;
  created_at: string;
};

export type Signal = {
  id: string;
  reference: string;
  title: string;
  claim_text: string;
  thematique: string | null;
  platform: string | null;
  source_name: string | null;
  url: string | null;
  origin: "monitoring" | "team" | "public" | "analysis";
  status: "pending" | "in_review" | "verified" | "dismissed";
  risk_level: RiskLevel;
  shares: number | null;
  views: number | null;
  confidence: number | null;
  prediction: string | null;
  /** Vérification existante très proche, trouvée par l'analyse automatique. */
  match: SignalMatch | null;
  verdict: string | null;
  analyst: string | null;
  investigation_id: string | null;
  created_at: string;
};

export type SignalMatch = {
  similarity: number;
  title: string;
  reference: string | null;
  verdict: string | null;
  verdict_label: string | null;
  source: string | null;
  link: string | null;
  url: string | null;
};

export type DashboardOverview = {
  period: Period;
  contents: { value: number; change: number | null };
  claims: { value: number; share: number | null };
  alerts: { active: number; high: number };
  confidence: { average: number | null; high: number; medium: number; low: number; count: number };
  weekly: { date: string; count: number }[];
  priority_alert: AlertItem | null;
  latest_alerts: AlertItem[];
  reports: {
    id: string;
    title: string;
    /** Adresse de l'article (version publique : vérifications publiées uniquement). */
    slug?: string;
    status: string;
    verdict: string | null;
    thematique: string | null;
    author: string | null;
    updated_at: string;
  }[];
  sources: { id: string; name: string; platform: string | null; active: boolean; last_status: string }[];
};

export type Keyword = { id: string; term: string; active: boolean; created_at: string; hits: number; previous_hits: number };

export type MonitoringOverview = {
  period: Period;
  risk_totals: Record<RiskLevel, number>;
  trend: { start: string; total: number; priority: number }[];
  platforms: { platform: string; volume: number; share: number; change: number | null }[];
  weekly_days: string[];
  weekly_by_platform: { platform: string; values: number[] }[];
  by_thematique: { thematique: string; value: number }[];
  recent_analyses: Signal[];
  processing: { detected: number; analysed: number; in_progress: number; confirmed: number; dismissed: number };
  keywords: Keyword[];
};

export type DashboardStats = {
  /** Comptes inscrits en attente de validation (0 pour qui n'est pas administrateur). */
  pending_accounts: number;
  active_sources: number;
  open_investigations: number;
  active_alerts: number;
  high_alerts: number;
  pending_claims: number;
  fact_checks_awaiting_edition: number;
  fact_checks_awaiting_chief: number;
  new_submissions: number;
  new_error_reports: number;
  new_topic_suggestions: number;
};

// Sur le portail (Observatoire), les mêmes écrans lisent les routes publiques /public/dashboard/…
export const useDashboardOverview = (period: Period) =>
  useTeamQuery<DashboardOverview>(usePublicDashboard() ? "/public/dashboard/overview" : "/dashboard/overview", { period }, { keepPrevious: true });
export const useMonitoringOverview = (period: Period) =>
  useTeamQuery<MonitoringOverview>(usePublicDashboard() ? "/public/dashboard/monitoring" : "/dashboard/monitoring", { period }, { keepPrevious: true });
export const useDashboardStats = () => useTeamQuery<DashboardStats>(usePublicDashboard() ? "/public/dashboard/stats" : "/dashboard/stats");

export type SignalFilters = {
  q?: string;
  status?: Signal["status"];
  risk?: RiskLevel;
  platform?: string;
  origin?: Signal["origin"];
  thematique?: string;
  period?: Period;
  limit?: number;
  offset?: number;
};

export const useSignals = (filters: SignalFilters) => {
  const publicView = usePublicDashboard();
  // Version publique : pas de recherche dans le texte, 30 signaux au plus.
  const query = publicView ? { risk: filters.risk, platform: filters.platform, limit: Math.min(filters.limit ?? 30, 30) } : filters;
  return useTeamQuery<SignalPage>(publicView ? "/public/dashboard/signals" : "/claims", query, { keepPrevious: true });
};

export type ClaimInput = {
  title?: string;
  claim_text: string;
  thematique?: string;
  platform?: string;
  source_url?: string;
  risk_level?: RiskLevel;
  content_id?: string;
};

export type Claim = {
  id: string;
  reference: string;
  title: string | null;
  claim_text: string;
  thematique: string | null;
  platform: string | null;
  source_url: string | null;
  status: Signal["status"];
  risk_level: RiskLevel;
  created_at: string;
};

export const claimsApi = {
  create: (input: ClaimInput) => mutate(api.post<Claim>("/claims", input)),
  update: (id: string, input: Partial<Pick<Claim, "status" | "risk_level" | "thematique" | "title">>) =>
    mutate(api.patch<Claim>(`/claims/${id}`, input)),
};

export const useKeywords = (period: Period) =>
  useTeamQuery<Keyword[]>(usePublicDashboard() ? "/public/dashboard/keywords" : "/keywords", { period });

export const keywordsApi = {
  add: (term: string) => mutate(api.post<Keyword>("/keywords", { term })),
  setActive: (id: string, active: boolean) => mutate(api.patch<Keyword>(`/keywords/${id}`, { active })),
  remove: (id: string) => mutate(api.delete(`/keywords/${id}`)),
};

export type PlatformSettings = { alert_threshold: number; ai_enabled: boolean; ai_verdict_enabled: boolean };

export const usePlatformSettings = () => useTeamQuery<PlatformSettings>("/settings");
export const settingsApi = {
  update: (values: Partial<PlatformSettings>) => mutate(api.patch<PlatformSettings>("/settings", values)),
};

// ---------------------------------------------------------------------------
// Sources
// ---------------------------------------------------------------------------

export type SourceItem = {
  id: string;
  name: string;
  type: string;
  url: string;
  platform: string | null;
  identifier: string | null;
  /** Flux RSS/Atom qui reprend les publications d'une page de réseau social (lu par la collecte intégrée). */
  feed_url: string | null;
  category: string | null;
  region: string | null;
  frequency: "realtime" | "fifteenMinutes" | "hourly" | "daily";
  active: boolean;
  reliability_score: number;
  has_credentials: boolean;
  last_status: "never" | "ok" | "error";
  last_error: string | null;
  last_checked_at: string | null;
  created_at: string;
  contents_24h: number;
  alerts_30d: number;
};

export type SourceEvent = {
  id: string;
  source_id: string;
  source_name: string;
  platform: string | null;
  kind: "sync" | "alerts" | "error" | "test";
  count: number;
  message: string | null;
  created_at: string;
};

export type SourcesOverview = {
  total: number;
  active: number;
  average_reliability: number | null;
  alerts_30d: number;
  contents_24h: number;
  events: SourceEvent[];
};

export type SourceInput = {
  name: string;
  type: string;
  url: string;
  platform: string;
  identifier?: string;
  feed_url?: string;
  category?: string;
  region?: string;
  frequency: SourceItem["frequency"];
  credentials?: string;
};

export type SourceTestResult = {
  ok: boolean;
  skipped: boolean;
  message: string;
  steps: { label: string; ok: boolean; detail: string | null }[];
};

export type SourceCollectResult = {
  source_id: string;
  name: string;
  ok: boolean;
  created: number;
  duplicates: number;
  signals: number;
  error: string | null;
};

export const useSources = () => useTeamQuery<Page<SourceItem>>("/sources", { limit: 100 });
export const useSourcesOverview = () => useTeamQuery<SourcesOverview>("/sources/overview");

export const sourcesApi = {
  create: (input: SourceInput) => mutate(api.post<SourceItem>("/sources", input)),
  setActive: (id: string, active: boolean) => mutate(api.patch<SourceItem>(`/sources/${id}`, { active })),
  /** Associe (ou retire, avec null) le flux RSS d'une page de réseau social. */
  setFeed: (id: string, feedUrl: string | null) => mutate(api.patch<SourceItem>(`/sources/${id}`, { feed_url: feedUrl })),
  test: (id: string) => mutate(api.post<SourceTestResult>(`/sources/${id}/test`)),
  /** Lit tout de suite le flux RSS de la source (collecte intégrée de la veille). */
  collect: (id: string) => mutate(api.post<SourceCollectResult>(`/sources/${id}/collect`)),
  /** Sans `permanent`, la source est seulement désactivée. */
  remove: (id: string, permanent = false) => mutate(api.delete(`/sources/${id}`, { query: { permanent } })),
};

// ---------------------------------------------------------------------------
// Investigations
// ---------------------------------------------------------------------------

export type AnalysisMode = "text" | "audio" | "ocr" | "network";

export type Investigation = {
  id: string;
  reference: string;
  claim_id: string;
  claim_reference: string;
  title: string;
  mode: AnalysisMode;
  parameters: Record<string, unknown>;
  assigned_to: string | null;
  assignee: { id: string; full_name: string } | null;
  status: "open" | "in_review" | "closed";
  priority: "low" | "normal" | "high" | "urgent";
  verdict: string | null;
  decision: string | null;
  files: { id: string; original_name: string; content_type: string; size: number; created_at: string }[];
  created_at: string;
  closed_at: string | null;
  /** Dernière analyse automatique (fiche d'une investigation seulement). */
  analysis?: Analysis | null;
};

export const useInvestigations = (query: QueryParams = {}) =>
  useTeamQuery<Page<Investigation>>("/investigations", { limit: 20, ...query });

export const investigationsApi = {
  /** Outil d'analyse : texte, fichier (audio, document) ou comptes à cartographier. */
  launch: (data: FormData) => mutate(api.post<Investigation>("/investigations/analyses", data)),
  open: (claimId: string) => mutate(api.post<Investigation>("/investigations", { claim_id: claimId })),
  update: (id: string, values: Partial<Pick<Investigation, "status" | "priority" | "verdict" | "decision" | "assigned_to">>) =>
    mutate(api.patch<Investigation>(`/investigations/${id}`, values)),
};

// ---------------------------------------------------------------------------
// Membres de l'équipe et profil
// ---------------------------------------------------------------------------

export type Member = {
  id: string;
  full_name: string;
  email: string;
  role: UserRole;
  status: UserStatus;
  is_active: boolean;
  phone: string | null;
  organization: string | null;
  job_title: string | null;
  avatar: string | null;
  has_password: boolean;
  last_login_at: string | null;
  created_at: string;
};

export type Invitation = { sent: boolean; link: string | null; expires_at: string };

export type MemberInput = {
  full_name: string;
  email: string;
  role: UserRole;
  status?: UserStatus;
  access?: "invite" | "password";
  password?: string;
  phone?: string;
  organization?: string;
  job_title?: string;
};

export const useMembers = () => useTeamQuery<Page<Member>>("/users", { limit: 100 });
export const useMember = (id: string | undefined) => useTeamQuery<Member>(id ? `/users/${id}` : null);

export const membersApi = {
  create: (input: MemberInput) => mutate(api.post<Member & { invitation: Invitation | null }>("/users", input)),
  update: (id: string, input: Partial<MemberInput>) => mutate(api.patch<Member>(`/users/${id}`, input)),
  /** Supprime un compte jamais utilisé ; un compte utilisé se désactive. */
  remove: (id: string) => mutate(api.delete(`/users/${id}`)),
  resendInvitation: (id: string) => mutate(api.post<Invitation>(`/users/${id}/invitation`)),
};

export type ProfileInput = Partial<
  Pick<User, "full_name" | "phone" | "organization" | "job_title" | "bio" | "preferences"> & { avatar: string }
>;

export const profileApi = {
  update: (input: ProfileInput) => api.patch<User>("/auth/me", input),
  changePassword: (currentPassword: string, newPassword: string) =>
    api.post("/auth/me/password", { current_password: currentPassword, new_password: newPassword }),
  forgotPassword: (email: string) => api.post("/auth/password/forgot", { email }),
  resetPassword: (token: string, password: string) => api.post("/auth/password/reset", { token, password }),
};

export type UserRole = "analyst" | "admin" | "public";

export interface User {
  id: string;
  fullName: string;
  email: string;
  role: UserRole;
  avatarUrl?: string;
}

export type ContentStatus = "pending" | "verified" | "false" | "misleading";
export type RiskLevel = "low" | "medium" | "high" | "critical";

export interface Source {
  id: string;
  name: string;
  type: "rss" | "social" | "telegram" | "api" | "manual";
  url: string;
  active: boolean;
  lastCheckedAt?: string;
}

export interface MonitoredContent {
  id: string;
  sourceId: string;
  text: string;
  publishedAt: string;
  sentimentScore?: number;
  riskLevel: RiskLevel;
  status: ContentStatus;
}

export interface Investigation {
  id: string;
  contentId: string;
  assignedTo?: string;
  status: "open" | "in_review" | "closed";
  evidence: string[];
  decision?: ContentStatus;
}

export interface Alert {
  id: string;
  title: string;
  riskLevel: RiskLevel;
  createdAt: string;
  acknowledged: boolean;
}

import { api, toSearch } from "./api";
import { refreshTeamData } from "./team";
import { useApiQuery } from "./useApiQuery";

/*
 * Boîte de réception de l'équipe : ce que le public envoie depuis le portail
 * (informations à vérifier, signalements d'erreur, propositions de sujets, messages de contact).
 */

export type InboxStatus = "new" | "in_progress" | "processed" | "rejected";
export type InboxKind = "submissions" | "error-reports" | "topic-suggestions" | "contact-messages";

type InboxBase = { id: string; status: InboxStatus; handled_by: string | null; created_at: string; updated_at: string };

export type SubmissionItem = InboxBase & {
  name: string;
  email: string;
  phone: string | null;
  url: string | null;
  platform: string | null;
  approximate_date: string | null;
  claim: string | null;
  reason: string | null;
  extra: string | null;
  claim_id: string | null;
  files: { id: string; original_name: string; content_type: string; size: number }[];
};

export type ErrorReportItem = InboxBase & {
  article_url: string;
  problem_type: string;
  explanation: string;
  source: string | null;
  name: string | null;
  email: string | null;
};

export type TopicItem = InboxBase & { topic: string; reason: string; links: string | null; name: string | null; email: string | null };

export type ContactItem = InboxBase & { name: string; email: string; category: string; subject: string; message: string };

export type InboxItem = SubmissionItem | ErrorReportItem | TopicItem | ContactItem;

export function useInbox<T extends InboxItem>(kind: InboxKind, status: InboxStatus | "all", enabled = true) {
  const query = { status: status === "all" ? undefined : status, limit: 50 };
  const key = enabled ? `team:/inbox/${kind}${toSearch(query)}` : null;
  return useApiQuery<{ items: T[]; total: number }>(key, (signal) => api.get(`/inbox/${kind}`, { query, signal }), {
    keepPrevious: true,
  });
}

async function changed<T>(request: Promise<T>): Promise<T> {
  const result = await request;
  refreshTeamData();
  return result;
}

export const inboxApi = {
  setStatus: (kind: InboxKind, id: string, status: InboxStatus) => changed(api.patch(`/inbox/${kind}/${id}`, { status })),
  /** Transforme une information envoyée par le public en signal à vérifier dans la veille. */
  toClaim: (id: string) => changed(api.post<{ id: string; reference: string }>(`/inbox/submissions/${id}/claim`)),
  fileUrl: (submissionId: string, fileId: string) => `/inbox/submissions/${submissionId}/files/${fileId}`,
};

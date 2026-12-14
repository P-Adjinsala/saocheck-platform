import type {
  FactCheckInput,
  FactCheckRecord,
  FactCheckStatus,
  FactCheckSummary,
  PublicationInput,
  PublicationRecord,
} from "../../../services/editorial";
import type { Evidence, OriginalPost, Source } from "../../../types/factCheck";
import { htmlToText } from "../../../utils/html";
import { createPublication, emptyBlock, emptyCourse, hasAttachments, hasCourseContent, kindOf, type EditorBlock, type Publication, type PubStatus } from "./model";

/*
 * Passage entre le modèle de l'éditeur (model.ts) et les réponses de l'API.
 * Les champs vides de l'éditeur ("") deviennent absents ou null : l'API refuse une adresse web vide.
 */

/** Étape affichée dans la liste pour chaque étape du circuit des vérifications. */
const FACT_CHECK_DISPLAY_STATUS: Record<FactCheckStatus, PubStatus> = {
  draft: "draft",
  // Ancien circuit de validation : ces étapes n'existent plus (migration 0010).
  edition: "draft",
  chief_review: "draft",
  published: "published",
  unpublished: "archived",
};

const text = (value: string | null | undefined) => value ?? "";
const optional = (value: string | undefined) => (value && value.trim() ? value.trim() : undefined);
const orNull = (value: string) => (value.trim() ? value.trim() : null);

function escapeHtml(value: string): string {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

/** L'affirmation est enregistrée en texte brut ; l'éditeur la montre en HTML simple. */
function textToHtml(value: string | null): string {
  return value ? value.split(/\n{2,}/).map((part) => `<p>${escapeHtml(part).replace(/\n/g, "<br>")}</p>`).join("") : "";
}

// ---------------------------------------------------------------------------
// Vérifications
// ---------------------------------------------------------------------------

/** Intertitres des anciennes parties imposées, dans la langue de l'article. */
const LEGACY_HEADINGS = {
  fr: { claim: "Ce qui est affirmé", context: "Contexte", process: "Comment nous avons vérifié", conclusion: "Conclusion" },
  en: { claim: "What is claimed", context: "Context", process: "How we checked", conclusion: "Conclusion" },
} as const;

/** Vrai si le HTML contient du texte. */
const hasText = (html: string | null | undefined) => htmlToText(html ?? "").trim().length > 0;

/**
 * Texte de la vérification (modèle libre).
 * Une vérification écrite avec les anciennes parties imposées (démarche étape par étape, conclusion
 * séparée) est regroupée en un seul texte, avec un intertitre par partie : l'éditeur la retrouve
 * entière et la réorganise librement. Rien ne change tant qu'elle n'est pas enregistrée.
 */
export function freeText(record: Pick<FactCheckRecord, "lang" | "claim_statement" | "context" | "process" | "conclusion">): string {
  const legacy = record.process.length > 0 || hasText(record.conclusion);
  if (!legacy) return text(record.context);
  const heading = LEGACY_HEADINGS[record.lang] ?? LEGACY_HEADINGS.fr;
  const parts: string[] = [];
  if (record.claim_statement?.trim()) parts.push(`<h2>${heading.claim}</h2><blockquote>${textToHtml(record.claim_statement)}</blockquote>`);
  if (hasText(record.context)) parts.push(`<h2>${heading.context}</h2>${record.context}`);
  if (record.process.length) {
    parts.push(`<h2>${heading.process}</h2><ol>${record.process.map((step) => `<li><p>${escapeHtml(step)}</p></li>`).join("")}</ol>`);
  }
  if (hasText(record.conclusion)) parts.push(`<h2>${heading.conclusion}</h2>${record.conclusion}`);
  return parts.join("");
}

export function fromFactCheckSummary(item: FactCheckSummary): Publication {
  return {
    ...createPublication("verification"),
    id: item.id,
    status: FACT_CHECK_DISPLAY_STATUS[item.status],
    stage: item.status,
    partial: true,
    words: item.word_count,
    missing: item.missing_for_publication,
    authorId: item.author?.id ?? null,
    lang: item.lang,
    slug: item.slug,
    title: item.title,
    summary: text(item.excerpt),
    thematique: text(item.thematique),
    verdict: text(item.verdict),
    author: item.author?.full_name ?? item.credits?.verifiedBy ?? "",
    updatedAt: item.updated_at,
    publishedAt: item.published_at ?? undefined,
    views: item.views,
    image: { url: text(item.image_url), alt: "", caption: "", credit: "" },
  };
}

export function fromFactCheck(record: FactCheckRecord): Publication {
  const credits = record.credits ?? {};
  const post = record.original_post;
  return {
    ...fromFactCheckSummary({ ...record, word_count: 0 }),
    partial: false,
    words: undefined,
    secondaryThematiques: record.secondary_thematiques,
    image: {
      url: text(record.image_url),
      alt: text(record.image_alt),
      caption: text(record.image_caption),
      credit: text(record.image_credit),
    },
    claim: textToHtml(record.claim_statement),
    context: freeText(record),
    process: [],
    evidence: record.evidence.map((item) => ({
      ...item,
      image: item.image ?? "",
      credit: item.credit ?? "",
      date: item.date ?? "",
    })),
    originalPost: {
      platform: text(post?.platform),
      url: text(post?.url),
      author: text(post?.author),
      publishedAt: text(post?.publishedAt),
      archiveUrl: text(post?.archiveUrl),
      archivedAt: text(post?.archivedAt),
      deleted: post?.deleted ?? false,
    },
    contact: {
      enabled: Boolean(record.contact),
      party: text(record.contact?.party),
      contactedAt: text(record.contact?.contactedAt),
      response: text(record.contact?.response),
    },
    sources: record.sources.map((item) => ({ ...item, url: item.url ?? "", interest: item.interest ?? "" })),
    conclusion: "",
    verifiedBy: record.author?.full_name ?? text(credits.verifiedBy),
    editedBy: record.editor?.full_name ?? text(credits.editedBy),
    approvedBy: record.approver?.full_name ?? text(credits.approvedBy),
    corrections: record.corrections.map((item) => ({
      date: item.created_at,
      reason: item.reason,
      text: item.text,
      kind: item.kind,
    })),
  };
}

function cleanEvidence(item: Evidence): Evidence {
  return {
    image: optional(item.image),
    alt: item.alt.trim(),
    caption: item.caption.trim(),
    source: item.source.trim(),
    credit: optional(item.credit),
    date: optional(item.date),
  };
}

function cleanSource(item: Source): Source {
  return { label: item.label.trim(), url: optional(item.url), type: item.type, interest: optional(item.interest) };
}

function cleanPost(post: OriginalPost): OriginalPost | null {
  if (!post.platform.trim()) return null;
  return {
    platform: post.platform.trim(),
    url: optional(post.url),
    author: optional(post.author),
    publishedAt: optional(post.publishedAt),
    archiveUrl: optional(post.archiveUrl),
    archivedAt: optional(post.archivedAt),
    deleted: Boolean(post.deleted),
  };
}

const isPublic = (stage?: FactCheckStatus) => stage === "published" || stage === "unpublished";

export function toFactCheckInput(pub: Publication): FactCheckInput {
  const input: FactCheckInput = {
    title: pub.title.trim(),
    verdict: pub.verdict || null,
    thematique: pub.thematique || null,
    secondary_thematiques: pub.secondaryThematiques,
    excerpt: orNull(pub.summary),
    claim_statement: orNull(htmlToText(pub.claim)),
    context: pub.context,
    process: pub.process.map((step) => step.trim()).filter(Boolean),
    evidence: pub.evidence
      .filter((item) => item.alt.trim() || item.caption.trim() || item.source.trim() || item.image)
      .map(cleanEvidence),
    sources: pub.sources.filter((item) => item.label.trim() || item.url?.trim()).map(cleanSource),
    original_post: cleanPost(pub.originalPost),
    contact: pub.contact.enabled && pub.contact.party.trim()
      ? { party: pub.contact.party.trim(), contactedAt: optional(pub.contact.contactedAt), response: optional(pub.contact.response) }
      : null,
    conclusion: pub.conclusion,
    image_url: orNull(pub.image.url),
    image_alt: orNull(pub.image.alt),
    image_caption: orNull(pub.image.caption ?? ""),
    image_credit: orNull(pub.image.credit ?? ""),
    credits: {
      verifiedBy: orNull(pub.verifiedBy),
      editedBy: orNull(pub.editedBy),
      approvedBy: orNull(pub.approvedBy),
    },
  };
  // L'adresse d'un article publié ne change plus ; la langue est fixée à la création.
  if (!pub.publishedAt && pub.slug) input.slug = pub.slug;
  if (!pub.id) input.lang = pub.lang;
  if (isPublic(pub.stage)) {
    input.change = { kind: pub.change.kind, reason: pub.change.reason.trim(), text: pub.change.text.trim() };
  }
  return input;
}

/** Une vérification en ligne ne se modifie qu'avec une note de correction ou de mise à jour. */
export const needsChangeNote = (pub: Publication) => kindOf(pub.type) === "factcheck" && isPublic(pub.stage);

// ---------------------------------------------------------------------------
// Cours EMI, articles et rapports
// ---------------------------------------------------------------------------

export function fromPublication(record: PublicationRecord): Publication {
  const blocks = (record.content.blocks ?? []) as EditorBlock[];
  return {
    ...createPublication(record.type),
    id: record.id,
    status: record.status,
    lang: record.lang,
    slug: record.slug,
    title: record.title,
    summary: text(record.summary),
    thematique: text(record.thematique),
    secondaryThematiques: record.secondaryThematiques,
    author: text(record.authorName),
    authorId: record.authorId,
    missing: record.missingForPublication,
    updatedAt: record.updatedAt,
    publishedAt: record.publishedAt ?? undefined,
    views: record.views,
    image: record.image ?? { url: "", alt: "", caption: "", credit: "" },
    category: record.category ?? "verifier",
    icon: record.icon ?? "fact_check",
    intro: text(record.content.intro),
    blocks: blocks.length ? blocks : [emptyBlock()],
    course: record.content.course
      ? { ...emptyCourse(), ...record.content.course, sheet: { ...emptyCourse().sheet, ...record.content.course.sheet } }
      : emptyCourse(),
    body: text(record.content.body),
    attachments: record.content.attachments ?? [],
  };
}

export function toPublicationInput(pub: Publication): PublicationInput {
  const kind = kindOf(pub.type);
  const input: PublicationInput = {
    title: pub.title.trim(),
    summary: pub.summary.trim() || null,
    lang: pub.lang,
    thematique: pub.thematique || null,
    secondaryThematiques: pub.secondaryThematiques,
    image: {
      url: pub.image.url.trim(),
      alt: pub.image.alt.trim(),
      caption: (pub.image.caption ?? "").trim(),
      credit: (pub.image.credit ?? "").trim(),
    },
    authorName: pub.author.trim() || null,
    content: {
      ...(kind === "resource"
        ? {
            intro: pub.intro,
            blocks: pub.blocks,
            course: hasCourseContent(pub.course)
              ? {
                  ...pub.course,
                  objectives: pub.course.objectives.map((item) => item.trim()).filter(Boolean),
                  quiz: pub.course.quiz
                    .map((q) => ({ ...q, question: q.question.trim(), options: q.options.map((o) => o.trim()), explanation: q.explanation.trim() }))
                    .filter((q) => q.question || q.options.some(Boolean)),
                }
              : null,
          }
        : { body: pub.body }),
      ...(hasAttachments(pub.type) ? { attachments: pub.attachments } : {}),
    },
  };
  if (kind === "resource") {
    input.category = pub.category;
    input.icon = pub.icon;
  }
  if (!pub.publishedAt && pub.slug) input.slug = pub.slug;
  return input;
}

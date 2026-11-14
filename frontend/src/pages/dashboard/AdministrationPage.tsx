import { useEffect, useMemo, useState, type ReactNode } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import AppShell from "../../components/layout/AppShell";
import { useAuth } from "../../context/AuthContext";
import { useLanguage } from "../../context/LanguageContext";
import { encoderKind, useAIStatus } from "../../services/ai";
import { isApiError } from "../../services/api";
import {
  membersApi,
  refreshTeamData,
  useKeywords,
  useMembers,
  usePlatformSettings,
  type Invitation,
  type Member,
} from "../../services/team";
import { ROLES, initialsOf, type UserRole, type UserStatus } from "../../types/user";
import { AiPanel, AlertsPanel, IntegrationsPanel, KeywordsPanel, RolesPanel } from "./administration/SettingsPanels";
import { useRelativeTime } from "./useRelativeTime";

/* ================================================================== */
/* Types                                                               */
/* ================================================================== */

type TabId = "users" | "roles" | "keywords" | "ai" | "alerts" | "integrations";

type Notice = { message: string; tone?: "success" | "error"; action?: { label: string; run: () => void }; link?: string };

const roles: UserRole[] = ROLES;

// Une teinte de la charte par rôle (avatars, anneau, légende).
const roleTone: Record<UserRole, { hex: string; avatar: string; dot: string }> = {
  administrator: { hex: "#af101a", avatar: "bg-brand-red text-white", dot: "bg-brand-red" },
  seniorFactChecker: { hex: "#450a0a", avatar: "bg-red-950 text-white", dot: "bg-red-950" },
  mediaEditor: { hex: "#fca5a5", avatar: "bg-red-300 text-red-950", dot: "bg-red-300" },
  analyst: { hex: "#9ca3af", avatar: "bg-gray-400 text-white", dot: "bg-gray-400" },
};

const statusTone: Record<UserStatus, { chip: string; dot: string }> = {
  active: { chip: "bg-green-50 text-green-700", dot: "bg-green-500" },
  pending: { chip: "bg-amber-50 text-amber-700", dot: "bg-amber-500" },
  disabled: { chip: "bg-gray-100 text-gray-500", dot: "bg-gray-400" },
};

/* ================================================================== */
/* Éléments réutilisables                                              */
/* ================================================================== */

const card = "rounded-xl bg-white p-6 ring-1 ring-gray-200";

function SectionHeading({ title, action }: { title: string; action?: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <h2 className="font-display text-xl font-bold tracking-tight text-gray-900">{title}</h2>
      {action}
    </div>
  );
}

function Switch({ checked, onChange, label }: { checked: boolean; onChange: () => void; label: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      title={label}
      onClick={onChange}
      className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors duration-300 focus:outline-none focus-visible:ring-4 focus-visible:ring-brand-red/20 ${
        checked ? "bg-brand-red" : "bg-gray-300"
      }`}
    >
      <span className={`inline-block h-4 w-4 rounded-full bg-white shadow transition-transform duration-300 ${checked ? "translate-x-6" : "translate-x-1"}`} />
    </button>
  );
}

/** Lien d'invitation à transmettre au membre quand l'e-mail n'est pas configuré. */
function CopyLink({ link, copyLabel, copiedLabel }: { link: string; copyLabel: string; copiedLabel: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <span className="mt-2 flex flex-wrap items-center gap-2">
      <code className="max-w-full truncate rounded-lg bg-gray-100 px-2.5 py-1 text-xs text-gray-700">{link}</code>
      <button
        type="button"
        onClick={() => {
          navigator.clipboard
            ?.writeText(link)
            .then(() => setCopied(true))
            .catch(() => undefined);
        }}
        className="rounded-full px-3 py-1 text-xs font-bold text-brand-red ring-1 ring-brand-red/30 transition hover:bg-brand-light"
      >
        {copied ? copiedLabel : copyLabel}
      </button>
    </span>
  );
}

/* ================================================================== */
/* Page                                                                */
/* ================================================================== */

export default function AdministrationPage() {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const location = useLocation();

  // Traduction avec repli : les nouvelles clés s'affichent en français
  // tant qu'elles ne sont pas ajoutées aux fichiers de langue.
  const tr = (key: string, fallback: string) => {
    const value = t(key);
    return !value || value === key ? fallback : value;
  };

  const { user: currentUser } = useAuth();
  const relativeTime = useRelativeTime();
  const [tab, setTab] = useState<TabId>(() => {
    const requested = new URLSearchParams(location.search).get("onglet");
    return (["users", "roles", "keywords", "ai", "alerts", "integrations"] as TabId[]).includes(requested as TabId)
      ? (requested as TabId)
      : "users";
  });
  const membersQuery = useMembers();
  const keywordsQuery = useKeywords("24h");
  const settingsQuery = usePlatformSettings();
  const users = useMemo(() => membersQuery.data?.items ?? [], [membersQuery.data]);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<UserRole | "all">("all");
  const [sync, setSync] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);
  const [notice, setNoticeState] = useState<Notice | null>(null);
  const [highlight, setHighlight] = useState<string | null>(null);
  const setNotice = (next: Notice | string | null) => setNoticeState(typeof next === "string" ? { message: next } : next);
  const failure = (error: unknown) =>
    setNotice({
      tone: "error",
      message: isApiError(error) ? error.message : tr("administration.error", "L'opération a échoué. Réessayez."),
    });

  // Retour du formulaire de membre : message de confirmation et ligne mise en avant.
  useEffect(() => {
    const flash = (
      location.state as {
        flash?: { kind: "created" | "invited" | "updated"; id: string; name: string; invitation?: Invitation | null };
      } | null
    )?.flash;
    if (!flash) return;
    setTab("users");
    setHighlight(flash.id);
    const invitationLink = flash.invitation && !flash.invitation.sent ? flash.invitation.link ?? undefined : undefined;
    setNotice({
      message: (flash.kind === "invited"
        ? invitationLink
          ? tr("administration.memberInvitedLink", "{name} a été ajouté(e). Transmettez-lui ce lien pour choisir son mot de passe :")
          : tr("administration.memberInvited", "{name} a été ajouté(e) et invité(e) par e-mail.")
        : flash.kind === "updated"
          ? tr("administration.memberUpdated", "Le compte de {name} a été mis à jour.")
          : tr("administration.memberCreated", "Le compte de {name} a été créé.")
      ).replace("{name}", flash.name),
      link: invitationLink,
    });
    navigate(location.pathname, { replace: true, state: null });
    const timer = window.setTimeout(() => setHighlight(null), 4000);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const activeUsers = users.filter((u) => u.status === "active").length;
  const pendingUsers = users.filter((u) => u.status === "pending").length;
  const disabledUsers = users.filter((u) => u.status === "disabled").length;

  const filteredUsers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return users.filter((user) => {
      const matchesSearch = !q || user.full_name.toLowerCase().includes(q) || user.email.toLowerCase().includes(q);
      const matchesRole = roleFilter === "all" || user.role === roleFilter;
      return matchesSearch && matchesRole;
    });
  }, [users, search, roleFilter]);

  // Relit les membres, les mots-clés et les réglages.
  function synchronize() {
    setSync(true);
    setNotice(null);
    refreshTeamData();
    membersQuery.reload();
    keywordsQuery.reload();
    settingsQuery.reload();
    window.setTimeout(() => {
      setSync(false);
      setNotice(t("administration.syncSuccess"));
    }, 600);
  }

  async function setStatus(user: Member, nextStatus: UserStatus, undoable = true) {
    setBusy(user.id);
    try {
      await membersApi.update(user.id, { status: nextStatus });
      membersQuery.reload();
      setNotice({
        message: t("administration.userStatusChanged")
          .replace("{name}", user.full_name)
          .replace("{status}", t(`administration.status.${nextStatus}`)),
        action: undoable
          ? { label: tr("administration.undo", "Annuler"), run: () => void setStatus(user, user.status, false) }
          : undefined,
      });
    } catch (error) {
      failure(error);
    } finally {
      setBusy(null);
    }
  }

  function toggleUser(user: Member) {
    void setStatus(user, user.status === "active" ? "disabled" : "active");
  }

  // La suppression est définitive : elle est confirmée dans le bandeau de message.
  function deleteUser(user: Member) {
    setNotice({
      tone: "error",
      message: tr("administration.confirmDelete", "Supprimer définitivement le compte de {name} ?").replace("{name}", user.full_name),
      action: {
        label: t("administration.delete"),
        run: async () => {
          setBusy(user.id);
          try {
            await membersApi.remove(user.id);
            membersQuery.reload();
            setNotice(t("administration.userDeleted").replace("{name}", user.full_name));
          } catch (error) {
            failure(error);
          } finally {
            setBusy(null);
          }
        },
      },
    });
  }

  async function resendInvitation(user: Member) {
    setBusy(user.id);
    try {
      const invitation = await membersApi.resendInvitation(user.id);
      setNotice(
        invitation.sent
          ? tr("administration.invitationSent", "Nouvelle invitation envoyée à {email}.").replace("{email}", user.email)
          : {
              message: tr("administration.invitationLink", "Nouveau lien d'invitation pour {name} :").replace("{name}", user.full_name),
              link: invitation.link ?? undefined,
            },
      );
    } catch (error) {
      failure(error);
    } finally {
      setBusy(null);
    }
  }

  function editUser(user: Member) {
    navigate(`/administration/utilisateurs/${user.id}/modifier`);
  }

  function addUser() {
    navigate("/administration/utilisateurs/nouveau");
  }

  /* ---------- Onglets (présentés comme des « applications ») ---------- */
  const keywords = keywordsQuery.data ?? [];
  const activeKeywords = keywords.filter((keyword) => keyword.active).length;
  const threshold = settingsQuery.data?.alert_threshold ?? 85;
  const aiEnabled = settingsQuery.data?.ai_enabled ?? true;
  const lexicalEngine = encoderKind(useAIStatus().data) === "lexical";

  const tabs: { id: TabId; labelKey: string; icon: string; badge?: string; badgeTone?: string }[] = [
    { id: "users", labelKey: "users", icon: "fa-solid fa-users", badge: String(users.length), badgeTone: "bg-brand-red text-white" },
    { id: "roles", labelKey: "roles", icon: "fa-solid fa-id-badge", badge: String(roles.length), badgeTone: "bg-red-950 text-white" },
    { id: "keywords", labelKey: "keywords", icon: "fa-solid fa-hashtag", badge: String(keywords.length), badgeTone: "bg-red-300 text-red-950" },
    { id: "ai", labelKey: "aiConfiguration", icon: "fa-solid fa-microchip", badge: "IA", badgeTone: "bg-gray-900 text-white" },
    { id: "alerts", labelKey: "alertSettings", icon: "fa-solid fa-triangle-exclamation", badge: `${threshold}%`, badgeTone: "bg-amber-100 text-amber-700" },
    { id: "integrations", labelKey: "apiIntegrations", icon: "fa-solid fa-plug", badge: "API", badgeTone: "bg-gray-200 text-gray-700" },
  ];
  const currentTab = tabs.find((item) => item.id === tab) ?? tabs[0];

  /* ---------- Indicateurs ---------- */
  const indicators = [
    {
      key: "users",
      icon: "fa-solid fa-user-check",
      tone: "bg-brand-light text-brand-red",
      bar: "bg-brand-red",
      track: "bg-brand-light",
      title: t("administration.activeUsers"),
      text: `${activeUsers} ${t("administration.members")}`,
      progress: users.length ? (activeUsers / users.length) * 100 : 0,
      label: `${activeUsers} / ${users.length}`,
    },
    {
      key: "keywords",
      icon: "fa-solid fa-hashtag",
      tone: "bg-red-100 text-red-900",
      bar: "bg-red-900",
      track: "bg-red-100",
      title: t("administration.activeKeywords"),
      text: `${activeKeywords} ${t("administration.expressions")}`,
      progress: keywords.length ? (activeKeywords / keywords.length) * 100 : 0,
      label: `${activeKeywords} / ${keywords.length}`,
    },
    {
      key: "ai",
      icon: "fa-solid fa-microchip",
      tone: "bg-gray-100 text-gray-900",
      bar: "bg-gray-900",
      track: "bg-gray-100",
      title: t("administration.aiModel"),
      text: lexicalEngine ? tr("ai.lexicalChip", "Comparaison lexicale · SaoCheck") : "CamemBERT · SaoCheck",
      progress: aiEnabled ? 100 : 0,
      label: aiEnabled
        ? tr("administration.aiActive", "Analyse automatique activée")
        : tr("administration.aiPaused", "Analyse automatique suspendue"),
    },
    {
      key: "threshold",
      icon: "fa-solid fa-gauge-high",
      tone: "bg-amber-50 text-amber-600",
      bar: "bg-amber-500",
      track: "bg-amber-50",
      title: t("administration.alertThreshold"),
      text: `${threshold}% ${t("administration.criticality")}`,
      progress: threshold,
      label: `${threshold} %`,
    },
  ];

  /* ---------- Anneau : répartition par rôle ---------- */
  const roleCounts = roles.map((role) => ({ role, count: users.filter((u) => u.role === role).length }));
  const gap = 2;
  let cursor = 0;
  const arcs = roleCounts.map((r) => {
    const share = users.length ? (r.count / users.length) * 100 : 0;
    const arc = { ...r, start: cursor, length: Math.max(share - gap, 0) };
    cursor += share;
    return arc;
  });

  return (
    <AppShell>
      <div className="min-h-full bg-gray-100">
        <div className="space-y-7 px-3 py-4 md:px-4 md:py-5 lg:px-5 lg:py-6">
          {/* ============================ Bannières ============================ */}
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
            {/* Bannière d'accueil */}
            <section className="relative overflow-hidden rounded-xl bg-gradient-to-br from-red-200 via-brand-light to-white p-7 ring-1 ring-brand-red/10 sm:p-8">
              <span className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-white/50" />
              <span className="pointer-events-none absolute -bottom-20 right-24 h-40 w-40 rounded-full bg-red-300/30" />

              <div className="relative flex items-center gap-6">
                <div className="min-w-0 flex-1">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-[0.6875rem] font-bold text-green-700 shadow-sm">
                    <span className="h-1.5 w-1.5 rounded-full bg-green-500 motion-safe:animate-pulse" />
                    {t("administration.systemOnline")}
                  </span>
                  <h1 className="mt-3 font-display text-3xl font-extrabold tracking-tight text-gray-900 md:text-4xl">{t("administration.title")}</h1>
                  <p className="mt-2 max-w-md text-sm leading-relaxed text-gray-600">{t("administration.subtitle")}</p>
                  <button
                    type="button"
                    onClick={synchronize}
                    disabled={sync}
                    className="mt-5 inline-flex items-center gap-2 rounded-full bg-brand-red px-5 py-2.5 text-sm font-bold text-white shadow-md shadow-brand-red/25 transition duration-300 hover:-translate-y-0.5 hover:shadow-lg disabled:translate-y-0 disabled:opacity-70"
                  >
                    <i className={`fa-solid ${sync ? "fa-spinner fa-spin" : "fa-rotate-right"}`} aria-hidden="true" />
                    {sync ? t("administration.synchronizing") : t("administration.synchronize")}
                  </button>
                </div>

                {/* Illustration : bouclier entouré des modules */}
                <div className="relative hidden h-36 w-40 shrink-0 sm:block" aria-hidden="true">
                  <span className="absolute left-1/2 top-1/2 flex h-24 w-24 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-xl bg-gradient-to-br from-brand-red to-red-950 text-4xl text-white shadow-2xl shadow-brand-red/40 motion-safe:transition motion-safe:duration-500 motion-safe:hover:rotate-6">
                    <i className="fa-solid fa-shield-halved" />
                  </span>
                  {["fa-users left-0 top-0", "fa-microchip right-0 top-2", "fa-hashtag left-2 bottom-0", "fa-plug right-1 bottom-1"].map((cls, i) => (
                    <span
                      key={cls}
                      className={`absolute flex h-10 w-10 items-center justify-center rounded-lg bg-white text-sm text-brand-red shadow-md motion-safe:animate-bounce ${cls.split(" ").slice(1).join(" ")}`}
                      style={{ animationDuration: `${2.8 + i * 0.4}s`, animationDelay: `${i * 0.35}s` }}
                    >
                      <i className={`fa-solid ${cls.split(" ")[0]}`} />
                    </span>
                  ))}
                </div>
              </div>
            </section>

            {/* Carte d'invitation */}
            <section className="relative flex flex-col justify-between overflow-hidden rounded-xl bg-white p-7 ring-1 ring-gray-200">
              <span className="pointer-events-none absolute -bottom-10 -right-10 h-40 w-40 rounded-full bg-brand-light" />
              <div className="relative flex items-start gap-5">
                <div className="min-w-0 flex-1">
                  <h2 className="font-display text-xl font-bold tracking-tight text-gray-900">
                    {tr("administration.inviteTitle", "Agrandir l'équipe éditoriale")}
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-gray-500">
                    {tr(
                      "administration.inviteText",
                      "Invitez un vérificateur, un analyste ou un éditeur. Son rôle détermine ce qu'il peut voir et publier.",
                    )}
                  </p>
                </div>
                <span className="relative flex h-16 w-16 shrink-0 items-center justify-center rounded-lg bg-gray-900 text-2xl text-white shadow-lg" aria-hidden="true">
                  <i className="fa-solid fa-user-plus" />
                  <span className="absolute -right-2 -top-2 flex h-6 w-6 items-center justify-center rounded-full bg-brand-red text-[0.625rem] font-bold ring-4 ring-white">
                    +1
                  </span>
                </span>
              </div>
              <div className="relative mt-5 flex flex-wrap items-center gap-3">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-700">
                  <i className="fa-solid fa-hourglass-half" aria-hidden="true" />
                  {pendingUsers} {t("administration.status.pending").toLowerCase()}
                </span>
                <button
                  type="button"
                  onClick={addUser}
                  className="group inline-flex items-center gap-2 text-sm font-bold text-brand-red transition"
                >
                  {t("administration.addUser")}
                  <i className="fa-solid fa-arrow-right text-xs transition duration-300 group-hover:translate-x-1" aria-hidden="true" />
                </button>
              </div>
            </section>
          </div>

          {/* ============================ Indicateurs ============================ */}
          <section>
            <SectionHeading title={tr("administration.overview", "Vue d'ensemble")} />
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {indicators.map((item) => (
                <article
                  key={item.key}
                  className="group rounded-xl bg-white p-5 ring-1 ring-gray-200 transition duration-300 hover:-translate-y-1.5 hover:shadow-xl"
                >
                  <div className="flex items-center gap-3">
                    <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-lg transition duration-300 group-hover:scale-110 ${item.tone}`}>
                      <i className={item.icon} aria-hidden="true" />
                    </span>
                    <h3 className="font-display text-sm font-bold leading-tight text-gray-900">{item.title}</h3>
                  </div>
                  <p className="mt-4 text-sm font-semibold text-gray-700">{item.text}</p>
                  <div className={`mt-4 h-1.5 overflow-hidden rounded-full ${item.track}`}>
                    <div className={`h-full rounded-full ${item.bar} transition-all duration-700`} style={{ width: `${item.progress}%` }} />
                  </div>
                  <p className="mt-1.5 text-center text-[0.6875rem] font-semibold text-gray-500">{item.label}</p>
                </article>
              ))}
            </div>
          </section>

          {/* ============================ Modules + équipe ============================ */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
            {/* Modules de la console (navigation) */}
            <section>
              <SectionHeading title={tr("administration.modules", "Réglages de la console")} />
              <nav aria-label={t("administration.navigation")} className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {tabs.map((item) => {
                  const active = tab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setTab(item.id)}
                      aria-current={active ? "page" : undefined}
                      className={`group flex items-center gap-3 rounded-lg px-4 py-3.5 text-left text-sm font-semibold transition duration-300 hover:-translate-y-0.5 ${
                        active
                          ? "bg-gradient-to-r from-brand-red to-red-800 text-white shadow-lg shadow-brand-red/25"
                          : "bg-white text-gray-800 ring-1 ring-gray-200 hover:shadow-md"
                      }`}
                    >
                      <span
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition ${
                          active ? "bg-white/15 text-white" : "bg-gray-100 text-gray-600 group-hover:bg-brand-light group-hover:text-brand-red"
                        }`}
                      >
                        <i className={item.icon} aria-hidden="true" />
                      </span>
                      <span className="min-w-0 flex-1 truncate">{t(`administration.tabs.${item.labelKey}`)}</span>
                      {item.badge && (
                        <span className={`shrink-0 rounded-md px-2 py-0.5 text-[0.625rem] font-bold ${active ? "bg-white text-brand-red" : item.badgeTone}`}>
                          {item.badge}
                        </span>
                      )}
                    </button>
                  );
                })}
              </nav>
            </section>

            {/* Équipe par rôle (carte sombre) */}
            <section className="relative overflow-hidden rounded-xl bg-gradient-to-br from-gray-900 via-red-950 to-brand-red p-6 text-white shadow-lg sm:p-7">
              <span className="pointer-events-none absolute -right-16 -top-16 h-52 w-52 rounded-full border border-white/10" />
              <span className="pointer-events-none absolute -bottom-24 -left-10 h-56 w-56 rounded-full bg-white/5" />

              <h2 className="relative font-display text-xl font-bold tracking-tight">{tr("administration.teamByRole", "Équipe par rôle")}</h2>

              <div className="relative mt-5 grid grid-cols-1 items-center gap-6 sm:grid-cols-[auto_minmax(0,1fr)_auto]">
                {/* Statuts */}
                <dl className="grid grid-cols-3 gap-3 sm:grid-cols-1">
                  {[
                    { label: t("administration.status.active"), value: activeUsers },
                    { label: t("administration.status.pending"), value: pendingUsers },
                    { label: t("administration.status.disabled"), value: disabledUsers },
                  ].map((s) => (
                    <div key={s.label}>
                      <dt className="text-[0.6875rem] text-white/60">{s.label}</dt>
                      <dd className="font-display text-2xl font-extrabold">{s.value}</dd>
                    </div>
                  ))}
                </dl>

                {/* Anneau */}
                <div className="relative mx-auto w-full max-w-[11.25rem]">
                  <svg viewBox="0 0 120 120" className="w-full -rotate-90" role="img" aria-label={tr("administration.teamByRole", "Équipe par rôle")}>
                    <circle cx="60" cy="60" r="48" fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="10" />
                    {arcs.map((arc) => (
                      <circle
                        key={arc.role}
                        cx="60"
                        cy="60"
                        r="48"
                        fill="none"
                        pathLength={100}
                        stroke={arc.role === "seniorFactChecker" ? "#ffffff" : roleTone[arc.role].hex}
                        strokeWidth="10"
                        strokeLinecap="round"
                        strokeDasharray={`${arc.length} 100`}
                        strokeDashoffset={-arc.start}
                      />
                    ))}
                  </svg>
                  <div className="absolute inset-[22%] flex flex-col items-center justify-center rounded-full bg-white text-center text-gray-900 shadow-xl">
                    <p className="font-display text-3xl font-extrabold leading-none">{users.length}</p>
                    <p className="mt-1 text-[0.625rem] font-semibold text-gray-500">{t("administration.members")}</p>
                  </div>
                </div>

                {/* Légende */}
                <ul className="space-y-2.5">
                  {roleCounts.map((r) => (
                    <li key={r.role}>
                      <button
                        type="button"
                        onClick={() => {
                          setTab("users");
                          setRoleFilter(roleFilter === r.role ? "all" : r.role);
                        }}
                        className={`flex w-full items-center gap-2 rounded-lg px-1.5 py-0.5 text-left text-xs transition hover:bg-white/10 ${
                          roleFilter === r.role ? "bg-white/15" : ""
                        }`}
                      >
                        <span
                          className={`h-2.5 w-2.5 shrink-0 rounded-full ${r.role === "seniorFactChecker" ? "bg-white" : roleTone[r.role].dot}`}
                        />
                        <span className="flex-1 truncate text-white/85">{t(`administration.roles.${r.role}`)}</span>
                        <span className="font-bold">{r.count}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            </section>
          </div>

          {/* Notification */}
          {notice && (
            <div
              role={notice.tone === "error" ? "alert" : "status"}
              className="flex flex-wrap items-center justify-between gap-4 rounded-lg bg-white px-5 py-3.5 text-sm text-gray-800 shadow-sm ring-1 ring-gray-200"
            >
              <span className="flex min-w-0 flex-1 items-center gap-3">
                <span
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
                    notice.tone === "error" ? "bg-brand-light text-brand-red" : "bg-green-100 text-green-700"
                  }`}
                >
                  <i className={`fa-solid ${notice.tone === "error" ? "fa-exclamation" : "fa-check"} text-xs`} aria-hidden="true" />
                </span>
                <span className="min-w-0">
                  {notice.message}
                  {notice.link && <CopyLink link={notice.link} copyLabel={tr("administration.copyLink", "Copier le lien")} copiedLabel={tr("administration.copied", "Copié")} />}
                </span>
              </span>
              {notice.action && (
                <button
                  type="button"
                  onClick={() => {
                    notice.action?.run();
                    setNotice(null);
                  }}
                  className="ml-auto shrink-0 rounded-full px-3 py-1.5 text-xs font-bold text-brand-red transition hover:bg-brand-light"
                >
                  {notice.action.label}
                </button>
              )}
              <button
                type="button"
                onClick={() => setNotice(null)}
                aria-label={t("common.close")}
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-gray-400 transition hover:bg-gray-100 hover:text-gray-900"
              >
                <i className="fa-solid fa-xmark" aria-hidden="true" />
              </button>
            </div>
          )}

          {/* ============================ Contenu de l'onglet ============================ */}
          {tab === "users" ? (
            <section className={`${card} sm:p-7`}>
              <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
                <div>
                  <h2 className="font-display text-xl font-bold tracking-tight text-gray-900">{t("administration.directory")}</h2>
                  <p className="mt-1 text-sm text-gray-500">{t("administration.directoryDescription")}</p>
                </div>
                <button
                  type="button"
                  onClick={addUser}
                  className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-brand-red px-5 py-2.5 text-sm font-bold text-white shadow-md shadow-brand-red/25 transition duration-300 hover:-translate-y-0.5 hover:shadow-lg"
                >
                  <i className="fa-solid fa-plus" aria-hidden="true" />
                  {t("administration.addUser")}
                </button>
              </div>

              {/* Recherche et filtre */}
              <div className="mt-5 flex flex-col gap-3 md:flex-row">
                <div className="relative flex-1">
                  <i className="fa-solid fa-magnifying-glass pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-xs text-gray-400" aria-hidden="true" />
                  <input
                    type="text"
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder={t("administration.searchUsers")}
                    aria-label={t("administration.searchUsers")}
                    className="w-full rounded-full border border-transparent bg-gray-100 py-2.5 pl-10 pr-4 text-sm outline-none transition focus:bg-white focus:ring-2 focus:ring-brand-red/20"
                  />
                </div>
                <div className="flex flex-wrap gap-2" role="radiogroup" aria-label={t("administration.allRoles")}>
                  {(["all", ...roles] as (UserRole | "all")[]).map((role) => {
                    const active = roleFilter === role;
                    return (
                      <button
                        key={role}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        onClick={() => setRoleFilter(role)}
                        className={`rounded-full px-3.5 py-2 text-xs font-bold transition duration-300 ${
                          active ? "bg-gray-900 text-white" : "bg-gray-100 text-gray-600 hover:bg-brand-light hover:text-brand-red"
                        }`}
                      >
                        {role === "all" ? t("administration.allRoles") : t(`administration.roles.${role}`)}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Tableau */}
              <div className="-mx-2 mt-5 overflow-x-auto">
                <table className="w-full min-w-[48rem] border-separate border-spacing-y-1 text-left text-sm">
                  <thead>
                    <tr className="text-[0.625rem] uppercase tracking-wider text-gray-400">
                      <th className="px-3 pb-2 font-bold">{t("administration.user")}</th>
                      <th className="px-3 pb-2 font-bold">{t("administration.assignedRole")}</th>
                      <th className="px-3 pb-2 font-bold">{t("administration.statusLabel")}</th>
                      <th className="px-3 pb-2 font-bold">{t("administration.lastConnection")}</th>
                      <th className="px-3 pb-2 text-right font-bold">{t("administration.actions")}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredUsers.map((user) => (
                      <tr
                        key={user.id}
                        aria-busy={busy === user.id}
                        className={`group transition duration-700 ${highlight === user.id ? "bg-brand-light" : "hover:bg-gray-50"} ${busy === user.id ? "opacity-60" : ""}`}
                      >
                        <td className="rounded-l-lg px-3 py-3">
                          <div className="flex items-center gap-3">
                            {user.avatar ? (
                              <img src={user.avatar} alt="" className="h-10 w-10 shrink-0 rounded-full object-cover ring-4 ring-white" />
                            ) : (
                              <span
                                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-xs font-bold ring-4 ring-white ${roleTone[user.role].avatar}`}
                              >
                                {initialsOf(user.full_name)}
                              </span>
                            )}
                            <div className="min-w-0">
                              <p className="truncate font-bold text-gray-900">
                                {user.full_name}
                                {user.id === currentUser?.id && (
                                  <span className="ml-2 rounded-full bg-gray-100 px-2 py-0.5 text-[0.625rem] font-bold text-gray-500">
                                    {tr("administration.you", "Vous")}
                                  </span>
                                )}
                              </p>
                              <p className="truncate text-xs text-gray-500">
                                {user.email}
                                {user.job_title && <span className="text-gray-400"> · {user.job_title}</span>}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-3 py-3">
                          <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-gray-100 px-2.5 py-1 text-xs font-semibold text-gray-700">
                            <span className={`h-2 w-2 rounded-full ${roleTone[user.role].dot}`} />
                            {t(`administration.roles.${user.role}`)}
                          </span>
                        </td>
                        <td className="px-3 py-3">
                          <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-bold ${statusTone[user.status].chip}`}>
                            <span className={`h-1.5 w-1.5 rounded-full ${statusTone[user.status].dot}`} />
                            {t(`administration.status.${user.status}`)}
                          </span>
                        </td>
                        <td className="whitespace-nowrap px-3 py-3 text-xs text-gray-500">
                          {!user.has_password ? (
                            <button
                              type="button"
                              onClick={() => void resendInvitation(user)}
                              className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-bold text-brand-red ring-1 ring-brand-red/30 transition hover:bg-brand-light"
                            >
                              <i className="fa-solid fa-paper-plane text-[0.625rem]" aria-hidden="true" />
                              {tr("administration.resendInvitation", "Renvoyer l'invitation")}
                            </button>
                          ) : user.last_login_at ? (
                            relativeTime(user.last_login_at)
                          ) : (
                            t("administration.lastLogin.never")
                          )}
                        </td>
                        <td className="rounded-r-lg px-3 py-3">
                          <div className="flex items-center justify-end gap-1.5">
                            <Switch
                              checked={user.status === "active"}
                              onChange={() => (user.id === currentUser?.id || busy ? undefined : toggleUser(user))}
                              label={`${user.status === "active" ? t("administration.deactivate") : t("administration.activate")} ${user.full_name}`}
                            />
                            <button
                              type="button"
                              onClick={() => editUser(user)}
                              aria-label={`${t("administration.edit")} ${user.full_name}`}
                              className="ml-2 flex h-9 w-9 items-center justify-center rounded-full text-gray-400 transition hover:bg-gray-900 hover:text-white"
                            >
                              <i className="fa-solid fa-pen text-xs" aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              onClick={() => deleteUser(user)}
                              disabled={user.id === currentUser?.id}
                              aria-label={`${t("administration.delete")} ${user.full_name}`}
                              className="flex h-9 w-9 items-center justify-center rounded-full text-gray-400 transition hover:bg-brand-red hover:text-white disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-gray-400"
                            >
                              <i className="fa-regular fa-trash-can text-xs" aria-hidden="true" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {membersQuery.error ? (
                <div role="alert" className="rounded-lg bg-gray-50 p-10 text-center">
                  <i className="fa-solid fa-plug-circle-xmark text-3xl text-gray-300" aria-hidden="true" />
                  <p className="mt-3 font-semibold text-gray-700">{tr("common.loadError", "Impossible de charger les données.")}</p>
                  <button
                    type="button"
                    onClick={membersQuery.reload}
                    className="mt-4 rounded-full bg-gray-900 px-5 py-2 text-xs font-bold text-white transition hover:bg-gray-700"
                  >
                    {tr("common.retry", "Réessayer")}
                  </button>
                </div>
              ) : membersQuery.loading ? (
                <p role="status" className="rounded-lg bg-gray-50 p-10 text-center text-sm text-gray-500">
                  <i className="fa-solid fa-spinner fa-spin mr-2" aria-hidden="true" />
                  {tr("common.loading", "Chargement…")}
                </p>
              ) : (
                filteredUsers.length === 0 && (
                  <div className="rounded-lg bg-gray-50 p-10 text-center">
                    <i className="fa-solid fa-users text-3xl text-gray-300" aria-hidden="true" />
                    <p className="mt-3 font-semibold text-gray-700">{t("administration.noUserFound")}</p>
                    <p className="mt-1 text-sm text-gray-500">{t("administration.modifySearch")}</p>
                  </div>
                )
              )}
            </section>
          ) : (
            <section className={`${card} sm:p-7`}>
              <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
                <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-brand-red to-red-900 text-xl text-white shadow-md shadow-brand-red/25">
                  <i className={currentTab.icon} aria-hidden="true" />
                </span>
                <div className="min-w-0 flex-1">
                  <h2 className="font-display text-xl font-bold tracking-tight text-gray-900">{t(`administration.tabs.${currentTab.labelKey}`)}</h2>
                  <div className="mt-5">
                    {tab === "roles" && <RolesPanel />}
                    {tab === "keywords" && <KeywordsPanel query={keywordsQuery} onNotice={setNotice} />}
                    {tab === "ai" && <AiPanel query={settingsQuery} onNotice={setNotice} />}
                    {tab === "alerts" && <AlertsPanel query={settingsQuery} onNotice={setNotice} />}
                    {tab === "integrations" && <IntegrationsPanel />}
                  </div>
                </div>
              </div>
            </section>
          )}
        </div>
      </div>
    </AppShell>
  );
}

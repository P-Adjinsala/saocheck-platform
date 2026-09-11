import { useMemo, useState } from "react";
import AppShell from "../../components/layout/AppShell";
import { useLanguage } from "../../context/LanguageContext";

type UserStatus = "active" | "pending" | "disabled";

type UserRole =
  | "administrator"
  | "seniorFactChecker"
  | "mediaEditor"
  | "analyst";

interface User {
  name: string;
  email: string;
  role: UserRole;
  status: UserStatus;
  initials: string;
  color: string;
  lastLoginKey: string;
}

interface Tab {
  id:
    | "users"
    | "roles"
    | "keywords"
    | "ai"
    | "alerts"
    | "integrations";
  labelKey: string;
  icon: string;
  count?: number;
}

const initialUsers: User[] = [
  {
    name: "Mahamat A.",
    email: "mahamat@saocheck.ai",
    role: "administrator",
    status: "active",
    initials: "MA",
    color: "bg-brand-red",
    lastLoginKey: "tenMinutes",
  },
  {
    name: "Jules Dupont",
    email: "jules@saocheck.ai",
    role: "seniorFactChecker",
    status: "active",
    initials: "JD",
    color: "bg-blue-600",
    lastLoginKey: "twoHours",
  },
  {
    name: "Amina Hassan",
    email: "amina@saocheck.ai",
    role: "mediaEditor",
    status: "active",
    initials: "AH",
    color: "bg-emerald-500",
    lastLoginKey: "yesterday",
  },
  {
    name: "Nour Ibrahim",
    email: "nour@saocheck.ai",
    role: "analyst",
    status: "pending",
    initials: "NI",
    color: "bg-purple-500",
    lastLoginKey: "never",
  },
];

const tabs: Tab[] = [
  {
    id: "users",
    labelKey: "users",
    icon: "fa-solid fa-users",
    count: 4,
  },
  {
    id: "roles",
    labelKey: "roles",
    icon: "fa-solid fa-id-badge",
  },
  {
    id: "keywords",
    labelKey: "keywords",
    icon: "fa-solid fa-hashtag",
    count: 4,
  },
  {
    id: "ai",
    labelKey: "aiConfiguration",
    icon: "fa-solid fa-microchip",
  },
  {
    id: "alerts",
    labelKey: "alertSettings",
    icon: "fa-solid fa-triangle-exclamation",
  },
  {
    id: "integrations",
    labelKey: "apiIntegrations",
    icon: "fa-solid fa-plug",
  },
];

const roles: UserRole[] = [
  "administrator",
  "seniorFactChecker",
  "mediaEditor",
  "analyst",
];

export default function AdministrationPage() {
  const { t } = useLanguage();

  const [tab, setTab] = useState<Tab["id"]>("users");
  const [users, setUsers] = useState<User[]>(initialUsers);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<
    UserRole | "all"
  >("all");
  const [sync, setSync] = useState(false);
  const [notice, setNotice] = useState<string | null>(
    null,
  );

  const activeUsers = users.filter(
    (user) => user.status === "active",
  ).length;

  const filteredUsers = useMemo(() => {
    const normalizedSearch = search
      .trim()
      .toLowerCase();

    return users.filter((user) => {
      const matchesSearch =
        !normalizedSearch ||
        user.name
          .toLowerCase()
          .includes(normalizedSearch) ||
        user.email
          .toLowerCase()
          .includes(normalizedSearch);

      const matchesRole =
        roleFilter === "all" ||
        user.role === roleFilter;

      return matchesSearch && matchesRole;
    });
  }, [users, search, roleFilter]);

  function synchronize() {
    setSync(true);
    setNotice(null);

    window.setTimeout(() => {
      setSync(false);
      setNotice(
        t("administration.syncSuccess"),
      );
    }, 800);
  }

  function toggleUser(userEmail: string) {
    setUsers((currentUsers) =>
      currentUsers.map((user) => {
        if (user.email !== userEmail) {
          return user;
        }

        const nextStatus: UserStatus =
          user.status === "active"
            ? "disabled"
            : "active";

        setNotice(
          t("administration.userStatusChanged")
            .replace("{name}", user.name)
            .replace(
              "{status}",
              t(
                `administration.status.${nextStatus}`,
              ),
            ),
        );

        return {
          ...user,
          status: nextStatus,
        };
      }),
    );
  }

  function deleteUser(userEmail: string) {
    const user = users.find(
      (item) => item.email === userEmail,
    );

    if (!user) {
      return;
    }

    setUsers((currentUsers) =>
      currentUsers.filter(
        (item) => item.email !== userEmail,
      ),
    );

    setNotice(
      t("administration.userDeleted").replace(
        "{name}",
        user.name,
      ),
    );
  }

  function editUser(user: User) {
    setNotice(
      t("administration.editUserNotice").replace(
        "{name}",
        user.name,
      ),
    );
  }

  function addUser() {
    setNotice(
      t("administration.addUserNotice"),
    );
  }

  return (
    <AppShell>
      <div className="min-h-full bg-brand-bg p-4 md:p-6 lg:p-8">
        <div className="space-y-6">
          {/* En-tête de la console */}
          <section className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-5 mb-6">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-brand-red rounded-lg flex items-center justify-center text-white shrink-0">
                  <i
                    className="fa-solid fa-shield-halved text-xl"
                    aria-hidden="true"
                  />
                </div>

                <div>
                  <div className="flex flex-wrap items-center gap-3 mb-1">
                    <h1 className="text-2xl font-bold text-gray-900">
                      {t("administration.title")}
                    </h1>

                    <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-700 border border-green-200">
                      {t(
                        "administration.systemOnline",
                      )}
                    </span>
                  </div>

                  <p className="text-sm text-gray-500">
                    {t(
                      "administration.subtitle",
                    )}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={synchronize}
                disabled={sync}
                className="bg-gray-50 hover:bg-gray-100 disabled:opacity-60 text-gray-700 border border-gray-200 px-4 py-2 rounded-lg text-sm font-semibold flex items-center justify-center transition-colors shadow-sm"
              >
                <i
                  className={`fa-solid ${
                    sync
                      ? "fa-spinner fa-spin"
                      : "fa-rotate-right"
                  } mr-2`}
                  aria-hidden="true"
                />

                {sync
                  ? t(
                      "administration.synchronizing",
                    )
                  : t(
                      "administration.synchronize",
                    )}
              </button>
            </div>

            {/* Statistiques */}
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
              <div className="bg-gray-50 rounded-lg p-4 border border-gray-100">
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">
                  {t(
                    "administration.activeUsers",
                  )}
                </p>

                <p className="text-xl font-bold text-gray-900">
                  {activeUsers}{" "}
                  {t(
                    "administration.members",
                  )}
                </p>
              </div>

              <div className="bg-gray-50 rounded-lg p-4 border border-gray-100">
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">
                  {t(
                    "administration.activeKeywords",
                  )}
                </p>

                <p className="text-xl font-bold text-brand-red">
                  3{" "}
                  {t(
                    "administration.expressions",
                  )}
                </p>
              </div>

              <div className="bg-gray-50 rounded-lg p-4 border border-gray-100">
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">
                  {t(
                    "administration.aiModel",
                  )}
                </p>

                <p className="text-xl font-bold text-blue-600">
                  Gemini 3.6 Flash
                </p>
              </div>

              <div className="bg-gray-50 rounded-lg p-4 border border-gray-100">
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">
                  {t(
                    "administration.alertThreshold",
                  )}
                </p>

                <p className="text-xl font-bold text-emerald-600">
                  85%{" "}
                  {t(
                    "administration.criticality",
                  )}
                </p>
              </div>
            </div>
          </section>

          {/* Navigation secondaire */}
          <nav
            className="bg-white rounded-xl shadow-sm border border-gray-200 p-2 flex overflow-x-auto gap-2"
            aria-label={t(
              "administration.navigation",
            )}
          >
            {tabs.map((item) => {
              const isActive = tab === item.id;

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id)}
                  className={`flex items-center px-4 py-2 rounded-lg font-semibold text-sm whitespace-nowrap transition-all ${
                    isActive
                      ? "bg-brand-red text-white"
                      : "text-gray-600 hover:bg-gray-100"
                  }`}
                >
                  <i
                    className={`${item.icon} mr-2 ${
                      isActive
                        ? "text-white"
                        : "text-gray-400"
                    }`}
                    aria-hidden="true"
                  />

                  {t(
                    `administration.tabs.${item.labelKey}`,
                  )}

                  {item.count !== undefined && (
                    <span
                      className={`ml-2 px-2 py-0.5 rounded-full text-xs ${
                        isActive
                          ? "bg-white/20 text-white"
                          : "bg-gray-200 text-gray-600"
                      }`}
                    >
                      {item.count}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Notification */}
          {notice && (
            <div className="bg-green-50 border border-green-200 text-green-800 rounded-lg px-4 py-3 flex items-center justify-between gap-4 text-sm">
              <div className="flex items-center gap-2">
                <i
                  className="fa-solid fa-circle-check"
                  aria-hidden="true"
                />

                <span>{notice}</span>
              </div>

              <button
                type="button"
                onClick={() => setNotice(null)}
                aria-label={t("common.close")}
                className="text-green-700 hover:text-green-900"
              >
                <i
                  className="fa-solid fa-xmark"
                  aria-hidden="true"
                />
              </button>
            </div>
          )}

          {/* Gestion des utilisateurs */}
          {tab === "users" && (
            <section className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
              <div className="p-6 border-b border-gray-200">
                <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-5 mb-6">
                  <div>
                    <h2 className="text-lg font-bold text-gray-900">
                      {t(
                        "administration.directory",
                      )}
                    </h2>

                    <p className="text-sm text-gray-500 mt-1">
                      {t(
                        "administration.directoryDescription",
                      )}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={addUser}
                    className="bg-brand-red hover:bg-red-800 text-white px-4 py-2 rounded-lg text-sm font-semibold flex items-center justify-center transition-colors shadow-sm whitespace-nowrap"
                  >
                    <i
                      className="fa-solid fa-plus mr-2"
                      aria-hidden="true"
                    />

                    {t(
                      "administration.addUser",
                    )}
                  </button>
                </div>

                {/* Recherche et filtre */}
                <div className="flex flex-col md:flex-row gap-4">
                  <div className="relative flex-1">
                    <i
                      className="fa-solid fa-magnifying-glass absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                      aria-hidden="true"
                    />

                    <input
                      type="text"
                      value={search}
                      onChange={(event) =>
                        setSearch(event.target.value)
                      }
                      placeholder={t(
                        "administration.searchUsers",
                      )}
                      className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-red focus:bg-white transition-colors"
                    />
                  </div>

                  <select
                    value={roleFilter}
                    onChange={(event) =>
                      setRoleFilter(
                        event.target.value as
                          | UserRole
                          | "all",
                      )
                    }
                    className="bg-gray-50 border border-gray-200 text-gray-700 text-sm rounded-lg focus:ring-brand-red focus:border-brand-red block p-2 w-full md:w-56 font-medium"
                  >
                    <option value="all">
                      {t(
                        "administration.allRoles",
                      )}
                    </option>

                    {roles.map((role) => (
                      <option
                        key={role}
                        value={role}
                      >
                        {t(
                          `administration.roles.${role}`,
                        )}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Tableau */}
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left text-gray-600">
                  <thead className="bg-gray-50/50 border-b border-gray-200">
                    <tr>
                      <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                        {t(
                          "administration.user",
                        )}
                      </th>

                      <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                        {t(
                          "administration.email",
                        )}
                      </th>

                      <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                        {t(
                          "administration.assignedRole",
                        )}
                      </th>

                      <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                        {t(
                          "administration.statusLabel",
                        )}
                      </th>

                      <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                        {t(
                          "administration.lastConnection",
                        )}
                      </th>

                      <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider text-right">
                        {t(
                          "administration.actions",
                        )}
                      </th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-gray-200">
                    {filteredUsers.map((user) => (
                      <tr
                        key={user.email}
                        className="hover:bg-gray-50 transition-colors"
                      >
                        <td className="px-6 py-4">
                          <div className="flex items-center space-x-3">
                            <div
                              className={`w-8 h-8 rounded-full ${user.color} text-white flex items-center justify-center font-bold text-xs shrink-0`}
                            >
                              {user.initials}
                            </div>

                            <span className="font-bold text-gray-900">
                              {user.name}
                            </span>
                          </div>
                        </td>

                        <td className="px-6 py-4 text-gray-500">
                          {user.email}
                        </td>

                        <td className="px-6 py-4">
                          <span className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-medium bg-gray-100 text-gray-800">
                            {t(
                              `administration.roles.${user.role}`,
                            )}
                          </span>
                        </td>

                        <td className="px-6 py-4">
                          <span
                            className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold border ${
                              user.status ===
                              "active"
                                ? "bg-emerald-50 text-emerald-600 border-emerald-100"
                                : user.status ===
                                    "pending"
                                  ? "bg-amber-50 text-amber-700 border-amber-100"
                                  : "bg-gray-100 text-gray-500 border-gray-200"
                            }`}
                          >
                            <span
                              className={`w-1.5 h-1.5 rounded-full mr-1.5 ${
                                user.status ===
                                "active"
                                  ? "bg-emerald-500"
                                  : user.status ===
                                      "pending"
                                    ? "bg-amber-500"
                                    : "bg-gray-400"
                              }`}
                            />

                            {t(
                              `administration.status.${user.status}`,
                            )}
                          </span>
                        </td>

                        <td className="px-6 py-4 text-gray-500">
                          {t(
                            `administration.lastLogin.${user.lastLoginKey}`,
                          )}
                        </td>

                        <td className="px-6 py-4 text-right">
                          <div className="flex justify-end items-center space-x-3">
                            <button
                              type="button"
                              onClick={() =>
                                editUser(user)
                              }
                              aria-label={`${t(
                                "administration.edit",
                              )} ${user.name}`}
                              className="text-blue-600 hover:text-blue-800 transition-colors"
                            >
                              <i
                                className="fa-solid fa-pen"
                                aria-hidden="true"
                              />
                            </button>

                            <button
                              type="button"
                              onClick={() =>
                                deleteUser(
                                  user.email,
                                )
                              }
                              aria-label={`${t(
                                "administration.delete",
                              )} ${user.name}`}
                              className="text-brand-red hover:text-red-800 transition-colors"
                            >
                              <i
                                className="fa-regular fa-trash-can"
                                aria-hidden="true"
                              />
                            </button>

                            <button
                              type="button"
                              onClick={() =>
                                toggleUser(
                                  user.email,
                                )
                              }
                              className="text-xs font-semibold text-gray-600 hover:text-gray-900"
                            >
                              {user.status ===
                              "active"
                                ? t(
                                    "administration.deactivate",
                                  )
                                : t(
                                    "administration.activate",
                                  )}
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {filteredUsers.length === 0 && (
                <div className="p-10 text-center">
                  <i
                    className="fa-solid fa-users text-3xl text-gray-300"
                    aria-hidden="true"
                  />

                  <p className="font-semibold text-gray-700 mt-3">
                    {t(
                      "administration.noUserFound",
                    )}
                  </p>

                  <p className="text-sm text-gray-500 mt-1">
                    {t(
                      "administration.modifySearch",
                    )}
                  </p>
                </div>
              )}
            </section>
          )}

          {/* Sections secondaires */}
          {tab !== "users" && (
            <section className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <div className="flex items-start gap-4">
                <div className="w-11 h-11 rounded-lg bg-brand-lightred text-brand-red flex items-center justify-center shrink-0">
                  <i
                    className={
                      tabs.find(
                        (item) => item.id === tab,
                      )?.icon ??
                      "fa-solid fa-gear"
                    }
                    aria-hidden="true"
                  />
                </div>

                <div>
                  <h2 className="text-lg font-bold text-gray-900">
                    {t(
                      `administration.tabs.${
                        tabs.find(
                          (item) =>
                            item.id === tab,
                        )?.labelKey ??
                        "users"
                      }`,
                    )}
                  </h2>

                  <p className="text-sm text-gray-500 mt-2">
                    {t(
                      "administration.sectionDescription",
                    )}
                  </p>

                  <div className="mt-6 p-4 rounded-lg bg-gray-50 border border-gray-100">
                    <div className="flex items-center gap-2 text-sm font-semibold text-gray-700">
                      <i
                        className="fa-solid fa-circle-info text-blue-500"
                        aria-hidden="true"
                      />

                      {t(
                        "administration.configurationAvailable",
                      )}
                    </div>

                    <p className="text-sm text-gray-500 mt-2">
                      {t(
                        "administration.configurationDescription",
                      )}
                    </p>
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
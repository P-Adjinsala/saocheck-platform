import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import AppShell from "../../components/layout/AppShell";
import { useLanguage } from "../../context/LanguageContext";

type Channel =
  | "twitter"
  | "facebook"
  | "telegram"
  | "rss";

type Category =
  | "politicsSecurity"
  | "economyFinance"
  | "publicHealth"
  | "societyEducation";

type Region =
  | "national"
  | "ndjamena"
  | "ouaddai"
  | "logoneOccidental";

type Frequency =
  | "realtime"
  | "fifteenMinutes"
  | "hourly"
  | "daily";

interface SourceForm {
  channel: Channel;
  name: string;
  identifier: string;
  category: Category;
  region: Region;
  frequency: Frequency;
  token: string;
}

export default function LierSourcePage() {
  const navigate = useNavigate();
  const { t } = useLanguage();

  const [form, setForm] = useState<SourceForm>({
    channel: "twitter",
    name: "",
    identifier: "",
    category: "politicsSecurity",
    region: "national",
    frequency: "realtime",
    token: "",
  });

  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [testing, setTesting] = useState(false);

  function update<K extends keyof SourceForm>(
    key: K,
    value: SourceForm[K],
  ) {
    setForm((current) => ({
      ...current,
      [key]: value,
    }));

    setError("");
    setNotice("");
  }

  function handleTest() {
    if (!form.name.trim()) {
      setError(t("sourceLink.validationName"));
      return;
    }

    if (!form.identifier.trim()) {
      setError(t("sourceLink.validationIdentifier"));
      return;
    }

    setTesting(true);
    setError("");
    setNotice("");

    window.setTimeout(() => {
      setTesting(false);
      setNotice(t("sourceLink.testSuccess"));
    }, 700);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!form.name.trim()) {
      setError(t("sourceLink.validationName"));
      return;
    }

    if (!form.identifier.trim()) {
      setError(t("sourceLink.validationIdentifier"));
      return;
    }

    navigate("/sources/confirmation", {
      state: {
        ...form,
        name: form.name.trim(),
        identifier: form.identifier.trim(),
      },
    });
  }

  return (
    <AppShell>
      <div className="min-h-full bg-brand-bg relative">
        {/* Background source page */}
        <div className="min-h-full p-6 md:p-8 opacity-50 blur-[2px] pointer-events-none">
          <div className="max-w-7xl mx-auto">
            <div className="mb-8">
              <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-3">
                <i
                  className="fa-solid fa-database text-brand-red"
                  aria-hidden="true"
                />
                {t("sources.title")}
              </h1>

              <p className="text-sm text-gray-500 mt-1">
                {t("sources.subtitle")}
              </p>
            </div>

            <div className="grid grid-cols-12 gap-6">
              <div className="col-span-12 lg:col-span-6 h-64 bg-white border border-gray-200 rounded-xl" />
              <div className="col-span-12 lg:col-span-6 h-64 bg-white border border-gray-200 rounded-xl" />
            </div>
          </div>
        </div>

        {/* Modal overlay */}
        <div className="fixed inset-0 z-40 bg-gray-900/40 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl border border-gray-200 w-full max-w-2xl overflow-hidden flex flex-col max-h-[calc(100vh-2rem)]">
            {/* Modal header */}
            <div className="px-6 py-5 border-b border-gray-100 flex items-center justify-between bg-white">
              <div className="flex items-center gap-4 min-w-0">
                <div className="w-10 h-10 shrink-0 bg-brand-lightred rounded-full flex items-center justify-center text-brand-red">
                  <i
                    className="fa-solid fa-link text-lg"
                    aria-hidden="true"
                  />
                </div>

                <div className="min-w-0">
                  <h2 className="text-lg font-bold text-gray-900 leading-tight">
                    {t("sourceLink.title")}
                  </h2>

                  <p className="text-sm text-gray-500 mt-0.5">
                    {t("sourceLink.subtitle")}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => navigate("/sources")}
                aria-label={t("common.close")}
                className="text-gray-400 hover:text-gray-700 transition-colors w-8 h-8 shrink-0 flex items-center justify-center rounded-md hover:bg-gray-100"
              >
                <i
                  className="fa-solid fa-xmark text-lg"
                  aria-hidden="true"
                />
              </button>
            </div>

            {/* Form */}
            <form
              onSubmit={handleSubmit}
              className="flex flex-col min-h-0"
            >
              <div className="p-6 overflow-y-auto flex-1 space-y-5">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {/* Channel */}
                  <div className="md:col-span-2">
                    <label
                      htmlFor="source-channel"
                      className="block text-xs font-bold text-gray-500 tracking-wider uppercase mb-2"
                    >
                      {t("sourceLink.channelLabel")}
                    </label>

                    <div className="relative">
                      <select
                        id="source-channel"
                        value={form.channel}
                        onChange={(event) =>
                          update(
                            "channel",
                            event.target.value as Channel,
                          )
                        }
                        className="border border-gray-300 text-gray-700 text-sm rounded-md focus:ring-brand-red focus:border-brand-red block w-full py-2.5 px-3 pr-10 shadow-sm bg-white appearance-none"
                      >
                        <option value="twitter">
                          {t("sourceLink.channels.twitter")}
                        </option>
                        <option value="facebook">
                          {t("sourceLink.channels.facebook")}
                        </option>
                        <option value="telegram">
                          {t("sourceLink.channels.telegram")}
                        </option>
                        <option value="rss">
                          {t("sourceLink.channels.rss")}
                        </option>
                      </select>

                      <i
                        className="fa-solid fa-chevron-down absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 text-xs pointer-events-none"
                        aria-hidden="true"
                      />
                    </div>
                  </div>

                  {/* Source name */}
                  <div className="md:col-span-2">
                    <label
                      htmlFor="source-name"
                      className="block text-xs font-bold text-gray-500 tracking-wider uppercase mb-2"
                    >
                      {t("sourceLink.nameLabel")}
                    </label>

                    <input
                      id="source-name"
                      type="text"
                      value={form.name}
                      onChange={(event) =>
                        update("name", event.target.value)
                      }
                      placeholder={t(
                        "sourceLink.namePlaceholder",
                      )}
                      className="border border-gray-300 text-gray-700 text-sm rounded-md focus:ring-brand-red focus:border-brand-red block w-full py-2.5 px-3 shadow-sm bg-white placeholder-gray-400"
                    />
                  </div>

                  {/* URL / identifier */}
                  <div className="md:col-span-2">
                    <label
                      htmlFor="source-identifier"
                      className="block text-xs font-bold text-gray-500 tracking-wider uppercase mb-2"
                    >
                      {t("sourceLink.identifierLabel")}
                    </label>

                    <input
                      id="source-identifier"
                      type="text"
                      value={form.identifier}
                      onChange={(event) =>
                        update(
                          "identifier",
                          event.target.value,
                        )
                      }
                      placeholder={t(
                        "sourceLink.identifierPlaceholder",
                      )}
                      className="border border-gray-300 text-gray-700 text-sm rounded-md focus:ring-brand-red focus:border-brand-red block w-full py-2.5 px-3 shadow-sm bg-white placeholder-gray-400"
                    />
                  </div>

                  {/* Category */}
                  <div>
                    <label
                      htmlFor="source-category"
                      className="block text-xs font-bold text-gray-500 tracking-wider uppercase mb-2"
                    >
                      {t("sourceLink.categoryLabel")}
                    </label>

                    <div className="relative">
                      <select
                        id="source-category"
                        value={form.category}
                        onChange={(event) =>
                          update(
                            "category",
                            event.target.value as Category,
                          )
                        }
                        className="border border-gray-300 text-gray-700 text-sm rounded-md focus:ring-brand-red focus:border-brand-red block w-full py-2.5 px-3 pr-10 shadow-sm bg-white appearance-none"
                      >
                        <option value="politicsSecurity">
                          {t(
                            "sourceLink.categories.politicsSecurity",
                          )}
                        </option>
                        <option value="economyFinance">
                          {t(
                            "sourceLink.categories.economyFinance",
                          )}
                        </option>
                        <option value="publicHealth">
                          {t(
                            "sourceLink.categories.publicHealth",
                          )}
                        </option>
                        <option value="societyEducation">
                          {t(
                            "sourceLink.categories.societyEducation",
                          )}
                        </option>
                      </select>

                      <i
                        className="fa-solid fa-chevron-down absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 text-xs pointer-events-none"
                        aria-hidden="true"
                      />
                    </div>
                  </div>

                  {/* Region */}
                  <div>
                    <label
                      htmlFor="source-region"
                      className="block text-xs font-bold text-gray-500 tracking-wider uppercase mb-2"
                    >
                      {t("sourceLink.regionLabel")}
                    </label>

                    <div className="relative">
                      <select
                        id="source-region"
                        value={form.region}
                        onChange={(event) =>
                          update(
                            "region",
                            event.target.value as Region,
                          )
                        }
                        className="border border-gray-300 text-gray-700 text-sm rounded-md focus:ring-brand-red focus:border-brand-red block w-full py-2.5 px-3 pr-10 shadow-sm bg-white appearance-none"
                      >
                        <option value="national">
                          {t(
                            "sourceLink.regions.national",
                          )}
                        </option>
                        <option value="ndjamena">
                          N'Djamena
                        </option>
                        <option value="ouaddai">
                          Ouaddaï
                        </option>
                        <option value="logoneOccidental">
                          Logone Occidental
                        </option>
                      </select>

                      <i
                        className="fa-solid fa-chevron-down absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 text-xs pointer-events-none"
                        aria-hidden="true"
                      />
                    </div>
                  </div>

                  {/* Frequency */}
                  <div className="md:col-span-2">
                    <label
                      htmlFor="source-frequency"
                      className="block text-xs font-bold text-gray-500 tracking-wider uppercase mb-2"
                    >
                      {t("sourceLink.frequencyLabel")}
                    </label>

                    <div className="relative">
                      <select
                        id="source-frequency"
                        value={form.frequency}
                        onChange={(event) =>
                          update(
                            "frequency",
                            event.target.value as Frequency,
                          )
                        }
                        className="border border-gray-300 text-gray-700 text-sm rounded-md focus:ring-brand-red focus:border-brand-red block w-full py-2.5 px-3 pr-10 shadow-sm bg-white appearance-none"
                      >
                        <option value="realtime">
                          {t(
                            "sourceLink.frequencies.realtime",
                          )}
                        </option>
                        <option value="fifteenMinutes">
                          {t(
                            "sourceLink.frequencies.fifteenMinutes",
                          )}
                        </option>
                        <option value="hourly">
                          {t(
                            "sourceLink.frequencies.hourly",
                          )}
                        </option>
                        <option value="daily">
                          {t(
                            "sourceLink.frequencies.daily",
                          )}
                        </option>
                      </select>

                      <i
                        className="fa-solid fa-chevron-down absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 text-xs pointer-events-none"
                        aria-hidden="true"
                      />
                    </div>
                  </div>

                  {/* API token */}
                  <div className="md:col-span-2">
                    <label
                      htmlFor="source-token"
                      className="block text-xs font-bold text-gray-500 tracking-wider uppercase mb-2"
                    >
                      {t("sourceLink.tokenLabel")}
                    </label>

                    <input
                      id="source-token"
                      type="password"
                      value={form.token}
                      onChange={(event) =>
                        update("token", event.target.value)
                      }
                      placeholder={t(
                        "sourceLink.tokenPlaceholder",
                      )}
                      className="border border-gray-300 text-gray-700 text-sm rounded-md focus:ring-brand-red focus:border-brand-red block w-full py-2.5 px-3 shadow-sm bg-white placeholder-gray-400 font-mono"
                    />
                  </div>
                </div>

                {/* Feedback */}
                {error && (
                  <div
                    role="alert"
                    className="bg-red-50 border border-red-100 text-red-700 rounded-md p-3 text-sm flex items-start gap-2"
                  >
                    <i
                      className="fa-solid fa-circle-exclamation mt-0.5"
                      aria-hidden="true"
                    />
                    <span>{error}</span>
                  </div>
                )}

                {notice && (
                  <div
                    role="status"
                    className="bg-green-50 border border-green-100 text-green-700 rounded-md p-3 text-sm flex items-start gap-2"
                  >
                    <i
                      className="fa-solid fa-circle-check mt-0.5"
                      aria-hidden="true"
                    />
                    <span>{notice}</span>
                  </div>
                )}
              </div>

              {/* Footer */}
              <div className="px-6 py-4 border-t border-gray-100 bg-gray-50 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <button
                  type="button"
                  onClick={handleTest}
                  disabled={testing}
                  className="w-full sm:w-auto flex items-center justify-center gap-2 px-4 py-2 border border-gray-300 text-gray-700 rounded-md text-sm font-medium hover:bg-white disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-sm bg-white"
                >
                  <i
                    className={
                      testing
                        ? "fa-solid fa-spinner fa-spin"
                        : "fa-solid fa-rotate"
                    }
                    aria-hidden="true"
                  />
                  {testing
                    ? t("sourceLink.testing")
                    : t("sourceLink.test")}
                </button>

                <div className="flex items-center justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => navigate("/sources")}
                    className="px-4 py-2 text-gray-600 hover:text-gray-900 font-medium text-sm transition-colors"
                  >
                    {t("common.cancel")}
                  </button>

                  <button
                    type="submit"
                    className="px-5 py-2 bg-brand-red text-white rounded-md text-sm font-medium hover:bg-red-800 transition-colors shadow-sm flex items-center gap-2"
                  >
                    <i
                      className="fa-solid fa-link"
                      aria-hidden="true"
                    />
                    {t("sourceLink.submit")}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
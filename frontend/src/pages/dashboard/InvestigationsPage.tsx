import { useState, type FormEvent } from "react";
import AppShell from "../../components/layout/AppShell";
import { useLanguage } from "../../context/LanguageContext";

const modes = [
  {
    id: "text",
    labelKey: "textAnalysis",
    shortLabelKey: "textShort",
    icon: "fa-solid fa-link",
    descriptionKey: "textDescription",
    color: "text-brand-red",
  },
  {
    id: "audio",
    labelKey: "deepfake",
    shortLabelKey: "audioShort",
    icon: "fa-solid fa-microphone",
    descriptionKey: "audioDescription",
    color: "text-brand-red",
  },
  {
    id: "ocr",
    labelKey: "ocr",
    shortLabelKey: "ocrShort",
    icon: "fa-regular fa-file-lines",
    descriptionKey: "ocrDescription",
    color: "text-emerald-600",
  },
  {
    id: "network",
    labelKey: "digitalTree",
    shortLabelKey: "networkShort",
    icon: "fa-solid fa-diagram-project",
    descriptionKey: "networkDescription",
    color: "text-orange-500",
  },
];

const examples = [
  {
    id: 1,
    categoryKey: "securityBorders",
    sourceKey: "whatsapp",
    textKey: "kousseriRumor",
  },
  {
    id: 2,
    categoryKey: "socialEducation",
    sourceKey: "facebook",
    textKey: "generalStrike",
  },
  {
    id: 3,
    categoryKey: "economyFuel",
    sourceKey: "onlinePress",
    textKey: "dieselPrice",
  },
  {
    id: 4,
    categoryKey: "resourcesMining",
    sourceKey: "tiktokX",
    textKey: "goldDeposit",
  },
];

const initialContent =
  "Rumeur de fermeture totale du pont de Kousseri à la frontière entre N'Djamena et le Cameroun.";

export default function InvestigationsPage() {
  const { t } = useLanguage();

  const [mode, setMode] = useState(modes[0].id);
  const [content, setContent] = useState(initialContent);
  const [source, setSource] = useState("social");
  const [depth, setDepth] = useState("standard");
  const [geography, setGeography] = useState("chad");
  const [result, setResult] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const activeMode =
    modes.find((item) => item.id === mode) ?? modes[0];

  function analyze(event: FormEvent) {
    event.preventDefault();

    if (!content.trim()) {
      return;
    }

    setLoading(true);
    setResult(null);

    window.setTimeout(() => {
      setLoading(false);

      setResult(
        `${t("investigations.analysisCompletedIn")} « ${t(
          `investigations.${activeMode.labelKey}`,
        )} ». ${t("investigations.humanVerificationRecommended")}`,
      );
    }, 700);
  }

  function selectExample(text: string) {
    setContent(text);
    setResult(null);
  }

  function clearContent() {
    setContent("");
    setResult(null);
  }

  function selectMode(nextMode: string) {
    setMode(nextMode);
    setResult(null);
  }

  return (
    <AppShell>
      <div className="min-h-full bg-brand-bg p-4 md:p-6 lg:p-8">
        <div className="max-w-6xl mx-auto space-y-6">
          {/* En-tête de l'atelier */}
          <section className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex flex-col xl:flex-row xl:items-start xl:justify-between gap-5">
              <div className="flex items-center gap-4 min-w-0">
                <div className="w-14 h-14 rounded-xl bg-brand-red flex items-center justify-center shrink-0">
                  <i
                    className="fa-solid fa-lightbulb text-white text-2xl"
                    aria-hidden="true"
                  />
                </div>

                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-3 mb-1">
                    <h1 className="text-xl font-bold text-gray-900">
                      {t("investigations.title")}
                    </h1>

                    <span className="px-2.5 py-0.5 rounded-full bg-green-100 text-green-700 text-xs font-semibold tracking-wide">
                      Gemini 3.6 Flash
                    </span>
                  </div>

                  <p className="text-sm text-gray-500">
                    {t("investigations.subtitle")}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 shrink-0">
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-full border border-gray-200 bg-white shadow-sm text-xs font-medium text-gray-700">
                  <span className="w-2 h-2 rounded-full bg-emerald-500" />
                  {t("investigations.operational")} (1.1s)
                </div>

                <button
                  type="button"
                  onClick={() => setResult(null)}
                  aria-label={t("investigations.refresh")}
                  className="w-9 h-9 rounded-full border border-gray-200 flex items-center justify-center text-gray-500 hover:bg-gray-50 shadow-sm transition-colors"
                >
                  <i
                    className="fa-solid fa-rotate-right"
                    aria-hidden="true"
                  />
                </button>
              </div>
            </div>

            {/* Fonctionnalités */}
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mt-6">
              {modes.map((item) => {
                const isActive = mode === item.id;

                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => selectMode(item.id)}
                    title={t(
                      `investigations.${item.descriptionKey}`,
                    )}
                    className={`flex items-center gap-3 p-4 rounded-xl border transition-colors text-left ${
                      isActive
                        ? "border-brand-red bg-brand-lightred"
                        : "border-gray-200 hover:bg-gray-50"
                    }`}
                  >
                    <i
                      className={`${item.icon} ${
                        isActive ? "text-brand-red" : item.color
                      } text-lg shrink-0`}
                      aria-hidden="true"
                    />

                    <span
                      className={`text-sm font-semibold ${
                        isActive
                          ? "text-brand-red"
                          : "text-gray-700"
                      }`}
                    >
                      {t(`investigations.${item.labelKey}`)}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Formulaire principal */}
          <form
            onSubmit={analyze}
            className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 md:p-8"
          >
            {/* Onglets de mode d'entrée */}
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between border-b border-gray-200 pb-4 mb-6 gap-4">
              <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
                {modes.slice(0, 3).map((item) => {
                  const isActive = mode === item.id;

                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => selectMode(item.id)}
                      className={`flex items-center gap-2 pb-2 text-sm transition-colors ${
                        isActive
                          ? "text-brand-red font-semibold border-b-2 border-brand-red"
                          : "text-gray-500 font-medium hover:text-gray-700"
                      }`}
                    >
                      <i
                        className={item.icon}
                        aria-hidden="true"
                      />

                      {t(
                        `investigations.${item.shortLabelKey}`,
                      )}
                    </button>
                  );
                })}
              </div>

              <div className="text-[11px] font-bold text-gray-500 uppercase tracking-wider">
                {t("investigations.activeMode")}:{" "}
                <span className="text-gray-900">
                  {mode === "text"
                    ? "TEXT"
                    : mode === "audio"
                      ? "AUDIO"
                      : mode === "ocr"
                        ? "OCR"
                        : "NETWORK"}
                </span>
              </div>
            </div>

            {/* Zone de saisie */}
            <div className="mb-8">
              <div className="flex items-center justify-between mb-2 gap-4">
                <label
                  htmlFor="investigation-content"
                  className="text-[11px] font-bold text-gray-800 uppercase tracking-wider"
                >
                  {t("investigations.contentLabel")}
                </label>

                <span className="text-xs text-gray-400 font-medium shrink-0">
                  {content.length} / 2000{" "}
                  {t("investigations.characters")}
                </span>
              </div>

              <div className="relative">
                <textarea
                  id="investigation-content"
                  value={content}
                  onChange={(event) => {
                    if (event.target.value.length <= 2000) {
                      setContent(event.target.value);
                    }

                    setResult(null);
                  }}
                  maxLength={2000}
                  rows={6}
                  placeholder={t(
                    "investigations.contentPlaceholder",
                  )}
                  className="w-full h-32 bg-brand-bg border border-gray-200 rounded-xl p-4 pr-20 text-gray-700 text-sm focus:ring-1 focus:ring-brand-red focus:border-brand-red resize-none outline-none"
                />

                <button
                  type="button"
                  onClick={clearContent}
                  className="absolute top-4 right-4 px-3 py-1 bg-white border border-gray-200 rounded-md text-xs font-medium text-gray-600 hover:bg-gray-50 shadow-sm transition-colors"
                >
                  {t("investigations.clear")}
                </button>
              </div>
            </div>

            {/* Exemples */}
            <div className="mb-8 border-t border-gray-100 pt-6">
              <label className="text-[11px] font-bold text-gray-800 uppercase tracking-wider mb-4 block">
                {t("investigations.frequentRumors")}
              </label>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {examples.map((example) => (
                  <button
                    key={example.id}
                    type="button"
                    onClick={() =>
                      selectExample(
                        t(
                          `investigations.examples.${example.textKey}`,
                        ),
                      )
                    }
                    className="border border-gray-200 rounded-xl p-4 hover:border-brand-red hover:bg-brand-lightred cursor-pointer transition-all text-left"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-3">
                      <span className="w-fit px-2 py-0.5 rounded border border-red-100 bg-brand-lightred text-[10px] font-semibold text-brand-red uppercase tracking-wider">
                        {t(
                          `investigations.categories.${example.categoryKey}`,
                        )}
                      </span>

                      <span className="text-[11px] text-gray-500 font-medium">
                        {t(
                          `investigations.exampleSources.${example.sourceKey}`,
                        )}
                      </span>
                    </div>

                    <p className="text-sm text-gray-700 leading-5">
                      "
                      {t(
                        `investigations.examples.${example.textKey}`,
                      )}
                      "
                    </p>
                  </button>
                ))}
              </div>
            </div>

            {/* Configuration et lancement */}
            <div className="flex flex-col xl:flex-row xl:items-end xl:justify-between gap-6 border-t border-gray-100 pt-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 w-full xl:w-3/4">
                <div>
                  <label
                    htmlFor="investigation-source"
                    className="text-[11px] font-bold text-gray-600 uppercase tracking-wider mb-2 block"
                  >
                    {t("investigations.sourceOrigin")}
                  </label>

                  <select
                    id="investigation-source"
                    value={source}
                    onChange={(event) =>
                      setSource(event.target.value)
                    }
                    className="w-full border-gray-300 rounded-md text-sm text-gray-700 py-2.5 focus:ring-1 focus:ring-brand-red focus:border-brand-red shadow-sm"
                  >
                    <option value="social">
                      {t(
                        "investigations.sources.social",
                      )}
                    </option>
                    <option value="whatsapp">
                      {t(
                        "investigations.sources.whatsapp",
                      )}
                    </option>
                    <option value="localPress">
                      {t(
                        "investigations.sources.localPress",
                      )}
                    </option>
                    <option value="onlinePress">
                      {t(
                        "investigations.sources.onlinePress",
                      )}
                    </option>
                    <option value="tiktokX">
                      {t(
                        "investigations.sources.tiktokX",
                      )}
                    </option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="investigation-depth"
                    className="text-[11px] font-bold text-gray-600 uppercase tracking-wider mb-2 block"
                  >
                    {t("investigations.verificationDepth")}
                  </label>

                  <select
                    id="investigation-depth"
                    value={depth}
                    onChange={(event) =>
                      setDepth(event.target.value)
                    }
                    className="w-full border-gray-300 rounded-md text-sm text-gray-700 py-2.5 focus:ring-1 focus:ring-brand-red focus:border-brand-red shadow-sm"
                  >
                    <option value="standard">
                      {t(
                        "investigations.depth.standard",
                      )}
                    </option>
                    <option value="deep">
                      {t(
                        "investigations.depth.deep",
                      )}
                    </option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="investigation-geography"
                    className="text-[11px] font-bold text-gray-600 uppercase tracking-wider mb-2 block"
                  >
                    {t("investigations.geographicScope")}
                  </label>

                  <select
                    id="investigation-geography"
                    value={geography}
                    onChange={(event) =>
                      setGeography(event.target.value)
                    }
                    className="w-full border-gray-300 rounded-md text-sm text-gray-700 py-2.5 focus:ring-1 focus:ring-brand-red focus:border-brand-red shadow-sm"
                  >
                    <option value="chad">
                      {t(
                        "investigations.geography.chad",
                      )}
                    </option>
                    <option value="cameroon">
                      {t(
                        "investigations.geography.cameroon",
                      )}
                    </option>
                    <option value="international">
                      {t(
                        "investigations.geography.international",
                      )}
                    </option>
                  </select>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading || !content.trim()}
                className="bg-brand-red hover:bg-red-800 disabled:opacity-50 disabled:cursor-not-allowed text-white font-medium py-2.5 px-6 rounded-md flex items-center justify-center gap-2 transition-colors shadow-sm shrink-0 text-sm"
              >
                <i
                  className={`fa-solid ${
                    loading
                      ? "fa-spinner fa-spin"
                      : "fa-magnifying-glass"
                  }`}
                  aria-hidden="true"
                />

                {loading
                  ? t("investigations.analyzing")
                  : t("investigations.launchAnalysis")}
              </button>
            </div>

            {/* Résultat */}
            {result && (
              <div className="mt-6 p-4 rounded-lg bg-green-50 border border-green-200 text-green-800 text-sm flex items-start gap-3">
                <i
                  className="fa-solid fa-circle-check mt-0.5"
                  aria-hidden="true"
                />

                <div>
                  <p className="font-semibold">
                    {t("investigations.analysisCompleted")}
                  </p>

                  <p className="mt-1">{result}</p>
                </div>
              </div>
            )}
          </form>
        </div>
      </div>
    </AppShell>
  );
}
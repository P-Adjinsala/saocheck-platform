import { useEffect, useRef, useState, type ChangeEvent, type DragEvent, type FormEvent, type ReactNode } from "react";
import { useSearchParams } from "react-router-dom";
import AnalysisPanel, { SimilarList, useAiText } from "../../components/ai/AnalysisPanel";
import AppShell from "../../components/layout/AppShell";
import { useLanguage } from "../../context/LanguageContext";
import { VERDICTS_BY_KEY } from "../../constants/editorial";
import { aiApi, encoderKind, SIMILAR_MIN_LENGTH, useAIStatus, useSimilar } from "../../services/ai";
import { api, isApiError } from "../../services/api";
import { investigationsApi, useInvestigations, type Claim, type Investigation } from "../../services/team";
import { useDebouncedValue } from "../../utils/useDebouncedValue";
import { useRelativeTime } from "./useRelativeTime";

/* ================================================================== */
/* Configuration                                                       */
/* ================================================================== */

type ModeId = "text" | "audio" | "ocr" | "network";

const modes: { id: ModeId; labelKey: string; shortLabelKey: string; icon: string; descriptionKey: string; tile: string }[] = [
  { id: "text", labelKey: "textAnalysis", shortLabelKey: "textShort", icon: "fa-solid fa-link", descriptionKey: "textDescription", tile: "from-brand-red to-red-800" },
  { id: "audio", labelKey: "deepfake", shortLabelKey: "audioShort", icon: "fa-solid fa-microphone", descriptionKey: "audioDescription", tile: "from-red-900 to-red-950" },
  { id: "ocr", labelKey: "ocr", shortLabelKey: "ocrShort", icon: "fa-regular fa-file-lines", descriptionKey: "ocrDescription", tile: "from-rose-400 to-brand-red" },
  { id: "network", labelKey: "digitalTree", shortLabelKey: "networkShort", icon: "fa-solid fa-diagram-project", descriptionKey: "networkDescription", tile: "from-gray-700 to-gray-900" },
];

const examples = [
  { id: 1, categoryKey: "securityBorders", sourceKey: "whatsapp", textKey: "kousseriRumor" },
  { id: 2, categoryKey: "socialEducation", sourceKey: "facebook", textKey: "generalStrike" },
  { id: 3, categoryKey: "economyFuel", sourceKey: "onlinePress", textKey: "dieselPrice" },
  { id: 4, categoryKey: "resourcesMining", sourceKey: "tiktokX", textKey: "goldDeposit" },
];

const sourceOptions = ["social", "whatsapp", "localPress", "onlinePress", "tiktokX"];
const geographyOptions = ["chad", "cameroon", "international"];

const networkPlatforms = [
  { id: "facebook", label: "Facebook", icon: "fa-brands fa-facebook-f" },
  { id: "x", label: "X / Twitter", icon: "fa-brands fa-x-twitter" },
  { id: "tiktok", label: "TikTok", icon: "fa-brands fa-tiktok" },
  { id: "telegram", label: "Telegram", icon: "fa-brands fa-telegram" },
  { id: "web", label: "Site web", icon: "fa-solid fa-globe" },
];

const MAX_TEXT = 2000;
const MAX_RECORDING_SECONDS = 300;
const MAX_AUDIO_BYTES = 25 * 1024 * 1024;
const MAX_DOCUMENT_BYTES = 10 * 1024 * 1024;
const DOCUMENT_TYPES = ["image/png", "image/jpeg", "image/webp", "application/pdf"];
const WAVE_BARS = 32;


interface MediaFile {
  /** Contenu envoyé à l'API. */
  blob: Blob;
  name: string;
  size: number;
  type: string;
  url: string;
  origin: "recorded" | "uploaded" | "camera";
  duration?: number;
}

interface NetworkSeed {
  id: number;
  platform: string;
  value: string;
}

const formatDuration = (seconds: number) =>
  `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;

const formatSize = (bytes: number) =>
  bytes >= 1024 * 1024 ? `${(bytes / (1024 * 1024)).toFixed(1)} Mo` : `${Math.max(1, Math.round(bytes / 1024))} Ko`;

const URL_PATTERN = /^https?:\/\/\S+$/i;

/* ================================================================== */
/* Éléments réutilisables                                              */
/* ================================================================== */

const card = "rounded-xl bg-white p-6 ring-1 ring-gray-200 transition-shadow duration-300 hover:shadow-lg";
const fieldLabel = "mb-2 block text-[0.6875rem] font-bold uppercase tracking-wider text-gray-500";

function SectionTitle({ title, action }: { title: string; action?: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <h2 className="font-display text-lg font-bold tracking-tight text-gray-900">{title}</h2>
      {action}
    </div>
  );
}

/** Zone de dépôt : glisser-déposer ou clic pour parcourir. */
function Dropzone({
  accept,
  icon,
  title,
  hint,
  browseLabel,
  onFile,
  children,
}: {
  accept: string;
  icon: string;
  title: string;
  hint: string;
  browseLabel: string;
  onFile: (file: File) => void;
  children?: ReactNode;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

  function handleDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setDragging(false);
    const file = event.dataTransfer.files?.[0];
    if (file) onFile(file);
  }

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (file) onFile(file);
    event.target.value = "";
  }

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={handleDrop}
      className={`flex h-full flex-col items-center justify-center rounded-lg border-2 border-dashed p-6 text-center transition duration-300 ${
        dragging ? "border-brand-red bg-brand-light" : "border-gray-300 bg-gray-50 hover:border-brand-red/50 hover:bg-white"
      }`}
    >
      <span
        className={`flex h-14 w-14 items-center justify-center rounded-lg text-xl shadow-sm transition duration-300 ${
          dragging ? "scale-110 bg-brand-red text-white" : "bg-white text-brand-red"
        }`}
      >
        <i className={icon} aria-hidden="true" />
      </span>
      <p className="mt-3 text-sm font-bold text-gray-900">{title}</p>
      <p className="mt-1 text-xs text-gray-500">{hint}</p>
      <div className="mt-4 flex flex-wrap justify-center gap-2">
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-xs font-bold text-gray-800 ring-1 ring-gray-300 transition duration-300 hover:-translate-y-0.5 hover:ring-brand-red hover:text-brand-red"
        >
          <i className="fa-solid fa-folder-open" aria-hidden="true" />
          {browseLabel}
        </button>
        {children}
      </div>
      <input ref={inputRef} type="file" accept={accept} onChange={handleChange} className="hidden" />
    </div>
  );
}

/* ================================================================== */
/* Page                                                                */
/* ================================================================== */

export default function InvestigationsPage() {
  const { t } = useLanguage();

  // Traduction avec repli : les nouvelles clés s'affichent en français
  // tant qu'elles ne sont pas ajoutées aux fichiers de langue.
  const tr = (key: string, fallback: string) => {
    const value = t(key);
    return !value || value === key ? fallback : value;
  };

  // Badge du bandeau : le moteur réellement utilisé par le serveur (comparaison lexicale ou CamemBERT).
  const lexicalEngine = encoderKind(useAIStatus().data) === "lexical";

  /* ---------- État général ---------- */
  const [mode, setMode] = useState<ModeId>("text");
  const [source, setSource] = useState("social");
  const [depth, setDepth] = useState("standard");
  const [geography, setGeography] = useState("chad");
  const [result, setResult] = useState<{ tone: "success" | "error"; title: string; text: string } | null>(null);
  const [loading, setLoading] = useState(false);
  const [mediaError, setMediaError] = useState("");

  /* ---------- Texte ---------- */
  const [content, setContent] = useState("");

  /* ---------- Signal de la veille à analyser (?claim=…) ---------- */
  const [params, setParams] = useSearchParams();
  const claimId = params.get("claim");
  const highlightedId = params.get("id");
  const [claim, setClaim] = useState<Claim | null>(null);
  const history = useInvestigations({ limit: 6 });
  const recentAnalyses: Investigation[] = history.data?.items ?? [];
  const relativeTime = useRelativeTime();

  useEffect(() => {
    if (!claimId) return;
    const controller = new AbortController();
    api
      .get<Claim>(`/claims/${encodeURIComponent(claimId)}`, { signal: controller.signal })
      .then((loaded) => {
        setClaim(loaded);
        setMode("text");
        setContent(loaded.source_url ? `${loaded.claim_text}\n${loaded.source_url}` : loaded.claim_text);
      })
      .catch(() => setClaim(null));
    return () => controller.abort();
  }, [claimId]);

  /* ---------- Analyse automatique ---------- */
  const aiText = useAiText();
  // Investigation affichée avec son analyse : celle qui vient d'être lancée, ou celle choisie dans l'historique.
  const [analysed, setAnalysed] = useState<Investigation | null>(null);
  const [reanalyzing, setReanalyzing] = useState(false);
  const [analysisError, setAnalysisError] = useState("");

  useEffect(() => {
    if (!highlightedId) return;
    const controller = new AbortController();
    api
      .get<Investigation>(`/investigations/${encodeURIComponent(highlightedId)}`, { signal: controller.signal })
      .then(setAnalysed)
      .catch(() => undefined);
    return () => controller.abort();
  }, [highlightedId]);

  async function reanalyze() {
    if (!analysed || reanalyzing) return;
    setReanalyzing(true);
    setAnalysisError("");
    try {
      const analysis = await aiApi.analyze(analysed.claim_id);
      setAnalysed((current) => (current ? { ...current, analysis } : current));
    } catch {
      setAnalysisError(aiText("failed", "L'analyse automatique n'a pas pu être lancée. Réessayez dans un instant."));
    } finally {
      setReanalyzing(false);
    }
  }

  /* ---------- Audio ---------- */
  const [audio, setAudio] = useState<MediaFile | null>(null);
  const [recording, setRecording] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const streamRef = useRef<MediaStream | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const frameRef = useRef<number | null>(null);
  const timerRef = useRef<number | null>(null);
  const barsRef = useRef<(HTMLSpanElement | null)[]>([]);
  const elapsedRef = useRef(0);

  /* ---------- OCR ---------- */
  const [document_, setDocument] = useState<MediaFile | null>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  /* ---------- Arbre numérique ---------- */
  const [seeds, setSeeds] = useState<NetworkSeed[]>([]);
  const [seedPlatform, setSeedPlatform] = useState(networkPlatforms[0].id);
  const [seedValue, setSeedValue] = useState("");

  const activeMode = modes.find((item) => item.id === mode) ?? modes[0];

  // Libère les URL locales des fichiers remplacés ou supprimés.
  useEffect(() => () => { if (audio) URL.revokeObjectURL(audio.url); }, [audio]);
  useEffect(() => () => { if (document_) URL.revokeObjectURL(document_.url); }, [document_]);

  // Arrête micro et minuteur si l'on quitte la page pendant un enregistrement.
  useEffect(
    () => () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
      if (recorderRef.current && recorderRef.current.state !== "inactive") recorderRef.current.stop();
      releaseMicrophone();
    },
    [],
  );

  /* ================================================================ */
  /* Audio : enregistrement et import                                  */
  /* ================================================================ */

  function releaseMicrophone() {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    if (frameRef.current) cancelAnimationFrame(frameRef.current);
    frameRef.current = null;
    audioContextRef.current?.close().catch(() => undefined);
    audioContextRef.current = null;
  }

  async function startRecording() {
    setMediaError("");
    setResult(null);

    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") {
      setMediaError(tr("investigations.micUnsupported", "Votre navigateur ne permet pas l'enregistrement. Importez plutôt un fichier audio."));
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const recorder = new MediaRecorder(stream);
      chunksRef.current = [];
      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) chunksRef.current.push(event.data);
      };
      recorder.onstop = () => {
        const type = recorder.mimeType || "audio/webm";
        const blob = new Blob(chunksRef.current, { type });
        const extension = type.includes("mp4") ? "m4a" : type.includes("ogg") ? "ogg" : "webm";
        setAudio({
          blob,
          name: `enregistrement-${new Date().toISOString().slice(0, 19).replace(/[:T]/g, "-")}.${extension}`,
          size: blob.size,
          type,
          url: URL.createObjectURL(blob),
          origin: "recorded",
          duration: elapsedRef.current,
        });
        releaseMicrophone();
      };

      recorder.start();
      recorderRef.current = recorder;
      setRecording(true);
      setElapsed(0);
      elapsedRef.current = 0;

      const startedAt = Date.now();
      timerRef.current = window.setInterval(() => {
        const seconds = Math.floor((Date.now() - startedAt) / 1000);
        elapsedRef.current = seconds;
        setElapsed(seconds);
        if (seconds >= MAX_RECORDING_SECONDS) stopRecording();
      }, 250);

      // Onde en direct à partir du niveau du micro (mise à jour directe du DOM).
      const AudioCtx =
        window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        const context = new AudioCtx();
        const analyser = context.createAnalyser();
        analyser.fftSize = 128;
        context.createMediaStreamSource(stream).connect(analyser);
        audioContextRef.current = context;
        const data = new Uint8Array(analyser.frequencyBinCount);
        const draw = () => {
          analyser.getByteFrequencyData(data);
          barsRef.current.forEach((bar, i) => {
            if (!bar) return;
            const level = data[Math.floor((i / WAVE_BARS) * data.length * 0.7)] / 255;
            bar.style.height = `${Math.max(10, level * 100)}%`;
          });
          frameRef.current = requestAnimationFrame(draw);
        };
        draw();
      }
    } catch {
      setMediaError(tr("investigations.micDenied", "L'accès au micro a été refusé. Autorisez-le dans votre navigateur ou importez un fichier."));
      releaseMicrophone();
    }
  }

  function stopRecording() {
    if (timerRef.current) window.clearInterval(timerRef.current);
    timerRef.current = null;
    const recorder = recorderRef.current;
    if (recorder && recorder.state !== "inactive") recorder.stop();
    recorderRef.current = null;
    setRecording(false);
  }

  function importAudio(file: File) {
    setMediaError("");
    setResult(null);
    if (!file.type.startsWith("audio/")) {
      setMediaError(tr("investigations.invalidAudio", "Ce fichier n'est pas un fichier audio (MP3, WAV, M4A, OGG…)."));
      return;
    }
    if (file.size > MAX_AUDIO_BYTES) {
      setMediaError(tr("investigations.audioTooLarge", "Le fichier audio dépasse 25 Mo."));
      return;
    }
    setAudio({ blob: file, name: file.name, size: file.size, type: file.type, url: URL.createObjectURL(file), origin: "uploaded" });
  }

  /* ================================================================ */
  /* OCR : image ou document                                           */
  /* ================================================================ */

  function importDocument(file: File, origin: MediaFile["origin"] = "uploaded") {
    setMediaError("");
    setResult(null);
    if (!DOCUMENT_TYPES.includes(file.type)) {
      setMediaError(tr("investigations.invalidDocument", "Formats acceptés : JPG, PNG, WEBP ou PDF."));
      return;
    }
    if (file.size > MAX_DOCUMENT_BYTES) {
      setMediaError(tr("investigations.documentTooLarge", "Le fichier dépasse 10 Mo."));
      return;
    }
    setDocument({ blob: file, name: file.name, size: file.size, type: file.type, url: URL.createObjectURL(file), origin });
  }

  function handleCamera(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (file) importDocument(file, "camera");
    event.target.value = "";
  }

  /* ================================================================ */
  /* Arbre numérique : points de départ                               */
  /* ================================================================ */

  function addSeed() {
    const value = seedValue.trim();
    if (!value) return;
    if (seeds.some((s) => s.platform === seedPlatform && s.value.toLowerCase() === value.toLowerCase())) {
      setSeedValue("");
      return;
    }
    setSeeds((current) => [...current, { id: Date.now(), platform: seedPlatform, value }]);
    setSeedValue("");
    setResult(null);
  }

  /* ================================================================ */
  /* Lancement                                                         */
  /* ================================================================ */

  const ready =
    mode === "text"
      ? content.trim().length > 0
      : mode === "audio"
        ? audio !== null && !recording
        : mode === "ocr"
          ? document_ !== null
          : seeds.length > 0;

  const missingHint: Record<ModeId, string> = {
    text: tr("investigations.needText", "Saisissez un texte ou collez un lien."),
    audio: tr("investigations.needAudio", "Enregistrez ou importez un fichier audio."),
    ocr: tr("investigations.needDocument", "Ajoutez une image ou un document."),
    network: tr("investigations.needSeed", "Ajoutez au moins un compte ou une publication."),
  };

  async function analyze(event: FormEvent) {
    event.preventDefault();
    if (!ready || loading) return;

    setLoading(true);
    setResult(null);
    try {
      let investigation: Investigation;
      if (claim && mode === "text") {
        // Signal déjà enregistré par la veille : on ouvre l'investigation sans le dupliquer.
        investigation = await investigationsApi.open(claim.id);
      } else {
        const data = new FormData();
        data.append("mode", mode);
        data.append("text", mode === "network" ? seeds.map((seed) => seed.value).join("\n") : content.trim());
        data.append(
          "parameters",
          JSON.stringify({
            source_origin: source,
            depth,
            geography,
            seeds: seeds.map((seed) => ({ platform: seed.platform, value: seed.value })),
          }),
        );
        const media = mode === "audio" ? audio : mode === "ocr" ? document_ : null;
        if (media) data.append("file", media.blob, media.name);
        investigation = await investigationsApi.launch(data);
      }
      history.reload();
      setAnalysed(investigation);
      setAnalysisError("");
      setResult({
        tone: "success",
        title: t("investigations.analysisCompleted"),
        text: tr(
          "investigations.saved",
          "{reference} enregistrée sur le signal {claim} : elle apparaît dans la veille et dans les analyses récentes. L'équipe pose ensuite le verdict.",
        )
          .replace("{reference}", investigation.reference)
          .replace("{claim}", investigation.claim_reference),
      });
    } catch (error) {
      setResult({
        tone: "error",
        title: tr("investigations.failed", "Analyse non enregistrée"),
        text: isApiError(error, 422) || isApiError(error, 413) ? error.message : tr("investigations.failedText", "Le serveur ne répond pas. Réessayez dans un instant."),
      });
    } finally {
      setLoading(false);
    }
  }

  function selectMode(nextMode: ModeId) {
    if (recording) stopRecording();
    setMode(nextMode);
    setResult(null);
    setMediaError("");
  }

  function selectExample(text: string) {
    selectMode("text");
    setContent(text);
  }

  const isUrl = URL_PATTERN.test(content.trim());

  // Recherche de vérifications similaires pendant la saisie (texte seulement, pas un simple lien).
  const typed = useDebouncedValue(content.trim(), 600);
  const similarText = mode === "text" && typed.length >= SIMILAR_MIN_LENGTH && !URL_PATTERN.test(typed) ? typed : null;
  const similar = useSimilar(similarText, claim?.id);

  const tips: Record<ModeId, string[]> = {
    text: [
      tr("investigations.tipText1", "Collez le message exactement tel qu'il circule."),
      tr("investigations.tipText2", "Un lien suffit : le contenu de la page sera récupéré."),
      tr("investigations.tipText3", "Indiquez la plateforme d'origine pour affiner l'analyse."),
    ],
    audio: [
      tr("investigations.tipAudio1", "Privilégiez le fichier d'origine plutôt qu'un réenregistrement."),
      tr("investigations.tipAudio2", "Un extrait de 30 secondes au moins améliore la détection."),
      tr("investigations.tipAudio3", "Évitez les bruits de fond pendant l'enregistrement."),
    ],
    ocr: [
      tr("investigations.tipOcr1", "Photographiez le document à plat, sans reflet."),
      tr("investigations.tipOcr2", "Les captures d'écran originales donnent les meilleurs résultats."),
      tr("investigations.tipOcr3", "Un PDF de plusieurs pages est analysé page par page."),
    ],
    network: [
      tr("investigations.tipNet1", "Ajoutez le premier compte ou la première publication connue."),
      tr("investigations.tipNet2", "Plusieurs points de départ révèlent mieux les réseaux coordonnés."),
      tr("investigations.tipNet3", "L'analyse approfondie suit davantage de partages."),
    ],
  };

  return (
    <AppShell>
      <div className="min-h-full bg-gray-100">
        <form onSubmit={analyze} className="grid grid-cols-1 gap-6 px-3 py-4 md:px-4 md:py-5 lg:px-5 lg:py-6 lg:grid-cols-[minmax(0,1fr)_22.5rem]">
          {/* ================================================================ */}
          {/* Colonne principale                                               */}
          {/* ================================================================ */}
          <div className="min-w-0 space-y-6">
            {claim && (
              <p role="status" className="flex items-center gap-3 rounded-lg bg-white px-5 py-3.5 text-sm text-gray-800 ring-1 ring-brand-red/20">
                <i className="fa-solid fa-satellite-dish text-brand-red" aria-hidden="true" />
                <span>
                  {tr("investigations.fromSignal", "Analyse du signal")} <span className="font-bold">{claim.reference}</span>
                  {claim.title ? ` · ${claim.title}` : ""}
                </span>
              </p>
            )}
            {/* ---------- Bannière ---------- */}
            <section className="relative overflow-hidden rounded-xl bg-gradient-to-br from-brand-red via-red-800 to-red-950 p-7 text-white shadow-lg shadow-brand-red/20 sm:p-8">
              <span className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full border border-white/10" />
              <span className="pointer-events-none absolute -right-6 -top-10 h-44 w-44 rounded-full border border-white/10" />
              <span className="pointer-events-none absolute -bottom-24 left-1/3 h-56 w-56 rounded-full bg-white/5" />

              <div className="relative flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
                <div className="max-w-xl">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-white/15 px-3 py-1 text-[0.6875rem] font-bold tracking-wide ring-1 ring-white/25">
                      {lexicalEngine
                        ? tr("ai.lexicalChip", "Comparaison lexicale · SaoCheck")
                        : tr("investigations.modelChip", "Modèle CamemBERT · SaoCheck")}
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-[0.6875rem] font-bold ring-1 ring-white/25">
                      <i className="fa-solid fa-user-check text-[0.625rem]" aria-hidden="true" />
                      {tr("investigations.humanVerdict", "Verdict posé par l'équipe")}
                    </span>
                  </div>
                  <h1 className="mt-4 font-display text-3xl font-extrabold tracking-tight md:text-4xl">{t("investigations.title")}</h1>
                  <p className="mt-2 text-sm leading-relaxed text-white/80">{t("investigations.subtitle")}</p>
                  <button
                    type="button"
                    onClick={() => setResult(null)}
                    className="mt-5 inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-xs font-bold text-brand-red transition duration-300 hover:-translate-y-0.5 hover:shadow-lg"
                  >
                    <i className="fa-solid fa-rotate-right" aria-hidden="true" />
                    {t("investigations.refresh")}
                  </button>
                </div>

                {/* Composition décorative : les quatre outils autour de la loupe */}
                <div className="relative mx-auto hidden h-40 w-48 shrink-0 md:block" aria-hidden="true">
                  <span className="absolute left-1/2 top-1/2 flex h-24 w-24 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white text-4xl text-brand-red shadow-2xl">
                    <i className="fa-solid fa-magnifying-glass" />
                  </span>
                  {modes.map((m, i) => {
                    const spots = ["left-0 top-1", "right-0 top-3", "left-3 bottom-0", "right-2 bottom-2"];
                    return (
                      <span
                        key={m.id}
                        className={`absolute flex h-11 w-11 items-center justify-center rounded-lg bg-white/15 text-white ring-1 ring-white/30 backdrop-blur-sm motion-safe:animate-[pulse_4s_ease-in-out_infinite] ${spots[i]}`}
                        style={{ animationDelay: `${i * 0.8}s` }}
                      >
                        <i className={m.icon} />
                      </span>
                    );
                  })}
                </div>
              </div>
            </section>

            {/* ---------- Choix de l'outil ---------- */}
            <section>
              <SectionTitle title={tr("investigations.chooseTool", "Choisissez un outil")} />
              <div className="mt-4 grid grid-cols-2 gap-4 lg:grid-cols-4">
                {modes.map((item) => {
                  const active = mode === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => selectMode(item.id)}
                      aria-pressed={active}
                      className={`group relative flex flex-col items-center rounded-xl bg-white p-5 text-center transition duration-300 hover:-translate-y-1.5 hover:shadow-xl ${
                        active ? "shadow-lg ring-2 ring-brand-red" : "ring-1 ring-gray-200"
                      }`}
                    >
                      {active && (
                        <span className="absolute right-3 top-3 flex h-5 w-5 items-center justify-center rounded-full bg-brand-red text-[0.625rem] text-white">
                          <i className="fa-solid fa-check" aria-hidden="true" />
                        </span>
                      )}
                      <span
                        className={`flex h-14 w-14 items-center justify-center rounded-lg bg-gradient-to-br text-xl text-white shadow-md transition duration-300 group-hover:scale-110 ${item.tile}`}
                      >
                        <i className={item.icon} aria-hidden="true" />
                      </span>
                      <span className="mt-3 text-sm font-bold text-gray-900">{t(`investigations.${item.labelKey}`)}</span>
                      <span className="mt-1 line-clamp-2 text-[0.6875rem] leading-snug text-gray-500">
                        {t(`investigations.${item.descriptionKey}`)}
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* ---------- Espace de travail (change selon l'outil) ---------- */}
            <section className={card}>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className={`flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br text-white ${activeMode.tile}`}>
                    <i className={activeMode.icon} aria-hidden="true" />
                  </span>
                  <div>
                    <h2 className="font-display text-lg font-bold tracking-tight text-gray-900">{t(`investigations.${activeMode.labelKey}`)}</h2>
                    <p className="text-xs text-gray-500">{t("investigations.contentLabel")}</p>
                  </div>
                </div>
                <span className="rounded-full bg-gray-100 px-3 py-1 text-[0.625rem] font-bold uppercase tracking-wider text-gray-500">
                  {t("investigations.activeMode")} : <span className="text-gray-900">{t(`investigations.${activeMode.shortLabelKey}`)}</span>
                </span>
              </div>

              {mediaError && (
                <p role="alert" className="mt-4 flex items-start gap-2 rounded-lg bg-brand-light px-4 py-3 text-sm text-brand-red">
                  <i className="fa-solid fa-circle-exclamation mt-0.5" aria-hidden="true" />
                  {mediaError}
                </p>
              )}

              <div className="mt-5">
                {/* ===== TEXTE ===== */}
                {mode === "text" && (
                  <div>
                    <div className="relative">
                      <textarea
                        id="investigation-content"
                        value={content}
                        onChange={(event) => {
                          setContent(event.target.value.slice(0, MAX_TEXT));
                          setResult(null);
                        }}
                        maxLength={MAX_TEXT}
                        rows={6}
                        placeholder={t("investigations.contentPlaceholder")}
                        aria-label={t("investigations.contentLabel")}
                        className="w-full resize-none rounded-lg border border-transparent bg-gray-100 p-4 pr-24 text-sm leading-relaxed text-gray-800 outline-none transition focus:bg-white focus:ring-2 focus:ring-brand-red/20"
                      />
                      {content && (
                        <button
                          type="button"
                          onClick={() => {
                            setContent("");
                            setResult(null);
                          }}
                          className="absolute right-3 top-3 rounded-full bg-white px-3 py-1 text-xs font-bold text-gray-600 shadow-sm ring-1 ring-gray-200 transition hover:text-brand-red"
                        >
                          {t("investigations.clear")}
                        </button>
                      )}
                    </div>
                    <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs">
                      {isUrl ? (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-light px-3 py-1 font-semibold text-brand-red">
                          <i className="fa-solid fa-link" aria-hidden="true" />
                          {tr("investigations.linkDetected", "Lien détecté : le contenu de la page sera analysé")}
                        </span>
                      ) : (
                        <span className="text-gray-400">{tr("investigations.textOrLink", "Texte libre ou lien vers une publication")}</span>
                      )}
                      <span className={`font-semibold tabular-nums ${content.length > MAX_TEXT * 0.9 ? "text-brand-red" : "text-gray-400"}`}>
                        {content.length} / {MAX_TEXT} {t("investigations.characters")}
                      </span>
                    </div>
                    {/* Masquée après le lancement : les mêmes résultats figurent dans l'analyse ci-dessous. */}
                    {similarText && result?.tone !== "success" && (
                      <div className="mt-4" aria-live="polite">
                        <p className="mb-2.5 flex items-center gap-2 text-[0.6875rem] font-bold uppercase tracking-wider text-gray-500">
                          <i className="fa-solid fa-clone" aria-hidden="true" />
                          {aiText("liveTitle", "Déjà vérifié ? Rumeurs proches")}
                        </p>
                        {similar.error ? (
                          <p className="text-xs text-gray-500">{aiText("liveError", "Recherche indisponible pour le moment.")}</p>
                        ) : (
                          <SimilarList items={similar.data} loading={similar.loading || similar.stale} />
                        )}
                      </div>
                    )}
                  </div>
                )}

                {/* ===== AUDIO ===== */}
                {mode === "audio" && (
                  <div>
                    {audio && !recording ? (
                      <div className="rounded-lg bg-gradient-to-br from-brand-light to-white p-5 ring-1 ring-brand-red/15">
                        <div className="flex items-center gap-4">
                          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-brand-red text-white shadow-md">
                            <i className={`fa-solid ${audio.origin === "recorded" ? "fa-microphone" : "fa-file-audio"}`} aria-hidden="true" />
                          </span>
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-bold text-gray-900">{audio.name}</p>
                            <p className="text-xs text-gray-500">
                              {audio.origin === "recorded" ? tr("investigations.recorded", "Enregistré") : tr("investigations.imported", "Importé")}
                              {" · "}
                              {formatSize(audio.size)}
                              {audio.duration !== undefined && ` · ${formatDuration(audio.duration)}`}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => setAudio(null)}
                            aria-label={tr("investigations.remove", "Retirer")}
                            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-gray-400 transition hover:bg-white hover:text-brand-red"
                          >
                            <i className="fa-solid fa-trash" aria-hidden="true" />
                          </button>
                        </div>
                        <audio controls src={audio.url} className="mt-4 w-full accent-brand-red" />
                      </div>
                    ) : (
                      <div className="grid gap-4 md:grid-cols-2">
                        {/* Enregistrer */}
                        <div
                          className={`flex flex-col items-center justify-center rounded-lg p-6 text-center transition duration-300 ${
                            recording ? "bg-gradient-to-br from-brand-red to-red-950 text-white shadow-lg" : "bg-gray-50 ring-1 ring-gray-200"
                          }`}
                        >
                          <div className="flex h-16 w-full items-center justify-center gap-[3px]" aria-hidden="true">
                            {Array.from({ length: WAVE_BARS }, (_, i) => (
                              <span
                                key={i}
                                ref={(el) => {
                                  barsRef.current[i] = el;
                                }}
                                className={`w-1 rounded-full transition-[height] duration-75 ${recording ? "bg-white" : "bg-gray-300"}`}
                                style={{ height: `${recording ? 10 : 15 + Math.abs(Math.sin(i * 0.7)) * 45}%` }}
                              />
                            ))}
                          </div>
                          <p className={`mt-3 font-display text-2xl font-extrabold tabular-nums ${recording ? "text-white" : "text-gray-900"}`}>
                            {formatDuration(elapsed)}
                          </p>
                          <p className={`text-[0.6875rem] ${recording ? "text-white/70" : "text-gray-500"}`}>
                            {recording
                              ? tr("investigations.recordingNow", "Enregistrement en cours…")
                              : `${tr("investigations.maxDuration", "Durée maximale")} : ${formatDuration(MAX_RECORDING_SECONDS)}`}
                          </p>
                          <button
                            type="button"
                            onClick={recording ? stopRecording : startRecording}
                            aria-label={recording ? tr("investigations.stopRecording", "Arrêter") : tr("investigations.startRecording", "Enregistrer")}
                            className={`relative mt-4 flex h-16 w-16 items-center justify-center rounded-full text-xl shadow-lg transition duration-300 hover:scale-105 ${
                              recording ? "bg-white text-brand-red" : "bg-brand-red text-white shadow-brand-red/30"
                            }`}
                          >
                            {recording && <span className="absolute inset-0 rounded-full bg-white/60 motion-safe:animate-ping" />}
                            <i className={`fa-solid ${recording ? "fa-stop" : "fa-microphone"} relative`} aria-hidden="true" />
                          </button>
                          <p className={`mt-3 text-xs font-bold ${recording ? "text-white" : "text-gray-800"}`}>
                            {recording ? tr("investigations.stopRecording", "Arrêter") : tr("investigations.recordWithMic", "Enregistrer avec le micro")}
                          </p>
                        </div>

                        {/* Importer */}
                        <Dropzone
                          accept="audio/*"
                          icon="fa-solid fa-file-audio"
                          title={tr("investigations.dropAudio", "Déposez un fichier audio")}
                          hint={tr("investigations.audioFormats", "MP3, WAV, M4A, OGG, note vocale WhatsApp · 25 Mo max.")}
                          browseLabel={tr("investigations.browse", "Parcourir")}
                          onFile={importAudio}
                        />
                      </div>
                    )}
                  </div>
                )}

                {/* ===== OCR ===== */}
                {mode === "ocr" && (
                  <div>
                    {document_ ? (
                      <div className="grid gap-4 rounded-lg bg-gray-50 p-4 ring-1 ring-gray-200 sm:grid-cols-[11.25rem_minmax(0,1fr)]">
                        <div className="flex aspect-[4/3] items-center justify-center overflow-hidden rounded-xl bg-white ring-1 ring-gray-200 sm:aspect-square">
                          {document_.type.startsWith("image/") ? (
                            <img src={document_.url} alt={document_.name} className="h-full w-full object-cover" />
                          ) : (
                            <i className="fa-solid fa-file-pdf text-5xl text-brand-red" aria-hidden="true" />
                          )}
                        </div>
                        <div className="flex min-w-0 flex-col">
                          <p className="truncate text-sm font-bold text-gray-900">{document_.name}</p>
                          <p className="mt-0.5 text-xs text-gray-500">
                            {document_.origin === "camera" ? tr("investigations.photoTaken", "Photo prise") : tr("investigations.imported", "Importé")}
                            {" · "}
                            {formatSize(document_.size)}
                          </p>
                          <ul className="mt-4 space-y-2 text-xs text-gray-600">
                            {[
                              tr("investigations.ocrStep1", "Extraction du texte de l'image"),
                              tr("investigations.ocrStep2", "Recherche de l'image d'origine"),
                              tr("investigations.ocrStep3", "Contrôle des signes de retouche"),
                            ].map((step) => (
                              <li key={step} className="flex items-center gap-2">
                                <i className="fa-solid fa-circle-check text-brand-red" aria-hidden="true" />
                                {step}
                              </li>
                            ))}
                          </ul>
                          <div className="mt-auto flex flex-wrap gap-2 pt-4">
                            <a
                              href={document_.url}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-xs font-bold text-gray-700 ring-1 ring-gray-300 transition hover:ring-gray-900"
                            >
                              <i className="fa-solid fa-up-right-from-square" aria-hidden="true" />
                              {tr("investigations.open", "Ouvrir")}
                            </a>
                            <button
                              type="button"
                              onClick={() => setDocument(null)}
                              className="inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-bold text-brand-red transition hover:bg-brand-light"
                            >
                              <i className="fa-solid fa-trash" aria-hidden="true" />
                              {tr("investigations.replace", "Remplacer")}
                            </button>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <Dropzone
                        accept={DOCUMENT_TYPES.join(",")}
                        icon="fa-solid fa-image"
                        title={tr("investigations.dropDocument", "Déposez une capture, une photo ou un document")}
                        hint={tr("investigations.documentFormats", "JPG, PNG, WEBP ou PDF · 10 Mo max.")}
                        browseLabel={tr("investigations.browse", "Parcourir")}
                        onFile={(file) => importDocument(file)}
                      >
                        <button
                          type="button"
                          onClick={() => cameraInputRef.current?.click()}
                          className="inline-flex items-center gap-2 rounded-full bg-brand-red px-4 py-2 text-xs font-bold text-white shadow-md shadow-brand-red/25 transition duration-300 hover:-translate-y-0.5"
                        >
                          <i className="fa-solid fa-camera" aria-hidden="true" />
                          {tr("investigations.takePhoto", "Prendre une photo")}
                        </button>
                        <input ref={cameraInputRef} type="file" accept="image/*" capture="environment" onChange={handleCamera} className="hidden" />
                      </Dropzone>
                    )}
                  </div>
                )}

                {/* ===== ARBRE NUMÉRIQUE ===== */}
                {mode === "network" && (
                  <div>
                    <p className="text-sm text-gray-500">
                      {tr("investigations.seedIntro", "Ajoutez les comptes ou publications à partir desquels reconstituer la diffusion.")}
                    </p>
                    <div className="mt-4 flex flex-wrap gap-2" role="radiogroup" aria-label={tr("investigations.platform", "Plateforme")}>
                      {networkPlatforms.map((p) => {
                        const active = seedPlatform === p.id;
                        return (
                          <button
                            key={p.id}
                            type="button"
                            role="radio"
                            aria-checked={active}
                            onClick={() => setSeedPlatform(p.id)}
                            className={`inline-flex items-center gap-2 rounded-full px-3.5 py-2 text-xs font-bold transition duration-300 ${
                              active ? "bg-gray-900 text-white" : "bg-gray-100 text-gray-600 hover:bg-brand-light hover:text-brand-red"
                            }`}
                          >
                            <i className={p.icon} aria-hidden="true" />
                            {p.label}
                          </button>
                        );
                      })}
                    </div>
                    <div className="mt-3 flex gap-2">
                      <div className="relative flex-1">
                        <i
                          className={`${networkPlatforms.find((p) => p.id === seedPlatform)?.icon ?? ""} pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-gray-400`}
                          aria-hidden="true"
                        />
                        <input
                          value={seedValue}
                          onChange={(e) => setSeedValue(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") {
                              e.preventDefault();
                              addSeed();
                            }
                          }}
                          placeholder={tr("investigations.seedPlaceholder", "@compte ou lien d'une publication")}
                          aria-label={tr("investigations.seedPlaceholder", "@compte ou lien d'une publication")}
                          className="w-full rounded-full border border-transparent bg-gray-100 py-3 pl-11 pr-4 text-sm outline-none transition focus:bg-white focus:ring-2 focus:ring-brand-red/20"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={addSeed}
                        disabled={!seedValue.trim()}
                        className="inline-flex shrink-0 items-center gap-2 rounded-full bg-brand-red px-5 text-sm font-bold text-white shadow-md shadow-brand-red/25 transition duration-300 hover:-translate-y-0.5 disabled:translate-y-0 disabled:opacity-40"
                      >
                        <i className="fa-solid fa-plus" aria-hidden="true" />
                        <span className="hidden sm:inline">{tr("investigations.add", "Ajouter")}</span>
                      </button>
                    </div>

                    {seeds.length === 0 ? (
                      <div className="mt-4 flex items-center gap-3 rounded-lg border-2 border-dashed border-gray-200 p-5 text-sm text-gray-400">
                        <i className="fa-solid fa-diagram-project text-xl" aria-hidden="true" />
                        {tr("investigations.noSeed", "Aucun point de départ pour l'instant.")}
                      </div>
                    ) : (
                      <ol className="relative mt-5 space-y-3 pl-8">
                        <span className="absolute bottom-4 left-[0.7rem] top-4 w-0.5 bg-brand-red/20" aria-hidden="true" />
                        {seeds.map((seed, i) => {
                          const platform = networkPlatforms.find((p) => p.id === seed.platform);
                          return (
                            <li key={seed.id} className="relative">
                              <span className="absolute -left-8 top-1/2 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full bg-brand-red text-[0.625rem] font-bold text-white ring-4 ring-white">
                                {i + 1}
                              </span>
                              <div className="flex items-center gap-3 rounded-lg bg-gray-50 px-4 py-3 ring-1 ring-gray-200 transition hover:bg-white hover:shadow-sm">
                                <i className={`${platform?.icon ?? ""} w-4 text-center text-gray-600`} aria-hidden="true" />
                                <span className="min-w-0 flex-1 truncate text-sm font-semibold text-gray-800">{seed.value}</span>
                                <span className="hidden text-[0.6875rem] text-gray-400 sm:inline">{platform?.label}</span>
                                <button
                                  type="button"
                                  onClick={() => setSeeds((current) => current.filter((s) => s.id !== seed.id))}
                                  aria-label={tr("investigations.remove", "Retirer")}
                                  className="flex h-7 w-7 items-center justify-center rounded-full text-gray-400 transition hover:bg-brand-light hover:text-brand-red"
                                >
                                  <i className="fa-solid fa-xmark text-xs" aria-hidden="true" />
                                </button>
                              </div>
                            </li>
                          );
                        })}
                      </ol>
                    )}
                  </div>
                )}
              </div>

              {/* Résultat */}
              {result && (
                <div
                  role={result.tone === "error" ? "alert" : "status"}
                  className={`mt-6 flex items-start gap-3 rounded-lg p-4 text-sm ring-1 ${
                    result.tone === "error" ? "bg-brand-light text-brand-red ring-brand-red/20" : "bg-green-50 text-green-900 ring-green-200"
                  }`}
                >
                  <span
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-white ${result.tone === "error" ? "bg-brand-red" : "bg-green-600"}`}
                  >
                    <i className={`fa-solid ${result.tone === "error" ? "fa-xmark" : "fa-check"} text-xs`} aria-hidden="true" />
                  </span>
                  <div>
                    <p className="font-bold">{result.title}</p>
                    <p className="mt-1 leading-relaxed">{result.text}</p>
                  </div>
                </div>
              )}

              {/* Analyse automatique de l'investigation affichée */}
              {analysed && (
                <div className="mt-6 border-t border-gray-100 pt-6">
                  <p className="mb-4 text-xs font-semibold text-gray-500">
                    {analysed.reference} · {analysed.title}
                  </p>
                  {analysisError && (
                    <p role="alert" className="mb-4 rounded-lg bg-brand-light px-4 py-3 text-sm text-brand-red">
                      {analysisError}
                    </p>
                  )}
                  {analysed.analysis ? (
                    <AnalysisPanel analysis={analysed.analysis} onReanalyze={reanalyze} busy={reanalyzing} />
                  ) : (
                    <div className="flex flex-wrap items-center gap-3 rounded-lg bg-gray-50 p-4 text-sm text-gray-600 ring-1 ring-gray-200">
                      <i className="fa-solid fa-brain text-gray-400" aria-hidden="true" />
                      <span className="flex-1">{aiText("none", "Pas encore d'analyse automatique pour cette affirmation.")}</span>
                      <button
                        type="button"
                        onClick={reanalyze}
                        disabled={reanalyzing}
                        className="inline-flex items-center gap-2 rounded-full bg-gray-900 px-4 py-2 text-xs font-bold text-white transition hover:bg-brand-red disabled:opacity-50"
                      >
                        <i className={`fa-solid ${reanalyzing ? "fa-circle-notch animate-spin" : "fa-play"}`} aria-hidden="true" />
                        {aiText("run", "Analyser")}
                      </button>
                    </div>
                  )}
                </div>
              )}
            </section>

            {/* ---------- Rumeurs fréquentes (tableau) ---------- */}
            <section className={card}>
              <SectionTitle title={t("investigations.frequentRumors")} />
              <div className="-mx-2 mt-4 overflow-x-auto">
                <table className="w-full min-w-[40rem] border-separate border-spacing-y-1 text-left text-sm">
                  <thead>
                    <tr className="text-[0.625rem] uppercase tracking-wider text-gray-400">
                      <th className="px-3 pb-2 font-bold">{tr("investigations.rumor", "Rumeur")}</th>
                      <th className="px-3 pb-2 font-bold">{tr("investigations.category", "Catégorie")}</th>
                      <th className="px-3 pb-2 font-bold">{tr("investigations.origin", "Origine")}</th>
                      <th className="px-3 pb-2" />
                    </tr>
                  </thead>
                  <tbody>
                    {examples.map((example) => {
                      const text = t(`investigations.examples.${example.textKey}`);
                      const selected = mode === "text" && content === text;
                      return (
                        <tr
                          key={example.id}
                          onClick={() => selectExample(text)}
                          className={`group cursor-pointer transition duration-300 ${
                            selected ? "bg-brand-red text-white shadow-md shadow-brand-red/25" : "hover:bg-gray-50"
                          }`}
                        >
                          <td className="max-w-[22rem] rounded-l-lg px-3 py-3">
                            <p className={`truncate font-semibold ${selected ? "text-white" : "text-gray-900"}`}>« {text} »</p>
                          </td>
                          <td className="px-3 py-3">
                            <span
                              className={`inline-flex items-center gap-1.5 whitespace-nowrap text-xs font-semibold ${
                                selected ? "text-white" : "text-gray-700"
                              }`}
                            >
                              <span className={`h-2 w-2 rounded-full ${selected ? "bg-white" : "bg-brand-red"}`} />
                              {t(`investigations.categories.${example.categoryKey}`)}
                            </span>
                          </td>
                          <td className={`whitespace-nowrap px-3 py-3 text-xs ${selected ? "text-white/80" : "text-gray-500"}`}>
                            {t(`investigations.exampleSources.${example.sourceKey}`)}
                          </td>
                          <td className="rounded-r-lg px-3 py-3 text-right">
                            <span
                              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[0.6875rem] font-bold transition ${
                                selected ? "bg-white text-brand-red" : "text-gray-500 ring-1 ring-gray-300 group-hover:bg-gray-900 group-hover:text-white group-hover:ring-gray-900"
                              }`}
                            >
                              {selected ? <i className="fa-solid fa-check" aria-hidden="true" /> : null}
                              {selected ? tr("investigations.selected", "Sélectionnée") : tr("investigations.use", "Utiliser")}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </section>
          </div>

          {/* ================================================================ */}
          {/* Panneau latéral                                                  */}
          {/* ================================================================ */}
          <aside className="space-y-6 lg:sticky lg:top-6 lg:self-start">
            {/* Paramètres d'analyse + lancement */}
            <section className={card}>
              <SectionTitle title={tr("investigations.settings", "Paramètres de l'analyse")} />

              <div className="mt-5 space-y-5">
                <div>
                  <label htmlFor="investigation-source" className={fieldLabel}>
                    {t("investigations.sourceOrigin")}
                  </label>
                  <select
                    id="investigation-source"
                    value={source}
                    onChange={(event) => setSource(event.target.value)}
                    className="w-full rounded-full border border-transparent bg-gray-100 px-4 py-2.5 text-sm text-gray-700 outline-none transition focus:bg-white focus:ring-2 focus:ring-brand-red/20"
                  >
                    {sourceOptions.map((s) => (
                      <option key={s} value={s}>
                        {t(`investigations.sources.${s}`)}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <span className={fieldLabel}>{t("investigations.verificationDepth")}</span>
                  <div role="radiogroup" className="grid grid-cols-2 gap-1 rounded-full bg-gray-100 p-1">
                    {["standard", "deep"].map((d) => (
                      <button
                        key={d}
                        type="button"
                        role="radio"
                        aria-checked={depth === d}
                        onClick={() => setDepth(d)}
                        className={`rounded-full px-3 py-2 text-xs font-bold transition duration-300 ${
                          depth === d ? "bg-white text-brand-red shadow-sm" : "text-gray-500 hover:text-gray-900"
                        }`}
                      >
                        {t(`investigations.depth.${d}`)}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <span className={fieldLabel}>{t("investigations.geographicScope")}</span>
                  <div role="radiogroup" className="flex flex-wrap gap-2">
                    {geographyOptions.map((g) => (
                      <button
                        key={g}
                        type="button"
                        role="radio"
                        aria-checked={geography === g}
                        onClick={() => setGeography(g)}
                        className={`rounded-full px-3.5 py-2 text-xs font-bold transition duration-300 ${
                          geography === g ? "bg-gray-900 text-white" : "bg-gray-100 text-gray-600 hover:bg-brand-light hover:text-brand-red"
                        }`}
                      >
                        {t(`investigations.geography.${g}`)}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading || !ready}
                className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full bg-brand-red px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-brand-red/25 transition duration-300 hover:-translate-y-0.5 hover:shadow-xl disabled:translate-y-0 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <i className={`fa-solid ${loading ? "fa-spinner fa-spin" : "fa-magnifying-glass"}`} aria-hidden="true" />
                {loading ? t("investigations.analyzing") : t("investigations.launchAnalysis")}
              </button>
              {!ready && !loading && (
                <p className="mt-2 text-center text-[0.6875rem] text-gray-400">{recording ? tr("investigations.stopFirst", "Arrêtez l'enregistrement pour lancer l'analyse.") : missingHint[mode]}</p>
              )}
            </section>

            {/* Conseils selon l'outil */}
            <section className="rounded-xl bg-brand-light p-6 ring-1 ring-brand-red/10">
              <div className="flex items-center gap-2 text-brand-red">
                <i className="fa-solid fa-lightbulb" aria-hidden="true" />
                <h2 className="font-display text-sm font-bold uppercase tracking-wider">{tr("investigations.tips", "Bonnes pratiques")}</h2>
              </div>
              <ul className="mt-3 space-y-2.5">
                {tips[mode].map((tip) => (
                  <li key={tip} className="flex items-start gap-2.5 text-sm text-gray-700">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-red" />
                    {tip}
                  </li>
                ))}
              </ul>
            </section>

            {/* Analyses récentes */}
            <section className={card}>
              <SectionTitle
                title={tr("investigations.recent", "Analyses récentes")}
                action={
                  <span className="rounded-full bg-gray-100 px-2.5 py-1 text-[0.625rem] font-bold text-gray-500">{history.data?.total ?? 0}</span>
                }
              />
              <ul className="mt-4 space-y-1">
                {recentAnalyses.map((a) => {
                  const m = modes.find((x) => x.id === a.mode) ?? modes[0];
                  const verdict = a.verdict ? VERDICTS_BY_KEY[a.verdict] : undefined;
                  return (
                    <li
                      key={a.id}
                      onClick={() => setParams({ id: a.id })}
                      onKeyDown={(event) => {
                        if (event.key === "Enter" || event.key === " ") {
                          event.preventDefault();
                          setParams({ id: a.id });
                        }
                      }}
                      role="button"
                      tabIndex={0}
                      aria-label={`${aiText("showAnalysis", "Afficher l'analyse")} ${a.reference}`}
                      className={`flex cursor-pointer items-center gap-3 rounded-lg p-2 transition hover:bg-gray-50 ${highlightedId === a.id ? "bg-brand-light" : ""}`}
                    >
                      <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br text-sm text-white ${m.tile}`}>
                        <i className={m.icon} aria-hidden="true" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-gray-900">{a.title}</p>
                        <p className="text-[0.6875rem] text-gray-400">
                          {a.reference} · {relativeTime(a.created_at)}
                          {a.assignee ? ` · ${a.assignee.full_name}` : ""}
                        </p>
                      </div>
                      {verdict && (
                        <span className={`shrink-0 rounded-full px-2 py-0.5 text-[0.625rem] font-bold ${verdict.className}`}>{verdict.label}</span>
                      )}
                    </li>
                  );
                })}
              </ul>
              {history.data && recentAnalyses.length === 0 && (
                <p className="mt-2 rounded-lg bg-gray-50 p-4 text-center text-xs text-gray-500">
                  {tr("investigations.noHistory", "Aucune analyse enregistrée pour le moment.")}
                </p>
              )}
            </section>
          </aside>
        </form>
      </div>
    </AppShell>
  );
}

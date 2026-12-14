import { useState } from "react";
import { useLanguage } from "../../../context/LanguageContext";
import { educationContent } from "../../../content/public/education";
import { useLocalized } from "../../../i18n/localized";
import type { QuizQuestion } from "../../../services/publicPublications";
import { downloadCertificate, isPrintableName } from "./certificate";

/*
 * Quiz final d'un cours EMI : une question à choix unique par carte, correction après validation
 * (bonne réponse et explication), score, puis attestation PDF si le seuil est atteint.
 * Le dernier résultat est gardé dans le navigateur, sur cet appareil uniquement, comme la progression.
 */

type Result = { good: number; total: number; percent: number };

const KEY = (slug: string) => `saocheck:emi-quiz:${slug}`;

function readResult(slug: string): Result | null {
  try {
    const value = JSON.parse(window.localStorage.getItem(KEY(slug)) ?? "null");
    return value && Number.isInteger(value.good) && Number.isInteger(value.total) ? value : null;
  } catch {
    return null;
  }
}

function saveResult(slug: string, result: Result) {
  try {
    window.localStorage.setItem(KEY(slug), JSON.stringify(result));
  } catch {
    /* stockage indisponible : le résultat vaut pour la visite */
  }
}

type Props = { slug: string; title: string; duration?: string; quiz: QuizQuestion[]; passScore: number };

export default function CourseQuiz({ slug, title, duration, quiz, passScore }: Props) {
  const { parcours: t } = useLocalized(educationContent);
  const { language } = useLanguage();
  const [answers, setAnswers] = useState<(number | null)[]>(() => quiz.map(() => null));
  const [submitted, setSubmitted] = useState(false);
  const [saved, setSaved] = useState<Result | null>(() => readResult(slug));
  const [name, setName] = useState("");
  const [nameError, setNameError] = useState(false);
  const [busy, setBusy] = useState(false);

  const answeredCount = answers.filter((value) => value !== null).length;
  const result: Result | null = submitted
    ? (() => {
        const good = quiz.filter((question, index) => answers[index] === question.answer).length;
        return { good, total: quiz.length, percent: Math.round((good / quiz.length) * 100) };
      })()
    : saved;
  const passed = Boolean(result && result.percent >= passScore);

  function submit() {
    if (answeredCount < quiz.length) return;
    const good = quiz.filter((question, index) => answers[index] === question.answer).length;
    const next = { good, total: quiz.length, percent: Math.round((good / quiz.length) * 100) };
    saveResult(slug, next);
    setSaved(next);
    setSubmitted(true);
    window.requestAnimationFrame(() => document.getElementById(`${slug}-resultat`)?.scrollIntoView({ behavior: "smooth", block: "center" }));
  }

  function retry() {
    setAnswers(quiz.map(() => null));
    setSubmitted(false);
    window.requestAnimationFrame(() => document.getElementById(`${slug}-quiz`)?.scrollIntoView({ behavior: "smooth", block: "start" }));
  }

  async function certificate() {
    if (!result || !passed) return;
    if (!isPrintableName(name)) {
      setNameError(true);
      return;
    }
    setNameError(false);
    setBusy(true);
    try {
      await downloadCertificate({
        name,
        courseTitle: title,
        slug,
        duration,
        good: result.good,
        total: result.total,
        percent: result.percent,
        locale: language === "en" ? "en-GB" : "fr-FR",
        texts: t.pdf,
      });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div id={`${slug}-quiz`} className="scroll-mt-28">
      {/* Résultat (après validation, ou dernier résultat enregistré sur l'appareil) */}
      {result && (
        <div
          id={`${slug}-resultat`}
          role="status"
          className={`mb-6 flex flex-col gap-5 rounded-xl p-6 sm:flex-row sm:items-center ${passed ? "bg-gray-900 text-white" : "bg-gray-50 ring-1 ring-gray-200"}`}
        >
          <span
            aria-hidden="true"
            className={`flex h-20 w-20 shrink-0 flex-col items-center justify-center rounded-full font-display ${
              passed ? "bg-brand-red text-white" : "bg-white text-gray-900 ring-4 ring-gray-200"
            }`}
          >
            <span className="text-2xl font-extrabold leading-none">{result.percent}%</span>
            <span className="mt-1 text-[0.6875rem] font-semibold opacity-80">{t.score(result.good, result.total)}</span>
          </span>
          <div className="flex-1">
            <p className="font-display text-xl font-bold">{passed ? t.passedTitle : t.failedTitle}</p>
            <p className={`mt-1 text-sm leading-6 ${passed ? "text-white/80" : "text-gray-600"}`}>{passed ? t.passedText(passScore) : t.failedText(passScore)}</p>
          </div>
          {(submitted || !passed) && (
            <button
              type="button"
              onClick={retry}
              className={`inline-flex shrink-0 items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold transition hover:-translate-y-0.5 ${
                passed ? "bg-white/10 text-white ring-1 ring-white/30 hover:bg-white/20" : "bg-gray-900 text-white"
              }`}
            >
              <i className="fa-solid fa-rotate-right text-xs" aria-hidden="true" />
              {t.retry}
            </button>
          )}
        </div>
      )}

      {/* Attestation */}
      {passed && result && (
        <div className="mb-8 rounded-xl border-2 border-dashed border-gray-300 p-6">
          <div className="flex items-start gap-4">
            <span aria-hidden="true" className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-brand-red text-white shadow-md shadow-brand-red/25">
              <i className="fa-solid fa-award text-xl" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="font-display text-lg font-bold text-gray-900">{t.certificateTitle}</p>
              <p className="mt-1 text-sm text-gray-600">{t.certificateIntro}</p>
              <form
                className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end"
                onSubmit={(event) => {
                  event.preventDefault();
                  void certificate();
                }}
              >
                <label className="block flex-1">
                  <span className="text-xs font-semibold text-gray-700">{t.nameLabel}</span>
                  <input
                    value={name}
                    onChange={(event) => {
                      setName(event.target.value);
                      setNameError(false);
                    }}
                    maxLength={80}
                    autoComplete="name"
                    placeholder={t.namePlaceholder}
                    aria-invalid={nameError}
                    className={`mt-1 w-full rounded-lg bg-gray-100 px-4 py-3 text-sm text-gray-900 outline-none transition focus:bg-white focus:ring-2 focus:ring-brand-red/20 ${
                      nameError ? "ring-2 ring-brand-red/40" : ""
                    }`}
                  />
                </label>
                <button
                  type="submit"
                  disabled={busy}
                  className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-brand-red px-6 py-3 text-sm font-bold text-white shadow-md shadow-brand-red/25 transition hover:-translate-y-0.5 disabled:opacity-60"
                >
                  <i className={`fa-solid ${busy ? "fa-spinner fa-spin" : "fa-file-arrow-down"} text-xs`} aria-hidden="true" />
                  {busy ? t.preparing : t.download}
                </button>
              </form>
              {nameError && (
                <p role="alert" className="mt-2 text-sm font-semibold text-brand-red">
                  {t.nameInvalid}
                </p>
              )}
              <p className="mt-3 text-xs leading-5 text-gray-500">{t.certificateNote}</p>
            </div>
          </div>
        </div>
      )}

      {/* Questions */}
      <div className="flex items-center justify-between gap-3">
        <p className="font-display text-lg font-bold text-gray-900">{t.quizTitle}</p>
        <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-semibold text-gray-600">{t.answered(answeredCount, quiz.length)}</span>
      </div>
      <ol className="mt-4 space-y-4">
        {quiz.map((question, index) => {
          const chosen = answers[index];
          const right = chosen === question.answer;
          return (
            <li key={index} className="rounded-xl bg-white p-5 ring-1 ring-gray-200 sm:p-6">
              <fieldset disabled={submitted}>
                <legend className="flex items-start gap-3">
                  <span aria-hidden="true" className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-gray-900 text-xs font-bold text-white">
                    {index + 1}
                  </span>
                  <span className="pt-0.5 text-[0.9375rem] font-semibold leading-6 text-gray-900">{question.question}</span>
                </legend>
                <div className="mt-4 grid gap-2 sm:ps-10">
                  {question.options.map((option, optionIndex) => {
                    const selected = chosen === optionIndex;
                    const isAnswer = optionIndex === question.answer;
                    const tone = submitted
                      ? isAnswer
                        ? "bg-green-50 ring-2 ring-green-600 text-gray-900"
                        : selected
                          ? "bg-brand-light ring-2 ring-brand-red text-gray-900"
                          : "bg-gray-50 ring-1 ring-gray-200 text-gray-500"
                      : selected
                        ? "bg-gray-900 text-white ring-2 ring-gray-900"
                        : "bg-gray-50 ring-1 ring-gray-200 text-gray-700 hover:bg-white hover:ring-gray-400";
                    return (
                      <label key={optionIndex} className={`flex cursor-pointer items-center gap-3 rounded-lg px-4 py-3 text-sm transition ${tone} ${submitted ? "cursor-default" : ""}`}>
                        <input
                          type="radio"
                          name={`${slug}-q${index}`}
                          checked={selected}
                          onChange={() => setAnswers((current) => current.map((value, i) => (i === index ? optionIndex : value)))}
                          className="sr-only"
                        />
                        <span
                          aria-hidden="true"
                          className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full ring-2 ${
                            selected ? (submitted ? (isAnswer ? "bg-green-600 ring-green-600" : "bg-brand-red ring-brand-red") : "bg-white ring-white") : "ring-gray-300"
                          }`}
                        >
                          {selected && <span className={`h-2 w-2 rounded-full ${submitted ? "bg-white" : "bg-gray-900"}`} />}
                        </span>
                        <span className="flex-1">{option}</span>
                        {submitted && isAnswer && <i className="fa-solid fa-check text-green-700" aria-label={t.correct} />}
                        {submitted && selected && !isAnswer && <i className="fa-solid fa-xmark text-brand-red" aria-label={t.incorrect} />}
                      </label>
                    );
                  })}
                </div>
              </fieldset>
              {submitted && (
                <div className={`mt-4 rounded-lg p-4 text-sm leading-6 sm:ms-10 ${right ? "bg-green-50 text-gray-800" : "bg-gray-50 text-gray-800"}`}>
                  <p className={`font-bold ${right ? "text-green-700" : "text-brand-red"}`}>
                    {right ? t.correct : `${t.incorrect} — ${t.goodAnswer} ${question.options[question.answer]}`}
                  </p>
                  {question.explanation && <p className="mt-1">{question.explanation}</p>}
                </div>
              )}
            </li>
          );
        })}
      </ol>

      {!submitted && (
        <div className="mt-6 flex flex-wrap items-center gap-4">
          <button
            type="button"
            onClick={submit}
            disabled={answeredCount < quiz.length}
            className={`inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-bold text-white transition ${
              answeredCount < quiz.length ? "cursor-not-allowed bg-gray-700 text-white/70" : "bg-brand-red shadow-md shadow-brand-red/25 hover:-translate-y-0.5"
            }`}
          >
            <i className="fa-solid fa-check-double text-xs" aria-hidden="true" />
            {t.submit}
          </button>
          {answeredCount < quiz.length && <p className="text-sm text-gray-500">{t.answerAll}</p>}
        </div>
      )}
    </div>
  );
}

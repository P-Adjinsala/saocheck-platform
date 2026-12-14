import type { ReactNode } from "react";
import { Field, inputCls } from "../../../components/editor/EditorFields";
import { useTr } from "../../../components/editor/useTr";
import type { CourseExtrasData } from "../../../services/editorial";
import { emptyQuestion } from "./model";

/*
 * Champs du « parcours de formation » d'un cours EMI dans l'éditeur complet :
 * fiche pédagogique, objectifs et quiz final (questions à choix unique, avec explication).
 * Les textes longs (évaluation pratique, conclusion, guide du formateur) utilisent l'éditeur riche.
 */

type Course = CourseExtrasData;
type Patch = (course: Partial<Course>) => void;

export function SheetFields({ course, patch }: { course: Course; patch: Patch }) {
  const tr = useTr();
  const sheet = course.sheet;
  const set = (values: Partial<Course["sheet"]>) => patch({ sheet: { ...sheet, ...values } });
  const line = (key: Exclude<keyof Course["sheet"], "competence">, label: string, placeholder: string) => (
    <Field label={label}>
      <input value={sheet[key]} onChange={(e) => set({ [key]: e.target.value })} placeholder={placeholder} maxLength={key === "duration" ? 60 : 500} className={inputCls} />
    </Field>
  );
  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        {line("domain", tr("editor.course.domain", "Domaine"), "Éducation aux médias et à l'information")}
        {line("level", tr("editor.course.level", "Niveau"), tr("editor.course.levelPh", "Débutant à intermédiaire"))}
        {line("duration", tr("editor.course.duration", "Durée indicative"), tr("editor.course.durationPh", "4 à 6 heures"))}
        {line("modality", tr("editor.course.modality", "Modalité"), tr("editor.course.modalityPh", "Présentiel ou à distance"))}
      </div>
      {line("audience", tr("editor.course.audience", "Public cible"), tr("editor.course.audiencePh", "Tous publics"))}
      <Field label={tr("editor.course.competence", "Compétence générale visée")}>
        <textarea value={sheet.competence} onChange={(e) => set({ competence: e.target.value })} rows={3} maxLength={2000} className={`${inputCls} resize-y`} />
      </Field>
    </div>
  );
}

export function ObjectivesField({ course, patch }: { course: Course; patch: Patch }) {
  const tr = useTr();
  return (
    <Field label={tr("editor.course.objectives", "Objectifs pédagogiques")} hint={tr("editor.course.objectivesHint", "Un objectif par ligne, commençant par un verbe d'action (définir, distinguer, vérifier…).")}>
      <textarea
        value={course.objectives.join("\n")}
        onChange={(e) => patch({ objectives: e.target.value.split("\n") })}
        rows={Math.max(4, course.objectives.length + 1)}
        className={`${inputCls} resize-y`}
      />
    </Field>
  );
}

function Small({ label, icon, onClick, disabled, danger }: { label: string; icon: string; onClick: () => void; disabled?: boolean; danger?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      title={label}
      className={`flex h-8 w-8 items-center justify-center rounded-full text-gray-400 transition disabled:opacity-30 ${danger ? "hover:bg-brand-light hover:text-brand-red" : "hover:bg-gray-100 hover:text-gray-900"}`}
    >
      <i className={`fa-solid ${icon} text-xs`} aria-hidden="true" />
    </button>
  );
}

export function QuizEditor({ course, patch, children }: { course: Course; patch: Patch; children?: ReactNode }) {
  const tr = useTr();
  const quiz = course.quiz;
  const setQuestion = (index: number, values: Partial<Course["quiz"][number]>) => patch({ quiz: quiz.map((q, i) => (i === index ? { ...q, ...values } : q)) });
  const move = (index: number, offset: number) => {
    const next = [...quiz];
    const [moved] = next.splice(index, 1);
    next.splice(index + offset, 0, moved);
    patch({ quiz: next });
  };

  return (
    <div className="space-y-4">
      <Field label={tr("editor.course.passScore", "Score minimal pour l'attestation (%)")} hint={tr("editor.course.passScoreHint", "Entre 50 et 100 %. Au-dessus, l'apprenant peut télécharger son attestation de fin de formation.")}>
        <input
          type="number"
          min={50}
          max={100}
          step={5}
          value={course.passScore}
          onChange={(e) => patch({ passScore: Math.min(100, Math.max(50, Number(e.target.value) || 80)) })}
          className={`${inputCls} w-32`}
        />
      </Field>

      <ol className="space-y-3">
        {quiz.map((question, index) => (
          <li key={index} className="rounded-xl bg-gray-50 p-4 ring-1 ring-gray-200">
            <div className="flex items-center gap-2">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-gray-900 text-xs font-bold text-white">{index + 1}</span>
              <p className="flex-1 text-xs font-bold uppercase tracking-wider text-gray-400">{tr("editor.course.question", "Question")}</p>
              <Small label={tr("editor.moveUp", "Monter")} icon="fa-arrow-up" disabled={index === 0} onClick={() => move(index, -1)} />
              <Small label={tr("editor.moveDown", "Descendre")} icon="fa-arrow-down" disabled={index === quiz.length - 1} onClick={() => move(index, 1)} />
              <Small label={tr("editor.course.removeQuestion", "Supprimer la question")} icon="fa-trash-can" danger onClick={() => patch({ quiz: quiz.filter((_, i) => i !== index) })} />
            </div>
            <textarea
              value={question.question}
              onChange={(e) => setQuestion(index, { question: e.target.value })}
              rows={2}
              maxLength={2000}
              placeholder={tr("editor.course.questionPh", "Énoncé de la question")}
              aria-label={tr("editor.course.question", "Question")}
              className={`${inputCls} mt-3 resize-y font-semibold`}
            />
            <p className="mt-3 text-xs font-semibold text-gray-500">{tr("editor.course.options", "Propositions — cochez la bonne réponse")}</p>
            <div className="mt-2 space-y-2">
              {question.options.map((option, optionIndex) => (
                <div key={optionIndex} className="flex items-center gap-2">
                  <input
                    type="radio"
                    name={`quiz-${index}`}
                    checked={question.answer === optionIndex}
                    onChange={() => setQuestion(index, { answer: optionIndex })}
                    aria-label={tr("editor.course.isAnswer", "Bonne réponse")}
                    className="h-4 w-4 accent-brand-red"
                  />
                  <input
                    value={option}
                    onChange={(e) => setQuestion(index, { options: question.options.map((o, i) => (i === optionIndex ? e.target.value : o)) })}
                    maxLength={500}
                    placeholder={`${tr("editor.course.option", "Proposition")} ${optionIndex + 1}`}
                    className={`${inputCls} py-2 ${question.answer === optionIndex ? "ring-2 ring-green-600/40" : ""}`}
                  />
                  <Small
                    label={tr("editor.course.removeOption", "Retirer la proposition")}
                    icon="fa-xmark"
                    danger
                    disabled={question.options.length <= 2}
                    onClick={() =>
                      setQuestion(index, {
                        options: question.options.filter((_, i) => i !== optionIndex),
                        answer: question.answer === optionIndex ? 0 : question.answer > optionIndex ? question.answer - 1 : question.answer,
                      })
                    }
                  />
                </div>
              ))}
            </div>
            {question.options.length < 6 && (
              <button
                type="button"
                onClick={() => setQuestion(index, { options: [...question.options, ""] })}
                className="mt-2 inline-flex items-center gap-1.5 text-xs font-bold text-gray-500 hover:text-gray-900"
              >
                <i className="fa-solid fa-plus" aria-hidden="true" />
                {tr("editor.course.addOption", "Ajouter une proposition")}
              </button>
            )}
            <textarea
              value={question.explanation}
              onChange={(e) => setQuestion(index, { explanation: e.target.value })}
              rows={2}
              maxLength={2000}
              placeholder={tr("editor.course.explanationPh", "Explication affichée après la réponse (pourquoi c'est la bonne réponse)")}
              aria-label={tr("editor.course.explanation", "Explication")}
              className={`${inputCls} mt-3 resize-y`}
            />
          </li>
        ))}
      </ol>
      {quiz.length < 30 && (
        <button
          type="button"
          onClick={() => patch({ quiz: [...quiz, emptyQuestion()] })}
          className="flex w-full items-center justify-center gap-2 rounded-xl border-2 border-dashed border-gray-200 py-4 text-sm font-bold text-gray-500 transition hover:border-gray-900 hover:text-gray-900"
        >
          <i className="fa-solid fa-plus" aria-hidden="true" />
          {tr("editor.course.addQuestion", "Ajouter une question")}
        </button>
      )}
      {children}
    </div>
  );
}

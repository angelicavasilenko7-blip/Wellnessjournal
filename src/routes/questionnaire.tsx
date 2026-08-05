import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState, useMemo, useEffect } from "react";
import { getTemplateById, getQuestionsForTemplate } from "~/data/templates";
import { generateJournal } from "~/server-fns/generate";
import { trackEvent } from "~/lib/analytics";
import type { QuestionnaireAnswer } from "~/types";

interface QuestionnaireSearch {
  template: string;
}

export const Route = createFileRoute("/questionnaire")({
  validateSearch: (search: Record<string, unknown>): QuestionnaireSearch => {
    return {
      template: typeof search.template === "string" ? search.template : "general-wellness",
    };
  },
  component: QuestionnairePage,
});

const QUESTIONS_PER_STEP = 3;

function QuestionnairePage() {
  const { template: templateId } = Route.useSearch();
  const template = getTemplateById(templateId);
  const allQuestions = useMemo(() => getQuestionsForTemplate(templateId), [templateId]);
  const navigate = useNavigate();

  const [currentStep, setCurrentStep] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const totalSteps = Math.ceil(allQuestions.length / QUESTIONS_PER_STEP);
  const isLastStep = currentStep === totalSteps - 1;
  const isReviewStep = currentStep === totalSteps;

  // Analytics: questionnaire started (fires once per template chosen)
  useEffect(() => {
    trackEvent("questionnaire_start", { template_id: templateId });
  }, [templateId]);

  const currentQuestions = allQuestions.slice(
    currentStep * QUESTIONS_PER_STEP,
    (currentStep + 1) * QUESTIONS_PER_STEP,
  );

  const progressPercent = Math.round(((currentStep + 1) / (totalSteps + 1)) * 100);

  const handleAnswer = (questionId: string, value: string) => {
    setAnswers((prev) => ({ ...prev, [questionId]: value }));
  };

  const handleNext = () => {
    if (isLastStep) {
      setCurrentStep(totalSteps); // go to review
    } else {
      setCurrentStep((s) => Math.min(s + 1, totalSteps));
    }
  };

  const handleBack = () => {
    if (isReviewStep) {
      setCurrentStep(totalSteps - 1);
    } else {
      setCurrentStep((s) => Math.max(s - 1, 0));
    }
  };

  const canAdvance = () => {
    if (isReviewStep) return true;
    return currentQuestions.every((q) => {
      const a = answers[q.id];
      return a !== undefined && a.trim() !== "";
    });
  };

  const handleSubmit = async () => {
    const answerList: QuestionnaireAnswer[] = allQuestions.map((q) => ({
      questionId: q.id,
      answer: answers[q.id] ?? "",
    }));

    setSubmitting(true);
    setSubmitError(null);
    try {
      const res = await generateJournal({ data: { templateId, answers: answerList } });
      if (res.success && res.journalId) {
        trackEvent("questionnaire_completed", { template_id: templateId });
        navigate({ to: "/journal", search: { id: res.journalId } });
      } else {
        setSubmitError("Something went wrong generating your journal. Please try again.");
      }
    } catch {
      setSubmitError("We couldn't reach the server. Please check your connection and try again.");
    } finally {
      setSubmitting(false);
    }
  };

  if (!template) {
    return (
      <main className="flex min-h-[60vh] flex-col items-center justify-center px-6">
        <h1 className="text-2xl font-bold">Template not found</h1>
        <p className="mt-2 text-gray-600 dark:text-gray-400">
          The template &ldquo;{templateId}&rdquo; doesn&apos;t exist.
        </p>
        <Link to="/templates" className="mt-6 text-indigo-600 underline">
          ← Back to templates
        </Link>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-2xl px-6 py-12 sm:py-20">
      {/* Header */}
      <div className="mb-10">
        <div className="flex items-center gap-3">
          <span className="text-2xl">{template.emoji}</span>
          <div>
            <h1 className="text-2xl font-bold">{template.name} Journal</h1>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              {isReviewStep
                ? "Review your answers"
                : `Step ${currentStep + 1} of ${totalSteps}`}
            </p>
          </div>
        </div>

        {/* Progress bar */}
        {!isReviewStep && (
          <div className="mt-6 h-2 w-full overflow-hidden rounded-full bg-gray-200 dark:bg-gray-700">
            <div
              className="relative h-full rounded-full bg-indigo-600 transition-[width] duration-500 ease-in-out"
              style={{ width: `${progressPercent}%` }}
            >
              <div className="animate-shimmer absolute inset-0 rounded-full" />
            </div>
          </div>
        )}
      </div>

      {/* Review step */}
      {isReviewStep && (
        <div className="animate-fade-in space-y-6">
          <h2 className="text-lg font-semibold">Review your answers</h2>
          {allQuestions.map((q) => (
            <div
              key={q.id}
              className="rounded-xl border border-gray-200 bg-gray-50 p-4 dark:border-gray-700 dark:bg-gray-800"
            >
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
                {q.text}
              </p>
              <p className="mt-1 text-gray-900 dark:text-white">
                {answers[q.id] || "—"}
              </p>
            </div>
          ))}

          {submitError && (
            <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-800 dark:bg-red-950 dark:text-red-300">
              {submitError}
            </div>
          )}
          <div className="flex gap-4 pt-4">
            <button
              onClick={handleBack}
              className="rounded-full border-2 border-gray-300 px-6 py-2.5 font-medium text-gray-700 transition-colors hover:bg-gray-50 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-800"
            >
              ← Back
            </button>
            <button
              onClick={() => void handleSubmit()}
              disabled={submitting}
              className="flex-1 rounded-full bg-indigo-600 px-6 py-2.5 font-semibold text-white transition-colors hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? "Creating Your Journal…" : "Generate My Journal"}
            </button>
          </div>
        </div>
      )}

      {/* Question steps */}
      {!isReviewStep && (
        <div className="animate-fade-in space-y-8" key={currentStep}>
          {currentQuestions.map((q) => (
            <QuestionField
              key={q.id}
              question={q}
              value={answers[q.id] ?? ""}
              onChange={(v) => handleAnswer(q.id, v)}
            />
          ))}

          <div className="flex gap-4 pt-4">
            {currentStep > 0 && (
              <button
                onClick={handleBack}
                className="rounded-full border-2 border-gray-300 px-6 py-2.5 font-medium text-gray-700 transition-colors hover:bg-gray-50 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-800"
              >
                ← Back
              </button>
            )}
            <button
              onClick={handleNext}
              disabled={!canAdvance()}
              className="flex-1 rounded-full bg-indigo-600 px-6 py-2.5 font-semibold text-white transition-colors hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isLastStep ? "Review Answers" : "Next →"}
            </button>
          </div>
        </div>
      )}
    </main>
  );
}

function QuestionField({
  question,
  value,
  onChange,
}: {
  question: { id: string; text: string; type: string; options?: string[]; placeholder?: string };
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <div>
      <label className="block text-sm font-semibold text-gray-900 dark:text-white">
        {question.text}
      </label>

      {question.type === "textarea" && (
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={question.placeholder}
          rows={4}
          className="mt-2 w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-gray-900 placeholder-gray-400 transition-colors focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200 dark:border-gray-600 dark:bg-gray-800 dark:text-white dark:placeholder-gray-500 dark:focus:border-indigo-400 dark:focus:ring-indigo-800"
        />
      )}

      {question.type === "text" && (
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={question.placeholder}
          className="mt-2 w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-gray-900 placeholder-gray-400 transition-colors focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200 dark:border-gray-600 dark:bg-gray-800 dark:text-white dark:placeholder-gray-500 dark:focus:border-indigo-400 dark:focus:ring-indigo-800"
        />
      )}

      {question.type === "select" && question.options && (
        <div className="mt-2 grid gap-2 sm:grid-cols-2">
          {question.options.map((opt) => (
            <button
              key={opt}
              type="button"
              onClick={() => onChange(opt)}
              className={`rounded-xl border px-4 py-3 text-left text-sm transition-colors ${
                value === opt
                  ? "border-indigo-600 bg-indigo-50 text-indigo-700 dark:border-indigo-400 dark:bg-indigo-950 dark:text-indigo-300"
                  : "border-gray-300 bg-white text-gray-700 hover:border-gray-400 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-300 dark:hover:border-gray-500"
              }`}
            >
              {opt}
            </button>
          ))}
        </div>
      )}

      {question.type === "scale" && question.options && (
        <div className="mt-2 flex flex-wrap gap-2">
          {question.options.map((opt) => (
            <button
              key={opt}
              type="button"
              onClick={() => onChange(opt)}
              className={`flex h-11 w-11 items-center justify-center rounded-full text-sm font-medium transition-colors ${
                value === opt
                  ? "bg-indigo-600 text-white"
                  : "border border-gray-300 bg-white text-gray-700 hover:border-gray-400 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-300 dark:hover:border-gray-500"
              }`}
            >
              {opt}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

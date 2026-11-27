"use client";

import { useState } from "react";

type Question = {
  id: string;
  prompt: string;
  choices: string[];
  explanation?: string | null;
  correctIndex?: number;
};

export function QuizTaker({
  courseId,
  assessmentId,
  questions,
  showAnswers,
}: {
  courseId: string;
  assessmentId: string;
  questions: Question[];
  showAnswers?: boolean;
}) {
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [result, setResult] = useState<{
    score: number;
    details: { questionId: string; correct: boolean; selectedIndex: number }[];
    explanations: Record<string, string | null>;
    correctIndexes: Record<string, number>;
  } | null>(null);
  const [loading, setLoading] = useState(false);

  async function submit() {
    setLoading(true);
    const res = await fetch(
      `/api/courses/${courseId}/assessments/${assessmentId}/submit`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ answers }),
      }
    );
    const data = await res.json();
    setLoading(false);
    if (res.ok) setResult(data);
  }

  return (
    <div className="space-y-6">
      {questions.map((q, i) => {
        const detail = result?.details.find((d) => d.questionId === q.id);
        return (
          <fieldset
            key={q.id}
            className="border border-[var(--border)] bg-[var(--surface)] p-5"
          >
            <legend className="px-1 text-sm font-semibold text-[var(--ink)]">
              {i + 1}. {q.prompt}
            </legend>
            <div className="mt-3 space-y-2">
              {q.choices.map((choice, idx) => {
                const selected = answers[q.id] === idx;
                let ring = "";
                if (result && detail) {
                  if (idx === result.correctIndexes[q.id])
                    ring = "border-[var(--success)] bg-green-50";
                  else if (selected && !detail.correct)
                    ring = "border-[var(--danger)] bg-red-50";
                }
                return (
                  <label
                    key={idx}
                    className={`flex cursor-pointer items-start gap-2 rounded-md border border-transparent px-2 py-1.5 text-sm ${ring} ${
                      selected && !result ? "bg-[var(--teal-50)]" : ""
                    }`}
                  >
                    <input
                      type="radio"
                      name={q.id}
                      checked={selected}
                      disabled={!!result}
                      onChange={() =>
                        setAnswers((a) => ({ ...a, [q.id]: idx }))
                      }
                      className="mt-1"
                    />
                    <span>{choice}</span>
                  </label>
                );
              })}
            </div>
            {result && result.explanations[q.id] && (
              <p className="mt-3 text-sm text-[var(--muted)]">
                {result.explanations[q.id]}
              </p>
            )}
            {showAnswers && q.correctIndex !== undefined && !result && (
              <p className="mt-2 text-xs text-[var(--muted)]">
                Correct index (instructor): {q.correctIndex}
              </p>
            )}
          </fieldset>
        );
      })}

      {!result ? (
        <button
          type="button"
          className="btn-primary"
          onClick={submit}
          disabled={
            loading || Object.keys(answers).length < questions.length
          }
        >
          {loading ? "Submitting…" : "Submit quiz"}
        </button>
      ) : (
        <div className="border border-[var(--border)] bg-[var(--surface)] p-5">
          <p className="font-display text-2xl font-semibold text-[var(--teal-800)]">
            Score: {result.score}%
          </p>
          <button
            type="button"
            className="btn-secondary mt-4"
            onClick={() => {
              setResult(null);
              setAnswers({});
            }}
          >
            Try again
          </button>
        </div>
      )}
    </div>
  );
}

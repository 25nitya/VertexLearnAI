export type ScoredAnswer = {
  questionId: string;
  selectedIndex: number;
  correct: boolean;
};

export function scoreQuiz(
  questions: { id: string; correctIndex: number }[],
  answers: Record<string, number>
): { score: number; details: ScoredAnswer[] } {
  if (questions.length === 0) {
    return { score: 0, details: [] };
  }

  const details: ScoredAnswer[] = questions.map((q) => {
    const selectedIndex = answers[q.id] ?? -1;
    return {
      questionId: q.id,
      selectedIndex,
      correct: selectedIndex === q.correctIndex,
    };
  });

  const correctCount = details.filter((d) => d.correct).length;
  const score = Math.round((correctCount / questions.length) * 100);

  return { score, details };
}

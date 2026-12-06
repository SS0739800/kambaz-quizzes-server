const normalize = (text) =>
  String(text ?? "")
    .trim()
    .replace(/\s+/g, " ")
    .toLowerCase();

const isCorrect = (question, answer) => {
  if (answer === undefined || answer === null) return false;
  if (question.type === "TRUE_FALSE") return answer === question.correctAnswer;
  if (question.type === "FILL_IN_BLANK") {
    const given = normalize(answer);
    return given !== "" && (question.possibleAnswers ?? []).some((a) => normalize(a) === given);
  }
  return (question.choices ?? []).some((c) => c._id === answer && c.isCorrect);
};

export default function gradeQuiz(quiz, answers = {}) {
  const results = quiz.questions.map((question) => {
    const correct = isCorrect(question, answers[question._id]);
    return {
      question: question._id,
      correct,
      points: correct ? question.points ?? 0 : 0,
    };
  });
  const score = results.reduce((sum, r) => sum + r.points, 0);
  const total = quiz.questions.reduce((sum, q) => sum + (q.points ?? 0), 0);
  return { answers, results, score, total };
}

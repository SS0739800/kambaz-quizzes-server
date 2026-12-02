import { v4 as uuidv4 } from "uuid";

export default function AttemptsDao(db) {
  const findAttemptsForQuiz = (quizId, userId) =>
    db.attempts.filter((attempt) => attempt.quiz === quizId && attempt.user === userId);

  const createAttempt = (attempt) => {
    const created = { ...attempt, _id: uuidv4(), submittedAt: new Date().toISOString() };
    db.attempts = [...db.attempts, created];
    return created;
  };

  return { findAttemptsForQuiz, createAttempt };
}

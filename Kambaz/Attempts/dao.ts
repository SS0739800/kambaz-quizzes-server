import { v4 as uuidv4 } from "uuid";
import model from "./model";

export default function AttemptsDao() {
  const findAttemptsForQuiz = (quizId, userId) =>
    model.find({ quiz: quizId, user: userId }).sort({ attempt: 1 });

  const createAttempt = (attempt) =>
    model.create({ ...attempt, _id: uuidv4(), submittedAt: new Date() });

  const deleteAttemptsForQuiz = (quizId) => model.deleteMany({ quiz: quizId });

  return { findAttemptsForQuiz, createAttempt, deleteAttemptsForQuiz };
}

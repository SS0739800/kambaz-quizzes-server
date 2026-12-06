// Quizzes are stored in the MongoDB "quizzes" collection, with questions inside each quiz.
import { v4 as uuidv4 } from "uuid";
import model from "./model";

export default function QuizzesDao() {
  const findQuizzesForCourse = (courseId) => model.find({ course: courseId });

  const findQuizById = (quizId) => model.findById(quizId);

  // New quizzes get the default settings from the schema
  const createQuiz = (courseId) => model.create({ _id: uuidv4(), course: courseId });

  const updateQuiz = (quizId, updates) => {
    const { _id, course, ...rest } = updates; // never change the id or course
    return model.findByIdAndUpdate(quizId, { $set: rest }, { new: true });
  };

  const deleteQuiz = (quizId) => model.deleteOne({ _id: quizId });

  return { findQuizzesForCourse, findQuizById, createQuiz, updateQuiz, deleteQuiz };
}

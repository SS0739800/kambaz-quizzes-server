
// Uses the in-memory db, same style as Kambaz/Assignments/dao.ts.
// When the team adds MongoDB, only this file needs to change.
import { v4 as uuidv4 } from "uuid";

// Default settings for a new quiz (from the project requirements)
const defaultQuiz = {
  title: "Unnamed Quiz",
  description: "",
  published: false,
  quizType: "GRADED_QUIZ",
  assignmentGroup: "QUIZZES",
  shuffleAnswers: true,
  timeLimit: 20,
  multipleAttempts: false,
  howManyAttempts: 1,
  showCorrectAnswers: "After submission",
  accessCode: "",
  oneQuestionAtATime: true,
  webcamRequired: false,
  lockQuestionsAfterAnswering: false,
  dueDate: "",
  availableDate: "",
  untilDate: "",
  questions: [],
};

export default function QuizzesDao(db) {
  const findQuizzesForCourse = (courseId) =>
    db.quizzes.filter((quiz) => quiz.course === courseId);

  const findQuizById = (quizId) => db.quizzes.find((quiz) => quiz._id === quizId);

  const createQuiz = (courseId) => {
    const created = { ...defaultQuiz, questions: [], _id: uuidv4(), course: courseId };
    db.quizzes = [...db.quizzes, created];
    return created;
  };

  const updateQuiz = (quizId, updates) => {
    const quiz = db.quizzes.find((item) => item._id === quizId);
    if (!quiz) return null;
    const { _id, course, ...rest } = updates; // never change the id or course
    Object.assign(quiz, rest);
    return quiz;
  };

  const deleteQuiz = (quizId) => {
    db.quizzes = db.quizzes.filter((item) => item._id !== quizId);
  };

  return { findQuizzesForCourse, findQuizById, createQuiz, updateQuiz, deleteQuiz };
}
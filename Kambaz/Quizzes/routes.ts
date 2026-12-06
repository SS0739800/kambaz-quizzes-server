import QuizzesDao from "./dao";
import AttemptsDao from "../Attempts/dao";

// Match this to the role name in Kambaz/Database/users.json
const isFaculty = (user) => user && user.role === "FACULTY";

export default function QuizRoutes(app) {
  const dao = QuizzesDao();
  const attemptsDao = AttemptsDao();

  // List quizzes for a course (students only get published ones)
  const findQuizzesForCourse = async (req, res) => {
    const quizzes = await dao.findQuizzesForCourse(req.params.courseId);
    const user = req.session["currentUser"];
    res.json(isFaculty(user) ? quizzes : quizzes.filter((quiz) => quiz.published));
  };

  // Create a new quiz with default settings (faculty only)
  const createQuizForCourse = async (req, res) => {
    if (!isFaculty(req.session["currentUser"])) return res.sendStatus(403);
    res.json(await dao.createQuiz(req.params.courseId));
  };

  // Get one quiz with its questions
  const findQuizById = async (req, res) => {
    const quiz = await dao.findQuizById(req.params.quizId);
    if (!quiz) return res.sendStatus(404);
    res.json(quiz);
  };

  // Update a quiz: details, publish, or questions (faculty only)
  const updateQuiz = async (req, res) => {
    if (!isFaculty(req.session["currentUser"])) return res.sendStatus(403);
    const updated = await dao.updateQuiz(req.params.quizId, req.body);
    if (!updated) return res.sendStatus(404);
    res.json(updated);
  };

  // Delete a quiz and its attempts (faculty only)
  const deleteQuiz = async (req, res) => {
    if (!isFaculty(req.session["currentUser"])) return res.sendStatus(403);
    await attemptsDao.deleteAttemptsForQuiz(req.params.quizId);
    await dao.deleteQuiz(req.params.quizId);
    res.sendStatus(200);
  };

  app.get("/api/courses/:courseId/quizzes", findQuizzesForCourse);
  app.post("/api/courses/:courseId/quizzes", createQuizForCourse);
  app.get("/api/quizzes/:quizId", findQuizById);
  app.put("/api/quizzes/:quizId", updateQuiz);
  app.delete("/api/quizzes/:quizId", deleteQuiz);
}

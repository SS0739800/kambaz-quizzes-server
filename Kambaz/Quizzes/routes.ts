
// Register in index.ts:  import QuizRoutes from "./Kambaz/Quizzes/routes";  then  QuizRoutes(app, db);
import QuizzesDao from "./dao";

// Match this to the role name in Kambaz/Database/users.json
const isFaculty = (user) => user && user.role === "FACULTY";

export default function QuizRoutes(app, db) {
  const dao = QuizzesDao(db);

  // List quizzes for a course (students only get published ones)
  const findQuizzesForCourse = (req, res) => {
    const quizzes = dao.findQuizzesForCourse(req.params.courseId);
    const user = req.session["currentUser"];
    res.json(isFaculty(user) ? quizzes : quizzes.filter((quiz) => quiz.published));
  };

  // Create a new quiz with default settings (faculty only)
  const createQuizForCourse = (req, res) => {
    if (!isFaculty(req.session["currentUser"])) return res.sendStatus(403);
    res.json(dao.createQuiz(req.params.courseId));
  };

  // Get one quiz with its questions
  const findQuizById = (req, res) => {
    const quiz = dao.findQuizById(req.params.quizId);
    if (!quiz) return res.sendStatus(404);
    res.json(quiz);
  };

  // Update a quiz: details, publish, or questions (faculty only)
  const updateQuiz = (req, res) => {
    if (!isFaculty(req.session["currentUser"])) return res.sendStatus(403);
    const updated = dao.updateQuiz(req.params.quizId, req.body);
    if (!updated) return res.sendStatus(404);
    res.json(updated);
  };

  // Delete a quiz (faculty only)
  const deleteQuiz = (req, res) => {
    if (!isFaculty(req.session["currentUser"])) return res.sendStatus(403);
    dao.deleteQuiz(req.params.quizId);
    res.sendStatus(200);
  };

  app.get("/api/courses/:courseId/quizzes", findQuizzesForCourse);
  app.post("/api/courses/:courseId/quizzes", createQuizForCourse);
  app.get("/api/quizzes/:quizId", findQuizById);
  app.put("/api/quizzes/:quizId", updateQuiz);
  app.delete("/api/quizzes/:quizId", deleteQuiz);
}
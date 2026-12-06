import AttemptsDao from "./dao";
import QuizzesDao from "../Quizzes/dao";
import gradeQuiz from "./grade";

const isFaculty = (user) => user && user.role === "FACULTY";
const allowedAttempts = (quiz) => (quiz.multipleAttempts ? quiz.howManyAttempts ?? 1 : 1);

export default function AttemptRoutes(app) {
  const dao = AttemptsDao();
  const quizzesDao = QuizzesDao();

  const findMyAttempts = async (req, res) => {
    const user = req.session["currentUser"];
    if (!user) return res.sendStatus(401);
    res.json(await dao.findAttemptsForQuiz(req.params.quizId, user._id));
  };

  const submitAttempt = async (req, res) => {
    const user = req.session["currentUser"];
    if (!user) return res.sendStatus(401);
    const quiz = await quizzesDao.findQuizById(req.params.quizId);
    if (!quiz || (!quiz.published && !isFaculty(user))) return res.sendStatus(404);
    if (quiz.accessCode && req.body.accessCode !== quiz.accessCode) {
      return res.status(403).json({ message: "Wrong access code" });
    }
    const previous = await dao.findAttemptsForQuiz(quiz._id, user._id);
    if (previous.length >= allowedAttempts(quiz)) {
      return res.status(403).json({ message: "No attempts left for this quiz" });
    }
    const graded = gradeQuiz(quiz, req.body.answers);
    const attempt = await dao.createAttempt({
      ...graded,
      quiz: quiz._id,
      course: quiz.course,
      user: user._id,
      attempt: previous.length + 1,
    });
    res.json(attempt);
  };

  const previewAttempt = async (req, res) => {
    if (!isFaculty(req.session["currentUser"])) return res.sendStatus(403);
    const quiz = await quizzesDao.findQuizById(req.params.quizId);
    if (!quiz) return res.sendStatus(404);
    res.json(gradeQuiz(quiz, req.body.answers));
  };

  app.get("/api/quizzes/:quizId/attempts", findMyAttempts);
  app.post("/api/quizzes/:quizId/attempts", submitAttempt);
  app.post("/api/quizzes/:quizId/preview", previewAttempt);
}

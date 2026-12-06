import mongoose from "mongoose";

const attemptSchema = new mongoose.Schema(
  {
    _id: String,
    quiz: { type: String, ref: "QuizModel" },
    course: { type: String, ref: "CourseModel" },
    user: { type: String, ref: "UserModel" },
    attempt: Number,
    answers: { type: mongoose.Schema.Types.Mixed, default: {} },
    results: [{ _id: false, question: String, correct: Boolean, points: Number }],
    score: Number,
    total: Number,
    submittedAt: Date,
  },
  { collection: "attempts", minimize: false },
);

export default attemptSchema;

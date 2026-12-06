import mongoose from "mongoose";
import model from "./model";

export default function Lab6(app) {
  const connectionStatus = (req, res) => {
    if (!process.env.DATABASE_CONNECTION_STRING) {
      res.json({
        mongo: false,
        database: "not configured",
        note: "DATABASE_CONNECTION_STRING is not set.",
      });
      return;
    }
    const { readyState, name } = mongoose.connection;
    res.json({ mongo: readyState === 1, database: name });
  };
  const findTodos = async (req, res) => {
    const { completed } = req.query;
    if (completed !== undefined) {
      const todos = await model.find({ completed: completed === "true" });
      res.json(todos);
      return;
    }
    const todos = await model.find();
    res.json(todos);
  };
  const findTodoById = async (req, res) => {
    const todo = await model.findById(req.params.id);
    res.json(todo);
  };
  const createTodo = async (req, res) => {
    const todo = await model.create(req.body);
    res.json(todo);
  };
  const updateTodo = async (req, res) => {
    const status = await model.updateOne({ _id: req.params.id }, { $set: req.body });
    res.send(status);
  };
  const deleteTodo = async (req, res) => {
    const status = await model.deleteOne({ _id: req.params.id });
    res.send(status);
  };
  app.get("/lab6/status", connectionStatus);
  app.get("/lab6/todos", findTodos);
  app.post("/lab6/todos", createTodo);
  app.get("/lab6/todos/:id", findTodoById);
  app.put("/lab6/todos/:id", updateTodo);
  app.delete("/lab6/todos/:id", deleteTodo);
}

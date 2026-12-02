# Kambaz Quizzes Server

**CS 5610 · Web Development · Fall 2026 · Final Project**

This is the Node.js and Express server for **Kambaz Quizzes**, which adds a Quizzes section to Kambaz, the course's learning management system. The server handles sign-in and sessions, and provides the API for users, courses, modules, assignments, enrollments, and quizzes.

The client (Next.js app) is in a separate repository: https://github.com/SS0739800/kambaz-quizzes-client

## Team

| Name | Section | GitHub |
| --- | --- | --- |
| Ruchira Ravindra Karle | CS 5610 · Section __ | [@ruchirakarle](https://github.com/ruchirakarle) |
| Ansh Sumeet Sarin | CS 5610 · Section __ | [@anshsarin13](https://github.com/anshsarin13) |
| Sudaiv Shailesh Shetty | CS 5610 · Section __ | [@SS0739800](https://github.com/SS0739800) |

## Links

- **Server repository:** https://github.com/SS0739800/kambaz-quizzes-server
- **Client repository:** https://github.com/SS0739800/kambaz-quizzes-client
- **Deployed API (Render):** _add after deployment_
- **Live app (Vercel):** _add after deployment_

## Tech stack

- Node.js and Express 5
- TypeScript, run with `tsx` (and `nodemon` for development)
- `express-session` for sign-in sessions
- `cors` so the client can call the server
- `dotenv` for environment variables
- `uuid` for creating ids
- Data storage: in memory for now; MongoDB to be added

## Project structure

```
index.ts                  Starts the server, sets up CORS and sessions, registers all routes
Hello.ts                  Test route
Lab5/                     Lab 5 exercises
Kambaz/
  Database/
    index.ts              In-memory data (loads the JSON files below)
    users.json
    courses.json
    modules.json
    assignments.json
    enrollments.json
    quizzes.json          Quizzes (starts empty)
  Users/                  Sign up, sign in, profile, sign out
  Courses/                Courses
  Modules/                Modules
  Assignments/            Assignments
  Enrollments/            Enrolling and unenrolling in courses
  Quizzes/
    dao.ts                Quiz data functions
    routes.ts             Quiz API routes
```

Each feature folder has a `dao.ts` (reads and changes the data) and a `routes.ts` (the HTTP routes). Every `routes.ts` is registered in `index.ts`.

## Quiz API routes

| Method | URL | Description | Who can use it |
| --- | --- | --- | --- |
| GET | `/api/courses/:courseId/quizzes` | List a course's quizzes (students get published ones only) | Everyone |
| POST | `/api/courses/:courseId/quizzes` | Create a quiz with default settings | Faculty |
| GET | `/api/quizzes/:quizId` | Get one quiz with its questions | Everyone |
| PUT | `/api/quizzes/:quizId` | Update a quiz's settings, questions, or published status | Faculty |
| DELETE | `/api/quizzes/:quizId` | Delete a quiz | Faculty |

Faculty-only routes check the signed-in user's role from the session and return `403` for anyone else.

### Attempt routes

_To be added: routes for submitting quiz answers, grading, and getting a student's latest attempt._

## A quiz looks like this

```json
{
  "_id": "a1b2c3",
  "course": "RS101",
  "title": "Q1 - HTML",
  "description": "<p>Read each question carefully.</p>",
  "published": true,
  "quizType": "GRADED_QUIZ",
  "assignmentGroup": "QUIZZES",
  "shuffleAnswers": true,
  "timeLimit": 20,
  "multipleAttempts": false,
  "howManyAttempts": 1,
  "showCorrectAnswers": "After submission",
  "accessCode": "",
  "oneQuestionAtATime": true,
  "webcamRequired": false,
  "lockQuestionsAfterAnswering": false,
  "dueDate": "2026-11-20",
  "availableDate": "2026-11-01",
  "untilDate": "2026-11-30",
  "questions": []
}
```

## Running locally

You need Node.js and npm.

```bash
git clone https://github.com/SS0739800/kambaz-quizzes-server.git
cd kambaz-quizzes-server
npm install
```

Create a `.env` file in this folder:

```
SERVER_ENV=development
CLIENT_URL=http://localhost:3000
SERVER_URL=http://localhost:4000
SESSION_SECRET=<any secret phrase>
```

Start the server:

```bash
npm run dev
```

It runs at http://localhost:4000. Opening that address in a browser shows a welcome message, which means it is working. Then start the client (see the client README) and open http://localhost:3000.

### Environment variables

| Variable | What it does |
| --- | --- |
| `SERVER_ENV` | `development` locally. Any other value turns on secure cookies for deployment. |
| `CLIENT_URL` | The client's address, allowed by CORS. Must match exactly, with no slash at the end. |
| `SERVER_URL` | The server's own address. |
| `SESSION_SECRET` | Secret used to sign session cookies. |
| `PORT` | Optional. The port to run on (default 4000). Render sets this automatically. |

## Troubleshooting

- **`EADDRINUSE: address already in use :::4000`:** another copy of the server is already running. Stop it with Ctrl + C in its terminal. On Windows you can also run `netstat -ano | findstr :4000`, then `taskkill /PID <number> /F`. If it keeps coming back, another terminal is still running `nodemon`; stop all of them with `taskkill /IM node.exe /F`.
- **`Cannot GET /api/...`:** the route isn't registered, or an old server is answering. Check the route is added in `index.ts` and restart the server.
- **Sign-in works locally but not when deployed:** check that `CLIENT_URL` on Render matches the Vercel address exactly and that `SERVER_ENV` is not `development`.

## Notes

- Data is kept in memory, so anything created (including quizzes) resets when the server restarts. When MongoDB is added, only the `dao.ts` files need to change.
- Never commit the `.env` file.

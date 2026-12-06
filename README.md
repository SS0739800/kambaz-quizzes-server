# Kambaz Quizzes – Server

CS 5610 Web Development · Fall 2026 · Section 02 · Final Project

This is the backend for our Kambaz Quizzes project. It's the Node/Express server from the labs, extended for the final with quizzes and quiz attempts. It handles sign-in and sessions, and has the API for users, courses, modules, assignments, enrollments, quizzes, and attempts. Everything is stored in MongoDB Atlas.

The frontend lives in its own repo: [kambaz-quizzes-client](https://github.com/SS0739800/kambaz-quizzes-client)

## Team

All three of us are in Section 02.

| Name | GitHub | What they worked on |
| --- | --- | --- |
| Ruchira Ravindra Karle | [@ruchirakarle](https://github.com/ruchirakarle) | Quiz routes and DAO |
| Ansh Sumeet Sarin | [@anshsarin13](https://github.com/anshsarin13) | Question editors (client side) |
| Sudaiv Shailesh Shetty | [@SS0739800](https://github.com/SS0739800) | Server setup, MongoDB, attempt routes, grading |

## Links

- Server repo: https://github.com/SS0739800/kambaz-quizzes-server
- Client repo: https://github.com/SS0739800/kambaz-quizzes-client
- Deployed API (Render): https://kambaz-quizzes-server-zxtu.onrender.com (free tier, first request can take about 50 seconds to wake up)
- Live app (Vercel): https://kambaz-quizzes-client-xi.vercel.app

## Built with

- Node.js and Express 5
- TypeScript, run with tsx (nodemon restarts it while developing)
- MongoDB Atlas with Mongoose
- express-session for keeping users signed in
- cors so the client can talk to the server
- dotenv for the `.env` settings
- uuid for ids

## Where things are

```
index.ts            sets up CORS, sessions, and the routes, then starts the server
Hello.ts            simple test route
Lab5/               Lab 5 exercises
Kambaz/
  Users/            sign up, sign in, profile, sign out
  Courses/          courses
  Modules/          modules
  Assignments/      assignments
  Enrollments/      enrolling and unenrolling
  Quizzes/
    dao.ts          quiz database calls
    routes.ts       quiz endpoints
  Attempts/
    dao.ts          attempt database calls
    routes.ts       attempt endpoints
    grade.ts        grades a set of answers against a quiz
```

Every feature folder follows the same pattern from the labs: `dao.ts` talks to MongoDB, `routes.ts` defines the endpoints, and each `routes.ts` gets registered in `index.ts`.

## Quiz endpoints

| Method | Route | What it does | Who |
| --- | --- | --- | --- |
| GET | `/api/courses/:courseId/quizzes` | quizzes for a course (students only get published ones) | everyone |
| POST | `/api/courses/:courseId/quizzes` | new quiz with default settings | faculty |
| GET | `/api/quizzes/:quizId` | one quiz with its questions | everyone |
| PUT | `/api/quizzes/:quizId` | save settings, questions, or published status | faculty |
| DELETE | `/api/quizzes/:quizId` | delete a quiz | faculty |

The faculty-only routes check the role of whoever is signed in and send back a 403 for anyone else.

## Attempt endpoints

| Method | Route | What it does | Who |
| --- | --- | --- | --- |
| GET | `/api/quizzes/:quizId/attempts` | your attempts for a quiz, oldest first, so the last one is your latest | signed in |
| POST | `/api/quizzes/:quizId/attempts` | submit answers to be graded and saved | signed in |
| POST | `/api/quizzes/:quizId/preview` | grade a faculty preview without saving it | faculty |

A few rules the submit route enforces:

- If the quiz has an access code and you send the wrong one, you get a 403 with "Wrong access code".
- You get one attempt, or the number in How Many Attempts if Multiple Attempts is on. After that you get a 403 with "No attempts left for this quiz".
- Each attempt is saved with the quiz, course, student, and attempt number, so every student's answers are stored separately.
- For fill in the blank, capital letters and extra spaces don't count against you.

## What a quiz looks like

This is roughly what comes back from `GET /api/quizzes/:quizId`:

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

The description and question text are HTML because they come from the rich text editor on the client.

## Running it locally

You'll need Node.js.

```bash
git clone https://github.com/SS0739800/kambaz-quizzes-server.git
cd kambaz-quizzes-server
npm install
```

Make a `.env` file in this folder:

```
SERVER_ENV=development
CLIENT_URL=http://localhost:3000
SERVER_URL=http://localhost:4000
SESSION_SECRET=pick-any-secret
DATABASE_CONNECTION_STRING=<ask the team for this>
```

Then:

```bash
npm run dev
```

It runs on http://localhost:4000. Opening that in a browser should show a welcome message. After that, start the client (see its README) and go to http://localhost:3000.

Our shared database already has the starter data loaded, so you don't need to run a seed.

### What the .env settings do

| Setting | What it's for |
| --- | --- |
| `SERVER_ENV` | `development` when running locally. Anything else turns on the secure cookie settings we need once it's deployed. |
| `CLIENT_URL` | the client's address, which CORS allows. It has to match exactly, with no slash at the end. |
| `SERVER_URL` | the server's own address |
| `SESSION_SECRET` | used to sign the session cookies |
| `DATABASE_CONNECTION_STRING` | the MongoDB Atlas connection string. Keep it on one line and never commit it. |
| `PORT` | optional, defaults to 4000. Render sets this for you. |

### If something goes wrong

These are the problems we actually hit:

- **`EADDRINUSE: address already in use :::4000`**: another copy of the server is still running, usually in an old terminal. On Windows, `netstat -ano | findstr :4000` shows the process ID, and `taskkill /PID <id> /F` stops it. If it keeps coming back, an old nodemon is restarting it; `taskkill /IM node.exe /F` stops every Node process (you'll need to restart the client too).
- **`Cannot GET /api/...`**: either the route isn't registered in `index.ts`, or an old copy of the server is the one answering. Check `index.ts`, then restart.
- **Can't connect to MongoDB**: the connection string probably got cut off or split across lines.
- **Sign-in works locally but not on the deployed site**: check that `CLIENT_URL` on Render matches the Vercel address exactly, and that `SERVER_ENV` isn't set to `development` there.

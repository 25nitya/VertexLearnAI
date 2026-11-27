# VertexLearn AI

AI-powered Learning Management System MVP with personalized courses, an intelligent tutor, automated assessments, and role-based dashboards.

## Stack

- Next.js (App Router) + TypeScript + Tailwind CSS
- Prisma + SQLite
- Auth.js (NextAuth v5) credentials
- OpenAI for AI tutor and quiz generation
- Recharts for instructor analytics

## Quick start

```bash
cd VertexLearnAI
npm install
cp .env.example .env   # set AUTH_SECRET; optionally OPENAI_API_KEY
npx prisma db push
npm run seed
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Demo accounts

| Role | Email | Password |
|------|-------|----------|
| Student | `student@vertexlearn.ai` | `demo1234` |
| Instructor | `instructor@vertexlearn.ai` | `demo1234` |

## Features

- **Courses** — instructors create/publish courses and lessons; students browse and enroll
- **AI Tutor** — lesson-aware chat (requires `OPENAI_API_KEY`; graceful message if unset)
- **Assessments** — MCQ quizzes with auto-grading; AI generate or manual authoring
- **Dashboards** — student progress and instructor enrollment/score analytics

## Environment

```
DATABASE_URL="file:./dev.db"
AUTH_SECRET="generate-a-long-random-string"
OPENAI_API_KEY=""
OPENAI_MODEL="gpt-4o-mini"
```

Without `OPENAI_API_KEY`, the rest of the app works; tutor/generate endpoints return a clear fallback.

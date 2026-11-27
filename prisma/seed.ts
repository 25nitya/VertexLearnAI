import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  await prisma.tutorMessage.deleteMany();
  await prisma.tutorThread.deleteMany();
  await prisma.attempt.deleteMany();
  await prisma.question.deleteMany();
  await prisma.assessment.deleteMany();
  await prisma.lessonProgress.deleteMany();
  await prisma.enrollment.deleteMany();
  await prisma.lesson.deleteMany();
  await prisma.course.deleteMany();
  await prisma.user.deleteMany();

  const passwordHash = await bcrypt.hash("demo1234", 10);

  const instructor = await prisma.user.create({
    data: {
      email: "instructor@vertexlearn.ai",
      name: "Ava Chen",
      role: "INSTRUCTOR",
      passwordHash,
    },
  });

  const student = await prisma.user.create({
    data: {
      email: "student@vertexlearn.ai",
      name: "Jordan Lee",
      role: "STUDENT",
      passwordHash,
    },
  });

  const mlCourse = await prisma.course.create({
    data: {
      title: "Intro to Machine Learning",
      description:
        "Build intuition for supervised learning, model evaluation, and practical workflows used in modern AI products.",
      published: true,
      instructorId: instructor.id,
      lessons: {
        create: [
          {
            title: "What is Machine Learning?",
            order: 1,
            content: `# What is Machine Learning?

Machine learning lets systems improve from data instead of hard-coded rules.

## Core idea
Given examples (features → labels), a model learns a function that generalizes to new examples.

## Three common paradigms
1. **Supervised learning** — labeled data (classification & regression)
2. **Unsupervised learning** — structure without labels (clustering)
3. **Reinforcement learning** — learn via rewards and feedback

## Why it matters for education
Adaptive tutors and personalized quizzes are classic supervised + retrieval patterns: predict what a learner needs next, then explain it clearly.`,
          },
          {
            title: "Features, Labels, and Datasets",
            order: 2,
            content: `# Features, Labels, and Datasets

## Features
Measurable inputs: quiz scores, time-on-task, prior knowledge tags.

## Labels
The target you want to predict: pass/fail, mastery level, next best lesson.

## Dataset hygiene
- Split into train / validation / test
- Avoid leakage (never train on the answer you are predicting)
- Check class balance for assessments

Good features beat fancy models. Start simple, measure, then iterate.`,
          },
          {
            title: "Evaluating Models",
            order: 3,
            content: `# Evaluating Models

Accuracy alone can mislead when classes are imbalanced.

## Useful metrics
- **Precision** — of predicted positives, how many were correct?
- **Recall** — of actual positives, how many did we catch?
- **F1** — harmonic mean of precision and recall
- **RMSE / MAE** — for regression targets like predicted study time

## Workflow
1. Choose a baseline (majority class or simple rule)
2. Train a simple model
3. Compare metrics on held-out data
4. Inspect errors before shipping to learners`,
          },
        ],
      },
    },
    include: { lessons: true },
  });

  const writingCourse = await prisma.course.create({
    data: {
      title: "Academic Writing with AI Feedback",
      description:
        "Learn structure, clarity, and argument — with an AI tutor that coaches instead of rewriting your essay for you.",
      published: true,
      instructorId: instructor.id,
      lessons: {
        create: [
          {
            title: "Thesis and Structure",
            order: 1,
            content: `# Thesis and Structure

A strong paper starts with a clear claim.

## Thesis checklist
- Contestable (not a mere fact)
- Specific enough to guide paragraphs
- Signals why the reader should care

## Classic structure
1. Introduction + thesis
2. Evidence paragraphs (claim → evidence → analysis)
3. Counterargument
4. Conclusion that advances the claim`,
          },
          {
            title: "Evidence and Analysis",
            order: 2,
            content: `# Evidence and Analysis

Evidence without analysis is a list. Analysis without evidence is speculation.

## Pattern
**Claim** → **Evidence** → **Warrant** (why the evidence supports the claim)

Ask: "So what?" after every quote or data point.`,
          },
          {
            title: "Revision Loops",
            order: 3,
            content: `# Revision Loops

Great writing is rewritten writing.

## AI-assisted revision
Use a tutor to:
- Spot unclear topic sentences
- Flag unsupported claims
- Suggest tighter verbs

Do **not** ask it to ghostwrite the essay. Keep your voice; tighten your reasoning.`,
          },
        ],
      },
    },
    include: { lessons: true },
  });

  const mlLessons = mlCourse.lessons.sort((a, b) => a.order - b.order);

  const assessment = await prisma.assessment.create({
    data: {
      courseId: mlCourse.id,
      lessonId: mlLessons[0]?.id,
      title: "ML Foundations Quiz",
      questions: {
        create: [
          {
            order: 1,
            prompt: "Which paradigm uses labeled examples to learn a mapping from inputs to outputs?",
            choices: JSON.stringify([
              "Unsupervised learning",
              "Supervised learning",
              "Reinforcement learning",
              "Random search",
            ]),
            correctIndex: 1,
            explanation:
              "Supervised learning trains on labeled input→output pairs.",
          },
          {
            order: 2,
            prompt: "Why can accuracy be misleading?",
            choices: JSON.stringify([
              "It is slow to compute",
              "It ignores class imbalance",
              "It requires GPUs",
              "It only works for images",
            ]),
            correctIndex: 1,
            explanation:
              "With imbalanced classes, predicting the majority class yields high accuracy but poor usefulness.",
          },
          {
            order: 3,
            prompt: "What should you establish before shipping a fancy model?",
            choices: JSON.stringify([
              "A majority-class or simple-rule baseline",
              "A production Kubernetes cluster",
              "A marketing landing page",
              "A larger embedding dimension",
            ]),
            correctIndex: 0,
            explanation:
              "Baselines tell you whether complexity is actually helping.",
          },
        ],
      },
    },
  });

  const enrollment = await prisma.enrollment.create({
    data: {
      userId: student.id,
      courseId: mlCourse.id,
    },
  });

  if (mlLessons[0]) {
    await prisma.lessonProgress.create({
      data: {
        enrollmentId: enrollment.id,
        lessonId: mlLessons[0].id,
      },
    });
  }

  await prisma.attempt.create({
    data: {
      assessmentId: assessment.id,
      userId: student.id,
      answers: JSON.stringify({}),
      score: 67,
    },
  });

  console.log("Seeded VertexLearn AI demo data");
  console.log("  instructor@vertexlearn.ai / demo1234");
  console.log("  student@vertexlearn.ai / demo1234");
  console.log(`  Courses: ${mlCourse.title}, ${writingCourse.title}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

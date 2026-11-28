import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const courses = [
  {
    title: "Intro to Machine Learning",
    description:
      "Build intuition for supervised learning, model evaluation, and practical workflows used in modern AI products.",
    lessons: [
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
  {
    title: "Academic Writing with AI Feedback",
    description:
      "Learn structure, clarity, and argument — with an AI tutor that coaches instead of rewriting your essay for you.",
    lessons: [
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
];

const quizQuestions = [
  {
    order: 1,
    prompt:
      "Which paradigm uses labeled examples to learn a mapping from inputs to outputs?",
    choices: [
      "Unsupervised learning",
      "Supervised learning",
      "Reinforcement learning",
      "Random search",
    ],
    correctIndex: 1,
    explanation:
      "Supervised learning trains on labeled input-to-output pairs.",
  },
  {
    order: 2,
    prompt: "Why can accuracy be misleading?",
    choices: [
      "It is slow to compute",
      "It ignores class imbalance",
      "It requires GPUs",
      "It only works for images",
    ],
    correctIndex: 1,
    explanation:
      "With imbalanced classes, predicting the majority class can produce high accuracy but poor usefulness.",
  },
  {
    order: 3,
    prompt:
      "What should you establish before shipping a fancy model?",
    choices: [
      "A majority-class or simple-rule baseline",
      "A production Kubernetes cluster",
      "A marketing landing page",
      "A larger embedding dimension",
    ],
    correctIndex: 0,
    explanation:
      "Baselines tell you whether complexity is actually helping.",
  },
];

async function main() {
  const instructorEmail = "nityagupta070@gmail.com";

  const instructor = await prisma.user.findUnique({
    where: { email: instructorEmail },
  });

  if (!instructor) {
    throw new Error(
      `Account ${instructorEmail} was not found. Register on the live website first, then run the seed again.`
    );
  }

  // Change only the role. Existing password and profile data are preserved.
  if (instructor.role !== "INSTRUCTOR") {
    await prisma.user.update({
      where: { email: instructorEmail },
      data: { role: "INSTRUCTOR" },
    });
  }

  console.log(`Instructor account verified: ${instructorEmail}`);

  const seededCourses: { id: string; title: string }[] = [];

  for (const courseData of courses) {
    let course = await prisma.course.findFirst({
      where: {
        title: courseData.title,
        instructorId: instructor.id,
      },
    });

    if (!course) {
      course = await prisma.course.create({
        data: {
          title: courseData.title,
          description: courseData.description,
          published: true,
          instructorId: instructor.id,
        },
      });
      console.log(`Created course: ${course.title}`);
    } else {
      console.log(`Course already exists: ${course.title}`);
    }

    for (const lessonData of courseData.lessons) {
      const existingLesson = await prisma.lesson.findFirst({
        where: {
          courseId: course.id,
          order: lessonData.order,
        },
      });

      if (!existingLesson) {
        await prisma.lesson.create({
          data: {
            ...lessonData,
            courseId: course.id,
          },
        });
        console.log(`  Created lesson: ${lessonData.title}`);
      } else {
        console.log(`  Lesson already exists: ${lessonData.title}`);
      }
    }

    seededCourses.push(course);
  }

  const mlCourse = seededCourses.find(
    (course) => course.title === "Intro to Machine Learning"
  );

  if (!mlCourse) {
    throw new Error("Machine Learning course could not be found.");
  }

  const firstLesson = await prisma.lesson.findFirst({
    where: { courseId: mlCourse.id, order: 1 },
  });

  let assessment = await prisma.assessment.findFirst({
    where: {
      courseId: mlCourse.id,
      title: "ML Foundations Quiz",
    },
  });

  if (!assessment) {
    assessment = await prisma.assessment.create({
      data: {
        courseId: mlCourse.id,
        lessonId: firstLesson?.id,
        title: "ML Foundations Quiz",
        type: "QUIZ",
      },
    });
    console.log("Created ML Foundations Quiz");
  } else {
    if (!assessment.lessonId && firstLesson) {
      assessment = await prisma.assessment.update({
        where: { id: assessment.id },
        data: { lessonId: firstLesson.id },
      });
    }
    console.log("ML Foundations Quiz already exists");
  }

  for (const question of quizQuestions) {
    const existingQuestion = await prisma.question.findFirst({
      where: {
        assessmentId: assessment.id,
        order: question.order,
      },
    });

    if (!existingQuestion) {
      await prisma.question.create({
        data: {
          assessmentId: assessment.id,
          order: question.order,
          prompt: question.prompt,
          choices: JSON.stringify(question.choices),
          correctIndex: question.correctIndex,
          explanation: question.explanation,
        },
      });
      console.log(`  Created quiz question ${question.order}`);
    } else {
      console.log(`  Quiz question ${question.order} already exists`);
    }
  }

  console.log("\nVertexLearnAI seed completed successfully.");
  console.log("Existing users and learning records were preserved.");
  console.log("Courses: 2");
  console.log("Lessons: 6");
  console.log("Quiz questions: 3");
}

main()
  .catch((error) => {
    console.error("Seed failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

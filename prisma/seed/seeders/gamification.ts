import { randomUUID } from "crypto";
import prisma from "@/lib/prisma";
import {
  Quiz,
  QuizQuestion,
  Roadmap,
  RoadmapStep,
  Tutorial,
  User,
} from "@/generated/prisma";
import { getLevelProgressFromXp } from "@/lib/helper";
import { COIN_REWARDS, XP_REWARDS } from "@/lib/gamification";
import { lessonsForStep } from "@/lib/lessonPath";
import { seedBadges, syncAllUserBadges } from "@/lib/seedBadges";

const QUIZZES_PER_LEARNER = [1, 2, 3, 5, 8, 12, 16, 22, 30, 40, 52, 68, 68, 10];

type PlannedAnswer = {
  userQuizAttemptId: string;
  questionId: string;
  selectedOption: string;
  selectedOptions: string[];
  isCorrect: boolean;
  xpEarned: number;
};

type PlannedAttempt = {
  id: string;
  profileId: string;
  quizId: string;
  attemptNumber: number;
  isBestAttempt: boolean;
  startedAt: Date;
  completedAt: Date;
  timeSpentSeconds: number;
  score: number;
  isPassed: boolean;
  feedback: string;
};

type LearnerPlan = {
  xp: number;
  coins: number;
  completedQuizIds: string[];
  completedTutorialIds: string[];
  attempts: PlannedAttempt[];
  answers: PlannedAnswer[];
  transactions: { amount: number; description: string; transactionAt: Date }[];
};

function planLearner(
  user: User,
  userIndex: number,
  quizzes: Quiz[],
  tutorials: Tutorial[],
  questionsByQuiz: Map<string, QuizQuestion[]>
): LearnerPlan {
  const ordered = [...quizzes]
    .filter((quiz) => quiz.tutorialId)
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  const limit = QUIZZES_PER_LEARNER[userIndex] ?? 1;
  const chosen = ordered.slice(0, Math.min(limit, ordered.length));
  const perfect = userIndex >= 11;
  const attempts: PlannedAttempt[] = [];
  const answers: PlannedAnswer[] = [];
  const transactions: LearnerPlan["transactions"] = [];
  const passedQuizIds: string[] = [];
  let xp = 0;
  let coins = 0;
  let event = 0;

  const stamp = () => new Date(Date.UTC(2024, 5, 1) + userIndex * 86_400_000 + event++ * 1000);

  for (const quiz of chosen) {
    const questions = questionsByQuiz.get(quiz.id) ?? [];
    if (questions.length === 0) continue;

    const maxScore = questions.reduce((sum, question) => sum + (question.xp || 5), 0);
    const attemptId = randomUUID();
    const startedAt = stamp();
    let score = 0;
    const drafted: PlannedAnswer[] = [];

    for (const question of questions) {
      const questionXp = question.xp || 5;
      const percentSoFar = maxScore > 0 ? (score / maxScore) * 100 : 0;
      const stillShort = percentSoFar < quiz.passPercentage;
      const isCorrect = perfect || stillShort;
      const selectedOption = isCorrect
        ? question.correctAnswer
        : question.options.find((option) => option !== question.correctAnswer) ?? question.options[0] ?? "";
      const xpEarned = isCorrect ? questionXp : 0;
      score += xpEarned;
      drafted.push({
        userQuizAttemptId: attemptId,
        questionId: question.id,
        selectedOption,
        selectedOptions: [selectedOption],
        isCorrect,
        xpEarned,
      });
    }

    const percentage = maxScore > 0 ? (score / maxScore) * 100 : 0;
    const isPassed = percentage >= quiz.passPercentage;
    attempts.push({
      id: attemptId,
      profileId: user.id,
      quizId: quiz.id,
      attemptNumber: 1,
      isBestAttempt: true,
      startedAt,
      completedAt: new Date(startedAt.getTime() + 60_000),
      timeSpentSeconds: 60,
      score,
      isPassed,
      feedback: isPassed
        ? `Passed with ${Math.round(percentage)}%`
        : `Scored ${Math.round(percentage)}%. Need ${quiz.passPercentage}% to pass.`,
    });
    answers.push(...drafted);

    if (!isPassed) continue;

    passedQuizIds.push(quiz.id);
    xp += score + XP_REWARDS.QUIZ_PASS_BONUS;
    coins += COIN_REWARDS.QUIZ_PASS;
    transactions.push({
      amount: COIN_REWARDS.QUIZ_PASS,
      description: `Passed quiz: ${quiz.title}`,
      transactionAt: stamp(),
    });
  }

  const quizzesByTutorial = new Map<string, string[]>();
  for (const quiz of ordered) {
    if (!quiz.tutorialId) continue;
    const ids = quizzesByTutorial.get(quiz.tutorialId) ?? [];
    ids.push(quiz.id);
    quizzesByTutorial.set(quiz.tutorialId, ids);
  }

  const passed = new Set(passedQuizIds);
  const completedTutorialIds = tutorials
    .filter((tutorial) => {
      const quizIds = quizzesByTutorial.get(tutorial.id) ?? [];
      return quizIds.length > 0 && quizIds.every((quizId) => passed.has(quizId));
    })
    .map((tutorial) => tutorial.id);

  for (const tutorialId of completedTutorialIds) {
    const tutorial = tutorials.find((item) => item.id === tutorialId);
    xp += XP_REWARDS.TUTORIAL_COMPLETE;
    coins += COIN_REWARDS.TUTORIAL_COMPLETE;
    transactions.push({
      amount: COIN_REWARDS.TUTORIAL_COMPLETE,
      description: `Completed tutorial: ${tutorial?.title ?? "lesson"}`,
      transactionAt: stamp(),
    });
  }

  return { xp, coins, completedQuizIds: passedQuizIds, completedTutorialIds, attempts, answers, transactions };
}

function applyCompletedSteps(
  plan: LearnerPlan,
  tutorials: Tutorial[],
  steps: RoadmapStep[]
) {
  const earned = steps.filter((step) => {
    const lessons = lessonsForStep(tutorials, step.title);
    return lessons.length > 0 && lessons.every((lesson) => plan.completedTutorialIds.includes(lesson.id));
  });
  let cursor = plan.transactions.at(-1)?.transactionAt.getTime() ?? Date.UTC(2024, 5, 1);

  for (const step of earned) {
    cursor += 1000;
    plan.xp += XP_REWARDS.ROADMAP_STEP;
    plan.coins += COIN_REWARDS.ROADMAP_STEP;
    plan.transactions.push({
      amount: COIN_REWARDS.ROADMAP_STEP,
      description: `Completed roadmap step: ${step.title}`,
      transactionAt: new Date(cursor),
    });
  }

  return earned;
}

export async function seedGamificationData(
  users: User[],
  quizzes: Quiz[],
  tutorials: Tutorial[],
  roadmaps: Roadmap[],
  roadmapSteps: RoadmapStep[]
) {
  const quizRecords = quizzes;
  const tutorialRecords = tutorials;
  const roadmapStepsRecords = roadmapSteps;
  void roadmaps;

  console.log("🌱 Seeding user profiles from quiz progress...");

  const questions = await prisma.quizQuestion.findMany();
  const questionsByQuiz = new Map<string, QuizQuestion[]>();
  for (const question of questions) {
    const list = questionsByQuiz.get(question.quizId) ?? [];
    list.push(question);
    questionsByQuiz.set(question.quizId, list);
  }

  const plans = users.map((user, index) =>
    planLearner(user, index, quizRecords, tutorialRecords, questionsByQuiz)
  );
  const completedStepsByUser = plans.map((plan) =>
    applyCompletedSteps(plan, tutorialRecords, roadmapStepsRecords)
  );
  const today = new Date();

  await prisma.userProfile.createMany({
    data: users.map((user, index) => {
      const plan = plans[index];
      const progress = getLevelProgressFromXp(plan.xp);
      const completedSteps = completedStepsByUser[index].map((step) => step.id);
      const completedRoadmapIds = [...new Set(roadmapStepsRecords.map((step) => step.roadmapId).filter(Boolean))].filter(
        (roadmapId) => {
          const steps = roadmapStepsRecords.filter((step) => step.roadmapId === roadmapId);
          return steps.length > 0 && steps.every((step) => completedSteps.includes(step.id));
        }
      ) as string[];
      const createdAt = new Date(Date.UTC(2024, 0, 1 + index));

      return {
        userId: user.id,
        bio: `${user.firstName} is learning on Skill Route.`,
        location: "Remote",
        website: `https://skillroute.example/${user.username}`,
        socialLinks: [`https://github.com/${user.username}`],
        avatar: `https://i.pravatar.cc/150?u=${user.username}`,
        rank: progress.rank,
        level: progress.level,
        xp: plan.xp,
        levelProgress: progress.levelProgress,
        levelProgressMax: progress.levelProgressMax,
        theme: index % 2 === 0 ? "LIGHT" : "DARK",
        lastLogin: today,
        completedQuizzes: plan.completedQuizIds,
        completedTutorials: plan.completedTutorialIds,
        completedRoadmaps: completedRoadmapIds,
        completedSteps,
        createdAt,
        updatedAt: createdAt,
      };
    }),
  });

  const userProfileRecords = await prisma.userProfile.findMany();
  console.log(`🌱 Created ${userProfileRecords.length} user profiles`);

  console.log("🌱 Seeding coin transactions...");
  const transactionsData = plans.flatMap((plan, index) =>
    plan.transactions.map((transaction) => ({
      profileId: users[index].id,
      amount: transaction.amount,
      type: "EARNED" as const,
      description: transaction.description,
      transactionAt: transaction.transactionAt,
      createdAt: transaction.transactionAt,
      updatedAt: transaction.transactionAt,
    }))
  );
  if (transactionsData.length > 0) {
    await prisma.coinTransaction.createMany({ data: transactionsData });
  }

  console.log("🌱 Seeding roadmap progress...");
  const roadmapIds = [...new Set(roadmapStepsRecords.map((step) => step.roadmapId).filter(Boolean))] as string[];
  const roadmapProgressRows = users.flatMap((user, index) => {
    const completed = new Set(completedStepsByUser[index].map((step) => step.id));
    return roadmapIds.flatMap((roadmapId) => {
      const steps = roadmapStepsRecords.filter((step) => step.roadmapId === roadmapId);
      const done = steps.filter((step) => completed.has(step.id)).length;
      if (done === 0) return [];
      const progress = Math.round((done / steps.length) * 100);
      return [{
        userId: user.id,
        roadmapId,
        progress,
        completedAt: progress === 100 ? today : null,
      }];
    });
  });
  if (roadmapProgressRows.length > 0) {
    await prisma.roadmapProgress.createMany({ data: roadmapProgressRows });
  }

  console.log("🌱 Seeding streaks...");
  await prisma.userStreak.createMany({
    data: users.map((user, index) => {
      const streak = Math.min(index + 1, 12);
      const start = new Date(today);
      start.setDate(today.getDate() - (streak - 1));
      return {
        profileId: user.id,
        streak,
        streakDays: streak,
        lastLogin: today,
        currentStart: start,
        currentEnd: today,
        longestStreak: streak,
        longestStart: start,
        longestEnd: today,
      };
    }),
  });

  console.log("🌱 Seeding coin wallets...");
  await prisma.coinWallet.createMany({
    data: plans.map((plan, index) => ({
      profileId: users[index].id,
      balance: plan.coins,
    })),
  });

  const attemptRows = plans.flatMap((plan) => plan.attempts);
  const answerRows = plans.flatMap((plan) => plan.answers);
  if (attemptRows.length > 0) {
    await prisma.userQuizAttempt.createMany({ data: attemptRows });
  }
  if (answerRows.length > 0) {
    await prisma.userQuestionAttempt.createMany({ data: answerRows });
  }
  console.log(`🌱 Created ${attemptRows.length} quiz attempts`);

  await seedBadges();

  const progressRows = plans.flatMap((plan, index) => {
    const profileId = users[index].id;
    const touchedTutorials = new Set(
      quizRecords
        .filter((quiz) => quiz.tutorialId && plan.attempts.some((attempt) => attempt.quizId === quiz.id))
        .map((quiz) => quiz.tutorialId as string)
    );

    return [...touchedTutorials].map((tutorialId) => {
      const tutorialQuizzes = quizRecords.filter((quiz) => quiz.tutorialId === tutorialId);
      const passed = tutorialQuizzes.filter((quiz) => plan.completedQuizIds.includes(quiz.id)).length;
      const percentageCompleted = tutorialQuizzes.length
        ? Math.round((passed / tutorialQuizzes.length) * 100)
        : 0;
      const bestScore = Math.max(
        0,
        ...plan.attempts
          .filter((attempt) => tutorialQuizzes.some((quiz) => quiz.id === attempt.quizId))
          .map((attempt) => attempt.score)
      );

      return {
        profileId,
        tutorialId,
        isCompleted: percentageCompleted === 100,
        attempts: 1,
        bestScore,
        percentageCompleted,
        interviewCompleted: false,
        challengeCompleted: false,
        completedAt: percentageCompleted === 100 ? new Date() : null,
      };
    });
  });
  if (progressRows.length > 0) {
    await prisma.userProgress.createMany({ data: progressRows });
  }

  console.log("🌱 Syncing user badges from activity...");
  await syncAllUserBadges();
}

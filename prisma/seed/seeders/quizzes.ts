import { randomUUID } from "crypto";
import prisma from "@/lib/prisma";
import { Prisma, QuestionType } from "@/generated/prisma";
import { allQuizDefinitions } from "../data/quizDefinitions";
import { questionBanks } from "../data/questionBanks";
import { buildTimingFields, pickQuestions } from "../helpers";
import { SeedQuestion } from "../types";
import { CategoryMap, CompanyMap, TagMap } from "./catalog";

type QuestionBankKey = keyof typeof questionBanks;

function resolveQuestionPool(def: (typeof allQuizDefinitions)[0]): SeedQuestion[] {
  const keys = def.questionBankKeys ?? (def.questionBankKey ? [def.questionBankKey] : []);
  const pool: SeedQuestion[] = [];

  for (const key of keys) {
    const bank = questionBanks[key as QuestionBankKey];
    if (bank) pool.push(...bank);
  }

  return pool;
}

function normalizeQuestion(q: SeedQuestion, order: number) {
  const questionType = (q.questionType as QuestionType) ?? QuestionType.MCQ;
  const correctAnswers =
    q.correctAnswers ??
    (q.correctAnswer ? [q.correctAnswer] : []);

  return {
    questionText: q.questionText,
    questionType,
    options: q.options,
    correctAnswer: q.correctAnswer ?? correctAnswers[0] ?? "",
    correctAnswers,
    explanation: q.explanation,
    xp: q.xp ?? 5,
    order,
    skillLevel: q.skillLevel,
    timeLimitSeconds: q.timeLimitSeconds,
    metadata: (q.metadata as Prisma.InputJsonValue | undefined) ?? undefined,
  };
}

export async function seedQuizzes(
  tutorialIds: string[],
  categoryMap: CategoryMap,
  companyMap: CompanyMap,
  tagMap: TagMap
) {
  console.log("🌱 Seeding quizzes and questions...");
  const quizRows = [];
  const questionRows = [];
  const tagLinks: { quizId: string; tagId: string }[] = [];

  for (let index = 0; index < allQuizDefinitions.length; index++) {
    const def = allQuizDefinitions[index];
    const pool = resolveQuestionPool(def);
    const count = def.questionCount ?? pool.length;
    const selected = pickQuestions(pool, count);
    const timing = buildTimingFields(def.timingConfig);
    const tutorialId =
      def.tutorialIndex !== undefined ? tutorialIds[def.tutorialIndex] : undefined;
    const quizId = randomUUID();

    quizRows.push({
      id: quizId,
      title: def.title,
      slug: def.slug,
      description: def.description ?? null,
      quizType: def.quizType,
      skillLevel: def.skillLevel,
      difficulty: def.difficulty,
      isTimed: timing.isTimed,
      timeLimit: timing.timeLimit,
      timingMode: timing.timingMode,
      timingConfig: timing.timingConfig as unknown as Prisma.InputJsonValue,
      maxScore: selected.reduce((sum, q) => sum + (q.xp ?? 5), 0),
      passPercentage: def.passPercentage ?? 50,
      order: index + 1,
      questionCount: selected.length,
      estimatedDuration: timing.isTimed
        ? Math.ceil((def.timingConfig.durationSeconds ?? 0) / 60)
        : Math.ceil(selected.length * 1.5),
      randomizeQuestions: def.randomizeQuestions ?? false,
      randomizeOptions: def.randomizeOptions ?? false,
      tutorialId: tutorialId ?? null,
      tutorialLocked: tutorialId ? index > 0 : false,
      categoryId: (def.categorySlug ? categoryMap.get(def.categorySlug) : null) ?? null,
      companyId: (def.companySlug ? companyMap.get(def.companySlug) : null) ?? null,
    });

    selected.forEach((question, questionIndex) => {
      const normalized = normalizeQuestion(question, questionIndex + 1);
      questionRows.push({
        id: randomUUID(),
        quizId,
        questionText: normalized.questionText,
        questionType: normalized.questionType,
        options: normalized.options,
        correctAnswer: normalized.correctAnswer,
        correctAnswers: normalized.correctAnswers,
        explanation: normalized.explanation ?? null,
        xp: normalized.xp,
        order: normalized.order,
        skillLevel: normalized.skillLevel ?? "BEGINNER",
        timeLimitSeconds: normalized.timeLimitSeconds ?? null,
        metadata: (normalized.metadata ?? Prisma.JsonNull) as Prisma.InputJsonValue,
      });
    });

    for (const slug of def.tagSlugs ?? []) {
      const tagId = tagMap.get(slug);
      if (tagId) tagLinks.push({ quizId, tagId });
    }
  }

  await prisma.quiz.createMany({ data: quizRows });
  await prisma.quizQuestion.createMany({ data: questionRows });

  if (tagLinks.length > 0) {
    const values = tagLinks.map((link) => Prisma.sql`(${link.quizId}, ${link.tagId})`);
    await prisma.$executeRaw`
      INSERT INTO "_QuizTags" ("A", "B")
      VALUES ${Prisma.join(values)}
    `;
  }

  const quizzes = await prisma.quiz.findMany({ orderBy: { order: "asc" } });
  console.log(`🌱 Created ${quizzes.length} quizzes with ${questionRows.length} questions`);
  return quizzes;
}

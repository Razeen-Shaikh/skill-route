import { StepStatus, Prisma, PrismaClient } from "@/generated/prisma";
import { lessonsForStep, LessonRef } from "@/lib/lessonPath";
import { awardCoins, awardXp, COIN_REWARDS, XP_REWARDS } from "@/lib/gamification";

type Db = Prisma.TransactionClient | PrismaClient;

export function completedTutorialIdsFor(
    progressRows: { tutorialId: string; isCompleted: boolean }[],
    storedIds: string[] = []
) {
    const ids = new Set(storedIds);
    for (const row of progressRows) {
        if (row.isCompleted) ids.add(row.tutorialId);
    }
    return ids;
}

export function learnerStepState<T extends { title: string }>(
    step: T,
    tutorials: LessonRef[],
    completedTutorialIds: Set<string>
) {
    const lessons = lessonsForStep(tutorials, step.title);
    const done = lessons.filter((lesson) => completedTutorialIds.has(lesson.id)).length;
    const completed = lessons.length > 0 && done === lessons.length;
    const progress = lessons.length === 0 ? 0 : Math.round((done / lessons.length) * 100);

    return {
        completed,
        progress,
        status: completed
            ? StepStatus.COMPLETED
            : done > 0
              ? StepStatus.IN_PROGRESS
              : StepStatus.NOT_STARTED,
        lessonCount: lessons.length,
        lessonsDone: done,
    };
}

export function withLearnerStepProgress<
    T extends {
        title: string;
        parent?: { title: string } | null;
        children?: { title: string }[];
    },
>(steps: T[], tutorials: LessonRef[], completedTutorialIds: Set<string>) {
    const apply = <S extends { title: string }>(step: S) => {
        const { completed, progress, status } = learnerStepState(step, tutorials, completedTutorialIds);
        return { ...step, completed, progress, status };
    };

    return steps.map((step) => ({
        ...apply(step),
        parent: step.parent ? apply(step.parent) : step.parent,
        children: step.children?.map((child) => apply(child)),
    }));
}

export async function awardCompletedRoadmapSteps(tx: Db, userId: string) {
    const profile = await tx.userProfile.findUnique({
        where: { userId },
        select: { completedSteps: true, completedTutorials: true },
    });
    if (!profile) return [];

    const [tutorials, steps, progressRows] = await Promise.all([
        tx.tutorial.findMany({ select: { id: true, title: true, category: true } }),
        tx.roadmapStep.findMany({ select: { id: true, title: true, roadmapId: true } }),
        tx.userProgress.findMany({
            where: { profileId: userId, isCompleted: true },
            select: { tutorialId: true, isCompleted: true },
        }),
    ]);

    const completedTutorialIds = completedTutorialIdsFor(progressRows, profile.completedTutorials);
    const already = new Set(profile.completedSteps);
    const ready = steps.filter((step) => {
        if (already.has(step.id)) return false;
        return learnerStepState(step, tutorials, completedTutorialIds).completed;
    });

    if (ready.length === 0) return [];

    for (const step of ready) {
        await awardXp(tx, userId, XP_REWARDS.ROADMAP_STEP, {
            type: "STEP",
            description: `Completed roadmap step: ${step.title}`,
            roadmapId: step.roadmapId ?? undefined,
            roadmapStepId: step.id,
        });
        await awardCoins(
            tx,
            userId,
            COIN_REWARDS.ROADMAP_STEP,
            `Completed roadmap step: ${step.title}`
        );
    }

    const completedNow = new Set([...already, ...ready.map((step) => step.id)]);
    await tx.userProfile.update({
        where: { userId },
        data: { completedSteps: [...completedNow] },
    });

    const roadmapIds = [...new Set(ready.map((step) => step.roadmapId).filter((id): id is string => Boolean(id)))];
    for (const roadmapId of roadmapIds) {
        const roadmapSteps = steps.filter((step) => step.roadmapId === roadmapId);
        const done = roadmapSteps.filter((step) => completedNow.has(step.id)).length;
        const progress = roadmapSteps.length === 0 ? 0 : Math.round((done / roadmapSteps.length) * 100);
        await tx.roadmapProgress.upsert({
            where: { userId_roadmapId: { userId, roadmapId } },
            update: {
                progress,
                completedAt: progress === 100 ? new Date() : null,
            },
            create: {
                userId,
                roadmapId,
                progress,
                completedAt: progress === 100 ? new Date() : null,
            },
        });
    }

    return ready;
}

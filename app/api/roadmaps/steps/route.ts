import { NextRequest, NextResponse } from "next/server";
import prisma, { getDirectPrisma } from "@/lib/prisma";
import { getAuthUser } from "@/lib/auth";
import { ensureGamificationProfile } from "@/lib/gamification";
import { evaluateAndAwardBadges } from "@/lib/badgeEvaluation";
import {
    awardCompletedRoadmapSteps,
    completedTutorialIdsFor,
    withLearnerStepProgress,
} from "@/lib/roadmapProgress";

export async function GET(req: NextRequest) {
    const { searchParams } = new URL(req.url);
    const roadmapId = searchParams.get("roadmapId");

    if (!roadmapId) {
        return NextResponse.json({ message: "No roadmapId found" }, { status: 400 });
    }

    const roadmapSteps = await prisma.roadmapStep.findMany({
        where: { roadmapId },
        include: {
            parent: true,
            children: true,
            tutorials: {
                select: { id: true },
                orderBy: { createdAt: "asc" },
                take: 1,
            },
        },
    });

    const user = await getAuthUser();
    if (!user) {
        return NextResponse.json(withLearnerStepProgress(roadmapSteps, [], new Set()));
    }

    const [tutorials, progressRows, profile] = await Promise.all([
        prisma.tutorial.findMany({ select: { id: true, title: true, category: true } }),
        prisma.userProgress.findMany({
            where: { profileId: user.id },
            select: { tutorialId: true, isCompleted: true },
        }),
        prisma.userProfile.findUnique({
            where: { userId: user.id },
            select: { completedTutorials: true, completedSteps: true },
        }),
    ]);

    const completedTutorialIds = completedTutorialIdsFor(
        progressRows,
        profile?.completedTutorials ?? []
    );
    const steps = withLearnerStepProgress(roadmapSteps, tutorials, completedTutorialIds);
    const missingReward = steps.some(
        (step) => step.completed && !profile?.completedSteps.includes(step.id)
    );

    if (missingReward) {
        try {
            await ensureGamificationProfile(user.id);
            const direct = getDirectPrisma();
            if (direct) {
                await direct.$transaction((tx) => awardCompletedRoadmapSteps(tx, user.id), {
                    maxWait: 10_000,
                    timeout: 20_000,
                });
            } else {
                await awardCompletedRoadmapSteps(prisma, user.id);
            }
            evaluateAndAwardBadges(user.id).catch((badgeError) => {
                console.error("Badge evaluation failed after roadmap sync:", badgeError);
            });
        } catch (error) {
            console.error("Roadmap step sync failed:", error);
        }
    }

    return NextResponse.json(steps);
}

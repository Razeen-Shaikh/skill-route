import { getAuthUser } from "@/lib/auth";
import prisma, { getDirectPrisma } from "@/lib/prisma";
import { StepStatus } from "@/generated/prisma";
import { NextRequest, NextResponse } from "next/server";
import { COIN_REWARDS, ensureGamificationProfile, XP_REWARDS } from "@/lib/gamification";
import { evaluateAndAwardBadges } from "@/lib/badgeEvaluation";
import { awardCompletedRoadmapSteps } from "@/lib/roadmapProgress";

export async function POST(req: NextRequest) {
    const user = await getAuthUser();
    if (!user) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await req.json();

    if (!id || typeof id !== "string") {
        return NextResponse.json({ message: "Step ID is required" }, { status: 400 });
    }

    const step = await prisma.roadmapStep.findUnique({ where: { id } });
    if (!step) {
        return NextResponse.json({ message: "Step not found" }, { status: 404 });
    }

    await ensureGamificationProfile(user.id);

    const direct = getDirectPrisma();
    const awarded = direct
        ? await direct.$transaction((tx) => awardCompletedRoadmapSteps(tx, user.id), {
            maxWait: 10_000,
            timeout: 20_000,
        })
        : await awardCompletedRoadmapSteps(prisma, user.id);

    const profile = await prisma.userProfile.findUnique({
        where: { userId: user.id },
        select: { completedSteps: true },
    });
    const completed = profile?.completedSteps.includes(id) ?? false;

    if (!completed) {
        return NextResponse.json(
            { message: "Finish every lesson in this step first." },
            { status: 400 }
        );
    }

    const justAwarded = awarded.some((item) => item.id === id);
    if (justAwarded) {
        evaluateAndAwardBadges(user.id).catch((badgeError) => {
            console.error("Badge evaluation failed after step complete:", badgeError);
        });
    }

    return NextResponse.json({
        message: justAwarded ? "Step marked as complete" : "Step already completed",
        step: {
            ...step,
            completed: true,
            progress: 100,
            status: StepStatus.COMPLETED,
        },
        xpAwarded: justAwarded ? XP_REWARDS.ROADMAP_STEP : 0,
        coinsAwarded: justAwarded ? COIN_REWARDS.ROADMAP_STEP : 0,
    });
}

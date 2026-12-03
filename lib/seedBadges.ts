import prisma from "@/lib/prisma";
import { ActivityType } from "@/generated/prisma";
import { BADGE_DEFINITIONS } from "@/lib/badges";
import {
    getBadgeProgress,
    getUserBadgeMetrics,
    isBadgeEarned,
    isPerfectQuizScore,
    UserBadgeMetrics,
} from "@/lib/badgeEvaluation";
import { getLevelFromXP } from "@/lib/helper";

export async function seedBadges() {
    console.log("Seeding badges...");

    await prisma.userBadge.deleteMany();
    await prisma.badge.deleteMany();

    await prisma.badge.createMany({
        data: BADGE_DEFINITIONS.map((badge) => ({
            slug: badge.slug,
            name: badge.name,
            description: badge.description,
            imageUrl: badge.slug,
            criteriaType: badge.criteriaType,
            criteriaValue: badge.criteriaValue,
            xpReq: badge.criteriaType === "XP" ? badge.criteriaValue : 0,
        })),
    });

    console.log(`Created ${BADGE_DEFINITIONS.length} badges`);
}

export async function syncAllUserBadges() {
    const [profiles, streaks, wallets, passedAttempts, badges, existing] = await Promise.all([
        prisma.userProfile.findMany({
            select: {
                userId: true,
                xp: true,
                level: true,
                completedTutorials: true,
                completedSteps: true,
            },
        }),
        prisma.userStreak.findMany({
            select: { profileId: true, longestStreak: true, streak: true },
        }),
        prisma.coinWallet.findMany({
            select: { profileId: true, balance: true },
        }),
        prisma.userQuizAttempt.findMany({
            where: { isPassed: true },
            select: { profileId: true, score: true, quiz: { select: { maxScore: true } } },
        }),
        prisma.badge.findMany(),
        prisma.userBadge.findMany({ select: { profileId: true, badgeId: true } }),
    ]);

    const streakByUser = new Map(streaks.map((streak) => [streak.profileId, streak]));
    const walletByUser = new Map(wallets.map((wallet) => [wallet.profileId, wallet.balance]));
    const passedByUser = new Map<string, { score: number; maxScore: number }[]>();
    for (const attempt of passedAttempts) {
        const list = passedByUser.get(attempt.profileId) ?? [];
        list.push({ score: attempt.score, maxScore: attempt.quiz.maxScore });
        passedByUser.set(attempt.profileId, list);
    }
    const alreadyEarned = new Set(existing.map((badge) => `${badge.profileId}:${badge.badgeId}`));

    const badgeRows: { profileId: string; badgeId: string }[] = [];
    const revoked: { profileId: string; badgeId: string }[] = [];
    const activityRows: { userId: string; type: ActivityType; xpAwarded: number; description: string }[] = [];

    for (const profile of profiles) {
        const attempts = passedByUser.get(profile.userId) ?? [];
        const streak = streakByUser.get(profile.userId);
        const metrics: UserBadgeMetrics = {
            xp: profile.xp,
            level: getLevelFromXP(profile.xp),
            quizzesPassed: attempts.length,
            tutorialsCompleted: profile.completedTutorials.length,
            roadmapStepsCompleted: profile.completedSteps.length,
            longestStreak: Math.max(streak?.longestStreak ?? 0, streak?.streak ?? 0),
            coins: walletByUser.get(profile.userId) ?? 0,
            perfectQuizzes: attempts.filter((attempt) =>
                isPerfectQuizScore(attempt.score, attempt.maxScore)
            ).length,
        };

        for (const badge of badges) {
            const key = `${profile.userId}:${badge.id}`;
            const earned = isBadgeEarned(badge.criteriaType, badge.criteriaValue, metrics);
            if (earned && !alreadyEarned.has(key)) {
                badgeRows.push({ profileId: profile.userId, badgeId: badge.id });
                activityRows.push({
                    userId: profile.userId,
                    type: ActivityType.BADGE,
                    xpAwarded: 0,
                    description: `Earned badge: ${badge.name}`,
                });
            }
            if (!earned && alreadyEarned.has(key)) {
                revoked.push({ profileId: profile.userId, badgeId: badge.id });
            }
        }
    }

    if (badgeRows.length > 0) {
        await prisma.userBadge.createMany({ data: badgeRows });
        await prisma.lastActivity.createMany({ data: activityRows });
    }
    if (revoked.length > 0) {
        await prisma.userBadge.deleteMany({ where: { OR: revoked } });
    }

    console.log(`Synced ${badgeRows.length} badges and removed ${revoked.length} for ${profiles.length} users`);
}

export async function getBadgesWithStatus(userId: string) {
    const [allBadges, earnedBadges, metrics] = await Promise.all([
        prisma.badge.findMany({ orderBy: { criteriaValue: "asc" } }),
        prisma.userBadge.findMany({
            where: { profileId: userId },
        }),
        getUserBadgeMetrics(userId),
    ]);

    const earnedMap = new Map(
        earnedBadges.map((badge) => [badge.badgeId, badge.earnedAt])
    );

    return allBadges.map((badge) => ({
        badgeId: badge.id,
        slug: badge.slug,
        badgeName: badge.name,
        badgeDescription: badge.description,
        earnedAt: earnedMap.get(badge.id)?.toISOString() ?? null,
        earned: earnedMap.has(badge.id),
        progress: getBadgeProgress(badge.criteriaType, badge.criteriaValue, metrics),
        criteriaType: badge.criteriaType,
        criteriaValue: badge.criteriaValue,
    }));
}

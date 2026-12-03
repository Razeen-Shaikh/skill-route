import { getLevelProgressFromXp } from "@/lib/helper";
import prisma from "@/lib/prisma";
import { lessonsForStep, type LessonRef } from "@/lib/lessonPath";

export type AdminDashboardData = {
    stats: {
        users: number;
        verifiedUsers: number;
        tutorials: number;
        quizzes: number;
        paths: number;
        attempts: number;
        passedAttempts: number;
    };
    topLearners: {
        id: string;
        name: string;
        username: string;
        xp: number;
        level: number;
        rank: string;
    }[];
    recentUsers: {
        id: string;
        name: string;
        username: string;
        email: string;
        role: string;
        createdAt: string;
    }[];
    recentAttempts: {
        id: string;
        learner: string;
        quiz: string;
        score: number;
        isPassed: boolean;
        completedAt: string | null;
    }[];
    missingSteps: {
        title: string;
        roadmaps: string[];
    }[];
};

export function stepsWithoutLessons(
    steps: { title: string; roadmapTitle: string | null }[],
    lessons: LessonRef[]
) {
    const missing = new Map<string, string[]>();

    for (const step of steps) {
        if (lessonsForStep(lessons, step.title).length > 0) continue;
        const roadmaps = missing.get(step.title) ?? [];
        if (step.roadmapTitle && !roadmaps.includes(step.roadmapTitle)) {
            roadmaps.push(step.roadmapTitle);
        }
        missing.set(step.title, roadmaps);
    }

    return [...missing.entries()]
        .map(([title, roadmaps]) => ({ title, roadmaps }))
        .sort((a, b) => a.title.localeCompare(b.title));
}

export async function getAdminDashboard(): Promise<AdminDashboardData> {
    const [
        users,
        verifiedUsers,
        tutorials,
        quizzes,
        paths,
        attempts,
        passedAttempts,
        topProfiles,
        recentUsers,
        recentAttempts,
        steps,
        lessonRows,
    ] = await Promise.all([
        prisma.user.count(),
        prisma.user.count({ where: { emailVerified: true } }),
        prisma.tutorial.count(),
        prisma.quiz.count(),
        prisma.roadmap.count(),
        prisma.userQuizAttempt.count(),
        prisma.userQuizAttempt.count({ where: { isPassed: true } }),
        prisma.userProfile.findMany({
            orderBy: { xp: "desc" },
            take: 8,
            select: {
                xp: true,
                level: true,
                rank: true,
                user: { select: { id: true, firstName: true, lastName: true, username: true } },
            },
        }),
        prisma.user.findMany({
            orderBy: { createdAt: "desc" },
            take: 8,
            select: {
                id: true,
                firstName: true,
                lastName: true,
                username: true,
                email: true,
                role: true,
                createdAt: true,
            },
        }),
        prisma.userQuizAttempt.findMany({
            orderBy: { completedAt: "desc" },
            take: 8,
            select: {
                id: true,
                score: true,
                isPassed: true,
                completedAt: true,
                quiz: { select: { title: true } },
                profile: { select: { user: { select: { username: true, firstName: true } } } },
            },
        }),
        prisma.roadmapStep.findMany({
            select: { title: true, roadmap: { select: { title: true } } },
        }),
        prisma.tutorial.findMany({
            select: { id: true, title: true, category: true },
        }),
    ]);

    return {
        stats: { users, verifiedUsers, tutorials, quizzes, paths, attempts, passedAttempts },
        topLearners: topProfiles.map((profile) => {
            const progress = getLevelProgressFromXp(profile.xp);
            return {
            id: profile.user.id,
            name: [profile.user.firstName, profile.user.lastName].filter(Boolean).join(" "),
            username: profile.user.username,
            xp: profile.xp,
            level: progress.level,
            rank: progress.rank,
            };
        }),
        recentUsers: recentUsers.map((user) => ({
            id: user.id,
            name: [user.firstName, user.lastName].filter(Boolean).join(" "),
            username: user.username,
            email: user.email,
            role: user.role,
            createdAt: user.createdAt.toISOString(),
        })),
        recentAttempts: recentAttempts.map((attempt) => ({
            id: attempt.id,
            learner: attempt.profile.user.username || attempt.profile.user.firstName,
            quiz: attempt.quiz.title,
            score: attempt.score,
            isPassed: attempt.isPassed,
            completedAt: attempt.completedAt?.toISOString() ?? null,
        })),
        missingSteps: stepsWithoutLessons(
            steps.map((step) => ({ title: step.title, roadmapTitle: step.roadmap?.title ?? null })),
            lessonRows
        ),
    };
}

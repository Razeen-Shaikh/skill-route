import prisma from "@/lib/prisma";
import { Prisma } from "@/generated/prisma";

const tutorialInclude = {
    quizzes: { include: { questions: true, attempts: true } },
    progress: true,
} satisfies Prisma.TutorialInclude;

const TUTORIAL_ID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export async function findTutorialByIdentifier(identifier: string) {
    if (TUTORIAL_ID.test(identifier)) {
        const byId = await prisma.tutorial.findUnique({
            where: { id: identifier },
            include: tutorialInclude,
        });

        if (byId) {
            return byId;
        }
    }

    const byTitle = await prisma.tutorial.findFirst({
        where: {
            title: { equals: identifier, mode: "insensitive" },
        },
        orderBy: { createdAt: "asc" },
        include: tutorialInclude,
    });

    if (byTitle) {
        return byTitle;
    }

    return prisma.tutorial.findFirst({
        where: {
            category: { equals: identifier, mode: "insensitive" },
        },
        orderBy: { createdAt: "asc" },
        include: tutorialInclude,
    });
}

export async function resolveTutorialId(identifier: string): Promise<string | null> {
    const tutorial = await findTutorialByIdentifier(identifier);
    return tutorial?.id ?? null;
}

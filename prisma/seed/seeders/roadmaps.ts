import { randomUUID } from "crypto";
import prisma from "@/lib/prisma";
import { Roadmap, RoadmapStep, StepStatus } from "@/generated/prisma";
import { stackRoadmaps } from "../data/roadmaps";

export async function seedRoadmaps(createdByIds: string[]): Promise<{
    roadmaps: Roadmap[];
    steps: RoadmapStep[];
}> {
    console.log("🌱 Seeding roadmaps...");
    const createdById = createdByIds[0];
    if (!createdById) {
        throw new Error("At least one user is required to seed roadmaps.");
    }

    const roadmapRows = [];
    const stepRows: {
        id: string;
        title: string;
        description: string;
        roadmapId: string;
        parentId: string | null;
        order: number;
        status: StepStatus;
        progress: number;
        completed: boolean;
    }[] = [];

    for (const roadmap of stackRoadmaps) {
        const roadmapId = randomUUID();
        roadmapRows.push({
            id: roadmapId,
            title: roadmap.title,
            description: roadmap.description,
            category: roadmap.category,
            type: roadmap.type,
            createdById,
        });

        const stepIds = new Map(roadmap.steps.map((step) => [step.key, randomUUID()]));
        for (const step of roadmap.steps) {
            const parentId = step.parentKey ? stepIds.get(step.parentKey) ?? null : null;
            stepRows.push({
                id: stepIds.get(step.key)!,
                title: step.title,
                description: step.description,
                roadmapId,
                parentId,
                order: step.order,
                status: parentId ? StepStatus.NOT_STARTED : StepStatus.IN_PROGRESS,
                progress: parentId ? 0 : 10,
                completed: false,
            });
        }
    }

    await prisma.roadmap.createMany({ data: roadmapRows });

    const inserted = new Set<string>();
    let pending = stepRows;
    while (pending.length > 0) {
        const ready = pending.filter((step) => !step.parentId || inserted.has(step.parentId));
        if (ready.length === 0) break;
        await prisma.roadmapStep.createMany({ data: ready });
        for (const step of ready) inserted.add(step.id);
        const readyIds = new Set(ready.map((step) => step.id));
        pending = pending.filter((step) => !readyIds.has(step.id));
    }

    const roadmaps = await prisma.roadmap.findMany();
    const roadmapSteps = await prisma.roadmapStep.findMany();
    console.log(`🌱 Created ${roadmaps.length} roadmaps and ${roadmapSteps.length} steps`);
    return { roadmaps, steps: roadmapSteps };
}

const isDirectRun = process.argv[1]?.replaceAll("\\", "/").endsWith("prisma/seed/seeders/roadmaps.ts");

if (isDirectRun) {
    prisma.user
        .findFirst({ select: { id: true } })
        .then((user) => {
            if (!user) throw new Error("Create a user before seeding roadmaps.");
            return seedRoadmaps([user.id]);
        })
        .catch((error) => {
            console.error(error);
            process.exitCode = 1;
        })
        .finally(async () => {
            await prisma.$disconnect();
        });
}

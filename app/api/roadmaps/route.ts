import prisma from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function GET() {
    try {
        const roadmaps = await prisma.roadmap.findMany({
            where: {
                deletedAt: null,
            },
            select: {
                id: true,
                title: true,
                description: true,
                category: true,
                type: true,
            },
            orderBy: { title: "asc" },
        });

        return NextResponse.json(roadmaps);
    } catch (error) {
        console.error("Failed to load roadmaps:", error);
        return NextResponse.json(
            { error: "Database unavailable. Check DATABASE_URL on Vercel." },
            { status: 503 }
        );
    }
}
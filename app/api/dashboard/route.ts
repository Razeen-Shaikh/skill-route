import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getAuthUser } from "@/lib/auth";

export async function GET() {
    try {
        const authUser = await getAuthUser();
        if (!authUser) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const user = await prisma.user.findUnique({
            where: { id: authUser.id },
            include: {
                profile: {
                    include: {
                        coinTransaction: true,
                        progress: {
                            include: {
                                tutorial: true,
                            },
                        },
                        quizAttempts: {
                            include: {
                                quiz: true,
                            },
                        },
                        userBadges: {
                            include: {
                                badge: true,
                            },
                        },
                        streaks: true,
                        lastActivities: true,
                    }
                },
            },
        });

        if (!user) {
            return NextResponse.json({ error: "User not found" }, { status: 404 });
        }

        return NextResponse.json(user);
    } catch (error) {
        console.error("Error fetching dashboard data:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}

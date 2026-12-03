import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getAuthUser } from "@/lib/auth";
import { getBadgesWithStatus } from "@/lib/seedBadges";

export async function GET(req: Request) {
    try {
        const url = new URL(req.url);
        const userIdParam = url.searchParams.get("userId");
        const all = url.searchParams.get("all") === "true";

        const authUser = await getAuthUser();
        if (!authUser) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        if (userIdParam && userIdParam !== authUser.id) {
            return NextResponse.json({ error: "Forbidden" }, { status: 403 });
        }

        const userId = authUser.id;

        if (all) {
            const badges = await getBadgesWithStatus(userId);
            return NextResponse.json(badges);
        }

        const badges = await prisma.userBadge.findMany({
            where: { profileId: userId },
            include: { badge: true },
        });

        return NextResponse.json(badges);
    } catch (error) {
        return NextResponse.json({ error: (error as Error).message }, { status: 500 });
    }
}

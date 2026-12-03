import { NextResponse } from "next/server";
import { getAuthUser } from "@/lib/auth";
import { getAdminDashboard } from "@/lib/adminDashboard";

export async function GET() {
    const user = await getAuthUser();

    if (!user) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (user.role !== "ADMIN") {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    try {
        const dashboard = await getAdminDashboard();
        return NextResponse.json(dashboard);
    } catch (error) {
        console.error("Admin dashboard failed:", error);
        return NextResponse.json({ error: "Could not load the admin dashboard." }, { status: 500 });
    }
}

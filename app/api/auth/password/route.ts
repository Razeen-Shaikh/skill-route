import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { getAuthUser } from "@/lib/auth";
import prisma from "@/lib/prisma";

const MIN_PASSWORD_LENGTH = 8;

export async function GET() {
    const user = await getAuthUser();
    if (!user) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    return NextResponse.json({ hasPassword: Boolean(user.passwordHash) });
}

export async function POST(req: NextRequest) {
    const user = await getAuthUser();
    if (!user) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json().catch(() => null);
    const currentPassword = typeof body?.currentPassword === "string" ? body.currentPassword : "";
    const newPassword = typeof body?.newPassword === "string" ? body.newPassword : "";

    if (newPassword.length < MIN_PASSWORD_LENGTH) {
        return NextResponse.json(
            { error: `New password must be at least ${MIN_PASSWORD_LENGTH} characters.` },
            { status: 400 }
        );
    }

    if (user.passwordHash) {
        const matches = await bcrypt.compare(currentPassword, user.passwordHash);
        if (!matches) {
            return NextResponse.json({ error: "Current password is incorrect." }, { status: 400 });
        }
    }

    if (user.passwordHash && currentPassword === newPassword) {
        return NextResponse.json(
            { error: "New password must be different from the current password." },
            { status: 400 }
        );
    }

    const passwordHash = await bcrypt.hash(newPassword, 10);
    await prisma.user.update({
        where: { id: user.id },
        data: { passwordHash },
    });

    return NextResponse.json({ message: "Password updated." });
}

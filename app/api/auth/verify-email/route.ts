import crypto from "crypto";
import prisma from "@/lib/prisma";
import { sendEmail } from "@/lib/email";
import { verificationUrl } from "@/lib/verification";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
    try {
        const token = new URL(request.url).searchParams.get("token")?.trim();

        if (!token) {
            return NextResponse.json({ error: "Verification link is missing a token." }, { status: 400 });
        }

        const user = await prisma.user.findUnique({ where: { verificationToken: token } });

        if (!user) {
            return NextResponse.json(
                { error: "This verification link is invalid or has already been used." },
                { status: 400 }
            );
        }

        await prisma.user.update({
            where: { id: user.id },
            data: { emailVerified: true, verificationToken: null },
        });

        return NextResponse.json({ message: "Email verified. You can sign in." });
    } catch (error) {
        console.error("Verify email failed:", error);
        return NextResponse.json({ error: "Could not verify this email." }, { status: 500 });
    }
}

export async function POST(request: NextRequest) {
    const generic = {
        message: "If an unverified account exists for that email, a new link is on its way.",
    };

    try {
        const body = await request.json().catch(() => ({}));
        const email = typeof body.email === "string" ? body.email.trim() : "";

        if (!email) {
            return NextResponse.json(generic);
        }

        const user = await prisma.user.findUnique({ where: { email } });

        if (!user || user.emailVerified || !user.passwordHash) {
            return NextResponse.json(generic);
        }

        const verificationToken = crypto.randomBytes(32).toString("hex");
        await prisma.user.update({
            where: { id: user.id },
            data: { verificationToken },
        });

        const base = process.env.NEXTAUTH_URL || new URL(request.url).origin;
        const link = verificationUrl(verificationToken, base);
        const emailResult = await sendEmail(
            email,
            "Verify your Skill Route email",
            `Open this link to verify your email, then sign in: ${link}`
        );

        if (!emailResult.success) {
            return NextResponse.json(
                { error: "The verification email could not be sent. Try again in a moment." },
                { status: 503 }
            );
        }

        return NextResponse.json(generic);
    } catch (error) {
        console.error("Resend verification failed:", error);
        return NextResponse.json({ error: "Could not resend the verification email." }, { status: 500 });
    }
}

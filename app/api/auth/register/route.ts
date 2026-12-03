import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import bcrypt from "bcryptjs";
import crypto from "crypto";
import { sendEmail } from "@/lib/email";
import { isUsernameTaken, normalizeUsername, usernameValidationError } from "@/lib/username";
import { verificationUrl } from "@/lib/verification";

function isDatabaseUnavailable(error: unknown) {
    if (typeof error !== "object" || error === null) return false;
    const code = "code" in error ? String(error.code) : "";
    const name = "name" in error ? String(error.name) : "";
    return (
        name === "PrismaClientInitializationError" ||
        code === "P1001" ||
        code === "P1017"
    );
}

export async function POST(req: Request) {
    try {
        const { username, name, email, password } = await req.json();
        const normalizedUsername = normalizeUsername(typeof username === "string" ? username : name ?? "");
        const validationError = usernameValidationError(normalizedUsername);

        if (!email || !password) {
            return NextResponse.json({ error: "Email and password are required." }, { status: 400 });
        }

        if (validationError) {
            return NextResponse.json({ error: validationError }, { status: 400 });
        }

        const existingUser = await prisma.user.findUnique({ where: { email } });

        if (existingUser) {
            return NextResponse.json({ error: "An account with this email already exists." }, { status: 400 });
        }

        if (await isUsernameTaken(normalizedUsername)) {
            return NextResponse.json({ error: "That username is already taken." }, { status: 400 });
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        const verificationToken = crypto.randomBytes(32).toString("hex");
        const displayName = (typeof name === "string" && name.trim()) || normalizedUsername;

        await prisma.user.create({
            data: {
                username: normalizedUsername,
                email,
                firstName: displayName.split(" ")[0] || normalizedUsername,
                passwordHash: hashedPassword,
                verificationToken,
                profile: {
                    create: {
                        coinWallet: { create: {} },
                        streaks: { create: {} },
                    },
                },
            },
        });

        const origin = new URL(req.url).origin;
        const base = process.env.NEXTAUTH_URL || origin;
        const link = verificationUrl(verificationToken, base);
        const emailResult = await sendEmail(
            email,
            "Verify your Skill Route email",
            `Open this link to verify your email, then sign in: ${link}`
        );

        if (!emailResult.success) {
            return NextResponse.json(
                {
                    message: "Account created, but the verification email could not be sent. Use resend on the next screen.",
                    emailSent: false,
                },
                { status: 201 }
            );
        }

        return NextResponse.json(
            { message: "Account created. Check your email to verify it before signing in.", emailSent: true },
            { status: 201 }
        );
    } catch (error) {
        if (typeof error === "object" && error !== null && "code" in error && error.code === "P2002") {
            return NextResponse.json({ error: "That username or email is already taken." }, { status: 400 });
        }
        console.error("Register failed:", error);
        if (isDatabaseUnavailable(error)) {
            return NextResponse.json(
                { error: "Registration is unavailable because the database cannot be reached." },
                { status: 503 }
            );
        }
        return NextResponse.json({ error: "Failed to register user" }, { status: 500 });
    }
}
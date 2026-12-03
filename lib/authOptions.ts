import CredentialsProvider from "next-auth/providers/credentials";
import GoogleProvider from "next-auth/providers/google";
import GitHubProvider from "next-auth/providers/github";
import bcrypt from "bcryptjs";
import prisma from "@/lib/prisma";
import { JWT } from "next-auth/jwt";
import { Account, Session, User } from "next-auth";
import { AdapterUser } from "next-auth/adapters";
import { allocateUsername } from "@/lib/username";

function resolveAuthUrl() {
    const configured = process.env.NEXTAUTH_URL?.replace(/\/$/, "");
    const usesLocalhost = !configured || /localhost|127\.0\.0\.1/.test(configured);
    const productionHost = process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL;

    if (process.env.NODE_ENV === "production" && usesLocalhost && productionHost) {
        return `https://${productionHost.replace(/^https?:\/\//, "")}`;
    }

    return configured;
}

const authUrl = resolveAuthUrl();
if (authUrl) {
    process.env.NEXTAUTH_URL = authUrl;
}

export const authOptions = {
    providers: [
        GoogleProvider({
            clientId: process.env.GOOGLE_CLIENT_ID!,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
        }),
        GitHubProvider({
            clientId: process.env.GITHUB_CLIENT_ID!,
            clientSecret: process.env.GITHUB_CLIENT_SECRET!,
        }),
        CredentialsProvider({
            name: "Credentials",
            credentials: {
                email: { label: "Email", type: "text" },
                password: { label: "Password", type: "password" },
            },
            async authorize(credentials) {
                if (!credentials?.email || !credentials?.password) {
                    throw new Error("Missing email or password");
                }

                const user = await prisma.user.findUnique({
                    where: { email: credentials.email },
                    include: { profile: true },
                });

                if (!user) {
                    throw new Error("User not found");
                }

                if (!user.emailVerified) {
                    throw new Error("Please verify your email before logging in.");
                }

                const passwordMatch = await bcrypt.compare(credentials.password, user.passwordHash!);

                if (!passwordMatch) {
                    throw new Error("Invalid credentials.");
                }

                return {
                    id: user.id.toString(),
                    email: user.email,
                    name: user.username,
                    image: user.profile?.avatar || undefined,
                    role: user.role,
                } as unknown as User;
            },
        }),
    ],
    callbacks: {
        /**
         * @param {object} sessionInfo
         * @param {User} sessionInfo.user
         * @param {Account} sessionInfo.account
         * @returns {Promise<boolean>}
         */
        async signIn({ user, account }: { user: User | AdapterUser; account: Account | null }): Promise<boolean> {
            if (!account) {
                return false;
            }
            if (account.provider === "google" || account.provider === "github") {
                if (!user.email) {
                    return false;
                }

                try {
                    const userEmail = user.email;
                    let existingUser = await prisma.user.findUnique({ where: { email: userEmail } });

                    if (!existingUser) {
                        const emailName = userEmail.split("@")[0] ?? "";
                        for (let attempt = 0; attempt < 3 && !existingUser; attempt++) {
                            const username = await allocateUsername(user.name || emailName || "user");
                            try {
                                existingUser = await prisma.user.create({
                                    data: {
                                        email: userEmail,
                                        username,
                                        firstName: user.name?.split(" ")[0] || "User",
                                        role: "USER",
                                        emailVerified: true,
                                        profile: {
                                            create: {
                                                theme: "LIGHT",
                                                avatar: user.image,
                                                coinWallet: { create: {} },
                                                streaks: { create: {} },
                                            },
                                        },
                                    },
                                });
                            } catch (error) {
                                const isTaken = typeof error === "object"
                                    && error !== null
                                    && "code" in error
                                    && error.code === "P2002";
                                if (!isTaken) throw error;
                                existingUser = await prisma.user.findUnique({ where: { email: userEmail } });
                            }
                        }
                    }

                    if (!existingUser) {
                        return false;
                    }

                    // Attach DB identity so jwt/session use Prisma UUID, not provider id
                    user.id = existingUser.id;
                    user.role = existingUser.role;
                    return true;
                } catch (error) {
                    console.error("OAuth sign-in failed:", error);
                    return false;
                }
            }
            return true;
        },
        async jwt({ token, user }: { token: JWT; user?: User | AdapterUser }) {
            if (user) {
                token.id = user.id;
                token.email = user.email;
                token.avatar = user.image;
                token.role = user.role;
            }

            const userId = typeof token.id === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(token.id)
                ? token.id
                : undefined;
            const email = typeof token.email === "string" && token.email.length > 0 ? token.email : undefined;
            const byId = userId
                ? await prisma.user.findUnique({
                    where: { id: userId },
                    select: { id: true, role: true },
                })
                : null;
            const synced = byId ?? (email
                ? await prisma.user.findUnique({
                    where: { email },
                    select: { id: true, role: true },
                })
                : null);

            if (synced) {
                token.id = synced.id;
                token.role = synced.role;
            }

            return token;
        },
        async session({
            session,
            token,
        }: {
            session: Session;
            token: JWT;
        }) {
            if (session.user) {
                session.user.id = token.id as string;
                session.user.email = token.email ?? session.user.email;
                session.user.image = (token.avatar as string | undefined) ?? session.user.image;
                session.user.role = token.role as string;
            }
            return session;
        },
    },
    session: {
        strategy: "jwt" as const,
        maxAge: 60 * 60 * 24 * 7, // 7 days
    },
    secret: process.env.NEXTAUTH_SECRET || process.env.AUTH_SECRET,
    pages: {
        signIn: "/auth/login",
        error: "/auth/error",
    },
};

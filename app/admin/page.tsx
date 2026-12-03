import Link from "next/link";
import { redirect } from "next/navigation";
import { getAuthUser } from "@/lib/auth";
import { getAdminDashboard } from "@/lib/adminDashboard";

function formatWhen(value: string | null) {
    if (!value) return "In progress";
    return new Intl.DateTimeFormat("en", {
        month: "short",
        day: "numeric",
        hour: "numeric",
        minute: "2-digit",
    }).format(new Date(value));
}

export default async function AdminDashboardPage() {
    const user = await getAuthUser();

    if (!user) {
        redirect("/auth/login?callbackUrl=/admin");
    }

    if (user.role !== "ADMIN") {
        redirect("/dashboard");
    }

    const data = await getAdminDashboard();
    const passRate = data.stats.attempts
        ? Math.round((data.stats.passedAttempts / data.stats.attempts) * 100)
        : 0;

    const stats = [
        { label: "Learners", value: data.stats.users, detail: `${data.stats.verifiedUsers} verified` },
        { label: "Lessons", value: data.stats.tutorials, detail: "Published in the library" },
        { label: "Quizzes", value: data.stats.quizzes, detail: `${passRate}% of attempts passed` },
        { label: "Paths", value: data.stats.paths, detail: `${data.missingSteps.length} steps still have no lessons` },
    ];

    return (
        <div className="h-[calc(100dvh-4rem)] overflow-y-auto bg-background">
            <div className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6 lg:py-10">
                <div>
                    <p className="text-sm font-medium text-primary">Administration</p>
                    <h1 className="mt-1 text-3xl font-semibold tracking-tight">Overview</h1>
                    <p className="mt-2 max-w-2xl text-muted-foreground">
                        Learners, content, and quiz activity across Skill Route.
                    </p>
                </div>

                <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    {stats.map((stat) => (
                        <article key={stat.label} className="rounded-2xl border border-border bg-card p-5">
                            <p className="text-sm text-muted-foreground">{stat.label}</p>
                            <p className="mt-2 text-3xl font-semibold tracking-tight">{stat.value}</p>
                            <p className="mt-2 text-sm text-muted-foreground">{stat.detail}</p>
                        </article>
                    ))}
                </section>

                <section className="grid gap-6 lg:grid-cols-2">
                    <article className="rounded-2xl border border-border bg-card p-5">
                        <h2 className="text-lg font-semibold">Top learners</h2>
                        <ul className="mt-4 divide-y divide-border">
                            {data.topLearners.map((learner) => (
                                <li key={learner.id} className="flex items-center justify-between gap-3 py-3">
                                    <div>
                                        <p className="font-medium">{learner.name || learner.username}</p>
                                        <p className="text-sm text-muted-foreground">@{learner.username}</p>
                                    </div>
                                    <p className="text-right text-sm">
                                        <span className="font-medium">Level {learner.level}</span>
                                        <span className="mt-0.5 block text-muted-foreground">
                                            {learner.xp} XP · {learner.rank}
                                        </span>
                                    </p>
                                </li>
                            ))}
                        </ul>
                    </article>

                    <article className="rounded-2xl border border-border bg-card p-5">
                        <h2 className="text-lg font-semibold">Newest accounts</h2>
                        <ul className="mt-4 divide-y divide-border">
                            {data.recentUsers.map((account) => (
                                <li key={account.id} className="flex items-center justify-between gap-3 py-3">
                                    <div>
                                        <p className="font-medium">{account.name || account.username}</p>
                                        <p className="text-sm text-muted-foreground">{account.email}</p>
                                    </div>
                                    <p className="text-right text-sm">
                                        <span className="font-medium">{account.role}</span>
                                        <span className="mt-0.5 block text-muted-foreground">
                                            {formatWhen(account.createdAt)}
                                        </span>
                                    </p>
                                </li>
                            ))}
                        </ul>
                    </article>
                </section>

                <section className="rounded-2xl border border-border bg-card p-5">
                    <h2 className="text-lg font-semibold">Recent quiz attempts</h2>
                    <div className="mt-4 overflow-x-auto">
                        <table className="w-full min-w-[36rem] text-left text-sm">
                            <thead className="text-muted-foreground">
                                <tr>
                                    <th className="py-2 font-medium">Learner</th>
                                    <th className="py-2 font-medium">Quiz</th>
                                    <th className="py-2 font-medium">Score</th>
                                    <th className="py-2 font-medium">Result</th>
                                    <th className="py-2 font-medium">When</th>
                                </tr>
                            </thead>
                            <tbody>
                                {data.recentAttempts.map((attempt) => (
                                    <tr key={attempt.id} className="border-t border-border">
                                        <td className="py-3">{attempt.learner}</td>
                                        <td className="py-3">{attempt.quiz}</td>
                                        <td className="py-3">{attempt.score}</td>
                                        <td className="py-3">{attempt.isPassed ? "Passed" : "Not passed"}</td>
                                        <td className="py-3 text-muted-foreground">{formatWhen(attempt.completedAt)}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </section>

                <section className="rounded-2xl border border-border bg-card p-5">
                    <div className="flex items-end justify-between gap-4">
                        <div>
                            <h2 className="text-lg font-semibold">Steps without lessons</h2>
                            <p className="mt-1 text-sm text-muted-foreground">
                                These roadmap steps do not match a lesson category or title.
                            </p>
                        </div>
                        <Link href="/roadmaps" className="text-sm font-medium text-primary">
                            Open paths
                        </Link>
                    </div>
                    {data.missingSteps.length === 0 ? (
                        <p className="mt-4 text-sm text-muted-foreground">Every roadmap step has at least one lesson.</p>
                    ) : (
                        <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                            {data.missingSteps.map((step) => (
                                <li key={step.title} className="rounded-xl border border-border px-4 py-3">
                                    <p className="font-medium">{step.title}</p>
                                    <p className="mt-1 text-sm text-muted-foreground">
                                        {step.roadmaps.join(", ") || "Unassigned"}
                                    </p>
                                </li>
                            ))}
                        </ul>
                    )}
                </section>
            </div>
        </div>
    );
}

"use client";

import { useSession } from "next-auth/react";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { fetchAllBadges } from "@/lib/api";
import BadgeGrid from "@/components/badges/BadgeGrid";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { BadgesSkeleton } from "@/components/skeletons";

export default function BadgesPage() {
    const { status } = useSession();
    const isAuthenticated = status === "authenticated";

    const { data: badges, isLoading } = useQuery({
        queryKey: ["badges", "all"],
        queryFn: () => fetchAllBadges(),
        enabled: isAuthenticated,
        refetchOnWindowFocus: false,
    });

    if (status === "loading" || isLoading) {
        return <BadgesSkeleton />;
    }

    if (status === "unauthenticated") {
        return (
            <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
                <Card className="rounded-2xl border-border shadow-sm">
                    <CardContent className="space-y-4 py-12 text-center">
                        <p className="text-muted-foreground">
                            Sign in to view your badge collection and celebrate your progress.
                        </p>
                        <Button asChild>
                            <Link href="/auth/login">Login</Link>
                        </Button>
                    </CardContent>
                </Card>
            </div>
        );
    }

    const earnedCount = badges?.filter((badge) => badge.earned).length ?? 0;

    return (
        <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:py-10">
            <div>
                <p className="text-sm font-semibold text-primary">Celebrate your progress</p>
                <h1 className="mt-2 text-3xl font-semibold tracking-tight">Your achievements</h1>
                <p className="mt-2 text-muted-foreground">
                    Milestones earned by learning, practicing, and showing up.
                </p>
            </div>
            <Card className="rounded-2xl border-border shadow-sm">
                <CardHeader>
                    <CardTitle className="text-xl">Badge collection</CardTitle>
                    <CardDescription>
                        Earn badges by passing quizzes, completing tutorials, finishing roadmap
                        steps, building streaks, and collecting XP and coins.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <p className="mb-6 inline-flex rounded-full bg-secondary px-3 py-1.5 text-sm font-medium text-secondary-foreground">
                        {earnedCount} of {badges?.length ?? 0} earned
                    </p>
                    <BadgeGrid badges={badges ?? []} showHeader={false} />
                </CardContent>
            </Card>
        </div>
    );
}

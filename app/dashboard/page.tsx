"use client";

import { useSession } from "next-auth/react";
import { useQuery } from "@tanstack/react-query";
import { fetchProfile } from "@/lib/api";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import dynamic from "next/dynamic";
import RecentActivities from "@/components/RecentActivities";
import { Progress } from "@/components/ui/progress";
import Leaderboard from "@/components/dashboard/Leaderboard";
import UserProfile from "@/components/dashboard/Profile";
import UserBadge from "@/components/dashboard/UserBadge";
import DailyRewards from "@/components/dashboard/DailyRewards";
import { DashboardSkeleton, TransactionHistorySkeleton } from "@/components/skeletons";
import { ArrowUpRight, BookOpenCheck, Brain, Coins, Sparkles } from "lucide-react";
import Link from "next/link";

const TransactionHistory = dynamic(
  () => import("@/components/TransactionHistory"),
  {
    loading: () => <TransactionHistorySkeleton />,
    ssr: false,
  }
);

export default function Dashboard() {
  const { status } = useSession();

  const isAuthenticated = status === "authenticated";

  const { data: profile, isLoading: isProfileLoading } = useQuery({
    queryKey: ["profile"],
    queryFn: () => fetchProfile(),
    enabled: isAuthenticated,
    staleTime: 2 * 60 * 1000,
  });

  const {
    completedTutorials,
    totalTutorials,
    completedQuizzes,
    totalQuizzes,
    earnedBadges,
    coins,
    level,
    xp,
    rank,
    avatar,
    firstName,
    lastName,
    username,
    email,
    streakCount,
    longestStreak,
    lastActivities,
  } = profile || {};

  const completedTutorialCount = completedTutorials?.length ?? 0;
  const completedQuizCount = completedQuizzes?.length ?? 0;
  const tutorialsCompletedPercentage =
    (completedTutorialCount / (totalTutorials || 1)) * 100;
  const quizzesCompletedPercentage =
    (completedQuizCount / (totalQuizzes || 1)) * 100;

  if (status === "loading" || isProfileLoading) {
    return <DashboardSkeleton />;
  }

  if (status === "unauthenticated") {
    return null;
  }

  return (
    <div className="h-[calc(100dvh-4rem)] overflow-y-auto bg-background">
      <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:py-10">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-sm font-medium text-primary">Your learning space</p>
            <h1 className="mt-1 text-3xl font-semibold tracking-tight">
              Welcome back, {firstName || "Learner"}
            </h1>
            <p className="mt-2 text-muted-foreground">
              Keep your momentum going. Every focused session moves you forward.
            </p>
          </div>
          <Link
            href="/roadmaps"
            className="inline-flex items-center gap-2 self-start rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition hover:opacity-90 sm:self-auto"
          >
            Continue learning
            <ArrowUpRight className="size-4" />
          </Link>
        </div>

        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4" aria-label="Learning stats">
          <StatCard
            icon={BookOpenCheck}
            label="Tutorials completed"
            value={completedTutorialCount}
            detail={`${totalTutorials ?? 0} in your library`}
            color="bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300"
          />
          <StatCard
            icon={Brain}
            label="Quizzes completed"
            value={completedQuizCount}
            detail={`${totalQuizzes ?? 0} available to practice`}
            color="bg-sky-50 text-sky-700 dark:bg-sky-950 dark:text-sky-300"
          />
          <StatCard
            icon={Sparkles}
            label="Current streak"
            value={`${streakCount ?? 0} days`}
            detail={`Your best: ${longestStreak ?? 0} days`}
            color="bg-amber-50 text-amber-700 dark:bg-amber-950 dark:text-amber-300"
          />
          <StatCard
            icon={Coins}
            label="Learning coins"
            value={coins ?? 0}
            detail="Earn more by showing up"
            color="bg-violet-50 text-violet-700 dark:bg-violet-950 dark:text-violet-300"
          />
        </section>

        <section className="grid gap-6 lg:grid-cols-[minmax(0,1.55fr)_minmax(18rem,0.85fr)]">
          <Card className="rounded-2xl border-border p-5 shadow-sm sm:p-6">
            <UserProfile
              firstName={firstName!}
              lastName={lastName!}
              username={username!}
              avatar={avatar!}
              rank={rank!}
              xp={xp!}
              coins={coins!}
              level={level!}
              email={email!}
              streakCount={streakCount!}
              longestStreak={longestStreak!}
            />
          </Card>
          <DailyRewards />
        </section>

        <Card className="rounded-2xl border-border p-5 shadow-sm sm:p-6">
          <UserBadge badges={earnedBadges ?? []} />
        </Card>

        <section className="grid gap-6 lg:grid-cols-[minmax(0,1.5fr)_minmax(18rem,0.8fr)]">
          <div className="min-w-0">
            <div className="mb-4">
              <h2 className="text-xl font-semibold tracking-tight">Your progress</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                A little consistency goes a long way.
              </p>
            </div>
            <Tabs defaultValue="progress">
              <TabsList className="mb-4 h-auto flex-wrap justify-start gap-1 rounded-xl bg-muted p-1">
                <TabsTrigger value="progress" className="rounded-lg px-4">
                  Progress
                </TabsTrigger>
                <TabsTrigger value="leaderboard" className="rounded-lg px-4">
                  Leaderboard
                </TabsTrigger>
                <TabsTrigger value="activity" className="rounded-lg px-4">
                  Recent activity
                </TabsTrigger>
              </TabsList>
              <TabsContent value="progress" className="mt-0">
                <Card className="rounded-2xl border-border shadow-sm">
                  <CardContent className="space-y-6 p-5 sm:p-6">
                    <ProgressItem
                      label="Tutorials completed"
                      count={`${completedTutorialCount} of ${totalTutorials ?? 0}`}
                      value={tutorialsCompletedPercentage}
                    />
                    <ProgressItem
                      label="Quizzes completed"
                      count={`${completedQuizCount} of ${totalQuizzes ?? 0}`}
                      value={quizzesCompletedPercentage}
                    />
                  </CardContent>
                </Card>
              </TabsContent>
              <TabsContent value="leaderboard" className="mt-0">
                <Card className="rounded-2xl border-border shadow-sm">
                  <CardContent className="p-5 sm:p-6">
                    <Leaderboard />
                  </CardContent>
                </Card>
              </TabsContent>
              <TabsContent value="activity" className="mt-0">
                <Card className="rounded-2xl border-border shadow-sm">
                  <CardContent className="p-5 sm:p-6">
                    <RecentActivities activities={lastActivities ?? []} />
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>
          <div className="min-w-0">
            <div className="mb-4">
              <h2 className="text-xl font-semibold tracking-tight">Coin history</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Rewards from your learning activity.
              </p>
            </div>
            <TransactionHistory />
          </div>
        </section>
      </div>
    </div>
  );
}

function StatCard({
  icon: Icon,
  label,
  value,
  detail,
  color,
}: {
  icon: typeof BookOpenCheck;
  label: string;
  value: string | number;
  detail: string;
  color: string;
}) {
  return (
    <Card className="flex-row items-start gap-4 rounded-2xl border-border p-4 shadow-sm">
      <span className={`flex size-11 shrink-0 items-center justify-center rounded-xl ${color}`}>
        <Icon className="size-5" />
      </span>
      <div className="min-w-0">
        <p className="text-sm text-muted-foreground">{label}</p>
        <p className="mt-1 text-2xl font-semibold tracking-tight">{value}</p>
        <p className="mt-0.5 truncate text-xs text-muted-foreground">{detail}</p>
      </div>
    </Card>
  );
}

function ProgressItem({
  label,
  count,
  value,
}: {
  label: string;
  count: string;
  value: number;
}) {
  return (
    <div>
      <div className="mb-2 flex items-center justify-between gap-3">
        <p className="font-medium">{label}</p>
        <span className="text-sm text-muted-foreground">{count}</span>
      </div>
      <Progress value={value} className="h-2.5" />
    </div>
  );
}

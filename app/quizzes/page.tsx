"use client";

import { fetchQuizzes } from "@/lib/api";
import { shouldLockQuiz } from "@/lib/helper";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useSession } from "next-auth/react";
import clsx from "clsx";
import { Button } from "@/components/ui/button";
import { QuizzesSkeleton } from "@/components/skeletons";
import { ArrowRight, Brain, Clock3, LockKeyhole, RotateCcw } from "lucide-react";

export default function QuizzesPage() {
  const { status } = useSession();
  const isLoggedIn = status === "authenticated";

  const { data, error, isLoading, refetch } = useQuery({
    queryKey: ["quizzes"],
    queryFn: async () => {
      const quizzes = await fetchQuizzes();
      return quizzes.map((quiz) => ({
        ...quiz,
        timeLimit: quiz.timeLimit ?? null,
        tutorialId: quiz.tutorialId ?? null,
        attempts: quiz.attempts ?? [],
      }));
    },
    refetchOnWindowFocus: false,
  });

  if (isLoading) {
    return <QuizzesSkeleton />;
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:py-10">
      <div className="mb-8 max-w-2xl">
        <p className="text-sm font-semibold text-primary">Practice and remember</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">Knowledge checks</h1>
        <p className="mt-3 leading-6 text-muted-foreground">
          Take a quick quiz to reinforce what you&apos;ve learned and see where
          you can grow next.
        </p>
      </div>

      {error && (
        <div role="alert" className="flex flex-col items-center justify-center space-y-4 rounded-2xl border border-destructive/20 bg-card p-10 text-center">
          <p className="text-lg font-medium text-destructive">We couldn&apos;t load your quizzes.</p>
          <p className="text-sm text-muted-foreground">{error.message}</p>
          <Button
            onClick={() => refetch()}
            className="rounded-xl"
          >
            <RotateCcw className="mr-2 size-4" />
            Try again
          </Button>
        </div>
      )}

      {data && data.length === 0 && (
        <div className="rounded-2xl border border-dashed border-border bg-card px-6 py-14 text-center">
          <Brain className="mx-auto size-9 text-muted-foreground" />
          <h2 className="mt-4 text-lg font-semibold">No quizzes just yet</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Check back soon for new ways to practice.
          </p>
        </div>
      )}

      {data && data.length > 0 && (
        <div
          className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3"
          aria-live="polite"
        >
          {data.map((quiz) => {
            const attempts = quiz?.attempts ?? [];

            let buttonText = "Start Quiz";

            if (
              attempts.length === 1 &&
              quiz.passPercentage < (attempts[0].score / quiz.maxScore) * 100
            ) {
              buttonText = "Retry Quiz";
            } else if (attempts.length > 0) {
              buttonText = "Reattempt Quiz";
            }

            const isLocked =
              !isLoggedIn || quiz?.tutorialLocked || shouldLockQuiz(data, quiz);

            return (
              <div
                key={quiz.id}
                className={clsx(
                  "flex min-h-64 flex-col rounded-2xl border border-border bg-card p-5 shadow-sm transition hover:shadow-md",
                  isLocked && "opacity-75"
                )}
              >
                <div className="mb-5 flex items-start justify-between gap-3">
                  <span className="flex size-11 items-center justify-center rounded-xl bg-secondary text-secondary-foreground">
                    <Brain className="size-5" />
                  </span>
                  {attempts.length > 0 && (
                    <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
                      In progress
                    </span>
                  )}
                </div>
                <h2 className="text-lg font-semibold leading-snug">{quiz.title}</h2>
                <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">
                  {quiz.tutorial?.title || "Skill practice"}
                </p>
                <div className="mt-4 flex items-center gap-2 text-sm text-muted-foreground">
                  <Clock3 className="size-4" />
                  {quiz.isTimed
                    ? `${Math.ceil((quiz.timeLimit ?? 0) / 60)} min`
                    : "Go at your own pace"}
                </div>

                {isLocked ? (
                  <Button
                    disabled
                    variant="secondary"
                    className="mt-auto w-full cursor-not-allowed rounded-xl"
                  >
                    <LockKeyhole className="mr-2 size-4" />
                    {!isLoggedIn ? "Sign in to unlock" : "Complete the tutorial to unlock"}
                  </Button>
                ) : (
                  <Link href={`/quizzes/${quiz.id}`} className="mt-auto pt-5">
                    <Button
                      className="w-full cursor-pointer rounded-xl"
                    >
                      {buttonText}
                      <ArrowRight className="ml-2 size-4" />
                    </Button>
                  </Link>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

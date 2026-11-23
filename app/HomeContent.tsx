"use client";

import Link from "next/link";
import {
  ArrowRight,
  BookOpenCheck,
  Brain,
  Check,
  Code2,
  Flame,
  Map,
  Sparkles,
  Trophy,
} from "lucide-react";
import { AUTH_REGISTER_PATH } from "@/lib/authNav";

const highlights = [
  {
    icon: Map,
    title: "A clear path forward",
    description:
      "Follow structured roadmaps that turn big goals into small, achievable steps.",
    color: "bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300",
  },
  {
    icon: Code2,
    title: "Learn by doing",
    description:
      "Practice with focused tutorials and interactive challenges built for real progress.",
    color: "bg-sky-50 text-sky-700 dark:bg-sky-950 dark:text-sky-300",
  },
  {
    icon: Trophy,
    title: "See how far you’ve come",
    description:
      "Track your streak, celebrate milestones, and keep your learning momentum going.",
    color: "bg-amber-50 text-amber-700 dark:bg-amber-950 dark:text-amber-300",
  },
];

export default function HomeContent({
  isAuthenticated,
}: {
  isAuthenticated: boolean;
}) {
  const getStartedHref = isAuthenticated ? "/roadmaps" : AUTH_REGISTER_PATH;

  return (
    <div className="min-h-full overflow-y-auto bg-background text-foreground">
      <section className="mx-auto max-w-7xl px-4 pb-14 pt-10 sm:px-6 sm:pb-20 sm:pt-14">
        <div className="relative overflow-hidden rounded-[2rem] bg-slate-950 px-6 py-12 text-white shadow-xl sm:px-12 sm:py-16 lg:px-16">
          <div className="pointer-events-none absolute -right-20 -top-32 size-96 rounded-full bg-emerald-400/20 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-48 left-1/3 size-96 rounded-full bg-teal-500/20 blur-3xl" />
          <div className="relative grid items-center gap-12 lg:grid-cols-[1.15fr_0.85fr]">
            <div className="max-w-2xl">
              <span className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-1.5 text-sm font-medium text-emerald-100">
                <Sparkles className="size-4" />
                Make learning a daily habit
              </span>
              <h1 className="text-4xl font-semibold leading-tight tracking-tight sm:text-5xl lg:text-6xl">
                Build skills.
                <br />
                <span className="text-emerald-300">Find your next step.</span>
              </h1>
              <p className="mt-5 max-w-xl text-base leading-7 text-slate-300 sm:text-lg">
                Learn at your own pace with guided paths, practical tutorials,
                and quick quizzes that make every study session count.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link
                  href={getStartedHref}
                  className="inline-flex items-center gap-2 rounded-xl bg-emerald-400 px-5 py-3 font-semibold text-slate-950 transition hover:bg-emerald-300"
                >
                  {isAuthenticated ? "Continue learning" : "Start learning free"}
                  <ArrowRight className="size-4" />
                </Link>
                <Link
                  href={isAuthenticated ? "/tutorials" : AUTH_REGISTER_PATH}
                  className="inline-flex items-center gap-2 rounded-xl border border-white/20 px-5 py-3 font-medium text-white transition hover:bg-white/10"
                >
                  <BookOpenCheck className="size-4" />
                  Explore tutorials
                </Link>
              </div>
              <div className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-slate-300">
                <span className="inline-flex items-center gap-2">
                  <Check className="size-4 text-emerald-300" />
                  Learn at your pace
                </span>
                <span className="inline-flex items-center gap-2">
                  <Check className="size-4 text-emerald-300" />
                  Progress you can see
                </span>
              </div>
            </div>

            <div className="relative mx-auto w-full max-w-sm">
              <div className="rounded-3xl border border-white/10 bg-white/[0.08] p-5 shadow-2xl backdrop-blur">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-slate-300">Your learning rhythm</p>
                    <p className="mt-1 text-xl font-semibold">One step at a time</p>
                  </div>
                  <div className="flex size-11 items-center justify-center rounded-2xl bg-orange-400/15 text-orange-300">
                    <Flame className="size-5" />
                  </div>
                </div>
                <div className="mt-6 space-y-3">
                  <div className="flex items-center gap-3 rounded-2xl bg-white/10 p-3.5">
                    <span className="flex size-10 items-center justify-center rounded-xl bg-emerald-400/15 text-emerald-300">
                      <Map className="size-5" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium">Choose a learning path</p>
                      <p className="mt-0.5 text-xs text-slate-300">Know what to learn next</p>
                    </div>
                    <Check className="size-4 text-emerald-300" />
                  </div>
                  <div className="flex items-center gap-3 rounded-2xl bg-white/10 p-3.5">
                    <span className="flex size-10 items-center justify-center rounded-xl bg-sky-400/15 text-sky-300">
                      <BookOpenCheck className="size-5" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium">Practice a new skill</p>
                      <p className="mt-0.5 text-xs text-slate-300">Short, hands-on lessons</p>
                    </div>
                    <span className="size-2 rounded-full bg-sky-300" />
                  </div>
                  <div className="flex items-center gap-3 rounded-2xl bg-white/10 p-3.5">
                    <span className="flex size-10 items-center justify-center rounded-xl bg-violet-400/15 text-violet-300">
                      <Brain className="size-5" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium">Check your understanding</p>
                      <p className="mt-0.5 text-xs text-slate-300">Build confidence as you go</p>
                    </div>
                    <span className="text-xs text-slate-300">Next</span>
                  </div>
                </div>
                <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-4 text-sm">
                  <span className="text-slate-300">Small wins add up</span>
                  <span className="font-medium text-emerald-300">Keep going →</span>
                </div>
              </div>
              <div className="absolute -bottom-5 -left-5 hidden items-center gap-2 rounded-xl border border-white/10 bg-slate-900 px-4 py-3 text-sm shadow-lg sm:flex">
                <Trophy className="size-4 text-amber-300" />
                <span className="text-slate-200">Celebrate every milestone</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 sm:pb-20">
        <div className="mx-auto mb-9 max-w-2xl text-center">
          <p className="text-sm font-semibold uppercase tracking-[0.16em] text-primary">
            A better way to grow
          </p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
            Learning that moves with you
          </h2>
          <p className="mt-3 text-muted-foreground">
            Build a routine around clear goals, meaningful practice, and
            progress worth celebrating.
          </p>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {highlights.map(({ icon: Icon, title, description, color }, index) => (
            <article
              key={title}
              className="rounded-2xl border border-border bg-card p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
            >
              <div className={`mb-5 flex size-12 items-center justify-center rounded-2xl ${color}`}>
                <Icon className="size-5" />
              </div>
              <p className="text-sm font-medium text-muted-foreground">
                0{index + 1}
              </p>
              <h3 className="mt-2 text-lg font-semibold">{title}</h3>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                {description}
              </p>
            </article>
          ))}
        </div>
      </section>

      {!isAuthenticated && (
        <section className="border-t border-border bg-card">
          <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-5 px-4 py-10 text-center sm:px-6 md:flex-row md:text-left">
            <div>
              <h2 className="text-2xl font-semibold tracking-tight">
                Ready for your next small win?
              </h2>
              <p className="mt-1 text-muted-foreground">
                Create a free account and make your learning plan your own.
              </p>
            </div>
            <Link
              href={AUTH_REGISTER_PATH}
              className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-primary px-5 py-3 font-semibold text-primary-foreground transition hover:opacity-90"
            >
              Create your account
              <ArrowRight className="size-4" />
            </Link>
          </div>
        </section>
      )}
    </div>
  );
}

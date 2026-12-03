"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { useSession } from "next-auth/react";
import { fetchTutorials } from "@/lib/api";
import { TutorialsSkeleton } from "@/components/skeletons";
import { lessonsForStep } from "@/lib/lessonPath";

export default function CategoryTutorialsPage() {
  const params = useParams();
  const raw = Array.isArray(params.category) ? params.category[0] : params.category;
  const category = decodeURIComponent(raw ?? "");
  const { data: session, status } = useSession();
  const userId = session?.user?.id;

  const { data: tutorials, isLoading } = useQuery({
    queryKey: ["tutorials", userId],
    queryFn: fetchTutorials,
    refetchOnWindowFocus: false,
  });

  if (status === "loading" || isLoading) {
    return <TutorialsSkeleton />;
  }

  const lessons = lessonsForStep(tutorials ?? [], category);
  const start = lessons.find((tutorial) => !tutorial.isLocked) ?? lessons[0];

  return (
    <div className="mx-auto max-w-2xl space-y-4 p-8">
      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary">
        Category
      </p>
      <h1 className="text-3xl font-bold">{category}</h1>
      {lessons.length === 0 ? (
        <p className="text-muted-foreground">
          No lessons are published for this step yet.
        </p>
      ) : (
        <>
          <p className="text-muted-foreground">
            {lessons.length} {lessons.length === 1 ? "lesson" : "lessons"}. Open
            one from the list, then take that lesson&apos;s quiz.
          </p>
          {start && (
            <Link
              href={`/tutorials/${start.id}`}
              className="inline-flex rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground"
            >
              {start.isLocked ? "View first lesson" : `Start ${start.title}`}
            </Link>
          )}
        </>
      )}
    </div>
  );
}

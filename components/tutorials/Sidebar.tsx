"use client";

import { useParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { fetchTutorials, fetchUserCoins } from "@/lib/api";
import { useSession } from "next-auth/react";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Coins } from "lucide-react";
import TutorialCard from "./TutorialCard";
import { Tutorial } from "@/lib/interfaces";
import { TutorialsSidebarSkeleton } from "@/components/skeletons";
import { lessonsForStep } from "@/lib/lessonPath";

export default function Sidebar() {
  const { id: activeTutorialId, category: paramsCategory } = useParams();
  const { data: session, status } = useSession();
  const userId = session?.user?.id;
  const isAuthenticated = status === "authenticated" && !!userId;

  const { data: tutorials, isLoading: loadingTutorials } = useQuery({
    queryKey: ["tutorials", userId],
    queryFn: fetchTutorials,
    enabled: isAuthenticated,
    refetchOnWindowFocus: false,
  });

  const { data: userCoins, isLoading: loadingCoins } = useQuery({
    queryKey: ["userCoins", userId],
    queryFn: () => fetchUserCoins(userId!),
    enabled: isAuthenticated,
    refetchOnWindowFocus: false,
  });

  const currentTutorialId = Array.isArray(activeTutorialId)
    ? activeTutorialId[0]
    : activeTutorialId;

  const categoryParam = Array.isArray(paramsCategory)
    ? paramsCategory[0]
    : paramsCategory;
  const routeCategory = categoryParam
    ? decodeURIComponent(categoryParam)
    : undefined;

  const activeTutorial = tutorials?.find(
    (tutorial) => tutorial.id === currentTutorialId
  );
  const activeCategory = routeCategory ?? activeTutorial?.category ?? undefined;
  const visibleTutorials = activeCategory
    ? lessonsForStep(tutorials ?? [], activeCategory)
    : tutorials;

  if (status === "loading" || loadingTutorials) {
    return <TutorialsSidebarSkeleton />;
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary">
            Learn by doing
          </p>
          <h2 className="mt-1 text-xl font-semibold tracking-tight">
            {activeCategory ?? "Tutorials"}
          </h2>
        </div>
        {loadingCoins ? (
          <Skeleton className="h-7 w-16 rounded-full" />
        ) : (
          <Badge variant="secondary" className="gap-1.5 rounded-full px-3 py-1">
            <Coins className="size-4 text-amber-700 dark:text-amber-300" />
            {userCoins?.balance ?? 0}
          </Badge>
        )}
      </div>

      {visibleTutorials?.map((tutorial: Tutorial & { isCompleted?: boolean }) => {
          const isActive = tutorial.id === currentTutorialId;
          return (
            <TutorialCard
              key={tutorial.id}
              tutorial={tutorial}
              isCompleted={tutorial.isCompleted ?? false}
              isActive={isActive}
            />
          );
        })}
    </div>
  );
}

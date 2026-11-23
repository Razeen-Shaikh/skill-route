"use client";

import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { ArrowRight, BookOpenCheck, CheckCircle } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { fetchRoadmaps } from "@/lib/api";
import { RoadmapsSkeleton } from "@/components/skeletons";

const SelectRoadmapPage = () => {
  const router = useRouter();

  const { data: roadmaps, isLoading } = useQuery({
    queryKey: ["roadmaps"],
    queryFn: () => fetchRoadmaps(),
    refetchOnWindowFocus: false,
  });

  const handleRoadmapClick = (roadmapId: string) => {
    router.push(`/roadmaps/${roadmapId}`);
  };

  if (isLoading) {
    return <RoadmapsSkeleton />;
  }

  if (!roadmaps || roadmaps.length === 0) {
    return (
      <div className="flex min-h-full items-center justify-center">
        <p>No roadmaps found.</p>
      </div>
    );
  }

  return (
    <div className="min-h-full w-full bg-background px-4 py-8 sm:px-6 lg:py-10">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8 max-w-2xl">
          <p className="text-sm font-semibold text-primary">Your next chapter</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
            Choose a learning path
          </h1>
          <p className="mt-3 leading-6 text-muted-foreground">
            Pick a roadmap to turn your goals into a clear sequence of lessons
            and practice.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {roadmaps.map((roadmap) => (
            <motion.button
              key={roadmap.id}
              type="button"
              className="group min-h-64 w-full cursor-pointer rounded-2xl border border-border bg-card p-6 text-left shadow-sm transition-shadow duration-300 hover:shadow-lg"
              onClick={() => handleRoadmapClick(roadmap.id)}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              whileHover={{ y: -4 }}
              transition={{ duration: 0.3, ease: "easeOut" }}
            >
              <div className="flex h-full flex-col">
                <div className="mb-5 flex items-start justify-between gap-3">
                  <span className="flex size-11 items-center justify-center rounded-xl bg-secondary text-secondary-foreground">
                    <BookOpenCheck className="size-5" />
                  </span>
                  {roadmap.category && (
                    <span className="rounded-full bg-muted px-3 py-1 text-xs font-medium text-muted-foreground">
                      {roadmap.category}
                    </span>
                  )}
                </div>
                <h2 className="text-xl font-semibold tracking-tight">{roadmap.title}</h2>
                <p className="mt-2 flex-1 text-sm leading-6 text-muted-foreground">
                  {(roadmap.description ?? "").length > 140
                    ? `${(roadmap.description ?? "").slice(0, 137)}...`
                    : roadmap.description || "A guided path to help you build practical skills."}
                </p>
                <div className="mt-6 flex items-center justify-between border-t border-border pt-4">
                  <span className="inline-flex items-center gap-2 text-sm font-medium text-primary">
                    <CheckCircle className="size-4" />
                    Start learning
                  </span>
                  <ArrowRight className="size-4 text-muted-foreground transition group-hover:translate-x-1 group-hover:text-primary" />
                </div>
              </div>
            </motion.button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default SelectRoadmapPage;

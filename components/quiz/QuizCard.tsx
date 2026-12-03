import Link from "next/link";
import React from "react";
import clsx from "clsx";
import { Quiz } from "@/lib/interfaces";
import { formatDate } from "@/lib/helper";

const QuizCard = ({
  quiz,
  tutorialId,
  isCompleted,
  score,
  completedAt,
}: {
  quiz: Quiz;
  tutorialId: string;
  isCompleted: boolean;
  score: number;
  completedAt: string;
}) => {
  const { id, title, isTimed, timeLimit } = quiz;
  const href = `/tutorials/${tutorialId}/quiz/${id}`;

  return (
    <Link href={href} aria-label={`Open quiz: ${title}`} className="block">
      <div
        className={clsx(
          "border p-4 rounded-lg shadow-md transition-all duration-200 space-y-2",
          "hover:shadow-lg hover:scale-[1.02]",
          isCompleted
            ? "bg-emerald-50 border-emerald-800 text-emerald-950 dark:bg-emerald-950/40 dark:border-emerald-300 dark:text-emerald-50"
            : "bg-card text-card-foreground border-border"
        )}
      >
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-lg font-semibold">{title}</h3>
          {isCompleted ? (
            <span className="text-emerald-800 dark:text-emerald-300 text-sm font-medium whitespace-nowrap">
              ✔ Passed | {score} pts
            </span>
          ) : (
            <span className="text-amber-800 dark:text-amber-300 text-sm font-medium">Take quiz →</span>
          )}
        </div>
        <div className="flex items-center justify-between text-sm text-muted-foreground">
          <p>{isTimed ? `⏳ Timed (${timeLimit}s)` : "⏳ Untimed"}</p>
          {isCompleted && completedAt && (
            <p>
              🏆 {formatDate(completedAt)}
            </p>
          )}
        </div>
      </div>
    </Link>
  );
};

export default QuizCard;

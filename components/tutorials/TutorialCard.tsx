import { cn } from "@/lib/utils";
import React from "react";
import { Card, CardHeader, CardTitle, CardContent } from "../ui/card";
import { useRouter } from "next/navigation";
import { Tutorial } from "@/lib/interfaces";
import { CheckCircle2, CirclePlay, LockKeyhole } from "lucide-react";

const TutorialCard = ({
  tutorial: { id, title, description, isLocked },
  isCompleted,
  isActive = false,
}: {
  tutorial: Tutorial;
  isCompleted: boolean;
  isActive?: boolean;
}) => {
  const router = useRouter();

  const handleClick = () => {
    if (!isLocked) {
      router.push(`/tutorials/${id}`);
    }
  };

  return (
    <Card
      onClick={handleClick}
      onKeyDown={(event) => {
        if (!isLocked && (event.key === "Enter" || event.key === " ")) {
          event.preventDefault();
          handleClick();
        }
      }}
      role="button"
      tabIndex={isLocked ? -1 : 0}
      aria-disabled={isLocked}
      className={cn(
        "group gap-3 rounded-2xl border p-4 shadow-none transition-all",
        isLocked
          ? "cursor-not-allowed bg-muted/60 text-muted-foreground opacity-75"
          : "cursor-pointer hover:border-primary/40 hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        isActive && !isLocked && "border-primary/50 bg-secondary/60"
      )}
    >
      <CardHeader className="grid-cols-[1fr_auto] items-center gap-3 px-0 py-0">
        <CardTitle className="text-sm leading-5">{title}</CardTitle>
        {isCompleted ? (
          <CheckCircle2 className="size-4 text-emerald-800 dark:text-emerald-300" />
        ) : isLocked ? (
          <LockKeyhole className="size-4 text-muted-foreground" />
        ) : (
          <CirclePlay className="size-4 text-primary opacity-0 transition-opacity group-hover:opacity-100" />
        )}
      </CardHeader>
      <CardContent className="px-0">
        <p className="line-clamp-2 text-xs leading-5 text-muted-foreground">{description}</p>
        <p className="mt-3 text-xs font-medium text-muted-foreground">
          {isLocked ? "Complete the previous lesson to unlock" : isCompleted ? "Completed" : isActive ? "Currently learning" : "Ready to start"}
        </p>
      </CardContent>
    </Card>
  );
};

export default TutorialCard;

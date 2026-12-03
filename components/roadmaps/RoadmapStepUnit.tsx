import { RoadmapStep } from "@/generated/prisma";
import { motion } from "framer-motion";
import { Lock, CheckCircle } from "lucide-react";
import { useRouter } from "next/navigation";
import { categoryPath } from "@/lib/lessonPath";

export type RoadmapStepWithTutorials = RoadmapStep & {
  tutorials?: { id: string }[];
};

const RoadmapStepUnit = ({
  step,
  roadmapSteps,
}: {
  step: RoadmapStepWithTutorials;
  roadmapSteps: RoadmapStepWithTutorials[];
}) => {
  const router = useRouter();

  const isRootStep = !step.parentId;
  const parent = roadmapSteps.find((candidate) => candidate.id === step.parentId);
  const isUnlocked = isRootStep || Boolean(parent?.completed);

  const handleClick = () => {
    if (!isUnlocked) return;

    if (step.title) {
      router.push(categoryPath(step.title));
    }
  };

  return (
    <motion.div
      data-id={step.id}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
      onClick={handleClick}
      className={`roadmap-step relative w-60 p-6 rounded-xl shadow-lg transition-all border cursor-pointer ${
        isUnlocked
          ? "hover:shadow-xl bg-card text-card-foreground border-border"
          : "bg-muted text-muted-foreground border-border pointer-events-none cursor-default"
      }`}
    >
      {!isUnlocked && (
        <motion.div
          className="absolute top-3 right-3"
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ duration: 0.3 }}
        >
          <Lock size={20} />
        </motion.div>
      )}
      <h3 className="text-lg font-semibold">{step.title}</h3>
      <p className="text-sm">{step.description}</p>
      <div className="w-full bg-background h-2 rounded mt-3 overflow-hidden">
        <motion.div
          className="h-2 bg-primary rounded"
          initial={{ width: "0%" }}
          animate={{ width: `${step.progress}%` }}
          transition={{ duration: 0.5 }}
        />
      </div>
      {step.completed && (
        <motion.p
          className="text-emerald-800 dark:text-emerald-300 mt-4 flex items-center font-medium"
          initial={{ opacity: 0, y: 30, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.3, ease: "easeOut", delay: 0.1 }}
        >
          <CheckCircle className="mr-2" size={20} /> Completed
        </motion.p>
      )}
    </motion.div>
  );
};

export default RoadmapStepUnit;

import { Quiz } from "./interfaces";

export const formatDate = (dateString: string) => {
    if (!dateString) return "";
    const date = new Date(dateString);
    return new Intl.DateTimeFormat("en-US", {
        weekday: "short",
        month: "short",
        day: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
    }).format(date);
};

export function shouldLockQuiz(allQuizzes: Quiz[], currentQuiz: Quiz): boolean {
    const previousQuiz = allQuizzes.find(
        (q) => q.order === (currentQuiz?.order ?? 0) - 1 && q.tutorialId === currentQuiz.tutorialId
    );

    if (!previousQuiz) return false;

    const prevAttempts = previousQuiz.attempts || [];
    const passed = prevAttempts.some(
        (a) => (a.score / previousQuiz.maxScore) * 100 >= previousQuiz.passPercentage
    );

    return !passed;
}

export function getLevelFromXP(xp: number): number {
    let level = 1;
    let requiredXP = 100;
    let totalXP = 0;

    while (xp >= totalXP + requiredXP) {
        totalXP += requiredXP;
        level++;
        requiredXP = level * 100;
    }

    return level;
}

export function getXpRequiredForLevel(level: number): number {
    return level * 100;
}

export function getTotalXpForLevel(level: number): number {
    let total = 0;
    for (let currentLevel = 1; currentLevel < level; currentLevel++) {
        total += getXpRequiredForLevel(currentLevel);
    }
    return total;
}

export function getLevelProgressFromXp(xp: number) {
    const level = getLevelFromXP(xp);
    const xpAtLevelStart = getTotalXpForLevel(level);
    const levelProgress = xp - xpAtLevelStart;
    const levelProgressMax = getXpRequiredForLevel(level);
    const rank = calculateRank(xp);

    return { level, levelProgress, levelProgressMax, rank };
}

export const rankColors = {
    Grandmaster: "text-yellow-800 dark:text-yellow-300",
    Legend: "text-green-800 dark:text-green-300",
    Master: "text-purple-800 dark:text-purple-300",
    "Pro Learner": "text-blue-800 dark:text-blue-300",
    Intermediate: "text-gray-700 dark:text-gray-300",
    Novice: "text-orange-800 dark:text-orange-300",
    Beginner: "text-slate-700 dark:text-slate-300",
};

export const calculateRank = (xp: number): string => {
    const level = getLevelFromXP(xp);
    if (level >= 10) return "Grandmaster";
    if (level >= 9) return "Legend";
    if (level >= 7) return "Master";
    if (level >= 5) return "Pro Learner";
    if (level >= 3) return "Intermediate";
    if (level >= 2) return "Novice";
    return "Beginner";
};

export const getRankColor = (rank: string): string => {
    return rankColors[rank as keyof typeof rankColors] ?? "text-slate-500";
};

/** @deprecated Use calculateRank instead */
export function getRankFromLevelXP(level: number, xp: number): string {
    return calculateRank(xp);
}

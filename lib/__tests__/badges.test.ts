import { getBadgeProgress, isBadgeEarned, isPerfectQuizScore } from "@/lib/badgeEvaluation";
import { getEarnRequirementText, BADGE_DEFINITIONS } from "@/lib/badges";
import { calculateRank, getLevelFromXP, getTotalXpForLevel } from "@/lib/helper";
import { UserBadgeMetrics } from "@/lib/badgeEvaluation";

function metrics(xp: number): UserBadgeMetrics {
    return {
        xp,
        level: getLevelFromXP(xp),
        quizzesPassed: 0,
        tutorialsCompleted: 0,
        roadmapStepsCompleted: 0,
        longestStreak: 0,
        coins: 0,
        perfectQuizzes: 0,
    };
}

describe("badge earning", () => {
    it("awards Grandmaster at level 10", () => {
        const xp = getTotalXpForLevel(10);

        expect(isBadgeEarned("LEVEL", 10, metrics(xp))).toBe(true);
    });

    it("keeps Grandmaster locked one XP below level 10", () => {
        const xp = getTotalXpForLevel(10) - 1;

        expect(getLevelFromXP(xp)).toBe(9);
        expect(isBadgeEarned("LEVEL", 10, metrics(xp))).toBe(false);
        expect(isBadgeEarned("LEVEL", 9, metrics(xp))).toBe(true);
    });

    it("counts a perfect quiz only when the score equals the quiz maximum", () => {
        expect(isPerfectQuizScore(40, 40)).toBe(true);
        expect(isPerfectQuizScore(82, 44)).toBe(false);
        expect(isPerfectQuizScore(30, 40)).toBe(false);
    });

    it("awards each kind of badge from the learner's activity", () => {
        const active = metrics(0);
        active.quizzesPassed = 5;
        active.tutorialsCompleted = 1;
        active.roadmapStepsCompleted = 3;
        active.longestStreak = 7;
        active.coins = 50;
        active.perfectQuizzes = 1;

        expect(isBadgeEarned("QUIZZES_PASSED", 5, active)).toBe(true);
        expect(isBadgeEarned("QUIZZES_PASSED", 10, active)).toBe(false);
        expect(isBadgeEarned("TUTORIALS_COMPLETED", 1, active)).toBe(true);
        expect(isBadgeEarned("ROADMAP_STEPS", 3, active)).toBe(true);
        expect(isBadgeEarned("STREAK", 7, active)).toBe(true);
        expect(isBadgeEarned("STREAK", 30, active)).toBe(false);
        expect(isBadgeEarned("COINS", 50, active)).toBe(true);
        expect(isBadgeEarned("PERFECT_QUIZ", 1, active)).toBe(true);
    });

    it("caps badge progress at 100 percent", () => {
        const active = metrics(getTotalXpForLevel(10));
        active.quizzesPassed = 3;

        expect(getBadgeProgress("QUIZZES_PASSED", 10, active)).toBe(30);
        expect(getBadgeProgress("LEVEL", 10, active)).toBe(100);
        expect(getBadgeProgress("XP", 0, active)).toBe(100);
    });
});

describe("badge copy", () => {
    it("describes the Grandmaster badge as reaching level 10", () => {
        const grandmaster = BADGE_DEFINITIONS.find((badge) => badge.slug === "xp-grandmaster");

        expect(grandmaster?.criteriaType).toBe("LEVEL");
        expect(grandmaster?.criteriaValue).toBe(10);
        expect(getEarnRequirementText(grandmaster!)).toBe("Reach level 10");
        expect(calculateRank(getTotalXpForLevel(10))).toBe("Grandmaster");
    });
});

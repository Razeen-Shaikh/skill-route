import { calculateRank, getLevelFromXP, getTotalXpForLevel } from "@/lib/helper";

describe("level and rank", () => {
    it("treats the first XP of level 10 as Grandmaster", () => {
        const xp = getTotalXpForLevel(10);

        expect(getLevelFromXP(xp)).toBe(10);
        expect(calculateRank(xp)).toBe("Grandmaster");
    });

    it("keeps the XP just below level 10 at Legend", () => {
        const xp = getTotalXpForLevel(10) - 1;

        expect(getLevelFromXP(xp)).toBe(9);
        expect(calculateRank(xp)).toBe("Legend");
    });

    it("starts a new learner as a level 1 Beginner", () => {
        expect(getLevelFromXP(0)).toBe(1);
        expect(calculateRank(0)).toBe("Beginner");
    });
});

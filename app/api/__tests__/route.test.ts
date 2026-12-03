/**
 * Route access is covered by the Playwright flow in tests/e2e/learning-flow.spec.ts.
 * This file keeps the API test location and checks the rules those routes depend on.
 */
import { getLevelFromXP, getTotalXpForLevel, calculateRank } from "@/lib/helper";

describe("learner progress shown by the API", () => {
    it("reports level 10 as Grandmaster", () => {
        const xp = getTotalXpForLevel(10);

        expect(getLevelFromXP(xp)).toBe(10);
        expect(calculateRank(xp)).toBe("Grandmaster");
    });

    it("reports the XP just below level 10 as Legend", () => {
        const xp = getTotalXpForLevel(10) - 1;

        expect(getLevelFromXP(xp)).toBe(9);
        expect(calculateRank(xp)).toBe("Legend");
    });
});

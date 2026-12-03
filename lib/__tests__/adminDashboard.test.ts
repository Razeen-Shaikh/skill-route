import { stepsWithoutLessons } from "@/lib/adminDashboard";

describe("admin content gaps", () => {
    const lessons = [
        { id: "1", title: "Basics of HTML", category: "HTML" },
        { id: "2", title: "Responsive Design", category: "CSS" },
    ];

    it("lists a step when no lesson shares its category or title", () => {
        const gaps = stepsWithoutLessons(
            [
                { title: "HTML", roadmapTitle: "Frontend" },
                { title: "React Native", roadmapTitle: "Mobile" },
                { title: "Flutter", roadmapTitle: "Mobile" },
            ],
            lessons
        );

        expect(gaps.map((gap) => gap.title)).toEqual(["Flutter", "React Native"]);
        expect(gaps[1].roadmaps).toEqual(["Mobile"]);
    });

    it("keeps a step that matches a lesson title", () => {
        const gaps = stepsWithoutLessons(
            [{ title: "Responsive Design", roadmapTitle: "Frontend" }],
            lessons
        );

        expect(gaps).toEqual([]);
    });
});

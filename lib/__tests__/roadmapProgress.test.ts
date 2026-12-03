import { learnerStepState } from "@/lib/roadmapProgress";

const tutorials = [
    { id: "html-1", title: "Basics of HTML", category: "HTML" },
    { id: "html-2", title: "Lists", category: "HTML" },
    { id: "css-1", title: "Responsive Design", category: "CSS" },
];

describe("roadmap step progress", () => {
    it("stays incomplete until every lesson in the step is done", () => {
        const partial = learnerStepState(
            { title: "HTML" },
            tutorials,
            new Set(["html-1"])
        );
        expect(partial.completed).toBe(false);
        expect(partial.progress).toBe(50);
        expect(partial.status).toBe("IN_PROGRESS");
    });

    it("completes the step when every matching tutorial is done", () => {
        const done = learnerStepState(
            { title: "HTML" },
            tutorials,
            new Set(["html-1", "html-2"])
        );
        expect(done.completed).toBe(true);
        expect(done.progress).toBe(100);
        expect(done.status).toBe("COMPLETED");
    });

    it("does not complete a step that has no lessons", () => {
        const empty = learnerStepState(
            { title: "Tailwind CSS" },
            tutorials,
            new Set(["html-1", "html-2", "css-1"])
        );
        expect(empty.completed).toBe(false);
        expect(empty.progress).toBe(0);
    });
});

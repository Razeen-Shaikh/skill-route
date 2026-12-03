import { categoryPath, lessonsForStep } from "@/lib/lessonPath";

const lessons = [
  { id: "html-1", title: "Basics of HTML", category: "HTML" },
  { id: "html-2", title: "Lists", category: "HTML" },
  { id: "css-1", title: "Introduction to CSS", category: "CSS" },
  { id: "css-2", title: "Responsive Design", category: "CSS" },
];

describe("roadmap lesson path", () => {
  it("opens every tutorial in the roadmap category", () => {
    expect(categoryPath("HTML")).toBe("/tutorials/category/HTML");
    expect(lessonsForStep(lessons, "HTML").map((lesson) => lesson.id)).toEqual([
      "html-1",
      "html-2",
    ]);
  });

  it("falls back to a single tutorial when the step title is a lesson", () => {
    expect(lessonsForStep(lessons, "Responsive Design").map((lesson) => lesson.id)).toEqual([
      "css-2",
    ]);
  });

  it("returns nothing when the step has no lessons", () => {
    expect(lessonsForStep(lessons, "JavaScript")).toEqual([]);
  });

  it("matches category names without caring about case", () => {
    expect(lessonsForStep(lessons, "css")).toHaveLength(2);
  });
});

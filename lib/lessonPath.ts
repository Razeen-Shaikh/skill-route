export type LessonRef = {
  id: string;
  title: string;
  category?: string | null;
  isLocked?: boolean;
};

export function lessonsForStep<T extends LessonRef>(lessons: T[], stepTitle: string): T[] {
  const name = stepTitle.trim().toLowerCase();
  const inCategory = lessons.filter(
    (lesson) => lesson.category?.toLowerCase() === name
  );
  if (inCategory.length > 0) return inCategory;

  return lessons.filter((lesson) => lesson.title.toLowerCase() === name);
}

export function categoryPath(stepTitle: string) {
  return `/tutorials/category/${encodeURIComponent(stepTitle)}`;
}

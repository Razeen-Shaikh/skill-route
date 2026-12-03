import Link from "next/link";

export default function TutorialsPage() {
  return (
    <div className="mx-auto max-w-2xl space-y-3 p-8">
      <h1 className="text-3xl font-bold">Tutorials</h1>
      <p className="text-muted-foreground">
        Open a roadmap, choose a category, then a lesson. Each lesson ends with
        its own quiz.
      </p>
      <Link href="/roadmaps" className="inline-flex text-sm font-semibold text-primary underline">
        Browse roadmaps
      </Link>
    </div>
  );
}

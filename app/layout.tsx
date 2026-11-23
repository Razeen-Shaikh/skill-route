import type { Metadata } from "next";
import Layout from "@/components/Layout";
import "./globals.css";
import { getSession } from "@/lib/session";

export const metadata: Metadata = {
  title: "SkillRoute",
  description: "Build practical skills with guided learning paths, interactive tutorials, and quizzes.",
  keywords: ["learning platform", "coding tutorials", "learning paths", "quizzes"],
  authors: [{ name: "Razeen Shaikh" }],
};

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const session = await getSession();

  return (
    <html lang="en" className="h-full" suppressHydrationWarning>
      <body className="h-full w-full overflow-hidden">
        <Layout session={session}>{children}</Layout>
      </body>
    </html>
  );
}

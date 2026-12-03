import { randomUUID } from "crypto";
import prisma from "@/lib/prisma";
import { Tutorial, User, UserRole } from "@/generated/prisma";
import { seedHelper } from "@/lib/seedHelper";
import { tutorialsData, usersData } from "@/lib/data";

export async function seedUsers(): Promise<User[]> {
  console.log("🌱 Seeding users...");
  const passwordHash = await seedHelper.hashPassword("password123");
  const now = Date.now();

  await prisma.user.createMany({
    data: usersData.map((userData, index) => ({
      id: randomUUID(),
      username: userData.username ?? "user",
      firstName: userData.firstName ?? "",
      lastName: userData.lastName,
      email: userData.email ?? "default@mail.com",
      passwordHash,
      role: (index === 0 ? "ADMIN" : seedHelper.getRole() || "USER") as UserRole,
      emailVerified: true,
      failedAttempts: 0,
      createdAt: new Date(now + index),
      updatedAt: new Date(now + index),
    })),
  });

  const users = await prisma.user.findMany({ orderBy: { createdAt: "asc" } });
  console.log(`🌱 Created ${users.length} users`);
  return users;
}

export async function seedTutorials(userIds: string[]): Promise<Tutorial[]> {
  console.log("🌱 Seeding tutorials...");
  const now = Date.now();
  const ids = tutorialsData.map(() => randomUUID());
  const nextInCategory = tutorialsData.map((tutorial, index) => {
    const nextIndex = tutorialsData.findIndex(
      (candidate, candidateIndex) =>
        candidateIndex > index && candidate.category === tutorial.category
    );
    return nextIndex === -1 ? null : ids[nextIndex];
  });

  await prisma.tutorial.createMany({
    data: tutorialsData.map((tutorialData, index) => ({
      id: ids[index],
      title: tutorialData.title,
      description: tutorialData.description,
      content: tutorialData.content,
      cost: tutorialData.cost,
      isLocked: tutorialData.isLocked,
      authorId: userIds[index % userIds.length],
      likes: Math.floor(Math.random() * 100),
      views: Math.floor(Math.random() * 100),
      category: tutorialData.category,
      hasChallenge: tutorialData?.hasChallenge ?? false,
      difficulty: seedHelper.getRandomDifficulty(),
      status: "PUBLISHED",
      nextTutorialId: nextInCategory[index],
      createdAt: new Date(now + index),
      updatedAt: new Date(now + index),
    })),
  });

  const tutorials = await prisma.tutorial.findMany({ orderBy: { createdAt: "asc" } });
  console.log(`🌱 Created ${tutorials.length} tutorials`);
  return tutorials;
}

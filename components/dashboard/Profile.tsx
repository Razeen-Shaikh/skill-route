"use client";

import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Medal, Settings, Sparkles } from "lucide-react";
import React from "react";
import { getLevelProgressFromXp, getRankColor } from "@/lib/helper";
import Link from "next/link";

interface ProfilePropsType {
  firstName: string;
  lastName: string;
  username: string;
  avatar: string;
  rank: string;
  xp: number;
  coins: number;
  level: number;
  email: string;
  streakCount: number;
  longestStreak: number;
}

const Profile: React.FC<ProfilePropsType> = ({
  firstName,
  lastName,
  username,
  avatar,
  rank,
  xp,
  level,
}) => {
  const safeRank = rank ?? "Beginner";
  const { levelProgress, levelProgressMax } = getLevelProgressFromXp(xp);
  const xpPercentageToNextLevel =
    levelProgressMax > 0
      ? Math.min((levelProgress / levelProgressMax) * 100, 100)
      : 0;
  const xpRemaining = Math.max(levelProgressMax - levelProgress, 0);

  return (
    <div className="flex h-full flex-col justify-between gap-6">
      <div className="flex items-start justify-between gap-4">
        <div className="flex min-w-0 items-center gap-4">
          <Avatar className="size-16 shrink-0 border-2 border-background shadow-sm ring-2 ring-secondary">
            {avatar ? (
              <AvatarImage src={avatar} alt={`${firstName} ${lastName}`} className="object-cover" />
            ) : null}
            <AvatarFallback className="bg-secondary text-lg font-bold text-secondary-foreground">
              {firstName?.charAt(0).toUpperCase()}
              {lastName?.charAt(0).toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0">
            <p className="text-sm font-medium text-muted-foreground">Your learner profile</p>
            <h2 className="mt-1 truncate text-xl font-semibold tracking-tight">
              {firstName} {lastName}
            </h2>
            <p className="mt-0.5 truncate text-sm text-muted-foreground">@{username}</p>
          </div>
        </div>
        <Link
          href="/settings"
          aria-label="Profile settings"
          className="inline-flex size-9 shrink-0 items-center justify-center rounded-lg border border-border text-muted-foreground transition hover:bg-muted hover:text-foreground"
        >
          <Settings className="size-4" />
        </Link>
      </div>

      <div className="rounded-2xl bg-muted/70 p-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="flex size-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <Sparkles className="size-4" />
            </span>
            <div>
              <p className="text-sm font-semibold">Level {level}</p>
              <p className="text-xs text-muted-foreground">Keep building your skills</p>
            </div>
          </div>
          <span className={`inline-flex items-center gap-1.5 rounded-full bg-card px-3 py-1 text-xs font-semibold ${getRankColor(safeRank)}`}>
            <Medal className="size-3.5" />
            {safeRank}
          </span>
        </div>
        <div
          className="mt-4 h-2 overflow-hidden rounded-full bg-border"
          role="progressbar"
          aria-label={`Progress to level ${level + 1}`}
          aria-valuenow={Math.round(xpPercentageToNextLevel)}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <div
            className="h-full rounded-full bg-primary transition-all duration-300"
            style={{ width: `${xpPercentageToNextLevel}%` }}
          />
        </div>
        <p className="mt-2 text-xs text-muted-foreground">
          {xpRemaining} XP to level {level + 1}
        </p>
      </div>
    </div>
  );
};

export default Profile;

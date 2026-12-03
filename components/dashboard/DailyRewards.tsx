"use client";

import {
  fetchDailyRewardStatus,
  updateRewards,
  type DailyRewardStatus,
  type DashboardProfile,
} from "@/lib/api";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { useEffect, useState } from "react";
import { Check, Coins, Gift, Sparkles } from "lucide-react";

export default function DailyRewards() {
  const queryClient = useQueryClient();
  const [message, setMessage] = useState<string | null>(null);
  const {
    data: rewardStatus,
    isError: isRewardStatusError,
    isFetching: isRewardStatusFetching,
    isLoading: isRewardStatusLoading,
    refetch: refetchRewardStatus,
  } = useQuery({
    queryKey: ["dailyReward"],
    queryFn: fetchDailyRewardStatus,
    staleTime: 0,
    refetchOnWindowFocus: true,
  });

  useEffect(() => {
    if (!rewardStatus) return;

    const delay = Date.parse(rewardStatus.nextClaimAt) - Date.now();
    if (!Number.isFinite(delay) || delay <= 0) return;

    const timeout = window.setTimeout(() => {
      setMessage(null);
      void refetchRewardStatus();
    }, delay);

    return () => window.clearTimeout(timeout);
  }, [refetchRewardStatus, rewardStatus]);

  const { mutate, isPending } = useMutation({
    mutationFn: () => updateRewards(),
    onSuccess: (data) => {
      setMessage(data.message);
      queryClient.setQueryData<DailyRewardStatus>(
        ["dailyReward"],
        (status) => status && { ...status, claimed: true }
      );
      if (data.reward > 0) {
        queryClient.setQueryData<DashboardProfile | undefined>(
          ["profile"],
          (profile) =>
            profile ? { ...profile, coins: profile.coins + data.reward } : profile
        );
      }
      queryClient.invalidateQueries({ queryKey: ["profile"] });
      queryClient.invalidateQueries({ queryKey: ["badges", "all"] });
      queryClient.invalidateQueries({ queryKey: ["dailyReward"] });
    },
    onError: () => {
      setMessage("Unable to claim reward right now.");
    },
  });

  const isButtonDisabled =
    isPending ||
    isRewardStatusLoading ||
    isRewardStatusFetching ||
    isRewardStatusError ||
    rewardStatus?.claimed !== false;
  const buttonLabel = isPending
    ? "Claiming..."
    : isRewardStatusError
      ? "Status unavailable"
      : isRewardStatusFetching
        ? "Checking..."
        : rewardStatus?.claimed
          ? "Claimed Today"
          : "Claim Daily Reward";

  return (
    <section className="relative flex h-full flex-col overflow-hidden rounded-2xl border border-emerald-200 bg-gradient-to-br from-emerald-50 via-white to-teal-50 p-5 shadow-sm dark:border-emerald-900 dark:from-emerald-950/60 dark:via-card dark:to-teal-950/40 sm:p-6">
      <div className="pointer-events-none absolute -right-10 -top-10 size-36 rounded-full bg-emerald-200/50 blur-2xl dark:bg-emerald-700/20" />
      <div className="relative flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-emerald-800 dark:text-emerald-300">
            A little win for today
          </p>
          <h2 className="mt-1 text-xl font-semibold tracking-tight">Daily reward</h2>
        </div>
        <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700 dark:bg-emerald-900 dark:text-emerald-300">
          {rewardStatus?.claimed ? (
            <Check className="size-5" />
          ) : (
            <Gift className="size-5" />
          )}
        </span>
      </div>
      <p className="relative mt-3 text-sm leading-6 text-muted-foreground">
        Keep your learning streak alive and collect bonus coins for showing up.
      </p>
      <div className="relative mt-5 flex items-center gap-2 rounded-xl border border-emerald-200/80 bg-white/70 px-3.5 py-3 dark:border-emerald-900 dark:bg-black/10">
        <Coins className="size-5 text-amber-700 dark:text-amber-300" />
        <span className="text-sm font-medium">
          {rewardStatus?.claimed ? "Today's reward collected" : "Your next study session starts here"}
        </span>
        {!rewardStatus?.claimed && (
          <Sparkles className="ml-auto size-4 text-emerald-800 dark:text-emerald-300" />
        )}
      </div>
      <div className="relative mt-auto pt-5">
        <Button
          onClick={() => mutate()}
          disabled={isButtonDisabled}
          className="w-full cursor-pointer rounded-xl"
        >
          {buttonLabel}
        </Button>
        {message && (
          <p role="status" className="mt-3 text-sm text-emerald-700 dark:text-emerald-300">
            {message}
          </p>
        )}
        {isRewardStatusError && (
          <p role="alert" className="mt-3 text-sm text-destructive">
            Unable to check today&apos;s reward status.
          </p>
        )}
      </div>
    </section>
  );
}
